"""Generates predict_<lang>.html (5 languages): prediction of the Y haplogroup from Y-STR values (SmartDNA V0.8.119).

Head, menu and footer are copied from stories_<lang>.html; only the title, description, URLs and <main> change.
The computation runs in the visitor's browser (js/predict-page.js) with the files published from SmartDNA
(Administration > STR prediction > Public site): predict/index.json (zones in service, aiguillage), predict/*.json (models:
frequencies per branch of at least 5 kits, no kit, no name), js/predict-core.js (computation), js/predict-svg.js (charts).
Nothing typed by the visitor is sent anywhere.

    python tools/gen_predict.py .
"""
import html
import re
import sys
from pathlib import Path

LANGS = {
    "en": {
        "title": "Y haplogroup prediction from your STR markers",
        "desc": "Predict your Y-DNA haplogroup and branch from your Y-STR values (FTDNA order): free, computed in your browser, nothing sent. The whole Y tree, as deep as the available haplotypes allow; J2 with its own model.",
        "kicker": "SmartDNA prediction",
        "h1": "Which branch of the Y tree? Predict it from your STR markers",
        "lead": "Paste the Y-STR values of your test. The predictor compares them with the haplotypes of known branches and gives the most precise branch it can reach with confidence, then the probable continuation — a statistical estimate that only a SNP test can confirm.",
        "label": "Your Y-STR values",
        "ph": "DYS393=13, DYS390=24, DYS19=14, … or 13, 24, 14, 10, 11-14, … (FTDNA order)",
        "help": "Two formats: « marker=value » pairs, or the values only in the FTDNA order (as copied from the FTDNA results page), separated by commas or tabs. Multi-copy markers: 11-14. At least 8 markers; 37 or more give a deeper result.",
        "go": "Predict",
        "example": "Example: modal haplotype of the zone",
        "clear": "Clear",
        "privacy": "Your values never leave your browser: the computation is done on this page with the published model files.",
        "zones_t": "Models available",
        "soon": "The whole Y tree is covered as deep as the available haplotypes allow; J2 has its own specialised model. Each model has a coverage document (📄): haplogroups covered and depth of each.",
        "how_t": "How it works",
        "how": ["For every branch of the tree with at least 5 different haplotypes (relatives sharing one count once), the model knows how often each value of each marker occurs.",
                "Your values are compared branch by branch (Bayes’ rule): first which haplogroup, then down the tree, sub-branch after sub-branch, as long as the confidence of the whole path stays above the threshold.",
                "Below the sure branch, the probable continuation is given without certainty. A haplotype far from every known kit gives « undetermined ».",
                "Each version of the model is evaluated before publication on kits it never saw, family by family."],
        "more": "Members of SmartDNA can also import their results, compare STR markers and follow their lineage.",
        "more_link": "Discover SmartDNA",
        "privacy_link": "Privacy",
    },
    "fr": {
        "title": "Prédiction de l’haplogroupe Y à partir de vos marqueurs STR",
        "desc": "Prédisez votre haplogroupe ADN-Y et votre branche à partir de vos valeurs Y-STR (ordre FTDNA) : gratuit, calculé dans votre navigateur, rien n’est envoyé. Tout l’arbre Y, aussi profond que les haplotypes disponibles le permettent ; J2 avec son propre modèle.",
        "kicker": "Prédiction SmartDNA",
        "h1": "Quelle branche de l’arbre Y ? Prédisez-la à partir de vos STR",
        "lead": "Collez les valeurs Y-STR de votre test. Le prédicteur les compare aux haplotypes des branches connues et donne la branche la plus précise atteinte avec confiance, puis la suite probable — une estimation statistique que seul un test SNP peut confirmer.",
        "label": "Vos valeurs Y-STR",
        "ph": "DYS393=13, DYS390=24, DYS19=14, … ou 13, 24, 14, 10, 11-14, … (ordre FTDNA)",
        "help": "Deux formats : des paires « marqueur=valeur », ou les valeurs seules dans l’ordre FTDNA (copiées depuis la page de résultats FTDNA), séparées par des virgules ou des tabulations. Marqueurs à plusieurs copies : 11-14. Au moins 8 marqueurs ; 37 ou plus donnent un résultat plus profond.",
        "go": "Prédire",
        "example": "Exemple : haplotype modal de la zone",
        "clear": "Effacer",
        "privacy": "Vos valeurs ne quittent pas votre navigateur : le calcul se fait sur cette page avec les fichiers du modèle publiés.",
        "zones_t": "Modèles disponibles",
        "soon": "Tout l’arbre Y est couvert, aussi profond que les haplotypes disponibles le permettent ; J2 a son propre modèle spécialisé. Chaque modèle a son document de couverture (📄) : haplogroupes couverts et profondeur de chacun.",
        "how_t": "Comment ça marche",
        "how": ["Pour chaque branche de l’arbre réunissant au moins 5 haplotypes différents (les apparentés qui en partagent un comptent une fois), le modèle connaît la fréquence de chaque valeur de chaque marqueur.",
                "Vos valeurs sont comparées branche par branche (règle de Bayes) : d’abord l’haplogroupe, puis la descente dans l’arbre, sous-branche après sous-branche, tant que la confiance de tout le chemin reste au-dessus du seuil.",
                "Sous la branche sûre, la suite probable est donnée sans certitude. Un haplotype loin de tous les kits connus donne « indéterminé ».",
                "Chaque version du modèle est évaluée avant publication sur des kits qu’il n’a jamais vus, famille par famille."],
        "more": "Les membres de SmartDNA peuvent aussi importer leurs résultats, comparer leurs marqueurs STR et suivre leur lignée.",
        "more_link": "Découvrir SmartDNA",
        "privacy_link": "Confidentialité",
    },
    "ar": {
        "title": "التنبؤ بالمجموعة الفردانية Y انطلاقًا من واسمات STR",
        "desc": "تنبّأ بمجموعتك الفردانية على الكروموسوم Y وبفرعك انطلاقًا من قيم Y-STR (ترتيب FTDNA): مجاني، يُحسب في متصفحك، ولا يُرسل شيء. شجرة Y كلها، بالعمق الذي تسمح به الأنماط الفردانية المتاحة؛ وJ2 بنموذجه الخاص.",
        "kicker": "تنبؤ SmartDNA",
        "h1": "أيّ فرع من شجرة Y؟ تنبّأ به انطلاقًا من واسمات STR",
        "lead": "الصق قيم Y-STR الخاصة باختبارك. يقارنها المتنبئ بالأنماط الفردانية للفروع المعروفة ويعطي أدق فرع يبلغه بثقة، ثم التتمة المحتملة — وهو تقدير إحصائي لا يؤكده إلا اختبار SNP.",
        "label": "قيم Y-STR الخاصة بك",
        "ph": "DYS393=13, DYS390=24, DYS19=14, … أو 13, 24, 14, 10, 11-14, … (ترتيب FTDNA)",
        "help": "صيغتان: أزواج «واسم=قيمة»، أو القيم وحدها بترتيب FTDNA (منسوخة من صفحة نتائج FTDNA)، مفصولة بفواصل أو بعلامات جدولة. الواسمات متعددة النسخ: 11-14. ثمانية واسمات على الأقل؛ 37 فأكثر تعطي نتيجة أعمق.",
        "go": "تنبّأ",
        "example": "مثال: النمط الفرداني الغالب في المنطقة",
        "clear": "مسح",
        "privacy": "لا تغادر قيمك متصفحك: يجري الحساب في هذه الصفحة بملفات النموذج المنشورة.",
        "zones_t": "النماذج المتاحة",
        "soon": "شجرة Y كلها مغطّاة بالعمق الذي تسمح به الأنماط الفردانية المتاحة؛ ولـ J2 نموذج متخصّص خاص به. لكل نموذج وثيقة تغطية (📄): المجموعات الفردانية المغطّاة وعمق كل منها.",
        "how_t": "كيف يعمل",
        "how": ["لكل فرع من الشجرة يجمع خمسة أنماط فردانية مختلفة على الأقل (الأقارب الذين يتشاركون نمطًا يُحسبون مرة واحدة)، يعرف النموذج تواتر كل قيمة لكل واسم.",
                "تُقارن قيمك فرعًا بفرع (قاعدة بايز): أولًا المجموعة الفردانية، ثم النزول في الشجرة فرعًا فرعيًا بعد آخر، ما دامت ثقة المسار كله فوق العتبة.",
                "تحت الفرع المؤكد، تُعطى التتمة المحتملة دون يقين. والنمط الفرداني البعيد عن كل العينات المعروفة يعطي «غير محدد».",
                "يُقيَّم كل إصدار من النموذج قبل نشره على عينات لم يرها قط، عائلةً بعائلة."],
        "more": "يمكن لأعضاء SmartDNA أيضًا استيراد نتائجهم ومقارنة واسمات STR وتتبع سلالتهم.",
        "more_link": "اكتشف SmartDNA",
        "privacy_link": "الخصوصية",
    },
    "cn": {
        "title": "根据 STR 标记预测 Y 单倍群",
        "desc": "根据您的 Y-STR 数值（FTDNA 顺序）预测 Y-DNA 单倍群和分支：免费，在您的浏览器中计算，不发送任何数据。覆盖整棵 Y 树，深度以现有单倍型允许为限；J2 有专用模型。",
        "kicker": "SmartDNA 预测",
        "h1": "属于 Y 树的哪个分支？用您的 STR 标记来预测",
        "lead": "粘贴您检测结果中的 Y-STR 数值。预测器将其与已知分支的单倍型比较，给出能够可靠到达的最精确分支，再给出可能的后续分支——这是统计估计，只有 SNP 检测才能确认。",
        "label": "您的 Y-STR 数值",
        "ph": "DYS393=13, DYS390=24, DYS19=14, … 或 13, 24, 14, 10, 11-14, …（FTDNA 顺序）",
        "help": "两种格式：「标记=数值」对，或仅按 FTDNA 顺序排列的数值（从 FTDNA 结果页复制），用逗号或制表符分隔。多拷贝标记：11-14。至少 8 个标记；37 个或更多可得到更深的结果。",
        "go": "预测",
        "example": "示例：该区域的众数单倍型",
        "clear": "清除",
        "privacy": "您的数值不会离开浏览器：计算在本页面中使用已发布的模型文件完成。",
        "zones_t": "可用模型",
        "soon": "整棵 Y 树均已覆盖，深度以现有单倍型允许为限；J2 有自己的专用模型。每个模型都有覆盖范围文档（📄）：覆盖的单倍群及各自的深度。",
        "how_t": "工作原理",
        "how": ["对于树中至少汇集 5 个不同单倍型（共享同一单倍型的亲属只算一次）的每个分支，模型知道每个标记每个数值出现的频率。",
                "您的数值逐个分支进行比较（贝叶斯规则）：先判断单倍群，再沿树逐级向下，只要整条路径的置信度高于阈值。",
                "在可靠分支之下，给出不确定的可能后续分支。与所有已知样本都相距很远的单倍型显示为「无法确定」。",
                "模型的每个版本在发布前都用它从未见过的样本按家族逐一评估。"],
        "more": "SmartDNA 会员还可以导入结果、比较 STR 标记并追溯自己的父系。",
        "more_link": "了解 SmartDNA",
        "privacy_link": "隐私政策",
    },
    "tur": {
        "title": "STR belirteçlerinizden Y haplogrup tahmini",
        "desc": "Y-STR değerlerinizden (FTDNA sırası) Y-DNA haplogrubunuzu ve dalınızı tahmin edin: ücretsiz, tarayıcınızda hesaplanır, hiçbir şey gönderilmez. Tüm Y ağacı, mevcut haplotiplerin izin verdiği derinlikte; J2 kendi modeliyle.",
        "kicker": "SmartDNA tahmini",
        "h1": "Y ağacının hangi dalı? STR belirteçlerinizden tahmin edin",
        "lead": "Testinizin Y-STR değerlerini yapıştırın. Tahminci bunları bilinen dalların haplotipleriyle karşılaştırır ve güvenle ulaşabildiği en kesin dalı, ardından olası devamını verir — yalnızca bir SNP testinin doğrulayabileceği istatistiksel bir tahmin.",
        "label": "Y-STR değerleriniz",
        "ph": "DYS393=13, DYS390=24, DYS19=14, … veya 13, 24, 14, 10, 11-14, … (FTDNA sırası)",
        "help": "İki biçim: « belirteç=değer » çiftleri ya da yalnızca FTDNA sırasındaki değerler (FTDNA sonuç sayfasından kopyalanmış), virgül veya sekmeyle ayrılmış. Çok kopyalı belirteçler: 11-14. En az 8 belirteç; 37 veya daha fazlası daha derin sonuç verir.",
        "go": "Tahmin et",
        "example": "Örnek: bölgenin modal haplotipi",
        "clear": "Temizle",
        "privacy": "Değerleriniz tarayıcınızdan çıkmaz: hesaplama bu sayfada, yayımlanan model dosyalarıyla yapılır.",
        "zones_t": "Mevcut modeller",
        "soon": "Tüm Y ağacı, mevcut haplotiplerin izin verdiği derinlikte kapsanır; J2’nin kendi uzman modeli vardır. Her modelin bir kapsam belgesi (📄) vardır: kapsanan haplogruplar ve her birinin derinliği.",
        "how_t": "Nasıl çalışır",
        "how": ["Ağacın en az 5 farklı haplotipi bir araya getiren her dalı için (aynı haplotipi paylaşan akrabalar bir kez sayılır) model, her belirtecin her değerinin ne sıklıkta görüldüğünü bilir.",
                "Değerleriniz dal dal karşılaştırılır (Bayes kuralı): önce haplogrup, sonra tüm yolun güveni eşiğin üzerinde kaldıkça alt dal alt dal ağaçta aşağı inilir.",
                "Kesin dalın altında olası devam kesinlik olmadan verilir. Bilinen tüm kitlerden uzak bir haplotip « belirlenemedi » sonucunu verir.",
                "Modelin her sürümü yayımlanmadan önce hiç görmediği kitler üzerinde, aile aile değerlendirilir."],
        "more": "SmartDNA üyeleri ayrıca sonuçlarını içe aktarabilir, STR belirteçlerini karşılaştırabilir ve soy hatlarını izleyebilir.",
        "more_link": "SmartDNA’yı keşfedin",
        "privacy_link": "Gizlilik",
    },
}

