"""Generates msaken_khorasan_<lang>.html (6 languages: ar = original, fr, en, tur, cn, ru): the article « Msaken and the
Khorasanians: what does DNA reveal? » by Kamel El Gazzah.

Texts of the article: tools/articles/msaken_khorasan/<lang>.html (body only, edit them there). This script adds the head
(title, description, keywords, hreflang, canonical, schema.org Article for search engines and AI), the language links at
the top, the byline, the contents, the verified sources, the author and sharing rights. Head, menu and footer are copied
from stories_<lang>.html (the English one for Russian). Comments and reactions only at the bottom (<body data-social="bottom">,
js/social.js). Images: img/articles/msaken_khorasan/. Then: python tools/og_tags.py .  (share tags) and
python tools/share_pages.py . msaken_khorasan  (share images, background img/share/msaken_khorasan.png).

    python tools/gen_khorasan.py .
"""
import html
import json
import re
import sys
from pathlib import Path

BASE = "https://kamelgazzah.github.io/dna/"
FAMILY = "msaken_khorasan"
PUBLISHED = "2026-12-25"
MODIFIED = "2026-12-25"
ORDER = ["ar", "fr", "en", "tur", "cn", "ru"]            # file suffixes; ar = the original
CODE = {"ar": "ar", "fr": "fr", "en": "en", "tur": "tr", "cn": "zh", "ru": "ru"}
LABEL = {"ar": "العربية", "fr": "Français", "en": "English", "tur": "Türkçe", "cn": "中文", "ru": "Русский"}
e = html.escape

KW_COMMON = ("Msaken, Tunisia, Kairouan, Khorasan, Khurasan, Ifriqiya, Y-DNA, J2, J-SK1382, J-L192, J-L271, J-FGC32618, "
             "R1a, R-Z91, BMAC, Bactria-Margiana, Oxus civilization, Sapalli Tepe, Sapallitepa, Uzbekistan, Samarkand, Salar, "
             "Asad ibn al-Furat, Muhammad ibn al-Ash'ath, Aghlabids, Abbasids, Kamel El Gazzah, SmartDNA")

