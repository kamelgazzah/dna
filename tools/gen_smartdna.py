"""Generates smartdna_<lang>.html (5 languages): what SmartDNA (the dynamic site) offers and why to register.

Head, menu and footer are copied from stories_<lang>.html; only the title, description, URLs and <main> change.
The buttons point to the app; js/scripts.js rewrites their address from site-config.json ("app", else "api"),
so a move of the app to another host needs no change here.

    python tools/gen_smartdna.py .
"""
import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import og_tags  # noqa: E402

APP = "https://ydna.onrender.com"

LANGS = {
    "en": {
        "title": "SmartDNA — the members’ space",
        "desc": "SmartDNA, the dynamic site of the Msaken DNA project: Y-SNP tree and branches, prediction from your STR markers, family trees, map of the lines. Free account.",
        "kicker": "Members’ space",
        "h1": "SmartDNA: go further with your DNA and your family",
        "lead": "This public site tells the story. SmartDNA, its dynamic companion, lets you search, compare and contribute: the Y-DNA tree of the lines of Msaken, the family trees and the tools that connect them.",
        "signup": "Create a free account",
        "open": "Open SmartDNA",
        "why": "What your account gives you",
        "cards": [
            ("🧬", "Y-SNP tree and branches", "Explore the J-SK1382 tree branch by branch, search a SNP or a branch name, and see which families of Msaken sit on each branch."),
            ("🔮", "Prediction from your STR markers", "Import the Y-STR results of your test: SmartDNA suggests the most likely branch and keeps it « to be classified » until a SNP test confirms it."),
            ("🌳", "Family trees", "Browse the trees of the families of Msaken in several views — tree, fan, my lineage, poster, 3D galaxy — find your line and propose additions or corrections."),
            ("🗺️", "Map of the lines", "See the members of a haplogroup on the map, place a person by a click, and share a map privately or publicly."),
            ("📚", "Library and stories", "Articles, sources and stories on the families, tribes and places of Msaken, written by the members and reviewed before publication."),
            ("🤝", "Contribute to the research", "Add your results, propose people and stories: each contribution helps reconstruct the origins of Msaken."),
        ],
        "plus_t": "Advanced searches, reserved to members",
        "plus": ["Search by SNP, by branch or by name across the trees", "Compare STR markers and spot the closest lines", "Follow your own lineage from you to the oldest known ancestor", "Share a tree or a map with a simple link"],
        "safe_t": "Your data stay under your control",
        "safe": ["Each account is checked by the administrator before access", "You decide what is visible: living persons stay masked", "No genetic data is published without your consent", "Details in the privacy page"],
        "steps_t": "How to join",
        "steps": [("Create your account", "A short form: name, e-mail, your family."), ("Validation", "The administrator checks the request and opens your access."), ("Explore and contribute", "Trees, branches, map, library: everything is available.")],
        "end_t": "Ready to find your branch?",
        "end": "The account is free; you can leave at any time.",
        "privacy": "Privacy",
    },
    "fr": {
        "title": "SmartDNA — l’espace des membres",
        "desc": "SmartDNA, le site dynamique du projet ADN de Msaken : arbre Y-SNP et branches, prédiction à partir de vos marqueurs STR, arbres généalogiques, carte des lignées. Compte gratuit.",
        "kicker": "Espace des membres",
        "h1": "SmartDNA : allez plus loin avec votre ADN et votre famille",
        "lead": "Ce site public raconte. SmartDNA, son compagnon dynamique, permet de chercher, comparer et contribuer : l’arbre ADN-Y des lignées de Msaken, les arbres généalogiques et les outils qui les relient.",
        "signup": "Créer un compte gratuit",
        "open": "Ouvrir SmartDNA",
        "why": "Ce que votre compte vous apporte",
        "cards": [
            ("🧬", "Arbre Y-SNP et branches", "Parcourez l’arbre J-SK1382 branche par branche, cherchez un SNP ou un nom de branche, et voyez quelles familles de Msaken se trouvent sur chaque branche."),
            ("🔮", "Prédiction à partir de vos STR", "Importez les résultats Y-STR de votre test : SmartDNA propose la branche la plus probable et la garde « à classer » jusqu’à confirmation par un test SNP."),
            ("🌳", "Arbres généalogiques", "Parcourez les arbres des familles de Msaken sous plusieurs vues — arbre, éventail, ma lignée, poster, galaxie 3D —, retrouvez votre lignée et proposez ajouts ou corrections."),
            ("🗺️", "Carte des lignées", "Voyez les membres d’un haplogroupe sur la carte, placez une personne d’un clic, et partagez une carte en privé ou en public."),
            ("📚", "Bibliothèque et récits", "Articles, sources et récits sur les familles, les tribus et les lieux de Msaken, écrits par les membres et relus avant publication."),
            ("🤝", "Contribuer à la recherche", "Ajoutez vos résultats, proposez des personnes et des récits : chaque contribution aide à reconstituer les origines de Msaken."),
        ],
        "plus_t": "Des recherches avancées, réservées aux membres",
        "plus": ["Recherche par SNP, par branche ou par nom dans les arbres", "Comparaison des marqueurs STR pour repérer les lignées les plus proches", "Votre propre lignée, de vous jusqu’au plus ancien ancêtre connu", "Partage d’un arbre ou d’une carte par un simple lien"],
        "safe_t": "Vos données restent sous votre contrôle",
        "safe": ["Chaque compte est vérifié par l’administrateur avant l’accès", "Vous décidez de ce qui est visible : les personnes vivantes restent masquées", "Aucune donnée génétique n’est publiée sans votre consentement", "Détails dans la page Confidentialité"],
        "steps_t": "Comment rejoindre SmartDNA",
        "steps": [("Créez votre compte", "Un court formulaire : nom, e-mail, votre famille."), ("Validation", "L’administrateur vérifie la demande et ouvre votre accès."), ("Explorez et contribuez", "Arbres, branches, carte, bibliothèque : tout est à vous.")],
        "end_t": "Prêt à trouver votre branche ?",
        "end": "Le compte est gratuit ; vous pouvez le quitter à tout moment.",
        "privacy": "Confidentialité",
    },
    "ar": {
        "title": "SmartDNA — فضاء الأعضاء",
        "desc": "SmartDNA، الموقع التفاعلي لمشروع الحمض النووي لمساكن: شجرة Y-SNP وفروعها، التنبؤ انطلاقًا من مؤشرات STR، أشجار العائلات، خريطة السلالات. حساب مجاني.",
        "kicker": "فضاء الأعضاء",
        "h1": "SmartDNA: اذهب أبعد مع حمضك النووي وعائلتك",
        "lead": "هذا الموقع العام يروي القصة. أما SmartDNA، رفيقه التفاعلي، فيتيح لك البحث والمقارنة والمساهمة: شجرة الكروموسوم Y لسلالات مساكن، وأشجار العائلات، والأدوات التي تربط بينها.",
        "signup": "أنشئ حسابًا مجانيًا",
        "open": "افتح SmartDNA",
        "why": "ما يقدّمه لك حسابك",
        "cards": [
            ("🧬", "شجرة Y-SNP وفروعها", "تصفّح شجرة J-SK1382 فرعًا فرعًا، وابحث عن SNP أو اسم فرع، واكتشف عائلات مساكن الموجودة على كل فرع."),
            ("🔮", "التنبؤ انطلاقًا من مؤشرات STR", "استورد نتائج Y-STR لاختبارك: يقترح SmartDNA الفرع الأرجح ويُبقيه «قيد التصنيف» إلى أن يؤكّده اختبار SNP."),
            ("🌳", "أشجار العائلات", "تصفّح أشجار عائلات مساكن بعدّة عروض — شجرة، مروحة، سلالتي، ملصق، مجرّة ثلاثية الأبعاد — واعثر على سلالتك واقترح إضافات أو تصحيحات."),
            ("🗺️", "خريطة السلالات", "شاهد أعضاء مجموعة هابلوغروب على الخريطة، وضع شخصًا بنقرة، وشارك خريطة بشكل خاص أو عام."),
            ("📚", "المكتبة والروايات", "مقالات ومصادر وروايات عن عائلات مساكن وعروشها وأماكنها، يكتبها الأعضاء وتُراجَع قبل النشر."),
            ("🤝", "ساهم في البحث", "أضف نتائجك، واقترح أشخاصًا وروايات: كل مساهمة تساعد على إعادة بناء أصول مساكن."),
        ],
        "plus_t": "أبحاث متقدّمة مخصّصة للأعضاء",
        "plus": ["البحث حسب SNP أو الفرع أو الاسم في الأشجار", "مقارنة مؤشرات STR لتحديد السلالات الأقرب", "سلالتك الخاصة، منك إلى أقدم جدّ معروف", "مشاركة شجرة أو خريطة برابط بسيط"],
        "safe_t": "بياناتك تبقى تحت سيطرتك",
        "safe": ["يتحقق المشرف من كل حساب قبل منح الوصول", "أنت من يقرّر ما يظهر: الأحياء يبقون مخفيين", "لا تُنشر أي بيانات جينية دون موافقتك", "التفاصيل في صفحة الخصوصية"],
        "steps_t": "كيف تنضمّ",
        "steps": [("أنشئ حسابك", "استمارة قصيرة: الاسم، البريد الإلكتروني، عائلتك."), ("المصادقة", "يتحقق المشرف من الطلب ويفتح لك الوصول."), ("استكشف وساهم", "الأشجار، الفروع، الخريطة، المكتبة: كل شيء متاح لك.")],
        "end_t": "مستعد لاكتشاف فرعك؟",
        "end": "الحساب مجاني، ويمكنك مغادرته في أي وقت.",
        "privacy": "الخصوصية",
    },
    "cn": {
        "title": "SmartDNA — 会员空间",
        "desc": "SmartDNA 是马萨肯 DNA 项目的动态网站：Y-SNP 树及其分支、根据 STR 标记预测、家谱、世系地图。免费注册。",
        "kicker": "会员空间",
        "h1": "SmartDNA：借助 DNA 更深入地了解您的家族",
        "lead": "这个公开网站讲述故事；它的动态伙伴 SmartDNA 让您搜索、比较并参与贡献：马萨肯各世系的 Y-DNA 树、家谱以及连接它们的工具。",
        "signup": "免费注册",
        "open": "打开 SmartDNA",
        "why": "注册账户能为您带来什么",
        "cards": [
            ("🧬", "Y-SNP 树与分支", "逐个分支浏览 J-SK1382 树，搜索 SNP 或分支名称，查看马萨肯的哪些家族位于各个分支。"),
            ("🔮", "根据您的 STR 标记预测", "导入您的 Y-STR 检测结果：SmartDNA 给出最可能的分支，并将其标为“待分类”，直到 SNP 检测确认。"),
            ("🌳", "家谱", "以多种视图浏览马萨肯各家族的家谱——树形、扇形、我的世系、海报、3D 星系——找到您的世系并提出补充或更正。"),
            ("🗺️", "世系地图", "在地图上查看某一单倍群的成员，点击即可标注人物，并可私下或公开分享地图。"),
            ("📚", "资料库与故事", "关于马萨肯家族、部落和地点的文章、资料和故事，由会员撰写并在发布前审阅。"),
            ("🤝", "参与研究", "添加您的结果，提议人物和故事：每一份贡献都有助于重建马萨肯的起源。"),
        ],
        "plus_t": "会员专享的高级搜索",
        "plus": ["在家谱中按 SNP、分支或姓名搜索", "比较 STR 标记，找出最接近的世系", "追溯您自己的世系，直至最早的已知祖先", "通过一个简单链接分享家谱或地图"],
        "safe_t": "您的数据由您掌控",
        "safe": ["每个账户在开通前都由管理员审核", "由您决定哪些内容可见：在世人员保持隐藏", "未经您同意，不会公开任何基因数据", "详见隐私页面"],
        "steps_t": "如何加入",
        "steps": [("创建账户", "简短表单：姓名、电子邮箱、您的家族。"), ("审核", "管理员核实申请并开通访问权限。"), ("探索与贡献", "家谱、分支、地图、资料库：一切尽在掌握。")],
        "end_t": "准备好找到您的分支了吗？",
        "end": "账户免费，您可以随时退出。",
        "privacy": "隐私政策",
    },
    "tur": {
        "title": "SmartDNA — üye alanı",
        "desc": "Msaken DNA projesinin dinamik sitesi SmartDNA: Y-SNP ağacı ve dalları, STR belirteçlerinizden tahmin, soy ağaçları, soy hatları haritası. Ücretsiz hesap.",
        "kicker": "Üye alanı",
        "h1": "SmartDNA: DNA’nız ve aileniz hakkında daha ileri gidin",
        "lead": "Bu herkese açık site hikâyeyi anlatır. Dinamik yol arkadaşı SmartDNA ise aramanızı, karşılaştırmanızı ve katkıda bulunmanızı sağlar: Msaken soy hatlarının Y-DNA ağacı, soy ağaçları ve bunları birbirine bağlayan araçlar.",
        "signup": "Ücretsiz hesap oluşturun",
        "open": "SmartDNA’yı açın",
        "why": "Hesabınız size neler sağlar",
        "cards": [
            ("🧬", "Y-SNP ağacı ve dalları", "J-SK1382 ağacını dal dal gezin, bir SNP’yi ya da dal adını arayın ve her dalda Msaken’in hangi ailelerinin bulunduğunu görün."),
            ("🔮", "STR belirteçlerinizden tahmin", "Testinizin Y-STR sonuçlarını içe aktarın: SmartDNA en olası dalı önerir ve bir SNP testi doğrulayana kadar «sınıflandırılacak» olarak tutar."),
            ("🌳", "Soy ağaçları", "Msaken ailelerinin ağaçlarını farklı görünümlerle inceleyin — ağaç, yelpaze, soy hattım, poster, 3B galaksi —, kendi soyunuzu bulun ve ekleme ya da düzeltme önerin."),
            ("🗺️", "Soy hatları haritası", "Bir haplogrubun üyelerini haritada görün, bir kişiyi tek tıkla yerleştirin ve haritayı özel ya da herkese açık paylaşın."),
            ("📚", "Kütüphane ve hikâyeler", "Msaken’in aileleri, aşiretleri ve yerleri hakkında üyelerin yazdığı, yayından önce gözden geçirilen makaleler, kaynaklar ve hikâyeler."),
            ("🤝", "Araştırmaya katkıda bulunun", "Sonuçlarınızı ekleyin, kişi ve hikâye önerin: her katkı Msaken’in kökenlerini yeniden kurmaya yardım eder."),
        ],
        "plus_t": "Üyelere özel gelişmiş aramalar",
        "plus": ["Ağaçlarda SNP’ye, dala ya da isme göre arama", "En yakın soy hatlarını bulmak için STR belirteçlerini karşılaştırma", "Sizden bilinen en eski ataya kadar kendi soy hattınız", "Bir ağacı ya da haritayı basit bir bağlantıyla paylaşma"],
        "safe_t": "Verileriniz sizin kontrolünüzde",
        "safe": ["Her hesap erişimden önce yönetici tarafından kontrol edilir", "Neyin görüneceğine siz karar verirsiniz: yaşayan kişiler gizli kalır", "Onayınız olmadan hiçbir genetik veri yayımlanmaz", "Ayrıntılar gizlilik sayfasında"],
        "steps_t": "Nasıl katılırsınız",
        "steps": [("Hesabınızı oluşturun", "Kısa bir form: ad, e-posta, aileniz."), ("Onay", "Yönetici başvuruyu kontrol eder ve erişiminizi açar."), ("Keşfedin ve katkıda bulunun", "Ağaçlar, dallar, harita, kütüphane: hepsi sizin.")],
        "end_t": "Dalınızı bulmaya hazır mısınız?",
        "end": "Hesap ücretsizdir; istediğiniz zaman ayrılabilirsiniz.",
        "privacy": "Gizlilik",
    },
}

