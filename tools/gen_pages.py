"""Localized versions of the paper / J-L192 resources / map pages + standard nav everywhere + sitemap."""
import re, sys, pathlib, html
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import articles_data as ART

ROOT = pathlib.Path(sys.argv[1])
BASE = "https://kamelgazzah.github.io/dna/"
LANGS = [("en", "en", "ltr"), ("fr", "fr", "ltr"), ("ar", "ar", "rtl"), ("cn", "zh", "ltr"), ("tur", "tr", "ltr")]
BARE_EN = {"index", "ijbic_paper_msaken", "j_l192", "jl192_map", "privacy"}


def url(fam, sfx):
    return f"{fam}.html" if (sfx == "en" and fam in BARE_EN) else f"{fam}_{sfx}.html"


NAV = {  # order: intro, paper, search, res, map, salar
 "en": ["An Endless Quest...", "Msaken DNA Paper", "Searching my origins", "Resources about J-L192", "J-L192 Map", "Msaken–China link"],
 "fr": ["Une quête sans fin", "L’article ADN de Msaken", "À la recherche de mes origines", "Ressources sur le J-L192", "Carte du J-L192", "Lien Msaken–Chine"],
 "ar": ["بحث لا ينتهي...", "المقال العلمي عن مساكن", "البحث عن أصولي", "مصادر J-L192", "خريطة J-L192", "صلة مساكن - الصين"],
 "cn": ["永无止境的探索", "马萨肯 DNA 论文", "寻找我的根源", "J-L192 资源", "J-L192 地图", "马萨肯 - 中国联系"],
 "tur": ["Bitmeyen Bir Arayış", "Msaken DNA Makalesi", "Kökenlerimi Arıyorum", "J-L192 Kaynakları", "J-L192 Haritası", "Msaken–Çin Bağlantısı"],
}
NAV_FAMS = ["intro", "ijbic_paper_msaken", "search", "j_l192", "jl192_map", "salar"]


def nav_html(sfx, indent="    "):
    items = "\n".join(f'{indent}        <li><a href="{url(f, sfx)}">{t}</a></li>' for f, t in zip(NAV_FAMS, NAV[sfx]))
    return f"<nav>\n{indent}    <ul>\n{items}\n{indent}    </ul>\n{indent}</nav>"


