"""Share tags of every page (Facebook, X, WhatsApp, LinkedIn, Telegram previews): one standard block per page.

For each page (all *.html except fragments): the Open Graph and X (Twitter) tags are removed and written again with
the identity of the site (og:site_name), the language (og:locale + alternates), the title, the description, the
canonical address, the branded share image of the language (img/share_<lang>.jpg, 1200 × 630, made from
tools/share_card.html) and, when the page has none, a description and keywords. Idempotent: run it again after a
generator changed a <head>.

    python tools/og_tags.py .
"""
import html
import json
import re
import sys
from pathlib import Path

BASE = "https://kamelgazzah.github.io/dna/"
SKIP = {"header.html", "menu.html", "menu_en.html", "template.html"}
SUFFIX = {"en": "en", "fr": "fr", "ar": "ar", "zh": "cn", "tr": "tur", "ru": "ru"}   # ru: only the pages translated into Russian
LOCALE = {"en": "en_GB", "fr": "fr_FR", "ar": "ar_AR", "zh": "zh_CN", "tr": "tr_TR", "ru": "ru_RU"}
SITE = {"en": "Kamel El Gazzah · Msaken DNA · J-SK1382 / J-L192", "fr": "Kamel El Gazzah · Msaken DNA · J-SK1382 / J-L192",
        "ar": "كمال القزاح · Msaken DNA · J-SK1382 / J-L192", "zh": "Kamel El Gazzah · 马萨肯 DNA · J-SK1382 / J-L192", "tr": "Kamel El Gazzah · Msaken DNA · J-SK1382 / J-L192", "ru": "Kamel El Gazzah · Msaken DNA · J-SK1382 / J-L192"}
ALT = {"en": "Msaken DNA — from Msaken to the world: Y-DNA haplogroups J-SK1382 and J-L192, genetic genealogy",
       "fr": "Msaken DNA — de Msaken au monde : haplogroupes Y-ADN J-SK1382 et J-L192, généalogie génétique",
       "ar": "Msaken DNA — من مساكن إلى العالم: المجموعتان الفردانيتان J-SK1382 وJ-L192، علم الأنساب الجيني",
       "zh": "马萨肯 DNA — 从马萨肯到全世界：Y-DNA 单倍群 J-SK1382 与 J-L192、遗传谱系学",
       "tr": "Msaken DNA — Msaken’den dünyaya: Y-DNA haplogrupları J-SK1382 ve J-L192, genetik soybilim",
       "ru": "Msaken DNA — от Мсакена до всего мира: гаплогруппы Y-ДНК J-SK1382 и J-L192, генетическая генеалогия"}
KEYWORDS = {"en": "Msaken, Tunisia, Y-DNA, J-L192, J-SK1382, haplogroup, SNP, STR, genetic genealogy, family tree, DNA, Kamel El Gazzah, SmartDNA",
            "fr": "Msaken, Tunisie, ADN-Y, J-L192, J-SK1382, haplogroupe, SNP, STR, généalogie génétique, arbre généalogique, ADN, Kamel El Gazzah, SmartDNA",
            "ar": "مساكن، تونس، الكروموسوم Y، J-L192، J-SK1382، هابلوغروب، SNP، STR، علم الأنساب الجيني، شجرة العائلة، الحمض النووي، كمال القزاح، SmartDNA",
            "zh": "马萨肯, 突尼斯, Y-DNA, J-L192, J-SK1382, 单倍群, SNP, STR, 遗传谱系学, 家谱, DNA, Kamel El Gazzah, SmartDNA",
            "tr": "Msaken, Tunus, Y-DNA, J-L192, J-SK1382, haplogrup, SNP, STR, genetik soybilim, soy ağacı, DNA, Kamel El Gazzah, SmartDNA",
            "ru": "Мсакен, Msaken, Тунис, Y-ДНК, J-L192, J-SK1382, гаплогруппа, SNP, STR, генетическая генеалогия, ДНК, Kamel El Gazzah, SmartDNA"}
TAG = re.compile(r'[ \t]*<meta (?:property="og:[^"]*"|name="twitter:[^"]*")[^>]*>[ \t]*\r?\n', re.I)
e = lambda s: html.escape(s, quote=True)


_titles = Path(__file__).with_name("share_titles.json")
CARD_TITLES = json.loads(_titles.read_text(encoding="utf-8"))["titles"] if _titles.exists() else {}


