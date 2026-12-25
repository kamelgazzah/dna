/* V0.8.19 — Share, reactions and comments at the bottom of every page, plus a share button on each article / link card.
   Loaded by js/scripts.js. Data: the SmartDNA API (address from site-config.json); settings, hiding and blocking are
   done in SmartDNA → Administration → Site public → Commentaires et réactions. Comments appear at once (no prior
   moderation). Nothing here sends data to Facebook, X… until the visitor clicks one of their buttons (plain links,
   no third-party script). Visitor = random id kept in this browser (reactions, reports); the name is remembered too. */
(function () {
    "use strict";
    const main = document.getElementById("content") || document.querySelector("main");
    if (!main || window.__socialLoaded) return;
    window.__socialLoaded = true;

    const L = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
    const LANG = ["en", "fr", "ar", "zh", "tr", "ru"].includes(L) ? L : "en";
    const T = {
        en: { published: "Published on", updated: "updated on", more: "Show more comments", question: "A question?", ask: "Got a question? We're here to answer.", kComment: "Comment", kQuestion: "Question", qMessage: "Your question…", qNotice: "Questions are public: the answer will appear right here, under your question.", qBadge: "Question", qPending: "Awaiting an answer", qAnswered: "Answered", answerBy: "Answer from", loading: "Loading comments…", unavailable: "Comments are temporarily unavailable.", retry: "Try again", qSent: "Thank you! Your question is published; you will find the answer here.", comment: "Comment", share: "Share", copy: "Copy the link", copied: "Link copied", email: "E-mail", react: "Your reaction", comments: "Comments", none: "No comments yet: be the first!", name: "Your name", message: "Your comment", send: "Publish", sending: "Sending…", reply: "Reply", cancel: "Cancel", report: "Report", reported: "Reported, thank you", reportQ: "Report this comment to the administrator?", notice: "Comments are public and appear at once. Do not post DNA results or personal data of other people.", eName: "Please enter your name (2 characters at least).", eMsg: "Please write a comment.", eLinks: "Two links at most per comment.", eBlocked: "Comments from your connection are not accepted.", eRate: "Too many messages: please try again later.", eNet: "The server does not answer: please try again in a minute.", replyTo: "Reply to", fbGroup: "Share in the Facebook group", fbGroupOk: "Link copied: paste it into a post of the group", shareCard: "Share this link", lang: { en: "English", fr: "French", ar: "Arabic", zh: "Chinese", tr: "Turkish" } },
        fr: { published: "Publié le", updated: "mis à jour le", more: "Afficher plus de commentaires", question: "Une question ?", ask: "Vous avez une question ? On est là pour vous répondre.", kComment: "Commentaire", kQuestion: "Question", qMessage: "Votre question…", qNotice: "Les questions sont publiques : la réponse s’affichera ici, sous votre question.", qBadge: "Question", qPending: "En attente de réponse", qAnswered: "Répondu", answerBy: "Réponse de", loading: "Chargement des commentaires…", unavailable: "Les commentaires sont momentanément indisponibles.", retry: "Réessayer", qSent: "Merci ! Votre question est publiée ; la réponse s’affichera ici.", comment: "Commenter", share: "Partager", copy: "Copier le lien", copied: "Lien copié", email: "E-mail", react: "Votre réaction", comments: "Commentaires", none: "Aucun commentaire pour l’instant : soyez le premier !", name: "Votre nom", message: "Votre commentaire", send: "Publier", sending: "Envoi…", reply: "Répondre", cancel: "Annuler", report: "Signaler", reported: "Signalé, merci", reportQ: "Signaler ce commentaire à l’administrateur ?", notice: "Les commentaires sont publics et s’affichent tout de suite. Ne publiez pas de résultats ADN ni de données personnelles d’autres personnes.", eName: "Indiquez votre nom (2 caractères au moins).", eMsg: "Écrivez un commentaire.", eLinks: "Deux liens au plus par commentaire.", eBlocked: "Les commentaires depuis votre connexion ne sont pas acceptés.", eRate: "Trop de messages : réessayez plus tard.", eNet: "Le serveur ne répond pas : réessayez dans une minute.", replyTo: "Réponse à", fbGroup: "Partager dans le groupe Facebook", fbGroupOk: "Lien copié : collez-le dans une publication du groupe", shareCard: "Partager ce lien", lang: { en: "anglais", fr: "français", ar: "arabe", zh: "chinois", tr: "turc" } },
        ar: { published: "نُشر في", updated: "حُدّث في", more: "عرض المزيد من التعليقات", question: "لديك سؤال؟", ask: "لديك سؤال؟ نحن هنا للإجابة عنه.", kComment: "تعليق", kQuestion: "سؤال", qMessage: "سؤالك…", qNotice: "الأسئلة علنية: سيظهر الرد هنا، تحت سؤالك.", qBadge: "سؤال", qPending: "في انتظار الرد", qAnswered: "تم الرد", answerBy: "رد من", loading: "جارٍ تحميل التعليقات…", unavailable: "التعليقات غير متاحة مؤقتًا.", retry: "إعادة المحاولة", qSent: "شكرًا! تم نشر سؤالك، وسيظهر الرد هنا.", comment: "علّق", share: "مشاركة", copy: "نسخ الرابط", copied: "تم نسخ الرابط", email: "البريد الإلكتروني", react: "تفاعلك", comments: "التعليقات", none: "لا توجد تعليقات بعد: كن أول من يعلّق!", name: "اسمك", message: "تعليقك", send: "نشر", sending: "جارٍ الإرسال…", reply: "رد", cancel: "إلغاء", report: "إبلاغ", reported: "تم الإبلاغ، شكرًا", reportQ: "إبلاغ المشرف عن هذا التعليق؟", notice: "التعليقات عامة وتظهر فورًا. لا تنشر نتائج الحمض النووي ولا بيانات شخصية لأشخاص آخرين.", eName: "أدخل اسمك (حرفان على الأقل).", eMsg: "اكتب تعليقًا.", eLinks: "رابطان على الأكثر في كل تعليق.", eBlocked: "لا تُقبل التعليقات من اتصالك.", eRate: "رسائل كثيرة: أعد المحاولة لاحقًا.", eNet: "الخادم لا يستجيب: أعد المحاولة بعد دقيقة.", replyTo: "ردًا على", fbGroup: "المشاركة في مجموعة فيسبوك", fbGroupOk: "تم نسخ الرابط: الصقه في منشور داخل المجموعة", shareCard: "مشاركة هذا الرابط", lang: { en: "الإنجليزية", fr: "الفرنسية", ar: "العربية", zh: "الصينية", tr: "التركية" } },
        zh: { published: "发布于", updated: "更新于", more: "显示更多评论", question: "有问题？", ask: "有问题吗？我们在这里为您解答。", kComment: "评论", kQuestion: "提问", qMessage: "您的问题…", qNotice: "问题是公开的：答复将显示在这里，您的问题下方。", qBadge: "问题", qPending: "等待答复", qAnswered: "已答复", answerBy: "答复者", loading: "正在加载评论…", unavailable: "评论暂时无法使用。", retry: "重试", qSent: "谢谢！您的问题已发布，答复将显示在这里。", comment: "评论", share: "分享", copy: "复制链接", copied: "链接已复制", email: "电子邮件", react: "您的反应", comments: "评论", none: "还没有评论：来做第一个吧！", name: "您的名字", message: "您的评论", send: "发布", sending: "发送中…", reply: "回复", cancel: "取消", report: "举报", reported: "已举报，谢谢", reportQ: "向管理员举报这条评论？", notice: "评论是公开的，并会立即显示。请勿发布 DNA 检测结果或他人的个人信息。", eName: "请输入您的名字（至少 2 个字符）。", eMsg: "请写下评论。", eLinks: "每条评论最多两个链接。", eBlocked: "不接受来自您网络连接的评论。", eRate: "消息过多：请稍后再试。", eNet: "服务器没有响应：请一分钟后再试。", replyTo: "回复", fbGroup: "分享到 Facebook 群组", fbGroupOk: "链接已复制：请粘贴到群组的帖子中", shareCard: "分享此链接", lang: { en: "英语", fr: "法语", ar: "阿拉伯语", zh: "中文", tr: "土耳其语" } },
        tr: { published: "Yayımlanma:", updated: "güncelleme:", more: "Daha fazla yorum göster", question: "Soru sor", ask: "Bir sorunuz mu var? Yanıtlamak için buradayız.", kComment: "Yorum", kQuestion: "Soru", qMessage: "Sorunuz…", qNotice: "Sorular herkese açıktır: yanıt burada, sorunuzun altında görünecek.", qBadge: "Soru", qPending: "Yanıt bekleniyor", qAnswered: "Yanıtlandı", answerBy: "Yanıtlayan", loading: "Yorumlar yükleniyor…", unavailable: "Yorumlar geçici olarak kullanılamıyor.", retry: "Tekrar dene", qSent: "Teşekkürler! Sorunuz yayımlandı; yanıt burada görünecek.", comment: "Yorum", share: "Paylaş", copy: "Bağlantıyı kopyala", copied: "Bağlantı kopyalandı", email: "E-posta", react: "Tepkiniz", comments: "Yorumlar", none: "Henüz yorum yok: ilk yorumu siz yazın!", name: "Adınız", message: "Yorumunuz", send: "Yayımla", sending: "Gönderiliyor…", reply: "Yanıtla", cancel: "İptal", report: "Bildir", reported: "Bildirildi, teşekkürler", reportQ: "Bu yorum yöneticiye bildirilsin mi?", notice: "Yorumlar herkese açıktır ve hemen görünür. DNA sonuçlarını ya da başkalarının kişisel verilerini paylaşmayın.", eName: "Lütfen adınızı yazın (en az 2 karakter).", eMsg: "Lütfen bir yorum yazın.", eLinks: "Yorum başına en fazla iki bağlantı.", eBlocked: "Bağlantınızdan gelen yorumlar kabul edilmiyor.", eRate: "Çok fazla mesaj: lütfen daha sonra tekrar deneyin.", eNet: "Sunucu yanıt vermiyor: bir dakika sonra tekrar deneyin.", replyTo: "Yanıt:", fbGroup: "Facebook grubunda paylaş", fbGroupOk: "Bağlantı kopyalandı: grupta bir gönderiye yapıştırın", shareCard: "Bu bağlantıyı paylaş", lang: { en: "İngilizce", fr: "Fransızca", ar: "Arapça", zh: "Çince", tr: "Türkçe" } },
        ru: { published: "Опубликовано", updated: "обновлено", more: "Показать ещё комментарии", question: "Есть вопрос?", ask: "Есть вопрос? Мы ответим.", kComment: "Комментарий", kQuestion: "Вопрос", qMessage: "Ваш вопрос…", qNotice: "Вопросы публичны: ответ появится здесь, под вашим вопросом.", qBadge: "Вопрос", qPending: "Ожидает ответа", qAnswered: "Есть ответ", answerBy: "Ответ от", loading: "Загрузка комментариев…", unavailable: "Комментарии временно недоступны.", retry: "Повторить", qSent: "Спасибо! Ваш вопрос опубликован; ответ вы найдёте здесь.", comment: "Комментировать", share: "Поделиться", copy: "Скопировать ссылку", copied: "Ссылка скопирована", email: "Эл. почта", react: "Ваша реакция", comments: "Комментарии", none: "Комментариев пока нет: будьте первым!", name: "Ваше имя", message: "Ваш комментарий", send: "Опубликовать", sending: "Отправка…", reply: "Ответить", cancel: "Отмена", report: "Пожаловаться", reported: "Жалоба отправлена, спасибо", reportQ: "Сообщить администратору об этом комментарии?", notice: "Комментарии публичны и появляются сразу. Не публикуйте результаты ДНК-тестов и личные данные других людей.", eName: "Введите ваше имя (не менее 2 символов).", eMsg: "Напишите комментарий.", eLinks: "Не более двух ссылок в комментарии.", eBlocked: "Комментарии с вашего подключения не принимаются.", eRate: "Слишком много сообщений: попробуйте позже.", eNet: "Сервер не отвечает: попробуйте через минуту.", replyTo: "Ответ для", fbGroup: "Поделиться в группе Facebook", fbGroupOk: "Ссылка скопирована: вставьте её в публикацию группы", shareCard: "Поделиться этой ссылкой", lang: { en: "английский", fr: "французский", ar: "арабский", zh: "китайский", tr: "турецкий", ru: "русский" } },
    }[LANG];
    const EMOJI_NAMES = {
        en: { "👍": "Like", "❤️": "Love", "😮": "Wow", "😂": "Haha", "👏": "Bravo", "🧬": "Insightful" },
        fr: { "👍": "J’aime", "❤️": "J’adore", "😮": "Wouah", "😂": "Haha", "👏": "Bravo", "🧬": "Instructif" },
        ar: { "👍": "أعجبني", "❤️": "أحببته", "😮": "واو", "😂": "هاها", "👏": "برافو", "🧬": "مفيد" },
        zh: { "👍": "赞", "❤️": "喜爱", "😮": "哇", "😂": "哈哈", "👏": "鼓掌", "🧬": "有启发" },
        tr: { "👍": "Beğen", "❤️": "Bayıldım", "😮": "Vay", "😂": "Haha", "👏": "Bravo", "🧬": "Öğretici" },
        ru: { "👍": "Нравится", "❤️": "Люблю", "😮": "Ух ты", "😂": "Ха-ха", "👏": "Браво", "🧬": "Познавательно" }
    }[LANG];
    const ename = e => EMOJI_NAMES[e] || e;

    const page = (window.sitePageKey ? window.sitePageKey() : (location.pathname.split("/").pop() || "index.html"));
    const store = {
        get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
    };
    let visitor = store.get("sdVisitor");
    if (!visitor || !/^[\w-]{8,64}$/.test(visitor)) {
        visitor = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).replace(/[^\w-]/g, "");
        store.set("sdVisitor", visitor);
    }
    const reportedSet = new Set(JSON.parse(store.get("sdReported") || "[]"));

    const cfg = window.siteConfig || fetch("site-config.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : {})).catch(() => ({}))
        .then(c => ({ ...c, api: String((c && c.api) || "https://ydna.onrender.com").replace(/\/+$/, "") }));
    const call = (path, body) => cfg.then(c => fetch(c.api + "/api/social" + path, body
        ? { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }
        : { cache: "no-store" }));

    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

    /* ---------- Share ---------- */
    const ICONS = {
        facebook: '<svg viewBox="0 0 24 24"><path d="M22.68 0H1.32C.6 0 0 .6 0 1.33v21.34C0 23.4.6 24 1.32 24h11.5v-9.3H9.69v-3.62h3.13V8.41c0-3.1 1.9-4.79 4.66-4.79 1.32 0 2.46.1 2.79.14v3.24h-1.92c-1.5 0-1.79.72-1.79 1.77v2.31h3.59l-.47 3.62h-3.12V24h6.12c.73 0 1.32-.6 1.32-1.33V1.33C24 .6 23.4 0 22.68 0z"/></svg>',
        x: '<svg viewBox="0 0 24 24"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/></svg>',
        whatsapp: '<svg viewBox="0 0 24 24"><path d="M12.04 2a9.9 9.9 0 00-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1012.04 2zm5.8 14.03c-.25.7-1.44 1.33-2 1.38-.51.05-1 .24-3.37-.7-2.85-1.13-4.66-4.05-4.8-4.24-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07.99-2.35.25-.28.56-.35.74-.35l.53.01c.17 0 .4-.06.63.48.24.56.8 1.95.87 2.09.07.14.12.3.02.49-.09.19-.14.3-.28.47-.14.16-.3.36-.42.49-.14.14-.29.29-.12.57.16.28.73 1.2 1.57 1.95 1.08.96 1.99 1.26 2.27 1.4.28.14.45.12.61-.07.17-.19.7-.82.89-1.1.19-.28.37-.23.63-.14.26.09 1.65.78 1.93.92.28.14.47.21.54.33.07.12.07.68-.18 1.37z"/></svg>',
        linkedin: '<svg viewBox="0 0 24 24"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
        telegram: '<svg viewBox="0 0 24 24"><path d="M21.94 4.3l-3.16 14.9c-.24 1.05-.86 1.31-1.74.82l-4.8-3.54-2.32 2.23c-.26.26-.47.47-.96.47l.34-4.9 8.92-8.06c.39-.35-.08-.54-.6-.19L6.6 13l-4.75-1.48c-1.03-.32-1.05-1.03.22-1.53L20.6 2.86c.86-.32 1.61.2 1.34 1.44z"/></svg>',
        email: '<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>',
        copy: '<svg viewBox="0 0 24 24"><path d="M16 1H4a2 2 0 00-2 2v14h2V3h12V1zm3 4H8a2 2 0 00-2 2v14a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2zm0 16H8V7h11v14z"/></svg>',
        comment: '<svg viewBox="0 0 24 24"><path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2zm-3 11H7v-2h10v2zm0-4H7V7h10v2z"/></svg>',
        group: '<svg class="sd-gr" viewBox="0 0 24 24"><path d="M16 11a3 3 0 100-6 3 3 0 000 6zm-8 0a3 3 0 100-6 3 3 0 000 6zm0 2c-2.7 0-8 1.3-8 4v3h16v-3c0-2.7-5.3-4-8-4zm8 0c-.3 0-.7 0-1.1.1A4.5 4.5 0 0117 17v3h7v-3c0-2.7-5.3-4-8-4z"/></svg>',
        share: '<svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 1015 5c0 .24.04.47.09.7L8.04 9.81a3 3 0 100 4.38l7.12 4.16c-.05.21-.08.43-.08.65a2.92 2.92 0 102.92-2.92z"/></svg>'
    };
    function targets(url, text) {
        const u = encodeURIComponent(url), t = encodeURIComponent(text);
        return [
            ["facebook", "Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u],
            ["x", "X", "https://x.com/intent/post?url=" + u + "&text=" + t],
            ["whatsapp", "WhatsApp", "https://wa.me/?text=" + t + "%20" + u],
            ["linkedin", "LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + u],
            ["telegram", "Telegram", "https://t.me/share/url?url=" + u + "&text=" + t],
            ["email", T.email, "mailto:?subject=" + t + "&body=" + t + "%0A" + u]
        ];
    }
    function toast(msg) {
        const n = el("div", "sd-toast", msg);
        n.setAttribute("role", "status");
        document.body.appendChild(n);
        setTimeout(() => n.classList.add("on"), 10);
        setTimeout(() => { n.classList.remove("on"); setTimeout(() => n.remove(), 300); }, 2200);
    }
    function copy(url) {
        const done = () => toast(T.copied);
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => prompt(T.copy, url));
        else prompt(T.copy, url);
    }
    // V0.8.45 (SmartDNA) — « Share in the Facebook group »: Facebook cannot open its share window on a group, so the
    // button copies the link and opens the group (address set in SmartDNA → Site public → Commentaires et réactions);
    // hidden while no address is set
    let fbGroup = "";
    function groupButton(url) {
        const b = el("button", "sd-sh sd-sh-fbgroup");
        b.type = "button"; b.title = T.fbGroup; b.setAttribute("aria-label", T.fbGroup); b.dataset.url = url;
        b.innerHTML = ICONS.facebook + ICONS.group;
        b.hidden = !fbGroup;
        b.addEventListener("click", () => {
            const w = window.open(fbGroup, "_blank", "noopener");
            const done = () => toast(T.fbGroupOk);
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => prompt(T.fbGroupOk, url));
            else prompt(T.fbGroupOk, url);
            return w;
        });
        return b;
    }
    function setGroup(u) {
        fbGroup = /^https:\/\/(www\.|m\.|web\.)?facebook\.com\/groups\//i.test(u || "") ? u : "";
        document.querySelectorAll(".sd-sh-fbgroup").forEach(b => { b.hidden = !fbGroup; });
    }
    function shareButtons(url, text, withNative) {
        const box = el("div", "sd-share-btns");
        if (withNative && navigator.share) {
            const b = el("button", "sd-sh sd-sh-native");
            b.type = "button"; b.innerHTML = ICONS.share; b.appendChild(el("span", null, T.share));
            b.addEventListener("click", () => navigator.share({ title: text, url }).catch(() => { }));
            box.appendChild(b);
        }
        for (const [k, label, href] of targets(url, text)) {
            const a = el("a", "sd-sh sd-sh-" + k);
            a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.title = label; a.setAttribute("aria-label", label);
            a.innerHTML = ICONS[k];
            box.appendChild(a);
            if (k === "facebook") a.after(groupButton(url));
        }
        const c = el("button", "sd-sh sd-sh-copy");
        c.type = "button"; c.title = T.copy; c.setAttribute("aria-label", T.copy); c.innerHTML = ICONS.copy;
        c.addEventListener("click", () => copy(url));
        box.appendChild(c);
        return box;
    }

    // one floating menu for the cards
    let pop = null;
    function closePop() { if (pop) { pop.remove(); pop = null; } }
    document.addEventListener("click", e => { if (pop && !pop.contains(e.target) && !e.target.closest(".sd-card-share, .sd-top-one")) closePop(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closePop(); });
    function cardShare(btn, url, text) {
        if (navigator.share && matchMedia("(pointer: coarse)").matches) { navigator.share({ title: text, url }).catch(() => { }); return; }
        if (pop && pop.__for === btn) { closePop(); return; }
        closePop();
        pop = el("div", "sd-pop");
        pop.__for = btn;
        pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", T.shareCard);
        pop.appendChild(shareButtons(url, text, false));
        document.body.appendChild(pop);
        const r = btn.getBoundingClientRect(), w = pop.offsetWidth;
        pop.style.top = (window.scrollY + r.bottom + 6) + "px";
        pop.style.left = Math.max(8, Math.min(window.scrollX + r.right - w, window.scrollX + document.documentElement.clientWidth - w - 8)) + "px";
        const first = pop.querySelector("a,button"); if (first) first.focus();
    }
    function decorateCards() {
        const cards = [...document.querySelectorAll(".link-grid li > a[href^='http'], a.article-card[href]")];
        for (const a of cards) {
            if (a.dataset.sdShare) continue;
            a.dataset.sdShare = "1";
            const url = a.href, text = (a.querySelector("strong, h3, h4") || a).textContent.trim().replace(/\s+/g, " ").slice(0, 140);
            const b = el("button", "sd-card-share");
            b.type = "button"; b.title = T.shareCard; b.setAttribute("aria-label", T.shareCard + " : " + text); b.innerHTML = ICONS.share;
            b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); cardShare(b, url, text); });
            if (a.parentElement && a.parentElement.tagName === "LI") { a.parentElement.classList.add("sd-has-share"); a.parentElement.appendChild(b); }
            else {
                const wrap = el("div", "sd-wrap");
                a.parentNode.insertBefore(wrap, a); wrap.appendChild(a); wrap.appendChild(b);
            }
        }
    }

    /* ---------- Section at the bottom of the page ---------- */
    const sec = el("section", "sd-social");
    sec.id = "comments";
    sec.setAttribute("aria-label", T.comments);
    const pageTitle = (document.querySelector("h1") || {}).textContent || document.title;
    const shareRow = el("div", "sd-row sd-share");
    shareRow.appendChild(el("span", "sd-label", T.share));
    shareRow.appendChild(shareButtons(location.href.split("#")[0], pageTitle.trim(), true));
    const reactRow = el("div", "sd-row sd-react");
    reactRow.hidden = true;
    const comBox = el("div", "sd-comments");
    comBox.appendChild(el("p", "sd-wait", T.loading));
    sec.append(shareRow, reactRow, comBox);
    // Home page: the full-screen hero stays as it is (its first screen keeps the whole height); the bar (share, « Comment »,
    // « A question? ») goes inside the hero under its buttons, and the comments come below the hero, full content width.
    const isHome = /^index(_\w+)?\.html$/.test(page);
    const heroCta = isHome && main.querySelector(".hero-cta");
    const hero = heroCta && heroCta.closest(".hero");
    if (hero) {
        main.classList.add("sd-home");
        shareRow.hidden = true;                          // the share links are already in the hero
        const wrap = el("div", "sd-home-social");
        const inner = el("div", "container");
        inner.appendChild(sec);
        wrap.appendChild(inner);
        (main.querySelector(".home-stories") || hero).after(wrap);   // after the « Stories » section of the home page
        // the first screen stays the hero alone: its height = screen − what is above it (the header, loaded later)
        const fit = () => { hero.style.minHeight = "calc(100dvh - " + Math.round(hero.getBoundingClientRect().top + scrollY) + "px)"; };
        fit(); addEventListener("resize", fit);
        const host = document.getElementById("header");
        if (host && window.ResizeObserver) new ResizeObserver(fit).observe(host);
    } else main.appendChild(sec);

    /* ---------- Bar at the top of each article (h1): share + « Comment » → the form at the bottom. Not on the home page
       (hero). Mobile: two big buttons, « Share » (phone's share sheet, else a small menu) and « Comment ». ---------- */
    const pageUrl = location.href.split("#")[0];
    const tops = [];
    let mainForm = null;   // the form at the top of the comments: { f, setKind }
    function goComment(kind) {
        if (mainForm) mainForm.setKind(kind || "comment");
        const ta = mainForm ? mainForm.f.querySelector("textarea") : null;
        (ta || comBox).scrollIntoView({ behavior: "smooth", block: "center" });
        if (ta) setTimeout(() => ta.focus({ preventScroll: true }), 500);
    }
    // dates of the page (pages.json, written at each deploy by tools/page_dates.py): « Published on … · updated on … »
    const pageDates = fetch("pages.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : {})).then(j => j[page] || null).catch(() => null);
    const fmtDate = iso => { try { return new Intl.DateTimeFormat(LANG === "zh" ? "zh-CN" : LANG, { dateStyle: "long" }).format(new Date(iso + "T12:00:00")); } catch (e) { return iso; } };
    function showDate(p, d) {
        if (!d || !d.published) return;
        p.textContent = "";
        const t1 = el("time", null, fmtDate(d.published)); t1.dateTime = d.published;
        p.append(el("span", "sd-top-cal", "📅"), document.createTextNode(T.published + " "), t1);
        if (d.modified && d.modified !== d.published) {
            const t2 = el("time", null, fmtDate(d.modified)); t2.dateTime = d.modified;
            p.append(document.createTextNode(" · " + T.updated + " "), t2);
        }
        p.hidden = false;
    }
    // links of a page that open the comment / question form or share the page: <a href="#comments" data-sd-go="question">
    // (data-sd-go = comment | question | share; without this script they still lead to the comments)
    document.addEventListener("click", e => {
        const a = e.target.closest && e.target.closest("[data-sd-go]");
        if (!a) return;
        e.preventDefault();
        if (a.dataset.sdGo === "share") cardShare(a, pageUrl, document.title);
        else goComment(a.dataset.sdGo === "question" ? "question" : "comment");
    });
    function topBar(title, dark) {
        const bar = el("div", "sd-top" + (dark ? " sd-top-dark" : ""));
        const sh = el("div", "sd-top-share");
        sh.appendChild(shareButtons(pageUrl, title, false));
        const one = el("button", "sd-top-one");
        one.type = "button"; one.innerHTML = ICONS.share; one.appendChild(el("span", null, T.share));
        one.title = T.share; one.setAttribute("aria-label", T.share);
        one.addEventListener("click", () => cardShare(one, pageUrl, title));
        sh.appendChild(one);
        const acts = el("div", "sd-top-acts");
        const cb = el("a", "sd-top-comment");
        cb.href = "#comments";
        cb.innerHTML = ICONS.comment;
        cb.appendChild(el("span", "sd-top-l", T.comment));
        const n = el("span", "sd-top-n"); n.hidden = true; cb.appendChild(n);
        cb.addEventListener("click", e => { e.preventDefault(); goComment("comment"); });
        const qb = el("a", "sd-top-question");
        qb.href = "#comments";
        qb.title = T.ask;
        qb.appendChild(el("span", "sd-q-ico", "?"));
        qb.appendChild(el("span", "sd-top-l", T.question));
        qb.addEventListener("click", e => { e.preventDefault(); goComment("question"); });
        acts.append(cb, qb);
        bar.append(sh, acts);
        // second line: the reactions of the page (same state as the bottom ones) and the dates of the page
        const wrap = el("div", "sd-topwrap" + (dark ? " sd-topwrap-dark" : ""));
        const meta = el("div", "sd-top-meta");
        const react = el("div", "sd-top-react"); react.hidden = true;
        const date = el("p", "sd-top-date"); date.hidden = true;
        meta.append(react, date);
        wrap.append(bar, meta);
        tops.push({ wrap, bar, sh, cb, qb, n, react, date });
        if (pageDates) pageDates.then(d => showDate(date, d));
        return wrap;
    }
    // <body data-social="bottom">: share, reactions and comments only at the bottom of the page (long articles)
    const bottomOnly = document.body && document.body.dataset.social === "bottom";
    if (hero) heroCta.after(topBar((hero.querySelector("h1") || {}).textContent || document.title, true));
    else if (!bottomOnly) {
        for (const h1 of [...main.querySelectorAll("h1")].slice(0, 3)) {
            const anchor = h1.closest(".sd-hero") || h1;
            anchor.after(topBar(h1.textContent.trim().replace(/\s+/g, " "), false));
        }
        // a page without a main title (new page, story not written yet…): the bar at the top of its content
        if (!tops.length) main.prepend(topBar(document.title.replace(/\s*\|.*$/, "").trim() || document.title, false));
    }
    function topCounts() { for (const t of tops) { const k = data ? data.comments.length : 0; t.n.textContent = String(k); t.n.hidden = !k; } }

    const drawers = {};   // target → redraw of every bar showing it (top and bottom of the page stay in step)
    function reactionBar(target, state, emojis, compact) {
        const bar = el("div", compact ? "sd-reacts sd-compact" : "sd-reacts");
        (drawers[target] = drawers[target] || []).push(() => draw());
        const redraw = () => drawers[target].forEach(f => f());
        const draw = () => {
            bar.textContent = "";
            const list = compact ? emojis.filter(e => state.counts[e] || state.mine === e) : emojis;
            for (const e of list) {
                const n = state.counts[e] || 0;
                const b = el("button", "sd-emo" + (state.mine === e ? " on" : ""));
                b.type = "button"; b.title = ename(e); b.setAttribute("aria-pressed", state.mine === e ? "true" : "false");
                b.setAttribute("aria-label", ename(e) + (n ? " (" + n + ")" : ""));
                b.appendChild(el("span", "sd-e", e));
                if (n) b.appendChild(el("span", "sd-n", String(n)));
                b.addEventListener("click", () => send(state.mine === e ? null : e));
                bar.appendChild(b);
            }
            if (compact) {
                const more = el("button", "sd-emo sd-more", "☺+");
                more.type = "button"; more.title = T.react; more.setAttribute("aria-label", T.react);
                more.addEventListener("click", () => { compact = false; bar.classList.remove("sd-compact"); draw(); });
                bar.appendChild(more);
            }
        };
        const send = emoji => {
            // optimistic: the bar answers at once, the server's counts replace it
            const old = JSON.parse(JSON.stringify(state));
            if (state.mine) state.counts[state.mine] = Math.max(0, (state.counts[state.mine] || 1) - 1);
            if (emoji) state.counts[emoji] = (state.counts[emoji] || 0) + 1;
            state.mine = emoji;
            redraw();
            call("/react", { target, emoji, visitor }).then(r => (r.ok ? r.json() : Promise.reject(r))).then(d => { state.counts = d.counts; state.mine = d.mine; redraw(); })
                .catch(() => { Object.assign(state, old); redraw(); toast(T.eNet); });
        };
        draw();
        return bar;
    }

    const rtf = window.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat(LANG, { numeric: "auto" }) : null;
    function ago(iso) {
        const s = (new Date(iso) - Date.now()) / 1000;
        if (!rtf) return new Date(iso).toLocaleString(LANG);
        for (const [u, n] of [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]])
            if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), u);
        return rtf.format(0, "minute");
    }
    function linkify(text) {
        const frag = document.createDocumentFragment();
        const re = /\b(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)/gi;
        let last = 0, m;
        while ((m = re.exec(text))) {
            frag.appendChild(document.createTextNode(text.slice(last, m.index)));
            const url = m[0].replace(/[.,;:!?)]+$/, "");
            const a = el("a", null, url);
            a.href = /^www\./i.test(url) ? "https://" + url : url;
            a.target = "_blank"; a.rel = "nofollow ugc noopener noreferrer";
            frag.appendChild(a);
            last = m.index + url.length;
        }
        frag.appendChild(document.createTextNode(text.slice(last)));
        return frag;
    }

    let data = null;
    function form(parent, onDone, onCancel) {
        const f = el("form", "sd-form");
        f.noValidate = true;
        const name = el("input"); name.name = "author"; name.maxLength = 60; name.placeholder = T.name; name.autocomplete = "name"; name.value = store.get("sdName") || ""; name.setAttribute("aria-label", T.name);
        const msg = el("textarea"); msg.name = "body"; msg.maxLength = 2000; msg.rows = parent ? 2 : 3; msg.placeholder = parent ? T.replyTo + " " + parent.author + "…" : T.message; msg.setAttribute("aria-label", T.message); msg.dir = "auto";
        const trap = el("input"); trap.name = "website"; trap.tabIndex = -1; trap.autocomplete = "off"; trap.className = "sd-trap"; trap.setAttribute("aria-hidden", "true");
        const err = el("p", "sd-err"); err.setAttribute("role", "alert");
        const btn = el("button", "btn btn-primary sd-send", T.send); btn.type = "submit";
        const row = el("div", "sd-form-row"); row.append(name, btn);
        if (onCancel) { const c = el("button", "btn btn-ghost sd-cancel", T.cancel); c.type = "button"; c.addEventListener("click", onCancel); row.appendChild(c); }
        let kind = "comment";
        const notice = el("p", "sd-notice", T.notice);
        if (!parent && data.settings.questions) {
            // Comment | Question: one form, two kinds (a question gets an official answer under it)
            const tabs = el("div", "sd-kinds");
            tabs.setAttribute("role", "radiogroup");
            const tb = {};
            for (const [k, label] of [["comment", T.kComment], ["question", T.kQuestion]]) {
                const b = el("button", "sd-kind", (k === "question" ? "❓ " : "💬 ") + label);
                b.type = "button"; b.setAttribute("role", "radio");
                b.addEventListener("click", () => setKind(k, true));
                tb[k] = b; tabs.appendChild(b);
            }
            const ask = el("p", "sd-ask", T.ask);
            f.append(tabs, ask);
            var setKind = (k, focus) => {
                kind = k;
                for (const [kk, b] of Object.entries(tb)) { b.classList.toggle("on", kk === k); b.setAttribute("aria-checked", kk === k ? "true" : "false"); }
                ask.hidden = k !== "question";
                f.classList.toggle("sd-asking", k === "question");
                msg.placeholder = k === "question" ? T.qMessage : T.message;
                msg.setAttribute("aria-label", msg.placeholder);
                notice.textContent = k === "question" ? T.qNotice : T.notice;
                if (focus) msg.focus();
            };
            setKind("comment");
            mainForm = { f, setKind };
        } else if (!parent) mainForm = { f, setKind: () => { } };
        f.append(msg, row, trap, err);
        if (!parent) f.appendChild(notice);
        f.addEventListener("submit", e => {
            e.preventDefault();
            err.textContent = "";
            const author = name.value.trim(), body = msg.value.trim();
            if (author.length < 2) { err.textContent = T.eName; name.focus(); return; }
            if (body.length < 2) { err.textContent = T.eMsg; msg.focus(); return; }
            if ((body.match(/https?:\/\/|www\./gi) || []).length > 2) { err.textContent = T.eLinks; return; }
            btn.disabled = true; btn.textContent = T.sending;
            call("/comment", { page, lang: LANG, kind: parent ? "comment" : kind, author, body, parent: parent ? parent.id : null, visitor, website: trap.value })
                .then(r => r.json().catch(() => ({})).then(d => ({ ok: r.ok, status: r.status, d })))
                .then(({ ok, status, d }) => {
                    if (ok) {
                        store.set("sdName", author); msg.value = "";
                        if (d.comment && d.comment.kind === "question") toast(T.qSent);
                        if (d.comment) onDone(d.comment);
                        return;
                    }
                    err.textContent = status === 429 ? T.eRate : d.error === "blocked" ? T.eBlocked : d.error === "links" ? T.eLinks : d.error === "name" ? T.eName : d.error === "message" ? T.eMsg : T.eNet;
                })
                .catch(() => { err.textContent = T.eNet; })
                .then(() => { btn.disabled = false; btn.textContent = T.send; });
        });
        return f;
    }
    function commentItem(c, emojis) {
        const li = el("li", "sd-c");
        li.id = "c" + c.id;
        const head = el("div", "sd-c-head");
        const av = el("span", "sd-av", (c.author.trim()[0] || "?").toUpperCase());
        av.setAttribute("aria-hidden", "true");
        head.append(av, el("strong", "sd-author", c.author));
        const when = el("time", "sd-when", ago(c.at)); when.dateTime = c.at; when.title = new Date(c.at).toLocaleString(LANG);
        head.appendChild(when);
        if (c.lang && c.lang !== LANG && T.lang[c.lang]) head.appendChild(el("span", "sd-lang", T.lang[c.lang]));
        head.querySelector(".sd-author").dir = "auto";
        if (c.kind === "question") {
            li.classList.add("sd-q");
            head.appendChild(el("span", "sd-qb", "❓ " + T.qBadge));
            head.appendChild(el("span", c.answer ? "sd-qs sd-qs-ok" : "sd-qs", c.answer ? "✓ " + T.qAnswered : T.qPending));
        }
        const body = el("p", "sd-body"); body.dir = "auto"; body.appendChild(linkify(c.body));
        const foot = el("div", "sd-c-foot");
        if (data.settings.reactions) foot.appendChild(reactionBar("c:" + c.id, c.reactions || { counts: {}, mine: null }, emojis, true));
        if (!c.parent) {
            const r = el("button", "sd-link", T.reply); r.type = "button";
            r.addEventListener("click", () => {
                if (li.querySelector(":scope > .sd-form")) return;
                const f = form(c, nc => { f.remove(); addComment(nc); }, () => f.remove());
                li.insertBefore(f, li.querySelector(":scope > .sd-replies"));
                f.querySelector("textarea").focus();
            });
            foot.appendChild(r);
        }
        const rep = el("button", "sd-link sd-report", reportedSet.has(c.id) ? T.reported : T.report); rep.type = "button";
        rep.disabled = reportedSet.has(c.id);
        rep.addEventListener("click", () => {
            if (!confirm(T.reportQ)) return;
            call("/report", { id: c.id, visitor }).then(() => { reportedSet.add(c.id); store.set("sdReported", JSON.stringify([...reportedSet].slice(-200))); rep.textContent = T.reported; rep.disabled = true; }).catch(() => toast(T.eNet));
        });
        foot.appendChild(rep);
        li.append(head, body);
        if (c.answer) {
            const a = el("div", "sd-answer");
            const ah = el("div", "sd-answer-h");
            ah.appendChild(el("strong", null, "✓ " + T.answerBy + " " + (data.settings.answerName || "Kamel El Gazzah")));
            if (c.answeredAt) { const w = el("time", "sd-when", ago(c.answeredAt)); w.dateTime = c.answeredAt; ah.appendChild(w); }
            const ab = el("p", "sd-body"); ab.dir = "auto"; ab.appendChild(linkify(c.answer));
            a.append(ah, ab);
            li.appendChild(a);
        }
        li.appendChild(foot);
        if (!c.parent) li.appendChild(el("ul", "sd-replies"));
        return li;
    }
    let listEl = null, countEl = null;
    const PAGE = 10;
    let shown = PAGE, moreBtn = null;
    function paginate() {
        if (!listEl) return;
        const items = [...listEl.children];
        items.forEach((li, i) => { li.hidden = i >= shown; });
        const rest = items.length - shown;
        moreBtn.hidden = rest <= 0;
        moreBtn.textContent = T.more + " (" + Math.max(0, rest) + ")";
    }
    function addComment(c) {
        data.comments.push(c);
        const item = commentItem(c, data.settings.emojis);
        const parentLi = c.parent && document.getElementById("c" + c.parent);
        if (parentLi) parentLi.querySelector(".sd-replies").appendChild(item);
        else { listEl.prepend(item); shown++; paginate(); }
        const empty = comBox.querySelector(".sd-none"); if (empty) empty.remove();
        countEl.textContent = String(data.comments.length);
        topCounts();
        item.classList.add("sd-new");
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function render() {
        const s = data.settings;
        setGroup(s.share ? s.fbGroup : "");
        shareRow.hidden = !s.share;
        if (hero) shareRow.hidden = true;
        for (const t of tops) {
            t.sh.hidden = !s.share; t.cb.hidden = !s.comments; t.qb.hidden = !s.questions; t.bar.hidden = !s.share && !s.comments;
            t.react.textContent = "";
            t.react.hidden = !s.reactions;
            if (s.reactions) t.react.appendChild(reactionBar("p:" + data.page, data.reactions, s.emojis, false));
        }
        comBox.hidden = !s.comments;
        if (hero && !s.comments && !s.reactions) sec.closest(".sd-home-social").hidden = true;
        topCounts();
        if (s.reactions) {
            reactRow.hidden = false;
            reactRow.textContent = "";
            reactRow.appendChild(el("span", "sd-label", T.react));
            reactRow.appendChild(reactionBar("p:" + data.page, data.reactions, s.emojis, false));
        }
        if (s.comments) {
            comBox.hidden = false;
            comBox.textContent = "";
            const h = el("h2", "sd-title", T.comments + " ");
            countEl = el("span", "sd-count", String(data.comments.length));
            h.appendChild(countEl);
            comBox.appendChild(h);
            comBox.appendChild(form(null, addComment));
            // newest first, replies under their comment in order; PAGE comments at a time, « Show more » for the older ones
            listEl = el("ul", "sd-list");
            const byId = {}, roots = [];
            for (const c of data.comments) {
                const li = commentItem(c, s.emojis);
                byId[c.id] = li;
                if (c.parent && byId[c.parent]) byId[c.parent].querySelector(".sd-replies").appendChild(li);
                else roots.push(li);
            }
            for (const li of roots.reverse()) listEl.appendChild(li);
            comBox.appendChild(listEl);
            moreBtn = el("button", "btn btn-ghost sd-pager"); moreBtn.type = "button";
            moreBtn.addEventListener("click", () => { shown += PAGE; paginate(); });
            comBox.appendChild(moreBtn);
            shown = PAGE;
            if (/^#c\d+$/.test(location.hash)) {           // a link to an older comment: show the pages up to it
                const t = document.getElementById(location.hash.slice(1));
                const top = t && t.closest(".sd-list > li");
                if (top) shown = Math.max(shown, Math.ceil(([...listEl.children].indexOf(top) + 1) / PAGE) * PAGE);
            }
            paginate();
            if (!data.comments.length) comBox.appendChild(el("p", "sd-none", T.none));
            if (/^#c\d+$/.test(location.hash)) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
        }
    }

    decorateCards();
    let pending = 0;   // cards added later (search, « What’s new »…): decorate once per frame
    new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; decorateCards(); }); }).observe(main, { childList: true, subtree: true });
    // Load; the API host may be waking up (free plan: up to ~1 min): one automatic retry, then a message and a button
    let tries = 0;
    function load() {
        tries++;
        comBox.textContent = "";
        comBox.appendChild(el("p", "sd-wait", T.loading));
        call("?page=" + encodeURIComponent(page) + "&visitor=" + encodeURIComponent(visitor))
            .then(r => (r.ok ? r.json() : Promise.reject(r)))
            .then(d => { data = d; render(); })
            .catch(() => {
                if (tries < 2) { setTimeout(load, 6000); return; }
                comBox.textContent = "";
                const p = el("p", "sd-wait sd-down", T.unavailable + " ");
                const b = el("button", "sd-link", T.retry); b.type = "button";
                b.addEventListener("click", () => { tries = 1; load(); });
                p.appendChild(b);
                comBox.appendChild(p);
            });
    }
    load();
})();
