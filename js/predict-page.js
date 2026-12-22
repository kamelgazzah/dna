// Page « Y haplogroup prediction » (predict_<lang>.html, SmartDNA V0.8.119). Everything runs in the visitor's browser:
// predict/index.json lists the zones in service and the aiguillage published from SmartDNA; the model files hold only
// frequencies of values per branch (at least 5 kits), no kit and no name; js/predict-core.js computes, js/predict-svg.js
// draws. Nothing typed here is sent anywhere.
const root = document.getElementById("ypredict");
const LANG = { en: "en", fr: "fr", ar: "ar", cn: "zh", tur: "tr" }[root?.dataset.lang] || "en";
const LOCALE = { en: "en-GB", fr: "fr-FR", ar: "ar-TN", zh: "zh-CN", tr: "tr-TR" }[LANG];
const RTL = LANG === "ar";

const T = {
  en: { loading: "Loading the model…", none: "No model is published yet: the prediction will open soon.", error: "The model could not be loaded. Please try again later.",
        zone: "{zone} — version {v} of {date}", zoneInfo: "{h} haplotypes · {b} branches · right lineage in {l} of the tests", router: "Aiguillage between the zones: version {v}",
        confidence: "confidence {p}", compared: "{n} markers compared", probable: "Probable, not certain:", reasons: "Decisive markers:", rest: "*: {name}, but none of its sub-branches known to the model.",
        few: "Too few markers recognised ({n}): at least {min} are needed.", unknown: "Undetermined: this haplotype is far from all the kits used by the model ({n} markers compared).",
        outside: "Another haplogroup: none of the zones available ({zones}).", notZone: "Not {zone}", empty: "Paste your values first.",
        modes: ["Bars", "Levels", "Tree"], modeLabel: "Chart mode", exportTitle: "Card with the haplotype, the prediction, the date and the predictor version",
        L: { sure: "sure", probable: "probable", probableLong: "probable, not certain", threshold: "threshold", thresholdLong: "threshold to be sure", notZone: "not {zone}", others: "others",
             otherBranches: "other branches", zoneOrNot: "{zone} or not?", which: "Which haplogroup?", otherHaplo: "another haplogroup", aria: "Prediction chart" },
        cardTitle: "Y haplogroup prediction from STRs", predicted: "Predicted on {date}", predictor: "Predictor {zone} v{v} · model of {date}",
        hapTitle: "Haplotype: {n} markers compared (in bold: decisive markers)", n1: "Statistical prediction from STRs: only a SNP test confirms a branch.",
        n2: "Percentage = confidence of the whole path from {zone}. * = the branch without any of its sub-branches known to the model.", caption: "Confidence of the whole path from {zone}; hatched = probable, not certain." },
  fr: { loading: "Chargement du modèle…", none: "Aucun modèle n’est encore publié : la prédiction ouvrira bientôt.", error: "Le modèle n’a pas pu être chargé. Réessayez plus tard.",
        zone: "{zone} — version {v} du {date}", zoneInfo: "{h} haplotypes · {b} branches · bonne lignée dans {l} des essais", router: "Aiguillage entre les zones : version {v}",
        confidence: "confiance {p}", compared: "{n} marqueurs comparés", probable: "Probable, sans certitude :", reasons: "Marqueurs décisifs :", rest: "* : {name}, mais aucune de ses sous-branches connues du modèle.",
        few: "Trop peu de marqueurs reconnus ({n}) : il en faut au moins {min}.", unknown: "Indéterminé : cet haplotype est loin de tous les kits utilisés par le modèle ({n} marqueurs comparés).",
        outside: "Autre haplogroupe : aucune des zones disponibles ({zones}).", notZone: "Non {zone}", empty: "Collez d’abord vos valeurs.",
        modes: ["Barres", "Étages", "Arbre"], modeLabel: "Mode du graphique", exportTitle: "Fiche avec l’haplotype, la prédiction, la date et la version du prédicteur",
        L: { sure: "sûr", probable: "probable", probableLong: "probable, sans certitude", threshold: "seuil", thresholdLong: "seuil pour être sûr", notZone: "non {zone}", others: "autres",
             otherBranches: "autres branches", zoneOrNot: "{zone} ou non ?", which: "Quel haplogroupe ?", otherHaplo: "autre haplogroupe", aria: "Graphique de la prédiction" },
        cardTitle: "Prédiction de l’haplogroupe Y à partir des STR", predicted: "Prédit le {date}", predictor: "Prédicteur {zone} v{v} · modèle du {date}",
        hapTitle: "Haplotype : {n} marqueurs comparés (en gras : marqueurs décisifs)", n1: "Prédiction statistique à partir des STR : seul un test SNP confirme une branche.",
        n2: "Pourcentage = confiance de tout le chemin depuis {zone}. * = la branche sans aucune de ses sous-branches connues du modèle.", caption: "Confiance de tout le chemin depuis {zone} ; hachuré = probable, sans certitude." },
  ar: { loading: "جارٍ تحميل النموذج…", none: "لم يُنشر أي نموذج بعد: سيُفتح التنبؤ قريبًا.", error: "تعذّر تحميل النموذج. أعد المحاولة لاحقًا.",
        zone: "{zone} — الإصدار {v} بتاريخ {date}", zoneInfo: "{h} نمطًا فردانيًا · {b} فرعًا · السلالة الصحيحة في {l} من الاختبارات", router: "التوجيه بين المناطق: الإصدار {v}",
        confidence: "الثقة {p}", compared: "{n} واسمًا تمت مقارنتها", probable: "محتمل، دون يقين:", reasons: "الواسمات الحاسمة:", rest: "*: {name}، دون أي من فروعه الفرعية المعروفة لدى النموذج.",
        few: "عدد الواسمات المعروفة قليل جدًا ({n}): يلزم {min} على الأقل.", unknown: "غير محدد: هذا النمط الفرداني بعيد عن كل العينات التي استعملها النموذج ({n} واسمًا تمت مقارنتها).",
        outside: "مجموعة فردانية أخرى: لا شيء من المناطق المتاحة ({zones}).", notZone: "غير {zone}", empty: "الصق قيمك أولًا.",
        modes: ["أشرطة", "مستويات", "شجرة"], modeLabel: "نمط الرسم البياني", exportTitle: "بطاقة تتضمن النمط الفرداني والتنبؤ والتاريخ وإصدار المتنبئ",
        L: { sure: "مؤكد", probable: "محتمل", probableLong: "محتمل، دون يقين", threshold: "العتبة", thresholdLong: "عتبة اليقين", notZone: "غير {zone}", others: "أخرى",
             otherBranches: "فروع أخرى", zoneOrNot: "{zone} أم لا؟", which: "أي مجموعة فردانية؟", otherHaplo: "مجموعة فردانية أخرى", aria: "رسم بياني للتنبؤ" },
        cardTitle: "التنبؤ بالمجموعة الفردانية Y انطلاقًا من STR", predicted: "تاريخ التنبؤ: {date}", predictor: "المتنبئ {zone} الإصدار {v} · نموذج {date}",
        hapTitle: "النمط الفرداني: {n} واسمًا تمت مقارنتها (بالخط العريض: الواسمات الحاسمة)", n1: "تنبؤ إحصائي انطلاقًا من STR: وحده اختبار SNP يؤكد الفرع.",
        n2: "النسبة = ثقة المسار كله انطلاقًا من {zone}. * = الفرع دون أي من فروعه الفرعية المعروفة لدى النموذج.", caption: "ثقة المسار كله انطلاقًا من {zone}؛ المخطط = محتمل، دون يقين." },
  zh: { loading: "正在加载模型…", none: "尚未发布模型：预测功能即将开放。", error: "无法加载模型，请稍后再试。",
        zone: "{zone} — 第 {v} 版（{date}）", zoneInfo: "{h} 个单倍型 · {b} 个分支 · 测试中父系正确率 {l}", router: "区域间分流：第 {v} 版",
        confidence: "置信度 {p}", compared: "比较了 {n} 个标记", probable: "可能（不确定）：", reasons: "决定性标记：", rest: "*：{name}，但不属于模型已知的任何子分支。",
        few: "识别的标记太少（{n}）：至少需要 {min} 个。", unknown: "无法确定：该单倍型与模型使用的所有样本都相距很远（比较了 {n} 个标记）。",
        outside: "其他单倍群：不属于任何可用区域（{zones}）。", notZone: "非 {zone}", empty: "请先粘贴您的数值。",
        modes: ["条形", "层级", "树"], modeLabel: "图表模式", exportTitle: "包含单倍型、预测、日期和预测器版本的卡片",
        L: { sure: "可靠", probable: "可能", probableLong: "可能，不确定", threshold: "阈值", thresholdLong: "可靠阈值", notZone: "非 {zone}", others: "其他",
             otherBranches: "其他分支", zoneOrNot: "是否 {zone}？", which: "哪个单倍群？", otherHaplo: "其他单倍群", aria: "预测图表" },
        cardTitle: "根据 STR 预测 Y 单倍群", predicted: "预测日期：{date}", predictor: "预测器 {zone} v{v} · 模型日期 {date}",
        hapTitle: "单倍型：比较了 {n} 个标记（粗体：决定性标记）", n1: "基于 STR 的统计预测：只有 SNP 检测才能确认分支。",
        n2: "百分比 = 从 {zone} 起整条路径的置信度。* = 该分支，但不属于模型已知的任何子分支。", caption: "从 {zone} 起整条路径的置信度；斜线 = 可能，不确定。" },
  tr: { loading: "Model yükleniyor…", none: "Henüz yayımlanmış model yok: tahmin yakında açılacak.", error: "Model yüklenemedi. Lütfen daha sonra tekrar deneyin.",
        zone: "{zone} — {date} tarihli {v}. sürüm", zoneInfo: "{h} haplotip · {b} dal · testlerin {l} kadarında doğru soy hattı", router: "Bölgeler arası yönlendirme: {v}. sürüm",
        confidence: "güven {p}", compared: "{n} belirteç karşılaştırıldı", probable: "Olası, kesin değil:", reasons: "Belirleyici belirteçler:", rest: "*: {name}, ancak modelin bildiği alt dallarından hiçbiri değil.",
        few: "Tanınan belirteç sayısı çok az ({n}): en az {min} gerekir.", unknown: "Belirlenemedi: bu haplotip modelin kullandığı tüm kitlerden uzak ({n} belirteç karşılaştırıldı).",
        outside: "Başka bir haplogrup: mevcut bölgelerin hiçbiri değil ({zones}).", notZone: "{zone} değil", empty: "Önce değerlerinizi yapıştırın.",
        modes: ["Çubuklar", "Seviyeler", "Ağaç"], modeLabel: "Grafik modu", exportTitle: "Haplotip, tahmin, tarih ve tahminci sürümünü içeren kart",
        L: { sure: "kesin", probable: "olası", probableLong: "olası, kesin değil", threshold: "eşik", thresholdLong: "kesinlik eşiği", notZone: "{zone} değil", others: "diğerleri",
             otherBranches: "diğer dallar", zoneOrNot: "{zone} mi?", which: "Hangi haplogrup?", otherHaplo: "başka bir haplogrup", aria: "Tahmin grafiği" },
        cardTitle: "STR’lerden Y haplogrup tahmini", predicted: "Tahmin tarihi: {date}", predictor: "Tahminci {zone} v{v} · {date} modeli",
        hapTitle: "Haplotip: {n} belirteç karşılaştırıldı (kalın: belirleyici belirteçler)", n1: "STR’lerden istatistiksel tahmin: bir dalı yalnızca SNP testi doğrular.",
        n2: "Yüzde = {zone} kökünden tüm yolun güveni. * = modelin bildiği alt dallarından hiçbiri olmayan dal.", caption: "{zone} kökünden tüm yolun güveni; taralı = olası, kesin değil." },
}[LANG];

