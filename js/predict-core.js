// SmartDNA — prediction of the Y haplogroup from Y-STR values (docs/PREDICTION_HAPLOGROUPES.md).
//
// Pure functions: no dependency, no network, no AI. The same file builds and evaluates a model in SmartDNA and predicts in
// any page or application (browser or Node):
//
//   import { predict } from "./predict.js";
//   const model = await (await fetch("predict-J2-v1.json")).json();
//   predict("13,24,14,10,11-14,12,12,12,13,13,29", model)   // values in FTDNA order, comma separated, empty = unknown
//   predict({ DYS393: "13", DYS390: "24", DYS385: "11-14" }, model)
//
// Method: for each branch of the « prediction area » (branches with at least minKits kits), the frequency of every value of
// every marker among the kits of the branch and its sub-branches (with a small smoothing, so an unseen value is not
// impossible). A haplotype is scored by Bayes' rule (product of the frequencies of its values, markers absent ignored),
// first « zone » (e.g. J2) against « not zone », then down the tree, child against child, while the confidence stays above
// minConfidence: the answer is « at least X » rather than a guessed deeper branch.

export const FORMAT = "smartdna-predict";
export const FORMAT_VERSION = 1;
export const DEFAULTS = Object.freeze({ minKits: 5, alpha: 0.5, minConfidence: 0.9, minMarkers: 8, snpWeight: 2, folds: 5, taus: [0.05, 0.1, 0.15, 0.25, 0.4, 0.6, 1],
                                        probableMin: 0.3, minLevelSteps: 300 });
// V0.8.118 — tau per level (params.tauLevels[level]: 0 = zone / not zone, 1 = choice among the children of the root, …; the
// last value serves the deeper levels), chosen by cross-validation level by level; « probable path » below the sure one.
const NON = "~";                                     // table of the kits outside the zone

const NUM = /^\d+(\.\d+)?(-\d+(\.\d+)?)*$/;
/** A value as the model stores it: « 11-14 » (copies sorted), « 13 »; null if not a number */
export function normValue(v) {
  const s = String(v ?? "").trim().replace(/\s+/g, "").replace(/[,/;]/g, "-");
  if (!NUM.test(s)) return null;
  return s.split("-").map(Number).sort((a, b) => a - b).map(String).join("-");
}

