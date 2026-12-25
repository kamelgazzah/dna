/* Kamel El Gazzah — site scripts (no dependencies) */
document.documentElement.classList.add("js");

const LANGS = [
    { code: "en", suffix: "en", label: "English", short: "EN" },
    { code: "fr", suffix: "fr", label: "Français", short: "FR" },
    { code: "ar", suffix: "ar", label: "العربية", short: "AR" },
    { code: "zh", suffix: "cn", label: "中文", short: "中文" },
    { code: "tr", suffix: "tur", label: "Türkçe", short: "TR" }
];
/* Languages of a few pages only (an article translated into Russian): <family>_<suffix>.html exists for the families
   listed; elsewhere the links of such a page lead to the English version. */
const EXTRA_LANGS = [{ code: "ru", suffix: "ru", label: "Русский", short: "RU", families: ["msaken_khorasan"] }];
const ALL_LANGS = LANGS.concat(EXTRA_LANGS);

/* Pages that exist in every language: <family>_<suffix>.html.
   For BARE_EN families the English version has no suffix (index.html, j_l192.html, ...). */
const LOCALIZED_FAMILIES = ["index", "intro", "search", "salar", "ijbic_paper_msaken", "j_l192", "jl192_map", "privacy",
    "ftdna_projects", "dna_tests", "scientific_articles", "my_articles", "stories", "smartdna", "predict", "surnames", "msaken_khorasan"];

/* « Resources » menu: replaces the J-L192 links item of the page's <nav> (pages managed from SmartDNA) */
const RESOURCES = {
    label: { en: "Resources", fr: "Ressources", ar: "مصادر", zh: "资源", tr: "Kaynaklar" },
    pages: [
        { family: "j_l192", en: "J-L192 links", fr: "Liens J-L192", ar: "روابط J-L192", zh: "J-L192 链接", tr: "J-L192 bağlantıları" },
        { family: "ftdna_projects", en: "FamilyTreeDNA projects", fr: "Projets FamilyTreeDNA", ar: "مشاريع FamilyTreeDNA", zh: "FamilyTreeDNA 项目", tr: "FamilyTreeDNA projeleri" },
        { family: "dna_tests", en: "DNA testing companies", fr: "Sociétés de tests ADN", ar: "شركات اختبار الحمض النووي", zh: "DNA 检测公司", tr: "DNA testi şirketleri" },
        { family: "scientific_articles", en: "Scientific articles", fr: "Articles scientifiques", ar: "مقالات علمية", zh: "科学论文", tr: "Bilimsel makaleler" },
        { family: "my_articles", en: "My articles", fr: "Mes articles", ar: "مقالاتي", zh: "我的文章", tr: "Makalelerim" },
        { family: "stories", en: "Stories", fr: "Récits", ar: "روايات", zh: "故事", tr: "Hikâyeler" },
        { family: "predict", en: "Haplogroup prediction (STR)", fr: "Prédiction d’haplogroupe (STR)", ar: "التنبؤ بالمجموعة الفردانية (STR)", zh: "单倍群预测（STR）", tr: "Haplogrup tahmini (STR)" },
        { family: "surnames", en: "Family names of Msaken", fr: "Noms de famille de Msaken", ar: "ألقاب مساكن", zh: "马萨肯的姓氏", tr: "Msaken’in soyadları" }
    ]
};
const BARE_EN = ["index", "ijbic_paper_msaken", "j_l192", "jl192_map", "privacy"];

