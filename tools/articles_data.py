"""Medium articles: data (5 languages) + card HTML. Shared by gen_pages.py and patch_read_also.py."""

ICON = {
 "mosque": '<path d="M2.5 21h19"/><path d="M4.5 21V11.5a7.5 7.5 0 0 1 15 0V21"/><path d="M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21"/><path d="M12 4V2"/>',
 "search": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 21 21"/><path class="dna-a" d="M8.6 7.4c0 1.6 3.8 1.6 3.8 3.1s-3.8 1.6-3.8 3.1"/><path class="dna-b" d="M12.4 7.4c0 1.6-3.8 1.6-3.8 3.1s3.8 1.6 3.8 3.1"/>',
 "citadel": '<path d="M2.5 21h19"/><path d="M4 21V10h2.5V7.5H9V10h2V6h2v4h2V7.5h2.5V10H20v11"/><path d="M10 21v-4.5h4V21"/>',
 "mtdna": '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5" stroke-dasharray="2.2 2.2"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2"/>',
 "neolithic": '<circle cx="6" cy="8" r="2.4"/><path d="M2.6 19v-2.2a3.4 3.4 0 0 1 6.8 0V19"/><circle cx="14.5" cy="6.5" r="1.5"/><circle cx="19.5" cy="6.5" r="1.5"/><circle cx="14.5" cy="12" r="1.5"/><circle cx="19.5" cy="12" r="1.5"/><path d="M12.5 17.5h9"/>',
 "route": '<circle cx="5" cy="17.5" r="2.2"/><circle cx="19" cy="6.5" r="2.2"/><path d="M6.9 16.1c2.4-3.9 3.6-1.6 5.6-4.6s3-3.9 4.6-3.6" stroke-dasharray="2.4 2.4"/><path d="M3 21.5h18" opacity=".45"/>',
}

ARTICLES = [
 dict(id="kairouan", icon="mosque", url="https://medium.com/@kamelgazzah/the-khorasanians-of-kairouan-98b3e8294b99",
   title="The Khorasanians of Kairouan",
   tag=dict(en="History", fr="Histoire", ar="تاريخ", cn="历史", tur="Tarih"),
   sum=dict(en="On the Khorasanian presence in early Islamic Kairouan and what it may tell us about the population history of Tunisia.",
            fr="La présence khorasanienne à Kairouan aux premiers siècles de l’islam, et ce qu’elle peut révéler de l’histoire du peuplement tunisien.",
            ar="الحضور الخراساني في القيروان في القرون الإسلامية الأولى، وما قد يكشفه عن تاريخ سكان تونس.",
            cn="早期伊斯兰时期凯鲁万的呼罗珊人，以及他们对突尼斯人口历史的可能启示。",
            tur="Erken İslam döneminde Kayrevan’daki Horasanlılar ve bunun Tunus nüfus tarihi hakkında söyleyebilecekleri.")),
 dict(id="origins", icon="search", url="https://medium.com/@kamelgazzah/searching-for-my-origins-how-a-dna-test-revealed-hidden-connections-across-continents-4ae9c61098fe",
   title="Searching for My Origins: How a DNA Test Revealed Hidden Connections Across Continents",
   tag=dict(en="Personal story", fr="Récit personnel", ar="قصة شخصية", cn="个人故事", tur="Kişisel hikâye"),
   sum=dict(en="How a magazine read in China in 2008 led to Y-DNA tests, the discovery of L192 and L271, and connections across continents.",
            fr="Comment un magazine lu en Chine en 2008 a mené aux tests Y-DNA, à la découverte de L192 et L271 et à des liens entre continents.",
            ar="كيف قاد مقال في مجلة قُرئ في الصين سنة 2008 إلى اختبارات Y-DNA واكتشاف L192 وL271 وروابط عبر القارات.",
            cn="2008 年在中国读到的一本杂志，如何引出 Y-DNA 检测、L192 与 L271 的发现，以及跨越大陆的联系。",
            tur="2008’de Çin’de okunan bir derginin Y-DNA testlerine, L192 ve L271’in keşfine ve kıtalar arası bağlantılara nasıl yol açtığı.")),
 dict(id="bmac", icon="citadel", url="https://medium.com/@kamelgazzah/the-bmac-culture-a-possible-cradle-of-the-paternal-j-l192-lineage-4bf6476fd064",
   title="The BMAC Culture: A Possible Cradle of the Paternal J-L192 Lineage",
   tag=dict(en="Archaeogenetics", fr="Archéogénétique", ar="علم الوراثة الأثرية", cn="考古遗传学", tur="Arkeogenetik"),
   sum=dict(en="Explores the Bronze Age Bactria–Margiana culture of Central Asia as a possible birthplace of the paternal J-L192 lineage.",
            fr="La culture de Bactriane-Margiane (âge du bronze, Asie centrale) comme berceau possible de la lignée paternelle J-L192.",
            ar="ثقافة باكتريا ومرغيانا في العصر البرونزي بآسيا الوسطى كمهد محتمل للسلالة الأبوية J-L192.",
            cn="探讨中亚青铜时代的巴克特里亚—马尔吉阿纳文化是否可能是父系 J-L192 支系的发源地。",
            tur="Orta Asya’daki Tunç Çağı Baktriya–Margiana kültürünün, J-L192 baba soyu hattının olası beşiği olarak incelenmesi.")),
 dict(id="maternal", icon="mtdna", url="https://medium.com/@kamelgazzah/msakens-maternal-lineages-a-genetic-journey-through-africa-the-mediterranean-and-eurasia-8f641897700c",
   title="Msaken’s Maternal Lineages: A Genetic Journey Through Africa, the Mediterranean and Eurasia",
   tag=dict(en="mtDNA", fr="mtDNA", ar="mtDNA", cn="mtDNA", tur="mtDNA"),
   sum=dict(en="Traces the maternal (mtDNA) lineages found in Msaken across Africa, the Mediterranean and Eurasia.",
            fr="Les lignées maternelles (mtDNA) de Msaken, entre Afrique, Méditerranée et Eurasie.",
            ar="تتبّع السلالات الأمومية (mtDNA) في مساكن عبر أفريقيا والمتوسط وأوراسيا.",
            cn="追溯马萨肯母系（mtDNA）支系在非洲、地中海与欧亚大陆之间的足迹。",
            tur="Msaken’deki anne soy hatlarının (mtDNA) Afrika, Akdeniz ve Avrasya’daki izleri.")),
 dict(id="neolithic", icon="neolithic", url="https://medium.com/@kamelgazzah/one-man-for-17-women-what-happened-to-the-men-of-the-neolithic-fe9d6567a64c",
   title="One Man for 17 Women: What Happened to the Men of the Neolithic?",
   tag=dict(en="Neolithic", fr="Néolithique", ar="العصر الحجري الحديث", cn="新石器时代", tur="Neolitik"),
   sum=dict(en="Why male-lineage diversity collapsed during the Neolithic, when roughly one man left descendants for every 17 women.",
            fr="Pourquoi la diversité des lignées masculines s’est effondrée au Néolithique, quand un seul homme laissait une descendance pour 17 femmes.",
            ar="لماذا انهار تنوّع السلالات الذكورية في العصر الحجري الحديث، حين كان رجل واحد يترك نسلًا مقابل 17 امرأة.",
            cn="为何新石器时代男性支系多样性骤降——当时大约每 17 名女性才对应 1 名留下后代的男性。",
            tur="Neolitik dönemde erkek soy çeşitliliğinin neden çöktüğü: kabaca 17 kadına karşı yalnızca bir erkek soy bırakıyordu.")),
 dict(id="salars", icon="route", url="https://medium.com/@kamelgazzah/the-salars-of-china-and-msaken-a-clue-toward-ancient-central-asia-b35ca44ed239",
   title="The Salars of China and Msaken: A Clue Toward Ancient Central Asia",
   tag=dict(en="Central Asia", fr="Asie centrale", ar="آسيا الوسطى", cn="中亚", tur="Orta Asya"),
   sum=dict(en="How a Salar man from Qinghai who shares J-L192 markers with Msaken points toward ancient Central Asia.",
            fr="Comment un Salar du Qinghai partageant des marqueurs J-L192 avec Msaken oriente vers l’Asie centrale ancienne.",
            ar="كيف يشير رجل من السالار في تشينغهاي يشترك مع مساكن في مؤشرات J-L192 إلى آسيا الوسطى القديمة.",
            cn="一位与马萨肯共享 J-L192 标记的青海撒拉族男子，如何将线索指向古代中亚。",
            tur="Msaken ile J-L192 belirteçlerini paylaşan Qinghai’li bir Salar erkeğinin eski Orta Asya’ya nasıl işaret ettiği.")),
]