T = {
"en": dict(skip="Skip to content", rights="All rights reserved.",
  res_title="J-L192 Haplogroup Links, DNA Resources & Communities", res_h1="J-L192 links &amp; resources",
  res_intro="Essential links, studies and communities for the J-L192 Y-DNA haplogroup.",
  res_desc="Explore curated links, DNA projects, and community groups dedicated to the J-L192 Y-DNA haplogroup, found in the Middle East, Msaken (Tunisia), and Europe.",
  about_h="About haplogroup J-L192",
  about_p="Haplogroup J-L192 is a subclade of haplogroup J, part of the larger Y-DNA haplogroup tree. It is primarily found in populations of the Middle East, particularly in Msaken, Tunisia (via J-L271), and in parts of Europe.",
  sec=["Publications &amp; profiles", "Trees, projects &amp; databases", "Maps &amp; ancient DNA", "Scientific studies", "Blogs &amp; Msaken", "Discussion forums", "Contact"],
  lab=dict(rg="Kamel El Gazzah — ResearchGate profile", ac="Kamel El Gazzah — Academia.edu profile", so="Kamel El Gazzah — StackOverflow profile",
    yfull="YFull tree for J-L192", ytree="TheYtree — J-L192", ftdna="FamilyTreeDNA J-L192 project", story="Your haplogroup story: J-L192 (FamilyTreeDNA)",
    ybrowse="L192 in YBrowse", localmap="J-L192 samples map", ytreemap="TheYtree — J-L192 map", gmap="J-L192 Google map",
    adna="Ancient DNA samples — Uzbekistan", blogL192="L192 blog", blogKG="Kamel El Gazzah blog", wiki="Msaken — Wikipedia",
    fb1="Facebook — Msaken DNA group", fb2="Facebook — J-L192 group", fb3="Facebook — Haplogroup J2 group", this_site="this site"),
  email="Send an email",
  paper_h1="Msaken, Tunisia: a common paternal ancestor confirmed by Y-chromosome DNA analysis", paper_note="",
  paper_desc="Peer-reviewed paper (IJBIC, 2024) by Kamel El Gazzah: a common paternal ancestor among Msaken families confirmed by Y-chromosome DNA analysis (J-L192 / J-L271).",
  open_pdf="Open the PDF", download="Download", journal="View on the journal site",
  map_title="J-L192 Map — Y-DNA samples from Msaken to Central Asia", map_h1="J-L192 map",
  map_intro="Known J-L192 samples, from Msaken (Tunisia) to Turkey, Iran, the Caucasus, Central Asia, China and Europe.",
  full="Open full screen", ytree_btn="TheYtree J-L192 map"),
"fr": dict(skip="Aller au contenu", rights="Tous droits réservés.",
  res_title="Haplogroupe J-L192 : liens, ressources ADN et communautés", res_h1="Liens et ressources J-L192",
  res_intro="Liens essentiels, études et communautés autour de l’haplogroupe Y-DNA J-L192.",
  res_desc="Liens choisis, projets ADN et groupes consacrés à l’haplogroupe Y-DNA J-L192, présent au Moyen-Orient, à Msaken (Tunisie) et en Europe.",
  about_h="À propos de l’haplogroupe J-L192",
  about_p="L’haplogroupe J-L192 est une sous-branche de l’haplogroupe J, au sein de l’arbre des haplogroupes Y-DNA. On le trouve principalement au Moyen-Orient, en particulier à Msaken, en Tunisie (via J-L271), ainsi que dans certaines régions d’Europe.",
  sec=["Publications et profils", "Arbres, projets et bases de données", "Cartes et ADN ancien", "Études scientifiques", "Blogs et Msaken", "Forums de discussion", "Contact"],
  lab=dict(rg="Kamel El Gazzah — profil ResearchGate", ac="Kamel El Gazzah — profil Academia.edu", so="Kamel El Gazzah — profil StackOverflow",
    yfull="Arbre YFull du J-L192", ytree="TheYtree — J-L192", ftdna="Projet FamilyTreeDNA J-L192", story="L’histoire de l’haplogroupe J-L192 (FamilyTreeDNA)",
    ybrowse="L192 dans YBrowse", localmap="Carte des échantillons J-L192", ytreemap="TheYtree — carte du J-L192", gmap="Carte Google du J-L192",
    adna="Échantillons d’ADN ancien — Ouzbékistan", blogL192="Blog L192", blogKG="Blog de Kamel El Gazzah", wiki="Msaken — Wikipédia",
    fb1="Facebook — groupe Msaken DNA", fb2="Facebook — groupe J-L192", fb3="Facebook — groupe haplogroupe J2", this_site="ce site"),
  email="Envoyer un e-mail",
  paper_h1="Msaken, Tunisie : un ancêtre paternel commun confirmé par l’analyse ADN du chromosome Y", paper_note="Article publié en anglais — titre original :",
  paper_desc="Article scientifique (IJBIC, 2024) de Kamel El Gazzah : un ancêtre paternel commun aux familles de Msaken confirmé par l’analyse du chromosome Y (J-L192 / J-L271).",
  open_pdf="Ouvrir le PDF", download="Télécharger", journal="Voir sur le site de la revue",
  map_title="Carte du J-L192 — échantillons Y-DNA de Msaken à l’Asie centrale", map_h1="Carte du J-L192",
  map_intro="Échantillons J-L192 connus, de Msaken (Tunisie) à la Turquie, l’Iran, le Caucase, l’Asie centrale, la Chine et l’Europe.",
  full="Ouvrir en plein écran", ytree_btn="Carte TheYtree du J-L192"),
"ar": dict(skip="انتقل إلى المحتوى", rights="جميع الحقوق محفوظة.",
  res_title="الهابلوغروب J-L192: روابط ومصادر ومجموعات", res_h1="روابط ومصادر J-L192",
  res_intro="روابط أساسية ودراسات ومجموعات حول الهابلوغروب J-L192 للحمض النووي Y-DNA.",
  res_desc="روابط مختارة ومشاريع ومجموعات مخصصة للهابلوغروب J-L192، الموجود في الشرق الأوسط ومساكن (تونس) وأوروبا.",
  about_h="حول الهابلوغروب J-L192",
  about_p="الهابلوغروب J-L192 فرع من الهابلوغروب J ضمن شجرة هابلوغروبات الحمض النووي Y-DNA. يوجد أساسًا لدى شعوب الشرق الأوسط، وخاصة في مساكن بتونس (عبر J-L271)، وفي بعض مناطق أوروبا.",
  sec=["منشورات وملفات شخصية", "أشجار ومشاريع وقواعد بيانات", "خرائط وحمض نووي قديم", "دراسات علمية", "مدونات ومساكن", "مجموعات النقاش", "تواصل"],
  lab=dict(rg="كمال القزاح — ملف ResearchGate", ac="كمال القزاح — ملف Academia.edu", so="كمال القزاح — ملف StackOverflow",
    yfull="شجرة YFull لـ J-L192", ytree="TheYtree — J-L192", ftdna="مشروع FamilyTreeDNA لـ J-L192", story="قصة الهابلوغروب J-L192 (FamilyTreeDNA)",
    ybrowse="L192 في YBrowse", localmap="خريطة عينات J-L192", ytreemap="TheYtree — خريطة J-L192", gmap="خريطة Google لـ J-L192",
    adna="عينات حمض نووي قديم — أوزبكستان", blogL192="مدونة L192", blogKG="مدونة كمال القزاح", wiki="مساكن — ويكيبيديا",
    fb1="فيسبوك — مجموعة Msaken DNA", fb2="فيسبوك — مجموعة J-L192", fb3="فيسبوك — مجموعة الهابلوغروب J2", this_site="هذا الموقع"),
  email="أرسل بريدًا إلكترونيًا",
  paper_h1="مساكن، تونس: جدّ أبوي مشترك تؤكده تحاليل الحمض النووي للكروموسوم Y", paper_note="المقال منشور باللغة الإنجليزية — العنوان الأصلي:",
  paper_desc="مقال علمي محكّم (IJBIC، 2024) لكمال القزاح: جدّ أبوي مشترك لعائلات مساكن تؤكده تحاليل الكروموسوم Y (J-L192 / J-L271).",
  open_pdf="افتح ملف PDF", download="تنزيل", journal="عرض على موقع المجلة",
  map_title="خريطة J-L192 — عينات Y-DNA من مساكن إلى آسيا الوسطى", map_h1="خريطة J-L192",
  map_intro="عينات J-L192 المعروفة، من مساكن (تونس) إلى تركيا وإيران والقوقاز وآسيا الوسطى والصين وأوروبا.",
  full="فتح بملء الشاشة", ytree_btn="خريطة TheYtree لـ J-L192"),
"cn": dict(skip="跳到内容", rights="保留所有权利。",
  res_title="J-L192 单倍群：链接、DNA 资源与社群", res_h1="J-L192 链接与资源",
  res_intro="关于 Y-DNA 单倍群 J-L192 的重要链接、研究与社群。",
  res_desc="精选链接、DNA 项目与社群，专注于分布在中东、马萨肯（突尼斯）和欧洲的 Y-DNA 单倍群 J-L192。",
  about_h="关于 J-L192 单倍群",
  about_p="J-L192 是 Y-DNA 单倍群树中 J 单倍群的一个下游分支，主要分布于中东人群，尤其是突尼斯马萨肯（通过 J-L271），以及欧洲部分地区。",
  sec=["论文与个人主页", "谱系树、项目与数据库", "地图与古 DNA", "科学研究", "博客与马萨肯", "讨论社群", "联系"],
  lab=dict(rg="Kamel El Gazzah — ResearchGate 主页", ac="Kamel El Gazzah — Academia.edu 主页", so="Kamel El Gazzah — StackOverflow 主页",
    yfull="YFull 的 J-L192 谱系树", ytree="TheYtree — J-L192", ftdna="FamilyTreeDNA J-L192 项目", story="J-L192 单倍群故事（FamilyTreeDNA）",
    ybrowse="YBrowse 中的 L192", localmap="J-L192 样本地图", ytreemap="TheYtree — J-L192 地图", gmap="J-L192 谷歌地图",
    adna="古 DNA 样本 — 乌兹别克斯坦", blogL192="L192 博客", blogKG="Kamel El Gazzah 的博客", wiki="马萨肯 — 维基百科",
    fb1="Facebook — Msaken DNA 小组", fb2="Facebook — J-L192 小组", fb3="Facebook — J2 单倍群小组", this_site="本站"),
  email="发送电子邮件",
  paper_h1="突尼斯马萨肯：Y 染色体 DNA 分析确认共同父系祖先", paper_note="论文以英文发表 — 原标题：",
  paper_desc="Kamel El Gazzah 的同行评审论文（IJBIC，2024）：Y 染色体分析确认马萨肯家族的共同父系祖先（J-L192 / J-L271）。",
  open_pdf="打开 PDF", download="下载", journal="在期刊网站查看",
  map_title="J-L192 地图 — 从马萨肯到中亚的 Y-DNA 样本", map_h1="J-L192 地图",
  map_intro="已知的 J-L192 样本：从马萨肯（突尼斯）到土耳其、伊朗、高加索、中亚、中国和欧洲。",
  full="全屏打开", ytree_btn="TheYtree J-L192 地图"),
"tur": dict(skip="İçeriğe geç", rights="Tüm hakları saklıdır.",
  res_title="J-L192 haplogrubu: bağlantılar, DNA kaynakları ve topluluklar", res_h1="J-L192 bağlantıları ve kaynakları",
  res_intro="J-L192 Y-DNA haplogrubu için temel bağlantılar, çalışmalar ve topluluklar.",
  res_desc="Orta Doğu, Msaken (Tunus) ve Avrupa’da görülen J-L192 Y-DNA haplogrubuna ayrılmış seçkin bağlantılar, DNA projeleri ve topluluklar.",
  about_h="J-L192 haplogrubu hakkında",
  about_p="J-L192 haplogrubu, Y-DNA haplogrup ağacındaki J haplogrubunun bir alt koludur. Başta Orta Doğu halklarında, özellikle Tunus’un Msaken kentinde (J-L271 üzerinden) ve Avrupa’nın bazı bölgelerinde görülür.",
  sec=["Yayınlar ve profiller", "Ağaçlar, projeler ve veri tabanları", "Haritalar ve antik DNA", "Bilimsel çalışmalar", "Bloglar ve Msaken", "Tartışma grupları", "İletişim"],
  lab=dict(rg="Kamel El Gazzah — ResearchGate profili", ac="Kamel El Gazzah — Academia.edu profili", so="Kamel El Gazzah — StackOverflow profili",
    yfull="J-L192 için YFull ağacı", ytree="TheYtree — J-L192", ftdna="FamilyTreeDNA J-L192 projesi", story="J-L192 haplogrup hikâyesi (FamilyTreeDNA)",
    ybrowse="YBrowse’ta L192", localmap="J-L192 örnek haritası", ytreemap="TheYtree — J-L192 haritası", gmap="J-L192 Google haritası",
    adna="Antik DNA örnekleri — Özbekistan", blogL192="L192 blogu", blogKG="Kamel El Gazzah blogu", wiki="Msaken — Vikipedi",
    fb1="Facebook — Msaken DNA grubu", fb2="Facebook — J-L192 grubu", fb3="Facebook — J2 haplogrubu grubu", this_site="bu site"),
  email="E-posta gönder",
  paper_h1="Msaken, Tunus: Y kromozomu DNA analiziyle doğrulanan ortak baba soyu atası", paper_note="Makale İngilizce yayımlanmıştır — özgün başlık:",
  paper_desc="Kamel El Gazzah’ın hakemli makalesi (IJBIC, 2024): Msaken ailelerinin ortak baba soyu atası Y kromozomu analiziyle doğrulandı (J-L192 / J-L271).",
  open_pdf="PDF’i aç", download="İndir", journal="Dergi sitesinde görüntüle",
  map_title="J-L192 haritası — Msaken’den Orta Asya’ya Y-DNA örnekleri", map_h1="J-L192 haritası",
  map_intro="Msaken’den (Tunus) Türkiye, İran, Kafkasya, Orta Asya, Çin ve Avrupa’ya bilinen J-L192 örnekleri.",
  full="Tam ekran aç", ytree_btn="TheYtree J-L192 haritası"),
}