const UI = {
    en: { search: "Search the site", privacy: "Privacy", home: "Home", menu: "Menu", language: "Language", contact: "Contact", top: "Back to top", title: "Kamel El Gazzah", sub: "Msaken · J-SK1382 / J-L192 · Y-DNA" },
    fr: { search: "Rechercher dans le site", privacy: "Confidentialité", home: "Accueil", menu: "Menu", language: "Langue", contact: "Contact", top: "Haut de page", title: "Kamel El Gazzah", sub: "Msaken · J-SK1382 / J-L192 · ADN-Y" },
    ar: { search: "ابحث في الموقع", privacy: "الخصوصية", home: "الرئيسية", menu: "القائمة", language: "اللغة", contact: "تواصل", top: "إلى الأعلى", title: "كمال القزاح", sub: "مساكن · J-SK1382 / J-L192 · الكروموسوم Y" },
    zh: { search: "搜索本站", privacy: "隐私政策", home: "首页", menu: "菜单", language: "语言", contact: "联系", top: "返回顶部", title: "Kamel El Gazzah", sub: "马萨肯 · J-SK1382 / J-L192 · Y-DNA" },
    tr: { search: "Sitede ara", privacy: "Gizlilik", home: "Ana sayfa", menu: "Menü", language: "Dil", contact: "İletişim", top: "Yukarı", title: "Kamel El Gazzah", sub: "Msaken · J-SK1382 / J-L192 · Y-DNA" },
    ru: { search: "Поиск по сайту", privacy: "Конфиденциальность", home: "Главная", menu: "Меню", language: "Язык", contact: "Контакты", top: "Наверх", title: "Kamel El Gazzah", sub: "Мсакен · J-SK1382 / J-L192 · Y-ДНК" }
};

/* Home icon: a house whose door is a DNA double helix (unique gradient id per instance) */
let homeIconCount = 0;
// Web fonts loaded without blocking the page: Google Fonts does not answer from mainland China, the system fonts of
// styles.css (--font-*) are used until they arrive, or for good when they do not.
(function loadWebFonts() {
    if (document.getElementById("webFonts")) return;
    const l = document.createElement("link");
    l.id = "webFonts"; l.rel = "stylesheet"; l.media = "print";
    l.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap";
    l.onload = () => { l.media = "all"; };
    (document.head || document.documentElement).appendChild(l);
})();

function homeIcon() {
    const id = "homeGrad" + (++homeIconCount);
    return `<svg class="home-ico" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <defs><linearGradient id="${id}" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#f3d08a"/><stop offset="1" stop-color="#5eead4"/></linearGradient></defs>
        <path class="home-roof" d="M2.8 11.4 12 3.6l9.2 7.8" stroke="url(#${id})" stroke-width="1.9"/>
        <path class="home-walls" d="M5.4 9.6v9.2c0 .9.7 1.6 1.6 1.6h10c.9 0 1.6-.7 1.6-1.6V9.6" stroke="url(#${id})" stroke-width="1.9"/>
        <g class="home-helix" stroke-width="1.5">
            <path d="M10.1 11.6c0 1.7 3.8 1.7 3.8 3.4s-3.8 1.7-3.8 3.4" stroke="#5eead4"/>
            <path d="M13.9 11.6c0 1.7-3.8 1.7-3.8 3.4s3.8 1.7 3.8 3.4" stroke="#f3d08a"/>
        </g>
    </svg>`;
}

/* V0.9.6 pages of the family names: noms/<name>_<lang>.html, with <base href="../"> (the addresses of the site stay those of
   its root). Their key for the counts and comments: « noms-<name>_<lang>.html » (a key has no « / »). */
const IN_NOMS = /\/noms\/[^/]+$/.test(location.pathname);
window.sitePageKey = () => (IN_NOMS ? "noms-" : "") + (location.pathname.split("/").pop() || "index.html");
/* with a <base>, a link « #x » would open the root of the site: it stays on the page */
if (IN_NOMS) document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    history.replaceState(null, "", location.pathname + location.search + (id ? "#" + id : ""));
    const t = id && document.getElementById(id);
    if (t) { t.scrollIntoView(); if (t.tabIndex < 0 && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
});

function currentPage() {
    const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    return file || "index.html";
}

function pageInfo() {
    const file = currentPage();
    const m = file.match(/^(.+?)(?:_(en|fr|ar|cn|tur|ru))?\.html$/);
    let family = m ? m[1] : null;
    let suffix = m && m[2] ? m[2] : null;
    if (family && IN_NOMS) family = "noms/" + family;                  // V0.9.6 the same name in the other language
    else if (family && !LOCALIZED_FAMILIES.includes(family)) family = null;
    if (!suffix) {
        const htmlLang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
        const found = ALL_LANGS.find(l => l.code === htmlLang || l.suffix === htmlLang);
        suffix = found ? found.suffix : "en";
    }
    const lang = ALL_LANGS.find(l => l.suffix === suffix) || LANGS[0];
    return { file, family, lang };
}