T = {
    "ar": {
        "title": "مساكن والخراسانيون: ماذا تكشف نتائج الحمض النووي؟",
        "h1": "مساكن والخراسانيون: ماذا تكشف نتائج الحمض النووي عن أصول سكان المدينة؟",
        "sub": "قراءة في نتائج الحمض النووي لكروموسوم Y، والهجرات المشرقية إلى إفريقية، والروابط التاريخية المحتملة مع خراسان وآسيا الوسطى.",
        "desc": "هل تعود جذور بعض عائلات مساكن إلى خراسان؟ قراءة في نتائج الحمض النووي لكروموسوم Y (J-L271، J-L192، J-SK1382، R-Z91)، والخراسانيين في القيروان وإفريقية، وحضارة باكتريا-مارجيانا وسابالي تيبي والسالار.",
        "kw": "مساكن، تونس، القيروان، خراسان، الخراسانيون، إفريقية، الحمض النووي، كروموسوم Y، المجموعة الفردانية، J2، J-L271، J-L192، J-SK1382، R1a، R-Z91، حضارة باكتريا-مارجيانا، BMAC، حضارة أوكسوس، سابالي تيبي، أوزبكستان، سمرقند، السالار، أسد بن الفرات، محمد بن الأشعث، الأغالبة، العباسيون، الأشراف، الكرامصة، وفيم، علم الأنساب الجيني، كمال القزاح",
        "kicker": "تاريخ · الحمض النووي Y · مساكن",
        "by": "بقلم", "author": "كمال القزاح", "read": "دقائق قراءة", "toc": "محتويات المقال", "langs": "اقرأ المقال بـ:",
        "orig": None,
        "src": "مصادر وروابط", "src_hist": "مصادر تاريخية (تم التحقق منها)", "src_sci": "دراسة علمية",
        "src_gen": "بيانات جينية", "src_site": "في هذا الموقع", "src_more": "للتوسع (Medium، بالإنجليزية)",
        "wiki_ar": "ويكيبيديا (العربية)", "wiki_en": "ويكيبيديا (الإنجليزية)",
        "rights_t": "المؤلف وحقوق النشر",
        "rights": ["المؤلف: <strong>كمال القزاح</strong> (Kamel El Gazzah).",
                   "© 2026 كمال القزاح. يُسمح بمشاركة هذا المقال ونقله بشرط ذكر المصدر: اسم المؤلف كمال القزاح ورابط هذه الصفحة."],
        "cite": "صيغة الإحالة المقترحة:",
    },
    "fr": {
        "title": "Msaken et les Khorassaniens : que révèle l’ADN ?",
        "h1": "Msaken et les Khorassaniens : que révèle l’ADN sur les origines de ses habitants ?",
        "sub": "Les résultats ADN du chromosome Y, les migrations venues d’Orient en Ifriqiya et les liens historiques possibles avec le Khorassan et l’Asie centrale.",
        "desc": "Des familles de Msaken (Tunisie) ont-elles des racines au Khorassan ? ADN-Y (J-L271, J-L192, J-SK1382, R-Z91), Khorassaniens de Kairouan et d’Ifriqiya, civilisation de l’Oxus (BMAC), Sapalli Tepe et Salars de Chine.",
        "kw": "Msaken, Tunisie, Kairouan, Khorassan, Khorasan, Khorassaniens, Ifriqiya, ADN, ADN-Y, chromosome Y, haplogroupe, J2, J-L271, J-L192, J-SK1382, R1a, R-Z91, BMAC, complexe bactro-margien, civilisation de l’Oxus, Sapalli Tepe, Sapallitepa, Ouzbékistan, Samarcande, Salars, Asad ibn al-Furat, Muhammad ibn al-Ash‘ath, Aghlabides, Abbassides, chorfa, Keramsa, Wafim, généalogie génétique, Kamel El Gazzah",
        "kicker": "Histoire · ADN-Y · Msaken",
        "by": "Par", "author": "Kamel El Gazzah", "read": "min de lecture", "toc": "Sommaire", "langs": "Lire en :",
        "orig": "Traduit et révisé à partir de la <a href=\"msaken_khorasan_ar.html\" lang=\"ar\">version originale en arabe</a>.",
        "src": "Sources et liens", "src_hist": "Sources historiques (vérifiées)", "src_sci": "Étude scientifique",
        "src_gen": "Données génétiques", "src_site": "Sur ce site", "src_more": "Pour aller plus loin (Medium, en anglais)",
        "wiki_ar": "Wikipédia (arabe)", "wiki_en": "Wikipédia (anglais)",
        "rights_t": "Auteur et droits",
        "rights": ["Auteur : <strong>Kamel El Gazzah</strong>.",
                   "© 2026 Kamel El Gazzah. Partage et reprise autorisés à condition de citer la source : le nom de l’auteur, Kamel El Gazzah, et un lien vers cette page."],
        "cite": "Citation suggérée :",
    },
    "en": {
        "title": "Msaken and the Khorasanians: what does DNA reveal?",
        "h1": "Msaken and the Khorasanians: what does DNA reveal about the origins of its people?",
        "sub": "Y-chromosome DNA results, the migrations from the East to Ifriqiya and the possible historical links with Khorasan and Central Asia.",
        "desc": "Do some families of Msaken (Tunisia) have roots in Khorasan? Y-DNA (J-L271, J-L192, J-SK1382, R-Z91), the Khorasanians of Kairouan and Ifriqiya, the Oxus civilisation (BMAC), Sapalli Tepe and the Salars of China.",
        "kw": "Msaken, Tunisia, Kairouan, Khorasan, Khurasan, Khorasanians, Ifriqiya, DNA, Y-DNA, Y chromosome, haplogroup, J2, J-L271, J-L192, J-SK1382, R1a, R-Z91, BMAC, Bactria-Margiana Archaeological Complex, Oxus civilization, Sapalli Tepe, Sapallitepa, Uzbekistan, Samarkand, Salar people, Asad ibn al-Furat, Muhammad ibn al-Ash'ath, Aghlabids, Abbasids, Ashraf, Keramsa, Wafim, genetic genealogy, Kamel El Gazzah",
        "kicker": "History · Y-DNA · Msaken",
        "by": "By", "author": "Kamel El Gazzah", "read": "min read", "toc": "Contents", "langs": "Read in:",
        "orig": "Translated and revised from the <a href=\"msaken_khorasan_ar.html\" lang=\"ar\">original Arabic version</a>.",
        "src": "Sources and links", "src_hist": "Historical sources (verified)", "src_sci": "Scientific study",
        "src_gen": "Genetic data", "src_site": "On this site", "src_more": "Further reading (Medium)",
        "wiki_ar": "Wikipedia (Arabic)", "wiki_en": "Wikipedia (English)",
        "rights_t": "Author and rights",
        "rights": ["Author: <strong>Kamel El Gazzah</strong>.",
                   "© 2026 Kamel El Gazzah. You may share and reuse this article provided you credit the source: the author’s name, Kamel El Gazzah, and a link to this page."],
        "cite": "Suggested citation:",
    },
    "tur": {
        "title": "Msaken ve Horasanlılar: DNA ne söylüyor?",
        "h1": "Msaken ve Horasanlılar: DNA, şehrin halkının kökenleri hakkında ne söylüyor?",
        "sub": "Y kromozomu DNA sonuçları, Doğu’dan İfrîkıye’ye göçler ve Horasan ve Orta Asya ile olası tarihî bağlar.",
        "desc": "Msaken’in (Tunus) bazı ailelerinin kökleri Horasan’da mı? Y-DNA (J-L271, J-L192, J-SK1382, R-Z91), Kayrevan ve İfrîkıye’nin Horasanlıları, Oxus medeniyeti (BMAC), Sapalli Tepe ve Çin’in Salarları.",
        "kw": "Msaken, Tunus, Kayrevan, Horasan, Horasanlılar, İfrîkıye, DNA, Y-DNA, Y kromozomu, haplogrup, J2, J-L271, J-L192, J-SK1382, R1a, R-Z91, BMAC, Baktriya-Margiana, Oxus medeniyeti, Sapalli Tepe, Sapallitepa, Özbekistan, Semerkant, Salarlar, Esed b. el-Furât, Muhammed b. el-Eş'as, Ağlebîler, Abbâsîler, Eşraf, Keramsa, Vafim, genetik soybilim, Kamel El Gazzah",
        "kicker": "Tarih · Y-DNA · Msaken",
        "by": "Yazar:", "author": "Kamel El Gazzah", "read": "dk okuma", "toc": "İçindekiler", "langs": "Bu makaleyi oku:",
        "orig": "<a href=\"msaken_khorasan_ar.html\" lang=\"ar\">Arapça orijinal metinden</a> çevrilmiş ve gözden geçirilmiştir.",
        "src": "Kaynaklar ve bağlantılar", "src_hist": "Tarihî kaynaklar (doğrulandı)", "src_sci": "Bilimsel çalışma",
        "src_gen": "Genetik veriler", "src_site": "Bu sitede", "src_more": "Daha fazlası (Medium, İngilizce)",
        "wiki_ar": "Vikipedi (Arapça)", "wiki_en": "Vikipedi (İngilizce)",
        "rights_t": "Yazar ve haklar",
        "rights": ["Yazar: <strong>Kamel El Gazzah</strong>.",
                   "© 2026 Kamel El Gazzah. Kaynak belirtilmesi koşuluyla paylaşılabilir ve alıntılanabilir: yazarın adı, Kamel El Gazzah, ve bu sayfanın bağlantısı."],
        "cite": "Önerilen atıf:",
    },
    "cn": {
        "title": "马萨肯与呼罗珊人：DNA 揭示了什么？",
        "h1": "马萨肯与呼罗珊人：DNA 揭示了这座城市居民的哪些起源？",
        "sub": "Y 染色体 DNA 结果、从东方迁往伊弗里基叶的移民，以及与呼罗珊和中亚可能存在的历史联系。",
        "desc": "突尼斯马萨肯（Msaken）的一些家族是否源自呼罗珊？Y-DNA（J-L271、J-L192、J-SK1382、R-Z91）、凯鲁万与伊弗里基叶的呼罗珊人、阿姆河文明（BMAC）、萨帕利特佩与中国撒拉族。",
        "kw": "马萨肯, Msaken, 突尼斯, 凯鲁万, 呼罗珊, Khorasan, 伊弗里基叶, DNA, Y-DNA, Y染色体, 单倍群, J2, J-L271, J-L192, J-SK1382, R1a, R-Z91, BMAC, 巴克特里亚-马尔吉亚纳, 阿姆河文明, 萨帕利特佩, Sapalli Tepe, 乌兹别克斯坦, 撒马尔罕, 撒拉族, 阿萨德·伊本·富拉特, 阿格拉布王朝, 阿拔斯王朝, 凯拉姆萨, Keramsa, 遗传谱系学, Kamel El Gazzah",
        "kicker": "历史 · Y-DNA · 马萨肯",
        "by": "作者", "author": "Kamel El Gazzah", "read": "分钟阅读", "toc": "目录", "langs": "阅读语言：",
        "orig": "译自<a href=\"msaken_khorasan_ar.html\" lang=\"ar\">阿拉伯语原文</a>并经修订。",
        "src": "资料与链接", "src_hist": "历史资料（已核实）", "src_sci": "科学研究",
        "src_gen": "遗传数据", "src_site": "本站相关页面", "src_more": "延伸阅读（Medium，英文）",
        "wiki_ar": "维基百科（阿拉伯语）", "wiki_en": "维基百科（英语）",
        "rights_t": "作者与版权",
        "rights": ["作者：<strong>Kamel El Gazzah</strong>（卡迈勒·加扎）。",
                   "© 2026 Kamel El Gazzah。允许分享和转载，但须注明出处：作者姓名 Kamel El Gazzah 及本页链接。"],
        "cite": "建议引用格式：",
    },
    "ru": {
        "title": "Мсакен и хорасанцы: что открывает ДНК?",
        "h1": "Мсакен и хорасанцы: что ДНК рассказывает о происхождении жителей города?",
        "sub": "Результаты анализа Y-хромосомы, миграции с Востока в Ифрикию и возможные исторические связи с Хорасаном и Центральной Азией.",
        "desc": "Есть ли у некоторых семей Мсакена (Тунис) корни в Хорасане? Y-ДНК (J-L271, J-L192, J-SK1382, R-Z91), хорасанцы Кайруана и Ифрикии, цивилизация Окса (BMAC), Сапаллитепа и салары Китая.",
        "kw": "Мсакен, Msaken, Тунис, Кайруан, Хорасан, хорасанцы, Ифрикия, ДНК, Y-ДНК, Y-хромосома, гаплогруппа, J2, J-L271, J-L192, J-SK1382, R1a, R-Z91, BMAC, Бактрийско-Маргианский археологический комплекс, цивилизация Окса, Сапаллитепа, Sapalli Tepe, Узбекистан, Самарканд, салары, Асад ибн аль-Фурат, Мухаммад ибн аль-Ашас, Аглабиды, Аббасиды, ашрафы, Керамса, Keramsa, генетическая генеалогия, Kamel El Gazzah",
        "kicker": "История · Y-ДНК · Мсакен",
        "by": "Автор:", "author": "Kamel El Gazzah", "read": "мин чтения", "toc": "Содержание", "langs": "Читать на:",
        "orig": "Перевод с <a href=\"msaken_khorasan_ar.html\" lang=\"ar\">арабского оригинала</a> с исправлениями.",
        "src": "Источники и ссылки", "src_hist": "Исторические источники (проверены)", "src_sci": "Научное исследование",
        "src_gen": "Генетические данные", "src_site": "На этом сайте (англ.)", "src_more": "Подробнее (Medium, на английском)",
        "wiki_ar": "Википедия (арабская)", "wiki_en": "Википедия (английская)",
        "rights_t": "Автор и права",
        "rights": ["Автор: <strong>Kamel El Gazzah</strong> (Камель Эль-Газзах).",
                   "© 2026 Kamel El Gazzah. Распространение и цитирование разрешены при условии указания источника: имени автора, Kamel El Gazzah, и ссылки на эту страницу."],
        "cite": "Рекомендуемая ссылка:",
    },
}