const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ""));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pctFmt = new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 1 });
const pct = p => pctFmt.format(Math.round(p * 1000) / 1000);
const num = n => new Intl.NumberFormat(LOCALE).format(n);
const MODES = ["bars", "levels", "tree"];
const $ = id => document.getElementById(id);

let index = null, core = null, svg = null;
const models = {};
let router = null;

async function getJson(path) {
  const r = await fetch(path, { cache: "no-cache" });
  if (!r.ok) throw Object.assign(new Error(String(r.status)), { status: r.status });
  return r.json();
}
async function loadAll() {
  if (core && svg && Object.keys(models).length === index.zones.length && (router || !index.router)) return;
  const v = encodeURIComponent(index.updated || index.app || "1");
  [core, svg] = await Promise.all([import(`./predict-core.js?v=${v}`), import(`./predict-svg.js?v=${v}`)]);
  await Promise.all(index.zones.map(async z => { if (!models[z.zone]) models[z.zone] = await getJson(`predict/${z.file}`); }));
  if (index.router && !router) router = await getJson(`predict/${index.router.file}`);
}

function showZones() {
  const box = $("yp-zones");
  if (!index?.zones?.length) { box.innerHTML = `<p class="yp-note">${esc(T.none)}</p>`; return; }
  const d = s => new Date(s).toLocaleDateString(LOCALE, { dateStyle: "long" });
  box.innerHTML = `<ul class="yp-zone-list">${index.zones.map(z => `<li><strong>${esc(fill(T.zone, { zone: z.zone, v: z.version, date: d(z.date) }))}</strong><span>${esc(fill(T.zoneInfo, {
    h: num(z.haplotypes ?? 0), b: num(z.branches ?? 0), l: z.lineage != null ? pct(z.lineage / 100) : "—" }))}</span></li>`).join("")}</ul>`
    + (index.router && index.zones.length > 1 ? `<p class="yp-note">${esc(fill(T.router, { v: index.router.version }))}</p>` : "");
}

