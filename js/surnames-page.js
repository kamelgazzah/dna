// Page « Family names of Msaken » (surnames_<lang>.html, SmartDNA V0.9.5). Everything runs in the visitor's browser:
// surnames/index.json lists the names published from SmartDNA with their search keys, surnames/cards-NN.json hold the cards
// (16 files, loaded when a card is opened), js/surnames-core.js searches (the same code as SmartDNA). A card opens at
// surnames_<lang>.html#n=<name>. Only a search without result is counted, anonymously (text and language).
import { find, prepare } from "./surnames-core.js";

const root = document.getElementById("surnames");
const LANG = { en: "en", fr: "fr", ar: "ar", cn: "zh", tur: "tr" }[root?.dataset.lang] || "en";
const LOCALE = { en: "en-GB", fr: "fr-FR", ar: "ar-TN", zh: "zh-CN", tr: "tr-TR" }[LANG];
const ORDER = { fr: ["fr", "en", "ar"], en: ["en", "fr", "ar"], ar: ["ar", "fr", "en"], zh: ["en", "fr", "ar"], tr: ["en", "fr", "ar"] }[LANG];

const T = {
  en: { loading: "Loading the names…", none: "No name is published yet: the first cards will come soon.", error: "The names could not be loaded. Please try again later.",
        count: "{n} names", noResult: "No name found for « {q} ».", suggest: "Suggest this name", correct: "Suggest a correction", copy: "Copy the link of the card", copied: "Link copied",
        qsar: "Qsar", writings: "Ways of writing it", related: "Associated names", number: "Estimated number in Msaken", fewer: "fewer than {n}", freq: "Frequency in Msaken",
        about: "Presentation", famous: "Notable people", links: "Links", source: "Source", updated: "Card updated on {d}", estimate: "Estimate from a population list of the city of Msaken, rounded.",
        close: "Close", kinds: { clan: "same wider family", branch: "branch", variant: "other form of the name", other: "" },
        linkKinds: { wikipedia: "Wikipedia", article: "Article", video: "Video", site: "Site", other: "Link" },
        msgName: "Family name to add: {q}\n", msgFix: "Correction for the card « {n} »:\n", all: "All" },
  fr: { loading: "Chargement des noms…", none: "Aucun nom n’est encore publié : les premières fiches arrivent bientôt.", error: "Les noms n’ont pas pu être chargés. Réessayez plus tard.",
        count: "{n} noms", noResult: "Aucun nom trouvé pour « {q} ».", suggest: "Proposer ce nom", correct: "Proposer une correction", copy: "Copier le lien de la fiche", copied: "Lien copié",
        qsar: "Qsar", writings: "Écritures", related: "Noms associés", number: "Nombre estimé à Msaken", fewer: "moins de {n}", freq: "Fréquence à Msaken",
        about: "Présentation", famous: "Personnalités", links: "Liens", source: "Source", updated: "Fiche mise à jour le {d}", estimate: "Estimation à partir d’une liste de population de la ville de Msaken, arrondie.",
        close: "Fermer", kinds: { clan: "même grande famille", branch: "branche", variant: "autre forme du nom", other: "" },
        linkKinds: { wikipedia: "Wikipédia", article: "Article", video: "Vidéo", site: "Site", other: "Lien" },
        msgName: "Nom de famille à ajouter : {q}\n", msgFix: "Correction pour la fiche « {n} » :\n", all: "Tous" },
  ar: { loading: "جارٍ تحميل الألقاب…", none: "لم يُنشر أي لقب بعد: البطاقات الأولى قريبًا.", error: "تعذّر تحميل الألقاب. أعد المحاولة لاحقًا.",
        count: "{n} لقبًا", noResult: "لم يُعثر على أي لقب لـ «{q}».", suggest: "اقترح هذا اللقب", correct: "اقترح تصحيحًا", copy: "نسخ رابط البطاقة", copied: "تم نسخ الرابط",
        qsar: "القصر", writings: "طرق الكتابة", related: "الألقاب المرتبطة", number: "العدد المقدَّر في مساكن", fewer: "أقل من {n}", freq: "التواتر في مساكن",
        about: "تقديم", famous: "شخصيات", links: "روابط", source: "المصدر", updated: "حُدّثت البطاقة في {d}", estimate: "تقدير انطلاقًا من قائمة سكان مدينة مساكن، مقرَّب.",
        close: "إغلاق", kinds: { clan: "نفس العائلة الكبرى", branch: "فرع", variant: "صيغة أخرى للقب", other: "" },
        linkKinds: { wikipedia: "ويكيبيديا", article: "مقال", video: "فيديو", site: "موقع", other: "رابط" },
        msgName: "لقب يُضاف: {q}\n", msgFix: "تصحيح لبطاقة «{n}»:\n", all: "الكل" },
  zh: { loading: "正在加载姓氏…", none: "尚未发布任何姓氏：首批卡片即将上线。", error: "无法加载姓氏，请稍后再试。",
        count: "{n} 个姓氏", noResult: "未找到「{q}」对应的姓氏。", suggest: "推荐此姓氏", correct: "提出更正", copy: "复制卡片链接", copied: "链接已复制",
        qsar: "卡斯尔", writings: "写法", related: "相关姓氏", number: "在马萨肯的估计人数", fewer: "少于 {n}", freq: "在马萨肯的频率",
        about: "简介", famous: "知名人物", links: "链接", source: "来源", updated: "卡片更新于 {d}", estimate: "根据马萨肯市人口名单估计，已取整。",
        close: "关闭", kinds: { clan: "同一大家族", branch: "分支", variant: "姓氏的另一种形式", other: "" },
        linkKinds: { wikipedia: "维基百科", article: "文章", video: "视频", site: "网站", other: "链接" },
        msgName: "需要添加的姓氏：{q}\n", msgFix: "对卡片「{n}」的更正：\n", all: "全部" },
  tr: { loading: "Adlar yükleniyor…", none: "Henüz yayımlanmış ad yok: ilk kartlar yakında.", error: "Adlar yüklenemedi. Lütfen daha sonra tekrar deneyin.",
        count: "{n} ad", noResult: "« {q} » için ad bulunamadı.", suggest: "Bu adı öner", correct: "Düzeltme öner", copy: "Kartın bağlantısını kopyala", copied: "Bağlantı kopyalandı",
        qsar: "Qsar", writings: "Yazılışlar", related: "İlişkili adlar", number: "Msaken’deki tahmini sayı", fewer: "{n} kişiden az", freq: "Msaken’deki sıklık",
        about: "Tanıtım", famous: "Tanınmış kişiler", links: "Bağlantılar", source: "Kaynak", updated: "Kart {d} tarihinde güncellendi", estimate: "Msaken şehrinin bir nüfus listesinden yapılan, yuvarlanmış tahmin.",
        close: "Kapat", kinds: { clan: "aynı geniş aile", branch: "dal", variant: "adın başka bir biçimi", other: "" },
        linkKinds: { wikipedia: "Vikipedi", article: "Makale", video: "Video", site: "Site", other: "Bağlantı" },
        msgName: "Eklenecek soyadı: {q}\n", msgFix: "« {n} » kartı için düzeltme:\n", all: "Tümü" },
}[LANG];

