"""Generates surnames_<lang>.html (5 languages): the family names of Msaken (SmartDNA V0.9.5; genetic data and one page per name: V0.9.6).

Head, menu and footer are copied from stories_<lang>.html; only the title, description, URLs and <main> change.
The search runs in the visitor's browser (js/surnames-page.js) with the files published from SmartDNA
(Administration > Noms de famille > Publier): surnames/index.json (the names and their search keys),
surnames/cards-NN.json (the cards) and js/surnames-core.js (the search). Do not edit these files by hand.
Nothing typed by the visitor is sent, except a search without result, counted anonymously (text and language only).

    python tools/gen_surnames.py .
"""
import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import og_tags  # noqa: E402

LANGS = {
    "en": {
        "title": "Family names of Msaken",
        "desc": "Family names of Msaken (Tunisia): search a name in Arabic or in Latin letters and see its card — qsar, ways of writing it, associated names, estimated number and frequency, notable people and links.",
        "kicker": "Msaken DNA",
        "h1": "The family names of Msaken",
        "lead": "Type a family name in Arabic or in Latin letters, in any of its usual spellings: its card gives the qsar, the ways of writing it, the associated names, an estimate of its number in Msaken, notable people and links.",
        "label": "Family name",
        "ph": "e.g. Gazzah, القزاح…",
        "help": "Spelling does not matter much: « Ouertani », « Wertani » and « الورتاني » lead to the same card.",
        "browse": "All the names",
        "all": "All",
        "how_t": "About these cards",
        "how": ["Each card is written and checked by hand before being published; new cards are added regularly.",
                "Numbers are estimates computed from a population list of the city of Msaken, rounded; no person is published.",
                "Paternal lineages (Y-DNA, SmartDNA V0.9.6): only testers of the name who accepted the publication; a lineage is given from 3 testers on, its modal haplotype from 5 on. Each name also has its own page.",
                "A name missing or a correction? Use « Suggest this name » or « Suggest a correction »: the message reaches the author of the site."],
        "more": "Members of SmartDNA can also build their family tree and follow their paternal line.",
        "more_link": "Discover SmartDNA",
    },
    "fr": {
        "title": "Noms de famille de Msaken",
        "desc": "Noms de famille de Msaken (Tunisie) : cherchez un nom en arabe ou en lettres latines et consultez sa fiche — qsar, écritures, noms associés, nombre et fréquence estimés, personnalités et liens.",
        "kicker": "Msaken DNA",
        "h1": "Les noms de famille de Msaken",
        "lead": "Tapez un nom de famille en arabe ou en lettres latines, dans l’une de ses écritures habituelles : sa fiche donne le qsar, les écritures, les noms associés, une estimation de son nombre à Msaken, des personnalités et des liens.",
        "label": "Nom de famille",
        "ph": "ex. Gazzah, القزاح…",
        "help": "L’orthographe compte peu : « Ouertani », « Wertani » et « الورتاني » mènent à la même fiche.",
        "browse": "Tous les noms",
        "all": "Tous",
        "how_t": "À propos de ces fiches",
        "how": ["Chaque fiche est rédigée et vérifiée à la main avant d’être publiée ; de nouvelles fiches s’ajoutent régulièrement.",
                "Les nombres sont des estimations calculées sur une liste de population de la ville de Msaken, arrondies ; aucune personne n’est publiée.",
                "Lignées paternelles (ADN-Y, SmartDNA V0.9.6) : seulement les testeurs du nom qui ont accepté la publication ; une lignée est indiquée à partir de 3 testeurs, son haplotype modal à partir de 5. Chaque nom a aussi sa propre page.",
                "Un nom manque, une correction ? Utilisez « Proposer ce nom » ou « Proposer une correction » : le message parvient à l’auteur du site."],
        "more": "Les membres de SmartDNA peuvent aussi construire leur arbre généalogique et suivre leur lignée paternelle.",
        "more_link": "Découvrir SmartDNA",
    },
    "ar": {
        "title": "ألقاب مساكن",
        "desc": "ألقاب مساكن (تونس): ابحث عن لقب بالعربية أو بالحروف اللاتينية واطّلع على بطاقته — القصر، وطرق الكتابة، والألقاب المرتبطة، والعدد والتواتر المقدَّران، والشخصيات والروابط.",
        "kicker": "Msaken DNA",
        "h1": "ألقاب مساكن",
        "lead": "اكتب لقبًا بالعربية أو بالحروف اللاتينية، بإحدى كتاباته المعتادة: تعطي بطاقته القصر، وطرق الكتابة، والألقاب المرتبطة، وتقديرًا لعدده في مساكن، وشخصيات وروابط.",
        "label": "اللقب",
        "ph": "مثال: القزاح، Gazzah…",
        "help": "لا يهمّ الإملاء كثيرًا: «الورتاني» و«Ouertani» و«Wertani» تقود إلى البطاقة نفسها.",
        "browse": "كل الألقاب",
        "all": "الكل",
        "how_t": "حول هذه البطاقات",
        "how": ["تُكتب كل بطاقة وتُراجع يدويًا قبل نشرها؛ وتُضاف بطاقات جديدة بانتظام.",
                "الأعداد تقديرات محسوبة من قائمة سكان مدينة مساكن، ومقرّبة؛ ولا يُنشر أي شخص.",
                "السلالات الأبوية (الحمض النووي Y): فقط المختبَرون الذين يحملون اللقب وقبلوا النشر؛ لا تُذكر سلالة إلا ابتداءً من 3 مختبَرين، ولا نمطها الفرداني الغالب إلا ابتداءً من 5. ولكل لقب صفحته الخاصة أيضًا.",
                "لقب ناقص أو تصحيح؟ استعمل «اقترح هذا اللقب» أو «اقترح تصحيحًا»: تصل الرسالة إلى صاحب الموقع."],
        "more": "يمكن لأعضاء SmartDNA أيضًا بناء شجرة عائلتهم وتتبّع سلالتهم الأبوية.",
        "more_link": "اكتشف SmartDNA",
    },
    "cn": {
        "title": "马萨肯的姓氏",
        "desc": "马萨肯（突尼斯）的姓氏：用阿拉伯字母或拉丁字母搜索姓氏并查看其卡片——所属卡斯尔（qsar）、写法、相关姓氏、估计人数和频率、知名人物及链接。",
        "kicker": "Msaken DNA",
        "h1": "马萨肯的姓氏",
        "lead": "用阿拉伯字母或拉丁字母输入一个姓氏（任何常见写法均可）：其卡片列出所属卡斯尔、写法、相关姓氏、在马萨肯的估计人数、知名人物和链接。",
        "label": "姓氏",
        "ph": "例如 Gazzah、القزاح…",
        "help": "拼写差异影响不大：« Ouertani »、« Wertani » 和 « الورتاني » 指向同一张卡片。",
        "browse": "全部姓氏",
        "all": "全部",
        "how_t": "关于这些卡片",
        "how": ["每张卡片在发布前均经人工撰写和核对；新卡片会定期添加。",
                "人数为根据马萨肯市人口名单计算并取整的估计值；不公布任何个人。",
                "父系世系（Y-DNA）：仅包括同意公开的此姓氏检测者；至少 3 位检测者才列出一个世系，至少 5 位才列出其众数单倍型。每个姓氏也有自己的页面。",
                "缺少某个姓氏或需要更正？请使用「推荐此姓氏」或「提出更正」：消息将送达本站作者。"],
        "more": "SmartDNA 会员还可以建立家谱并追溯父系。",
        "more_link": "了解 SmartDNA",
    },
    "tur": {
        "title": "Msaken’in soyadları",
        "desc": "Msaken’in (Tunus) soyadları: bir soyadını Arap ya da Latin harfleriyle arayın ve kartını görün — qsar, yazılışlar, ilişkili adlar, tahmini sayı ve sıklık, tanınmış kişiler ve bağlantılar.",
        "kicker": "Msaken DNA",
        "h1": "Msaken’in soyadları",
        "lead": "Bir soyadını Arap ya da Latin harfleriyle, olağan yazılışlarından biriyle yazın: kartı qsar’ı, yazılışları, ilişkili adları, Msaken’deki sayısının tahminini, tanınmış kişileri ve bağlantıları verir.",
        "label": "Soyadı",
        "ph": "örn. Gazzah, القزاح…",
        "help": "Yazım pek önemli değil: « Ouertani », « Wertani » ve « الورتاني » aynı karta götürür.",
        "browse": "Tüm adlar",
        "all": "Tümü",
        "how_t": "Bu kartlar hakkında",
        "how": ["Her kart yayımlanmadan önce elle yazılır ve denetlenir; düzenli olarak yeni kartlar eklenir.",
                "Sayılar, Msaken şehrinin bir nüfus listesinden hesaplanan ve yuvarlanan tahminlerdir; hiçbir kişi yayımlanmaz.",
                "Baba soy hatları (Y-DNA): yalnızca yayına izin veren, bu adı taşıyan test yaptıranlar; bir soy hattı 3 test yaptırandan, modal haplotipi 5’ten itibaren gösterilir. Her adın ayrıca kendi sayfası vardır.",
                "Eksik bir ad ya da bir düzeltme mi var? « Bu adı öner » ya da « Düzeltme öner » düğmesini kullanın: mesaj sitenin yazarına ulaşır."],
        "more": "SmartDNA üyeleri ayrıca soy ağaçlarını kurabilir ve baba soy hatlarını izleyebilir.",
        "more_link": "SmartDNA’yı keşfedin",
    },
}

