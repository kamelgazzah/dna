// V0.8.118 — drawings of a haplogroup prediction (shared/predict.js result), as SVG text: the same drawing on screen (dark
// theme of the app) and in the exported card (white, for printing and sharing). Three chart modes:
//   bars   — confidence of the whole path, level by level (sure: solid; probable: hatched), with the threshold;
//   levels — the choice at every level: one 100 % bar split between the candidate branches (the chosen one coloured);
//   tree   — the path drawn as a branch of the tree, with the sister branches set aside at every level.
// Every text is escaped: the result is safe to insert as HTML. The brand (name and mark) is set here, in one place.

export const BRAND = { name: "Y-STR Predictor", by: "by SmartDNA" };     // provisional name, until the brand is chosen

export const THEMES = {
  dark:  { bg: "#12263b", ink: "#e8eef4", muted: "#9fb2c4", accent: "#16b29c", onAccent: "#0b1a2a", other: "#5b7186", grid: "rgba(255,255,255,.14)", gap: "#12263b" },
  light: { bg: "#ffffff", ink: "#0b1a2a", muted: "#5b6b7b", accent: "#00977c", onAccent: "#ffffff", other: "#b8c4cf", grid: "#e3e8ee", gap: "#ffffff" },
};
const FONT = "Inter, system-ui, 'Segoe UI', Arial, sans-serif";
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const r1 = x => Math.round(x * 10) / 10;
let uid = 0;

/** the rows of each mode, from a prediction */
function pathRows(out) {
  const rows = (out.path || []).map((x, i, a) => ({ name: x.name + (i === a.length - 1 && out.best?.rest ? " *" : ""), p: x.p, cum: x.cum, sure: true }));
  for (const x of out.probable || []) rows.push({ name: x.name + (x.rest ? " *" : ""), p: x.p, cum: x.cum, sure: false });
  return rows;
}
const className = (c, L) => (c.non ? (c.other ? L.otherHaplo || L.notZone : L.notZone) : `${c.name}${c.rest ? " *" : ""}`);

/**
 * chart(out, opts) → { svg: inner SVG text (no <svg> element), height }
 * opts: mode, width, theme (THEMES.x), L (labels: sure, probable, threshold, notZone, others, zoneOrNot), pct (p 0…1 → « 97,6 % »),
 *       minConfidence, x/y offset (for the card)
 */