PAPER_EN_TITLE = "Msaken, Tunisia: A Common Paternal Ancestor Confirmed by Y Chromosome DNA Analysis"
PDF = "docs/292-Article%20Text-2835-2-10-20240220.pdf"
GMAP = "https://www.google.com/maps/d/embed?mid=1FcDPJMRJMdEO36f1gV3BEXoY-x5rUyJ8&amp;ehbc=2E312F"

# (key or literal title, url, domain); key None = untranslated publication title
RES_SECTIONS = [
  [(None, PAPER_EN_TITLE, "https://researchlakejournals.com/index.php/IJBIC/article/view/292", "researchlakejournals.com"),
   ("rg", None, "https://www.researchgate.net/profile/Kamel-Gazzah", "researchgate.net"),
   ("ac", None, "https://independent.academia.edu/KamelALGAZZAH", "academia.edu"),
   ("so", None, "https://stackoverflow.com/users/6774506/kemal-al-gazzah", "stackoverflow.com"),
   ],
  [("yfull", None, "https://www.yfull.com/tree/J-L192/", "yfull.com"),
   ("ytree", None, "https://www.theytree.com/tree/J-L192", "theytree.com"),
   ("ftdna", None, "https://www.familytreedna.com/groups/j-2-l-1922/about", "familytreedna.com"),
   ("story", None, "https://discover.familytreedna.com/y-dna/J-L192/story", "discover.familytreedna.com"),
   ("ybrowse", None, "https://ybrowse.org/gb2/gbrowse_details/chrY?ref=chrY;start=6885301;end=6885301;name=L192.2;class=Sequence;feature_id=32824;db_id=chrY%3Adatabase", "ybrowse.org")],
  [("localmap", None, "@map", "@this"),
   ("ytreemap", None, "https://www.theytree.com/map/J-L192", "theytree.com"),
   ("gmap", None, GMAP, "google.com/maps"),
   ("adna", None, "https://haplotree.info/maps/ancient_dna/slideshow_samples.php?searchcolumn=Country&amp;searchfor=Uzbekistan&amp;ybp=500000,0", "haplotree.info")],
  [(None, "A pangenome reference of 36 Chinese populations", "https://www.nature.com/articles/s41586-023-06173-7", "nature.com"),
   (None, "Haplotypes for 13 Y-chromosomal STR loci in South Tunisian population (Sfax region)", "https://pubmed.ncbi.nlm.nih.gov/16293385/", "pubmed.ncbi.nlm.nih.gov"),
   (None, "Sousse: extreme genetic heterogeneity in North Africa", "https://www.nature.com/articles/jhg201499", "nature.com")],
  [("blogL192", None, "https://l1922.blogspot.com/", "l1922.blogspot.com"),
   ("blogKG", None, "https://kamelgazzah.blogspot.com/", "kamelgazzah.blogspot.com"),
   ("wiki", None, "https://en.wikipedia.org/wiki/M%27saken", "wikipedia.org")],
  [("fb1", None, "https://www.facebook.com/groups/msaken.dna", "facebook.com"),
   ("fb2", None, "https://www.facebook.com/groups/120916564674602/", "facebook.com"),
   ("fb3", None, "https://www.facebook.com/groups/2406627768", "facebook.com")],
]