# Verified links (checked 2026-12-25). Text: what the source supports, per language.
WIKI = [
    ("Muhammad ibn al-Ash'ath al-Khuza'i",
     "https://ar.wikipedia.org/wiki/%D9%85%D8%AD%D9%85%D8%AF_%D8%A8%D9%86_%D8%A7%D9%84%D8%A3%D8%B4%D8%B9%D8%AB_%D8%A7%D9%84%D8%AE%D8%B2%D8%A7%D8%B9%D9%8A",
     "https://en.wikipedia.org/wiki/Muhammad_ibn_al-Ash%27ath_al-Khuza%27i",
     {"ar": "دخول القيروان سنة 144هـ / 761م، أول قائد عباسي يدخلها", "fr": "entrée à Kairouan en 144 H / 761, premier chef abbasside à prendre la ville",
      "en": "entry into Kairouan in 144 AH / 761, the first Abbasid commander to take the city", "tur": "144 H / 761’de Kayrevan’a girişi, şehri alan ilk Abbâsî komutan",
      "cn": "伊历 144 年 / 公元 761 年进入凯鲁万，首位攻取该城的阿拔斯将领", "ru": "вступление в Кайруан в 144 г. х. / 761 г., первый аббасидский военачальник, взявший город"}),
    ("Asad ibn al-Furat",
     "https://ar.wikipedia.org/wiki/%D8%A3%D8%B3%D8%AF_%D8%A8%D9%86_%D8%A7%D9%84%D9%81%D8%B1%D8%A7%D8%AA",
     "https://en.wikipedia.org/wiki/Asad_ibn_al-Furat",
     {"ar": "مولده بحرّان سنة 142هـ، أصله من نيسابور، قدومه إلى القيروان طفلاً سنة 144هـ، فتح صقلية", "fr": "naissance à Harran (142 H), famille de Nichapour, arrivée enfant à Kairouan (144 H), expédition de Sicile",
      "en": "born in Harran (142 AH), family from Nishapur, came to Kairouan as a child (144 AH), Sicily expedition", "tur": "Harran’da doğumu (142 H), Nişaburlu aile, çocukken Kayrevan’a gelişi (144 H), Sicilya seferi",
      "cn": "生于哈兰（伊历 142 年），家族源自内沙布尔，幼年来到凯鲁万（伊历 144 年），远征西西里", "ru": "рождение в Харране (142 г. х.), семья из Нишапура, переезд в Кайруан ребёнком (144 г. х.), поход на Сицилию"}),
]
EN_ONLY = [
    ("Maysara al-Matghari", "https://en.wikipedia.org/wiki/Maysara_al-Matghari",
     {"ar": "ثورة ميسرة المطغري، طنجة 740م", "fr": "révolte de Maysara, Tanger, 740", "en": "Maysara’s revolt, Tangier, 740", "tur": "Meysere isyanı, Tanca, 740", "cn": "麦斯拉起义，丹吉尔，740 年", "ru": "восстание Майсары, Танжер, 740 г."}),
    ("Battle of the Nobles", "https://en.wikipedia.org/wiki/Battle_of_the_Nobles",
     {"ar": "معركة الأشراف، 740م", "fr": "bataille des Nobles, 740", "en": "Battle of the Nobles, 740", "tur": "Eşraf Savaşı, 740", "cn": "贵族之战，740 年", "ru": "битва знати, 740 г."}),
    ("Battle of Bagdoura", "https://en.wikipedia.org/wiki/Battle_of_Bagdoura",
     {"ar": "معركة بقدورة، 741م، جيش كلثوم بن عياض (30 ألفاً من الشام)", "fr": "bataille de Bagdoura, 741 ; armée syrienne de Kulthum ibn Iyad (30 000 hommes)", "en": "Battle of Bagdoura, 741; Kulthum ibn Iyad’s Syrian army (30,000 men)",
      "tur": "Bakdura Savaşı, 741; Külsûm b. İyâz’ın Suriye ordusu (30.000 kişi)", "cn": "巴格杜拉之战，741 年；库勒苏姆的叙利亚军队（三万人）", "ru": "битва при Багдуре, 741 г.; сирийская армия Кульсума ибн Ийада (30 000 человек)"}),
    ("Aghlabid dynasty", "https://en.wikipedia.org/wiki/Aghlabid_dynasty",
     {"ar": "إبراهيم بن الأغلب، ابن قائد عربي خراساني من بني تميم", "fr": "Ibrahim ibn al-Aghlab, fils d’un chef arabe du Khorassan (Banu Tamim)", "en": "Ibrahim ibn al-Aghlab, son of a Khurasani Arab commander (Banu Tamim)",
      "tur": "İbrâhim b. el-Ağleb, Horasanlı Arap bir komutanın oğlu (Benî Temîm)", "cn": "易卜拉欣·伊本·阿格拉布，呼罗珊阿拉伯将领之子（塔米姆部落）", "ru": "Ибрахим ибн аль-Аглаб, сын арабского военачальника из Хорасана (бану тамим)"}),
    ("Khorasan", "https://en.wikipedia.org/wiki/Khorasan",
     {"ar": "حدود خراسان التاريخية", "fr": "étendue du Khorassan historique", "en": "extent of historical Khorasan", "tur": "tarihî Horasan’ın sınırları", "cn": "历史呼罗珊的范围", "ru": "границы исторического Хорасана"}),
    ("Bactria–Margiana Archaeological Complex", "https://en.wikipedia.org/wiki/Bactria%E2%80%93Margiana_Archaeological_Complex",
     {"ar": "حضارة باكتريا-مارجيانا (BMAC)، نحو 2250–1700 ق.م", "fr": "civilisation de l’Oxus (BMAC), vers 2250–1700 av. J.-C.", "en": "Oxus civilisation (BMAC), c. 2250–1700 BCE",
      "tur": "Oxus medeniyeti (BMAC), MÖ 2250–1700 dolayları", "cn": "阿姆河文明（BMAC），约公元前 2250–1700 年", "ru": "цивилизация Окса (BMAC), ок. 2250–1700 гг. до н. э."}),
    ("Sapalli Tepe", "https://en.wikipedia.org/wiki/Sapalli_Tepe",
     {"ar": "موقع سابالي تيبي، جنوب أوزبكستان", "fr": "site de Sapalli Tepe, sud de l’Ouzbékistan", "en": "Sapalli Tepe, southern Uzbekistan", "tur": "Sapalli Tepe, güney Özbekistan", "cn": "萨帕利特佩，乌兹别克斯坦南部", "ru": "Сапаллитепа, юг Узбекистана"}),
    ("Salar people", "https://en.wikipedia.org/wiki/Salar_people",
     {"ar": "السالار وأسطورة أصلهم من سمرقند", "fr": "les Salars et leur légende d’origine à Samarcande", "en": "the Salars and their legend of origin in Samarkand", "tur": "Salarlar ve Semerkant kökeni efsanesi", "cn": "撒拉族及其源自撒马尔罕的传说", "ru": "салары и предание об их происхождении из Самарканда"}),
]
SCIENCE = ("Narasimhan V. M. et al. (2019). The formation of human populations in South and Central Asia. <cite>Science</cite> 365 (6457), eaat7487.",
           "https://doi.org/10.1126/science.aat7487")
