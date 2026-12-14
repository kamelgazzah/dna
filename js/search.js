/* Site search (V0.7.2) — loaded on demand by js/scripts.js (button in the header, « / » or Ctrl+K).
   Index: search/index_<lang>.json, built by tools/build_search_index.py (GitHub Action on every push).
   Engine: MiniSearch (js/vendor/minisearch.min.js, MIT) — ranking by relevance, prefix and typo tolerance.
   No AI and no server: normalisation per language (accents, Arabic letter forms, Turkish dotless i, Chinese
   bigrams), a small synonym list, results in the page language first, then in the other languages. */
(function () {
    "use strict";
    const SUFFIX = { en: "en", fr: "fr", ar: "ar", zh: "cn", tr: "tur" };
    const LANG_NAME = { en: "English", fr: "Français", ar: "العربية", cn: "中文", tur: "Türkçe" };
    const UI = {
        en: { ph: "Search the site…", close: "Close", none: "No result.", one: "1 page", many: "{n} pages", others: "In other languages", loading: "Loading…", error: "Search is not available right now.", tip: "↑ ↓ to move · Enter to open · Esc to close", ideas: "Try:", ext: "opens the site", label: "Search" },
        fr: { ph: "Rechercher dans le site…", close: "Fermer", none: "Aucun résultat.", one: "1 page", many: "{n} pages", others: "Dans les autres langues", loading: "Chargement…", error: "La recherche n’est pas disponible pour le moment.", tip: "↑ ↓ pour se déplacer · Entrée pour ouvrir · Échap pour fermer", ideas: "Essayez :", ext: "ouvre le site", label: "Rechercher" },
        ar: { ph: "ابحث في الموقع…", close: "إغلاق", none: "لا توجد نتائج.", one: "صفحة واحدة", many: "{n} صفحات", others: "بلغات أخرى", loading: "جارٍ التحميل…", error: "البحث غير متاح حاليًا.", tip: "↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق", ideas: "جرّب:", ext: "يفتح الموقع", label: "بحث" },
        zh: { ph: "搜索本站…", close: "关闭", none: "没有结果。", one: "1 个页面", many: "{n} 个页面", others: "其他语言", loading: "加载中…", error: "搜索暂时不可用。", tip: "↑ ↓ 移动 · Enter 打开 · Esc 关闭", ideas: "试试：", ext: "打开网站", label: "搜索" },
        tr: { ph: "Sitede ara…", close: "Kapat", none: "Sonuç yok.", one: "1 sayfa", many: "{n} sayfa", others: "Diğer dillerde", loading: "Yükleniyor…", error: "Arama şu anda kullanılamıyor.", tip: "↑ ↓ gezinmek · Enter açmak · Esc kapatmak", ideas: "Deneyin:", ext: "siteyi açar", label: "Ara" }
    };
    const IDEAS = ["J-L192", "Msaken", "YFull", "Big Y", "FamilyTreeDNA"];
    /* words that mean the same thing (normalised, punctuation removed) */
    const SYNONYMS = [
        ["jl192", "l192"], ["jl271", "l271"], ["j2", "jm172", "m172"], ["jsk1382", "sk1382"],
        ["msaken", "masakin", "مساكن", "马萨肯"],
        ["adn", "dna", "حمض", "الحمض", "脱氧核糖核酸"], ["ydna", "ychromosome", "chromosomey"],
        ["haplogroupe", "haplogroup", "haplogrup", "هابلوغروب", "单倍群"],
        ["ftdna", "familytreedna"], ["chine", "china", "çin", "cin", "الصين", "中国"], ["tunisie", "tunisia", "tunus", "تونس", "突尼斯"],
        ["article", "articles", "makale", "makaleler", "مقال", "مقالات", "文章", "论文"], ["carte", "map", "harita", "خريطة", "地图"]
    ];

    const lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    const ui = UI[lang] || UI.en;
    const mine = SUFFIX[lang] || "en";

    /* ---------------------------------------------------------------- normalisation & tokens */
    const CJK = /[㐀-鿿豈-﫿]/;
    function normChar(c) {
        let s = c.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
        return s.replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ـ/g, "").replace(/ı/g, "i");
    }
    const norm = s => Array.from(String(s || "")).map(normChar).join("");
    const keep = c => /[\p{L}\p{N}]/u.test(c);
    /** words of a text: runs of letters / digits, joined through - ' ’ . (J-L192, M'saken, l’ADN) */
    function words(text) {
        return norm(text).match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu) || [];
    }
    /** index terms of one word: joined form, its parts, Arabic without « ال », Chinese uni+bigrams */
    function termsOf(w) {
        const out = new Set();
        if (CJK.test(w)) {
            const chars = Array.from(w).filter(c => CJK.test(c));
            chars.forEach((c, i) => { out.add(c); if (chars[i + 1]) out.add(c + chars[i + 1]); });
            w = Array.from(w).filter(c => !CJK.test(c)).join(" ").trim();
            if (!w) return [...out];
        }
        const joined = Array.from(w).filter(keep).join("");
        if (joined) out.add(joined);
        const pieces = w.split(/[-'’.\s]+/);
        if (pieces.length > 1) pieces.filter(p => p.length > 1).forEach(p => out.add(p));
        for (const t of [...out]) if (/^(ال|وال)[؀-ۿ]{3,}/.test(t)) out.add(t.replace(/^و?ال/, ""));
        return [...out];
    }
    const tokenize = text => words(text).flatMap(termsOf);

    /* ---------------------------------------------------------------- index */
    const indexes = {};
    const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
    function loadScript(src) {
        return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    }
    let engine = null;
    function getEngine() {
        if (!engine) engine = window.MiniSearch ? Promise.resolve() : loadScript("js/vendor/minisearch.min.js");
        return engine;
    }
    function getIndex(l) {
        if (!indexes[l]) indexes[l] = getEngine()
            .then(() => fetch("search/index_" + l + ".json", { cache: "no-cache" }))
            .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(data => {
                const ms = new window.MiniSearch({
                    fields: ["n", "h", "t", "x", "d"],
                    storeFields: ["k", "p", "t", "h", "n", "x", "u"],
                    tokenize, processTerm: t => t,
                    searchOptions: { boost: { n: 3, h: 2, t: 2, d: 1.5 }, tokenize: s => [s], processTerm: t => t }
                });
                ms.addAll(data.docs.map(d => Object.assign({}, d, { d: d.u ? host(d.u) : "" })));
                return { ms, lang: l };
            });
        return indexes[l];
    }

    /* query tree: every word must match (AND); a word matches through any of its forms or synonyms (OR) */
    function buildQuery(q) {
        const ws = words(q);
        if (!ws.length) return null;
        const groups = ws.map(w => {
            const forms = new Set(termsOf(w));
            for (const f of [...forms]) for (const g of SYNONYMS) if (g.includes(f)) g.forEach(x => forms.add(x));
            const isCjk = CJK.test(w);
            if (isCjk) {      // Chinese: every pair of characters must be there
                const chars = Array.from(w).filter(c => CJK.test(c));
                const pairs = chars.length > 1 ? chars.slice(1).map((c, i) => chars[i] + c) : chars;
                return { combineWith: "AND", queries: pairs };
            }
            return {
                combineWith: "OR",
                queries: [...forms].map(f => ({ queries: [f], prefix: f.length > 2, fuzzy: f.length > 5 ? 0.2 : false, combineWith: "OR" }))
            };
        });
        return { combineWith: "AND", queries: groups };
    }

    function search(idx, q) {
        const query = buildQuery(q);
        if (!query) return [];
        const hits = idx.ms.search(query);
        const pages = new Map();
        hits.forEach(h => {
            if (!pages.has(h.p)) pages.set(h.p, { p: h.p, t: h.t, score: 0, hits: [], lang: idx.lang });
            const g = pages.get(h.p);
            g.score = Math.max(g.score, h.score);
            if (g.hits.length < 4) g.hits.push(h);
        });
        return [...pages.values()].sort((a, b) => b.score - a.score);
    }

    /* ---------------------------------------------------------------- snippets */
    const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    /** text with the matched terms marked, cut around the first match */
    function snippet(text, terms, max) {
        text = String(text || "");
        const chars = Array.from(text);
        let flat = "", map = [];
        chars.forEach((c, i) => { const n = normChar(c); for (const x of Array.from(n)) if (keep(x)) { flat += x; map.push(i); } });
        const ranges = [];
        for (const t of terms) {
            if (!t) continue;
            let from = 0, k;
            while ((k = flat.indexOf(t, from)) >= 0 && ranges.length < 30) { ranges.push([map[k], map[k + t.length - 1] + 1]); from = k + t.length; }
        }
        ranges.sort((a, b) => a[0] - b[0]);
        let start = 0, end = chars.length;
        if (chars.length > max) {
            const first = ranges.length ? ranges[0][0] : 0;
            start = Math.max(0, first - Math.floor(max / 3));
            end = Math.min(chars.length, start + max);
        }
        let out = "", pos = start;
        for (const [a, b] of ranges) {
            if (b <= pos || a >= end) continue;
            const s = Math.max(a, pos);
            out += esc(chars.slice(pos, s).join("")) + "<mark>" + esc(chars.slice(s, Math.min(b, end)).join("")) + "</mark>";
            pos = Math.min(b, end);
        }
        out += esc(chars.slice(pos, end).join(""));
        return (start > 0 ? "… " : "") + out + (end < chars.length ? " …" : "");
    }

    /* ---------------------------------------------------------------- interface */
    let box, input, list, status, lastFocus, timer, seq = 0;
    function build() {
        box = document.createElement("div");
        box.className = "ss-overlay";
        box.hidden = true;
        box.innerHTML =
            '<div class="ss-panel" role="dialog" aria-modal="true">' +
            '<div class="ss-bar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 015.96 12.06l4.24 4.24-1.4 1.4-4.24-4.24A7.5 7.5 0 1110.5 3zm0 2a5.5 5.5 0 100 11 5.5 5.5 0 000-11z"/></svg>' +
            '<input type="search" class="ss-input" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
            '<button type="button" class="ss-close"><span aria-hidden="true">×</span></button></div>' +
            '<p class="ss-status" aria-live="polite"></p><div class="ss-results"></div>' +
            '<p class="ss-tip"></p></div>';
        document.body.appendChild(box);
        const panel = box.querySelector(".ss-panel");
        panel.setAttribute("aria-label", ui.label);
        input = box.querySelector(".ss-input");
        input.placeholder = ui.ph;
        input.setAttribute("aria-label", ui.label);
        const close = box.querySelector(".ss-close");
        close.setAttribute("aria-label", ui.close);
        close.title = ui.close;
        list = box.querySelector(".ss-results");
        status = box.querySelector(".ss-status");
        box.querySelector(".ss-tip").textContent = ui.tip;
        close.addEventListener("click", hide);
        box.addEventListener("mousedown", e => { if (e.target === box) hide(); });
        input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 110); });
        box.addEventListener("keydown", onKey);
        list.addEventListener("click", e => { const b = e.target.closest("[data-idea]"); if (b) { input.value = b.dataset.idea; run(); input.focus(); } });
    }
    function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); hide(); return; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            const links = [...list.querySelectorAll("a.ss-hit")];
            if (!links.length) return;
            const i = links.indexOf(document.activeElement);
            const next = e.key === "ArrowDown" ? (i < 0 ? 0 : Math.min(links.length - 1, i + 1)) : (i <= 0 ? -1 : i - 1);
            (next < 0 ? input : links[next]).focus();
            e.preventDefault();
            return;
        }
        if (e.key === "Enter" && document.activeElement === input) {
            const a = list.querySelector("a.ss-hit");
            if (a) { e.preventDefault(); a.click(); }
            return;
        }
        if (e.key === "Tab") {    // keep the focus inside the panel
            const f = [input, ...box.querySelectorAll(".ss-close, a.ss-hit, button[data-idea]")];
            const i = f.indexOf(document.activeElement);
            if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); }
            else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
        }
    }
    function ideas() {
        list.innerHTML = '<p class="ss-ideas">' + esc(ui.ideas) + " " + IDEAS.map(w => '<button type="button" data-idea="' + esc(w) + '">' + esc(w) + "</button>").join("") + "</p>";
    }
    function hitHtml(h, terms, other) {
        const card = h.k === "l", ext = card && /^https?:/i.test(h.u || "");
        const href = card ? h.u : h.p + (h.h ? "#:~:text=" + encodeURIComponent(h.h) : "");
        const title = card ? h.n : (h.h || h.t);
        const label = h.x && h.x !== host(h.u) ? h.x : "";
        const sub = card ? (ext ? host(h.u) + (label ? " — " + label : "") : label) : h.x;
        return '<a class="ss-hit' + (ext ? " ss-ext" : "") + '" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + (other ? ' lang="' + other + '"' : "") + ">" +
            '<strong>' + snippet(title, terms, 120) + (ext ? ' <span class="ss-arrow" aria-label="' + esc(ui.ext) + '">↗</span>' : "") + "</strong>" +
            (sub ? '<span>' + snippet(sub, terms, 170) + "</span>" : "") + "</a>";
    }
    function groupHtml(g, terms, other) {
        const hl = other ? { cn: "zh", tur: "tr" }[g.lang] || g.lang : "";
        return '<section class="ss-group"' + (hl ? ' lang="' + hl + '" dir="' + (g.lang === "ar" ? "rtl" : "ltr") + '"' : "") + ">" +
            '<h3><a href="' + esc(g.p) + '">' + esc(g.t) + "</a>" + (other ? ' <small>' + esc(LANG_NAME[g.lang]) + "</small>" : "") + "</h3>" +
            g.hits.map(h => hitHtml(h, h.terms && h.terms.length ? [...new Set(h.terms.concat(h.queryTerms || []))].sort((a, b) => b.length - a.length) : terms, hl)).join("") + "</section>";
    }
    const termsOfQuery = q => [...new Set(words(q).flatMap(termsOf).concat(words(q).flatMap(w => { const f = termsOf(w); return SYNONYMS.filter(g => g.some(x => f.includes(x))).flat(); })))].sort((a, b) => b.length - a.length);
    /** shared engine (also used by js/assistant.js): results of a query as the HTML of the search panel.
        { n, html, groups } — page language first; few results → the other languages too */
    async function find(q, max) {
        max = max || 12;
        const idx = await getIndex(mine);
        const res = search(idx, q);
        const terms = termsOfQuery(q);
        const matched = new Set(terms);
        res.forEach(g => g.hits.forEach(h => (h.terms || []).forEach(t => matched.add(t))));
        const all = [...matched].sort((a, b) => b.length - a.length);
        let html = res.slice(0, max).map(g => groupHtml(g, all, "")).join("");
        let n = res.length, groups = res.slice(0, max);
        if (res.length < 3) {      // few results: look in the other languages too
            const others = await Promise.all(Object.values(SUFFIX).filter(l => l !== mine).map(l => getIndex(l).catch(() => null)));
            const seen = new Set(res.map(g => g.p.replace(/(_(en|fr|ar|cn|tur))?\.html$/, "")));
            const more = others.filter(Boolean).flatMap(ix => search(ix, q))
                .filter(g => { const f = g.p.replace(/(_(en|fr|ar|cn|tur))?\.html$/, ""); if (seen.has(f)) return false; seen.add(f); return true; })
                .sort((a, b) => b.score - a.score).slice(0, Math.min(6, max));
            more.forEach(g => g.hits.forEach(h => (h.terms || []).forEach(t => matched.add(t))));
            const all2 = [...matched].sort((a, b) => b.length - a.length);
            if (more.length) html += '<h2 class="ss-others">' + esc(ui.others) + "</h2>" + more.map(g => groupHtml(g, all2, g.lang)).join("");
            n += more.length; groups = groups.concat(more);
        }
        return { n, html, groups };
    }

    /* V0.8.37 — a search that found nothing is counted by SmartDNA (text and language only, nothing about the visitor):
       Administration → Messages du site → Recherches sans résultat. Once per text and per page visit. */
    const missed = new Set();
    function reportMiss(q) {
        const k = String(q || "").trim().toLowerCase();
        if (k.length < 2 || missed.has(k) || !window.siteConfig) return;
        missed.add(k);
        window.siteConfig.then(c => fetch(c.api + "/api/social/search-miss", { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ q: k, lang: lang }), keepalive: true })).catch(() => {});
    }
    let missTimer;

    async function run() {
        const q = input.value.trim();
        const my = ++seq;
        clearTimeout(missTimer);
        if (q.length < (CJK.test(q) ? 1 : 2)) { status.textContent = ""; ideas(); return; }
        try {
            const r = await find(q, 12);
            if (my !== seq) return;
            status.textContent = r.n === 0 ? ui.none : r.n === 1 ? ui.one : ui.many.replace("{n}", r.n);
            list.innerHTML = r.html;
            if (!r.n) { ideas(); missTimer = setTimeout(() => { if (my === seq) reportMiss(q); }, 1500); }   // only once the visitor stops typing
        } catch (e) {
            if (my === seq) { status.textContent = ui.error; list.innerHTML = ""; }
        }
    }
    function show(q) {
        if (!box) build();
        lastFocus = document.activeElement;
        box.hidden = false;
        document.body.classList.add("ss-open");
        if (typeof q === "string" && q) input.value = q;
        input.focus();
        input.select();
        if (input.value.trim()) run(); else { status.textContent = ""; ideas(); }
        getIndex(mine).catch(() => {});
    }
    function hide() {
        if (!box || box.hidden) return;
        box.hidden = true;
        document.body.classList.remove("ss-open");
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    window.SiteSearch = { open: show, close: hide, find, reportMiss, tokenize, words, preload: () => getIndex(mine), _tokenize: tokenize, _snippet: snippet };
})();
