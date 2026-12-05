/* Minimal visit tracker -> Google Sheet (via Google Apps Script). See tracking/README.md
   Logged per page view: date, time (server side), IP, page, title, language, referrer.
   Opt-out: open any page with ?notrack (undo with ?track). */
(function () {
    // Paste here the Web App URL of your Apps Script deployment (ends with /exec)
    var ENDPOINT = "https://script.google.com/macros/s/AKfycbzPLEABYuNrjJ41-iJ4MfvkJnWcKIoEdz8n-i9PWcKzCuWB--A5awd4nwifz9e1Rvz1iA/exec";

    try {
        var q = location.search;
        if (/[?&]notrack\b/.test(q)) localStorage.setItem("noTrack", "1");
        if (/[?&]track\b/.test(q)) localStorage.removeItem("noTrack");
        if (localStorage.getItem("noTrack") === "1") return;   // owner / opted-out visitor
        if (ENDPOINT.indexOf("https://script.google.com/") !== 0) return;  // not configured yet
        if (location.protocol === "file:" || navigator.webdriver) return;  // local preview, bots
        if (window.__langRedirect) return;                      // page is redirecting to its translation
    } catch (e) { return; }

    function send(ip) {
        var data = {
            ip: ip || "",
            page: location.pathname.split("/").pop() || "index.html",
            title: document.title,
            lang: document.documentElement.lang || "",
            ref: document.referrer || ""
        };
        try {
            fetch(ENDPOINT, {
                method: "POST",
                mode: "no-cors",                                  // Apps Script does not send CORS headers
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(data),
                keepalive: true
            }).catch(function () { });
        } catch (e) { }
    }

    fetch("https://api.ipify.org?format=json")
        .then(function (r) { return r.json(); })
        .then(function (d) { send(d && d.ip); })
        .catch(function () { send(""); });
})();