GENETIC = [("J-FGC32618 — TheYTree", "https://www.theytree.com/fr/tree/J-FGC32618"), ("J-L271 — YFull", "https://www.yfull.com/tree/J-L271/")]
SITE = {  # family, label per language
    "j_l192": {"ar": "روابط ومصادر J-L192", "fr": "Liens et ressources J-L192", "en": "J-L192 links & resources", "tur": "J-L192 bağlantıları ve kaynakları", "cn": "J-L192 链接与资源"},
    "jl192_map": {"ar": "خريطة J-L192", "fr": "Carte du J-L192", "en": "J-L192 map", "tur": "J-L192 haritası", "cn": "J-L192 地图"},
    "salar": {"ar": "مساكن والسالار في الصين", "fr": "Msaken et les Salars de Chine", "en": "Msaken and the Salars of China", "tur": "Msaken ve Çin’in Salarları", "cn": "马萨肯与中国撒拉族"},
    "ijbic_paper_msaken": {"ar": "المقال العلمي حول الحمض النووي لمساكن", "fr": "L’article scientifique sur l’ADN de Msaken", "en": "The scientific paper on Msaken’s DNA", "tur": "Msaken DNA’sı üzerine bilimsel makale", "cn": "关于马萨肯 DNA 的科学论文"},
    "surnames": {"ar": "ألقاب مساكن", "fr": "Noms de famille de Msaken", "en": "Family names of Msaken", "tur": "Msaken’in soyadları", "cn": "马萨肯的姓氏"},
}
BARE_EN = {"j_l192", "jl192_map", "ijbic_paper_msaken"}
MEDIUM = [("The Khorasanians of Kairouan", "https://medium.com/@kamelgazzah/the-khorasanians-of-kairouan-98b3e8294b99"),
          ("The BMAC Culture: A Possible Cradle of the Paternal J-L192 Lineage", "https://medium.com/@kamelgazzah/the-bmac-culture-a-possible-cradle-of-the-paternal-j-l192-lineage-4bf6476fd064"),
          ("The Salars of China and Msaken: A Clue Toward Ancient Central Asia", "https://medium.com/@kamelgazzah/the-salars-of-china-and-msaken-a-clue-toward-ancient-central-asia-b35ca44ed239")]