let last = null;      // { out, model, input, at }
function render() {
  const box = $("yp-result");
  if (!last) { box.innerHTML = ""; return; }
  const { r, input } = last;
  const zones = index.zones.map(z => z.zone).join(", ");
  if (r.status === "few") { box.innerHTML = `<p class="yp-msg">${esc(fill(T.few, { n: r.compared ?? r.result?.compared ?? 0, min: Object.values(models)[0]?.params?.minMarkers ?? 8 }))}</p>`; return; }
  if (r.status === "unknown") { box.innerHTML = `<p class="yp-msg">${esc(fill(T.unknown, { n: r.compared ?? r.result?.compared ?? 0 }))}</p>`; return; }
  if (r.outside) {
    const z = r.zone || index.zones[0].zone;
    box.innerHTML = r.router ? `<p class="yp-msg"><strong>${esc(fill(T.outside, { zones }))}</strong></p>`
      : `<p class="yp-msg"><strong>${esc(fill(T.notZone, { zone: z }))}</strong> — ${esc(pct(1 - (r.result?.pZone ?? 0)))}</p>`;
    return;
  }
  const out = r.result, model = models[r.zone];
  const L = Object.fromEntries(Object.entries(T.L).map(([k, v]) => [k, fill(v, { zone: model.zone })]));
  const minConfidence = model.params?.minConfidence ?? 0.9;
  const best = `${out.best.name}${out.best.rest ? " *" : ""}`;
  const probableLine = out.probable?.length ? `${T.probable} ${out.probable.map(x => `${x.name}${x.rest ? " *" : ""}`).join(" › ")} (${pct(out.probable[out.probable.length - 1].cum)})` : "";
  let mode = localStorage.getItem("pred.mode"); if (!MODES.includes(mode)) mode = "bars";
  const chart = svg.screenSvg(out, { mode, L, pct, minConfidence, theme: svg.THEMES.light, width: 760 });
  box.innerHTML = `
    <div class="yp-best"><strong>${esc(best)}</strong> — ${esc(fill(T.confidence, { p: pct(out.best.cum) }))} · <span>${esc(fill(T.compared, { n: out.compared }))}</span></div>
    ${out.best.rest ? `<p class="yp-note">${esc(fill(T.rest, { name: out.best.name }))}</p>` : ""}
    <p class="yp-path">${out.path.map(x => `${esc(x.name)} <small>${esc(pct(x.p))}</small>`).join(" › ")}</p>
    ${probableLine ? `<p class="yp-probable">${esc(probableLine)}</p>` : ""}
    ${out.reasons?.length ? `<p class="yp-note">${esc(T.reasons)} ${esc(out.reasons.map(x => `${x.marker}=${x.value}`).join(", "))}</p>` : ""}
    <div class="yp-modes" role="group" aria-label="${esc(T.modeLabel)}">
      ${MODES.map((m, i) => `<button type="button" class="btn ${m === mode ? "btn-primary" : "btn-outline"}" data-mode="${m}" aria-pressed="${m === mode}">${esc(T.modes[i])}</button>`).join("")}
      <span class="yp-export"><button type="button" class="btn btn-outline" data-export="svg" title="${esc(T.exportTitle)}">⬇ SVG</button><button type="button" class="btn btn-outline" data-export="png" title="${esc(T.exportTitle)}">⬇ PNG</button></span>
    </div>
    <div class="yp-chart">${chart}</div>
    <p class="yp-note">${esc(fill(T.caption, { zone: model.zone }))} ${esc(svg.BRAND.name)} ${esc(svg.BRAND.by)}</p>`;
  box.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { localStorage.setItem("pred.mode", b.dataset.mode); render(); }));
  box.querySelectorAll("[data-export]").forEach(b => b.addEventListener("click", () => exportCard(b.dataset.export, { out, model, input, mode, L, minConfidence, best, probableLine })));
}

