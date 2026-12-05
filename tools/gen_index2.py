import re, sys, pathlib

ROOT = pathlib.Path(sys.argv[1])

ICONS = {
    "intro": '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
    "paper": '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    "res": '<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7"/>',
    "map": '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    "salar": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
}
ARROW = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 5.3l6.7 6.7-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z"/></svg>'

L = {
"en": dict(file="index.html", sfx="en",
  eyebrow="Genetic genealogy · Msaken, Tunisia",
  h1='The genetic origins of <span class="accent">Msaken</span>',
  lead="A personal research journey through Y-DNA, mtDNA and autosomal DNA — from a single magazine article in China to a common paternal ancestor shared across continents.",
  cta1="Read the story", cta2="Scientific paper",
  stats=[("~6,000", "years", "Estimated age of the J-L192 lineage"),
         ("L271", "", "A SNP so far found only among Msaken families"),
         ("3,000+", "years", "Since the common paternal ancestor shared with the Salar of China"),
         ("5", "languages", "EN · FR · العربية · 中文 · TR")],
  about_k="About", about_h="About this project",
  about=["This personal website presents the results of my research on the genetic origins of the population of <strong>Msaken, Tunisia</strong>, through the study of <strong>Y-DNA</strong> (notably haplogroups J-L192 and R1a1 found among the Keramsa family), <strong>mtDNA</strong> haplogroups identified in local maternal lineages, and <strong>autosomal DNA</strong> comparisons with surrounding populations.",
         "I also investigate the genetic signatures of each <strong>family surname in Msaken</strong>."],
  explore_k="Explore", explore_h="Explore the research", explore_p="Stories, data, maps and sources behind the genetic history of Msaken.",
  more="Discover",
  cards=[("intro","An endless quest","Why we search: curiosity, science and the meaning of origins."),
         ("paper","Msaken DNA paper","A common paternal ancestor confirmed by Y-chromosome analysis (IJBIC, 2024)."),
         ("search","Searching my origins","From a National Geographic article in China to the discovery of L192 and L271."),
         ("res","J-L192 resources","Trees, projects, studies and communities around haplogroup J-L192."),
         ("map","J-L192 map","Where J-L192 samples have been found, from Tunisia to Central Asia."),
         ("salar","Msaken–China link","A Salar man from Qinghai sharing more than 20 SNPs with Msaken.")],
  tl_k="Timeline", tl_h="A journey through time",
  tl=[("2008","A magazine in China","A National Geographic article on the Y chromosome sparks the quest. First result: haplogroup J2."),
      ("Msaken","Testing friends back home","About ten men from Msaken are tested — all belong to the same haplogroup J2."),
      ("WTY","Two new SNPs","Family Tree DNA's “Walk Through the Y” reveals L192 and L271, the latter specific to Msaken."),
      ("Ancient DNA","A Bronze Age echo","A Bronze Age man from southern Uzbekistan is found to carry J-L192."),
      ("2023","The Salar connection","A Fudan University pangenome study identifies a Salar sample sharing 20+ SNPs with Msaken."),
      ("2024","Peer-reviewed paper","Publication in IJBIC: a common paternal ancestor confirmed by Y-DNA analysis.")],
  cta_h="Are you from Msaken?", cta_p="Join the community, share your results and help complete the genetic map of Msaken families.",
  cta_btn="Join the DNA group",
  f_desc="Personal research on the genetic origins of Msaken, Tunisia — Y-DNA, mtDNA and autosomal DNA.",
  f_explore="Explore", f_follow="Follow", rights="All rights reserved."),

"fr": dict(file="index_fr.html", sfx="fr",
  eyebrow="Généalogie génétique · Msaken, Tunisie",
  h1='Les origines génétiques de <span class="accent">Msaken</span>',
  lead="Un voyage de recherche personnel à travers le Y-DNA, le mtDNA et l’ADN autosomal — d’un simple article de magazine lu en Chine jusqu’à un ancêtre paternel commun partagé entre continents.",
  cta1="Lire le récit", cta2="Article scientifique",
  stats=[("~6 000", "ans", "Âge estimé de la lignée J-L192"),
         ("L271", "", "Un SNP retrouvé jusqu’ici uniquement à Msaken"),
         ("3 000+", "ans", "Depuis l’ancêtre paternel commun avec les Salars de Chine"),
         ("5", "langues", "EN · FR · العربية · 中文 · TR")],
  about_k="Le projet", about_h="À propos de ce projet",
  about=["Ce site personnel présente les résultats de mes recherches sur les origines génétiques de la population de <strong>Msaken, Tunisie</strong>, à travers l’étude du <strong>Y-DNA</strong> (notamment les haplogroupes J-L192 et R1a1 présents chez la famille Keramsa), des haplogroupes <strong>mtDNA</strong> identifiés dans les lignées maternelles locales, et des comparaisons d’<strong>ADN autosomal</strong> avec les populations voisines.",
         "J’examine également les signatures génétiques de chaque <strong>nom de famille à Msaken</strong>."],
  explore_k="Explorer", explore_h="Explorer la recherche", explore_p="Récits, données, cartes et sources derrière l’histoire génétique de Msaken.",
  more="Découvrir",
  cards=[("intro","Une quête sans fin","Pourquoi nous cherchons : curiosité, science et sens des origines."),
         ("paper","L’article ADN de Msaken","Un ancêtre paternel commun confirmé par l’analyse du chromosome Y (IJBIC, 2024)."),
         ("search","À la recherche de mes origines","D’un article du National Geographic en Chine à la découverte de L192 et L271."),
         ("res","Ressources J-L192","Arbres, projets, études et communautés autour de l’haplogroupe J-L192."),
         ("map","Carte du J-L192","Où les échantillons J-L192 ont été trouvés, de la Tunisie à l’Asie centrale."),
         ("salar","Lien Msaken–Chine","Un Salar du Qinghai partageant plus de 20 SNP avec Msaken.")],
  tl_k="Chronologie", tl_h="Un voyage à travers le temps",
  tl=[("2008","Un magazine en Chine","Un article du National Geographic sur le chromosome Y lance la quête. Premier résultat : haplogroupe J2."),
      ("Msaken","Des amis testés au pays","Une dizaine d’hommes de Msaken sont testés — tous appartiennent au même haplogroupe J2."),
      ("WTY","Deux nouveaux SNP","Le « Walk Through the Y » de Family Tree DNA révèle L192 et L271, ce dernier propre à Msaken."),
      ("ADN ancien","Un écho de l’âge du bronze","Un homme de l’âge du bronze du sud de l’Ouzbékistan appartenait à J-L192."),
      ("2023","La connexion Salar","Une étude pangénomique de l’Université Fudan identifie un Salar partageant plus de 20 SNP avec Msaken."),
      ("2024","Publication scientifique","Publication dans IJBIC : un ancêtre paternel commun confirmé par l’analyse Y-DNA.")],
  cta_h="Vous êtes originaire de Msaken ?", cta_p="Rejoignez la communauté, partagez vos résultats et aidez à compléter la carte génétique des familles de Msaken.",
  cta_btn="Rejoindre le groupe ADN",
  f_desc="Recherche personnelle sur les origines génétiques de Msaken, Tunisie — Y-DNA, mtDNA et ADN autosomal.",
  f_explore="Explorer", f_follow="Suivre", rights="Tous droits réservés."),

"ar": dict(file="index_ar.html", sfx="ar",
  eyebrow="علم الأنساب الجيني · مساكن، تونس",
  h1='الأصول الجينية لسكان <span class="accent">مساكن</span>',
  lead="رحلة بحث شخصية عبر الحمض النووي Y-DNA وmtDNA والحمض النووي الجسمي — من مقال في مجلة قرأته في الصين إلى جدّ أبوي مشترك عبر القارات.",
  cta1="اقرأ القصة", cta2="المقال العلمي",
  stats=[("~6000", "سنة", "العمر التقديري لسلالة J-L192"),
         ("L271", "", "طفرة لم تُرصد حتى الآن إلا لدى عائلات مساكن"),
         ("+3000", "سنة", "منذ الجدّ الأبوي المشترك مع شعب السالار في الصين"),
         ("5", "لغات", "EN · FR · العربية · 中文 · TR")],
  about_k="المشروع", about_h="حول هذا المشروع",
  about=["يعرض هذا الموقع الشخصي نتائج بحثي حول الأصول الجينية لسكان <strong>مساكن، تونس</strong>، من خلال دراسة <strong>الحمض النووي Y-DNA</strong> (وخاصة الهابلوغروبات J-L192 وR1a1 الموجودة لدى عائلة كرامصة)، والهابلوغروبات الخاصة بـ<strong>mtDNA</strong> والموجودة في السلالات الأمومية المحلية، إضافة إلى <strong>تحليل الحمض النووي الجسمي</strong> بالمقارنة مع شعوب مجاورة.",
         "كما أدرس التوقيعات الجينية لكل <strong>لقب عائلي في مساكن</strong>."],
  explore_k="استكشف", explore_h="استكشف البحث", explore_p="قصص وبيانات وخرائط ومصادر حول التاريخ الجيني لمساكن.",
  more="اكتشف",
  cards=[("intro","بحث لا ينتهي","لماذا نبحث: الفضول والعلم ومعنى الأصول."),
         ("paper","المقال العلمي عن مساكن","جدّ أبوي مشترك تؤكده تحاليل الكروموسوم Y (IJBIC، 2024)."),
         ("search","البحث عن أصولي","من مقال في ناشيونال جيوغرافيك في الصين إلى اكتشاف L192 وL271."),
         ("res","مصادر J-L192","أشجار ومشاريع ودراسات ومجموعات حول الهابلوغروب J-L192."),
         ("map","خريطة J-L192","أماكن العثور على عينات J-L192 من تونس إلى آسيا الوسطى."),
         ("salar","صلة مساكن - الصين","رجل من السالار في تشينغهاي يشترك في أكثر من 20 طفرة مع مساكن.")],
  tl_k="المسار الزمني", tl_h="رحلة عبر الزمن",
  tl=[("2008","مجلة في الصين","مقال في ناشيونال جيوغرافيك عن الكروموسوم Y يطلق البحث. النتيجة الأولى: الهابلوغروب J2."),
      ("مساكن","اختبار الأصدقاء في الوطن","اختُبر نحو عشرة رجال من مساكن — جميعهم ينتمون إلى الهابلوغروب J2."),
      ("WTY","طفرتان جديدتان","كشف اختبار «Walk Through the Y» من Family Tree DNA عن L192 وL271، والأخيرة خاصة بمساكن."),
      ("حمض نووي قديم","صدى من العصر البرونزي","رجل من العصر البرونزي في جنوب أوزبكستان ينتمي إلى J-L192."),
      ("2023","الصلة مع السالار","دراسة جينومية لجامعة فودان تحدد عينة من السالار تشترك في أكثر من 20 طفرة مع مساكن."),
      ("2024","مقال علمي محكّم","نُشر في مجلة IJBIC: جدّ أبوي مشترك تؤكده تحاليل Y-DNA.")],
  cta_h="هل أنت من مساكن؟", cta_p="انضم إلى المجموعة وشارك نتائجك وساهم في إكمال الخريطة الجينية لعائلات مساكن.",
  cta_btn="انضم إلى مجموعة الحمض النووي",
  f_desc="بحث شخصي حول الأصول الجينية لسكان مساكن، تونس — Y-DNA وmtDNA والحمض النووي الجسمي.",
  f_explore="استكشف", f_follow="تابع", rights="جميع الحقوق محفوظة."),

"zh": dict(file="index_cn.html", sfx="cn",
  eyebrow="遗传谱系学 · 突尼斯马萨肯",
  h1='<span class="accent">马萨肯</span>的基因起源',
  lead="一段通过 Y-DNA、mtDNA 与常染色体 DNA 展开的个人研究之旅——从在中国读到的一篇杂志文章，到跨越大陆的共同父系祖先。",
  cta1="阅读故事", cta2="学术论文",
  stats=[("~6000", "年", "J-L192 支系的估计年龄"),
         ("L271", "", "迄今仅在马萨肯家族中发现的 SNP"),
         ("3000+", "年", "与中国撒拉族共同父系祖先的年代"),
         ("5", "种语言", "EN · FR · العربية · 中文 · TR")],
  about_k="项目", about_h="关于本项目",
  about=["本人网站展示了我对突尼斯 <strong>马萨肯</strong> 人口基因起源的研究成果，涵盖了 <strong>Y-DNA</strong>（特别是 Keramsa 家族中的 J-L192 和 R1a1 单倍群）、<strong>mtDNA</strong> 母系单倍群的识别，以及与周边人群的 <strong>常染色体 DNA</strong> 比较。",
         "我还研究了<strong>马萨肯各姓氏</strong>的基因特征。"],
  explore_k="探索", explore_h="探索研究", explore_p="关于马萨肯基因历史的故事、数据、地图与资料来源。",
  more="了解更多",
  cards=[("intro","永无止境的探索","我们为何探索：好奇心、科学与起源的意义。"),
         ("paper","马萨肯 DNA 论文","Y 染色体分析确认的共同父系祖先（IJBIC，2024）。"),
         ("search","寻找我的根源","从在中国读到的《国家地理》文章到 L192 与 L271 的发现。"),
         ("res","J-L192 资源","围绕 J-L192 单倍群的谱系树、项目、研究与社群。"),
         ("map","J-L192 地图","从突尼斯到中亚，J-L192 样本的分布。"),
         ("salar","马萨肯与中国的联系","一位来自青海的撒拉族男子与马萨肯共享 20 多个 SNP。")],
  tl_k="时间线", tl_h="穿越时间的旅程",
  tl=[("2008","在中国的一本杂志","一篇关于 Y 染色体的《国家地理》文章开启了探索。第一个结果：J2 单倍群。"),
      ("马萨肯","在家乡测试朋友","约十位马萨肯男子接受检测——全部属于 J2 单倍群。"),
      ("WTY","两个新的 SNP","Family Tree DNA 的 “Walk Through the Y” 发现了 L192 和 L271，后者为马萨肯所特有。"),
      ("古 DNA","青铜时代的回声","乌兹别克斯坦南部一名青铜时代男子被发现属于 J-L192。"),
      ("2023","撒拉族的联系","复旦大学泛基因组研究发现一名撒拉族样本与马萨肯共享 20 多个 SNP。"),
      ("2024","同行评审论文","发表于 IJBIC：Y-DNA 分析确认共同父系祖先。")],
  cta_h="您来自马萨肯吗？", cta_p="加入社群，分享您的结果，帮助完善马萨肯家族的基因地图。",
  cta_btn="加入 DNA 小组",
  f_desc="关于突尼斯马萨肯基因起源的个人研究——Y-DNA、mtDNA 与常染色体 DNA。",
  f_explore="探索", f_follow="关注", rights="保留所有权利。"),

"tr": dict(file="index_tur.html", sfx="tur",
  eyebrow="Genetik soybilim · Msaken, Tunus",
  h1='<span class="accent">Msaken</span>’in genetik kökenleri',
  lead="Y-DNA, mtDNA ve otozomal DNA üzerinden kişisel bir araştırma yolculuğu — Çin’de okunan bir dergi makalesinden kıtalar arası ortak bir baba soyu atasına.",
  cta1="Hikâyeyi oku", cta2="Bilimsel makale",
  stats=[("~6.000", "yıl", "J-L192 soy hattının tahmini yaşı"),
         ("L271", "", "Şimdiye kadar yalnızca Msaken ailelerinde bulunan SNP"),
         ("3.000+", "yıl", "Çin’deki Salarlarla ortak baba soyu atasından bu yana"),
         ("5", "dil", "EN · FR · العربية · 中文 · TR")],
  about_k="Proje", about_h="Bu Proje Hakkında",
  about=["Bu kişisel web sitesi, <strong>Tunus’un Msaken</strong> nüfusunun genetik kökenlerine ilişkin araştırmalarımın sonuçlarını sunmaktadır. Araştırma; <strong>Y-DNA</strong> (özellikle Keramsa ailesinde bulunan J-L192 ve R1a1 haplogrupları), <strong>mtDNA</strong> ile tespit edilen anne soy hatları ve çevre halklarla yapılan <strong>otozomal DNA</strong> karşılaştırmalarını içermektedir.",
         "Ayrıca <strong>Msaken’deki her soyadın genetik imzasını</strong> da araştırıyorum."],
  explore_k="Keşfet", explore_h="Araştırmayı keşfedin", explore_p="Msaken’in genetik tarihinin ardındaki hikâyeler, veriler, haritalar ve kaynaklar.",
  more="Keşfet",
  cards=[("intro","Bitmeyen bir arayış","Neden arıyoruz: merak, bilim ve kökenlerin anlamı."),
         ("paper","Msaken DNA makalesi","Y kromozomu analiziyle doğrulanan ortak bir baba soyu atası (IJBIC, 2024)."),
         ("search","Kökenlerimi arıyorum","Çin’de bir National Geographic makalesinden L192 ve L271’in keşfine."),
         ("res","J-L192 kaynakları","J-L192 haplogrubu etrafındaki ağaçlar, projeler, çalışmalar ve topluluklar."),
         ("map","J-L192 haritası","Tunus’tan Orta Asya’ya J-L192 örneklerinin bulunduğu yerler."),
         ("salar","Msaken–Çin bağlantısı","Qinghai’den bir Salar erkeği Msaken ile 20’den fazla SNP paylaşıyor.")],
  tl_k="Zaman çizelgesi", tl_h="Zaman içinde bir yolculuk",
  tl=[("2008","Çin’de bir dergi","Y kromozomu üzerine bir National Geographic makalesi arayışı başlatır. İlk sonuç: J2 haplogrubu."),
      ("Msaken","Memlekette arkadaşlar test edildi","Msaken’den yaklaşık on erkek test edildi — hepsi J2 haplogrubuna ait."),
      ("WTY","İki yeni SNP","Family Tree DNA’nın “Walk Through the Y” testi L192 ve Msaken’e özgü L271’i ortaya çıkardı."),
      ("Antik DNA","Tunç Çağı’ndan bir yankı","Güney Özbekistan’da Tunç Çağı’na ait bir erkeğin J-L192 taşıdığı belirlendi."),
      ("2023","Salar bağlantısı","Fudan Üniversitesi’nin pangenom çalışması, Msaken ile 20+ SNP paylaşan bir Salar örneği belirledi."),
      ("2024","Hakemli makale","IJBIC’de yayımlandı: Y-DNA analiziyle doğrulanan ortak baba soyu atası.")],
  cta_h="Msakenli misiniz?", cta_p="Topluluğa katılın, sonuçlarınızı paylaşın ve Msaken ailelerinin genetik haritasını tamamlamaya yardım edin.",
  cta_btn="DNA grubuna katıl",
  f_desc="Tunus, Msaken’in genetik kökenleri üzerine kişisel araştırma — Y-DNA, mtDNA ve otozomal DNA.",
  f_explore="Keşfet", f_follow="Takip et", rights="Tüm hakları saklıdır."),
}

