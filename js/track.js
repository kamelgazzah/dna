/* Minimal visit tracker. See tracking/README.md
   Logged per page view: date, time (server side), IP, page, title, language, referrer.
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
    var excluded = window.siteConfig.then(function (c) { return post(c.api + "/api/visits", data, "cors"); })
        .then(function (r) { return r.status === 202; }, function () { return false; });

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
