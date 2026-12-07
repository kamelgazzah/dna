/* Minimal visit tracker. See tracking/README.md
   Logged per page view: date, time (server side), IP, page, title, language, referrer.
   Sent to the site's own API (https://ydna.onrender.com, PostgreSQL) and, during the
   transition, also to the Google Sheet (Apps Script). Set SHEETS_ENDPOINT to "" to stop it.
   Opt-out: open any page with ?notrack (undo with ?track). */
(function () {
    var API_ENDPOINT = "https://ydna.onrender.com/api/visits";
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
        page: location.pathname.split("/").pop() || "index.html",
        title: document.title,
        lang: document.documentElement.lang || "",
        ref: document.referrer || ""
    };

    // Fire-and-forget: text/plain + no-cors = no preflight, the visitor never waits
    // (even when the free server is waking up).
    function post(url, payload) {
        try {
            fetch(url, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload),
                keepalive: true
            }).catch(function () { });
        } catch (e) { }
    }

    // 1. Own API: the server reads the IP itself
    post(API_ENDPOINT, data);

    // 2. Google Sheet (transition): the IP is fetched from ipify
    if (SHEETS_ENDPOINT) {
        fetch("https://api.ipify.org?format=json")
            .then(function (r) { return r.json(); })
            .then(function (d) { return d && d.ip; }, function () { return ""; })
            .then(function (ip) {
                post(SHEETS_ENDPOINT, { ip: ip || "", page: data.page, title: data.title, lang: data.lang, ref: data.ref });
            });
    }
})();