def site_url(family, sfx):
    s = sfx if sfx in ("ar", "fr", "tur", "cn") else "en"
    return f"{family}.html" if s == "en" and family in BARE_EN else f"{family}_{s}.html"


def ext(url, text, lang_attr="en"):
    return f'<a href="{e(url)}" target="_blank" rel="noopener" lang="{lang_attr}" dir="ltr">{text}</a>'


def sources(t, sfx):
    li = []
    for name, ar, en, what in WIKI:
        li.append(f'<li><strong lang="en" dir="ltr">{e(name)}</strong> — <span class="src-what">{e(what[sfx])}</span> : '
                  f'{ext(ar, e(t["wiki_ar"]), "ar")} · {ext(en, e(t["wiki_en"]))}</li>')
    for name, url, what in EN_ONLY:
        li.append(f'<li><strong lang="en" dir="ltr">{e(name)}</strong> — <span class="src-what">{e(what[sfx])}</span> : {ext(url, e(t["wiki_en"]))}</li>')
    sci = f'<li><span lang="en" dir="ltr">{SCIENCE[0]}</span> {ext(SCIENCE[1], "doi:10.1126/science.aat7487")}</li>'
    gen = "".join(f"<li>{ext(u, e(n))}</li>" for n, u in GENETIC)
    site = "".join(f'<li><a href="{site_url(f, sfx)}">{e(lab.get(sfx) or lab["en"])}</a></li>' for f, lab in SITE.items())
    more = "".join(f"<li>{ext(u, e(n))}</li>" for n, u in MEDIUM)
    return f"""<section class="lr-sources" aria-labelledby="sources">
<h2 id="sources">{e(t["src"])}</h2>
<h3>{e(t["src_hist"])}</h3>
<ul>{"".join(li)}</ul>
<h3>{e(t["src_sci"])}</h3>
<ul>{sci}</ul>
<h3>{e(t["src_gen"])}</h3>
<ul>{gen}</ul>
<h3>{e(t["src_site"])}</h3>
<ul>{site}</ul>
<h3>{e(t["src_more"])}</h3>
<ul>{more}</ul>
</section>"""