PRIVACY = {"en": "privacy.html", "fr": "privacy_fr.html", "ar": "privacy_ar.html", "cn": "privacy_cn.html", "tur": "privacy_tur.html"}
e = html.escape


def main_html(t, lang):
    btns = (f'<a class="btn btn-primary" href="{APP}/signup" data-app-link="/signup">{e(t["signup"])}</a>'
            f'<a class="btn btn-outline" href="{APP}/" data-app-link="/">{e(t["open"])}</a>')
    cards = "".join(f'<li class="sd-card"><span class="sd-ico" aria-hidden="true">{i}</span><h3>{e(h)}</h3><p>{e(p)}</p></li>' for i, h, p in t["cards"])
    plus = "".join(f"<li>{e(x)}</li>" for x in t["plus"])
    safe = "".join(f'<li>{e(x)}</li>' for x in t["safe"][:-1]) + f'<li><a href="{PRIVACY[lang]}">{e(t["safe"][-1])}</a></li>'
    steps = "".join(f'<li><span class="sd-num">{n}</span><div><strong>{e(h)}</strong><p>{e(p)}</p></div></li>' for n, (h, p) in enumerate(t["steps"], 1))
    return f"""
        <!-- generated by tools/gen_smartdna.py — edit the script, not this block -->
        <section class="sd-hero">
            <p class="sd-kicker">{e(t["kicker"])}</p>
            <h1>{e(t["h1"])}</h1>
            <p class="sd-lead">{e(t["lead"])}</p>
            <div class="hero-cta">{btns}</div>
        </section>
        <section>
            <h2>{e(t["why"])}</h2>
            <ul class="sd-grid">{cards}</ul>
        </section>
        <section class="sd-two">
            <div class="sd-box"><h2>{e(t["plus_t"])}</h2><ul class="sd-check">{plus}</ul></div>
            <div class="sd-box"><h2>{e(t["safe_t"])}</h2><ul class="sd-check sd-safe">{safe}</ul></div>
        </section>
        <section>
            <h2>{e(t["steps_t"])}</h2>
            <ol class="sd-steps">{steps}</ol>
        </section>
        <div class="cta-band sd-end">
            <div><h3>{e(t["end_t"])}</h3><p>{e(t["end"])}</p></div>
            <div class="hero-cta">{btns}</div>
        </div>
"""


def build(root: Path):
    for lang, t in LANGS.items():
        src = (root / f"stories_{lang}.html").read_text(encoding="utf-8")
        out = src.replace("stories_", "smartdna_")
        # the language redirect of the English page names its family: this page, not the stories it is copied from
        out = out.replace('var family = "stories";', 'var family = "smartdna";')
        out = re.sub(r"<title>.*?</title>", f"<title>{e(t['title'])} | Kamel El Gazzah</title>", out, count=1, flags=re.S)
        out = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'<main class="wide" id="content">.*?</main>', lambda m: f'<main class="wide smartdna-page" id="content">{main_html(t, lang)}    </main>', out, count=1, flags=re.S)
        assert "smartdna:content" not in out
        (root / f"smartdna_{lang}.html").write_text(out, encoding="utf-8", newline="")
        # the share tags copied from stories_<lang>.html are written again for this page (tools/og_tags.py)
        og_tags.process(root / f"smartdna_{lang}.html")
        print("written", f"smartdna_{lang}.html")


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
