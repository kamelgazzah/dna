// SmartDNA V0.9.6 — the card of a family name of Msaken as HTML (escaped text only), the same on the search page of the public
// site (surnames_<lang>.html, js/surnames-page.js) and on the page of each name (noms/<name>_<lang>.html, made by SmartDNA at
// the publication). Published as js/surnames-card.js. No dependency, no DOM: runs in a browser and in Node.
//
// Genetic data (V0.9.6): only the paternal lineages of testers of the name who accepted the publication (members « public »
// with a dated consent), a lineage from 3 testers on, its modal haplotype from 5 on; never a kit, a person or a value of one
// tester.

export const LANGS = ["en", "fr", "ar", "zh", "tr"];
/** the suffix of the site pages of a language (surnames_cn.html…) */
export const SUFFIX = { en: "en", fr: "fr", ar: "ar", zh: "cn", tr: "tur" };
export const LOCALES = { en: "en-GB", fr: "fr-FR", ar: "ar-TN", zh: "zh-CN", tr: "tr-TR" };
const ORDER = { fr: ["fr", "en", "ar"], en: ["en", "fr", "ar"], ar: ["ar", "fr", "en"], zh: ["en", "fr", "ar"], tr: ["en", "fr", "ar"] };
/** the page of a name, from the root of the site */
export const namePage = (slug, lang) => `noms/${slug}_${SUFFIX[lang] || "en"}.html`;

