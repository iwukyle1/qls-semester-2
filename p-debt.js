/* Lesson: What's Your Share of the National Debt? (March 12). Debt and population figures are from late December 2026. */
(function () {
  const s = (a, n) => `${a} × 10<sup>${String(n).replace("-", "−")}</sup>`;
  window.PROJECT = { id: "debt", title: "What’s Your Share of the National Debt?", days: "1 class day.", group: true,
    intro: "Use powers of ten to make sense of a trillion, then find each person’s share of the national debt.",
    pages(R) {
      const a = R.int(12, 98), A = a % 10 ? a : a + 3, n = R.pick([8, 9, 10]), N = A * Math.pow(10, n - 1), b = R.int(12, 98), B = b % 10 ? b : b + 1, k = R.pick([3, 4]), sm = Number((B / 10 / Math.pow(10, k)).toFixed(k + 1)), q = R.int(2, 4), e1 = R.pick([11, 12]), e2 = R.pick([6, 7]);
      return [
        { tab: "1. A trillion", day: "Friday", title: "How big is a trillion?", items: [
          { id: "q0", type: "pick", points: 1, prompt: "No calculator yet. If the national debt were split equally among everyone in the country, about how much would each share be?", options: ["$120", "$1,200", "$12,000", "$120,000", "$1,200,000"] },
          { id: "q1", type: "num", points: 2, decimals: 1, unitAfter: "days", prompt: "There are 86,400 seconds in a day. How many days is <strong>1 million seconds</strong>? Round to the nearest tenth.", answer: 1e6 / 86400, work: ["1,000,000 ÷ 86,400 ≈ 11.6"], hint: "Divide by the seconds in one day." },
          { id: "q2", type: "num", points: 2, decimals: 1, tol: 0.35, unitAfter: "years", prompt: "One billion is 1,000 times one million. About how many <strong>years</strong> is <strong>1 billion seconds</strong>?", answer: 1e9 / 86400 / 365, work: ["11.574 × 1,000 = 11,574 days", "11,574 ÷ 365 ≈ 31.7 years"], hint: "Multiply your days by 1,000, then divide by 365." },
          { id: "q3", type: "mc", points: 1, prompt: "About how long is <strong>1 trillion seconds</strong>?", choices: ["32,000 years", "3,200 years", "320 years", "64 years"], hint: "A trillion is 1,000 billions." },
          { id: "q4", type: "table", points: 2, prompt: "What power of ten is each number? Type only the exponent.", head: "", cols: ["Exponent"], rows: [{ name: "1 million = 10 to the…", cells: [6] }, { name: "1 billion = 10 to the…", cells: [9] }, { name: "1 trillion = 10 to the…", cells: [12] }], hint: "Count the zeros." }] },
        { tab: "2. Split the debt", day: "Friday", title: "Find each person’s share", html: "<p>In late December 2026, the national debt was about <strong>$40,870,000,000,000</strong> and the U.S. population was about <strong>342,000,000</strong>. Rounded, that is $41,000,000,000,000 and 340,000,000.</p>", items: [
          { id: "r1", type: "num", points: 1, prompt: "$41,000,000,000,000 = 4.1 × 10 to what power?", answer: 13, hint: "How many places does the decimal point move to get 4.1?" },
          { id: "r2", type: "num", points: 1, prompt: "340,000,000 = 3.4 × 10 to what power?", answer: 8, hint: "How many places does the decimal point move to get 3.4?" },
          { id: "r3", type: "num", points: 2, prompt: `Estimate without a calculator. ${s("1", 13).replace("1 × ", "")} ÷ ${s("1", 8).replace("1 × ", "")} is 10 to what power?`, answer: 5, hint: "When you divide, subtract the exponents." },
          { id: "r4", type: "num", points: 3, unit: "$", tol: 1500, prompt: `Now use a calculator: (${s(4.1, 13)}) ÷ (${s(3.4, 8)}). What is each person’s share?`, answer: 120588, show: "$120,588", work: ["4.1 ÷ 3.4 ≈ 1.2 and 10⁵ = 100,000", "About $120,588"], hint: "Put each number in parentheses." },
          { id: "r5", type: "mc", points: 1, prompt: "Is that answer reasonable? Choose the best reason.", choices: ["Yes. 4.1 ÷ 3.4 is a little more than 1, so the share is a little more than $100,000.", "No. The share should be in the billions.", "Yes, because a calculator is never wrong."], hint: "Compare it to your estimate." }] },
        { tab: "3. Use it", day: "Friday", title: "Scientific notation", html: "<p>In a × 10ⁿ, the front number is at least 1 and less than 10. Large numbers have positive exponents. Numbers less than 1 have negative exponents.</p>", items: [
          { id: "u1", type: "mc", points: 2, prompt: `Write <strong>${N.toLocaleString("en-US")}</strong> in scientific notation.`, choices: [s((A / 10).toFixed(1), n), s(A, n - 1), s((A / 10).toFixed(1), n - 1), s((A / 10).toFixed(1), -n)], hint: "Move the decimal point until the front number is from 1 to 10." },
          { id: "u2", type: "num", points: 2, prompt: `Write <strong>${s((B / 10).toFixed(1), -k)}</strong> in standard form.`, answer: sm, show: sm.toFixed(k + 1), hint: "A negative exponent moves the decimal point left." },
          { id: "u3", type: "mc", points: 2, prompt: `No calculator: (${s(2 * q, e1)}) ÷ (${s(2, e2)})`, choices: [s(q, e1 - e2), s(q, e1 + e2), s(4 * q, e1 - e2), s(2 * q - 2 === q ? q + 1 : 2 * q - 2, e1 - e2)], hint: "Divide the front numbers and subtract the exponents." },
          { id: "u4", type: "num", points: 2, prompt: `Suppose the country paid back <strong>$1 billion every day</strong>, with no interest and no new borrowing. How many <strong>days</strong> would it take to pay off $4.1 × 10<sup>13</sup>?`, unitAfter: "days", answer: 41000, work: ["4.1 × 10¹³ ÷ 10⁹ = 4.1 × 10⁴ = 41,000"], hint: "One billion is 10⁹." },
          { id: "u5", type: "mc", points: 1, prompt: "How many times as large is 4 × 10<sup>13</sup> as 4 × 10<sup>8</sup>?", choices: ["100,000 times", "5 times", "50 times", "10 times"], hint: "Each step in the exponent is 10 times as large." }] }];
    } };
})();
