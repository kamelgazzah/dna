"""Search engine files of the site: structured data (schema.org JSON-LD) in each page and sitemap.xml.

Run by the GitHub Action at each deploy, after tools/page_dates.py (dates of the pages); locally:
    python tools/page_dates.py . && python tools/seo_build.py .

1) JSON-LD: one block per page, just before </head>, between the markers <!-- seo: tools/seo_build.py -->:
   - articles (intro, search, salar, msaken_khorasan): Article;
   - the IJBIC paper: ScholarlyArticle;
   - link pages (resources, projects, companies, articles, stories): CollectionPage;
   - home pages: WebSite;
   - the other pages: WebPage.
   Each block names the author (Person "#kamel"), the language, the dates of pages.json, the share image and the
   breadcrumb (home > page). A page that already has its own JSON-LD block (written by hand or by a generator,
   e.g. msaken_khorasan_*, salar_cn, index_cn) is left as it is.
   The pages are changed only in the GitHub Action (in the copy that is deployed, nothing is committed). Run locally,
   the script writes the sitemap only; add --pages to write the JSON-LD into the pages too (to look at it), then
   undo it before committing: git checkout -- "*.html".
2) sitemap.xml (out of git): every page of the site with its last modification date (pages.json) and a priority.
   The names pages (noms/, published by SmartDNA) have their own noms/sitemap.xml, declared in robots.txt.

Standard library only.
"""
import html
import json
import os
import re
import sys
from datetime import date
from pathlib import Path

BASE = "https://kamelgazzah.github.io/dna/"
SKIP = {"header.html", "menu.html", "menu_en.html", "template.html", "test.html"}
LANG = {"en": "en", "fr": "fr", "ar": "ar", "zh": "zh-CN", "tr": "tr", "ru": "ru"}
HOME = {"en": "index.html", "fr": "index_fr.html", "ar": "index_ar.html", "zh": "index_cn.html", "tr": "index_tur.html",
        "ru": "index.html"}
HOME_NAME = {"en": "Home", "fr": "Accueil", "ar": "الرئيسية", "zh": "首页", "tr": "Ana sayfa", "ru": "Главная"}
ARTICLE = {"intro", "search", "salar", "msaken_khorasan"}
SCHOLARLY = {"ijbic_paper_msaken"}
COLLECTION = {"j_l192", "dna_tests", "ftdna_projects", "scientific_articles", "my_articles", "stories"}
PRIORITY = {"index": "1.0", "msaken_khorasan": "0.9", "predict": "0.9", "surnames": "0.9", "intro": "0.8", "search": "0.8",
            "salar": "0.8", "ijbic_paper_msaken": "0.8", "j_l192": "0.7", "jl192_map": "0.7", "stories": "0.7",
            "smartdna": "0.6", "privacy": "0.3"}
PERSON = {"@type": "Person", "@id": BASE + "#kamel", "name": "Kamel El Gazzah", "url": BASE + "index.html",
          "sameAs": ["https://about.me/kamelgazzah/", "https://github.com/kamelgazzah",
                     "https://www.linkedin.com/in/kamel-gazzah/"]}
MARK = "<!-- seo: tools/seo_build.py -->"
BLOCK = re.compile(r"[ \t]*" + re.escape(MARK) + r".*?</script>[ \t]*\r?\n", re.S)
SUFFIX = re.compile(r"_(en|fr|ar|cn|tur|ru)\.html$")


def family(name):
    return SUFFIX.sub("", name).removesuffix(".html")


def meta(s, rx):
    m = re.search(rx, s, re.S | re.I)
    return html.unescape(re.sub(r"\s+", " ", m.group(1))).strip() if m else ""


def pages(root):
    for p in sorted(root.glob("*.html")):
        if p.name in SKIP or p.name.startswith("google"):
            continue
        s = p.read_bytes().decode("utf-8")
        if "<head" not in s or 'name="robots" content="noindex' in s:
            continue
        yield p, s


def ld_for(name, s, dates):
    fam = family(name)
    lang_attr = meta(s, r'<html[^>]*\blang="([a-zA-Z-]+)"')[:2].lower() or "en"
    lang = LANG.get(lang_attr, "en")
    url = BASE + name
    title = re.sub(r"\s*\|\s*Kamel El Gazzah\s*$", "", meta(s, r"<title>(.*?)</title>"))
    desc = meta(s, r'<meta\s+name="description"\s+content="([^"]*)"')
    image = meta(s, r'<meta\s+property="og:image"\s+content="([^"]*)"')
    d = dates.get(name, {})
    home = HOME.get(lang_attr, "index.html")
    author = {"@id": PERSON["@id"]}
    if fam == "index":
        node = {"@type": "WebSite", "@id": BASE + "#site", "name": title, "url": url, "inLanguage": lang,
                "description": desc, "author": author, "publisher": author}
        graph = [node, PERSON]
    else:
        kind = ("ScholarlyArticle" if fam in SCHOLARLY else "Article" if fam in ARTICLE
                else "CollectionPage" if fam in COLLECTION else "WebPage")
        node = {"@type": kind, "@id": url + "#page", "url": url, "inLanguage": lang, "description": desc, "author": author, "publisher": author}
        node["headline" if kind.endswith("Article") else "name"] = title[:110] if kind.endswith("Article") else title
        if kind.endswith("Article"):
            node["mainEntityOfPage"] = url
        if image:
            node["image"] = image
        if d.get("published"):
            node["datePublished"] = d["published"]
        if d.get("modified"):
            node["dateModified"] = d["modified"]
        crumbs = {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": HOME_NAME.get(lang_attr, "Home"), "item": BASE + home},
            {"@type": "ListItem", "position": 2, "name": title, "item": url}]}
        graph = [node, crumbs, PERSON]
    data = {"@context": "https://schema.org", "@graph": graph}
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def write_ld(root, dates):
    changed = kept = 0
    for p, raw in pages(root):
        s = BLOCK.sub("", raw)
        if "application/ld+json" in s:           # the page has its own block: leave it
            kept += 1
            out = s
        else:
            nl = "\r\n" if "\r\n" in raw else "\n"
            at = s.index("</head>")
            out = s[:at] + f'    {MARK}<script type="application/ld+json">{ld_for(p.name, s, dates)}</script>{nl}' + s[at:]
        if out != raw:
            p.write_bytes(out.encode("utf-8"))
            changed += 1
    print(f"JSON-LD: {changed} page(s) written, {kept} with their own block")


def write_sitemap(root, dates):
    today = date.today().isoformat()
    rows = []
    for p, s in pages(root):
        lastmod = dates.get(p.name, {}).get("modified") or today
        prio = PRIORITY.get(family(p.name), "0.5")
        rows.append(f"  <url>\n    <loc>{BASE}{p.name}</loc>\n    <lastmod>{lastmod}</lastmod>\n    <priority>{prio}</priority>\n  </url>")
    (root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
                                      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                      + "\n".join(rows) + "\n</urlset>\n", encoding="utf-8", newline="\n")
    print(f"sitemap.xml: {len(rows)} page(s)")


def main(root=".", pages_too=False):
    root = Path(root)
    f = root / "pages.json"
    dates = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    if not dates:
        print("pages.json missing: run tools/page_dates.py first (dates left out)")
    if pages_too:
        write_ld(root, dates)
    else:
        print("JSON-LD: not written (only in the GitHub Action, or with --pages)")
    write_sitemap(root, dates)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    main(args[0] if args else ".", pages_too="--pages" in sys.argv or os.environ.get("GITHUB_ACTIONS") == "true")
