/* Quiz 2: Units 10 and 11. Logarithms, geometry, measurement and scientific notation. Same format as quiz1.js. */
(function () {
  const m0 = (x) => "$" + x.toLocaleString("en-US"), n0 = (x) => x.toLocaleString("en-US");
  const sci = (a, n) => `${a} × 10<sup>${String(n).replace("-", "−")}</sup>`;
  const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString("en-US", { minimumFractionDigits: 1 });
  const svg = (w, h, s, alt) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${s}</svg>`;
  const T = (x, y, t, a) => `<text x="${x}" y="${y}" text-anchor="${a || "middle"}">${t}</text>`;
  const box = (l, w, h, u) => svg(300, 175, `<path class="sh" d="M40 60H200V150H40Z"/><path class="sh" d="M40 60L90 25H250L200 60Z"/><path class="sh" d="M200 60L250 25V115L200 150Z"/>${T(120, 168, l + " " + u)}${T(240, 145, w + " " + u, "start")}${T(34, 110, h + " " + u, "end")}`, `Rectangular prism, ${l} by ${w} by ${h} ${u}`);
  window.QUIZ = {
    id: "quiz2", title: "Quiz: Units 10 and 11", topics: "Logarithms, geometry, measurement and scientific notation", minutes: 40,
    formulas: [
      ["Logarithm", "log<sub>b</sub>(N) = x means b<sup>x</sup> = N", "A logarithm is an exponent."],
      ["Solving bˣ = N", "x = log(N) ÷ log(b)", ""],
      ["Compound growth", "A = P(1 + r)<sup>t</sup>", "P is the starting amount, r is the yearly rate as a decimal, t is years."],
      ["Time to reach A", "t = log(A ÷ P) ÷ log(1 + r)", ""],
      ["Area of a rectangle", "A = l × w", ""], ["Area of a trapezoid", "A = ½ × (b₁ + b₂) × h", ""],
      ["Volume of a prism", "V = l × w × h", ""], ["Volume of a cylinder", "V = π × r² × h", "The radius is half of the diameter."],
      ["Surface area of a rectangular prism", "SA = 2lw + 2lh + 2wh", ""],
      ["Scientific notation", "a × 10ⁿ, where a is at least 1 and less than 10", "To divide, divide the front numbers and subtract the exponents."],
      ["Units", "3 ft = 1 yd, so 9 sq ft = 1 sq yd", ""],
    ],
    sections: { log: "Logarithms", geo: "Geometry and measurement", sci: "Scientific notation and units" },
    questions: [
      { id: "a1", section: "log", type: "mc", points: 3, gen(R) {
        const [b, x] = R.pick([[2, 5], [3, 4], [5, 3], [4, 3], [2, 6], [6, 3], [3, 5]]), N = Math.pow(b, x), L = (p, q, r) => `log<sub>${p}</sub>(${q}) = ${r}`;
        return { prompt: `Which logarithm says the same thing as <strong>${b}<sup>${x}</sup> = ${N}</strong>?`, choices: [L(b, N, x), L(b, x, N), L(x, N, b), L(N, b, x)], work: [`The base stays the base. The logarithm equals the exponent: log<sub>${b}</sub>(${N}) = ${x}.`] }; } },
      { id: "a2", section: "log", type: "num", points: 3, formula: "Ask: the base to what power gives the number?", gen(R) {
        const [b, x] = R.pick([[2, 4], [3, 3], [5, 2], [10, 4], [4, 2], [2, 7], [10, 5], [7, 2]]), N = Math.pow(b, x);
        return { prompt: `Evaluate <strong>log<sub>${b}</sub>(${n0(N)})</strong>.`, answer: x, work: [`${b} to what power is ${n0(N)}?`, `${b}<sup>${x}</sup> = ${n0(N)}, so the answer is <strong>${x}</strong>.`] }; } },
      { id: "a3", section: "log", type: "num", points: 4, decimals: 2, formula: "x = log(N) ÷ log(b)", gen(R) {
        const b = R.int(2, 7), N = R.int(40, 900), x = Math.log(N) / Math.log(b);
        return { prompt: `Solve <strong>${b}<sup>x</sup> = ${N}</strong>. Round to the nearest hundredth.`, answer: x, work: [`x = log(${N}) ÷ log(${b})`, `x ≈ <strong>${x.toFixed(2)}</strong>`] }; } },
      { id: "a4", section: "log", type: "num", points: 5, decimals: 1, unitAfter: "years", formula: "t = log(A ÷ P) ÷ log(1 + r)", gen(R) {
        const P = R.int(8, 30) * 1000, r = R.int(6, 11), A = R.pick([250000, 500000, 1000000]), t = Math.log(A / P) / Math.log(1 + r / 100);
        return { prompt: `You invest <strong>${m0(P)}</strong> once and add nothing else. It grows <strong>${r}% a year</strong>. How many years until it reaches <strong>${m0(A)}</strong>? Round to the nearest tenth.`, answer: t, work: [`${P}(${(1 + r / 100).toFixed(2)})<sup>t</sup> = ${A}`, `Divide by ${n0(P)}: ${(1 + r / 100).toFixed(2)}<sup>t</sup> = ${(A / P).toFixed(4)}`, `t = log(${(A / P).toFixed(4)}) ÷ log(${(1 + r / 100).toFixed(2)}) ≈ <strong>${t.toFixed(1)} years</strong>`] }; } },
      { id: "a5", section: "log", type: "mc", points: 2, fewer: true, gen(R) {
        const r = R.pick([6, 7, 8, 9]), d = Math.log(2) / Math.log(1 + r / 100);
        return { prompt: `Money growing ${r}% a year doubles about every ${d.toFixed(1)} years. If you start with <strong>twice as much money</strong>, how does the time to reach $1 million change?`,
          choices: [`It takes about ${d.toFixed(1)} fewer years.`, "It takes half as long.", "It takes twice as long.", "It takes the same time."], work: [`Starting with twice as much is like skipping one doubling, which saves about ${d.toFixed(1)} years.`] }; } },
      { id: "b1", section: "geo", type: "num", points: 3, unitAfter: "square feet", formula: "A = ½ × (b₁ + b₂) × h", gen(R) {
        const h = R.int(3, 8) * 2, a = R.int(8, 14), b = a + R.int(3, 9);
        return { prompt: `Find the area of this trapezoid-shaped garden.${svg(300, 160, `<path class="sh" d="M90 30H210L260 130H40Z"/><path class="ds" d="M90 30V130"/>${T(150, 22, a + " ft")}${T(150, 150, b + " ft")}${T(96, 85, h + " ft", "start")}`, `Trapezoid with bases ${a} and ${b} feet and height ${h} feet`)}`, answer: (a + b) * h / 2, work: [`½ × (${a} + ${b}) × ${h}`, `= ½ × ${a + b} × ${h} = <strong>${(a + b) * h / 2} square feet</strong>`] }; } },
      { id: "b2", section: "geo", type: "num", points: 3, unitAfter: "cubic feet", formula: "V = l × w × h", gen(R) {
        const l = R.int(8, 14), w = R.int(3, 7), h = R.int(4, 8);
        return { prompt: `Find the <strong>volume</strong> of this storage bin.${box(l, w, h, "ft")}`, answer: l * w * h, work: [`${l} × ${w} × ${h} = <strong>${l * w * h} cubic feet</strong>`] }; } },
      { id: "b3", section: "geo", type: "num", points: 4, unitAfter: "cubic inches", decimals: 1, formula: "V = π × r² × h (the radius is half of the diameter)", gen(R) {
        const d = R.int(3, 8) * 2, h = R.int(7, 15), V = Math.PI * d * d / 4 * h;
        return { prompt: `Find the <strong>volume</strong> of this can. Use the π key and round to the nearest tenth.${svg(300, 180, `<path class="sh" d="M80 40V140A70 20 0 0 0 220 140V40"/><ellipse class="sh" cx="150" cy="40" rx="70" ry="20"/><path class="ds" d="M80 40H220"/>${T(150, 36, d + " in")}${T(228, 95, h + " in", "start")}`, `Cylinder with diameter ${d} inches and height ${h} inches`)}`, answer: V, work: [`Radius: ${d} ÷ 2 = ${d / 2} inches`, `V = π × ${d / 2}<sup>2</sup> × ${h} ≈ <strong>${f1(V)} cubic inches</strong>`] }; } },
      { id: "b4", section: "geo", type: "num", points: 4, unitAfter: "square inches", formula: "SA = 2lw + 2lh + 2wh", gen(R) {
        const l = R.int(9, 15), w = R.int(4, 8), h = R.int(3, 8), S = 2 * (l * w + l * h + w * h);
        return { prompt: `How much wrapping paper covers this gift box exactly, with no overlap? Find the <strong>surface area</strong>.${box(l, w, h, "in")}`, answer: S, work: [`Top and bottom: 2 × ${l} × ${w} = ${2 * l * w}`, `Front and back: 2 × ${l} × ${h} = ${2 * l * h}`, `Two sides: 2 × ${w} × ${h} = ${2 * w * h}`, `Total: <strong>${S} square inches</strong>`] }; } },
      { id: "b5", section: "geo", type: "num", points: 4, unitAfter: "gallons", formula: "Wall area = 2 × (length + width) × height", gen(R) {
        let l, w, A, g; do { l = R.int(14, 28); w = R.int(12, 22); A = 2 * (l + w) * 8; g = A * 2 / 350; } while (g % 1 < 0.08 || g % 1 > 0.92);
        return { prompt: `A room is <strong>${l} ft by ${w} ft</strong> with <strong>8 ft</strong> walls. You will paint all four walls with <strong>2 coats</strong>. One gallon covers 350 square feet. Ignore doors and windows. How many <strong>whole gallons</strong> must you buy?`, answer: Math.ceil(g), work: [`Wall area: 2 × (${l} + ${w}) × 8 = ${A} square feet`, `Two coats: ${A} × 2 = ${A * 2} square feet`, `${A * 2} ÷ 350 ≈ ${g.toFixed(2)}`, `Round <strong>up</strong> so you have enough: <strong>${Math.ceil(g)} gallons</strong>`] }; } },
      { id: "c1", section: "sci", type: "mc", points: 3, gen(R) {
        const a = R.int(12, 98), A = a % 10 === 0 ? a + 3 : a, n = R.pick([7, 8, 9, 10]), N = A * Math.pow(10, n - 1), d = (A / 10).toFixed(1);
        return { prompt: `Write <strong>${n0(N)}</strong> in scientific notation.`, choices: [sci(d, n), sci(A, n - 1), sci(d, n - 1), sci(d, -n)], work: [`Move the decimal point ${n} places to get ${d}, a number from 1 to 10.`, `The number is large, so the exponent is positive: <strong>${sci(d, n)}</strong>`] }; } },
      { id: "c2", section: "sci", type: "num", points: 3, exact: true, formula: "A negative exponent moves the decimal point to the left.", gen(R) {
        const a = R.int(11, 98), A = a % 10 === 0 ? a + 1 : a, n = R.pick([3, 4, 5]), v = Number((A / 10 / Math.pow(10, n)).toFixed(n + 1));
        return { prompt: `Write <strong>${sci((A / 10).toFixed(1), -n)}</strong> in standard form.`, answer: v, show: v.toFixed(n + 1), work: [`Move the decimal point ${n} places to the left: <strong>${v.toFixed(n + 1)}</strong>`] }; } },
      { id: "c3", section: "sci", type: "mc", points: 4, gen(R) {
        const q = R.int(2, 4), b = R.int(2, 3), a = q * b, n = R.pick([12, 13]), k = R.pick([7, 8]), a2 = (a - 0.1).toFixed(1), b2 = (b + 0.1).toFixed(1).replace(/^(\d)\.1$/, "$1.1");
        return { prompt: `<strong>Estimate</strong> without a calculator: &nbsp; (${sci(a2, n)}) ÷ (${sci(b2, k)})`, choices: [`About ${sci(q, n - k)}`, `About ${sci(q, n + k)}`, `About ${sci(a * b, n - k)}`, `About ${sci(q, k - n)}`], work: [`Round the front numbers: ${a} ÷ ${b} = ${q}`, `Subtract the exponents: ${n} − ${k} = ${n - k}`, `About <strong>${sci(q, n - k)}</strong>`] }; } },
      { id: "c4", section: "sci", type: "num", points: 3, unitAfter: "square yards", formula: "9 square feet = 1 square yard", gen(R) {
        const y = R.int(14, 38);
        return { prompt: `A living room floor is <strong>${y * 9} square feet</strong>. Carpet is sold by the <strong>square yard</strong>. How many square yards of carpet do you need?`, answer: y, work: [`1 square yard = 3 ft × 3 ft = 9 square feet`, `${y * 9} ÷ 9 = <strong>${y} square yards</strong>`] }; } },
      { id: "c5", section: "sci", type: "num", points: 2, fewer: true, unitAfter: "feet", formula: "Actual length = drawing length × feet per inch", gen(R) {
        const k = R.pick([2, 4, 6, 8]), d = R.int(3, 8) + 0.5;
        return { prompt: `On a floor plan, <strong>1 inch = ${k} feet</strong>. A wall is <strong>${d} inches</strong> long on the plan. How long is the real wall?`, answer: k * d, work: [`${d} × ${k} = <strong>${k * d} feet</strong>`] }; } },
    ],
  };
})();