const $ = id => document.getElementById(id);
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));
const num = n => Number(n).toLocaleString(LOCALE);
function el(tag, cls, text) {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  if (text != null) x.textContent = text;
  return x;
}
const pick = o => { for (const l of ORDER) if (o?.[l]) return { text: o[l], lang: l }; return null; };
/** the name as shown: Arabic first on the Arabic page, Latin first elsewhere */
function nameEl(n, cls = "sn-name") {
  const x = el("span", cls);
  const a = el("span", "sn-ar", n.ar); a.dir = "rtl"; a.lang = "ar";
  if (!n.lat) { x.append(a); return x; }
  const l = el("span", "sn-lat", n.lat); l.dir = "ltr";
  if (LANG === "ar") x.append(a, el("span", "sn-sep", " · "), l); else x.append(l, el("span", "sn-sep", " · "), a);
  return x;
}

const BASE_TITLE = document.title;
let index = null;
const shards = new Map();
const bySlug = new Map();
let qsarOn = null;

async function load() {
  const res = $("sn-results");
  try {
    const r = await fetch("surnames/index.json", { cache: "no-cache" });
    if (r.status === 404) { showMsg(T.none); return; }
    if (!r.ok) throw new Error(String(r.status));
    index = prepare(await r.json());
  } catch { showMsg(T.error); return; }
  for (const n of index.names) bySlug.set(n.s, n);
  res.textContent = "";
  browse();
  route();
}
function showMsg(text) {
  $("sn-card").replaceChildren(el("p", "sn-msg", text));
  $("sn-browse").hidden = true;
}

