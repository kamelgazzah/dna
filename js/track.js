/* Minimal visit tracker. See tracking/README.md
   Logged per page view: date, time (server side), IP, page, title, language, referrer; since V0.9.92 (SmartDNA), in the
   own API only: browser (user-agent, read by the server), time zone, rounded screen size, time spent on the page.
   Sent to the site's own API (https://ydna.onrender.com, PostgreSQL) and, during the
   transition, also to the Google Sheet (Apps Script). Set SHEETS_ENDPOINT to "" to stop it.
   Opt-out: open any page with ?notrack (undo with ?track); SmartDNA can also exclude the owner's IP addresses. */
(function () {
    // V0.8.18: address of the API read from site-config.json (published from SmartDNA); same promise as js/scripts.js
    var DEFAULT_API = "https://ydna.onrender.com";
    var SHEETS_ENDPOINT = "https://script.google.com/macros/s/AKfycbzPLEABYuNrjJ41-iJ4MfvkJnWcKIoEdz8n-i9PWcKzCuWB--A5awd4nwifz9e1Rvz1iA/exec";

    try {
        var q = location.search;
        if (/[?&]notrack\b/.test(q)) localStorage.setItem("noTrack", "1");
        if (/[?&]track\b/.test(q)) localStorage.removeItem("noTrack");
        if (localStorage.getItem("noTrack") === "1") return;   // owner / opted-out visitor
        if (location.protocol === "file:" || navigator.webdriver) return;  // local preview, bots
        if (/^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\])$/i.test(location.hostname) ||
            /\.localhost$/i.test(location.hostname)) return;     // local copy (python -m http.server, Live Server…)
        if (window.__langRedirect) return;                      // page is redirecting to its translation
    } catch (e) { return; }

    var data = {
        page: (window.sitePageKey ? window.sitePageKey() : (location.pathname.split("/").pop() || "index.html")),
        title: document.title,
        lang: (document.documentElement.lang || "").slice(0, 2).toLowerCase(),   // « zh-CN » counted with « zh »
        ref: document.referrer || ""
    };

    // Fire-and-forget: text/plain = "simple" request, no preflight, the visitor never waits
    // (even when the free server is waking up).
    function post(url, payload, mode) {
        try {
            return fetch(url, {
                method: "POST",
                mode: mode || "no-cors",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload),
                keepalive: true
            });
        } catch (e) { return Promise.reject(e); }
    }

    // 1. Own API: the server reads the IP itself. Answer 202 = an address of the site owner, not recorded
    //    (Statistics -> My addresses in SmartDNA); the copy to the Google Sheet is then skipped too.
    if (!window.siteConfig) window.siteConfig = fetch("site-config.json", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
        .then(function (c) {
            c = c || {}; c.api = String(c.api || DEFAULT_API).replace(/\/+$/, "");
            // site opened locally (localhost / 127.0.0.1): the local SmartDNA ("localApi", default port 3001)
            if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) c.api = String(c.localApi || "http://localhost:3001").replace(/\/+$/, "");
            return c;
        });
    // V0.9.92 (SmartDNA): to tell robots from people, only to the own API (not to the Google Sheet): time zone, screen size
    // rounded to 10 pixels, a random id of this view; the time spent on the page is sent when the page is left. No cookie.
    var vid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36), t0 = Date.now(), extra = { vid: vid };
    try { extra.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { }
    try { extra.scr = (Math.round(screen.width / 10) * 10) + "x" + (Math.round(screen.height / 10) * 10); } catch (e) { }
    var full = {}; for (var k in data) full[k] = data[k]; for (var k2 in extra) full[k2] = extra[k2];
    var excluded = window.siteConfig.then(function (c) { return post(c.api + "/api/visits", full, "cors"); })
        .then(function (r) {
            // V0.9.57 (SmartDNA): an address blocked by SmartDNA (Administration → Sécurité): notice over the page
            if (r.status === 403) r.json().then(function (j) { if (j && j.code === "blocked") blockedNotice(j.ref); }, function () { });
            return r.status === 202 || r.status === 403;
        }, function () { return false; });

    var durSent = false;
    function sendDuration() {
        if (durSent) return; durSent = true;
        window.siteConfig.then(function (c) {
            var body = JSON.stringify({ vid: vid, dur: Math.round((Date.now() - t0) / 1000) });
            try { if (navigator.sendBeacon && navigator.sendBeacon(c.api + "/api/visits/dur", body)) return; } catch (e) { }
            post(c.api + "/api/visits/dur", { vid: vid, dur: Math.round((Date.now() - t0) / 1000) });
        });
    }
    window.addEventListener("pagehide", sendDuration);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sendDuration(); });

    function blockedNotice(ref) {
        var T = {
            fr: ["Accès refusé", "Votre adresse a été bloquée pour protéger ce site (trop de requêtes, outil d’attaque ou adresse signalée comme malveillante). S’il s’agit d’une erreur, écrivez à kamelgazzah@gmail.com en indiquant cette référence :"],
            en: ["Access denied", "Your address has been blocked to protect this site (too many requests, attack tool or address reported as malicious). If this is a mistake, write to kamelgazzah@gmail.com giving this reference:"],
            ar: ["الدخول مرفوض", "حُظر عنوانك لحماية هذا الموقع (طلبات كثيرة جدًا، أو أداة هجوم، أو عنوان مُبلَّغ عنه كعنوان ضارّ). إن كان ذلك خطأ، اكتب إلى kamelgazzah@gmail.com مع ذكر هذا المرجع:"],
            zh: ["拒绝访问", "为保护本网站，您的地址已被封禁（请求过多、攻击工具或被报告为恶意的地址）。如属误封，请写信至 kamelgazzah@gmail.com 并提供此参考编号："],
            tr: ["Erişim reddedildi", "Adresiniz bu siteyi korumak için engellendi (aşırı istek, saldırı aracı veya kötü amaçlı olarak bildirilen adres). Bir hata ise bu referansı belirterek kamelgazzah@gmail.com adresine yazın:"],
            ru: ["Доступ запрещён", "Ваш адрес заблокирован для защиты сайта (слишком много запросов, инструмент атаки или адрес, отмеченный как вредоносный). Если это ошибка, напишите на kamelgazzah@gmail.com, указав этот номер:"]
        };
        var t = T[data.lang] || T.en, d = document.createElement("div");
        d.setAttribute("role", "alertdialog");
        d.setAttribute("dir", data.lang === "ar" ? "rtl" : "ltr");
        d.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(246,241,234,.97);font:16px/1.6 system-ui,Segoe UI,Tahoma,Arial,sans-serif;color:#14213d;padding:1rem";
        var box = document.createElement("div");
        box.style.cssText = "max-width:34rem;padding:2rem;background:#fffdf9;border:1px solid #e4dccd;border-radius:14px;box-shadow:0 10px 30px rgba(20,33,61,.1)";
        var h = document.createElement("h2"), p = document.createElement("p"), c = document.createElement("code");
        h.textContent = "403 · " + t[0]; h.style.margin = "0 0 .6rem";
        p.textContent = t[1];
        c.textContent = String(ref || "").slice(0, 16); c.dir = "ltr";
        c.style.cssText = "display:inline-block;padding:.2rem .6rem;border-radius:6px;background:#efe7da";
        box.appendChild(h); box.appendChild(p); box.appendChild(c); d.appendChild(box);
        (document.body || document.documentElement).appendChild(d);
        document.documentElement.style.overflow = "hidden";
    }

    // 2. Google Sheet (transition), after the API answered: the IP is fetched from ipify
    if (SHEETS_ENDPOINT) {
        excluded.then(function (no) {
            if (no) return;
            return fetch("https://api.ipify.org?format=json")
                .then(function (r) { return r.json(); })
                .then(function (d) { return d && d.ip; }, function () { return ""; })
                .then(function (ip) {
                    return post(SHEETS_ENDPOINT, { ip: ip || "", page: data.page, title: data.title, lang: data.lang, ref: data.ref });
                });
        }).catch(function () { });
    }
})();
