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


def previous_deployed_sha():
    """Commit of the last successful Pages deploy before this one."""
    api = os.environ.get("GITHUB_API_URL", "https://api.github.com")
    repo = os.environ["GITHUB_REPOSITORY"]
    wf = os.environ.get("PAGES_WORKFLOW_ID")
    run_id = os.environ.get("PAGES_RUN_ID")
    if not wf:
        return None
    req = urllib.request.Request(
        f"{api}/repos/{repo}/actions/workflows/{wf}/runs?branch=main&status=success&per_page=30",
        headers={"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}",
                 "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        runs = json.load(r)["workflow_runs"]
    for run in runs:  # newest first
        if str(run["id"]) != str(run_id) and run["head_sha"] != HEAD:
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
        try:
            base = previous_deployed_sha()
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