HREF = {"intro": "intro_{s}.html", "paper": "ijbic_paper_msaken_{s}.html", "search": "search_{s}.html",
        "res": "j_l192_{s}.html", "map": "jl192_map_{s}.html", "salar": "salar_{s}.html"}


NEW = {
 "en": dict(lead="A personal DNA research journey — from a magazine article read in China to a paternal ancestor shared across continents.",
   stats=[("~6,000","yrs","Age of J-L192"),("L271","","SNP unique to Msaken"),("3,000+","yrs","Ancestor shared with the Salar"),("5","","Languages")],
   about_btn="About the project", close="Close", tiles_label="Explore the research"),
 "fr": dict(lead="Une quête ADN personnelle — d’un article lu en Chine à un ancêtre paternel commun partagé entre continents.",
   stats=[("~6 000","ans","Âge de J-L192"),("L271","","SNP propre à Msaken"),("3 000+","ans","Ancêtre commun avec les Salars"),("5","","Langues")],
   about_btn="À propos du projet", close="Fermer", tiles_label="Explorer la recherche"),
 "ar": dict(lead="رحلة بحث شخصية في الحمض النووي — من مقال قرأته في الصين إلى جدّ أبوي مشترك عبر القارات.",
   stats=[("~6000","سنة","عمر J-L192"),("L271","","طفرة خاصة بمساكن"),("+3000","سنة","جدّ مشترك مع السالار"),("5","","لغات")],
   about_btn="حول المشروع", close="إغلاق", tiles_label="استكشف البحث"),
 "zh": dict(lead="一段个人 DNA 研究之旅——从在中国读到的一篇杂志文章，到跨越大陆的共同父系祖先。",
   stats=[("~6000","年","J-L192 年龄"),("L271","","马萨肯特有 SNP"),("3000+","年","与撒拉族的共同祖先"),("5","","种语言")],
   about_btn="关于本项目", close="关闭", tiles_label="探索研究"),
 "tr": dict(lead="Kişisel bir DNA araştırma yolculuğu — Çin’de okunan bir makaleden kıtalar arası ortak bir baba soyu atasına.",
   stats=[("~6.000","yıl","J-L192’nin yaşı"),("L271","","Msaken’e özgü SNP"),("3.000+","yıl","Salarlarla ortak ata"),("5","","Dil")],
   about_btn="Proje hakkında", close="Kapat", tiles_label="Araştırmayı keşfedin"),
}
for _k, _v in NEW.items():
    L[_k].update(_v)


