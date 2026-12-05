import re, sys, pathlib

ROOT = pathlib.Path(sys.argv[1])
BASE = "https://kamelgazzah.github.io/dna/"
SKIP = {"header.html", "menu.html", "google9b5ae9ff667f9ffd.html",
        "j_l192.html", "jl192_map.html", "ijbic_paper_msaken.html"}
LANG_FIX = {  # file -> (lang, dir)
    "salar_ar.html": ("ar", "rtl"), "search_ar.html": ("ar", "rtl"), "intro_ar.html": ("ar", "rtl"), "index_ar.html": ("ar", "rtl"),
    "salar_tur.html": ("tr", "ltr"), "search_tur.html": ("tr", "ltr"), "intro_tur.html": ("tr", "ltr"), "index_tur.html": ("tr", "ltr"),
    "salar_cn.html": ("zh", "ltr"), "search_cn.html": ("zh", "ltr"), "intro_cn.html": ("zh", "ltr"), "index_cn.html": ("zh", "ltr"),
}
FAMILIES = ("index", "intro", "search", "salar")
SUFFIX_LANG = [("en", "en"), ("fr", "fr"), ("ar", "ar"), ("cn", "zh"), ("tur", "tr")]


def fam_url(fam, sfx):
    return "index.html" if fam == "index" and sfx == "en" else f"{fam}_{sfx}.html"


for p in sorted(ROOT.glob("*.html")):
    if p.name in SKIP:
        continue
    s = orig = p.read_text(encoding="utf-8")

    # favicons: absolute "/" points outside /dna/ on GitHub Pages
    s = s.replace('href="/favicon.ico"', 'href="favicon.ico"').replace('"/favicon_io/', '"favicon_io/')
    # og:image
    s = s.replace(BASE + "images/cover.jpg", BASE + "cover.jpg")
    # cache busting
    s = re.sub(r'href="styles\.css(\?[^"]*)?"', 'href="styles.css?v=2.0"', s)
    s = re.sub(r'src="js/scripts\.js(\?[^"]*)?"', 'src="js/scripts.js?v=2.0"', s)
    # theme colour
    s = s.replace('<meta name="theme-color" content="#ffffff">', '<meta name="theme-color" content="#0b1a2a">')
    # remove automatic redirect of French browsers (search_en/cn/tur)
    s = re.sub(r'\s*<script>\s*//[^\n]*\n\s*if \(navigator\.language\.startsWith\(\'fr\'\)\) \{\s*window\.location\.href = \'index_fr\.html\';\s*\}\s*</script>', "", s)
    # keep only one menu() call
    calls = list(re.finditer(r'\s*<script>\s*menu\(\);\s*</script>', s))
    for m in reversed(calls[1:]):
        s = s[:m.start()] + s[m.end():]
    # html lang/dir
    if p.name in LANG_FIX:
        lang, d = LANG_FIX[p.name]
        s = re.sub(r'<html[^>]*>', f'<html lang="{lang}" dir="{d}">', s, count=1)
    # canonical + og:url -> the page itself
    own = BASE + p.name
    s = re.sub(r'<link rel="canonical" href="[^"]*"\s*/?>', f'<link rel="canonical" href="{own}" />', s)
    s = re.sub(r'<meta property="og:url" content="[^"]*"\s*/?>', f'<meta property="og:url" content="{own}" />', s)
    # hreflang alternates for pages that exist in every language
    m = re.match(r'^(index|intro|search|salar)(?:_(en|fr|ar|cn|tur))?\.html$', p.name)
    if m and 'hreflang=' not in s.split("</head>")[0]:
        fam = m.group(1)
        alts = "\n".join(f'    <link rel="alternate" hreflang="{lg}" href="{BASE}{fam_url(fam, sx)}" />' for sx, lg in SUFFIX_LANG)
        alts += f'\n    <link rel="alternate" hreflang="x-default" href="{BASE}{fam_url(fam, "en")}" />'
        s = s.replace("</head>", alts + "\n</head>", 1)
    # skip link + content anchor on article pages
    if "skip-link" not in s and "<article" in s:
        s = s.replace("<body>", '<body>\n    <a class="skip-link" href="#content">Skip to content</a>', 1)
        s = re.sub(r'<article(?![^>]*\bid=)', '<article id="content"', s, count=1)

    if s != orig:
        p.write_text(s, encoding="utf-8", newline="\n")
        print("fixed", p.name)