REDIRECT = """    <!-- Language redirect: browser language (or the visitor's saved choice) -> translated page; default English -->
    <script>
        (function () {
            try {
                var family = "%s";
                var map = { fr: "fr", ar: "ar", zh: "cn", tr: "tur" };
                var target = null;
                var pref = localStorage.getItem("langPref");
                if (pref) {
                    if (pref !== "en") target = pref;
                } else {
                    var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
                    for (var i = 0; i < langs.length; i++) {
                        var c = String(langs[i] || "").slice(0, 2).toLowerCase();
                        if (c === "en") break;
                        if (map[c]) { target = map[c]; break; }
                    }
                }
                if (target && /^(fr|ar|cn|tur)$/.test(target)) {
                    window.__langRedirect = true;
                    location.replace((family === "index" ? "index_" : family + "_") + target + ".html" + location.search + location.hash);
                }
            } catch (e) { }
        })();
    </script>
"""


def page(fam, sfx, lang, d, title, desc, main):
    alts = "\n".join(f'    <link rel="alternate" hreflang="{lg}" href="{BASE}{url(fam, sx)}" />' for sx, lg, _ in LANGS)
    alts += f'\n    <link rel="alternate" hreflang="x-default" href="{BASE}{url(fam, "en")}" />'
    own = BASE + url(fam, sfx)
    redirect = REDIRECT % fam if sfx == "en" else ""
    t = html.escape(html.unescape(title), quote=False)
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{d}">

