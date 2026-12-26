/* Helpers shared by the quizzes and the projects. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  async function codeOK(code, pre, hash) {
    const clean = String(code).trim(); if (!clean) return false;
    for (const v of [clean, clean.toLowerCase()]) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pre + v)); if ([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("") === hash) return true; }
    return false;
  }
  function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const R = { int: (x, y) => x + Math.floor(f() * (y - x + 1)), pick: (l) => l[Math.floor(f() * l.length)], shuffle: (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; } };
    R.sample = (l, n) => R.shuffle(l).slice(0, n); return R; }
  // "$1,200", "−4", "1/2", "1.2e-3" and "1.2 x 10^-3" all work
  function parse(v) {
    let s = String(v == null ? "" : v).replace(/[−–—]/g, "-").replace(/[$,\s]/g, "").replace(/^x=/i, "").replace(/(hours?|months?|years?|seconds?|gallons?|feet|ft|squareyards|squarefeet|cubicfeet|cubicinches|squareinches)\.?$/i, "");
    if (!s) return NaN;
    let m = s.match(/^(-?\d*\.?\d+)[x×*]10\^\(?(-?\d+)\)?$/i); if (m) return Number(m[1] + "e" + m[2]);
    m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return m[1] / m[2];
    return /^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? Number(s) : NaN;
  }
  const round = (x, d) => Number(Math.round(Number(x + "e" + d)) + "e-" + d);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const nice = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const codeRow = (id, label, btn) => `<div class="code-row"><label for="${id}">${label}</label><input id="${id}" type="password" autocomplete="off"><button class="btn small" id="${id}Go" type="button">${btn}</button><span id="${id}Msg" class="msg" role="status"></span></div>`;
  function wire(id, pre, hash, ok) { const go = async () => { if (await codeOK($("#" + id).value, pre, hash)) ok(); else $("#" + id + "Msg").textContent = "That code didn't work."; }; $("#" + id + "Go").onclick = go; $("#" + id).onkeydown = (e) => { if (e.key === "Enter") go(); }; }

  window.QLS = { esc, codeOK, rng, parse, round, today, nice, codeRow, wire };
})();
