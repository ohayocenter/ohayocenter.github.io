#!/usr/bin/env python3
"""Send ohayocenter.com URLs to IndexNow (Bing and other engines).

MODE=all      -> every URL in sitemap.xml (manual run)
MODE=changed  -> only HTML files changed in this deploy that are also in sitemap.xml

This script never fails the job: problems are logged as warnings.
"""
import json
import os
import re
import subprocess
import time
import urllib.error
import urllib.request

HOST = "ohayocenter.com"
SITE = f"https://{HOST}/"
KEY = os.environ["INDEXNOW_KEY"]
KEY_LOCATION = f"{SITE}{KEY}.txt"
ENDPOINT = "https://api.indexnow.org/indexnow"
MODE = os.environ.get("MODE", "changed")
HEAD = os.environ.get("HEAD_SHA") or "HEAD"
SUMMARY = os.environ.get("GITHUB_STEP_SUMMARY")


def log_summary(line):
    print(line)
    if SUMMARY:
        with open(SUMMARY, "a", encoding="utf-8") as f:
            f.write(line + "\n")


def warn(msg):
    print(f"::warning::{msg}")
    log_summary(f"⚠️ {msg}")


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def url_for(path):
    if path == "index.html":
        return SITE
    if path.endswith("/index.html"):
        return SITE + path[: -len("index.html")]
    return SITE + path


def gh_api(path):
    api = os.environ.get("GITHUB_API_URL", "https://api.github.com")
    repo = os.environ["GITHUB_REPOSITORY"]
    req = urllib.request.Request(
        f"{api}/repos/{repo}/{path}",
        headers={"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}",
                 "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def pages_workflow_id():
    for wf in gh_api("actions/workflows?per_page=100")["workflows"]:
        if wf["path"].endswith("pages-build-deployment"):
            return wf["id"]
    return None


def wait_for_deploy(wf, sha, max_wait=900, interval=20):
    """Wait until the Pages deploy of this commit finishes. Returns the run or None."""
    waited = 0
    while waited <= max_wait:
        runs = gh_api(f"actions/workflows/{wf}/runs?head_sha={sha}&per_page=5")["workflow_runs"]
        done = [r for r in runs if r["status"] == "completed"]
        if done:
            return done[0]
        print(f"Waiting for GitHub Pages deploy of {sha[:7]}... ({waited}s)")
        time.sleep(interval)
        waited += interval
    return None


def previous_deployed_sha(wf, current):
    """Commit of the last successful Pages deploy before this one."""
    runs = gh_api(f"actions/workflows/{wf}/runs?branch=main&status=success&per_page=50")["workflow_runs"]
    for run in runs:  # newest first
        if run["created_at"] < current["created_at"] and run["head_sha"] != current["head_sha"]:
            return run["head_sha"]
    return None


def main():
    sitemap = git("show", f"{HEAD}:sitemap.xml")
    sitemap_urls = re.findall(r"<loc>\s*(.*?)\s*</loc>", sitemap)

    if MODE == "all":
        urls = sitemap_urls
        log_summary(f"Mode: all ({len(urls)} URLs in sitemap.xml)")
    else:
        base = None
        wf = pages_workflow_id()
        if not wf:
            warn("GitHub Pages workflow not found; nothing sent.")
            return
        run = wait_for_deploy(wf, HEAD)
        if not run:
            warn(f"GitHub Pages deploy of {HEAD[:7]} did not finish in time; nothing sent.")
            return
        if run["conclusion"] != "success":
            log_summary(f"GitHub Pages deploy of {HEAD[:7]} ended as '{run['conclusion']}'; nothing sent.")
            return
        log_summary(f"GitHub Pages deploy of {HEAD[:7]} succeeded.")
        try:
            base = previous_deployed_sha(wf, run)
        except Exception as e:  # noqa: BLE001
            warn(f"Could not look up the previous deploy ({e}); comparing with the parent commit.")
        if not base:
            base = git("rev-parse", f"{HEAD}^").strip()
        log_summary(f"Mode: changed (diff {base[:12]}..{HEAD[:12]})")
        changed = git("diff", "--name-only", "--diff-filter=AMR", base, HEAD, "--", "*.html").split()
        in_sitemap = set(sitemap_urls)
        urls = []
        for p in changed:
            u = url_for(p)
            if u in in_sitemap and u not in urls:
                urls.append(u)
        log_summary(f"Changed HTML files: {len(changed)} / in sitemap.xml: {len(urls)}")

    if not urls:
        log_summary("Nothing to send.")
        return

    for u in urls:
        print("  ", u)

    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": KEY_LOCATION,
                       "urlList": urls[:10000]}).encode("utf-8")
    req = urllib.request.Request(ENDPOINT, data=body, method="POST",
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            code, text = r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        code, text = e.code, e.read().decode("utf-8", "replace")
    except Exception as e:  # noqa: BLE001
        warn(f"IndexNow request failed: {e}")
        return

    log_summary(f"IndexNow response: HTTP {code} for {len(urls)} URL(s)")
    if text.strip():
        print("Response body:", text[:500])
    if code not in (200, 202):
        warn(f"IndexNow returned HTTP {code} (200/202 expected).")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        warn(f"IndexNow step error: {e}")