function exportCard(format, { out, model, input, mode, L, minConfidence, best, probableLine }) {
  const hap = core.parseHaplotype(input, model);
  const keys = new Set((out.reasons || []).map(x => x.marker));
  const haplotype = (model.markers || []).filter(m => hap[m] != null).map(m => [m, hap[m], keys.has(m)]);
  const at = last.at;
  const info = {
    title: T.cardTitle, resultLine: `${best} — ${fill(T.confidence, { p: pct(out.best.cum) })}`, probableLine,
    predicted: fill(T.predicted, { date: at.toLocaleString(LOCALE, { dateStyle: "long", timeStyle: "short" }) }),
    predictor: fill(T.predictor, { zone: model.zone, v: model.version ?? "?", date: model.date || "—" }) + (model.app ? ` · ${model.app}` : ""),
    haplotypeTitle: fill(T.hapTitle, { n: haplotype.length }), haplotype, notice: [T.n1, fill(T.n2, { zone: model.zone })], rtl: RTL,
  };
  const text = svg.cardSvg(out, { mode, L, pct, minConfidence }, info);
  const file = `prediction-${String(out.best.name).replace(/[^A-Za-z0-9-]/g, "")}-${at.toISOString().slice(0, 10)}.${format}`;
  if (format === "svg") svg.saveSvg(text, file); else svg.savePng(text, file);
}