function urlFor(family, lang) {
    const fam = family || "index";
    if (lang.families && !lang.families.includes(fam)) lang = LANGS[0];     // page not translated into that language
    if (lang.suffix === "en" && BARE_EN.includes(fam)) return `${fam}.html`;
    return `${fam}_${lang.suffix}.html`;
}

const menu = () => {
    if (window.__menuLoaded) return;          // safe if called twice
    window.__menuLoaded = true;
    const host = document.getElementById("header");
    if (!host) return;
    fetch("header.html")
        .then(r => r.text())
        .then(html => {
            host.innerHTML = html;
            buildHeader();
        })
        .catch(err => console.error("Erreur chargement du header :", err));
};

/* Settings published from SmartDNA (Administration → Site public → Connexion): address of the API used by the site.
   Moving the API to another host = change it there, nothing to edit here. Same promise as js/track.js. */
const DEFAULT_API = "https://ydna.onrender.com";
window.siteConfig = window.siteConfig || fetch("site-config.json", { cache: "no-cache" })
    .then(r => (r.ok ? r.json() : {})).catch(() => ({}))
    .then(c => ({ ...c, api: String((c && c.api) || DEFAULT_API).replace(/\/+$/, "") }))
    // site opened locally (localhost / 127.0.0.1): the local SmartDNA ("localApi" in site-config.json, default port 3001)
    .then(c => (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? { ...c, api: String(c.localApi || "http://localhost:3001").replace(/\/+$/, "") } : c));

const SMARTDNA_TIP = { en: "SmartDNA, the members’ space: why register", fr: "SmartDNA, l’espace des membres : pourquoi s’inscrire", ar: "SmartDNA، فضاء الأعضاء: لماذا تسجّل", zh: "SmartDNA 会员空间：为什么要注册", tr: "SmartDNA üye alanı: neden kayıt olmalı" };

/* Links to the app (data-app-link="/signup"…): address from site-config.json ("app", else "api") */
function initAppLinks() {
    const links = document.querySelectorAll("[data-app-link]");
    if (!links.length) return;
    window.siteConfig.then(c => {
        const base = String(c.app || c.api).replace(/\/+$/, "");
        links.forEach(a => { a.href = base + a.getAttribute("data-app-link"); });
    });
}

const VIEWS = { en: "views", fr: "vues", ar: "مشاهدة", zh: "次浏览", tr: "görüntülenme" };

/* Under the brand: views of this page (all its languages) · version and date of the site (version.json, written by the
   GitHub Action at each deployment; absent in a local copy → nothing shown) */
function initSiteMeta(info) {
    const box = document.querySelector(".brand-text");
    if (!box) return;
    const code = info.lang.code;
    const meta = document.createElement("span");
    meta.className = "site-meta";
    const parts = { views: "", version: "" };
    const render = () => { meta.textContent = [parts.views, parts.version].filter(Boolean).join(" · "); meta.hidden = !meta.textContent; };
    box.appendChild(meta);
    render();
    fetch("version.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : null)).then(v => {
        if (!v || !v.version) return;
        const d = v.date ? new Date(v.date + "T12:00:00Z").toLocaleDateString(code) : "";
        parts.version = [v.version, d].filter(Boolean).join(" · ");
        render();
    }).catch(() => { });
    const page = window.sitePageKey();
    window.siteConfig.then(c => fetch(c.api + "/api/visits/count?page=" + encodeURIComponent(page)))
        .then(r => (r.ok ? r.json() : null)).then(d => {
            if (!d || typeof d.views !== "number") return;
            parts.views = "👁 " + d.views.toLocaleString(code) + " " + (VIEWS[code] || VIEWS.en);
            render();
        }).catch(() => { });
}

