"""Creates the HTML shell of the resource pages declared in content/site.json that do not exist yet.

Usage:  python tools/new_resource_pages.py .            (creates the missing files only, never overwrites)

A shell is a copy of the J-L192 page of the same language (head, header, nav, footer, scripts) with the title,
description, canonical/hreflang/Open Graph addresses and redirect family of the new page, and an empty managed
zone (<!-- smartdna:content --> ... <!-- /smartdna:content -->). The zone is then filled by SmartDNA
(Administration > Site public > Publier) or, before the first publication, by:
    node <ydna>/scripts/site-render.mjs <dna> --write
"""
import html
import json
import re
import sys
from pathlib import Path

BASE = "https://kamelgazzah.github.io/dna/"
HREFLANG = {"en": "en", "fr": "fr", "ar": "ar", "cn": "zh", "tur": "tr"}
TEMPLATE = "j_l192"


def text(value, lang):
    if isinstance(value, str):
        return value
    return value.get(lang) or value.get("en") or value.get("fr") or next(iter(value.values()))


def main(root: Path) -> None:
    site = json.loads((root / "content" / "site.json").read_text(encoding="utf-8"))
    pages = {p["id"]: p for p in site["pages"]}
    template = pages[TEMPLATE]
    made = 0
    for page in site["pages"]:
        if page.get("external") or page.get("draft") or page["id"] == TEMPLATE:
            continue
        for lang, file in page["files"].items():
            target = root / file
            if target.exists():
                continue
            src = (root / template["files"][lang]).read_text(encoding="utf-8")
            title = html.escape(f'{text(page["h1"], lang)} | Kamel El Gazzah', quote=True)
            desc = html.escape(text(page["intro"], lang), quote=True)
            out = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", src, count=1, flags=re.S)
            out = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + desc, out, count=1)
            out = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + title, out, count=1)
            out = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + desc, out, count=1)
            out = re.sub(r'\s*<meta name="keywords"[^>]*>', "", out, count=1)
            out = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + BASE + file, out, count=1)
            out = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + BASE + file, out, count=1)
            for l, code in HREFLANG.items():
                out = re.sub(rf'(<link rel="alternate" hreflang="{code}" href=")[^"]*',
                             lambda m, l=l: m.group(1) + BASE + page["files"][l], out, count=1)
            out = re.sub(r'(<link rel="alternate" hreflang="x-default" href=")[^"]*',
                         lambda m: m.group(1) + BASE + page["files"]["en"], out, count=1)
            out = out.replace(f'var family = "{TEMPLATE}";', f'var family = "{page["id"]}";')
            out = re.sub(r"(<!-- smartdna:content -->).*?(\s*<!-- /smartdna:content -->)", r"\1\2", out, count=1, flags=re.S)
            target.write_text(out, encoding="utf-8", newline="")
            made += 1
            print("created", file)
    print(f"{made} page(s) created")


if __name__ == "__main__":
    main(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
