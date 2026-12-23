// Half-life Lab: the numbers. No drawing here.
(function (root) {
  'use strict';
  const left = (n0, t, half) => n0 * Math.pow(0.5, t / half);
  // Each atom gets its own random lifetime, measured in half-lives. Nothing about the atom decides it.
  const lifetime = random => -Math.log2(1 - random());
  const sample = (n, random) => Array.from({ length: n }, () => lifetime(random));
  const remaining = (lives, t) => lives.filter(l => l > t).length;
  // One shake: every coin still in the tray has a 1 in 2 chance of landing on heads (decayed).
  const shake = (alive, random) => alive.map(a => a && random() >= 0.5);
  // Average of many trays of 100 coins, for a whole class of results.
  function classAverage(trays, shakes, random) {
    const sum = Array(shakes + 1).fill(0);
    for (let k = 0; k < trays; k++) { let a = Array(100).fill(true); for (let s = 0; s <= shakes; s++) { sum[s] += a.filter(Boolean).length; a = shake(a, random); } }
    return sum.map(v => v / trays);
  }
  const pick = (list, random) => list[Math.floor(random() * list.length)];
  const chain = (start, n) => Array.from({ length: n + 1 }, (_, i) => start / 2 ** i);

  const fmt = v => (v >= 10000 ? String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') : String(v));
  // Question makers. steps: the halving chain that solves it. hide: which row the student must find.
  const QUESTIONS = [
    r => { const h = pick([2, 4, 6, 10], r), n0 = pick([80, 160, 200, 400], r);
      return { kind: 'graph', title: 'Read the half-life', half: h, n0, unit: 'days', answer: h, tol: h * 0.06,
        story: `A sample starts with ${n0} million radioactive atoms. The graph shows how many are left.`, ask: 'What is its half-life?',
        tip: `Half of ${n0} is ${n0 / 2}. Go across from ${n0 / 2} to the curve, then straight down to the time axis. The dashed line on the graph shows you how.`,
        work: `Half of ${n0} is ${n0 / 2}. The curve reaches ${n0 / 2} at <b>${h} days</b>. Check: it reaches ${n0 / 4} at ${2 * h} days, one more half-life.` }; },
    r => { const n = pick([2, 3], r), g = pick([40, 80, 160], r), s = chain(g, n);
      return { kind: 'chain', title: 'How much is left?', steps: s, half: 8, tUnit: 'days', qUnit: 'g', hide: 'amount', unit: 'g', answer: s[n], tol: 0.01,
        story: `Iodine-131 has a half-life of 8 days. A hospital has ${g} g.`, ask: `How much is left after ${8 * n} days?`,
        tip: `First find how many half-lives fit into ${8 * n} days: ${8 * n} ÷ 8. Then halve ${g} that many times.`,
        work: `${8 * n} ÷ 8 = ${n} half-lives. ${s.join(' → ')}, so <b>${s[n]} g</b> is left.` }; },
    r => { const n = pick([1, 2, 3], r), s = chain(100, n);
      return { kind: 'chain', title: 'How old is the bone?', steps: s, half: 5700, tUnit: 'years', qUnit: '%', hide: 'time', unit: 'years', answer: 5700 * n, tol: 60 * n,
        story: `Living things contain carbon-14. After they die, it decays with a half-life of about 5700 years. An old bone has ${s[n]}% of its carbon-14 left.`, ask: 'How long ago did the animal die?',
        tip: `Start at 100% and keep halving until you reach ${s[n]}%. Count the arrows, then multiply by 5700.`,
        work: `${s.map(v => v + '%').join(' → ')} is ${n} half-li${n > 1 ? 'ves' : 'fe'}. ${n} × 5700 = <b>${fmt(5700 * n)} years</b>.` }; },
    r => { const n = pick([2, 3, 4], r), h = pick([3, 5, 6], r), end = pick([10, 15, 20], r), s = chain(end * 2 ** n, n);
      return { kind: 'chain', title: 'Find the half-life from a count', steps: s, half: h, tUnit: 'hours', qUnit: 'counts/s', hide: 'half', unit: 'hours', answer: h, tol: 0.05,
        story: `A Geiger counter reads ${s[0]} counts per second. ${n * h} hours later it reads ${end}.`, ask: 'What is the half-life?',
        tip: `Halve ${s[0]} until you reach ${end} and count the steps. All of those steps took ${n * h} hours together.`,
        work: `${s.join(' → ')} is ${n} half-lives. ${n * h} ÷ ${n} = <b>${h} hours</b>.` }; },
    r => { const h = pick([3, 5, 8], r), n0 = pick([160, 200, 400], r);
      return { kind: 'graph', title: 'One more graph', half: h, n0, unit: 'days', answer: h, tol: h * 0.06,
        story: `This is a different isotope. It starts with ${n0} million atoms.`, ask: 'What is its half-life?',
        tip: `Look for half of ${n0} on the vertical axis. That is ${n0 / 2}. Go across, then down.`,
        work: `Half of ${n0} is ${n0 / 2}, and the curve reaches it at <b>${h} days</b>.` }; },
  ];
  root.HalfLifeModel = { left, lifetime, sample, remaining, shake, classAverage, chain, fmt, QUESTIONS };
  if (typeof module !== 'undefined') module.exports = root.HalfLifeModel;
})(typeof window === 'undefined' ? {} : window);