function buildHeader() {
    const info = pageInfo();
    const ui = UI[info.lang.code] || UI.en;

    // Brand: link to the home page of the current language
    const brand = document.getElementById("brandLink");
    if (brand) brand.href = urlFor("index", info.lang);
    const title = document.querySelector(".site-title");
    const sub = document.querySelector(".brand-sub");
    if (title) title.textContent = ui.title;
    if (sub) sub.textContent = ui.sub;
    initSiteMeta(info);
    // SmartDNA button: page explaining the members' space, in the current language
    const sdb = document.getElementById("smartdnaBtn");
    if (sdb) { sdb.href = urlFor("smartdna", info.lang); sdb.title = SMARTDNA_TIP[info.lang.code] || SMARTDNA_TIP.en; }
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const k = el.getAttribute("data-i18n");
        if (ui[k]) el.textContent = ui[k];
    });

    // Page links: copied from the page's own <nav>
    const pageNav = document.querySelector("body > nav");
    const mainNav = document.getElementById("mainNav");
    const mobileNav = document.getElementById("mobileNav");
    const pageUl = pageNav && pageNav.querySelector("ul");
    [mainNav, mobileNav].forEach(n => {
        if (n) n.appendChild(pageUl ? pageUl.cloneNode(true) : document.createElement("ul"));
    });
    if (mainNav) addResourcesGroup(mainNav.querySelector("ul"), info, false);
    if (mobileNav) addResourcesGroup(mobileNav.querySelector("ul"), info, true);

    // Home link (home page of the current language): first item of both menus + icon button on mobile
    const homeHref = urlFor("index", info.lang);
    const onHome = info.family === "index";
    const makeHome = (cls, withLabel) => {
        const a = document.createElement("a");
        a.href = homeHref;
        a.className = cls + (onHome ? " active" : "");
        a.title = ui.home;
        a.setAttribute("aria-label", ui.home);
        if (onHome) a.setAttribute("aria-current", "page");
        a.innerHTML = homeIcon() + (withLabel ? `<span class="label">${ui.home}</span>` : "");
        return a;
    };
    [mainNav, mobileNav].forEach(n => {
        const ul = n && n.querySelector("ul");
        if (!ul) return;
        const li = document.createElement("li");
        li.className = "nav-home";
        li.appendChild(makeHome("home-link", true));
        ul.prepend(li);
    });
    const slot = document.getElementById("homeBtnSlot");
    if (slot) slot.replaceWith(makeHome("home-btn", false));
    document.querySelectorAll("#mainNav a, #mobileNav a").forEach(a => {
        const target = (a.getAttribute("href") || "").split("/").pop().toLowerCase();
        if (target === info.file) {
            a.classList.add("active");
            a.setAttribute("aria-current", "page");
        }
    });
    const active = mainNav && mainNav.querySelector("a.active");
    if (active && active.scrollIntoView) {
        const ul = mainNav.querySelector("ul");
        if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = active.offsetLeft - 40;
    }

    // Language links: same page in the other language when it exists
    document.getElementById("langCurrent").textContent = info.lang.short;
    const desk = document.querySelector("[data-lang-list]");
    const mob = document.querySelector("[data-lang-list-mobile]");
    ALL_LANGS.filter(l => !l.families || l.families.includes(info.family)).forEach(l => {
        const href = urlFor(info.family, l);
        const current = l.code === info.lang.code && (info.family || info.file === "index.html");
        if (desk) {
            const li = document.createElement("li");
            li.innerHTML = `<a href="${href}" hreflang="${l.code}" lang="${l.code}"${current ? ' aria-current="true"' : ""}>${l.label}<span class="code">${l.short}</span></a>`;
            desk.appendChild(li);
        }
        if (mob) {
            const a = document.createElement("a");
            a.href = href; a.hreflang = l.code; a.lang = l.code; a.textContent = l.label;
            if (current) a.setAttribute("aria-current", "true");
            mob.appendChild(a);
        }
    });

    // Remember an explicit language choice (used by the redirect on English pages)
    document.querySelectorAll("[data-lang-list] a, [data-lang-list-mobile] a").forEach(a => {
        a.addEventListener("click", () => {
            const l = ALL_LANGS.find(x => x.code === a.getAttribute("hreflang"));
            if (l) { try { localStorage.setItem("langPref", l.suffix); } catch (e) { } }
        });
    });

    // Footer: link to the privacy page of the current language
    const footer = document.querySelector("body > footer");
    if (footer && !footer.querySelector(".privacy-link")) {
        const href = urlFor("privacy", info.lang);
        const aboutBtn = footer.querySelector(".link-btn");
        const link = '<a class="privacy-link" href="' + href + '">' + ui.privacy + '</a>';
        if (aboutBtn) aboutBtn.insertAdjacentHTML("afterend", " · " + link);
        else footer.insertAdjacentHTML("beforeend", '<p class="footer-privacy">' + link + '</p>');
    }

    initLangDropdown();
    initResourcesMenu();
    initSearch(ui);
    initHamburger();
    initScrollEffects(ui);
}

