/* V0.8.38 — Search assistant of the public site: a button at the bottom of every page opens a small chat window.
   Honest by design: it is NOT an artificial intelligence. It searches the articles of the site by keywords (the same
   engine as the header search, js/search.js + MiniSearch), shows the FAQ published from SmartDNA, and when nothing
   answers, the visitor sends the question (or a topic suggestion, a correction, a missing place, a family story) with
   an e-mail address: Kamel El Gazzah answers by e-mail from SmartDNA → Administration → Messages du site.
   Also a « My family tree » card that explains the members' space (SmartDNA) and links to sign-in / sign-up.
   Data: the SmartDNA API (address from site-config.json): GET /api/social/faq, POST /api/social/inquiry,
   POST /api/social/search-miss (text and language only). The e-mail address is never stored in the browser. */
(function () {
    "use strict";
    if (window.SdAssistant) return;

    const L = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
    const LANG = ["en", "fr", "ar", "zh", "tr"].includes(L) ? L : "en";
    const SUF = { en: "", fr: "_fr", ar: "_ar", zh: "_cn", tr: "_tur" }[LANG];
    const PRIVACY = "privacy" + SUF + ".html#messages";
    const SMARTDNA = "smartdna_" + ({ en: "en", fr: "fr", ar: "ar", zh: "cn", tr: "tur" }[LANG]) + ".html";
    const T = {
        fr: {
            open: "Une question ? Cherchez dans les articles", title: "Assistant Msaken DNA", sub: "Recherche dans les articles · réponse de Kamel par e-mail",
            hello: "Bonjour 👋 Posez votre question ou tapez quelques mots-clés : je cherche dans les articles du site.",
            hello2: "Si la réponse n’y est pas, vous pourrez envoyer votre question à Kamel El Gazzah, qui vous répondra par e-mail.",
            honest: "Recherche par mots-clés, sans intelligence artificielle.",
            ph: "Votre question ou des mots-clés…", send: "Envoyer", close: "Fermer", searching: "Recherche dans les articles…",
            found1: "J’ai trouvé 1 page qui en parle :", foundN: "J’ai trouvé {n} pages qui en parlent :", faqFound: "Question fréquente, avec la réponse de Kamel :",
            none: "Je n’ai rien trouvé dans les articles pour « {q} ». Essayez d’autres mots, ou envoyez votre question à Kamel : il vous répondra par e-mail.",
            helpful: "Cela répond-il à votre question ?", yes: "Oui, merci", no: "Non, écrire à Kamel", glad: "Avec plaisir ! Bonne lecture.",
            error: "La recherche n’est pas disponible pour le moment.",
            chipTree: "🌳 Mon arbre généalogique", chipWrite: "✉️ Écrire à Kamel", chipFaq: "📘 Questions fréquentes", faqTitle: "Questions fréquentes :", faqNone: "Pas encore de question fréquente publiée.",
            formIntro: "Votre message part à Kamel El Gazzah, qui vous répond par e-mail (réponse privée).",
            kind: "C’est…", kinds: { question: "Une question", topic: "Une suggestion de sujet", correction: "Une correction", place: "Un lieu ou village manquant", family: "Une histoire de famille" },
            msg: { question: "Votre question…", topic: "Le sujet que vous aimeriez lire sur le site…", correction: "Ce qui est inexact, et sur quelle page…", place: "Le nom du lieu ou du village, et où il se trouve…", family: "Votre histoire de famille : noms, lieux, souvenirs…" },
            name: "Votre nom (facultatif)", email: "Votre adresse e-mail (pour la réponse)",
            consent: "J’accepte que mon adresse serve uniquement à me répondre ; elle est effacée au bout de 12 mois.", privacy: "Confidentialité",
            noDna: "N’envoyez pas de résultats ADN ni de données de santé.", submit: "Envoyer à Kamel", sending: "Envoi…", cancel: "Annuler",
            sent: "Merci ! Votre message est bien arrivé. Kamel vous répondra à {email} (pensez à regarder aussi les courriers indésirables).",
            eEmail: "Indiquez une adresse e-mail valide.", eMsg: "Écrivez votre message (5 caractères au moins).", eConsent: "Cochez la case pour que Kamel puisse vous répondre.",
            eLinks: "Trois liens au plus par message.", eBlocked: "Les messages depuis votre connexion ne sont pas acceptés.", eRate: "Trop de messages : réessayez plus tard.",
            eNet: "Le serveur ne répond pas : réessayez dans une minute.", closed: "L’envoi de messages est fermé pour le moment.", retry: "Réessayer",
            treeTitle: "🌳 Votre arbre généalogique",
            treeText: "Les arbres des familles de Msaken sont dans SmartDNA, l’espace des membres du projet. Avec un compte gratuit, vous pouvez parcourir l’arbre de votre famille, retrouver votre lignée et proposer des ajouts ou des corrections.",
            treeSteps: ["Créez votre compte en indiquant votre filiation (père, grand-père…).", "L’administrateur vérifie la demande et vous rattache à l’arbre de votre famille.", "Vous recevez un e-mail : connectez-vous et explorez."],
            treeNote: "Pour accéder à cette fonction, il faut être inscrit et connecté. Les personnes vivantes restent masquées.",
            signup: "Créer un compte", login: "Se connecter", discover: "Découvrir SmartDNA", noTree: "Votre famille n’a pas encore d’arbre ? Racontez-la à Kamel"
        },
        en: {
            open: "A question? Search the articles", title: "Msaken DNA assistant", sub: "Searches the articles · Kamel answers by e-mail",
            hello: "Hello 👋 Ask your question or type a few keywords: I search the articles of the site.",
            hello2: "If the answer is not there, you can send your question to Kamel El Gazzah, who will answer by e-mail.",
            honest: "Keyword search, no artificial intelligence.",
            ph: "Your question or keywords…", send: "Send", close: "Close", searching: "Searching the articles…",
            found1: "I found 1 page about it:", foundN: "I found {n} pages about it:", faqFound: "Frequently asked question, with Kamel’s answer:",
            none: "I found nothing in the articles for “{q}”. Try other words, or send your question to Kamel: he will answer by e-mail.",
            helpful: "Does this answer your question?", yes: "Yes, thanks", no: "No, write to Kamel", glad: "You’re welcome! Enjoy reading.",
            error: "Search is not available right now.",
            chipTree: "🌳 My family tree", chipWrite: "✉️ Write to Kamel", chipFaq: "📘 Frequent questions", faqTitle: "Frequent questions:", faqNone: "No frequent question published yet.",
            formIntro: "Your message goes to Kamel El Gazzah, who answers by e-mail (private answer).",
            kind: "It is…", kinds: { question: "A question", topic: "A topic suggestion", correction: "A correction", place: "A missing place or village", family: "A family story" },
            msg: { question: "Your question…", topic: "The topic you would like to read about on the site…", correction: "What is wrong, and on which page…", place: "The name of the place or village, and where it is…", family: "Your family story: names, places, memories…" },
            name: "Your name (optional)", email: "Your e-mail address (for the answer)",
            consent: "I agree that my address is used only to answer me; it is erased after 12 months.", privacy: "Privacy",
            noDna: "Do not send DNA results or health data.", submit: "Send to Kamel", sending: "Sending…", cancel: "Cancel",
            sent: "Thank you! Your message has arrived. Kamel will answer at {email} (please also check your spam folder).",
            eEmail: "Please enter a valid e-mail address.", eMsg: "Please write your message (5 characters at least).", eConsent: "Tick the box so that Kamel can answer you.",
            eLinks: "Three links at most per message.", eBlocked: "Messages from your connection are not accepted.", eRate: "Too many messages: please try again later.",
            eNet: "The server does not answer: please try again in a minute.", closed: "Sending messages is closed for now.", retry: "Try again",
            treeTitle: "🌳 Your family tree",
            treeText: "The family trees of Msaken are in SmartDNA, the members’ space of the project. With a free account you can browse your family’s tree, find your lineage and suggest additions or corrections.",
            treeSteps: ["Create your account with your lineage (father, grandfather…).", "The administrator checks the request and links you to your family’s tree.", "You receive an e-mail: sign in and explore."],
            treeNote: "This feature requires an account and signing in. Living people stay hidden.",
            signup: "Create an account", login: "Sign in", discover: "Discover SmartDNA", noTree: "Your family has no tree yet? Tell Kamel about it"
        },
        ar: {
            open: "لديك سؤال؟ ابحث في المقالات", title: "مساعد Msaken DNA", sub: "بحث في المقالات · يجيبك كمال بالبريد",
            hello: "مرحبًا 👋 اطرح سؤالك أو اكتب بعض الكلمات المفتاحية: أبحث في مقالات الموقع.",
            hello2: "إن لم تجد الجواب، يمكنك إرسال سؤالك إلى كمال القزاح، وسيجيبك بالبريد الإلكتروني.",
            honest: "بحث بالكلمات المفتاحية، دون ذكاء اصطناعي.",
            ph: "سؤالك أو كلمات مفتاحية…", send: "إرسال", close: "إغلاق", searching: "جارٍ البحث في المقالات…",
            found1: "وجدت صفحة واحدة تتناول ذلك:", foundN: "وجدت {n} صفحات تتناول ذلك:", faqFound: "سؤال شائع، مع جواب كمال:",
            none: "لم أجد شيئًا في المقالات عن «{q}». جرّب كلمات أخرى، أو أرسل سؤالك إلى كمال: سيجيبك بالبريد الإلكتروني.",
            helpful: "هل يجيب هذا عن سؤالك؟", yes: "نعم، شكرًا", no: "لا، أكتب إلى كمال", glad: "على الرحب والسعة! قراءة ممتعة.",
            error: "البحث غير متاح حاليًا.",
            chipTree: "🌳 شجرة عائلتي", chipWrite: "✉️ اكتب إلى كمال", chipFaq: "📘 أسئلة شائعة", faqTitle: "أسئلة شائعة:", faqNone: "لا توجد أسئلة شائعة منشورة بعد.",
            formIntro: "تصل رسالتك إلى كمال القزاح، ويجيبك بالبريد الإلكتروني (رد خاص).",
            kind: "الرسالة…", kinds: { question: "سؤال", topic: "اقتراح موضوع", correction: "تصحيح", place: "مكان أو قرية ناقصة", family: "قصة عائلة" },
            msg: { question: "سؤالك…", topic: "الموضوع الذي تودّ قراءته في الموقع…", correction: "ما هو غير دقيق، وفي أي صفحة…", place: "اسم المكان أو القرية، وموقعه…", family: "قصة عائلتك: أسماء، أماكن، ذكريات…" },
            name: "اسمك (اختياري)", email: "بريدك الإلكتروني (للرد)",
            consent: "أوافق على استعمال عنواني للرد عليّ فقط؛ ويُمحى بعد 12 شهرًا.", privacy: "الخصوصية",
            noDna: "لا ترسل نتائج الحمض النووي ولا بيانات صحية.", submit: "إرسال إلى كمال", sending: "جارٍ الإرسال…", cancel: "إلغاء",
            sent: "شكرًا! وصلت رسالتك. سيجيبك كمال على {email} (تفقّد أيضًا البريد غير المرغوب فيه).",
            eEmail: "أدخل عنوان بريد إلكتروني صحيحًا.", eMsg: "اكتب رسالتك (5 أحرف على الأقل).", eConsent: "ضع العلامة في الخانة ليتمكن كمال من الرد عليك.",
            eLinks: "ثلاثة روابط على الأكثر في الرسالة.", eBlocked: "لا تُقبل الرسائل من اتصالك.", eRate: "رسائل كثيرة: أعد المحاولة لاحقًا.",
            eNet: "الخادم لا يستجيب: أعد المحاولة بعد دقيقة.", closed: "إرسال الرسائل مغلق حاليًا.", retry: "إعادة المحاولة",
            treeTitle: "🌳 شجرة عائلتك",
            treeText: "أشجار عائلات مساكن موجودة في SmartDNA، فضاء أعضاء المشروع. بحساب مجاني يمكنك تصفح شجرة عائلتك والعثور على نسبك واقتراح إضافات أو تصحيحات.",
            treeSteps: ["أنشئ حسابك مع ذكر نسبك (الأب، الجد…).", "يتحقق المشرف من الطلب ويربطك بشجرة عائلتك.", "تصلك رسالة بالبريد: سجّل الدخول واستكشف."],
            treeNote: "للوصول إلى هذه الميزة يجب التسجيل وتسجيل الدخول. يبقى الأحياء مخفيين.",
            signup: "إنشاء حساب", login: "تسجيل الدخول", discover: "اكتشف SmartDNA", noTree: "ليس لعائلتك شجرة بعد؟ احكِ قصتها لكمال"
        },
        zh: {
            open: "有问题？在文章中搜索", title: "Msaken DNA 助手", sub: "在文章中搜索 · Kamel 通过电子邮件答复",
            hello: "您好 👋 请输入您的问题或几个关键词：我会在本站文章中搜索。",
            hello2: "如果找不到答案，您可以把问题发给 Kamel El Gazzah，他会通过电子邮件答复您。",
            honest: "按关键词搜索，不使用人工智能。",
            ph: "您的问题或关键词…", send: "发送", close: "关闭", searching: "正在搜索文章…",
            found1: "找到 1 个相关页面：", foundN: "找到 {n} 个相关页面：", faqFound: "常见问题及 Kamel 的答复：",
            none: "文章中没有找到与“{q}”相关的内容。请换个词试试，或把问题发给 Kamel：他会通过电子邮件答复。",
            helpful: "这回答了您的问题吗？", yes: "是的，谢谢", no: "没有，写信给 Kamel", glad: "不客气！祝阅读愉快。",
            error: "搜索暂时不可用。",
            chipTree: "🌳 我的家谱", chipWrite: "✉️ 写信给 Kamel", chipFaq: "📘 常见问题", faqTitle: "常见问题：", faqNone: "暂时还没有发布常见问题。",
            formIntro: "您的消息将发给 Kamel El Gazzah，他会通过电子邮件私下答复。",
            kind: "这是…", kinds: { question: "一个问题", topic: "主题建议", correction: "更正", place: "缺少的地点或村庄", family: "家族故事" },
            msg: { question: "您的问题…", topic: "您希望在本站读到的主题…", correction: "哪里不准确，在哪个页面…", place: "地点或村庄的名称及位置…", family: "您的家族故事：姓名、地点、回忆…" },
            name: "您的名字（可选）", email: "您的电子邮件地址（用于答复）",
            consent: "我同意该地址仅用于答复我；12 个月后删除。", privacy: "隐私",
            noDna: "请勿发送 DNA 检测结果或健康数据。", submit: "发给 Kamel", sending: "发送中…", cancel: "取消",
            sent: "谢谢！您的消息已收到。Kamel 会回复到 {email}（也请查看垃圾邮件）。",
            eEmail: "请输入有效的电子邮件地址。", eMsg: "请写下您的消息（至少 5 个字符）。", eConsent: "请勾选此框，以便 Kamel 答复您。",
            eLinks: "每条消息最多三个链接。", eBlocked: "不接受来自您网络连接的消息。", eRate: "消息过多：请稍后再试。",
            eNet: "服务器没有响应：请一分钟后再试。", closed: "暂时不接收消息。", retry: "重试",
            treeTitle: "🌳 您的家谱",
            treeText: "Msaken 各家族的家谱在 SmartDNA，即本项目的会员空间。注册免费账户后，您可以浏览家族的家谱、找到自己的世系，并提出补充或更正。",
            treeSteps: ["注册账户并填写您的世系（父亲、祖父…）。", "管理员核实申请，并将您关联到家族的家谱。", "您会收到一封电子邮件：登录即可浏览。"],
            treeNote: "使用此功能需要注册并登录。在世的人保持隐藏。",
            signup: "注册账户", login: "登录", discover: "了解 SmartDNA", noTree: "您的家族还没有家谱？把它的故事告诉 Kamel"
        },
        tr: {
            open: "Bir sorunuz mu var? Makalelerde arayın", title: "Msaken DNA asistanı", sub: "Makalelerde arar · Kamel e-postayla yanıtlar",
            hello: "Merhaba 👋 Sorunuzu ya da birkaç anahtar kelime yazın: sitedeki makalelerde arıyorum.",
            hello2: "Yanıt orada yoksa sorunuzu Kamel El Gazzah’a gönderebilirsiniz; size e-postayla yanıt verecek.",
            honest: "Anahtar kelimeyle arama, yapay zekâ yok.",
            ph: "Sorunuz ya da anahtar kelimeler…", send: "Gönder", close: "Kapat", searching: "Makalelerde aranıyor…",
            found1: "Bununla ilgili 1 sayfa buldum:", foundN: "Bununla ilgili {n} sayfa buldum:", faqFound: "Sık sorulan soru ve Kamel’in yanıtı:",
            none: "Makalelerde “{q}” için bir şey bulamadım. Başka kelimeler deneyin ya da sorunuzu Kamel’e gönderin: size e-postayla yanıt verecek.",
            helpful: "Bu sorunuzu yanıtladı mı?", yes: "Evet, teşekkürler", no: "Hayır, Kamel’e yaz", glad: "Rica ederim! İyi okumalar.",
            error: "Arama şu anda kullanılamıyor.",
            chipTree: "🌳 Soy ağacım", chipWrite: "✉️ Kamel’e yaz", chipFaq: "📘 Sık sorulanlar", faqTitle: "Sık sorulan sorular:", faqNone: "Henüz yayımlanmış sık sorulan soru yok.",
            formIntro: "Mesajınız Kamel El Gazzah’a gider; size e-postayla (özel olarak) yanıt verir.",
            kind: "Bu…", kinds: { question: "Bir soru", topic: "Bir konu önerisi", correction: "Bir düzeltme", place: "Eksik bir yer ya da köy", family: "Bir aile hikâyesi" },
            msg: { question: "Sorunuz…", topic: "Sitede okumak istediğiniz konu…", correction: "Yanlış olan nedir, hangi sayfada…", place: "Yerin ya da köyün adı ve nerede olduğu…", family: "Aile hikâyeniz: isimler, yerler, anılar…" },
            name: "Adınız (isteğe bağlı)", email: "E-posta adresiniz (yanıt için)",
            consent: "Adresimin yalnızca bana yanıt vermek için kullanılmasını kabul ediyorum; 12 ay sonra silinir.", privacy: "Gizlilik",
            noDna: "DNA sonuçları ya da sağlık verileri göndermeyin.", submit: "Kamel’e gönder", sending: "Gönderiliyor…", cancel: "İptal",
            sent: "Teşekkürler! Mesajınız ulaştı. Kamel {email} adresine yanıt verecek (istenmeyen e-postalara da bakın).",
            eEmail: "Lütfen geçerli bir e-posta adresi yazın.", eMsg: "Lütfen mesajınızı yazın (en az 5 karakter).", eConsent: "Kamel’in size yanıt verebilmesi için kutuyu işaretleyin.",
            eLinks: "Mesaj başına en fazla üç bağlantı.", eBlocked: "Bağlantınızdan gelen mesajlar kabul edilmiyor.", eRate: "Çok fazla mesaj: lütfen daha sonra tekrar deneyin.",
            eNet: "Sunucu yanıt vermiyor: bir dakika sonra tekrar deneyin.", closed: "Mesaj gönderimi şu anda kapalı.", retry: "Tekrar dene",
            treeTitle: "🌳 Soy ağacınız",
            treeText: "Msaken ailelerinin soy ağaçları, projenin üye alanı SmartDNA’dadır. Ücretsiz bir hesapla ailenizin ağacına göz atabilir, soyunuzu bulabilir ve ekleme ya da düzeltme önerebilirsiniz.",
            treeSteps: ["Soyunuzu (baba, dede…) belirterek hesabınızı oluşturun.", "Yönetici başvuruyu kontrol eder ve sizi ailenizin ağacına bağlar.", "Bir e-posta alırsınız: giriş yapın ve keşfedin."],
            treeNote: "Bu özellik için kayıt olmak ve giriş yapmak gerekir. Yaşayan kişiler gizli kalır.",
            signup: "Hesap oluştur", login: "Giriş yap", discover: "SmartDNA’yı keşfet", noTree: "Ailenizin henüz ağacı yok mu? Kamel’e anlatın"
        }
    }[LANG];
    const KIND_ICON = { question: "❓", topic: "💡", correction: "✏️", place: "📍", family: "🌳" };
    const IDEAS = ["J-L192", "Msaken", "Big Y", "YFull"];

    /* ---------------------------------------------------------------- API (address from site-config.json) */
    const cfg = window.siteConfig || fetch("site-config.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : {})).catch(() => ({}))
        .then(c => ({ ...c, api: String((c && c.api) || "https://ydna.onrender.com").replace(/\/+$/, "") }));
    const pageFile = (window.sitePageKey ? window.sitePageKey() : (location.pathname.split("/").pop() || "index.html"));
    let faqState = null;          // { settings, faq } once loaded, or "error"
    function loadFaq() {
        return cfg.then(c => fetch(c.api + "/api/social/faq?lang=" + LANG, { cache: "no-store" }))
            .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(d => (faqState = d), () => (faqState = "error"));
    }

    /* the search engine of the header (js/search.js), loaded on demand */
    let engine = null;
    function getEngine() {
        if (window.SiteSearch && window.SiteSearch.find) return Promise.resolve(window.SiteSearch);
        if (!engine) engine = new Promise((res, rej) => {
            const s = document.createElement("script");
            s.src = "js/search.js?v=2";
            s.onload = () => (window.SiteSearch && window.SiteSearch.find ? res(window.SiteSearch) : rej());
            s.onerror = () => { engine = null; rej(); };
            document.head.appendChild(s);
        });
        return engine;
    }

    /* ---------------------------------------------------------------- DOM helpers */
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    function btn(text, cls, onClick) { const b = el("button", cls || "sda-chip", text); b.type = "button"; if (onClick) b.addEventListener("click", onClick); return b; }

    let root, fab, panel, log, input, lastFocus, built = false, lastQuery = "";
    function build() {
        if (built) return;
        built = true;

        panel = el("section", "sda-panel");
        panel.hidden = true;
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", T.title);
        panel.innerHTML =
            '<header class="sda-head"><span class="sda-avatar" aria-hidden="true">🧬</span><div><strong></strong><small></small></div>' +
            '<button type="button" class="sda-x"><span aria-hidden="true">×</span></button></header>' +
            '<div class="sda-log" aria-live="polite"></div>' +
            '<form class="sda-bar"><textarea rows="1" maxlength="300" enterkeyhint="send"></textarea>' +
            '<button type="submit" class="sda-send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a1 1 0 00-1.39 1.17L4.2 12l-2.19 7.23a1 1 0 001.39 1.17z"/></svg></button></form>';
        panel.querySelector(".sda-head strong").textContent = T.title;
        panel.querySelector(".sda-head small").textContent = T.sub;
        const x = panel.querySelector(".sda-x");
        x.setAttribute("aria-label", T.close); x.title = T.close;
        x.addEventListener("click", close);
        log = panel.querySelector(".sda-log");
        input = panel.querySelector("textarea");
        input.placeholder = T.ph;
        input.setAttribute("aria-label", T.ph);
        panel.querySelector(".sda-send").setAttribute("aria-label", T.send);
        input.addEventListener("input", grow);
        input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });
        panel.querySelector(".sda-bar").addEventListener("submit", e => { e.preventDefault(); submit(); });
        root.appendChild(panel);
        welcome();
    }
    function grow() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; }
    function scrollEnd() { log.scrollTop = log.scrollHeight; }

    function bubble(who, content) {
        const b = el("div", "sda-msg sda-" + who);
        if (typeof content === "string") b.textContent = content; else if (content) b.appendChild(content);
        log.appendChild(b);
        scrollEnd();
        return b;
    }
    const bot = c => bubble("bot", c);
    function chips(list) { const row = el("div", "sda-chips"); list.forEach(c => row.appendChild(c)); log.appendChild(row); scrollEnd(); return row; }

    function welcome() {
        const w = el("div");
        w.appendChild(el("p", null, T.hello));
        w.appendChild(el("p", null, T.hello2));
        w.appendChild(el("p", "sda-honest", "ⓘ " + T.honest));
        bot(w);
        const ideas = IDEAS.map(q => btn("🔎 " + q, "sda-chip", () => ask(q)));
        chips(ideas.concat([btn(T.chipFaq, "sda-chip", showFaq), btn(T.chipTree, "sda-chip sda-chip-tree", treeCard), btn(T.chipWrite, "sda-chip", () => form("question", ""))]));
    }

    /* ---------------------------------------------------------------- search */
    function submit() {
        const q = input.value.trim();
        if (!q) return;
        input.value = ""; grow();
        ask(q);
    }
    async function ask(q) {
        lastQuery = q;
        bubble("me", q);
        const wait = bot(el("span", "sda-wait", T.searching));
        try {
            const [eng] = await Promise.all([getEngine(), faqState ? null : loadFaq()]);
            const faqHits = matchFaq(eng, q);
            const r = await eng.find(q, 4);
            wait.remove();
            if (faqHits.length) {
                const box = el("div");
                box.appendChild(el("p", null, T.faqFound));
                faqHits.forEach(f => box.appendChild(faqItem(f, true)));
                bot(box);
            }
            if (r.n) {
                const box = el("div", "sda-results");
                box.appendChild(el("p", null, r.n === 1 ? T.found1 : T.foundN.replace("{n}", r.n)));
                const list = el("div");
                list.innerHTML = r.html;
                box.appendChild(list);
                bot(box).classList.add("sda-wide");
            }
            if (r.n || faqHits.length) {
                bot(T.helpful);
                const row = chips([btn("👍 " + T.yes, "sda-chip", () => { row.remove(); bubble("me", T.yes); bot(T.glad); }),
                                   btn("✉️ " + T.no, "sda-chip", () => { row.remove(); form("question", q); })]);
            } else {
                eng.reportMiss(q);
                bot(T.none.replace("{q}", q));
                chips([btn("✉️ " + T.chipWrite.replace(/^✉️\s*/, ""), "sda-chip sda-chip-main", () => form("question", q))]);
            }
        } catch (e) {
            wait.remove();
            bot(T.error);
            chips([btn("✉️ " + T.chipWrite.replace(/^✉️\s*/, ""), "sda-chip", () => form("question", q))]);
        }
    }

    /* FAQ published from SmartDNA: matched with the words of the question (same normalisation as the search) */
    function matchFaq(eng, q) {
        if (!faqState || faqState === "error" || !faqState.faq.length) return [];
        const qs = new Set(eng.tokenize(q).filter(t => t.length > 2));
        if (!qs.size) return [];
        return faqState.faq.map(f => {
            const ts = new Set(eng.tokenize(f.q + " " + f.a));
            let n = 0; qs.forEach(t => { if (ts.has(t)) n++; });
            return { f, score: n / qs.size };
        }).filter(x => x.score >= 0.5).sort((a, b) => b.score - a.score).slice(0, 2).map(x => x.f);
    }
    function faqItem(f, open) {
        const d = el("details", "sda-faq");
        if (open) d.open = true;
        d.appendChild(el("summary", null, f.q));
        const a = el("p", null, f.a);
        d.appendChild(a);
        return d;
    }
    async function showFaq() {
        bubble("me", T.chipFaq.replace(/^📘\s*/, ""));
        if (!faqState) await loadFaq();
        if (faqState === "error") { bot(T.eNet); return; }
        if (!faqState.faq.length) { bot(T.faqNone); return; }
        const box = el("div");
        box.appendChild(el("p", null, T.faqTitle));
        faqState.faq.slice(0, 12).forEach(f => box.appendChild(faqItem(f, false)));
        bot(box).classList.add("sda-wide");
    }

    /* ---------------------------------------------------------------- « My family tree » card */
    function treeCard() {
        bubble("me", T.chipTree.replace(/^🌳\s*/, ""));
        const c = el("div", "sda-card");
        c.appendChild(el("h3", null, T.treeTitle));
        c.appendChild(el("p", null, T.treeText));
        const ol = el("ol");
        T.treeSteps.forEach(s => ol.appendChild(el("li", null, s)));
        c.appendChild(ol);
        c.appendChild(el("p", "sda-note", "🔒 " + T.treeNote));
        const acts = el("div", "sda-actions");
        const signup = el("a", "sda-btn sda-btn-main", T.signup), login = el("a", "sda-btn", T.login), more = el("a", "sda-link", T.discover + (LANG === "ar" ? " ←" : " →"));
        signup.href = "#"; login.href = "#"; more.href = SMARTDNA;
        cfg.then(conf => { const base = String(conf.app || conf.api).replace(/\/+$/, ""); signup.href = base + "/signup"; login.href = base + "/login"; });
        [signup, login].forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
        acts.appendChild(signup); acts.appendChild(login);
        c.appendChild(acts);
        c.appendChild(more);
        bot(c).classList.add("sda-wide");
        chips([btn("🌳 " + T.noTree, "sda-chip", () => form("family", ""))]);
    }

    /* ---------------------------------------------------------------- message form → SmartDNA « Messages du site » */
    async function form(kind, text) {
        const searched = text || "";      // the search this message follows (the form opened from it)
        if (!faqState) await loadFaq();
        const st = faqState && faqState !== "error" ? faqState.settings : null;
        if (st && (!st.enabled || !st.kinds.length)) { bot(T.closed); return; }
        const kinds = st ? st.kinds : Object.keys(T.kinds);
        if (!kinds.includes(kind)) kind = kinds[0];
        const f = el("form", "sda-form");
        f.noValidate = true;
        f.appendChild(el("p", null, T.formIntro));
        const kr = el("div", "sda-kinds");
        kr.setAttribute("role", "radiogroup");
        kr.setAttribute("aria-label", T.kind);
        const msg = el("textarea");
        msg.rows = 4; msg.maxLength = 3000; msg.value = text || ""; msg.setAttribute("aria-label", T.kinds[kind]);
        const setKind = k => {
            kind = k;
            kr.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.k === k)));
            msg.placeholder = T.msg[k]; msg.setAttribute("aria-label", T.kinds[k]);
        };
        kinds.forEach(k => { const b = btn(KIND_ICON[k] + " " + T.kinds[k], "sda-kind"); b.dataset.k = k; b.setAttribute("role", "radio"); b.addEventListener("click", () => setKind(k)); kr.appendChild(b); });
        f.appendChild(kr);
        f.appendChild(msg);
        const name = el("input"); name.type = "text"; name.maxLength = 60; name.autocomplete = "name"; name.placeholder = T.name; name.setAttribute("aria-label", T.name);
        const email = el("input"); email.type = "email"; email.maxLength = 254; email.autocomplete = "email"; email.required = true; email.placeholder = T.email; email.setAttribute("aria-label", T.email); email.dir = "ltr";
        const trap = el("input"); trap.type = "text"; trap.name = "website"; trap.tabIndex = -1; trap.autocomplete = "off"; trap.className = "sda-trap"; trap.setAttribute("aria-hidden", "true");
        try { name.value = localStorage.getItem("sdName") || ""; } catch (e) { /* private mode */ }
        f.appendChild(name); f.appendChild(email); f.appendChild(trap);
        const lab = el("label", "sda-consent");
        const box = el("input"); box.type = "checkbox";
        lab.appendChild(box);
        lab.appendChild(document.createTextNode(" " + T.consent + " "));
        const pl = el("a", null, T.privacy); pl.href = PRIVACY; pl.target = "_blank";
        lab.appendChild(pl);
        f.appendChild(lab);
        f.appendChild(el("p", "sda-note", "⚠️ " + T.noDna));
        const err = el("p", "sda-err"); err.setAttribute("role", "alert");
        f.appendChild(err);
        const acts = el("div", "sda-actions");
        const send = el("button", "sda-btn sda-btn-main", T.submit); send.type = "submit";
        acts.appendChild(send);
        acts.appendChild(btn(T.cancel, "sda-btn", () => { holder.remove(); input.focus(); }));
        f.appendChild(acts);
        setKind(kind);
        const holder = bot(f);
        holder.classList.add("sda-wide");
        (text ? email : msg).focus();

        f.addEventListener("submit", async e => {
            e.preventDefault();
            err.textContent = "";
            const body = msg.value.trim(), addr = email.value.trim();
            if (body.length < 5) { err.textContent = T.eMsg; msg.focus(); return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(addr)) { err.textContent = T.eEmail; email.focus(); return; }
            if (!box.checked) { err.textContent = T.eConsent; box.focus(); return; }
            send.disabled = true; send.textContent = T.sending;
            try {
                const c = await cfg;
                const r = await fetch(c.api + "/api/social/inquiry", { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({ kind, lang: LANG, page: pageFile, query: searched || "", name: name.value.trim(), email: addr, body, consent: true, website: trap.value,
                        visitor: (() => { try { return localStorage.getItem("sdVisitor") || ""; } catch (x) { return ""; } })() }) });
                if (r.status === 201) {
                    try { if (name.value.trim()) localStorage.setItem("sdName", name.value.trim()); } catch (x) { /* private mode */ }
                    holder.remove();
                    bubble("me", KIND_ICON[kind] + " " + body);
                    bot("✅ " + T.sent.replace("{email}", addr));
                    return;
                }
                const d = await r.json().catch(() => ({}));
                err.textContent = r.status === 429 ? T.eRate : ({ email: T.eEmail, message: T.eMsg, consent: T.eConsent, links: T.eLinks, blocked: T.eBlocked, closed: T.closed }[d.error] || T.eNet);
            } catch (x) {
                err.textContent = T.eNet;
            }
            send.disabled = false; send.textContent = T.submit;
        });
    }

    /* ---------------------------------------------------------------- open / close */
    function open(opts) {
        build();
        lastFocus = document.activeElement;
        panel.hidden = false;
        root.classList.add("sda-on");
        fab.setAttribute("aria-expanded", "true");
        document.body.classList.add("sda-open");
        if (!faqState) loadFaq();
        getEngine().then(e => e.preload && e.preload()).catch(() => {});
        if (opts && opts.kind) form(opts.kind, opts.text || "");
        else if (opts && opts.q) ask(opts.q);
        else setTimeout(() => input.focus(), 30);
    }
    function close() {
        if (!panel || panel.hidden) return;
        panel.hidden = true;
        root.classList.remove("sda-on");
        fab.setAttribute("aria-expanded", "false");
        document.body.classList.remove("sda-open");
        (lastFocus && lastFocus.focus && document.contains(lastFocus) && lastFocus !== document.body ? lastFocus : fab).focus();
    }

    function init() {
        if (document.querySelector(".sda-root")) return;
        root = el("div", "sda-root");
        fab = el("button", "sda-fab");
        fab.type = "button";
        fab.setAttribute("aria-label", T.open);
        fab.setAttribute("aria-expanded", "false");
        fab.title = T.open;
        fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.48 3 2 6.94 2 11.8c0 2.62 1.3 4.97 3.37 6.58L4.6 21.4a.5.5 0 00.72.56l3.6-1.92c.98.25 2.01.38 3.08.38 5.52 0 10-3.94 10-8.8S17.52 3 12 3zm-4.5 10.3a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm4.5 0a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm4.5 0a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6z"/></svg>';
        const tip = el("span", "sda-tip", T.open);
        tip.setAttribute("aria-hidden", "true");
        fab.addEventListener("click", () => (panel && !panel.hidden ? close() : open()));
        root.appendChild(tip);
        root.appendChild(fab);
        document.body.appendChild(root);
        document.body.classList.add("has-sda");
        // the label shows once, a few seconds after the first visit of the session
        let seen = false;
        try { seen = sessionStorage.getItem("sdaTip") === "1"; sessionStorage.setItem("sdaTip", "1"); } catch (e) { /* private mode */ }
        if (!seen) { setTimeout(() => root.classList.add("sda-tip-on"), 2500); setTimeout(() => root.classList.remove("sda-tip-on"), 9000); }
        // the CSS is loaded early (small file) so that the button has its style at once
        const css = document.createElement("link");
        css.rel = "stylesheet"; css.href = "assistant.css?v=1";
        document.head.appendChild(css);
    }

    // Esc closes the window wherever the focus is (not while the header search is open over it)
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape" || !panel || panel.hidden) return;
        const ss = document.querySelector(".ss-overlay");
        if (ss && !ss.hidden) return;
        e.preventDefault(); close();
    });

    window.SdAssistant = { open, close };
    // links that open a message form of the assistant: <a href="smartdna_fr.html" data-sda="family"> (the link works without it)
    document.addEventListener("click", e => {
        const a = e.target.closest && e.target.closest("[data-sda]");
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        open({ kind: a.dataset.sda });
    });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
