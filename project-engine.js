/* The project engine: pages of steps that check themselves, autosave, a score and a PDF.
   Item types: num, pair, mc, table, lines (plot lines on a grid), data (the student's own number), pick (no wrong answer),
   text (credit for meeting the word count), sim (runs a chance game). A project's pages(R, v) runs again whenever an answer
   changes; v("id") is a number the student typed or was checked on, so later steps use the student's own numbers. */
(function () {
  "use strict";
  const { esc, codeOK, rng, parse, round, today, nice, codeRow, wire } = window.QLS, C = window.QUIZ_CONFIG, Z = window.PROJECT, KEY = "qls-" + Z.id + "-v1", $ = (s) => document.querySelector(s), app = $("#app");
  let S = null, preview = false, PG = [];
  try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
  const keep = () => { if (!preview) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage is off */ } };
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const v = (id) => { const x = parse(S.ans[id]); return isFinite(x) ? x : NaN; };
  function build() {
    PG = Z.pages(rng(S.seed), v, S); let n = 0;
    PG.forEach((p) => p.items.forEach((q) => { q.n = ++n; q.decimals = q.decimals || 0; q.points = q.points || 1;
      if (q.g) q.g.ymin = q.g.ymin || 0;
      if (q.type === "mc") { const r = q.choices[0]; q.opts = rng((S.seed + hash(q.id)) >>> 0).shuffle([...new Set(q.choices)]); q.right = r; } }));
  }
  const items = () => PG.flatMap((p) => p.items), st = (q) => S.st[q.id] || (S.st[q.id] = { t: 0, done: false, share: 0 });
  const words = (s) => (String(s || "").trim().match(/\S+/g) || []);
  const okNum = (x, q) => { if (!isFinite(x)) return false; const a = q.answer, t = q.tol != null ? q.tol : q.decimals ? 0.6 * Math.pow(10, -q.decimals) : 1e-9; return Math.abs(x - a) <= t + 1e-9 || (q.decimals > 0 && Math.abs(x - round(a, q.decimals)) < 1e-9); };
  const fmt = (x, q) => { const s = q && q.show ? q.show : (Math.round(x * 1e8) / 1e8).toLocaleString("en-US", { minimumFractionDigits: (q && q.decimals) || 0, maximumFractionDigits: (q && q.decimals) || 6 }); return (x < 0 && !(q && q.show) ? "−" : "") + (q && q.unit === "$" ? "$" : "") + s.replace("-", ""); };
  const right = (q) => { switch (q.type) { case "mc": return q.right; case "num": return fmt(q.answer, q) + (q.unitAfter ? " " + q.unitAfter : ""); case "pair": return q.answer.map((a) => fmt(a, q)).join(" and "); case "table": return q.rows.map((r) => `${r.name}: ${r.cells.map((x) => fmt(x, q)).join(", ")}`).join("<br>"); case "lines": return q.lines.map((l) => l.name).join("<br>"); default: return ""; } };
  // returns the share of the answer that is right (0 to 1), or null when it isn't filled in
  function test(q) {
    const a = S.ans[q.id];
    if (q.type === "mc") return a == null ? null : q.opts[a] === q.right ? 1 : 0;
    if (q.type === "num") return !String(a || "").trim() ? null : okNum(parse(a), q) ? 1 : 0;
    if (q.type === "pair") { if (!a || !a[0] || !a[1]) return null; const [x, y] = a.map(parse), [p, r] = q.answer, e = (m, b) => okNum(m, { answer: b, decimals: q.decimals }); return (e(x, p) && e(y, r)) || (e(x, r) && e(y, p)) ? 1 : 0; }
    if (q.type === "table") { const w = q.rows.flatMap((r) => r.cells); if (!a || w.some((_, i) => !String(a[i] || "").trim())) return null; return w.filter((x, i) => okNum(parse(a[i]), { answer: x, decimals: q.decimals, tol: q.tol })).length / w.length; }
    if (q.type === "lines") { if (!a || q.lines.some((_, i) => !a[i] || a[i].length < 2)) return null; const t = (q.g.ymax - q.g.ymin) * 0.035; return q.lines.filter((l, i) => Math.abs(a[i][0][0] - a[i][1][0]) >= q.g.xmax * 0.25 && a[i].every(([x, y]) => Math.abs(y - (l.m * x + l.b)) <= t)).length / q.lines.length; }
    return 0;
  }
  function ready(q) { // ungraded items: finished when filled in
    const a = S.ans[q.id];
    if (q.type === "pick") return a != null;
    if (q.type === "data") { const x = parse(a); return isFinite(x) && x >= q.min && x <= q.max && (!q.int || x === Math.floor(x)); }
    if (q.type === "text") { const w = words(a); return w.length >= q.words && (q.words < 6 || new Set(w.map((x) => x.toLowerCase())).size >= q.words * 0.45); }
    if (q.type === "sim") return !!a;
    return st(q).done;
  }
  const free = (q) => ["pick", "data", "text", "sim"].includes(q.type);
  const earned = (q) => (free(q) ? (ready(q) ? q.points : 0) : st(q).done ? q.points * st(q).share : 0);
  const pageDone = (p) => p.items.every(ready), num = (x) => String(Math.round(x * 100) / 100);
  const score = () => { const I = items(), t = I.reduce((s, q) => s + q.points, 0), e = I.reduce((s, q) => s + earned(q), 0); return { e, t, pct: Math.round((e / t) * 1000) / 10 }; };

  // ----- graphs -----
  const X0 = 62, Y0 = 14, GW = 420, GH = 260;
  function graph(g, lines, pts) {
    const ymin = g.ymin || 0, sx = (x) => X0 + (x / g.xmax) * GW, sy = (y) => Y0 + GH - ((y - ymin) / (g.ymax - ymin)) * GH; let s = "";
    for (let x = 0; x <= g.xmax + 1e-9; x += g.xstep) s += `<path class="gl" d="M${sx(x)} ${Y0}V${Y0 + GH}"/><text x="${sx(x)}" y="${Y0 + GH + 17}" text-anchor="middle">${x.toLocaleString("en-US")}</text>`;
    for (let y = ymin; y <= g.ymax + 1e-9; y += g.ystep) s += `<path class="gl" d="M${X0} ${sy(y)}H${X0 + GW}"/><text x="${X0 - 6}" y="${sy(y) + 4}" text-anchor="end">${y.toLocaleString("en-US").replace("-", "−")}</text>`;
    s += `<path class="ax" d="M${X0} ${Y0}V${Y0 + GH}M${X0} ${sy(0)}H${X0 + GW}"/><text x="${X0 + GW / 2}" y="${Y0 + GH + 36}" text-anchor="middle">${g.xl}</text>`;
    (lines || []).forEach((l, i) => { const f = l.f || ((x) => l.m * x + l.b), n = l.f ? 60 : 1; let d = ""; for (let k = 0; k <= n; k++) { const x = (l.x0 || 0) + ((g.xmax - (l.x0 || 0)) * k) / n; d += (k ? "L" : "M") + sx(x).toFixed(1) + " " + sy(f(x)).toFixed(1); } s += `<path class="ln ln${i}" clip-path="url(#clip)" d="${d}"/>`; });
    (pts || []).forEach((p) => (s += `<circle class="pt pt${p.i || 0}" cx="${sx(p.x)}" cy="${sy(p.y)}" r="6"/>${p.t ? `<text class="pl2" x="${sx(p.x) + 10}" y="${sy(p.y) + 18}">${p.t}</text>` : ""}`));
    return `<clipPath id="clip"><rect x="${X0}" y="${Y0}" width="${GW}" height="${GH}"/></clipPath>${s}`;
  }
  window.QLSGraph = (g, lines, pts, alt) => `<svg class="graph" viewBox="0 0 500 316" role="img" aria-label="${esc(alt || "Graph")}">${graph(g, lines, pts)}</svg>`;

  // ----- items on the page -----
  const field = (q, i, val, l) => `<span class="ans">${q.unit === "$" ? '<span class="u">$</span>' : ""}<input class="num" data-q="${q.id}"${i == null ? "" : ` data-i="${i}"`} aria-label="${esc(l)}" autocomplete="off" value="${esc(val == null ? "" : val)}"${st(q).done ? " disabled" : ""}>${q.unitAfter ? `<span class="u">${q.unitAfter}</span>` : ""}</span>`;
  function body(q) {
    const a = S.ans[q.id], dn = st(q).done, sel = q.type === "pick" ? q.options : q.opts;
    switch (q.type) {
      case "mc": case "pick": return `<div class="opts" role="radiogroup" aria-label="Answer choices">${sel.map((o, i) => `<label class="opt${a === i ? " on" : ""}"><input type="radio" name="r-${q.id}" data-q="${q.id}" value="${i}"${a === i ? " checked" : ""}${dn ? " disabled" : ""}><span>${o}</span></label>`).join("")}</div>`;
      case "num": case "data": return `<div class="answers">${field(q, null, a, "Your answer")}</div>${q.type === "data" ? `<p class="muted small">${q.note || `From ${fmt(q.min)} to ${fmt(q.max)}.`}</p>` : ""}`;
      case "pair": return `<div class="answers">${field(q, 0, a && a[0], "First answer")}<span class="u">and</span>${field(q, 1, a && a[1], "Second answer")}</div>`;
      case "table": { let k = 0; return `<div class="scroll"><table class="qt tb"><tr><th>${q.head}</th>${q.cols.map((c) => `<th>${c}</th>`).join("")}</tr>${q.rows.map((r) => `<tr><th>${r.name}</th>${r.cells.map((_, j) => { const i = k++; return `<td><input class="num cell${st(q).marks ? (st(q).marks[i] ? " good" : " miss") : ""}" data-q="${q.id}" data-i="${i}" aria-label="${esc(r.name.replace(/<[^>]+>/g, ""))}, ${esc(String(q.cols[j]))}" autocomplete="off" value="${esc(a && a[i] != null ? a[i] : "")}"${dn ? " disabled" : ""}></td>`; }).join("")}</tr>`).join("")}</table></div>`; }
      case "text": return `<textarea data-q="${q.id}" rows="${q.words > 20 ? 6 : 2}" aria-label="Your answer">${esc(a || "")}</textarea><p class="muted small" data-wc="${q.id}"></p>`;
      case "sim": return a ? `<p class="hint"><strong>${q.plays} plays:</strong> ${a.wins} wins and ${q.plays - a.wins} losses.</p>` : `<button class="btn" data-sim="${q.id}" type="button">▶ Play ${q.plays} times</button>`;
      case "lines": { const P = a || [], cur = S.sel && S.sel[q.id] || 0; const pts = P.flatMap((l, i) => (l || []).map(([x, y]) => ({ x, y, i }))); const ln = q.lines.map((_, i) => { const l = P[i]; if (!l || l.length < 2 || l[0][0] === l[1][0]) return null; const m = (l[1][1] - l[0][1]) / (l[1][0] - l[0][0]); return { m, b: l[0][1] - m * l[0][0] }; });
        const dl = dn ? q.lines : ln.map((l) => l || { m: 0, b: -1e9 });
        return `<div class="seg" role="group" aria-label="Which line are you plotting?">${q.lines.map((l, i) => `<button type="button" class="btn small sg${i}${i === cur ? " on" : ""}" data-sel="${q.id}" data-i="${i}" aria-pressed="${i === cur}"${dn ? " disabled" : ""}>${l.label}</button>`).join("")}<button type="button" class="btn small" data-clr="${q.id}"${dn ? " disabled" : ""}>Clear this line</button></div>
        <svg class="graph plot" data-plot="${q.id}" viewBox="0 0 500 316" tabindex="0" role="application" aria-label="Grid for plotting. Click two points for each line. With a keyboard, type points in the boxes below.">${graph(q.g, dl, dn ? [] : pts)}</svg>
        ${dn ? "" : `<details class="small"><summary>Type the points instead</summary><div class="answers">${[0, 1].map((k) => `<span class="ans">(<input class="num pt-in" data-p="${q.id}" data-k="${k}" data-c="0" aria-label="Point ${k + 1}, x" value="${P[cur] && P[cur][k] ? P[cur][k][0] : ""}">,<input class="num pt-in" data-p="${q.id}" data-k="${k}" data-c="1" aria-label="Point ${k + 1}, y" value="${P[cur] && P[cur][k] ? Math.round(P[cur][k][1]) : ""}">)</span>`).join("")}<button class="btn small" type="button" data-setp="${q.id}">Plot</button></div></details>`}`; }
    }
    return "";
  }
  function item(q) {
    const s = st(q), dn = free(q) ? ready(q) : s.done;
    const foot = free(q) ? "" : s.done ? `<div class="fb ${s.share >= C.tryCredit[C.tryCredit.length - 1] ? "ok" : "no"}"><strong>${s.share > C.revealCredit ? "✓ Correct." : "Here is the answer: " + right(q)}</strong>${q.work ? `<ol>${q.work.map((w) => `<li>${w}</li>`).join("")}</ol>` : ""}</div>` : `<div class="chk"><button class="btn primary" data-check="${q.id}" type="button">Check</button><span class="muted small">${s.t ? `${C.tryCredit.length - s.t} ${C.tryCredit.length - s.t === 1 ? "try" : "tries"} left` : ""}</span></div><div class="msg" data-m="${q.id}" role="status">${s.msg || ""}</div>`;
    return `<section class="card item${dn ? " fin" : ""}" id="i-${q.id}"><div class="qh"><h3>${dn ? '<span class="mk">✓</span> ' : ""}Step ${q.n}</h3><span class="pts">${free(q) || s.done ? num(earned(q)) + " / " : ""}${q.points} ${q.points === 1 ? "point" : "points"}${q.type === "text" || q.type === "pick" || q.type === "data" || q.type === "sim" ? " for completing it" : ""}</span></div><div class="prompt">${q.prompt}</div>${body(q)}${foot}</section>`;
  }
  const bars = () => `<nav class="jump pg" aria-label="Parts">${PG.map((p, i) => `<button type="button" data-pg="${i}" class="${i === S.cur ? "cur " : ""}${pageDone(p) ? "done" : ""}"${i <= S.max ? "" : " disabled"}>${pageDone(p) ? "✓ " : ""}${p.tab}</button>`).join("")}</nav>`;
  function show() {
    build(); if (S.done) return finished();
    const p = PG[S.cur], sc = score();
    app.innerHTML = `${preview ? '<p class="banner">Teacher preview. Nothing is saved.</p>' : ""}${bars()}<p class="run">Score so far: <strong>${num(sc.e)} of ${sc.t} points</strong></p><section class="card lead"><p class="sec">${p.day}</p><h2>${p.title}</h2>${p.html || ""}</section>${p.items.map(item).join("")}<div class="card"><p id="need" class="msg" role="status"></p><div class="nav"><button class="btn" id="pb" type="button"${S.cur ? "" : " disabled"}>← Back</button><button class="btn primary big" id="pn" type="button">${S.cur === PG.length - 1 ? "Submit my project" : "Next part →"}</button></div></div>
      <section class="card"><details><summary>Switching computers? Get a save code</summary><p class="small">Copy this code. On the other computer, choose “I have a save code” on the start page.</p><textarea id="sv" rows="3" readonly aria-label="Save code"></textarea><button class="btn small" id="cp" type="button">Copy</button></details></section>`;
    $("#sv").value = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    $("#cp").onclick = () => { $("#sv").select(); (navigator.clipboard ? navigator.clipboard.writeText($("#sv").value) : Promise.reject()).catch(() => document.execCommand("copy")); $("#cp").textContent = "Copied"; };
    PG[S.cur].items.filter((q) => q.type === "text").forEach(wc); wireAll();
  }
  const Q = (id) => items().find((q) => q.id === id);
  const wc = (q) => { const e = document.querySelector(`[data-wc="${q.id}"]`), n = words(S.ans[q.id]).length; if (e) e.textContent = ready(q) ? `${n} words. Done.` : n >= q.words ? "Use more of your own words." : `${n} of at least ${q.words} word${q.words === 1 ? "" : "s"}`; };
  function redraw(id, focus) { const y = scrollY; show(); scrollTo(0, y); if (focus) { const e = document.querySelector(focus); if (e) e.focus({ preventScroll: true }); } }
  function change(q) { // a changed input can change later steps that use it
    keep();
    if (q.type === "data" || (q.type === "pick" && q.drives)) { if (q.resets) q.resets.forEach((id) => { delete S.ans[id]; delete S.st[id]; }); keep(); }
  }
  function wireAll() {
    document.querySelectorAll("[data-pg]").forEach((b) => (b.onclick = () => { S.cur = Number(b.dataset.pg); keep(); show(); scrollTo(0, 0); }));
    document.querySelectorAll("input[type=radio][data-q]").forEach((r) => (r.onchange = () => { const q = Q(r.dataset.q); S.ans[q.id] = Number(r.value); change(q); if (q.type === "pick") redraw(q.id, `input[name="r-${q.id}"]:checked`); else document.querySelectorAll(`input[name="r-${q.id}"]`).forEach((x) => x.closest(".opt").classList.toggle("on", x.checked)); }));
    document.querySelectorAll("input.num[data-q]").forEach((r) => {
      r.oninput = () => { const q = Q(r.dataset.q); if (r.dataset.i != null) { const a = (S.ans[q.id] || []).slice(); a[r.dataset.i] = r.value; S.ans[q.id] = a; } else S.ans[q.id] = r.value; r.classList.remove("good", "miss"); keep(); };
      r.onchange = () => { const q = Q(r.dataset.q); if (q.type === "data") { change(q); const nx = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.q : null; setTimeout(() => { const f = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.q; redraw(q.id, f ? `[data-q="${f}"]` : nx ? `[data-q="${nx}"]` : null); }, 150); } };
      r.onkeydown = (e) => { if (e.key === "Enter") { const q = Q(r.dataset.q); if (free(q)) r.blur(); else check(q); } };
    });
    document.querySelectorAll("textarea[data-q]").forEach((t) => (t.oninput = () => { const q = Q(t.dataset.q); S.ans[q.id] = t.value; keep(); wc(q); })); document.querySelectorAll("textarea[data-q]").forEach((t) => (t.onchange = () => { const e = document.querySelector(`#i-${t.dataset.q} .pts`), q = Q(t.dataset.q); if (e) e.textContent = `${num(earned(q))} / ${q.points} ${q.points === 1 ? "point" : "points"} for completing it`; $(".run strong").textContent = `${num(score().e)} of ${score().t} points`; }));
    document.querySelectorAll("[data-check]").forEach((b) => (b.onclick = () => check(Q(b.dataset.check))));
    document.querySelectorAll("[data-sim]").forEach((b) => (b.onclick = () => { const q = Q(b.dataset.sim); if (!(q.p > 0 && q.p < 1)) return; let w = 0; for (let i = 0; i < q.plays; i++) if (Math.random() < q.p) w++; S.ans[q.id] = { wins: w }; keep(); redraw(q.id); }));
    document.querySelectorAll("[data-sel]").forEach((b) => (b.onclick = () => { S.sel = S.sel || {}; S.sel[b.dataset.sel] = Number(b.dataset.i); redraw(null, `[data-sel="${b.dataset.sel}"][data-i="${b.dataset.i}"]`); }));
    document.querySelectorAll("[data-clr]").forEach((b) => (b.onclick = () => { const id = b.dataset.clr, a = (S.ans[id] || []).slice(); a[(S.sel && S.sel[id]) || 0] = []; S.ans[id] = a; keep(); redraw(); }));
    document.querySelectorAll("[data-plot]").forEach((g) => (g.onclick = (e) => { const q = Q(g.dataset.plot); if (st(q).done) return; const r = g.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * 500, py = ((e.clientY - r.top) / r.height) * 316, ymin = q.g.ymin || 0; let x = ((px - X0) / GW) * q.g.xmax, y = ymin + ((Y0 + GH - py) / GH) * (q.g.ymax - ymin); if (x < -q.g.xstep / 2 || x > q.g.xmax + q.g.xstep / 2 || y < ymin - (q.g.ymax - ymin) * 0.04 || y > q.g.ymax + (q.g.ymax - ymin) * 0.04) return; y = Math.max(ymin, Math.min(q.g.ymax, y)); x = Math.max(0, Math.min(q.g.xmax, Math.round(x / q.g.xstep) * q.g.xstep)); plot(q, [x, y]); }));
    document.querySelectorAll("[data-setp]").forEach((b) => (b.onclick = () => { const id = b.dataset.setp, i = (S.sel && S.sel[id]) || 0, f = (k, c) => parse(document.querySelector(`.pt-in[data-p="${id}"][data-k="${k}"][data-c="${c}"]`).value), P = [[f(0, 0), f(0, 1)], [f(1, 0), f(1, 1)]]; if (P.flat().every(isFinite)) { const a = (S.ans[id] || []).slice(); a[i] = P; S.ans[id] = a; keep(); redraw(); } }));
    $("#pb").onclick = () => { S.cur--; keep(); show(); scrollTo(0, 0); };
    $("#pn").onclick = () => { build(); const left = PG[S.cur].items.filter((q) => !ready(q)); if (left.length) { $("#need").textContent = `Finish ${left.length === 1 ? "step" : "steps"} ${left.map((q) => q.n).join(", ")} first.`; return; }
      if (S.cur < PG.length - 1) { S.cur++; S.max = Math.max(S.max, S.cur); keep(); show(); scrollTo(0, 0); return; }
      const gap = PG.findIndex((p) => !pageDone(p)); if (gap >= 0) { S.cur = gap; keep(); show(); scrollTo(0, 0); return; }
      if ($("#pn").dataset.sure) { S.done = new Date().toISOString(); keep(); show(); scrollTo(0, 0); } else { $("#pn").dataset.sure = 1; $("#pn").textContent = "Yes, submit it"; $("#need").textContent = "You can't make changes after you submit."; } };
  }
  function plot(q, p) { const i = (S.sel && S.sel[q.id]) || 0, a = (S.ans[q.id] || []).slice(); a[i] = (a[i] || []).length >= 2 ? [p] : [...(a[i] || []), p]; S.ans[q.id] = a; if (a[i].length === 2 && i < q.lines.length - 1 && !(a[i + 1] || []).length) { S.sel = S.sel || {}; S.sel[q.id] = i + 1; } keep(); redraw(); }
  function check(q) {
    const s = st(q); if (s.done) return; const r = test(q);
    if (r == null) { s.msg = q.type === "lines" ? "Plot two points for each line first." : q.type === "table" ? "Fill in every box first." : "Answer it first."; redraw(q.id, `[data-q="${q.id}"]`); return; }
    if (q.type === "num" && !isFinite(parse(S.ans[q.id]))) { s.msg = "Type only a number, like 12 or 3.5."; redraw(q.id, `[data-q="${q.id}"]`); return; }
    if (q.type === "table") s.marks = q.rows.flatMap((x) => x.cells).map((x, i) => okNum(parse(S.ans[q.id][i]), { answer: x, decimals: q.decimals, tol: q.tol }));
    if (r === 1) { s.done = true; s.share = C.tryCredit[Math.min(s.t, C.tryCredit.length - 1)]; s.msg = ""; }
    else { s.t++; s.msg = (q.type === "table" ? "Fix the boxes marked in red. " : q.type === "lines" && r > 0 ? "One line is right. Fix the other one. " : "Not yet. ") + (q.hint || ""); if (s.t >= C.tryCredit.length) { s.done = true; s.share = C.revealCredit + (C.tryCredit[C.tryCredit.length - 1] - C.revealCredit) * r * (r < 1 ? 0.99 : 1); if (q.type === "num") S.ans[q.id + "__typed"] = S.ans[q.id]; if (q.type === "num") S.ans[q.id] = String(q.answer); } }
    keep(); redraw(q.id, s.done ? null : `[data-check="${q.id}"]`);
  }
  function ansText(q) {
    const a = S.ans[q.id]; switch (q.type) {
      case "mc": return q.opts[a]; case "pick": return q.options[a]; case "text": return esc(a); case "sim": return `${a.wins} wins in ${q.plays} plays`;
      case "num": { const t = S.ans[q.id + "__typed"]; return t != null ? `${esc(t)} (answer: ${right(q)})` : right(q); } case "data": return fmt(parse(a), q) + (q.unitAfter ? " " + q.unitAfter : "");
      case "pair": return a.map(esc).join(" and "); case "table": return `Table completed`; case "lines": return QLSGraph(q.g, q.lines, []); } return "";
  }
  function finished() {
    const sc = score(), d = (x) => new Date(x).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    app.innerHTML = `${preview ? '<p class="banner">Teacher preview. Nothing was saved.</p>' : ""}<section class="card score"><h2>Your score</h2><p class="big">${num(sc.e)} / ${sc.t} <span>${sc.pct}%</span></p><table class="qt">${PG.map((p) => `<tr><td>${p.title}</td><td>${num(p.items.reduce((s, q) => s + earned(q), 0))} / ${p.items.reduce((s, q) => s + q.points, 0)}</td></tr>`).join("")}</table><p><strong>Last step:</strong> save the PDF, then turn it in on Canvas.</p><button class="btn primary big" id="pr" type="button">Save my PDF</button><p class="muted small">In the print window, choose <strong>Save as PDF</strong>.</p></section><section class="card"><details><summary>Teacher: clear this project from this computer</summary>${codeRow("rs", "Teacher reset code", "Clear")}</details></section>`;
    $("#printSheet").innerHTML = `<h1>${C.course}: ${Z.title}</h1><table class="ph"><tr><td><strong>Student ID:</strong> ${esc(S.id)}</td><td><strong>Period:</strong> ${esc(S.per)} &nbsp; <strong>Group:</strong> ${esc(S.grp)}</td><td class="gr"><strong>Score:</strong> ${num(sc.e)} / ${sc.t} (${sc.pct}%)</td></tr><tr><td colspan="2"><strong>Submitted:</strong> ${d(S.done)}</td><td><strong>Started:</strong> ${d(S.started)}</td></tr></table>${PG.map((p) => `<h2>${p.title}</h2><table class="pl"><tr><th>#</th><th>Step</th><th>Student answer</th><th>Points</th></tr>${p.items.map((q) => `<tr><td>${q.n}</td>${q.type === "text" && q.words > 20 ? `<td colspan="2">${q.prompt}<div class="wr">${ansText(q)}</div></td>` : `<td>${q.prompt}</td><td>${ansText(q)}</td>`}<td>${num(earned(q))}/${q.points}</td></tr>`).join("")}</table>`).join("")}<p class="vc">Written answers earn points for completing them.${preview ? " TEACHER PREVIEW" : ""}</p>`;
    $("#pr").onclick = () => { const t = document.title; document.title = `${Z.title} ${S.id}`; window.print(); document.title = t; };
    wire("rs", "qls-reset:", C.resetPinHash, () => { localStorage.removeItem(KEY); location.reload(); });
  }
  function closed() {
    app.innerHTML = `<section class="card"><h2>This project isn't open yet</h2><p>It opens on <strong>${nice(C.opens[Z.id])}</strong>.</p><details><summary>Teacher preview</summary>${codeRow("pv", "Teacher reset code", "Open preview")}</details></section>`;
    wire("pv", "qls-reset:", C.resetPinHash, () => { preview = true; start(); });
  }
  function start() {
    app.innerHTML = `${preview ? '<p class="banner">Teacher preview. Nothing is saved.</p>' : ""}<section class="card"><h2>${Z.title}</h2><p>${Z.intro}</p><ul class="rules"><li><strong>${Z.days}</strong> Everything is done in class.</li>${Z.group ? "<li><strong>Work with your group.</strong> Everyone in the group types the same period and group number, so you all get the same numbers. Each person fills in and turns in their own.</li>" : ""}<li>Click <strong>Check</strong> after each step. You get 3 tries, and earlier tries earn more points.</li><li>Your work saves on this computer. Use the same one each day, or get a save code.</li><li><strong>At the end,</strong> submit, save the PDF and turn it in on Canvas.</li></ul>
      <div class="fields"><label>Student ID number <input id="sid" inputmode="numeric" maxlength="12" autocomplete="off"></label><label>Period <select id="per"><option value="">Choose</option>${[1, 2, 3, 4, 5, 6, 7, 8].map((x) => `<option>${x}</option>`).join("")}</select></label><label>Group number <select id="grp"><option value="">Choose</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => `<option>${x}</option>`).join("")}</select></label></div><p id="sMsg" class="msg" role="alert"></p><button class="btn primary big" id="go" type="button">Start</button>
      <details class="acc"><summary>I have a save code</summary><textarea id="lc" rows="3" aria-label="Save code"></textarea><button class="btn small" id="lg" type="button">Load my work</button> <span id="lm" class="msg" role="status"></span></details></section>`;
    $("#go").onclick = () => { const id = $("#sid").value.trim(), p = $("#per").value, g = $("#grp").value; if (!/^\d{3,12}$/.test(id) || !p || !g) { $("#sMsg").textContent = "Type your student ID number (digits only), then choose your period and group number."; return; } S = { p: Z.id, id, per: p, grp: g, seed: hash(`${Z.id}|${p}|${g}`), ans: {}, st: {}, cur: 0, max: 0, started: new Date().toISOString() }; keep(); show(); scrollTo(0, 0); };
    $("#lg").onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($("#lc").value.trim())))); if (o.p !== Z.id || !o.ans || !o.st) throw 0; S = o; keep(); show(); scrollTo(0, 0); } catch (e) { $("#lm").textContent = "That code didn't work. Copy the whole code from this same project."; } };
  }
  $("#tBtn").onclick = () => { const on = document.documentElement.classList.toggle("bigtext"); $("#tBtn").setAttribute("aria-pressed", on); };
  if (window.QLSCalc) window.QLSCalc.setAvailable(true);
  if (S && S.seed != null) show(); else if (today() < C.opens[Z.id]) closed(); else start();
})();