// ---------------------------------------------------------------- search
const input = $("sn-q");
let active = -1, current = [], missTimer = null;
const missed = new Set();
function reportMiss(q) {
  const k = q.trim().toLowerCase();
  if (k.length < 3 || missed.has(k) || !window.siteConfig) return;
  missed.add(k);
  window.siteConfig.then(c => fetch(c.api + "/api/social/search-miss", { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ q: "nom: " + k, lang: root.dataset.lang }), keepalive: true })).catch(() => {});
}
function results() {
  const ul = $("sn-results");
  ul.textContent = "";
  clearTimeout(missTimer);
  const q = input.value.trim();
  active = -1; current = [];
  if (!index || !q) return;
  current = find(index, q, { limit: 12 });
  if (!current.length) {
    const li = el("li", "sn-none");
    li.append(el("span", null, fill(T.noResult, { q })), " ");
    const b = el("button", "btn btn-outline sn-suggest", T.suggest); b.type = "button";
    b.addEventListener("click", () => ask("topic", fill(T.msgName, { q })));
    li.append(b);
    ul.append(li);
    missTimer = setTimeout(() => reportMiss(q), 2000);
    return;
  }
  current.forEach((r, i) => {
    const li = el("li", "sn-hit");
    li.setAttribute("role", "option"); li.id = "sn-hit-" + i;
    li.append(nameEl(r.name));
    const q = r.name.q != null && index.qsars.find(x => x.id === r.name.q);
    if (q) li.append(el("small", "sn-q", (LANG === "ar" ? q.ar : q.lat || q.ar)));
    li.addEventListener("mousedown", e => { e.preventDefault(); open(r.name.s); });
    ul.append(li);
  });
}
function mark() {
  [...$("sn-results").children].forEach((li, i) => li.classList.toggle("on", i === active));
  input.setAttribute("aria-activedescendant", active >= 0 ? "sn-hit-" + active : "");
}
input?.addEventListener("input", results);
input?.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" && current.length) { e.preventDefault(); active = Math.min(active + 1, current.length - 1); mark(); }
  else if (e.key === "ArrowUp" && current.length) { e.preventDefault(); active = Math.max(active - 1, 0); mark(); }
  else if (e.key === "Escape") { input.value = ""; results(); }
});
$("sn-form")?.addEventListener("submit", e => {
  e.preventDefault();
  if (current.length) open(current[Math.max(active, 0)].name.s);
  else if (input.value.trim()) { clearTimeout(missTimer); reportMiss(input.value); }
});
function ask(kind, text) {
  if (window.SdAssistant) window.SdAssistant.open({ kind, text });
}

// ---------------------------------------------------------------- browse
function browse() {
  $("sn-browse").hidden = false;
  $("sn-count").textContent = "· " + fill(T.count, { n: num(index.names.length) });
  const qs = $("sn-qsars");
  qs.textContent = "";
  if (index.qsars.length) {
    const chip = (label, id) => {
      const b = el("button", "sn-chip" + (qsarOn === id ? " on" : ""), label); b.type = "button";
      b.setAttribute("aria-pressed", String(qsarOn === id));
      b.addEventListener("click", () => { qsarOn = id; browse(); });
      qs.append(b);
    };
    chip(T.all, null);
    for (const q of index.qsars) chip(LANG === "ar" ? q.ar : (q.lat || q.ar), q.id);
  }
  const ul = $("sn-all");
  ul.textContent = "";
  const coll = new Intl.Collator(LANG === "ar" ? "ar" : LOCALE);
  const list = index.names.filter(n => qsarOn == null || n.q === qsarOn)
    .sort((a, b) => (LANG === "ar" ? coll.compare(a.ar, b.ar) : coll.compare(a.lat || a.ar, b.lat || b.ar)));
  for (const n of list) {
    const li = el("li");
    const a = el("a"); a.href = "#n=" + encodeURIComponent(n.s);
    a.append(nameEl(n));
    li.append(a);
    ul.append(li);
  }
}

