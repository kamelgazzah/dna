"""Generates predict_<lang>.html (5 languages): prediction of the Y haplogroup from Y-STR values (SmartDNA V0.8.119).

Head, menu and footer are copied from stories_<lang>.html; only the title, description, URLs and <main> change.
SmartDNA V0.9.29: the predictor is the public page of SmartDNA (/p/predict?lang=…), shown in a frame by js/predict-frame.js
(address of SmartDNA read from site-config.json; locally the local SmartDNA). The computation is done by the SmartDNA server:
no model, no method and no data are published on this site. With the visitor's consent, SmartDNA records the values typed,
the prediction, the IP address and the date (12 months; privacy pages, section #prediction).

    python tools/gen_predict.py .
"""
import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import og_tags  # noqa: E402

LANGS = {
    "en": {
        "short": "Paste your Y-STR values: the most precise branch reached with confidence, its lineage on the Y-SNP tree and how to confirm it.",
        "title": "Y haplogroup prediction from your STR markers",
        "desc": "Predict your Y-DNA haplogroup and branch from your Y-STR values (FTDNA order): free, with the Y-SNP tree of your lineage, the probable continuation and an image to save. The whole Y tree, as deep as the available haplotypes allow; J2 with its own model.",
        "kicker": "SmartDNA prediction · by Kamel El Gazzah",
        "h1": "Which branch of the Y tree? Predict it from your STR markers",
        "lead": "Paste the Y-STR values of your test. The predictor compares them with the haplotypes of known branches and gives the most precise branch it can reach with confidence, then the probable continuation — a statistical estimate that only a SNP test can confirm.",
        "privacy": "The prediction is computed by the SmartDNA server. With your consent, your values, the prediction, your IP address and the date are recorded to improve the predictor: kept 12 months, deleted on request.",
        "soon": "The whole Y tree is covered as deep as the available haplotypes allow; J2 has its own specialised model. A statistical estimate: only a SNP test confirms a branch.",
        "more": "Members of SmartDNA can also import their results, compare STR markers and follow their lineage.",
        "more_link": "Discover SmartDNA",
        "privacy_link": "Privacy",
        "loading": "Loading the predictor… The SmartDNA server may take up to a minute to wake up.",
        "slow": "The predictor is still loading.",
        "open": "Open the predictor in a new window",
    },
    "fr": {
        "short": "Collez vos valeurs Y-STR : la branche la plus précise atteinte avec confiance, sa lignée sur l’arbre Y-SNP et comment la confirmer.",
        "title": "Prédiction de l’haplogroupe Y à partir de vos marqueurs STR",
        "desc": "Prédisez votre haplogroupe ADN-Y et votre branche à partir de vos valeurs Y-STR (ordre FTDNA) : gratuit, avec l’arbre Y-SNP de votre lignée, la suite probable et une image à enregistrer. Tout l’arbre Y, aussi profond que les haplotypes disponibles le permettent ; J2 avec son propre modèle.",
        "kicker": "Prédiction SmartDNA · par Kamel El Gazzah",
        "h1": "Quelle branche de l’arbre Y ? Prédisez-la à partir de vos STR",
        "lead": "Collez les valeurs Y-STR de votre test. Le prédicteur les compare aux haplotypes des branches connues et donne la branche la plus précise atteinte avec confiance, puis la suite probable — une estimation statistique que seul un test SNP peut confirmer.",
        "privacy": "La prédiction est calculée par le serveur SmartDNA. Avec votre accord, vos valeurs, la prédiction, votre adresse IP et la date sont enregistrées pour améliorer le prédicteur : conservées 12 mois, supprimées sur demande.",
        "soon": "Tout l’arbre Y est couvert, aussi profond que les haplotypes disponibles le permettent ; J2 a son propre modèle spécialisé. C’est une estimation statistique : seul un test SNP confirme une branche.",
        "more": "Les membres de SmartDNA peuvent aussi importer leurs résultats, comparer leurs marqueurs STR et suivre leur lignée.",
        "more_link": "Découvrir SmartDNA",
        "privacy_link": "Confidentialité",
        "loading": "Chargement du prédicteur… Le serveur SmartDNA peut mettre jusqu’à une minute à se réveiller.",
        "slow": "Le prédicteur se charge encore.",
        "open": "Ouvrir le prédicteur dans une nouvelle fenêtre",
    },
    "ar": {
        "short": "الصق قيم Y-STR الخاصة بك: أدق فرع يُبلَغ بثقة، وسلالته على شجرة Y-SNP، وكيف تؤكّده.",
        "title": "التنبؤ بالمجموعة الفردانية Y انطلاقًا من واسمات STR",
        "desc": "تنبّأ بمجموعتك الفردانية على الكروموسوم Y وبفرعك انطلاقًا من قيم Y-STR (ترتيب FTDNA): مجانًا، مع شجرة Y-SNP لسلالتك والتتمة المحتملة وصورة يمكن حفظها. شجرة Y كلها بالعمق الذي تسمح به الأنماط الفردانية المتاحة؛ وJ2 بنموذجه الخاص.",
        "kicker": "تنبؤ SmartDNA · من إعداد كمال القزاح",
        "h1": "أيّ فرع من شجرة Y؟ تنبّأ به انطلاقًا من واسمات STR",
        "lead": "الصق قيم Y-STR الخاصة باختبارك. يقارنها المتنبئ بالأنماط الفردانية للفروع المعروفة ويعطي أدق فرع يبلغه بثقة، ثم التتمة المحتملة — وهو تقدير إحصائي لا يؤكده إلا اختبار SNP.",
        "privacy": "يحسب خادم SmartDNA التنبؤ. وبموافقتك تُسجَّل قيمك والتنبؤ وعنوان IP الخاص بك والتاريخ لتحسين المتنبئ: تُحفظ 12 شهرًا وتُحذف عند الطلب.",
        "soon": "شجرة Y كلها مغطّاة بالعمق الذي تسمح به الأنماط الفردانية المتاحة؛ ولـ J2 نموذج متخصّص خاص به. إنه تقدير إحصائي: لا يؤكد الفرع إلا اختبار SNP.",
        "more": "يمكن لأعضاء SmartDNA أيضًا استيراد نتائجهم ومقارنة واسمات STR وتتبع سلالتهم.",
        "more_link": "اكتشف SmartDNA",
        "privacy_link": "الخصوصية",
        "loading": "جارٍ تحميل المتنبئ… قد يستغرق استيقاظ خادم SmartDNA دقيقة.",
        "slow": "ما زال المتنبئ قيد التحميل.",
        "open": "افتح المتنبئ في نافذة جديدة",
    },
    "cn": {
        "short": "粘贴您的 Y-STR 数值：以置信度得出的最精确分支、它在 Y-SNP 树上的谱系，以及如何确认。",
        "title": "根据 STR 标记预测 Y 单倍群",
        "desc": "根据您的 Y-STR 数值（FTDNA 顺序）预测 Y-DNA 单倍群和分支：免费，附带您父系的 Y-SNP 树、可能的后续分支以及可保存的图片。覆盖整棵 Y 树，深度以现有单倍型允许为限；J2 有专用模型。",
        "kicker": "SmartDNA 预测 · Kamel El Gazzah 制作",
        "h1": "属于 Y 树的哪个分支？用您的 STR 标记来预测",
        "lead": "粘贴您检测结果中的 Y-STR 数值。预测器将其与已知分支的单倍型比较，给出能够可靠到达的最精确分支，再给出可能的后续分支——这是统计估计，只有 SNP 检测才能确认。",
        "privacy": "预测由 SmartDNA 服务器计算。经您同意，您的数值、预测结果、IP 地址和日期会被记录以改进预测器：保存 12 个月，可应要求删除。",
        "soon": "整棵 Y 树均已覆盖，深度以现有单倍型允许为限；J2 有自己的专用模型。这是统计估计：只有 SNP 检测才能确认分支。",
        "more": "SmartDNA 会员还可以导入结果、比较 STR 标记并追溯自己的父系。",
        "more_link": "了解 SmartDNA",
        "privacy_link": "隐私政策",
        "loading": "正在加载预测器…… SmartDNA 服务器唤醒可能需要一分钟。",
        "slow": "预测器仍在加载。",
        "open": "在新窗口中打开预测器",
    },
    "tur": {
        "short": "Y-STR değerlerinizi yapıştırın: güvenle ulaşılan en kesin dal, Y-SNP ağacındaki soyu ve nasıl doğrulanacağı.",
        "title": "STR belirteçlerinizden Y haplogrup tahmini",
        "desc": "Y-STR değerlerinizden (FTDNA sırası) Y-DNA haplogrubunuzu ve dalınızı tahmin edin: ücretsiz, soy hattınızın Y-SNP ağacı, olası devamı ve kaydedilebilir bir görselle. Tüm Y ağacı, mevcut haplotiplerin izin verdiği derinlikte; J2 kendi modeliyle.",
        "kicker": "SmartDNA tahmini · Kamel El Gazzah tarafından",
        "h1": "Y ağacının hangi dalı? STR belirteçlerinizden tahmin edin",
        "lead": "Testinizin Y-STR değerlerini yapıştırın. Tahminci bunları bilinen dalların haplotipleriyle karşılaştırır ve güvenle ulaşabildiği en kesin dalı, ardından olası devamını verir — yalnızca bir SNP testinin doğrulayabileceği istatistiksel bir tahmin.",
        "privacy": "Tahmin SmartDNA sunucusu tarafından hesaplanır. İzninizle değerleriniz, tahmin, IP adresiniz ve tarih tahminciyi geliştirmek için kaydedilir: 12 ay saklanır, istek üzerine silinir.",
        "soon": "Tüm Y ağacı, mevcut haplotiplerin izin verdiği derinlikte kapsanır; J2’nin kendi uzman modeli vardır. İstatistiksel bir tahmindir: bir dalı yalnızca SNP testi doğrular.",
        "more": "SmartDNA üyeleri ayrıca sonuçlarını içe aktarabilir, STR belirteçlerini karşılaştırabilir ve soy hatlarını izleyebilir.",
        "more_link": "SmartDNA’yı keşfedin",
        "privacy_link": "Gizlilik",
        "loading": "Tahminci yükleniyor… SmartDNA sunucusunun uyanması bir dakika kadar sürebilir.",
        "slow": "Tahminci hâlâ yükleniyor.",
        "open": "Tahminciyi yeni pencerede aç",
    },
}