def text_of(fragment):
    t = re.sub(r"<[^>]+>", " ", fragment)
    return re.sub(r"\s+", " ", html.unescape(t)).strip()


def process(path: Path):
    raw = path.read_bytes().decode("utf-8")
    nl = "\r\n" if "\r\n" in raw else "\n"
    m = re.search(r'<html[^>]*\blang="([a-z]{2})', raw)
    if not m or "<head" not in raw:
        return False
    lang = m.group(1) if m.group(1) in SUFFIX else "en"
    s = re.sub(r'[ \t]*<!-- share tags: tools/og_tags\.py -->[ \t]*\r?\n', "", TAG.sub("", raw))
    # keywords / description written by this script before: rewritten below only when the page had none of its own
    title = text_of(re.search(r"<title>(.*?)</title>", s, re.S).group(1)) if "<title>" in s else "Kamel El Gazzah"
    dm = re.search(r'<meta name="description" content="([^"]*)"', s)
    if dm:
        desc = html.unescape(dm.group(1))
    else:
        main = re.search(r"<main[^>]*>(.*?)</main>", s, re.S)
        ps = re.findall(r"<p[^>]*>(.*?)</p>", main.group(1) if main else s, re.S)
        desc = next((text_of(p) for p in ps if len(text_of(p)) > 60), title)
        desc = desc if len(desc) <= 200 else desc[:197].rsplit(" ", 1)[0] + "…"
    kind = "website" if path.name.startswith("index") else "article"
    # share image: the page's own card (img/share/<page>_<lang>.jpg, tools/share_pages.py from img/share/<page>.png),
    # else the cover card of the language (img/share/couverture_<lang>.jpg), else the branded image img/share_<lang>.jpg
    sfx = SUFFIX[lang]
    page = re.sub(r"_(en|fr|ar|cn|tur|ru)\.html$", "", path.name).removesuffix(".html")
    own = path.parent / "img" / "share" / f"{page}_{sfx}.jpg"
    cover = path.parent / "img" / "share" / f"couverture_{sfx}.jpg"
    card = CARD_TITLES.get(page, {})
    card = html.unescape(re.sub(r"<[^>]+>", "", card.get(lang) or card.get("en") or "")).strip() or title   # the title written on the card (tools/share_titles.json)
    if own.exists():
        img, alt = f"{BASE}img/share/{own.name}", f"{card} — Msaken DNA"
    elif cover.exists():
        img, alt = f"{BASE}img/share/{cover.name}", ALT[lang]
    else:
        img, alt = f"{BASE}img/share_{sfx}.jpg", ALT[lang]
    lines = [
        f'<meta property="og:type" content="{kind}">',
        f'<meta property="og:site_name" content="{e(SITE[lang])}">',
        f'<meta property="og:locale" content="{LOCALE[lang]}">',
        *[f'<meta property="og:locale:alternate" content="{LOCALE[l]}">' for l in LOCALE
          if l != lang and (l != "ru" or (path.parent / f"{page}_ru.html").exists())],
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:url" content="{BASE}{path.name}">',
        f'<meta property="og:image" content="{img}">',
        '<meta property="og:image:type" content="image/jpeg">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(alt)}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{e(title)}">',
        f'<meta name="twitter:description" content="{e(desc)}">',
        f'<meta name="twitter:image" content="{img}">',
        f'<meta name="twitter:image:alt" content="{e(alt)}">',
    ]
    if not dm:
        lines.insert(0, f'<meta name="description" content="{e(desc)}">')
    if 'name="keywords"' not in s:
        lines.insert(0, f'<meta name="keywords" content="{e(KEYWORDS[lang])}">')
    block = "".join(f"    {l}{nl}" for l in lines)
    tm = re.search(r"[ \t]*<title>.*?</title>[ \t]*\r?\n", s, re.S)
    at = tm.end() if tm else s.index(">", s.index("<head")) + 1 + len(nl)
    out = s[:at] + "    <!-- share tags: tools/og_tags.py -->" + nl + block + s[at:]
    if out != raw:
        path.write_bytes(out.encode("utf-8"))
        return True
    return False


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    changed = [p.name for p in sorted(root.glob("*.html")) if p.name not in SKIP and not p.name.startswith("google") and process(p)]
    print(f"{len(changed)} page(s) updated")