PRIVACY = {"en": "privacy.html", "fr": "privacy_fr.html", "ar": "privacy_ar.html", "cn": "privacy_cn.html", "tur": "privacy_tur.html"}
e = html.escape


def main_html(t, lang):
    how = "".join(f"<li>{e(x)}</li>" for x in t["how"])
    return f"""
        <!-- generated by tools/gen_predict.py — edit the script, not this block -->
        <link rel="stylesheet" href="predict.css?v=1">
        <section class="sd-hero yp-hero">
            <p class="sd-kicker">{e(t["kicker"])}</p>
            <h1>{e(t["h1"])}</h1>
            <p class="sd-lead">{e(t["lead"])}</p>
        </section>
        <section id="ypredict" class="yp" data-lang="{lang}">
            <div class="yp-zones" id="yp-zones" aria-live="polite"></div>
            <form class="yp-form" id="yp-form">
                <label for="yp-input">{e(t["label"])}</label>
                <textarea id="yp-input" rows="4" spellcheck="false" placeholder="{e(t["ph"])}"></textarea>
                <p class="yp-help">{e(t["help"])}</p>
                <div class="yp-actions">
                    <button type="submit" class="btn btn-primary" id="yp-go">{e(t["go"])}</button>
                    <button type="button" class="btn btn-outline" id="yp-example">{e(t["example"])}</button>
                    <button type="button" class="btn btn-outline" id="yp-clear">{e(t["clear"])}</button>
                </div>
                <p class="yp-privacy">🔒 {e(t["privacy"])} <a href="{PRIVACY[lang]}">{e(t["privacy_link"])}</a></p>
            </form>
            <div class="yp-result" id="yp-result" aria-live="polite"></div>
        </section>
        <section class="sd-box yp-how">
            <h2>{e(t["how_t"])}</h2>
            <ol>{how}</ol>
            <p class="yp-soon">{e(t["soon"])}</p>
            <p>{e(t["more"])} <a href="smartdna_{lang}.html">{e(t["more_link"])} →</a></p>
        </section>
        <script type="module" src="js/predict-page.js?v=2"></script>
"""


def build(root: Path):
    for lang, t in LANGS.items():
        src = (root / f"stories_{lang}.html").read_text(encoding="utf-8")
        out = src.replace("stories_", "predict_")
        out = re.sub(r"<title>.*?</title>", f"<title>{e(t['title'])} | Kamel El Gazzah</title>", out, count=1, flags=re.S)
        out = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta name="twitter:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'<main class="wide" id="content">.*?</main>', lambda m: f'<main class="wide predict-page" id="content">{main_html(t, lang)}    </main>', out, count=1, flags=re.S)
        assert "smartdna:content" not in out
        (root / f"predict_{lang}.html").write_text(out, encoding="utf-8", newline="")
        print("written", f"predict_{lang}.html")


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
