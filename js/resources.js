// Resource pages (links managed from SmartDNA): search and section filters, « New » badges.
// Without JavaScript everything stays visible; this script only filters what is already in the page.
(function () {
    var NEW_DAYS = 60;
    // lower case, no accents, no Arabic short vowels / tatweel, unified alef forms
    function norm(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
            .replace(/[ً-ْـ]/g, "").replace(/[آأإ]/g, "ا").replace(/\s+/g, " ").trim();
    }
    function ageDays(d) { return (Date.now() - new Date(d + "T12:00:00Z").getTime()) / 86400000; }

    function init() {
        var tools = document.querySelector("[data-res-tools]");
        if (!tools) return;
        // badges and « what's new » entries older than NEW_DAYS (the page may have been published long ago)
        document.querySelectorAll(".res-new[data-added]").forEach(function (b) { if (ageDays(b.getAttribute("data-added")) > NEW_DAYS) b.remove(); });
        var recent = document.querySelector('[data-res-section="recent"]');
        if (recent) {
            recent.querySelectorAll("li[data-added]").forEach(function (li) { if (ageDays(li.getAttribute("data-added")) > NEW_DAYS) li.remove(); });
            if (!recent.querySelector("li")) recent.remove();
            recent = document.querySelector('[data-res-section="recent"]');
        }
        var input = tools.querySelector(".res-search"), count = tools.querySelector(".res-count");
        var chips = [].slice.call(tools.querySelectorAll("[data-res-filter]"));
        var sections = [].slice.call(document.querySelectorAll("[data-res-section]")).filter(function (s) { return s !== recent; });
        var filter = "";
        var items = [];
        sections.forEach(function (s) {
            s.querySelectorAll("[data-search]").forEach(function (el) { items.push({ el: el, sec: s, text: norm(el.getAttribute("data-search")) }); });
        });
        // other sections of the page (about, contact): hidden while searching or filtering
        var others = [].slice.call(document.querySelectorAll("#content > section")).filter(function (s) { return !s.hasAttribute("data-res-section"); });

        function apply() {
            var words = norm(input.value).split(" ").filter(Boolean), active = words.length > 0 || filter !== "", n = 0;
            items.forEach(function (it) {
                var ok = (!filter || it.sec.getAttribute("data-res-section") === filter) && words.every(function (w) { return it.text.indexOf(w) >= 0; });
                it.el.hidden = !ok;
                if (ok) n++;
            });
            sections.forEach(function (s) { s.hidden = !s.querySelector("[data-search]:not([hidden])"); });
            if (recent) recent.hidden = active;
            others.forEach(function (s) { s.hidden = active; });
            if (!active) count.textContent = "";
            else count.textContent = (n === 0 ? count.getAttribute("data-none") : (n === 1 ? count.getAttribute("data-one") : count.getAttribute("data-many"))).replace("{n}", n);
        }
        chips.forEach(function (c) {
            c.addEventListener("click", function () {
                filter = c.getAttribute("data-res-filter");
                chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
                apply();
            });
        });
        input.addEventListener("input", apply);
        tools.hidden = false;
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