export const CARD_LABELS = {
  en: { qsar: "Qsar", writings: "Ways of writing it", related: "Associated names", number: "Estimated number in Msaken", fewer: "fewer than {n}", freq: "Frequency in Msaken",
        about: "Presentation", famous: "Notable people", links: "Links", source: "Source", updated: "Card updated on {d}", estimate: "Estimate from a population list of the city of Msaken, rounded.",
        kinds: { clan: "same wider family", branch: "branch", variant: "other form of the name", other: "" },
        linkKinds: { wikipedia: "Wikipedia", article: "Article", video: "Video", site: "Site", other: "Link" },
        gen: "Paternal lineages (Y-DNA)", testers: "{n} testers", modal: "Modal haplotype ({n} markers)", marker: "Marker", value: "Value",
        others: "Other testers of this name belong to other lineages.",
        genNote: "Lineages of testers of this name who accepted the publication: a lineage is given from 3 testers on, its modal haplotype (the most frequent value of each marker) from 5 on. One name can gather families of different origins; only a test tells your own lineage.",
        title: "{name} — family name of Msaken", desc: "{name}: family name of Msaken (Tunisia) — ways of writing it, qsar, associated names, estimated number{gen}.", descGen: ", paternal lineage {hg}",
        all: "All the family names of Msaken", search: "Search another name" },
  fr: { qsar: "Qsar", writings: "Écritures", related: "Noms associés", number: "Nombre estimé à Msaken", fewer: "moins de {n}", freq: "Fréquence à Msaken",
        about: "Présentation", famous: "Personnalités", links: "Liens", source: "Source", updated: "Fiche mise à jour le {d}", estimate: "Estimation à partir d’une liste de population de la ville de Msaken, arrondie.",
        kinds: { clan: "même grande famille", branch: "branche", variant: "autre forme du nom", other: "" },
        linkKinds: { wikipedia: "Wikipédia", article: "Article", video: "Vidéo", site: "Site", other: "Lien" },
        gen: "Lignées paternelles (ADN-Y)", testers: "{n} testeurs", modal: "Haplotype modal ({n} marqueurs)", marker: "Marqueur", value: "Valeur",
        others: "D’autres testeurs de ce nom relèvent d’autres lignées.",
        genNote: "Lignées de testeurs de ce nom qui ont accepté la publication : une lignée est indiquée à partir de 3 testeurs, son haplotype modal (valeur la plus fréquente de chaque marqueur) à partir de 5. Un même nom peut réunir des familles d’origines différentes ; seul un test dit votre propre lignée.",
        title: "{name} — nom de famille de Msaken", desc: "{name} : nom de famille de Msaken (Tunisie) — écritures, qsar, noms associés, nombre estimé{gen}.", descGen: ", lignée paternelle {hg}",
        all: "Tous les noms de famille de Msaken", search: "Chercher un autre nom" },
  ar: { qsar: "القصر", writings: "طرق الكتابة", related: "الألقاب المرتبطة", number: "العدد المقدَّر في مساكن", fewer: "أقل من {n}", freq: "التواتر في مساكن",
        about: "تقديم", famous: "شخصيات", links: "روابط", source: "المصدر", updated: "حُدّثت البطاقة في {d}", estimate: "تقدير انطلاقًا من قائمة سكان مدينة مساكن، مقرَّب.",
        kinds: { clan: "نفس العائلة الكبرى", branch: "فرع", variant: "صيغة أخرى للقب", other: "" },
        linkKinds: { wikipedia: "ويكيبيديا", article: "مقال", video: "فيديو", site: "موقع", other: "رابط" },
        gen: "السلالات الأبوية (الحمض النووي Y)", testers: "{n} مختبَرين", modal: "النمط الفرداني الغالب ({n} واسمات)", marker: "الواسم", value: "القيمة",
        others: "ينتمي مختبَرون آخرون يحملون هذا اللقب إلى سلالات أخرى.",
        genNote: "سلالات مختبَرين يحملون هذا اللقب وقبلوا النشر: لا تُذكر سلالة إلا ابتداءً من 3 مختبَرين، ولا نمطها الفرداني الغالب (القيمة الأكثر تواترًا لكل واسم) إلا ابتداءً من 5. قد يجمع اللقب الواحد عائلات من أصول مختلفة؛ ولا يحدّد سلالتك إلا اختبار.",
        title: "{name} — لقب من مساكن", desc: "{name}: لقب عائلي من مساكن (تونس) — طرق الكتابة، القصر، الألقاب المرتبطة، العدد المقدَّر{gen}.", descGen: "، السلالة الأبوية {hg}",
        all: "كل الألقاب العائلية في مساكن", search: "ابحث عن لقب آخر" },
  zh: { qsar: "卡斯尔", writings: "写法", related: "相关姓氏", number: "在马萨肯的估计人数", fewer: "少于 {n}", freq: "在马萨肯的频率",
        about: "简介", famous: "知名人物", links: "链接", source: "来源", updated: "卡片更新于 {d}", estimate: "根据马萨肯市人口名单估计，已取整。",
        kinds: { clan: "同一大家族", branch: "分支", variant: "姓氏的另一种形式", other: "" },
        linkKinds: { wikipedia: "维基百科", article: "文章", video: "视频", site: "网站", other: "链接" },
        gen: "父系世系（Y-DNA）", testers: "{n} 位检测者", modal: "众数单倍型（{n} 个标记）", marker: "标记", value: "数值",
        others: "此姓氏的其他检测者属于其他世系。",
        genNote: "同意公开的此姓氏检测者的世系：至少 3 位检测者才列出一个世系，至少 5 位才列出其众数单倍型（每个标记最常见的数值）。同一姓氏可能包含不同来源的家族；只有检测才能确定您自己的世系。",
        title: "{name} — 马萨肯的姓氏", desc: "{name}：马萨肯（突尼斯）的姓氏 — 写法、卡斯尔、相关姓氏、估计人数{gen}。", descGen: "，父系世系 {hg}",
        all: "马萨肯的所有姓氏", search: "搜索其他姓氏" },
  tr: { qsar: "Qsar", writings: "Yazılışlar", related: "İlişkili adlar", number: "Msaken’deki tahmini sayı", fewer: "{n} kişiden az", freq: "Msaken’deki sıklık",
        about: "Tanıtım", famous: "Tanınmış kişiler", links: "Bağlantılar", source: "Kaynak", updated: "Kart {d} tarihinde güncellendi", estimate: "Msaken şehrinin bir nüfus listesinden yapılan, yuvarlanmış tahmin.",
        kinds: { clan: "aynı geniş aile", branch: "dal", variant: "adın başka bir biçimi", other: "" },
        linkKinds: { wikipedia: "Vikipedi", article: "Makale", video: "Video", site: "Site", other: "Bağlantı" },
        gen: "Baba soy hatları (Y-DNA)", testers: "{n} test yaptıran", modal: "Modal haplotip ({n} belirteç)", marker: "Belirteç", value: "Değer",
        others: "Bu adı taşıyan diğer test yaptıranlar başka soy hatlarına aittir.",
        genNote: "Bu adı taşıyan ve yayına izin veren test yaptıranların soy hatları: bir soy hattı 3 test yaptırandan itibaren, modal haplotipi (her belirtecin en sık değeri) 5’ten itibaren gösterilir. Aynı ad farklı kökenlerden aileleri bir araya getirebilir; kendi soy hattınızı yalnızca bir test söyler.",
        title: "{name} — Msaken soyadı", desc: "{name}: Msaken (Tunus) soyadı — yazılışlar, qsar, ilişkili adlar, tahmini sayı{gen}.", descGen: ", baba soy hattı {hg}",
        all: "Msaken’in tüm soyadları", search: "Başka bir ad ara" },
};

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));
const safeUrl = u => (/^https?:\/\//i.test(String(u || "")) ? String(u) : "");
const pick = (o, lang) => { for (const l of ORDER[lang] || ORDER.en) if (o?.[l]) return { text: o[l], lang: l }; return null; };

/** the name as shown: Arabic first on the Arabic page, Latin first elsewhere */
export function nameHtml(n, lang, cls = "sn-name") {
  const ar = `<span class="sn-ar" dir="rtl" lang="ar">${esc(n.ar)}</span>`;
  if (!n.lat) return `<span class="${cls}">${ar}</span>`;
  const lat = `<span class="sn-lat" dir="ltr">${esc(n.lat)}</span>`, sep = `<span class="sn-sep"> · </span>`;
  return `<span class="${cls}">${lang === "ar" ? ar + sep + lat : lat + sep + ar}</span>`;
}
/** the name as plain text (titles) */
export const nameText = (n, lang) => (n.lat ? (lang === "ar" ? `${n.ar} · ${n.lat}` : `${n.lat} · ${n.ar}`) : n.ar);

/**
 * c: a card of surnames/cards-NN.json; opts: { lang, source (index.source), href: slug → address of an associated name,
 * heading: "h1" | "h2", close: true (a ✕ button, search page) }. The footer (.sn-foot) holds the date; the page adds its buttons.
 */
export function cardHtml(c, opts = {}) {
  const lang = LANGS.includes(opts.lang) ? opts.lang : "en", T = CARD_LABELS[lang], loc = LOCALES[lang];
  const num = n => Number(n).toLocaleString(loc);
  const href = opts.href || (s => "#n=" + encodeURIComponent(s));
  const h = opts.heading === "h1" ? "h1" : "h2";
  const out = [];
  out.push(`<header class="sn-head"><${h}>${nameHtml(c, lang, "sn-title")}</${h}>`);
  if (c.qsar) out.push(`<p class="sn-qsar"><b>${esc(T.qsar)} : </b>${nameHtml(c.qsar, lang)}</p>`);
  if (opts.close) out.push(`<button type="button" class="sn-close" aria-label="${esc(opts.closeLabel || "✕")}">✕</button>`);
  out.push(`</header>`);
  const facts = [];
  if (c.n?.est) facts.push([T.number, esc(c.n.est.lt ? fill(T.fewer, { n: c.n.est.lt }) : "≈ " + num(c.n.est.n))]);
  if (c.n?.freq != null) facts.push([T.freq, esc(c.n.freq.toLocaleString(loc) + " ‰")]);
  if (c.w?.ar?.length || c.w?.lat?.length) facts.push([T.writings, `<span class="sn-writings">${(c.w.ar || []).map(s => `<span class="sn-w" dir="rtl" lang="ar">${esc(s)}</span>`).join("")}${
    (c.w.lat || []).map(s => `<span class="sn-w" dir="ltr">${esc(s)}</span>`).join("")}</span>`]);
  if (facts.length) out.push(`<dl class="sn-facts">${facts.map(([dt, dd]) => `<dt>${esc(dt)}</dt><dd>${dd}</dd>`).join("")}</dl>`);
  if (c.n?.est || c.n?.freq != null) {
    const src = pick(opts.source?.text, lang);
    out.push(`<p class="sn-note">${esc(T.estimate + (src ? ` ${T.source} : ${src.text}` : "") + (opts.source?.refYear ? ` (${opts.source.refYear})` : ""))}</p>`);
  }
  const about = pick(c.about, lang);
  if (about) out.push(`<section class="sn-sec"><h3>${esc(T.about)}</h3>${about.text.split(/\n+/).map(p => `<p lang="${about.lang}" dir="${about.lang === "ar" ? "rtl" : "ltr"}">${esc(p)}</p>`).join("")}</section>`);
  if (c.gen?.lines?.length) out.push(genHtml(c.gen, lang));
  if (c.rel?.length) out.push(`<section class="sn-sec"><h3>${esc(T.related)}</h3><ul class="sn-rel">${c.rel.map(r =>
    `<li><a href="${esc(href(r.s))}">${nameHtml(r, lang)}</a>${T.kinds[r.kind] ? `<small> · ${esc(T.kinds[r.kind])}</small>` : ""}</li>`).join("")}</ul></section>`);
  if (c.famous?.length) out.push(`<section class="sn-sec"><h3>${esc(T.famous)}</h3><ul class="sn-famous">${c.famous.map(f => {
    const note = pick(f.note, lang), u = safeUrl(f.url);
    return `<li>${nameHtml({ ar: f.ar || f.lat, lat: f.ar ? f.lat : "" }, lang)}${f.years ? `<span class="sn-years"> (${esc(f.years)})</span>` : ""}${
      note ? `<span class="sn-fnote" lang="${note.lang}"> — ${esc(note.text)}</span>` : ""}${u ? ` <a class="sn-src" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(T.source)} ↗</a>` : ""}</li>`;
  }).join("")}</ul></section>`);
  const links = (c.links || []).filter(l => safeUrl(l.url));
  if (links.length) out.push(`<section class="sn-sec"><h3>${esc(T.links)}</h3><ul class="sn-links">${links.map(l =>
    `<li><span class="sn-kind">${esc((T.linkKinds[l.kind] || T.linkKinds.other) + " : ")}</span><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label || l.url)}</a></li>`).join("")}</ul></section>`);
  let date = "";
  if (c.upd) { try { date = new Date(c.upd + "T12:00:00").toLocaleDateString(loc, { dateStyle: "long" }); } catch { date = c.upd; } }
  out.push(`<footer class="sn-foot">${date ? `<small>${esc(fill(T.updated, { d: date }))}</small>` : ""}</footer>`);
  return `<article class="sn-fiche">${out.join("")}</article>`;
}

/** the paternal lineages of a card: [{ hg, n, modal: [[marker, value]] | null }] and « others » */
export function genHtml(gen, lang) {
  const T = CARD_LABELS[lang] || CARD_LABELS.en, loc = LOCALES[lang] || "en-GB";
  const items = gen.lines.map(l => {
    const modal = l.modal?.length ? `<details class="sn-modal"><summary>${esc(fill(T.modal, { n: l.modal.length.toLocaleString(loc) }))}</summary><div class="sn-modal-grid" dir="ltr">${
      l.modal.map(([m, v]) => `<span><small>${esc(m)}</small> <b>${esc(v)}</b></span>`).join("")}</div></details>` : "";
    return `<li><b class="sn-hg" dir="ltr">${esc(l.hg)}</b> <span class="sn-n">· ${esc(fill(T.testers, { n: Number(l.n).toLocaleString(loc) }))}</span>${modal}</li>`;
  }).join("");
  return `<section class="sn-sec sn-gen"><h3>${esc(T.gen)}</h3><ul class="sn-lines">${items}</ul>${gen.others ? `<p class="sn-note">${esc(T.others)}</p>` : ""}<p class="sn-note">${esc(T.genNote)}</p></section>`;
}
