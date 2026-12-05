import re, sys, pathlib
ROOT = pathlib.Path(sys.argv[1])
ENGLISH_ONLY = {"index.html", "intro_en.html", "search_en.html", "salar_en.html",
                "ijbic_paper_msaken.html", "j_l192.html", "jl192_map.html"}
broken, leaks, pages = [], [], 0
for p in sorted(ROOT.glob("*.html")):
    if p.name in ("google9b5ae9ff667f9ffd.html", "menu.html", "template.html", "header.html"):
        continue
    pages += 1
    s = p.read_text(encoding="utf-8")
    m = re.search(r"_(fr|ar|cn|tur)\.html$", p.name)
    for href in re.findall(r'href="([^"#?:]+\.html)', s):
        if not (ROOT / href).exists():
            broken.append(f"{p.name} -> {href}")
        if m and href in ENGLISH_ONLY:
            leaks.append(f"{p.name} -> {href}")
print("pages checked:", pages)
print("broken links:", len(broken)); [print("  ", b) for b in broken]
print("non-English page linking to English page:", len(leaks)); [print("  ", l) for l in leaks]
