#!/usr/bin/env python3
"""Set <lastmod> on every sitemap.xml URL from the file's last Git commit date.

Run from the repository root after committing page changes:
    python3 .github/scripts/update_sitemap_lastmod.py
Files with uncommitted changes get today's date (Asia/Tokyo).
"""
import datetime
import re
import subprocess
import sys

SITE = "https://ohayocenter.com/"
SITEMAP = "sitemap.xml"


def path_for(url):
    p = url[len(SITE):] if url.startswith(SITE) else url
    if p == "":
        return "index.html"
    return p.rstrip("/") if p.endswith("/") else p  # directory URL -> whole folder


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout.strip()


today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime("%Y-%m-%d")
text = open(SITEMAP, encoding="utf-8").read()
missing = []


def repl(m):
    url = m.group(1)
    path = path_for(url)
    if git("status", "--porcelain", "--", path):
        date = today
    else:
        date = git("log", "-1", "--format=%cs", "--", path)
    if not date:
        missing.append(url)
        return m.group(0)
    return f"<loc>{url}</loc><lastmod>{date}</lastmod>"


text = re.sub(r"<loc>(.*?)</loc>(?:\s*<lastmod>[^<]*</lastmod>)?", repl, text)
open(SITEMAP, "w", encoding="utf-8").write(text)
if missing:
    print("No Git history for:", *missing, sep="\n  ")
    sys.exit(1)
print("lastmod updated")