/** { marker: value } from an object, from « DYS393=13, DYS390=24 », or from values in the order of the model (FTDNA) */
export function parseHaplotype(input, model) {
  const out = {};
  if (input && typeof input === "object") {
    for (const [m, v] of Object.entries(input)) { const n = normValue(v); if (n != null) out[m] = n; }
    return out;
  }
  const text = String(input ?? "").trim();
  if (/[=:]/.test(text)) {
    for (const part of text.split(/[;,\n\t]+/)) {
      const [m, v] = part.split(/[=:]/).map(x => x.trim());
      const n = normValue(v);
      if (m && n != null) out[m] = n;
    }
    return out;
  }
  const order = model?.order || model?.markers || [];
  text.split(/[,;\t\n]/).forEach((v, i) => { const n = normValue(v); if (n != null && order[i]) out[order[i]] = n; });
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------------------------------------------
/**
 * kits: [{ values: { marker: value }, label: nodeId | null, exact: boolean, nonZone: boolean, group: string }]
 *   label = the branch the kit is known to be at (or below, unless exact = position final by a SNP test);
 *   nonZone = the kit is known to be outside the zone (another haplogroup).
 * tree: { root: id, nodes: [{ id, name, parent }] } — the tree of the zone (e.g. YFull J2).
 * options: minKits, alpha, minConfidence, minMarkers, snpWeight, tau, order (markers in FTDNA order), zone, version, date…
 */
export function buildModel(kits, tree, options = {}) {
  const o = { ...DEFAULTS, tau: 1, ...options };
  const T = treeIndex(tree);
  const zone = kits.filter(k => k.label != null && T.nodes.has(k.label)), non = kits.filter(k => k.nonZone && k.label == null);
  const count = new Map();                                       // kits (not weights) under each branch: the ≥ minKits rule
  for (const k of zone) { k._up = T.up(k.label); for (const x of k._up) count.set(x, (count.get(x) || 0) + 1); }
  if ((count.get(T.root) || 0) < o.minKits) throw new Error(`Moins de ${o.minKits} kits dans la zone : pas de modèle possible`);
  const area = new Set([...count].filter(([, n]) => n >= o.minKits).map(([id]) => id));
  const kidsIn = id => (T.kids.get(id) || []).filter(c => area.has(c));
  // « rest » of a branch N: kits under N that are in none of its area sub-branches (small branches merged into N, or kits
  // placed exactly at N by a SNP test); a kit only « at least N » (not refined) teaches nothing about N's children
  const restOf = (k, i) => { const next = k._up[i - 1]; return next === undefined ? k.exact : !area.has(next); };
  const restCount = new Map();
  for (const k of zone) k._up.forEach((x, i) => { if (area.has(x) && kidsIn(x).length && restOf(k, i)) restCount.set(x, (restCount.get(x) || 0) + 1); });
  const tables = {};
  const table = key => (tables[key] ||= { n: 0, m: {}, v: {} });
  const add = (key, k) => {
    const t = table(key), w = k.exact ? o.snpWeight : 1;
    t.n += w;
    for (const [m, val] of Object.entries(k.values)) {
      const v = normValue(val);
      if (v == null) continue;
      t.m[m] = (t.m[m] || 0) + w;
      (t.v[m] ||= {})[v] = (t.v[m][v] || 0) + w;
    }
  };
  const progress = typeof o.onProgress === "function" ? o.onProgress : () => {};
  const every = Math.max(1, Math.floor(zone.length / 20));
  for (const [j, k] of zone.entries()) { if (j % every === 0) progress((j / zone.length) * 0.6, "model"); k._up.forEach((x, i) => {
    if (!area.has(x)) return;
    add(String(x), k);
    if ((restCount.get(x) || 0) >= o.minKits && restOf(k, i)) add(`${x}*`, k);
  }); }
  for (const k of non) add(NON, k);
  for (const t of Object.values(tables)) for (const m of Object.keys(t.m)) if (t.m[m] === t.n) delete t.m[m];
  // markers: those seen, in the given order (FTDNA), then the others; distinct values per marker (smoothing)
  const seen = new Map();
  for (const k of [...zone, ...non]) for (const [m, val] of Object.entries(k.values)) {
    const v = normValue(val);
    if (v == null) continue;
    if (!seen.has(m)) seen.set(m, new Set());
    seen.get(m).add(v);
  }
  const order = [...(o.order || []).filter(m => seen.has(m)), ...[...seen.keys()].filter(m => !(o.order || []).includes(m)).sort()];
  const nodes = [...area].map(id => {
    const n = T.nodes.get(id);
    return { id, name: n.name, parent: area.has(n.parent) ? n.parent : null, n: count.get(id), kids: kidsIn(id), rest: (restCount.get(id) || 0) >= o.minKits && kidsIn(id).length > 0 };
  });
  const model = {
    format: FORMAT, formatVersion: FORMAT_VERSION, zone: o.zone || T.nodes.get(T.root).name, version: o.version ?? null, date: o.date || null,
    root: T.root, markers: order, order: o.order || order, values: Object.fromEntries(order.map(m => [m, seen.get(m).size])),
    params: { minKits: o.minKits, alpha: o.alpha, tau: o.tau, ...(o.tauLevels?.length ? { tauLevels: o.tauLevels } : {}), minConfidence: o.minConfidence,
              probableMin: o.probableMin, minMarkers: o.minMarkers, snpWeight: o.snpWeight, ood: null },
    stats: { haplotypes: zone.length + non.length, zoneKits: zone.length, snpTested: zone.filter(k => k.exact).length, nonZone: non.length,
             branches: area.size, markers: order.length },
    nodes, tables,
  };
  // « indéterminé »: a haplotype whose values are far less likely than those of almost every kit used (1st percentile of
  // the mean log-probability per marker of the kits, each under its own side: zone or not zone)
  const idx = indexOf(model);
  if (o.ood === false) { for (const k of zone) delete k._up; return model; }
  const scores = [], all = [...zone, ...non], step = Math.max(1, Math.floor(all.length / 20));
  for (const [i, k] of all.entries()) {
    if (i % step === 0) progress(0.6 + (i / all.length) * 0.4, "model");
    const hap = parseHaplotype(k.values), marks = model.markers.filter(m => hap[m] != null);
    if (marks.length < o.minMarkers) continue;
    scores.push(loglik(model, idx, k.nonZone ? NON : String(T.root), hap, marks) / marks.length);
  }
  scores.sort((a, b) => a - b);
  model.params.ood = scores.length ? Math.round(scores[Math.floor(scores.length * 0.01)] * 1000) / 1000 : null;
  for (const k of zone) delete k._up;
  return model;
}

function treeIndex(tree) {
  const nodes = new Map(tree.nodes.map(n => [n.id, n])), kids = new Map();
  for (const n of tree.nodes) if (nodes.has(n.parent)) { if (!kids.has(n.parent)) kids.set(n.parent, []); kids.get(n.parent).push(n.id); }
  const up = id => { const out = []; for (let x = id, i = 0; x != null && nodes.has(x) && i < 1000; x = nodes.get(x).parent, i++) out.push(x); return out; };
  return { root: tree.root, nodes, kids, up };
}

// ---------------------------------------------------------------------------------------------------------------
// Predict
// ---------------------------------------------------------------------------------------------------------------
const cache = new WeakMap();
function indexOf(model) {
  if (!cache.has(model)) cache.set(model, { node: new Map(model.nodes.map(n => [n.id, n])) });
  return cache.get(model);
}
// kits of a table that have a value for marker m: written only when fewer than all the kits of the table (smaller file)
const nOf = (t, m) => (t.v[m] ? t.m?.[m] ?? t.n : 0);
function loglik(model, idx, key, hap, marks) {
  const t = model.tables[key], a = model.params.alpha;
  let s = 0;
  for (const m of marks) {
    const c = t.v[m]?.[hap[m]] || 0, n = nOf(t, m);
    s += Math.log(c + a) - Math.log(n + a * ((model.values[m] || 0) + 1));
  }
  return s;
}
function decide(model, idx, keys, hap, marks, tau) {
  const total = keys.reduce((a, k) => a + model.tables[k].n, 0);
  const sc = keys.map(k => ({ key: k, ll: loglik(model, idx, k, hap, marks) }));
  for (const x of sc) x.score = Math.log((model.tables[x.key].n + 1) / (total + keys.length)) + tau * x.ll;
  const mx = Math.max(...sc.map(x => x.score));
  const z = sc.reduce((a, x) => a + Math.exp(x.score - mx), 0);
  for (const x of sc) x.p = Math.exp(x.score - mx) / z;
  return sc.sort((a, b) => b.p - a.p);
}
const nodeOfKey = (idx, key) => idx.node.get(Number(String(key).replace("*", ""))) || idx.node.get(String(key).replace("*", ""));
function reasons(model, a, b, hap, marks) {
  if (!a || !b) return [];
  const ta = model.tables[a.key], tb = model.tables[b.key], al = model.params.alpha;
  const lp = (t, m) => Math.log((t.v[m]?.[hap[m]] || 0) + al) - Math.log(nOf(t, m) + al * ((model.values[m] || 0) + 1));
  return marks.map(m => ({ marker: m, value: hap[m], weight: Math.round((lp(ta, m) - lp(tb, m)) * 100) / 100 }))
    .filter(r => r.weight > 0).sort((x, y) => y.weight - x.weight).slice(0, 5);
}

/**
 * → { status: "ok" | "few" (too few markers) | "unknown" (far from every kit used), inZone, pZone,
 *     path: [{ id, name, p, cum }] (root first; cum = confidence of the whole path), best: { id, name, cum, rest },
 *     alternatives: [{ id, name, p, rest }] (where the descent stopped), reasons: [{ marker, value, weight }],
 *     compared, model: { zone, version, date } }
 * best.rest = true: « X, but none of its sub-branches known to the model » (small branches, or X itself).
 */
/** tau of a decision at this level: options.tau forces one value for every level (evaluation); else params.tauLevels, the last
 *  value serving the deeper levels; else the single params.tau (versions before V0.8.118) */
export function tauAt(model, options, level) {
  if (options?.tau != null) return options.tau;
  const L = options?.tauLevels || model.params.tauLevels;
  return L?.length ? L[Math.min(level, L.length - 1)] : model.params.tau;
}
const classesOf = (model, idx, d, rootKey) => d.slice(0, 6).map(x => {
  if (x.key === NON) return { key: x.key, id: null, name: null, non: true, p: x.p };
  const nd = nodeOfKey(idx, x.key);
  return { key: x.key, id: nd?.id ?? null, name: nd?.name ?? String(x.key), rest: x.key.endsWith("*"), zone: x.key === rootKey, p: x.p };
});

/**
 * V0.8.118: also steps: [{ node (null = zone / not zone), level, certain, chosen (key), classes: [{ key, id, name, p, rest }] }]
 * (the choices at every level, for the charts) and probable: [{ id, name, p, cum, rest }] — below the sure path, the most
 * likely branch level after level while it is more likely than its sisters (p ≥ 50 %) and the whole path keeps at least
 * params.probableMin (30 %): « probably X », never given as sure.
 */
export function predict(input, model, options = {}) {
  const p = { ...model.params, ...options };
  const idx = indexOf(model);
  const hap = parseHaplotype(input, model);
  const marks = model.markers.filter(m => hap[m] != null);
  const out = { status: "ok", compared: marks.length, model: { zone: model.zone, version: model.version, date: model.date } };
  if (marks.length < p.minMarkers) return { ...out, status: "few", inZone: null, path: [], best: null, alternatives: [], probable: [], steps: [], reasons: [] };
  const rootKey = String(model.root), hasNon = Boolean(model.tables[NON]);
  const trace = [];
  if (p.ood != null) {
    const m = Math.max(loglik(model, idx, rootKey, hap, marks), hasNon ? loglik(model, idx, NON, hap, marks) : -Infinity) / marks.length;
    if (m < p.ood) return { ...out, status: "unknown", inZone: null, path: [], best: null, alternatives: [], probable: [], steps: [], reasons: [] };
  }
  let pZone = 1, why = [];
  const steps = [];
  if (options.zoneStep) {
    // V0.8.119: the zone was chosen by the « aiguillage » (router): its step replaces the zone / not zone one
    pZone = options.zoneStep.p;
    steps.push({ node: null, level: 0, certain: pZone >= p.minConfidence, router: true, chosen: options.zoneStep.chosen, classes: options.zoneStep.classes });
  } else if (hasNon) {
    const d = decide(model, idx, [rootKey, NON], hap, marks, tauAt(model, options, 0));
    pZone = d.find(x => x.key === rootKey).p;
    trace.push({ node: null, classes: d.map(x => ({ key: x.key, p: x.p })) });
    steps.push({ node: null, level: 0, certain: true, chosen: d[0].key, classes: classesOf(model, idx, d, rootKey) });
    why = reasons(model, d[0], d[1], hap, marks);
    if (pZone < 0.5) return { ...out, inZone: false, pZone, path: [], best: null, alternatives: [], probable: [], steps, reasons: why, ...(p.trace ? { trace } : {}) };
  }
  const root = idx.node.get(model.root);
  const path = [{ id: root.id, name: root.name, p: pZone, cum: pZone }];
  let n = root, cum = pZone, rest = false, alternatives = [], level = 1, stopped = null;
  while (n.kids.length) {
    const keys = [...n.kids.map(String), ...(n.rest ? [`${n.id}*`] : [])];
    const d = decide(model, idx, keys, hap, marks, tauAt(model, options, level));
    trace.push({ node: n.id, classes: d.map(x => ({ key: x.key, p: x.p })) });
    const b = d[0];
    alternatives = d.slice(0, 3).map(x => { const nd = nodeOfKey(idx, x.key); return { id: nd.id, name: nd.name, p: x.p, rest: x.key.endsWith("*") }; });
    if (cum * b.p < p.minConfidence) { stopped = { d, level }; break; }
    steps.push({ node: n.id, level, certain: true, chosen: b.key, classes: classesOf(model, idx, d, rootKey) });
    cum *= b.p;
    if (d[1]) why = reasons(model, b, d[1], hap, marks);
    if (b.key.endsWith("*")) { rest = true; path[path.length - 1] = { ...path[path.length - 1], cum }; alternatives = []; break; }
    n = idx.node.get(Number(b.key)) || idx.node.get(b.key);
    path.push({ id: n.id, name: n.name, p: b.p, cum });
    alternatives = [];
    level++;
  }
  // probable path: from where the sure descent stopped, the most likely child while it beats its sisters and the whole path
  // keeps at least probableMin
  const probable = [];
  if (stopped) {
    let d = stopped.d, lv = stopped.level, pc = cum, at = n;
    for (let i = 0; i < 100; i++) {
      const b = d[0];
      if (b.p < 0.5 || pc * b.p < (p.probableMin ?? DEFAULTS.probableMin)) break;
      steps.push({ node: at.id, level: lv, certain: false, chosen: b.key, classes: classesOf(model, idx, d, rootKey) });
      pc *= b.p;
      const nd = nodeOfKey(idx, b.key);
      if (b.key.endsWith("*")) { probable.push({ id: nd.id, name: nd.name, p: b.p, cum: pc, rest: true }); break; }
      probable.push({ id: nd.id, name: nd.name, p: b.p, cum: pc, rest: false });
      at = nd; lv++;
      if (!at.kids.length) break;
      d = decide(model, idx, [...at.kids.map(String), ...(at.rest ? [`${at.id}*`] : [])], hap, marks, tauAt(model, options, lv));
    }
    // the choice where the descent stopped stays visible in the charts even when no probable step follows
    if (!probable.length) steps.push({ node: n.id, level: stopped.level, certain: false, chosen: stopped.d[0].key, classes: classesOf(model, idx, stopped.d, rootKey) });
  }
  const last = path[path.length - 1];
  return { ...out, inZone: true, pZone, path, best: { id: last.id, name: last.name, cum: last.cum, rest }, alternatives, probable, steps, reasons: why,
           ...(p.trace ? { trace } : {}) };
}

// ---------------------------------------------------------------------------------------------------------------
// Evaluate: cross-validation by group (family / project): each kit is predicted by a model built without its group, so the
// near-identical haplotypes of one family do not inflate the scores. The smoothing temperature tau is chosen here.
// ---------------------------------------------------------------------------------------------------------------
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** The decisions a test kit's truth is known for, each with the log-likelihood of every class (tau not applied yet): the
 *  zone / not zone choice (level 0), then down the kit's own line (« teacher forcing »: each level is judged on its own) */
function knownDecisions(k, model, idx, T, depthOf, minMarkers) {
  const hap = parseHaplotype(k.values), marks = model.markers.filter(m => hap[m] != null);
  if (marks.length < minMarkers) return [];
  const rootKey = String(model.root), out = [];
  const one = (keys, truth, level) => {
    const total = keys.reduce((a, x) => a + model.tables[x].n, 0);
    out.push({ level, truth, cls: keys.map(x => ({ key: x, prior: Math.log((model.tables[x].n + 1) / (total + keys.length)), ll: loglik(model, idx, x, hap, marks) })) });
  };
  if (model.tables[NON]) one([rootKey, NON], k.nonZone ? NON : rootKey, 0);
  if (k.nonZone) return out;
  const path = k._path || [];
  for (let i = 0; i < path.length; i++) {
    const nd = idx.node.get(path[i]);
    if (!nd || !nd.kids.length) continue;
    const keys = [...nd.kids.map(String), ...(nd.rest ? [`${nd.id}*`] : [])];
    const next = path[i + 1];
    let truth = null;
    if (next !== undefined) truth = nd.kids.includes(next) ? String(next) : nd.rest ? `${nd.id}*` : null;
    else if (k.exact && nd.rest) truth = `${nd.id}*`;
    if (!truth) break;
    one(keys, truth, depthOf.get(nd.id) + 1);
    if (truth.endsWith("*")) break;
  }
  return out;
}
const softTrue = (dec, tau) => {
  const s = dec.cls.map(c => c.prior + tau * c.ll), mx = Math.max(...s);
  const z = s.reduce((a, x) => a + Math.exp(x - mx), 0);
  const i = dec.cls.findIndex(c => c.key === dec.truth);
  return Math.exp(s[i] - mx) / z;
};

/** options.onProgress(fraction 0…1, step) is called along the way (folds, then the predictions of the test kits) */
export function evaluate(kits, tree, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const progress = typeof o.onProgress === "function" ? o.onProgress : () => {};
  const T = treeIndex(tree);
  const usable = kits.filter(k => (k.label != null && T.nodes.has(k.label)) || k.nonZone);
  for (const k of usable) k._path = k.label != null ? T.up(k.label).reverse() : null;      // root … label
  const fold = k => hash(k.group || k.id) % o.folds;
  // 1) per fold: a model without the fold, and the known decisions of its test kits (70 % of the work)
  const folds = [], decisions = [];
  for (let f = 0; f < o.folds; f++) {
    progress((f / o.folds) * 0.7, "fold");
    const train = usable.filter(k => fold(k) !== f), test = usable.filter(k => fold(k) === f);
    if (!test.length) continue;
    let model;
    try { model = buildModel(train.map(k => ({ ...k })), tree, { ...o, tau: 1, tauLevels: null, onProgress: x => progress(((f + 0.5 * x) / o.folds) * 0.7, "fold") }); } catch { continue; }
    const idx = indexOf(model);
    const depthOf = new Map();
    const walk = (id, d) => { depthOf.set(id, d); for (const c of idx.node.get(id)?.kids || []) walk(c, d + 1); };
    walk(model.root, 0);
    folds.push({ model, idx, test });
    progress(((f + 0.5) / o.folds) * 0.7, "fold");
    const every = Math.max(1, Math.floor(test.length / 10));
    for (const [i, k] of test.entries()) {
      if (i % every === 0) progress(((f + 0.5 + (0.5 * i) / test.length) / o.folds) * 0.7, "fold");
      decisions.push(...knownDecisions(k, model, idx, T, depthOf, o.minMarkers));
    }
  }
  // 2) tau per level: the lowest logarithmic error of the known decisions of that level; a level with too few decisions
  //    keeps the tau of the level above (the last value serves every deeper level)
  const logloss = (list, tau) => (list.length ? list.reduce((a, d) => a - Math.log(Math.max(1e-9, softTrue(d, tau))), 0) / list.length : Infinity);
  const r3 = x => Math.round(x * 1000) / 1000;
  const taus = o.taus.map(tau => ({ tau, logloss: r3(logloss(decisions, tau)) }));
  const tauAll = taus.reduce((a, b) => (b.logloss < a.logloss ? b : a)).tau;
  const maxLevel = decisions.reduce((a, d) => Math.max(a, d.level), 0);
  const levels = [];
  for (let L = 0; L <= maxLevel; L++) {
    const list = decisions.filter(d => d.level === L);
    if (list.length < o.minLevelSteps) break;
    const tried = o.taus.map(tau => ({ tau, logloss: r3(logloss(list, tau)) }));
    let tau = tried.reduce((a, b) => (b.logloss < a.logloss ? b : a)).tau;
    // never less braked than the level above: deeper choices rest on fewer, closer kits (families), a lone low error there
    // is noise more often than knowledge
    if (o.monotone !== false && levels.length) tau = Math.min(tau, levels[levels.length - 1].tau);
    levels.push({ level: L, n: list.length, tau, best: tried.reduce((a, b) => (b.logloss < a.logloss ? b : a)).tau, taus: tried });
  }
  if (!levels.length) levels.push({ level: 0, n: decisions.length, tau: tauAll, taus });
  if (levels[0].level !== 0) levels.unshift({ level: 0, n: 0, tau: tauAll, taus: [] });
  const tauLevels = levels.map(x => x.tau);
  // 3) the predictions of the test kits with these taus (the report below), 70 → 100 %
  const rows = [];
  folds.forEach(({ model, idx, test }, i) => {
    progress(0.7 + (i / folds.length) * 0.3, "predict");
    const every = Math.max(1, Math.floor(test.length / 10));
    for (const [j, k] of test.entries()) {
      if (j % every === 0) progress(0.7 + ((i + j / test.length) / folds.length) * 0.3, "predict");
      rows.push(score(k, predict(k.values, model, { tauLevels, trace: true }), model, idx, T));
    }
  });
  progress(1, "predict");
  const best = { tau: tauAll };
  const zoneRows = rows.filter(r => r.zone), nonRows = rows.filter(r => !r.zone);
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
  const okRows = zoneRows.filter(r => r.status === "ok");
  const steps = rows.flatMap(r => r.steps);
  const BINS = [[0.5, 0.7], [0.7, 0.9], [0.9, 0.99], [0.99, 1.01]];
  const calibration = BINS.map(([lo, hi]) => {
    const s = steps.filter(x => x.pBest >= lo && x.pBest < hi);
    return { bin: `${Math.round(lo * 100)}–${Math.min(100, Math.round(hi * 100))} %`, n: s.length, meanP: s.length ? Math.round((s.reduce((a, x) => a + x.pBest, 0) / s.length) * 1000) / 10 : null,
             right: pct(s.filter(x => x.right).length, s.length) };
  });
  // per branch: share of its kits for which the prediction reaches it (or deeper, on the same line)
  const byNode = new Map();
  for (const r of zoneRows) for (const id of r.path) {
    if (!byNode.has(id)) byNode.set(id, { n: 0, reach: 0 });
    const b = byNode.get(id); b.n++; if (r.reached.has(id)) b.reach++;
  }
  const branches = [...byNode].filter(([, b]) => b.n >= 20).map(([id, b]) => ({ id, name: T.nodes.get(id)?.name, depth: T.up(id).length - 1, n: b.n, reach: pct(b.reach, b.n) }))
    .sort((a, b) => a.depth - b.depth || b.n - a.n).slice(0, 60);
  for (const k of usable) delete k._path;
  return {
    folds: o.folds, tau: best.tau, taus, tauLevels, levels,
    tested: rows.length,
    root: { n: rows.filter(r => r.status === "ok" && r.rootKnown).length, right: pct(rows.filter(r => r.rootRight).length, rows.filter(r => r.status === "ok" && r.rootKnown).length) },
    zone: { n: zoneRows.length, consistent: pct(okRows.filter(r => r.consistent).length, zoneRows.length), wrong: pct(okRows.filter(r => !r.consistent).length, zoneRows.length),
            precise: pct(okRows.filter(r => r.precise).length, zoneRows.length), few: pct(zoneRows.filter(r => r.status === "few").length, zoneRows.length),
            unknown: pct(zoneRows.filter(r => r.status === "unknown").length, zoneRows.length),
            meanDepth: okRows.length ? Math.round((okRows.reduce((a, r) => a + r.depth, 0) / okRows.length) * 10) / 10 : null },
    nonZone: { n: nonRows.length, right: pct(nonRows.filter(r => r.status === "ok" && r.rootRight).length, nonRows.length) },
    calibration, branches,
  };
}

/** one kit of a test fold: was the zone right, is the branch found on the kit's line, how deep, and every step's confidence */
function score(k, r, model, idx, T) {
  const zone = !k.nonZone, path = k._path || [];
  const row = { zone, status: r.status, steps: [], path, reached: new Set(), rootKnown: true };
  if (r.status !== "ok") return row;
  row.rootRight = r.inZone === zone;
  const t0 = r.trace?.[0];
  if (t0 && t0.node === null) {
    const pz = t0.classes.find(c => c.key === String(model.root))?.p ?? 1;
    row.steps.push({ pBest: Math.max(pz, 1 - pz), right: (pz >= 0.5) === zone, pTrue: zone ? pz : 1 - pz });
  }
  if (!zone || !r.inZone) { row.consistent = false; row.depth = 0; return row; }
  // steps down the tree where the truth is known: the kit's label is under one child (or is the rest of N)
  for (const s of r.trace.filter(x => x.node !== null)) {
    const i = path.indexOf(s.node);
    if (i < 0) break;
    const next = path[i + 1];
    let truth = null;
    if (next !== undefined) truth = idx.node.get(next) && idx.node.get(s.node).kids.includes(next) ? String(next) : s.classes.some(c => c.key === `${s.node}*`) ? `${s.node}*` : null;
    else if (k.exact && s.classes.some(c => c.key === `${s.node}*`)) truth = `${s.node}*`;
    if (!truth) continue;
    row.steps.push({ pBest: s.classes[0].p, right: s.classes[0].key === truth, pTrue: s.classes.find(c => c.key === truth)?.p ?? 1e-9 });
  }
  const pred = r.best.id, predUp = T.up(pred);                     // pred … root
  for (const id of predUp) row.reached.add(id);
  const onLine = path.includes(pred);                              // the prediction is the label or one of its ancestors
  const below = predUp.includes(k.label) && pred !== k.label;      // deeper than the label: right only if the label was « at least »
  let consistent = onLine || (below && !k.exact);
  // « X, none of its known sub-branches » while the kit is in one of them: wrong
  if (consistent && r.best.rest) { const i = path.indexOf(pred), next = path[i + 1]; if (next !== undefined && idx.node.get(pred)?.kids.includes(next)) consistent = false; }
  row.consistent = consistent;
  row.precise = consistent && (pred === k.label || (below && !k.exact));
  row.depth = predUp.length - 1;
  return row;
}

// ---------------------------------------------------------------------------------------------------------------
// V0.8.119 — « aiguillage » (router): which zone (J1, J2, E, R…) before the model of that zone. The router is a model of the
// same kind with one level: a root « Y » whose children are the zones that have a model in service, plus « other »
// (kits of another haplogroup). zoneTree() builds that tree; routedPredict() chains the router and the zone model.
// ---------------------------------------------------------------------------------------------------------------
export const ROUTER = "*", OTHER = "other";
/** the tree of a router: root 0 « Y », zones 1…n, « other » (id n + 1) */
export function routerTree(zones) {
  return { root: 0, nodes: [{ id: 0, name: "Y", parent: null }, ...zones.map((z, i) => ({ id: i + 1, name: z, parent: 0 })), { id: zones.length + 1, name: OTHER, parent: 0 }] };
}
/**
 * input → { status, zone, router: { p, classes } | null, result (predict() of the zone model) | null, outside: bool }
 * router: router model or null; models: { zoneName: model }. Without router: one zone → its own « zone / not zone »;
 * several zones → the zone whose model gives the highest probability of being in it.
 */
export function routedPredict(input, router, models, options = {}) {
  const names = Object.keys(models);
  if (!names.length) return { status: "none", zone: null, router: null, result: null, outside: false };
  if (router) {
    const r = predict(input, router, { ...options, minConfidence: 0 });
    if (r.status !== "ok") return { status: r.status, compared: r.compared, zone: null, router: null, result: null, outside: false };
    const step = r.steps.find(s => s.level === 1) || r.steps[0];
    const classes = step.classes.map(c => (c.name === OTHER ? { ...c, non: true, other: true, name: null } : c));
    const best = classes[0];
    const routerInfo = { p: best.p, classes, chosen: best.key, version: router.version };
    if (best.non || !models[best.name]) return { status: "ok", zone: null, router: routerInfo, result: null, outside: true };
    const result = predict(input, models[best.name], { ...options, zoneStep: { p: best.p, chosen: best.key, classes } });
    return { status: result.status, zone: best.name, router: routerInfo, result, outside: false };
  }
  const all = names.map(z => ({ z, r: predict(input, models[z], options) }));
  const ok = all.filter(x => x.r.status === "ok");
  if (!ok.length) return { status: all[0].r.status, compared: all[0].r.compared, zone: null, router: null, result: all[0].r, outside: false };
  const best = ok.reduce((a, x) => ((x.r.pZone ?? 0) > (a.r.pZone ?? 0) ? x : a));
  return { status: "ok", zone: best.z, router: null, result: best.r, outside: best.r.inZone === false };
}