PRIVACY = {"en": "privacy.html", "fr": "privacy_fr.html", "ar": "privacy_ar.html", "cn": "privacy_cn.html", "tur": "privacy_tur.html"}
e = html.escape


FRAME_LANG = {"en": "en", "fr": "fr", "ar": "ar", "cn": "zh", "tur": "tr"}


def main_html(t, lang):
    # V0.9.35 compact page: a short title and one line, the predictor right below (its own header carries the name
    # « SmartDNA Y-Predictor » and the author), then one line for privacy and SmartDNA; share and comments at the bottom
    return f"""
        <!-- generated by tools/gen_predict.py — edit the script, not this block -->
        <link rel="stylesheet" href="predict.css?v=4">
        <section class="yp-head">
            <h1>{e(t["h1"])}</h1>
            <p>{e(t["short"])}</p>
        </section>
        <section id="ypredict" class="yp" data-lang="{FRAME_LANG[lang]}" data-loading="{e(t["loading"])}" data-slow="{e(t["slow"])}" data-open="{e(t["open"])}" data-title="{e(t["title"])}">
            <p class="yp-loading" id="yp-loading" role="status">{e(t["loading"])}</p>
        </section>
        <p class="yp-privacy">🔒 {e(t["privacy"])} <a href="{PRIVACY[lang]}#prediction">{e(t["privacy_link"])}</a> · <a href="smartdna_{lang}.html">{e(t["more_link"])} →</a></p>
        <script src="js/predict-frame.js?v=1" defer></script>
"""


