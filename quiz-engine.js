/* The quiz engine: start page, one question at a time, autosave, grading, answer key and PDF. */
(function () {
  "use strict";
  const C = window.QUIZ_CONFIG, Z = window.QUIZ, KEY = "qls-" + Z.id + "-v1", $ = (s) => document.querySelector(s), app = $("#app");
  let S = null, preview = false, timer = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage is off */ } };
  const { esc, codeOK, rng, parse, round, today, nice, codeRow, wire } = window.QLS;
  let QS = [];
  function build() {
    QS = Z.questions.filter((q) => !(S.acc && S.acc.fewer && q.fewer)).map((q, i) => {
      const k = Z.questions.indexOf(q), R = rng((S.seed + (k + 1) * 7919) >>> 0), g = Object.assign({ unit: q.unit, unitAfter: q.unitAfter, decimals: q.decimals || 0 }, q.gen(R)), o = Object.assign({}, q, g, { n: i + 1 });
      if (q.type === "mc") {
        const right = g.choices[0], u = [...new Set(g.choices)], wrong = u.slice(1, 4), use = S.acc && S.acc.fewerChoices ? wrong.slice(0, 2) : wrong;
        o.opts = g.keepLast && !(S.acc && S.acc.fewerChoices) ? R.shuffle([right, ...use.slice(0, -1)]).concat(use.slice(-1)) : R.shuffle([right, ...use]); o.right = right;
      }
      return o;
    });
  }
  function grade(q) {
    const a = S.ans[q.id];
    if (q.type === "mc") return a != null && q.opts[a] === q.right ? q.points : 0;
    if (q.type === "pair") {
      const v = [parse(a && a[0]), parse(a && a[1])], w = q.answer, eq = (x, y) => Math.abs(x - y) < 1e-9;
      if ((eq(v[0], w[0]) && eq(v[1], w[1])) || (eq(v[0], w[1]) && eq(v[1], w[0]))) return q.points;
      return v.some((x) => w.some((y) => eq(x, y))) ? q.points / 2 : 0;
    }
    const v = parse(a); if (!isFinite(v)) return 0;
    if (!q.decimals) return Math.abs(v - q.answer) <= Math.abs(q.answer) * 1e-9 + 1e-12 ? q.points : 0;
    const r = round(q.answer, q.decimals);
    if (Math.abs(v - r) < 1e-9 || Math.abs(v - q.answer) <= 0.5 * Math.pow(10, -q.decimals) + 1e-9) return q.points;
    return Math.abs(v - q.answer) <= Math.abs(q.answer) * C.partialClosePct ? q.points * C.partialClose : 0;
  }
  const has = (q) => { const a = S.ans[q.id]; return q.type === "pair" ? !!(a && String(a[0]).trim() && String(a[1]).trim()) : q.type === "mc" ? a != null : !!(a && String(a).trim()); };
  const bad = (q) => { const a = S.ans[q.id]; if (q.type === "num") return !!(a && String(a).trim()) && !isFinite(parse(a)); if (q.type === "pair") return !!a && a.some((x) => String(x).trim() && !isFinite(parse(x))); return false; };
  const total = () => QS.reduce((s, q) => s + q.points, 0);
  function result() {
    const pts = QS.map(grade), raw = pts.reduce((a, b) => a + b, 0), pen = S.acc && S.acc.noPenalty ? 0 : Math.min(C.maxLeavePenalty, S.leaves * C.leavePenalty), sc = Math.max(0, raw - pen);
    return { pts, raw, pen, score: sc, total: total(), pct: Math.round((sc / total()) * 1000) / 10 };
  }
  const num = (x) => String(Math.round(x * 100) / 100);
  const showA = (q) => { if (q.type === "mc") return q.right; const f = (x) => (q.unit === "$" ? "$" : "") + (q.show || (q.decimals ? x.toLocaleString("en-US", { minimumFractionDigits: q.decimals, maximumFractionDigits: q.decimals }) : x.toLocaleString("en-US"))).replace("-", "−"); return q.type === "pair" ? q.answer.map(f).join(" and ") : f(q.answer) + (q.unitAfter ? " " + q.unitAfter : ""); };
  const showS = (q) => { const a = S.ans[q.id]; if (!has(q) && !(q.type === "pair" && a && a.some((x) => x))) return "(blank)"; return q.type === "mc" ? q.opts[a] : q.type === "pair" ? a.map((x) => esc(x) || "blank").join(" and ") : esc(a); };
  const calcOn = (b) => window.QLSCalc && window.QLSCalc.setAvailable(b);
  function closed() {
    calcOn(false);
    app.innerHTML = `<section class="card"><h2>This quiz isn't open yet</h2><p>It opens on <strong>${nice(C.opens[Z.id])}</strong>.</p><details><summary>Teacher preview</summary>${codeRow("pv", "Teacher reset code", "Open preview")}</details></section>`;
    wire("pv", "qls-reset:", C.resetPinHash, () => { preview = true; start(); });
  }
  let acc = {};
  function start() {
    calcOn(false); acc = {};
    const T = Z.questions.reduce((s, q) => s + q.points, 0);
    app.innerHTML = `${preview ? '<p class="banner">Teacher preview. Your answers are not saved.</p>' : ""}<section class="card"><h2>${Z.title}</h2><p class="muted">${Z.topics}</p>
      <ul class="rules"><li><strong>${Z.questions.length} questions, ${T} points.</strong> It should take about ${Z.minutes} minutes.</li>
      <li><strong>Allowed:</strong> the calculator and formula sheet on this page, and scratch paper.</li>
      <li><strong>Not allowed:</strong> phones, notes, other people or other websites.</li>
      <li><strong>Stay on this page.</strong> Each time you leave is counted and shown to your teacher${C.leavePenalty ? `, and costs ${C.leavePenalty} point${C.leavePenalty === 1 ? "" : "s"}` : ""}.</li>
      <li>Your answers save on this computer. You can change them until you submit.</li>
      <li><strong>At the end,</strong> submit the quiz, save the PDF and turn it in on Canvas.</li></ul>
      <div class="fields"><label>Student ID number <input id="sid" inputmode="numeric" maxlength="12" autocomplete="off"></label><label>Period <select id="per"><option value="">Choose</option>${[1, 2, 3, 4, 5, 6, 7, 8].map((x) => `<option>${x}</option>`).join("")}</select></label></div>
      <p id="sMsg" class="msg" role="alert"></p><button class="btn primary big" id="go" type="button">Start the quiz</button>
      <details class="acc"><summary>IEP / 504 accommodations (teacher only)</summary><div id="accBox">${codeRow("ac", "Accommodations code", "Unlock")}</div></details></section>`;
    wire("ac", "qls-acc:", C.accPinHash, () => {
      $("#accBox").innerHTML = [["formulas", "Show the formula or a first step on each calculation question"], ["fewerChoices", "Fewer answer choices (3 instead of 4)"], ["fewer", "Fewer questions (removes 2, and the grade is out of the points left)"], ["noPenalty", "No points off for leaving (it is still recorded)"]].map(([k, t]) => `<label class="ck"><input type="checkbox" data-acc="${k}"> ${t}</label>`).join("") + '<p class="muted small">There is no timer, so extended time is always available.</p>';
      document.querySelectorAll("[data-acc]").forEach((b) => (b.onchange = () => (acc[b.dataset.acc] = b.checked)));
    });
    $("#go").onclick = () => {
      const id = $("#sid").value.trim(), p = $("#per").value;
      if (!/^\d{3,12}$/.test(id) || !p) { $("#sMsg").textContent = "Type your student ID number (digits only) and choose your period."; return; }
      S = { id, per: p, seed: crypto.getRandomValues(new Uint32Array(1))[0], ans: {}, cur: 0, leaves: 0, acc, started: new Date().toISOString() };
      if (!preview) save(); build(); quiz();
    };
  }
  const keep = () => { if (!preview) save(); };
  function field(q) {
    const a = S.ans[q.id];
    if (q.type === "mc") return `<div class="opts" role="radiogroup" aria-label="Answer choices">${q.opts.map((o, i) => `<label class="opt${a === i ? " on" : ""}"><input type="radio" name="o" value="${i}"${a === i ? " checked" : ""}><span>${o}</span></label>`).join("")}</div>`;
    const pre = q.unit === "$" ? '<span class="u">$</span>' : "", post = q.unitAfter ? `<span class="u">${q.unitAfter}</span>` : "";
    const inp = (i, l) => `<span class="ans">${pre}<input class="num" data-i="${i}" aria-label="${l}" autocomplete="off" value="${esc(q.type === "pair" ? (a || ["", ""])[i] : a || "")}">${post}</span>`;
    return `<div class="answers">${q.type === "pair" ? inp(0, "First answer") + '<span class="u">and</span>' + inp(1, "Second answer") : inp(0, "Your answer")}</div><p id="nMsg" class="msg" role="status"></p>${q.type === "pair" ? '<p class="muted small">Either order is fine.</p>' : ""}`;
  }
  function jump() { return `<nav class="jump" aria-label="Questions">${QS.map((q, i) => `<button type="button" data-j="${i}" class="${i === S.cur ? "cur " : ""}${has(q) ? "done" : ""}" aria-label="Question ${i + 1}${has(q) ? ", answered" : ", not answered"}">${i + 1}</button>`).join("")}<button type="button" data-j="end" class="${S.cur >= QS.length ? "cur" : ""}">Finish</button></nav>`; }
  function say(t) { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/−/g, " minus ").replace(/÷/g, " divided by ").replace(/×/g, " times ")); u.rate = 0.95; speechSynthesis.speak(u); }
  function quiz() {
    if (S.cur >= QS.length) return finish();
    const q = QS[S.cur]; calcOn(true);
    app.innerHTML = `${preview ? '<p class="banner">Teacher preview. Your answers are not saved.</p>' : ""}${jump()}<section class="card q"><p class="sec">${Z.sections[q.section]}</p>
      <div class="qh"><h2>Question ${q.n} of ${QS.length}</h2><span class="pts">${q.points} points</span><button class="btn small" id="say" type="button">🔊 Read</button></div>
      <div class="prompt" id="prompt">${q.prompt}</div>${S.acc && S.acc.formulas && q.formula ? `<p class="hint">${q.formula}</p>` : ""}${field(q)}
      <div class="nav"><button class="btn" id="bk" type="button"${S.cur ? "" : " disabled"}>← Back</button><button class="btn primary" id="nx" type="button">${S.cur === QS.length - 1 ? "Finish →" : "Next →"}</button></div></section>`;
    document.querySelectorAll("input[name=o]").forEach((r) => (r.onchange = () => { S.ans[q.id] = Number(r.value); keep(); document.querySelectorAll(".opt").forEach((l) => l.classList.toggle("on", l.contains(r))); mark(); }));
    document.querySelectorAll(".num").forEach((r) => { r.oninput = () => { if (q.type === "pair") { const a = (S.ans[q.id] || ["", ""]).slice(); a[r.dataset.i] = r.value; S.ans[q.id] = a; } else S.ans[q.id] = r.value; keep(); mark(); $("#nMsg").textContent = ""; }; r.onblur = () => { if ($("#nMsg")) $("#nMsg").textContent = bad(q) ? "Type only a number, like 12 or 3.5." : ""; }; r.onkeydown = (e) => { if (e.key === "Enter") go(S.cur + 1); }; });
    $("#bk").onclick = () => go(S.cur - 1); $("#nx").onclick = () => go(S.cur + 1); $("#say").onclick = () => say($("#prompt").textContent + (q.opts ? ". Choices: " + [...document.querySelectorAll(".opt")].map((x) => x.textContent).join(". ") : ""));
    wireJump();
  }
  const mark = () => { const b = document.querySelector(`[data-j="${S.cur}"]`); if (b) b.classList.toggle("done", has(QS[S.cur])); };
  const wireJump = () => document.querySelectorAll("[data-j]").forEach((b) => (b.onclick = () => go(b.dataset.j === "end" ? QS.length : Number(b.dataset.j))));
  function go(i) { if ("speechSynthesis" in window) speechSynthesis.cancel(); S.cur = Math.max(0, Math.min(QS.length, i)); keep(); quiz(); scrollTo(0, 0); }
  function finish() {
    calcOn(false); const un = QS.filter((q) => !has(q)), b = QS.filter(bad);
    app.innerHTML = `${jump()}<section class="card"><h2>Ready to submit?</h2>${un.length ? `<p class="warn">Not answered: ${un.map((q) => `<button class="link" data-j="${q.n - 1}">question ${q.n}</button>`).join(", ")}</p>` : "<p>You answered every question.</p>"}${b.length ? `<p class="warn">These need to be a number: ${b.map((q) => `<button class="link" data-j="${q.n - 1}">question ${q.n}</button>`).join(", ")}</p>` : ""}<p>After you submit, you can't change your answers.</p><div class="nav"><button class="btn" data-j="${QS.length - 1}" type="button">← Go back</button><button class="btn primary big" id="sub" type="button">Submit my quiz</button></div></section>`;
    wireJump(); let sure = false;
    $("#sub").onclick = () => { if (un.length && !sure) { sure = true; $("#sub").textContent = `Submit with ${un.length} blank`; return; } S.done = new Date().toISOString(); keep(); done(); scrollTo(0, 0); };
  }
  const ver = () => S.seed.toString(36).toUpperCase().padStart(7, "0");
  function done() {
    calcOn(false); const r = result(), key = C.showKeyAfterSubmit;
    const mk = (i) => (r.pts[i] === QS[i].points ? ["ok", "✓"] : r.pts[i] > 0 ? ["part", "½"] : ["no", "✗"]);
    const secs = Object.keys(Z.sections).map((k) => { const ix = QS.map((q, i) => i).filter((i) => QS[i].section === k); return `<tr><td>${Z.sections[k]}</td><td>${num(ix.reduce((s, i) => s + r.pts[i], 0))} / ${ix.reduce((s, i) => s + QS[i].points, 0)}</td></tr>`; }).join("");
    app.innerHTML = `${preview ? '<p class="banner">Teacher preview. Nothing was saved.</p>' : ""}<section class="card score"><h2>Your score</h2><p class="big">${num(r.score)} / ${r.total} <span>${r.pct}%</span></p>${r.pen ? `<p>${num(r.raw)} points earned, minus ${r.pen} for leaving the quiz.</p>` : ""}<table class="qt">${secs}</table><p><strong>Last step:</strong> save the PDF, then turn it in on Canvas.</p><button class="btn primary big" id="pr" type="button">Save my PDF</button><p class="muted small">In the print window, choose <strong>Save as PDF</strong>.</p></section>
      ${key ? `<h2 class="keyh">Review your answers</h2>${QS.map((q, i) => `<section class="card rv ${mk(i)[0]}"><div class="qh"><h3><span class="mk">${mk(i)[1]}</span> Question ${q.n}</h3><span class="pts">${num(r.pts[i])} / ${q.points}</span></div><div class="prompt">${q.prompt}</div><p><strong>Your answer:</strong> ${showS(q)}</p>${r.pts[i] === q.points ? "" : `<p><strong>Correct answer:</strong> ${showA(q)}</p>`}<div class="work"><strong>How to solve it</strong><ol>${q.work.map((w) => `<li>${w}</li>`).join("")}</ol></div></section>`).join("")}` : ""}
      <section class="card"><details><summary>Teacher: clear this quiz from this computer</summary>${codeRow("rs", "Teacher reset code", "Clear")}</details></section>`;
    const d = (x) => new Date(x).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    $("#printSheet").innerHTML = `<h1>${C.course}: ${Z.title}</h1><table class="ph"><tr><td><strong>Student ID:</strong> ${esc(S.id)}</td><td><strong>Period:</strong> ${esc(S.per)}</td><td class="gr"><strong>Score:</strong> ${num(r.score)} / ${r.total} (${r.pct}%)</td></tr><tr><td><strong>Submitted:</strong> ${d(S.done)}</td><td><strong>Started:</strong> ${d(S.started)}<br>Version ${ver()}</td><td><strong>Times left the quiz:</strong> ${S.leaves}${r.pen ? ` (−${r.pen} points)` : ""}</td></tr></table><table class="ps">${secs}</table>${S.acc && S.acc.fewer ? "<p>Graded out of the points that were left.</p>" : ""}<table class="pl"><tr><th>#</th><th>Question</th><th>Student answer</th>${C.printKey ? "<th>Correct answer</th>" : ""}<th>Points</th></tr>${QS.map((q, i) => `<tr><td>${q.n}</td><td>${q.prompt}</td><td>${showS(q)}</td>${C.printKey ? `<td>${showA(q)}</td>` : ""}<td>${mk(i)[1]} ${num(r.pts[i])}/${q.points}</td></tr>`).join("")}</table>${preview ? "<p>TEACHER PREVIEW</p>" : ""}`;
    $("#pr").onclick = () => { const t = document.title; document.title = `${Z.id === "quiz1" ? "Quiz Units 8-9" : "Quiz Units 10-11"} ${S.id}`; window.print(); document.title = t; };
    wire("rs", "qls-reset:", C.resetPinHash, () => { localStorage.removeItem(KEY); location.reload(); });
  }
  // leaving: count one time per trip away from the page
  let away = false; const live = () => S && !S.done && QS.length && !preview;
  const left = () => { if (live() && !away) { away = true; S.leaves++; save(); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden) left(); else back(); });
  window.addEventListener("blur", () => { clearTimeout(timer); timer = setTimeout(() => { if (!document.hasFocus()) left(); }, 400); });
  window.addEventListener("focus", () => back());
  function back() { clearTimeout(timer); if (away) { away = false; const t = $("#toast"); t.textContent = `You left the quiz. That was counted (${S.leaves}).`; t.hidden = false; setTimeout(() => (t.hidden = true), 5000); } }

  $("#fTable").innerHTML = Z.formulas.map(([a, b, c]) => `<tr><th>${a}</th><td><strong>${b}</strong>${c ? `<br><span class="small">${c}</span>` : ""}</td></tr>`).join("");
  $("#fBtn").onclick = () => $("#fDlg").showModal(); $("#fX").onclick = () => $("#fDlg").close();
  $("#tBtn").onclick = () => { const on = document.documentElement.classList.toggle("bigtext"); $("#tBtn").setAttribute("aria-pressed", on); };
  $("#courseLine").textContent = C.course;
  if (S && S.done) { build(); done(); } else if (S && S.seed) { build(); quiz(); } else if (today() < C.opens[Z.id]) closed(); else start();
})();
