/* Quiz 1: Units 8 and 9. Linear functions and equations, polynomials and quadratics.
   gen(R) makes each student's numbers. mc: the FIRST choice is correct (the site shuffles them).
   fewer: true = removed by the IEP/504 "Fewer questions" setting. */
(function () {
  const m0 = (x) => (x < 0 ? "−$" : "$") + Math.abs(x).toLocaleString("en-US");
  const sg = (n, v) => (n < 0 ? ` − ${n === -1 && v ? "" : Math.abs(n)}${v || ""}` : ` + ${n === 1 && v ? "" : n}${v || ""}`);
  const quad = (a, b, c) => `${a === 1 ? "" : a === -1 ? "−" : String(a).replace("-", "−")}x<sup>2</sup>${b ? sg(b, "x") : ""}${c ? sg(c) : ""}`;
  const fac = (r) => `(x${r < 0 ? " + " + -r : " − " + r})`;
  window.QUIZ = {
    id: "quiz1", title: "Quiz: Units 8 and 9", topics: "Linear functions, polynomials and quadratics", minutes: 40,
    formulas: [
      ["Linear function", "y = mx + b", "m is the rate of change (slope). b is the starting amount (y-intercept)."],
      ["Slope", "m = (y₂ − y₁) ÷ (x₂ − x₁)", "The change in y divided by the change in x."],
      ["Break-even point", "Set the two equations equal and solve for x.", ""],
      ["Zero product property", "If A × B = 0, then A = 0 or B = 0.", "Set each factor equal to 0."],
      ["Factoring x² + bx + c", "(x + p)(x + q)", "p and q multiply to c and add to b."],
      ["Quadratic formula", "x = (−b ± √(b² − 4ac)) ÷ (2a)", "Works for any ax² + bx + c = 0."],
      ["Profit", "Profit = Revenue − Cost", ""],
    ],
    sections: { lin: "Linear functions and equations", quad: "Polynomials and quadratics" },
    questions: [
      { id: "a1", section: "lin", type: "mc", points: 2, gen(R) {
        const t = (p) => "Inputs and outputs: " + p.map(([a, b]) => `(${a}, ${b})`).join(", ");
        const y = R.sample([3, 5, 7, 8, 9, 11, 12], 4);
        return { prompt: "Which set of (input, output) pairs is a <strong>function</strong>?",
          choices: [t([[1, y[0]], [2, y[1]], [3, y[0]], [4, y[2]]]), t([[1, y[0]], [2, y[1]], [2, y[2]], [4, y[3]]]), t([[5, y[0]], [5, y[1]], [6, y[2]], [7, y[3]]]), t([[1, y[0]], [3, y[1]], [4, y[2]], [1, y[3]]])],
          work: ["In a function, each input has exactly one output.", "The other sets repeat an input with two different outputs. Repeating an <em>output</em> is fine."] }; } },
      { id: "a2", section: "lin", type: "num", points: 3, formula: "Replace x with the number in the parentheses.", gen(R) {
        const m = R.int(3, 9), b = -R.int(4, 25), x = R.int(4, 12), a = m * x + b;
        return { prompt: `If f(x) = ${m}x${sg(b)}, find <strong>f(${x})</strong>.`, answer: a, work: [`f(${x}) = ${m}(${x})${sg(b)}`, `= ${m * x}${sg(b)} = <strong>${a}</strong>`] }; } },
      { id: "a3", section: "lin", type: "mc", points: 3, gen(R) {
        const r = R.int(16, 24), u = R.int(4, 9) * 10;
        return { prompt: `A job pays <strong>$${r} an hour</strong>, but you must first buy a uniform for <strong>$${u}</strong>. Which equation gives your total pay y after x hours?`,
          choices: [`y = ${r}x − ${u}`, `y = ${r}x + ${u}`, `y = ${u}x − ${r}`, `y = ${u}x + ${r}`],
          work: [`The rate of change is $${r} per hour, so the slope is ${r}.`, `You start out $${u} behind, so b = −${u}.`] }; } },
      { id: "a4", section: "lin", type: "num", points: 3, unit: "$", formula: "Slope = change in y ÷ change in x", gen(R) {
        const m = R.int(15, 29), b = R.int(3, 12) * 10, xs = [2, 5, 8, 11];
        return { prompt: `The table shows the total cost of renting a kayak. <strong>What is the cost per hour?</strong><table class="qt"><tr><th>Hours</th>${xs.map((x) => `<td>${x}</td>`).join("")}</tr><tr><th>Total cost</th>${xs.map((x) => `<td>${m0(m * x + b)}</td>`).join("")}</tr></table>`,
          answer: m, work: [`Change in cost: ${m0(m * 5 + b)} − ${m0(m * 2 + b)} = ${m0(m * 3)}`, `Change in hours: 5 − 2 = 3`, `${m0(m * 3)} ÷ 3 = <strong>$${m} per hour</strong>`] }; } },
      { id: "a5", section: "lin", type: "num", points: 4, formula: "Distribute first, then get the variable on one side.", gen(R) {
        const x = R.int(3, 12), a = R.int(4, 8), k = R.int(2, 7), c = R.int(2, a - 1), d = a * (x - k) - c * x;
        return { prompt: `Solve for x: &nbsp; <strong>${a}(x − ${k}) = ${c}x${sg(d)}</strong>`.replace(" + 0", ""), answer: x,
          work: [`Distribute: ${a}x − ${a * k} = ${c}x${d ? sg(d) : ""}`, `Subtract ${c}x: ${a - c}x − ${a * k} = ${d}`.replace("= -", "= −"), `Add ${a * k}: ${a - c}x = ${d + a * k}`, `x = <strong>${x}</strong>`] }; } },
      { id: "a6", section: "lin", type: "num", points: 4, formula: "One-time fee + monthly price × months ≤ budget", gen(R) {
        const p = R.int(22, 38), f = R.int(4, 9) * 10, n = R.int(6, 14), B = Math.ceil((f + p * n + R.int(3, p - 4)) / 1);
        return { prompt: `A gym charges a <strong>$${f}</strong> sign-up fee plus <strong>$${p} a month</strong>. You can spend at most <strong>$${B}</strong>. What is the <strong>greatest whole number of months</strong> you can afford?`, unitAfter: "months", answer: n,
          work: [`${f} + ${p}x ≤ ${B}`, `${p}x ≤ ${B - f}`, `x ≤ ${((B - f) / p).toFixed(2)}`, `Round <strong>down</strong>, because ${n + 1} months costs too much: <strong>${n} months</strong>`] }; } },
      { id: "a7", section: "lin", type: "num", points: 4, formula: "Set the two pay equations equal and solve for x.", gen(R) {
        const r2 = R.int(16, 20), d = R.int(2, 5), r1 = r2 + d, x = R.int(4, 12) * 20, tot = d * x, cost = R.int(1, Math.floor(tot / 20) - 1) * 10, bon = tot - cost;
        return { prompt: `Job A pays <strong>$${r1} an hour</strong>, but you buy <strong>$${cost}</strong> of tools first. Job B pays <strong>$${r2} an hour</strong> plus a <strong>$${bon}</strong> signing bonus. After how many hours have both jobs paid the <strong>same total</strong>?`, unitAfter: "hours", answer: x,
          work: [`${r1}x − ${cost} = ${r2}x + ${bon}`, `${d}x = ${tot}`, `x = <strong>${x} hours</strong>`] }; } },
      { id: "a8", section: "lin", type: "mc", points: 2, fewer: true, gen(R) {
        const r = R.int(18, 26), c = R.int(12, 40) * 10;
        return { prompt: `Your total profit from mowing lawns is y = ${r}x − ${c}, where x is the number of lawns. What does <strong>−${c}</strong> mean?`,
          choices: [`You spent $${c} before mowing any lawns.`, `You lose $${c} on every lawn.`, `You must mow ${c} lawns to break even.`, `You earn $${c} for the first lawn.`],
          work: [`When x = 0, y = −${c}. That is the starting amount, so you are $${c} behind before you begin.`] }; } },
      { id: "b1", section: "quad", type: "mc", points: 3, gen(R) {
        const a = R.int(2, 8), b = R.int(2, 9);
        return { prompt: `Multiply: &nbsp; <strong>(x + ${a})(x − ${b})</strong>`, choices: [[a - b, -a * b], [a + b, -a * b], [b - a || 2 * a, -a * b], [a - b, a * b], [0, -a * b], [0, a - b], [a + b, a * b]].map(([p, q]) => quad(1, p, q)),
          work: [`x · x = x<sup>2</sup>`, `x · (−${b}) + ${a} · x = ${String(a - b).replace("-", "−")}x`, `${a} · (−${b}) = −${a * b}`] }; } },
      { id: "b2", section: "quad", type: "mc", points: 4, gen(R) {
        const k = R.pick([2, 3, 4, 5]), r = R.int(6, 12) * 10, c = R.int(3, 9), F = R.int(5, 15) * 10;
        const q = (b, e) => quad(-k, b, e);
        return { prompt: `Selling shirts at price x brings in <strong>revenue</strong> of ${quad(-k, r, 0)}. The <strong>cost</strong> is −${k * c}x + ${F}. Which expression is the <strong>profit</strong> (revenue − cost)?`,
          choices: [q(r + k * c, -F), q(r - k * c, F), q(r - k * c, -F), q(r + k * c, F)],
          work: [`(${quad(-k, r, 0)}) − (−${k * c}x + ${F})`, `Subtracting changes both signs: ${quad(-k, r, 0)} + ${k * c}x − ${F}`, `= <strong>${q(r + k * c, -F)}</strong>`] }; } },
      { id: "b3", section: "quad", type: "mc", points: 3, gen(R) {
        const p = R.int(2, 6), q = p + R.int(1, 5);
        return { prompt: `Factor: &nbsp; <strong>${quad(1, -(p + q), p * q)}</strong>`, choices: [`(x − ${p})(x − ${q})`, `(x + ${p})(x + ${q})`, `(x − ${p})(x + ${q})`, `(x − 1)(x − ${p * q})`],
          work: [`Find two numbers that multiply to ${p * q} and add to −${p + q}: −${p} and −${q}.`] }; } },
      { id: "b4", section: "quad", type: "pair", points: 4, formula: "Factor, then set each factor equal to 0.", gen(R) {
        const p = R.int(2, 9), q = -R.int(2, 9), b = -(p + q), c = p * q;
        const Q = p === -q ? -q === 9 ? -4 : -(-q + 1) : q, B = -(p + Q), C = p * Q;
        return { prompt: `Solve by factoring: &nbsp; <strong>${quad(1, B, C)} = 0</strong>`, answer: [p, Q], work: [`${fac(p)}${fac(Q)} = 0`, `x − ${p} = 0 &nbsp; or &nbsp; x + ${-Q} = 0`, `x = <strong>${p}</strong> or x = <strong>−${-Q}</strong>`] }; } },
      { id: "b5", section: "quad", type: "pair", points: 3, unit: "$", formula: "Profit is 0 when one of the factors is 0.", gen(R) {
        const a = R.int(5, 11), b = a + R.int(3, 7) * 2, k = R.int(2, 6);
        return { prompt: `A club's profit from selling shirts at price x is <strong>y = −${k}(x − ${a})(x − ${b})</strong>. Find the two <strong>break-even prices</strong>.`, answer: [a, b], work: [`Break-even means y = 0.`, `x − ${a} = 0 or x − ${b} = 0`, `x = <strong>$${a}</strong> or x = <strong>$${b}</strong>`] }; } },
      { id: "b6", section: "quad", type: "num", points: 3, unit: "$", formula: "The highest point is halfway between the two zeros.", gen(R) {
        const a = R.int(5, 11), b = a + R.int(3, 8) * 2;
        return { prompt: `Another club breaks even at prices of <strong>$${a}</strong> and <strong>$${b}</strong>. Its profit graph is a parabola that opens down. Which price gives the <strong>most profit</strong>?`, answer: (a + b) / 2, work: [`A parabola is symmetric, so its highest point is halfway between the zeros.`, `(${a} + ${b}) ÷ 2 = <strong>$${(a + b) / 2}</strong>`] }; } },
      { id: "b7", section: "quad", type: "num", points: 3, formula: "The ball is on the ground when h = 0.", gen(R) {
        const c = R.int(2, 7);
        return { prompt: `A ball is kicked from the ground. Its height in feet after t seconds is <strong>h = −16t(t − ${c})</strong>. After how many seconds does it <strong>land</strong>?`, unitAfter: "seconds", answer: c, work: [`Set h = 0: −16t(t − ${c}) = 0`, `t = 0 (the kick) or t = ${c} (the landing)`, `It lands after <strong>${c} seconds</strong>.`] }; } },
      { id: "b8", section: "quad", type: "mc", points: 2, fewer: true, gen(R) {
        const p = R.int(2, 5), q = p + 2 * R.int(1, 3), h = (p + q) / 2, k = h * h - p * q;
        return { prompt: "These equations all describe the same parabola. Which form shows its <strong>x-intercepts</strong> right away?",
          choices: [`y = (x − ${p})(x − ${q})`, `y = ${quad(1, -(p + q), p * q)}`, `y = (x − ${h})<sup>2</sup> − ${k}`, "None of them. You must always graph it."], keepLast: true,
          work: [`Factored form shows the zeros: x = ${p} and x = ${q}.`] }; } },
    ],
  };
})();