def body(d):
    s = d["sfx"]
    h = lambda k: HREF[k].format(s=s).replace("_en.html", ".html") if k in ("paper", "res", "map") else HREF[k].format(s=s)
    nav = "\n".join(f'            <li><a href="{h(k)}">{t}</a></li>' for k, t, _ in d["cards"])
    stats = "\n".join(
        f'                        <div><dt>{v}{" <small>"+u+"</small>" if u else ""}</dt><dd>{lbl}</dd></div>'
        for v, u, lbl in d["stats"])
    tiles = "\n".join(f'''                    <a class="tile" href="{h(k)}">
                        <span class="tile-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[k]}</svg></span>
                        <h3>{t}</h3>
                        <p>{p}</p>
                    </a>''' for k, t, p in d["cards"])
    about = "\n".join(f"                    <p>{p}</p>" for p in d["about"])
    tl = "\n".join(f'''            <li>
                <span class="when">{w}</span>
                <h4>{t}</h4>
                <p>{p}</p>
            </li>''' for w, t, p in d["tl"])
    return f'''<body class="home-page">
    <a class="skip-link" href="#content">Skip to content</a>
    <div id="header"></div>

    <nav>
        <ul>
{nav}
        </ul>
    </nav>

    <main class="home" id="content">
        <section class="hero">
            <canvas class="hero-helix" id="helix" aria-hidden="true"></canvas>
            <div class="container hero-grid">
                <div class="hero-text">
                    <p class="eyebrow"><span class="dot"></span>{d["eyebrow"]}</p>
                    <h1>{d["h1"]}</h1>
                    <p class="lead">{d["lead"]}</p>
                    <div class="hero-cta">
                        <a class="btn btn-primary" href="{h("search")}">{d["cta1"]} {ARROW}</a>
                        <a class="btn btn-ghost" href="{h("paper")}">{d["cta2"]}</a>
                        <button class="btn btn-ghost btn-about" type="button" data-open-about>{d["about_btn"]}</button>
                    </div>
                    <dl class="hero-stats">
{stats}
                    </dl>
                </div>
                <nav class="tiles" aria-label="{d["tiles_label"]}">
{tiles}
                </nav>
            </div>
        </section>
    </main>

    <dialog class="about-dialog" id="aboutDialog" aria-labelledby="aboutTitle">
        <button class="dialog-close" type="button" data-close-about aria-label="{d["close"]}">&times;</button>
        <div class="dialog-inner">
            <div class="dialog-head">
                <img src="img/door.png" alt="Msaken — door illustration" loading="lazy">
                <div>
                    <h2 id="aboutTitle">{d["about_h"]}</h2>
{about}
                    <ul class="chips">
                        <li>Y-DNA</li><li>J-L192</li><li>J-L271</li><li>R1a1</li><li>mtDNA</li><li>Autosomal DNA</li>
                    </ul>
                </div>
            </div>
            <h3 class="tl-title">{d["tl_h"]}</h3>
            <ol class="timeline">
{tl}
            </ol>
            <div class="cta-band">
                <div>
                    <h3>{d["cta_h"]}</h3>
                    <p>{d["cta_p"]}</p>
                </div>
                <a class="btn btn-primary" href="https://www.facebook.com/groups/msaken.dna" target="_blank" rel="noopener">{d["cta_btn"]} {ARROW}</a>
            </div>
        </div>
    </dialog>

    <footer class="home-footer">
        <div class="container">
            <p>&copy; <span id="year">2026</span> Kamel El Gazzah — {d["rights"]}</p>
            <p><button class="link-btn" type="button" data-open-about>{d["about_btn"]}</button> · Msaken, Tunisia</p>
        </div>
    </footer>

    <script>
        menu();
    </script>
</body>

</html>
'''


for code, d in L.items():
    p = ROOT / d["file"]
    src = p.read_text(encoding="utf-8")
    head_end = src.index("<body")
    p.write_text(src[:head_end] + body(d), encoding="utf-8", newline="\n")
    print("wrote", p.name)