<head>
{redirect}    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="index, follow">
    <link rel="icon" href="favicon.ico" type="image/x-icon">
    <title>{t}</title>
    <meta name="description" content="{html.escape(desc)}">
    <meta name="keywords" content="J-L192, J-L271, Y-DNA, haplogroup, DNA genealogy, Msaken Tunisia, J2 haplogroup, FamilyTreeDNA, YFull, Kamel El Gazzah">
    <meta name="author" content="Kamel El Gazzah">
    <link rel="canonical" href="{own}" />
{alts}
    <meta property="og:type" content="website">
    <meta property="og:title" content="{html.escape(html.unescape(title))}">
    <meta property="og:description" content="{html.escape(desc)}">
    <meta property="og:url" content="{own}">
    <meta property="og:image" content="{BASE}cover.jpg">
    <meta name="theme-color" content="#0b1a2a">
    <link rel="stylesheet" href="styles.css?v=2.0" />
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-M5R0HK2H98"></script>
    <script src="js/scripts.js?v=2.0"></script>
    <script src="js/analytics.js"></script>
    <script src="js/track.js" defer></script>
</head>

<body>
    <a class="skip-link" href="#content">{T[sfx]["skip"]}</a>
    <div id="header"></div>
    {nav_html(sfx)}

{main}

    <footer>
        <p>&copy; 2026 Kamel El Gazzah — {T[sfx]["rights"]}</p>
    </footer>
    <script>
        menu();
    </script>
</body>

</html>
'''


def res_main(sfx):
    t = T[sfx]
    secs = []
    for i, items in enumerate(RES_SECTIONS):
        lis = []
        for key, lit, href, dom in items:
            label = lit if key is None else t["lab"][key]
            if href == "@map":
                href, dom = url("jl192_map", sfx), t["lab"]["this_site"]
                lis.append(f'                <li><a href="{href}"><strong>{label}</strong><span>{dom}</span></a></li>')
            else:
                lang_attr = ' lang="en" dir="ltr"' if key is None and sfx != "en" else ""
                lis.append(f'                <li><a href="{href}" target="_blank" rel="noopener"{lang_attr}><strong>{label}</strong><span>{dom}</span></a></li>')
        secs.append(f'''        <section>
            <h2>{t["sec"][i]}</h2>
            <ul class="link-grid">
{chr(10).join(lis)}
            </ul>
        </section>''')
    return f'''    <main class="wide" id="content">
        <h1>{t["res_h1"]}</h1>
        <p class="page-intro">{t["res_intro"]}</p>