/* Site search: js/search.js (+ MiniSearch) is loaded on first use — button in the header, « / » or Ctrl+K */
let searchLoading = null;
function openSearch() {
    if (!searchLoading) searchLoading = new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "js/search.js?v=2";
        s.onload = res; s.onerror = () => { searchLoading = null; rej(); };
        document.head.appendChild(s);
    });
    searchLoading.then(() => window.SiteSearch && window.SiteSearch.open()).catch(() => {});
}
function initSearch(ui) {
    const btn = document.getElementById("searchBtn");
    if (!btn) return;
    btn.setAttribute("aria-label", ui.search);
    btn.title = ui.search + "  ( / )";
    btn.addEventListener("click", openSearch);
    document.addEventListener("keydown", e => {
        const t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
        if ((e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
            e.preventDefault();
            openSearch();
        }
    });
}

/* « Resources » group: a drop-down on the desktop row, an always-open sub-list in the mobile drawer */
function addResourcesGroup(ul, info, mobile) {
    if (!ul) return;
    const code = info.lang.code;
    const label = RESOURCES.label[code] || RESOURCES.label.en;
    const old = [...ul.children].find(li => {
        const a = li.querySelector("a");
        return a && /^j_l192(_[a-z]+)?\.html$/i.test((a.getAttribute("href") || "").split("/").pop());
    });
    const g = document.createElement("li");
    g.className = "nav-group";
    const sub = document.createElement("ul");
    sub.className = "nav-sub";
    let inGroup = false;
    RESOURCES.pages.forEach(p => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = urlFor(p.family, info.lang);
        a.textContent = p[code] || p.en;
        li.appendChild(a);
        sub.appendChild(li);
        if (p.family === info.family) inGroup = true;
    });
    if (mobile) {
        const t = document.createElement("span");
        t.className = "nav-group-title";
        t.textContent = label;
        g.append(t, sub);
    } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nav-group-btn" + (inGroup ? " active" : "");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-haspopup", "true");
        btn.innerHTML = '<span></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>';
        btn.firstChild.textContent = label;
        sub.hidden = true;
        g.append(btn, sub);
    }
    if (old) old.replaceWith(g); else ul.appendChild(g);
}

function initResourcesMenu() {
    const g = document.querySelector("#mainNav .nav-group");
    if (!g) return;
    const btn = g.querySelector(".nav-group-btn");
    const sub = g.querySelector(".nav-sub");
    // The nav row scrolls sideways and the header uses backdrop-filter: the pop-up lives in <body>
    sub.classList.add("res-pop");
    sub.id = "resourcesMenu";
    btn.setAttribute("aria-controls", sub.id);
    document.body.appendChild(sub);
    const place = () => {
        const r = btn.getBoundingClientRect();
        sub.style.top = Math.round(r.bottom + 8) + "px";
        if (document.documentElement.dir === "rtl") { sub.style.right = Math.round(innerWidth - r.right) + "px"; sub.style.left = "auto"; }
        else { sub.style.left = Math.round(r.left) + "px"; sub.style.right = "auto"; }
    };
    const set = open => {
        if (open) place();
        sub.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", e => {
        e.stopPropagation();
        set(sub.hidden);
        if (!sub.hidden) { const a = sub.querySelector("a"); if (a && e.detail === 0) a.focus(); }
    });
    document.addEventListener("click", e => { if (!sub.hidden && !sub.contains(e.target)) set(false); });
    document.addEventListener("keydown", e => {
        if (sub.hidden) return;
        if (e.key === "Escape") { set(false); btn.focus(); return; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            const links = [...sub.querySelectorAll("a")];
            const i = links.indexOf(document.activeElement);
            const next = e.key === "ArrowDown" ? (i + 1) % links.length : (i <= 0 ? links.length - 1 : i - 1);
            links[next].focus();
            e.preventDefault();
        }
    });
    sub.addEventListener("focusout", e => { if (!sub.contains(e.relatedTarget) && e.relatedTarget !== btn) set(false); });
    window.addEventListener("resize", () => set(false));
    window.addEventListener("scroll", () => { if (!sub.hidden) place(); }, { passive: true });
    const row = btn.closest("ul");
    if (row) row.addEventListener("scroll", () => set(false), { passive: true });
}