export function chart(out, { mode = "bars", width = 640, theme = THEMES.dark, L, pct, minConfidence = 0.9, x0 = 0, y0 = 0 }) {
  const id = `pz${++uid}`;
  const T = theme, parts = [];
  const hatch = `<defs><pattern id="${id}h" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" fill="${T.accent}" opacity=".28"/><rect width="2.5" height="6" fill="${T.accent}"/></pattern></defs>`;
  parts.push(hatch);
  const text = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" fill="${o.fill || T.ink}" font-size="${o.size || 12}"${o.weight ? ` font-weight="${o.weight}"` : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}>${esc(s)}</text>`;
  let h = 0;
  if (mode === "bars") {
    const rows = pathRows(out), lw = 150, bx = x0 + lw, bw = width - lw - 70, rh = 26;
    const top = y0 + 22;
    rows.forEach((r, i) => {
      const y = top + i * rh, w = Math.max(2, bw * r.cum);
      parts.push(text(x0, y + 13, r.name, { weight: r.sure ? 600 : 400, fill: r.sure ? T.ink : T.muted }));
      parts.push(`<rect x="${r1(bx)}" y="${r1(y + 3)}" width="${r1(bw)}" height="14" rx="3" fill="${T.grid}"/>`);
      parts.push(`<rect x="${r1(bx)}" y="${r1(y + 3)}" width="${r1(w)}" height="14" rx="3" fill="${r.sure ? T.accent : `url(#${id}h)`}"/>`);
      parts.push(text(bx + w + 6, y + 14, pct(r.cum), { size: 11, fill: r.sure ? T.ink : T.muted }));
    });
    const tx = bx + bw * minConfidence, bottom = top + rows.length * rh;
    parts.push(`<line x1="${r1(tx)}" x2="${r1(tx)}" y1="${r1(top - 4)}" y2="${r1(bottom)}" stroke="${T.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
    parts.push(text(tx, top - 8, `${L.threshold} ${pct(minConfidence)}`, { size: 10, fill: T.muted, anchor: "middle" }));
    h = bottom - y0 + 8;
  } else if (mode === "levels") {
    const steps = out.steps || [], lw = 150, bx = x0 + lw, bw = width - lw - 4, rh = 40;
    const top = y0 + 6;
    steps.forEach((s, i) => {
      const y = top + i * rh;
      const parent = s.node == null ? (s.router ? L.which || L.zoneOrNot : L.zoneOrNot) : `${(out.path.find(x => x.id === s.node) || (out.probable || []).find(x => x.id === s.node) || { name: "" }).name} ›`;
      parts.push(text(x0, y + 15, parent, { weight: s.certain ? 600 : 400, fill: s.certain ? T.ink : T.muted }));
      const cls = [...s.classes];
      const rest = 1 - cls.reduce((a, c) => a + c.p, 0);
      if (rest > 0.0005) cls.push({ key: "__others", others: true, p: rest });
      let x = bx;
      for (const c of cls) {
        const w = bw * c.p;
        if (w < 0.5) continue;
        const chosen = c.key === s.chosen;
        const fill = chosen ? (s.certain ? T.accent : `url(#${id}h)`) : T.other;
        parts.push(`<rect x="${r1(x)}" y="${r1(y + 2)}" width="${r1(Math.max(0.5, w - 2))}" height="18" rx="3" fill="${fill}"/>`);
        const label = `${c.others ? L.others : className(c, L)} ${pct(c.p)}`;
        if (w > label.length * 6.2 + 8) parts.push(text(x + 5, y + 15, label, { size: 11, fill: chosen && s.certain ? T.onAccent : T.ink, weight: chosen ? 600 : 400 }));
        x += w;
      }
      // under the bar: what did not fit inside (the chosen branch first, then the small ones), and « probable » when uncertain
      const fits = c => bw * c.p > `${c.others ? L.others : className(c, L)} ${pct(c.p)}`.length * 6.2 + 8;
      const ch = s.classes.find(c => c.key === s.chosen);
      const small = cls.filter(c => c.key !== s.chosen && !fits(c) && c.p >= 0.0005);
      const under = [ch && !fits(ch) ? `${className(ch, L)} ${pct(ch.p)}${s.certain ? "" : ` (${L.probable})`}` : !s.certain && L.probable,
                     ...small.slice(0, 3).map(c => `${c.others ? L.others : className(c, L)} ${pct(c.p)}`)].filter(Boolean).join(" · ");
      if (under) parts.push(text(bx, y + 33, under, { size: 10, fill: T.muted }));
    });
    h = steps.length * rh + 10;
  } else {
    // tree: the chosen branch on a vertical line, the sisters on the right of their level
    const steps = (out.steps || []).filter(s => s.node != null), rh = 46, cx = x0 + 14;
    const root = out.path?.[0];
    let y = y0 + 16;
    parts.push(`<circle cx="${cx}" cy="${y}" r="7" fill="${T.accent}"/>`);
    parts.push(text(cx + 14, y + 4, `${root?.name || ""} ${pct(out.pZone ?? 1)}`, { weight: 600 }));
    const z = (out.steps || []).find(s => s.node == null), zs = z ? z.classes.filter(c => c.key !== z.chosen && c.p >= 0.005).slice(0, 3) : [];
    if (zs.length) parts.push(text(x0 + 250, y + 4, zs.map(c => `${className(c, L)} ${pct(c.p)}`).join(" · "), { size: 11, fill: T.muted }));
    for (const s of steps) {
      const ny = y + rh;
      const ch = s.classes.find(c => c.key === s.chosen);
      const sisters = s.classes.filter(c => c.key !== s.chosen && c.p >= 0.005).slice(0, 3);
      parts.push(`<line x1="${cx}" y1="${y + 7}" x2="${cx}" y2="${ny - 7}" stroke="${s.certain ? T.accent : T.muted}" stroke-width="2"${s.certain ? "" : ` stroke-dasharray="4 3"`}/>`);
      parts.push(`<circle cx="${cx}" cy="${ny}" r="7" fill="${s.certain ? T.accent : `url(#${id}h)`}" stroke="${T.accent}" stroke-width="${s.certain ? 0 : 1.5}"/>`);
      parts.push(text(cx + 14, ny + 4, `${className(ch, L)} ${pct(ch.p)}${s.certain ? "" : ` · ${L.probable}`}`, { weight: s.certain ? 600 : 400, fill: s.certain ? T.ink : T.muted }));
      // the sisters of at least 0.5 %, on one line beside the level (one curve, no crossing)
      if (sisters.length) {
        const sx = x0 + 250, sy = y + rh / 2;
        parts.push(`<path d="M${cx} ${y + 7} C ${cx} ${sy}, ${sx - 40} ${sy}, ${sx - 8} ${sy}" fill="none" stroke="${T.other}" stroke-width="1.2"/>`);
        parts.push(`<circle cx="${r1(sx)}" cy="${r1(sy)}" r="4.5" fill="none" stroke="${T.other}" stroke-width="1.5"/>`);
        parts.push(text(sx + 9, sy + 4, sisters.map(c => `${className(c, L)} ${pct(c.p)}`).join(" · "), { size: 11, fill: T.muted }));
      }
      y = ny;
    }
    h = y - y0 + 18;
  }
  return { svg: parts.join(""), height: h };
}

/** legend of the chart (sure / probable / threshold), as SVG text at (x, y) */
function legend(mode, { theme: T, L, x, y, id }) {
  const out = [`<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" fill="${T.accent}" opacity=".28"/><rect width="2.5" height="6" fill="${T.accent}"/></pattern></defs>`];
  const item = (dx, fill, label) => `<rect x="${x + dx}" y="${y - 9}" width="12" height="10" rx="2" fill="${fill}"/><text x="${x + dx + 17}" y="${y}" fill="${T.muted}" font-size="11">${esc(label)}</text>`;
  out.push(item(0, T.accent, L.sure), item(70, `url(#${id})`, L.probableLong));
  if (mode === "levels" || mode === "tree") out.push(item(70 + 17 + L.probableLong.length * 6 + 18, T.other, L.otherBranches));
  if (mode === "bars") out.push(`<line x1="${x + 70 + 17 + L.probableLong.length * 6 + 18}" x2="${x + 70 + 17 + L.probableLong.length * 6 + 18}" y1="${y - 10}" y2="${y + 1}" stroke="${T.muted}" stroke-dasharray="3 2"/><text x="${x + 70 + 17 + L.probableLong.length * 6 + 24}" y="${y}" fill="${T.muted}" font-size="11">${esc(L.thresholdLong)}</text>`);
  return out.join("");
}

/** the chart alone, as a whole <svg> (screen) */
export function screenSvg(out, opts) {
  const width = opts.width || 640, T = opts.theme || THEMES.dark;
  const c = chart(out, { ...opts, width, theme: T, x0: 0, y0: 22 });
  const H = c.height + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" width="${width}" height="${H}" font-family="${esc(FONT)}" role="img" aria-label="${esc(opts.L.aria)}">`
    + legend(opts.mode, { theme: T, L: opts.L, x: 0, y: 12, id: `pl${++uid}` }) + c.svg + "</svg>";
}

/** the mark of the brand: a rounded square with a branching Y (a tree read from the root) */
function mark(x, y, s, T) {
  const k = s / 40;
  return `<g transform="translate(${x} ${y}) scale(${k})"><rect width="40" height="40" rx="9" fill="${T.accent}"/>`
    + `<path d="M20 33 V21 M20 21 L11 11 M20 21 L29 11 M29 11 L25 6 M29 11 L34 7" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" fill="none"/>`
    + `<circle cx="20" cy="33" r="2.6" fill="#ffffff"/></g>`;
}

/**
 * The card to export (always light): brand, result, chart, haplotype, date and version of the predictor.
 * info: { title, resultLine, probableLine, notice, predicted (date text), predictor (version text), haplotype: [[marker, value, decisive]],
 *         haplotypeTitle, rtl }
 */
export function cardSvg(out, opts, info) {
  const W = 900, T = THEMES.light, pad = 36, L = opts.L, parts = [];
  // a sentence: left-aligned, or right-aligned and right to left (Arabic); branch names, chart and haplotype stay left to right
  const say = (yy, s, o = {}) => (info.rtl
    ? `<text x="${W - pad}" y="${yy}" direction="rtl" text-anchor="start" fill="${o.fill || T.ink}" font-size="${o.size || 13}"${o.weight ? ` font-weight="${o.weight}"` : ""}>${esc(s)}</text>`
    : `<text x="${pad}" y="${yy}" fill="${o.fill || T.ink}" font-size="${o.size || 13}"${o.weight ? ` font-weight="${o.weight}"` : ""}>${esc(s)}</text>`);
  let y = pad;
  parts.push(mark(pad, y, 44, T));
  parts.push(`<text x="${pad + 58}" y="${y + 20}" fill="${T.ink}" font-size="22" font-weight="700">${esc(BRAND.name)}</text>`);
  parts.push(`<text x="${pad + 58}" y="${y + 39}" fill="${T.muted}" font-size="13">${esc(BRAND.by)}</text>`);
  const dirR = info.rtl ? ` direction="rtl" text-anchor="start"` : ` text-anchor="end"`;
  parts.push(`<text x="${W - pad}" y="${y + 20}" fill="${T.muted}" font-size="12"${dirR}>${esc(info.predicted)}</text>`);
  parts.push(`<text x="${W - pad}" y="${y + 38}" fill="${T.muted}" font-size="12"${dirR}>${esc(info.predictor)}</text>`);
  y += 70;
  parts.push(`<line x1="${pad}" x2="${W - pad}" y1="${y}" y2="${y}" stroke="${T.grid}"/>`);
  y += 30;
  parts.push(say(y, info.title, { fill: T.muted }));
  y += 30;
  parts.push(say(y, info.resultLine, { size: 24, weight: 700 }));
  if (info.probableLine) { y += 24; parts.push(say(y, info.probableLine, { size: 14 })); }
  y += 30;
  parts.push(legend(opts.mode, { theme: T, L, x: pad, y, id: `cl${++uid}` }));
  y += 14;
  const c = chart(out, { ...opts, width: W - 2 * pad, theme: T, x0: pad, y0: y });
  parts.push(c.svg);
  y += c.height + 16;
  // haplotype: 8 cells per row, the decisive markers in bold
  parts.push(say(y, info.haplotypeTitle, { fill: T.muted }));
  y += 12;
  const per = 8, cw = (W - 2 * pad) / per, ch = 22;
  info.haplotype.forEach(([m, v, key], i) => {
    const cx = pad + (i % per) * cw, cy = y + Math.floor(i / per) * ch;
    parts.push(`<rect x="${r1(cx)}" y="${r1(cy)}" width="${r1(cw - 4)}" height="${ch - 4}" rx="3" fill="${key ? "#e3f4f1" : "#f3f6f9"}"/>`);
    parts.push(`<text x="${r1(cx + 6)}" y="${r1(cy + 13)}" fill="${T.muted}" font-size="10">${esc(m)}</text>`);
    parts.push(`<text x="${r1(cx + cw - 10)}" y="${r1(cy + 13)}" fill="${T.ink}" font-size="11" text-anchor="end"${key ? ` font-weight="700"` : ""}>${esc(v)}</text>`);
  });
  y += Math.ceil(info.haplotype.length / per) * ch + 18;
  parts.push(`<line x1="${pad}" x2="${W - pad}" y1="${y}" y2="${y}" stroke="${T.grid}"/>`);
  y += 20;
  for (const line of info.notice) { parts.push(say(y, line, { fill: T.muted, size: 11 })); y += 16; }
  const H = y + pad - 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${esc(FONT)}">`
    + `<rect width="${W}" height="${H}" fill="${T.bg}"/>` + parts.join("") + "</svg>";
}

/** download helpers: the SVG text as a file, or drawn as a PNG (2×) */
export function saveSvg(text, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "image/svg+xml;charset=utf-8" }));
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function savePng(text, filename, scale = 2) {
  const m = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(text);
  const w = Number(m?.[1] || 900), h = Number(m?.[2] || 600);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = w * scale; c.height = h * scale;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(b => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
}
