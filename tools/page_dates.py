"""Dates of the pages, shown at the top of each page by js/social.js ("Published on … · updated on …").

Writes pages.json: { "salar_fr.html": { "published": "2025-07-13", "modified": "2026-12-13" }, … }
- published = date of the first commit that added the page (when it went online),
- modified  = date of the last commit that changed it.
Out of git (.gitignore): built by the GitHub Action at each deploy (needs the full history: fetch-depth 0), so new
pages get their dates automatically. Locally: python tools/page_dates.py .
"""
import json
import subprocess
import sys
from pathlib import Path

SKIP = ("header.html", "template.html")
SKIP_PREFIX = ("menu", "google")


def main(root="."):
    root = Path(root)
    out = subprocess.run(
        ["git", "-C", str(root), "log", "--format=@%cs", "--name-only", "--diff-filter=AM", "--", "*.html"],
        capture_output=True, text=True, encoding="utf-8", check=True).stdout
    dates, day = {}, None
    for line in out.splitlines():          # newest commit first
        line = line.strip()
        if not line:
            continue
        if line.startswith("@"):
            day = line[1:]
            continue
        if "/" in line or line in SKIP or line.startswith(SKIP_PREFIX) or not (root / line).exists():
            continue
        d = dates.setdefault(line, {"published": day, "modified": day})
        d["published"] = day                # older commits come later: the last one seen is the first publication
    (root / "pages.json").write_text(json.dumps(dict(sorted(dates.items())), ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"pages.json: {len(dates)} pages")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