UI = {
 "en": dict(h="My articles", intro="Longer reads published on Medium (in English).", read="Read on Medium", also="Read also"),
 "fr": dict(h="Mes articles", intro="Des lectures plus longues, publiées sur Medium (en anglais).", read="Lire sur Medium", also="À lire aussi"),
 "ar": dict(h="مقالاتي", intro="قراءات مطوّلة منشورة على Medium (باللغة الإنجليزية).", read="اقرأ على Medium", also="اقرأ أيضًا"),
 "cn": dict(h="我的文章", intro="发表在 Medium 上的长文（英文）。", read="在 Medium 上阅读", also="延伸阅读"),
 "tur": dict(h="Makalelerim", intro="Medium’da yayımlanan uzun okumalar (İngilizce).", read="Medium’da oku", also="Ayrıca okuyun"),
}

BY_ID = {a["id"]: a for a in ARTICLES}


def card(a, sfx, wide=False, indent="                "):
    ui = UI[sfx]
    cls = "article-card wide" if wide else "article-card"
    return f'''{indent}<a class="{cls}" href="{a["url"]}" target="_blank" rel="noopener">
{indent}    <span class="article-top">
{indent}        <span class="article-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{ICON[a["icon"]]}</svg></span>
{indent}        <span class="article-tag{' keep-case' if a["tag"][sfx] == 'mtDNA' else ''}">{a["tag"][sfx]}</span>
{indent}    </span>
{indent}    <span class="article-body">
{indent}        <strong class="article-title" lang="en" dir="ltr">{a["title"]}</strong>
{indent}        <span class="article-sum">{a["sum"][sfx]}</span>
{indent}        <span class="article-meta"><span class="badge">EN</span> {ui["read"]} <span class="ext" aria-hidden="true">↗</span></span>
{indent}    </span>
{indent}</a>'''


def section(sfx):
    ui = UI[sfx]
    cards = "\n".join(card(a, sfx, indent="            ") for a in ARTICLES)
    return f'''        <section class="articles-section">
            <h2>{ui["h"]}</h2>
            <p class="page-intro">{ui["intro"]}</p>
            <div class="articles-grid">
{cards}
            </div>
        </section>'''


def read_also(article_id, sfx, indent="        "):
    ui = UI[sfx]
    return f'''{indent}<aside class="read-also" aria-label="{ui["also"]}">
{indent}    <span class="read-also-label">{ui["also"]}</span>
{card(BY_ID[article_id], sfx, wide=True, indent=indent + "    ")}
{indent}</aside>'''