function initLangDropdown() {
    const sw = document.getElementById("langSwitch");
    const btn = document.getElementById("langBtn");
    if (!sw || !btn) return;
    const close = () => { sw.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", e => {
        e.stopPropagation();
        const open = sw.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", e => { if (!sw.contains(e.target)) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}

function initHamburger() {
    const burger = document.getElementById("hamburger");
    const panel = document.getElementById("mobileMenu");
    if (!burger || !panel) return;
    // The header uses backdrop-filter, which would trap a fixed child: move the drawer to <body>
    document.body.appendChild(panel);

    const setOpen = open => {
        burger.classList.toggle("active", open);
        panel.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
        burger.setAttribute("aria-expanded", String(open));
    };
    burger.addEventListener("click", e => {
        e.stopPropagation();
        setOpen(!panel.classList.contains("open"));
    });
    panel.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth > 1100) setOpen(false); });
}

function initScrollEffects(ui) {
    const header = document.getElementById("siteHeader");
    const article = document.querySelector("article");
    let bar = null;
    if (article) {
        bar = document.createElement("div");
        bar.className = "read-progress";
        document.body.appendChild(bar);
    }
    const topBtn = document.createElement("button");
    topBtn.className = "to-top";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", ui.top);
    topBtn.title = ui.top;
    topBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(topBtn);

    let ticking = false;
    const update = () => {
        const y = window.scrollY;
        if (header) header.classList.toggle("is-scrolled", y > 8);
        topBtn.classList.toggle("show", y > 600);
        if (bar && article) {
            const start = article.offsetTop - window.innerHeight * 0.2;
            const end = article.offsetTop + article.offsetHeight - window.innerHeight;
            const p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
            bar.style.transform = `scaleX(${p})`;
        }
        ticking = false;
    };
    window.addEventListener("scroll", () => {
        if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
    const els = document.querySelectorAll(".reveal, .reveal-stagger");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(el => io.observe(el));
}

/* ---------- "About the project" dialog (home) ---------- */
function initAboutDialog() {
    const dlg = document.getElementById("aboutDialog");
    if (!dlg) return;
    const open = () => {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
    };
    const close = () => {
        if (typeof dlg.close === "function") dlg.close();
        else dlg.removeAttribute("open");
    };
    document.querySelectorAll("[data-open-about]").forEach(b => b.addEventListener("click", open));
    dlg.querySelectorAll("[data-close-about]").forEach(b => b.addEventListener("click", close));
    dlg.addEventListener("click", e => { if (e.target === dlg) close(); });   // click on backdrop
    if (location.hash === "#about") open();                                    // shareable link: index.html#about
}

document.addEventListener("DOMContentLoaded", () => {
    initReveal();
    initAboutDialog();
    initAppLinks();
    // V0.8.19: share, reactions and comments at the bottom of the page (js/social.js)
    if ((document.getElementById("content") || document.querySelector("main")) && !document.querySelector("script[src^='js/social.js']")) {
        const s = document.createElement("script");
        s.src = "js/social.js?v=8"; s.defer = true;
        document.body.appendChild(s);
    }
    // V0.8.38: search assistant (button at the bottom of every page): js/assistant.js + assistant.css
    if (!document.querySelector("script[src^='js/assistant.js']")) {
        const a = document.createElement("script");
        a.src = "js/assistant.js?v=2"; a.defer = true;
        document.body.appendChild(a);
    }
    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
});