async function run(e) {
  e?.preventDefault();
  const input = $("yp-input").value.trim();
  const box = $("yp-result");
  if (!input) { box.innerHTML = `<p class="yp-msg">${esc(T.empty)}</p>`; return; }
  try {
    box.innerHTML = `<p class="yp-note">${esc(T.loading)}</p>`;
    await loadAll();
    last = { r: core.routedPredict(input, router, models), input, at: new Date() };
    render();
  } catch { box.innerHTML = `<p class="yp-msg">${esc(T.error)}</p>`; }
}

async function example() {
  try {
    await loadAll();
    // the most frequent value of each marker in the first zone (aggregate of its kits), on the markers of a Y-37 test
    const m = models[index.zones[0].zone], t = m.tables[String(m.root)];
    const vals = m.order.filter(k => t.v[k]).slice(0, 37).map(k => `${k}=${Object.entries(t.v[k]).sort((a, b) => b[1] - a[1])[0][0]}`);
    $("yp-input").value = vals.join(", ");
    run();
  } catch { $("yp-result").innerHTML = `<p class="yp-msg">${esc(T.error)}</p>`; }
}

async function init() {
  if (!root) return;
  $("yp-zones").innerHTML = `<p class="yp-note">${esc(T.loading)}</p>`;
  try { index = await getJson("predict/index.json"); }
  catch (err) { index = { zones: [] }; if (err.status && err.status !== 404) { $("yp-zones").innerHTML = `<p class="yp-msg">${esc(T.error)}</p>`; } }
  showZones();
  const ready = Boolean(index.zones?.length);
  ["yp-go", "yp-example"].forEach(id => { $(id).disabled = !ready; });
  $("yp-form").addEventListener("submit", run);
  $("yp-example").addEventListener("click", example);
  $("yp-clear").addEventListener("click", () => { $("yp-input").value = ""; last = null; render(); $("yp-input").focus(); });
}
init();