def build(root: Path):
    for lang, t in LANGS.items():
        src = (root / f"stories_{lang}.html").read_text(encoding="utf-8")
        out = src.replace("stories_", "predict_")
        # the language redirect of the English page names its family: the predictor, not the stories it is copied from
        out = out.replace('var family = "stories";', 'var family = "predict";')
        out = re.sub(r"<title>.*?</title>", f"<title>{e(t['title'])} | Kamel El Gazzah</title>", out, count=1, flags=re.S)
        out = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        out = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1) + e(t["title"]) + " | Kamel El Gazzah", out, count=1)
        out = re.sub(r'(<meta name="twitter:description" content=")[^"]*', lambda m: m.group(1) + e(t["desc"]), out, count=1)
        # share, reactions and comments only once, at the bottom of the page (js/social.js), to keep the page compact
        out = re.sub(r"<body(?![^>]*data-social)([^>]*)>", r'<body\1 data-social="bottom">', out, count=1)
        out = re.sub(r'<main class="wide" id="content">.*?</main>', lambda m: f'<main class="wide predict-page" id="content">{main_html(t, lang)}    </main>', out, count=1, flags=re.S)
        assert "smartdna:content" not in out
        (root / f"predict_{lang}.html").write_text(out, encoding="utf-8", newline="")
        # the share tags copied from stories_<lang>.html are written again for this page (image img/share/predict_<lang>.jpg)
        og_tags.process(root / f"predict_{lang}.html")
        print("written", f"predict_{lang}.html")


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