def reading_minutes(body, sfx):
    text = re.sub(r"<[^>]+>", " ", body)
    n = len(re.sub(r"\s", "", text)) / 450 if sfx == "cn" else len(text.split()) / 200
    return max(1, round(n))


def article_html(sfx, body):
    t = T[sfx]
    langs = []
    for s in ORDER:
        if s == sfx:
            langs.append(f'<span aria-current="true" lang="{CODE[s]}">{LABEL[s]}</span>')
        else:
            langs.append(f'<a href="{FAMILY}_{s}.html" hreflang="{CODE[s]}" lang="{CODE[s]}">{LABEL[s]}</a>')
    toc = "".join(f'<li><a href="#{i}">{h}</a></li>' for i, h in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
    date_lbl = {"ar": "25 ديسمبر 2026", "fr": "25 décembre 2026", "en": "25 December 2026", "tur": "25 Aralık 2026", "cn": "2026 年 12 月 25 日", "ru": "25 декабря 2026 г."}[sfx]
    url = f"{BASE}{FAMILY}_{sfx}.html"
    orig = f'<p class="lr-note">{t["orig"]}</p>' if t["orig"] else ""
    rights = "".join(f"<p>{r}</p>" for r in t["rights"])
    cite = f"Kamel El Gazzah, « {t['title']} », Msaken DNA, 2026, {url}" if sfx == "fr" else f"Kamel El Gazzah, “{t['title']}”, Msaken DNA, 2026, {url}"
    return f"""
        <!-- generated by tools/gen_khorasan.py from tools/articles/msaken_khorasan/{sfx}.html — edit those, not this block -->
        <link rel="stylesheet" href="longread.css?v=1">
        <article class="lr">
<nav class="lr-langs" aria-label="{e(t["langs"])}"><span>{e(t["langs"])}</span> {" ".join(langs)}</nav>
<p class="lr-kicker">{e(t["kicker"])}</p>
<h1>{e(t["h1"])}</h1>
<p class="lr-sub">{e(t["sub"])}</p>
<p class="lr-byline"><span>{e(t["by"])} <strong><a href="https://about.me/kamelgazzah/" target="_blank" rel="noopener author">{e(t["author"])}</a></strong></span><time datetime="{PUBLISHED}">{date_lbl}</time><span>{reading_minutes(body, sfx)} {e(t["read"])}</span></p>
{orig}
<nav class="lr-toc" aria-labelledby="toc-t"><h2 id="toc-t">{e(t["toc"])}</h2><ol>{toc}<li><a href="#sources">{e(t["src"])}</a></li></ol></nav>
{body.strip()}
{sources(t, sfx)}
<section class="lr-rights" aria-label="{e(t["rights_t"])}">
{rights}
<p>{e(t["cite"])} <span class="lr-cite" dir="auto">{e(cite)}</span></p>
</section>
        </article>
"""


def json_ld(sfx):
    t = T[sfx]
    url = f"{BASE}{FAMILY}_{sfx}.html"
    d = {
        "@context": "https://schema.org", "@type": "Article", "headline": t["title"], "alternativeHeadline": t["h1"],
        "description": t["desc"], "inLanguage": CODE[sfx], "datePublished": PUBLISHED, "dateModified": MODIFIED,
        "url": url, "mainEntityOfPage": url,
        "image": f"{BASE}img/share/{FAMILY}_{sfx}.jpg",
        "author": {"@type": "Person", "name": "Kamel El Gazzah", "url": "https://about.me/kamelgazzah/"},
        "publisher": {"@type": "Person", "name": "Kamel El Gazzah", "url": BASE},
        "copyrightHolder": {"@type": "Person", "name": "Kamel El Gazzah"}, "copyrightYear": 2026,
        "usageInfo": t["rights"][1].replace("<strong>", "").replace("</strong>", ""),
        "isAccessibleForFree": True,
        "keywords": t["kw"] + ", " + KW_COMMON,
        "about": [{"@type": "Place", "name": "Msaken, Tunisia"}, {"@type": "Place", "name": "Kairouan"}, {"@type": "Place", "name": "Khorasan"},
                  {"@type": "Thing", "name": "Y-DNA haplogroup J-L271"}, {"@type": "Thing", "name": "Y-DNA haplogroup J-L192"},
                  {"@type": "Thing", "name": "Y-DNA haplogroup J-SK1382"}, {"@type": "Thing", "name": "Y-DNA haplogroup R-Z91"},
                  {"@type": "Thing", "name": "Bactria–Margiana Archaeological Complex (BMAC)"}, {"@type": "Place", "name": "Sapalli Tepe"},
                  {"@type": "Thing", "name": "Salar people"}],
        "citation": [w[2] for w in WIKI] + [w[1] for w in EN_ONLY] + [SCIENCE[1]] + [g[1] for g in GENETIC],
        "isPartOf": {"@type": "WebSite", "name": "Msaken DNA · J-SK1382 / J-L192", "url": BASE},
    }
    if sfx != "ar":
        d["translationOfWork"] = {"@type": "Article", "url": f"{BASE}{FAMILY}_ar.html", "inLanguage": "ar"}
    else:
        d["workTranslation"] = [{"@type": "Article", "url": f"{BASE}{FAMILY}_{s}.html", "inLanguage": CODE[s]} for s in ORDER if s != "ar"]
    return '    <script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + "</script>\n"


def build(root: Path):
    for sfx in ORDER:
        t = T[sfx]
        body = (root / "tools" / "articles" / FAMILY / f"{sfx}.html").read_text(encoding="utf-8")
        shell_sfx = "en" if sfx == "ru" else sfx
        src = (root / f"stories_{shell_sfx}.html").read_text(encoding="utf-8").replace("\r\n", "\n")
        out = src.replace('var family = "stories";', f'var family = "{FAMILY}";')
        if sfx == "en":   # browser in Russian → the Russian version of this article
            out = out.replace('var map = { fr: "fr", ar: "ar", zh: "cn", tr: "tur" };', 'var map = { fr: "fr", ar: "ar", zh: "cn", tr: "tur", ru: "ru" };')
            out = out.replace("/^(fr|ar|cn|tur)$/.test(target)", "/^(fr|ar|cn|tur|ru)$/.test(target)")
        if sfx == "ru":   # no redirect on the Russian page; its own language
            out = re.sub(r"\s*<!-- Language redirect:.*?</script>", "", out, count=1, flags=re.S)
            out = out.replace('<html lang="en" dir="ltr">', '<html lang="ru" dir="ltr">', 1)
            out = out.replace('>Skip to content</a>', '>Перейти к содержанию</a>', 1)
            out = out.replace("&copy; 2026 Kamel El Gazzah — All rights reserved.", "&copy; 2026 Kamel El Gazzah")
        # head: remove the share tags (tools/og_tags.py writes them again), hreflang, canonical, keywords, description, JSON-LD
        out = re.sub(r'[ \t]*<!-- share tags: tools/og_tags\.py -->\n', "", out)
        out = re.sub(r'[ \t]*<meta (?:property="og:[^"]*"|name="twitter:[^"]*"|name="keywords"|name="description")[^>]*>\n', "", out)
        out = re.sub(r'[ \t]*<link rel="(?:canonical|alternate)"[^>]*>\n', "", out)
        if 'name="author"' not in out:
            out = out.replace("    <title>", '    <meta name="author" content="Kamel El Gazzah">\n    <title>', 1)
        out = re.sub(r'[ \t]*<script type="application/ld\+json">.*?</script>\n', "", out, flags=re.S)
        out = re.sub(r"<title>.*?</title>", f"<title>{e(t['title'])} | Kamel El Gazzah</title>", out, count=1, flags=re.S)
        links = [f'    <meta name="description" content="{e(t["desc"])}">\n',
                 f'    <meta name="keywords" content="{e(t["kw"])}">\n',
                 f'    <meta property="article:published_time" content="{PUBLISHED}">\n',
                 f'    <link rel="canonical" href="{BASE}{FAMILY}_{sfx}.html" />\n']
        links += [f'    <link rel="alternate" hreflang="{CODE[s]}" href="{BASE}{FAMILY}_{s}.html" />\n' for s in ORDER]
        links.append(f'    <link rel="alternate" hreflang="x-default" href="{BASE}{FAMILY}_en.html" />\n')
        links.append(json_ld(sfx))
        out = out.replace('    <meta name="theme-color"', "".join(links) + '    <meta name="theme-color"', 1)
        out = out.replace("<body>", '<body data-social="bottom">', 1)
        out = re.sub(r'<main class="wide" id="content">.*?</main>', lambda m: f'<main id="content">{article_html(sfx, body)}    </main>', out, count=1, flags=re.S)
        assert "smartdna:content" not in out and 'data-social="bottom"' in out and "application/ld+json" in out
        (root / f"{FAMILY}_{sfx}.html").write_text(out, encoding="utf-8", newline="\n")
        print("written", f"{FAMILY}_{sfx}.html")


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
