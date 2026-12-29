// Page « Y haplogroup prediction » (predict_<lang>.html, SmartDNA V0.9.29): the predictor is the public page of SmartDNA
// (/p/predict?lang=…), shown here in a frame. The computation is done by the SmartDNA server; this site holds no model.
// Address of SmartDNA: site-config.json ("api"; the site opened locally uses the local SmartDNA, see js/scripts.js).
(() => {
  const box = document.getElementById("ypredict");
  if (!box) return;
  const d = box.dataset;
  const msg = document.getElementById("yp-loading");
  const cfg = window.siteConfig || fetch("site-config.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : {})).catch(() => ({}))
    .then(c => (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? { ...c, api: String(c.localApi || "http://localhost:3001").replace(/\/+$/, "") } : c));
  Promise.resolve(cfg).then(c => {
    const api = String(c?.api || "https://ydna.onrender.com").replace(/\/+$/, "");
    const url = `${api}/p/predict?lang=${encodeURIComponent(d.lang || "en")}`;
    const origin = new URL(api).origin;
    const frame = document.createElement("iframe");
    frame.className = "yp-frame";
    frame.title = d.title || "Prediction";
    frame.src = url;
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    frame.setAttribute("allow", "clipboard-write");
    let loaded = false;
    frame.addEventListener("load", () => { loaded = true; msg.hidden = true; frame.classList.add("yp-ready"); });
    // the server sleeps when nobody uses it (up to a minute to wake up): after 20 s, a link to open it in a new window
    setTimeout(() => {
      if (loaded) return;
      msg.textContent = `${d.slow} `;
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = d.open;
      msg.append(a);
    }, 20000);
    // the page tells its height: the frame grows with it (no inner scroll bar)
    addEventListener("message", e => {
      if (e.origin !== origin || e.source !== frame.contentWindow || e.data?.type !== "smartdna-predict-height") return;
      const h = Number(e.data.h);
      if (h > 100 && h < 20000) frame.style.height = `${h + 4}px`;
    });
    box.append(frame);
  });
})();