// ---------------------------------------------------------------- card
async function cardOf(n) {
  if (!shards.has(n.c)) {
    shards.set(n.c, fetch(`surnames/cards-${String(n.c).padStart(2, "0")}.json?u=${encodeURIComponent(index.updated || "")}`)
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch(e => { shards.delete(n.c); throw e; }));
  }
  return (await shards.get(n.c))[n.s];
}
function open(slug) {
  if (location.hash !== "#n=" + encodeURIComponent(slug)) location.hash = "n=" + encodeURIComponent(slug);
  else route();
}
function route() {
  const m = location.hash.match(/^#n=(.+)$/);
  const slug = m ? decodeURIComponent(m[1]) : null;
  const box = $("sn-card");
  if (!slug || !bySlug.has(slug)) { box.textContent = ""; document.title = BASE_TITLE; return; }
  $("sn-results").textContent = ""; current = [];
  show(bySlug.get(slug));
}
window.addEventListener("hashchange", () => { if (index) route(); });

async function show(n) {
  const box = $("sn-card");
  box.replaceChildren(el("p", "sn-msg", T.loading));
  let c;
  try { c = await cardOf(n); } catch { box.replaceChildren(el("p", "sn-msg", T.error)); return; }
  if (!c) { box.replaceChildren(el("p", "sn-msg", T.error)); return; }
  const art = el("article", "sn-fiche");
  const head = el("header", "sn-head");
  const h = el("h2"); h.append(nameEl(c, "sn-title"));
  head.append(h);
  if (c.qsar) { const q = el("p", "sn-qsar"); q.append(el("b", null, T.qsar + " : "), nameEl(c.qsar)); head.append(q); }
  const x = el("button", "sn-close", "✕"); x.type = "button"; x.setAttribute("aria-label", T.close);
  x.addEventListener("click", () => { history.replaceState(null, "", location.pathname + location.search); route(); });
  head.append(x);
  art.append(head);

  const facts = el("dl", "sn-facts");
  const fact = (dt, dd) => { facts.append(el("dt", null, dt)); const d = el("dd"); d.append(dd); facts.append(d); };
  if (c.n?.est) fact(T.number, c.n.est.lt ? fill(T.fewer, { n: c.n.est.lt }) : "≈ " + num(c.n.est.n));
  if (c.n?.freq != null) fact(T.freq, c.n.freq.toLocaleString(LOCALE) + " ‰");
  if (c.w?.ar?.length || c.w?.lat?.length) {
    const w = el("span", "sn-writings");
    for (const s of c.w.ar || []) { const t = el("span", "sn-w", s); t.dir = "rtl"; t.lang = "ar"; w.append(t); }
    for (const s of c.w.lat || []) { const t = el("span", "sn-w", s); t.dir = "ltr"; w.append(t); }
    fact(T.writings, w);
  }
  if (facts.children.length) art.append(facts);
  if (c.n?.est || c.n?.freq != null) {
    const src = pick(index.source?.text);
    art.append(el("p", "sn-note", T.estimate + (src ? ` ${T.source} : ${src.text}` : "") + (index.source?.refYear ? ` (${index.source.refYear})` : "")));
  }
  const about = pick(c.about);
  if (about) {
    const s = el("section", "sn-sec"); s.append(el("h3", null, T.about));
    for (const para of about.text.split(/\n+/)) { const p = el("p", null, para); p.lang = about.lang; p.dir = about.lang === "ar" ? "rtl" : "ltr"; s.append(p); }
    art.append(s);
  }
  if (c.rel?.length) {
    const s = el("section", "sn-sec"); s.append(el("h3", null, T.related));
    const ul = el("ul", "sn-rel");
    for (const r of c.rel) {
      const li = el("li"); const a = el("a"); a.href = "#n=" + encodeURIComponent(r.s); a.append(nameEl(r));
      li.append(a);
      if (T.kinds[r.kind]) li.append(el("small", null, " · " + T.kinds[r.kind]));
      ul.append(li);
    }
    s.append(ul); art.append(s);
  }
  if (c.famous?.length) {
    const s = el("section", "sn-sec"); s.append(el("h3", null, T.famous));
    const ul = el("ul", "sn-famous");
    for (const f of c.famous) {
      const li = el("li");
      li.append(nameEl({ ar: f.ar || f.lat, lat: f.ar ? f.lat : "" }));
      if (f.years) li.append(el("span", "sn-years", ` (${f.years})`));
      const note = pick(f.note);
      if (note) { const p = el("span", "sn-fnote", " — " + note.text); p.lang = note.lang; li.append(p); }
      if (f.url) { const a = el("a", "sn-src", T.source + " ↗"); a.href = f.url; a.target = "_blank"; a.rel = "noopener noreferrer"; li.append(" ", a); }
      ul.append(li);
    }
    s.append(ul); art.append(s);
  }
  if (c.links?.length) {
    const s = el("section", "sn-sec"); s.append(el("h3", null, T.links));
    const ul = el("ul", "sn-links");
    for (const l of c.links) {
      const li = el("li"); const a = el("a", null, l.label || l.url); a.href = l.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      li.append(el("span", "sn-kind", (T.linkKinds[l.kind] || T.linkKinds.other) + " : "), a);
      ul.append(li);
    }
    s.append(ul); art.append(s);
  }
  const foot = el("footer", "sn-foot");
  if (c.upd) foot.append(el("small", null, fill(T.updated, { d: new Date(c.upd + "T12:00:00").toLocaleDateString(LOCALE, { dateStyle: "long" }) })));
  const cp = el("button", "btn btn-outline sn-copy", "🔗 " + T.copy); cp.type = "button";
  cp.addEventListener("click", () => {
    navigator.clipboard?.writeText(location.href).then(() => { cp.textContent = "✓ " + T.copied; setTimeout(() => { cp.textContent = "🔗 " + T.copy; }, 2000); }).catch(() => {});
  });
  const fix = el("button", "btn btn-outline sn-fix", "✎ " + T.correct); fix.type = "button";
  fix.addEventListener("click", () => ask("correction", fill(T.msgFix, { n: c.lat ? `${c.lat} · ${c.ar}` : c.ar })));
  foot.append(cp, fix);
  art.append(foot);
  box.replaceChildren(art);
  document.title = `${LANG === "ar" ? c.ar : c.lat || c.ar} — ${BASE_TITLE}`;
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

load();