{ART.section(sfx)}

        <section>
            <h2>{t["about_h"]}</h2>
            <p>{t["about_p"]}</p>
        </section>

{chr(10).join(secs)}

        <section>
            <h2>{t["sec"][6]}</h2>
            <p><a class="btn btn-outline" href="mailto:kamelgazzah@gmail.com">{t["email"]}</a></p>
        </section>
    </main>'''


def paper_main(sfx):
    t = T[sfx]
    note = f'\n        <p class="page-intro">{t["paper_note"]} <em lang="en" dir="ltr">{PAPER_EN_TITLE}</em></p>' if t["paper_note"] else ""
    return f'''    <main class="wide" id="content">
        <h1>{t["paper_h1"]}</h1>{note}
        <ul class="meta-line">
            <li>IJBIC</li>
            <li>2024</li>
            <li>Y-DNA · J-L192 · J-L271</li>
        </ul>
        <div class="actions">
            <a class="btn btn-primary" href="{PDF}" target="_blank" rel="noopener">{t["open_pdf"]}</a>
            <a class="btn btn-outline" href="{PDF}" download>{t["download"]}</a>
            <a class="btn btn-outline" href="https://researchlakejournals.com/index.php/IJBIC/article/view/292" target="_blank" rel="noopener">{t["journal"]}</a>
        </div>
        <div class="embed-card embed-pdf">
            <iframe src="{PDF}#toolbar=1&amp;navpanes=0&amp;scrollbar=1" title="{html.escape(t["paper_h1"])} (PDF)" loading="lazy"></iframe>
        </div>
    </main>'''


def map_main(sfx):
    t = T[sfx]
    return f'''    <main class="wide" id="content">
        <h1>{t["map_h1"]}</h1>
        <p class="page-intro">{t["map_intro"]}</p>
        <div class="embed-card embed-map">
            <iframe src="{GMAP}" title="{html.escape(t["map_h1"])}" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
        <div class="actions">
            <a class="btn btn-outline" href="https://www.google.com/maps/d/viewer?mid=1FcDPJMRJMdEO36f1gV3BEXoY-x5rUyJ8" target="_blank" rel="noopener">{t["full"]}</a>
            <a class="btn btn-outline" href="https://www.theytree.com/map/J-L192" target="_blank" rel="noopener">{t["ytree_btn"]}</a>
        </div>
{ART.read_also("bmac", sfx)}
    </main>'''


# 1) generate the 15 pages
for sfx, lang, d in LANGS:
    t = T[sfx]
    out = {
        "j_l192": page("j_l192", sfx, lang, d, t["res_title"], t["res_desc"], res_main(sfx)),
        "ijbic_paper_msaken": page("ijbic_paper_msaken", sfx, lang, d, t["paper_h1"], t["paper_desc"], paper_main(sfx)),
        "jl192_map": page("jl192_map", sfx, lang, d, t["map_title"], t["map_intro"], map_main(sfx)),
    }
    for fam, content in out.items():
        (ROOT / url(fam, sfx)).write_text(content, encoding="utf-8", newline="\n")
        print("generated", url(fam, sfx))

# 2) standard nav + localized links in the other pages
generated = {url(f, s) for f in ("j_l192", "ijbic_paper_msaken", "jl192_map", "privacy") for s, _, _ in LANGS}
for p in sorted(ROOT.glob("*.html")):
    m = re.match(r"^(index|intro|search|salar)(?:_(en|fr|ar|cn|tur))?\.html$", p.name)
    if not m or p.name in generated:
        continue
    sfx = m.group(2) or "en"
    s = orig = p.read_text(encoding="utf-8")
    s = re.sub(r"<nav>\s*<ul>.*?</ul>\s*</nav>", lambda _m: nav_html(sfx), s, count=1, flags=re.S)
    if sfx != "en":
        for fam in ("ijbic_paper_msaken", "j_l192", "jl192_map"):
            s = s.replace(f'href="{fam}.html"', f'href="{url(fam, sfx)}"')
    if s != orig:
        p.write_text(s, encoding="utf-8", newline="\n")
        print("nav/links", p.name)


# ---------------------------------------------------------------- privacy pages
P = {
"en": dict(title="Privacy & visit statistics", intro="This is a personal, non-commercial website. To understand how it is used, a few technical details are recorded for every page viewed.",
  s=[("What is recorded", ["Date and time of the visit", "Your IP address", "The page visited, its title and language", "The page you came from (referrer), if any"]),
     ("Why", "Only to measure the audience of the site: number of visits, pages read, approximate geographic origin. No data is sold or shared, and no advertising profile is built."),
     ("Where the data is stored", "In a Google Sheet (Google LLC) that only the author of the site can access. To obtain the IP address, your browser queries the ipify service (api.ipify.org). The site also uses Google Analytics for audience statistics."),
     ("How long", "12 months, after which the data is deleted automatically."),
     ("Legal basis", "The legitimate interest of the site’s author in measuring its audience."),
     ("Your rights", "You can ask for access to your data, its correction or deletion, or object to its collection, by writing to <a href=\"mailto:kamelgazzah@gmail.com\">kamelgazzah@gmail.com</a>."),
     ("Not being counted", "Open any page of the site with <code>?notrack</code> at the end of the address: your browser will no longer be counted. To undo, use <code>?track</code>.")],
  btn="Stop counting my visits", controller="Data controller: Kamel El Gazzah — kamelgazzah@gmail.com", updated="Last updated: 5 December 2026"),
"fr": dict(title="Confidentialité et mesure d’audience", intro="Ce site est personnel et non commercial. Pour comprendre comment il est consulté, quelques informations techniques sont enregistrées à chaque page vue.",
  s=[("Ce qui est enregistré", ["La date et l’heure de la visite", "Votre adresse IP", "La page visitée, son titre et sa langue", "La page d’où vous venez (provenance), le cas échéant"]),
     ("Pourquoi", "Uniquement pour mesurer l’audience du site : nombre de visites, pages lues, origine géographique approximative. Aucune donnée n’est vendue ni partagée, et aucun profil publicitaire n’est constitué."),
     ("Où sont stockées les données", "Dans une feuille Google Sheets (Google LLC) accessible uniquement par l’auteur du site. Pour obtenir l’adresse IP, votre navigateur interroge le service ipify (api.ipify.org). Le site utilise aussi Google Analytics pour les statistiques d’audience."),
     ("Durée de conservation", "12 mois, puis suppression automatique."),
     ("Base légale", "L’intérêt légitime de l’auteur du site à mesurer son audience."),
     ("Vos droits", "Vous pouvez demander l’accès à vos données, leur rectification ou leur effacement, ou vous opposer à leur collecte, en écrivant à <a href=\"mailto:kamelgazzah@gmail.com\">kamelgazzah@gmail.com</a>."),
     ("Ne pas être compté", "Ouvrez n’importe quelle page du site avec <code>?notrack</code> à la fin de l’adresse : votre navigateur ne sera plus comptabilisé. Pour annuler : <code>?track</code>.")],
  btn="Ne plus compter mes visites", controller="Responsable du traitement : Kamel El Gazzah — kamelgazzah@gmail.com", updated="Dernière mise à jour : 5 décembre 2026"),
"ar": dict(title="الخصوصية وإحصاءات الزيارات", intro="هذا موقع شخصي غير تجاري. لفهم كيفية استخدامه، تُسجَّل بعض المعلومات التقنية عند كل صفحة تتم زيارتها.",
  s=[("ما الذي يُسجَّل", ["تاريخ الزيارة ووقتها", "عنوان IP الخاص بك", "الصفحة التي تمت زيارتها وعنوانها ولغتها", "الصفحة التي أتيت منها، إن وُجدت"]),
     ("لماذا", "فقط لقياس جمهور الموقع: عدد الزيارات، الصفحات المقروءة، الأصل الجغرافي التقريبي. لا تُباع أي بيانات ولا تُشارك، ولا يُنشأ أي ملف إعلاني."),
     ("أين تُخزَّن البيانات", "في جدول Google Sheets (شركة Google LLC) لا يصل إليه إلا صاحب الموقع. للحصول على عنوان IP، يستعلم متصفحك خدمة ipify (api.ipify.org). يستخدم الموقع أيضًا Google Analytics لإحصاءات الجمهور."),
     ("مدة الاحتفاظ", "12 شهرًا، ثم تُحذف البيانات تلقائيًا."),
     ("الأساس القانوني", "المصلحة المشروعة لصاحب الموقع في قياس جمهوره."),
     ("حقوقك", "يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، أو الاعتراض على جمعها، بمراسلة <a href=\"mailto:kamelgazzah@gmail.com\">kamelgazzah@gmail.com</a>."),
     ("عدم احتساب زياراتك", "افتح أي صفحة من الموقع مع إضافة <code dir=\"ltr\">?notrack</code> في آخر العنوان: لن يُحتسب متصفحك بعد ذلك. للإلغاء: <code dir=\"ltr\">?track</code>.")],
  btn="أوقف احتساب زياراتي", controller="المسؤول عن المعالجة: كمال القزاح — kamelgazzah@gmail.com", updated="آخر تحديث: 5 ديسمبر 2026"),
"cn": dict(title="隐私与访问统计", intro="这是一个非商业性的个人网站。为了解网站的使用情况，每次浏览页面时会记录少量技术信息。",
  s=[("记录的内容", ["访问的日期和时间", "您的 IP 地址", "所访问的页面、标题和语言", "您来自的页面（来源），如有"]),
     ("目的", "仅用于统计网站访问量：访问次数、阅读的页面、大致地理来源。不会出售或分享任何数据，也不会建立广告画像。"),
     ("数据存储位置", "存储在仅网站作者可访问的 Google 表格（Google LLC）中。为获取 IP 地址，您的浏览器会查询 ipify 服务（api.ipify.org）。本网站还使用 Google Analytics 进行访问统计。"),
     ("保存期限", "12 个月，之后自动删除。"),
     ("法律依据", "网站作者统计访问量的正当利益。"),
     ("您的权利", "您可以发送邮件至 <a href=\"mailto:kamelgazzah@gmail.com\">kamelgazzah@gmail.com</a>，要求查阅、更正或删除您的数据，或反对数据收集。"),
     ("不被统计", "在网站任意页面地址末尾加上 <code>?notrack</code> 打开：您的浏览器将不再被统计。如需恢复，请使用 <code>?track</code>。")],
  btn="不再统计我的访问", controller="数据控制者：Kamel El Gazzah — kamelgazzah@gmail.com", updated="最后更新：2026 年 12 月 5 日"),
"tur": dict(title="Gizlilik ve ziyaret istatistikleri", intro="Bu kişisel ve ticari olmayan bir web sitesidir. Nasıl kullanıldığını anlamak için görüntülenen her sayfada birkaç teknik bilgi kaydedilir.",
  s=[("Neler kaydedilir", ["Ziyaretin tarihi ve saati", "IP adresiniz", "Ziyaret edilen sayfa, başlığı ve dili", "Geldiğiniz sayfa (yönlendiren), varsa"]),
     ("Neden", "Yalnızca sitenin ziyaretçi sayısını ölçmek için: ziyaret sayısı, okunan sayfalar, yaklaşık coğrafi köken. Hiçbir veri satılmaz veya paylaşılmaz, reklam profili oluşturulmaz."),
     ("Veriler nerede saklanır", "Yalnızca site sahibinin erişebildiği bir Google E-Tablosunda (Google LLC). IP adresini almak için tarayıcınız ipify hizmetini (api.ipify.org) sorgular. Site ayrıca ziyaretçi istatistikleri için Google Analytics kullanır."),
     ("Saklama süresi", "12 ay; ardından veriler otomatik olarak silinir."),
     ("Hukuki dayanak", "Site sahibinin ziyaretçi sayısını ölçmekteki meşru menfaati."),
     ("Haklarınız", "<a href=\"mailto:kamelgazzah@gmail.com\">kamelgazzah@gmail.com</a> adresine yazarak verilerinize erişim, düzeltme veya silme talep edebilir ya da toplanmasına itiraz edebilirsiniz."),
     ("Sayılmamak", "Sitenin herhangi bir sayfasını adresin sonuna <code>?notrack</code> ekleyerek açın: tarayıcınız artık sayılmaz. Geri almak için <code>?track</code>.")],
  btn="Ziyaretlerimi saymayı durdur", controller="Veri sorumlusu: Kamel El Gazzah — kamelgazzah@gmail.com", updated="Son güncelleme: 5 Aralık 2026"),
}


def privacy_main(sfx):
    d = P[sfx]
    parts = []
    for h, body in d["s"]:
        if isinstance(body, list):
            parts.append(f"        <h2>{h}</h2>\n        <ul>\n" + "\n".join(f"            <li>{x}</li>" for x in body) + "\n        </ul>")
        else:
            parts.append(f"        <h2>{h}</h2>\n        <p>{body}</p>")
    return f'''    <article id="content">
        <h1>{d["title"]}</h1>
        <p>{d["intro"]}</p>
{chr(10).join(parts)}
        <p><a class="btn btn-outline" href="{url("privacy", sfx)}?notrack">{d["btn"]}</a></p>
        <footer>
            <p>{d["controller"]}</p>
            <p>{d["updated"]}</p>
        </footer>
    </article>'''


for sfx, lang, d_ in LANGS:
    (ROOT / url("privacy", sfx)).write_text(
        page("privacy", sfx, lang, d_, P[sfx]["title"], P[sfx]["intro"], privacy_main(sfx)), encoding="utf-8", newline="\n")
    print("generated", url("privacy", sfx))


# 3) sitemap
fams = [("index", "1.0"), ("intro", "0.8"), ("search", "0.8"), ("salar", "0.8"),
        ("ijbic_paper_msaken", "0.8"), ("j_l192", "0.7"), ("jl192_map", "0.6"), ("privacy", "0.3")]
entries = []
for fam, prio in fams:
    for sx, _, _ in LANGS:
        u = url(fam, sx)
        if (ROOT / u).exists():
            entries.append(f"  <url>\n    <loc>{BASE}{u}</loc>\n    <lastmod>2026-12-05</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{prio}</priority>\n  </url>")
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(entries) + "\n</urlset>\n", encoding="utf-8", newline="\n")
print("sitemap", len(entries), "urls")