e = html.escape


def main_html(t, lang):
    how = "".join(f"<li>{e(x)}</li>" for x in t["how"])
    return f"""
        <!-- generated by tools/gen_surnames.py — edit the script, not this block -->
        <link rel="stylesheet" href="surnames.css?v=2">
        <section class="sd-hero sn-hero">
            <p class="sd-kicker">{e(t["kicker"])}</p>
            <h1>{e(t["h1"])}</h1>
            <p class="sd-lead">{e(t["lead"])}</p>
        </section>
        <section id="surnames" class="sn" data-lang="{lang}">
            <form class="sn-form" id="sn-form" role="search">
                <label for="sn-q">{e(t["label"])}</label>
                <input id="sn-q" type="search" dir="auto" autocomplete="off" spellcheck="false" placeholder="{e(t["ph"])}" aria-controls="sn-results">
                <p class="sn-help">{e(t["help"])}</p>
                <ul class="sn-results" id="sn-results" role="listbox" aria-live="polite"></ul>
            </form>
            <div class="sn-card" id="sn-card" aria-live="polite"></div>
            <div class="sn-browse" id="sn-browse">
                <h2>{e(t["browse"])} <small id="sn-count"></small></h2>
                <div class="sn-qsars" id="sn-qsars" role="group"></div>
                <ul class="sn-all" id="sn-all"></ul>
            </div>
        </section>
        <section class="sd-box sn-how">
            <h2>{e(t["how_t"])}</h2>
            <ul>{how}</ul>
            <p>{e(t["more"])} <a href="smartdna_{lang}.html">{e(t["more_link"])} →</a></p>
        </section>
        <script type="module" src="js/surnames-page.js?v=2"></script>
"""


def build(root: Path):
    for lang, t in LANGS.items():
        src = (root / f"stories_{lang}.html").read_text(encoding="utf-8")
        out = src.replace("stories_", "surnames_")
        # the language redirect of the English page names its family: this page, not the stories it is copied from
        out = out.replace('var family = "stories";', 'var family = "surnames";')
        out = re.sub(r"<title>.*?</title>", f"<title>{e(t['title'])} | Kamel El Gazzah</title>", out, count=1, flags=re.S)
        out = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta name="twitter:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'<main class="wide" id="content">.*?</main>', lambda m: f'<main class="wide surnames-page" id="content">{main_html(t, lang)}    </main>', out, count=1, flags=re.S)
        assert "smartdna:content" not in out
        (root / f"surnames_{lang}.html").write_text(out, encoding="utf-8", newline="")
        # the share tags copied from stories_<lang>.html are written again for this page (tools/og_tags.py)
        og_tags.process(root / f"surnames_{lang}.html")
        print("written", f"surnames_{lang}.html")


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
