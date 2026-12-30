// ICE Table Trainer: makes questions with tidy numbers and checks each step, with advice for each usual mistake.
(function (root) {
  'use strict';
  const E = typeof module !== 'undefined' ? require('../shared/equilibrium.js') : root.Equil, S = E.SYS;
  const r4 = v => Math.round(v * 1e6) / 1e6;
  const tidy = (v, step) => Math.abs(v / step - Math.round(v / step)) < 1e-6;
  const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
  const okK = (s, k) => { const T = E.tempFor(s, k); return k > 0 && T >= s.T[0] && T <= s.T[1]; };
  const num = v => String(r4(v));
  // at least two decimal places, the way concentrations are usually written
  const show = v => { if (!v) return '0'; const t = num(Math.abs(v)); const d = (t.split('.')[1] || '').length; return (v < 0 ? '−' : '') + (d < 2 ? Math.abs(v).toFixed(2) : t); };
  const signed = v => (v > 0 ? '+' : '') + show(v);

  // Find K from one measured amount. level 1: a 1 L container. 2: other volumes. 3: some product to begin with, or it runs in reverse.
  function findK(level, rnd) {
    rnd = rnd || Math.random;
    for (let n = 0; n < 20000; n++) {
      const s = S[pick(rnd, level === 1 ? ['so3', 'n2o4', 'pcl5', 'co', 'hi'] : ['so3', 'n2o4', 'pcl5', 'co', 'hi', 'nh3'])];
      const big = { hi: 1, nh3: 1, co: 1 }[s.key], step = big ? 0.05 : 0.02, top = big ? 20 : 25;
      const back = level === 3 && rnd() < 0.5;
      const init = s.sp.map(([, v]) => ((v < 0) !== back ? r4(step * (1 + Math.floor(rnd() * top))) : 0));
      if (level === 3 && !back) { const i = s.sp.length - 1; init[i] = r4(step * (1 + Math.floor(rnd() * 5))); }
      const x = r4((back ? -1 : 1) * 0.01 * (1 + Math.floor(rnd() * 60)));
      const chg = s.sp.map(([, v]) => r4(v * x)), eq = init.map((v, i) => r4(v + chg[i]));
      if (eq.some(v => v < 0.01) || eq.some(v => !tidy(v, 0.01))) continue;
      const K = E.Q(s, eq); if (!okK(s, K)) continue;
      // the measured substance must be one whose change can be worked out: usually a product
      let known = s.sp.length - 1; if (level === 3 || (level === 2 && rnd() < 0.4)) known = Math.floor(rnd() * s.sp.length);
      const V = level === 1 ? 1 : pick(rnd, [2, 4, 5, 0.5]);
      const mol = init.map(v => r4(v * V)), molKnown = r4(eq[known] * V);
      if (!mol.concat(molKnown).every(v => tidy(v, 0.005))) continue;
      return { type: 'K', level, s, V, init, chg, eq, K, known, mol, molKnown, x };
    }
    throw new Error('no question found');
  }

  // Find the concentrations from K, where the expression is a perfect square.
  // level 1: 1 L. 2: other volumes. 3: every substance is present, so work out Q first.
  function findC(level, rnd) {
    rnd = rnd || Math.random;
    for (let n = 0; n < 20000; n++) {
      const s = S[pick(rnd, ['hi', 'co'])], K = pick(rnd, s.key === 'hi' ? [36, 49, 64] : [2.25, 4, 9, 16]), root2 = Math.sqrt(K), m = s.key === 'hi' ? 2 : 1;
      const a = r4(0.05 * (2 + Math.floor(rnd() * 19))), b = level === 3 ? r4(0.05 * (1 + Math.floor(rnd() * 24))) : 0;
      const x = (root2 * a - b) / (m + root2);
      if (!tidy(x, 0.005) || Math.abs(x) < 0.02) continue;
      const init = s.sp.map(([, v]) => (v < 0 ? a : b)), chg = s.sp.map(([, v]) => r4(v * x)), eq = init.map((v, i) => r4(v + chg[i]));
      if (eq.some(v => v < 0.01)) continue;
      const V = level === 1 ? 1 : pick(rnd, [2, 4, 5, 0.5]), mol = init.map(v => r4(v * V));
      if (!mol.every(v => tidy(v, 0.005))) continue;
      const back = x < 0;
      return { type: 'C', level, s, V, init, chg, eq, K, root: root2, mol, x: r4(Math.abs(x)), back, Q: E.Q(s, init), coef: s.sp.map(([, v]) => (back ? -v : v)) };
    }
    throw new Error('no question found');
  }

  const parse = t => { const v = parseFloat(String(t || '').replace(/[−–]/g, '-').replace(/[\s,+]/g, '')); return Number.isFinite(v) ? v : null; };
  // reads "0.25 - x", "2x", "+2x", "x", "0.3+2x" as [number, multiple of x]
  function parseX(t) {
    t = String(t || '').toLowerCase().replace(/[−–]/g, '-').replace(/[\s*×]/g, ''); if (!t) return null;
    let a = 0, b = 0, seen = ''; const re = /([+-]?)(\d*\.?\d*)(x?)/y;
    while (seen.length < t.length) { re.lastIndex = seen.length; const m = re.exec(t); if (!m || !m[0] || (!m[2] && !m[3]) || m[2] === '.' || (seen && !m[1])) return null; const v = (m[1] === '-' ? -1 : 1) * (m[2] ? parseFloat(m[2]) : 1); if (m[3]) b += v; else a += v; seen += m[0]; }
    return [a, b];
  }
  const near = (a, b, rel) => Math.abs(a - b) <= Math.max(0.0006, Math.abs(b) * (rel || 0.006));

  // Each check returns { bad: [indexes], msg }. An empty bad list means the step is right.
  function checkConc(q, vals, idx, want) {
    const bad = idx.filter(i => vals[i] === null || !near(vals[i], want[i])); if (!bad.length) return { bad };
    if (bad.some(i => vals[i] === null)) return { bad: bad.filter(i => vals[i] === null), msg: 'Fill in every box first. If there is none of something, that’s 0.' };
    const mol = i => (i === 'k' ? q.molKnown : q.mol[i]);
    if (bad.every(i => near(vals[i], mol(i)))) return { bad, msg: `Those are moles. The table needs mol/L, so divide by the volume, ${num(q.V)} L.` };
    if (bad.every(i => near(vals[i], mol(i) * q.V))) return { bad, msg: `You multiplied by the volume. Concentration = moles ÷ volume.` };
    return { bad, msg: `Concentration = moles ÷ volume. The volume is ${num(q.V)} L.` };
  }
  function checkChange(q, vals) {
    const bad = vals.map((v, i) => i).filter(i => vals[i] === null || !near(vals[i], q.chg[i])); if (!bad.length) return { bad };
    const sp = q.s.sp, k = q.known;
    if (bad.some(i => vals[i] === null)) return { bad: bad.filter(i => vals[i] === null), msg: `Fill in every box. Start with ${sp[k][0]}: you know its initial and equilibrium concentrations.` };
    if (bad.includes(k)) {
      if (near(vals[k], -q.chg[k])) return { bad: [k], msg: `Check the sign for ${sp[k][0]}. It went from ${show(q.init[k])} to ${show(q.eq[k])}, so did it go up or down?` };
      if (near(vals[k], q.eq[k])) return { bad: [k], msg: `That is where ${sp[k][0]} ended up. The change is how far it moved: equilibrium − initial.` };
      return { bad: [k], msg: `Start with ${sp[k][0]}. Change = equilibrium − initial = ${show(q.eq[k])} − ${show(q.init[k])}.` };
    }
    if (bad.every(i => near(vals[i], -q.chg[i]))) return { bad, msg: 'Right size, wrong sign. Everything on one side of the arrow goes up while everything on the other side goes down.' };
    const flat = Math.abs(q.chg[k]);
    if (bad.every(i => near(Math.abs(vals[i]), flat))) return { bad, msg: `You gave everything the same change. Use the numbers in front: ${sp.map(([n, v]) => `${Math.abs(v)} ${n}`).join(', ')}.` };
    if (bad.every(i => near(Math.abs(vals[i]), flat * Math.abs(sp[k][1] / sp[i][1])))) return { bad, msg: `The ratio is upside down. Find the change for “1 lot” first: ${show(flat)} ÷ ${Math.abs(sp[k][1])}. Then multiply by each number in front.` };
    return { bad, msg: `Use the mole ratio. ${sp[k][0]} has ${Math.abs(sp[k][1])} in front and changed by ${show(flat)}, so “1 lot” is ${show(flat / Math.abs(sp[k][1]))}.` };
  }
  function checkEq(q, vals) {
    const bad = vals.map((v, i) => i).filter(i => vals[i] === null || !near(vals[i], q.eq[i])); if (!bad.length) return { bad };
    if (bad.some(i => vals[i] === null)) return { bad: bad.filter(i => vals[i] === null), msg: 'Fill in every box: initial + change.' };
    if (bad.every(i => near(vals[i], q.init[i] - q.chg[i]))) return { bad, msg: 'Watch the signs. Add the change row as it is written, so a negative change makes it smaller.' };
    if (bad.every(i => near(vals[i], Math.abs(q.chg[i])))) return { bad, msg: 'That is only the change. Add it to the initial concentration.' };
    return { bad, msg: 'Go down each column: initial + change.' };
  }
  // the usual ways to get K wrong
  function checkK(q, v) {
    if (v === null) return { bad: ['k'], msg: 'Type a number first.' };
    const s = q.s, hit = x => Math.abs(v / x - 1) < 0.03; if (Math.abs(v / q.K - 1) <= 0.051) return { bad: [] };   // any answer rounded to 2 significant figures
    const flat = s.sp.reduce((p, [, k], i) => p * Math.pow(q.eq[i], Math.sign(k)), 1), dbl = s.sp.reduce((p, [, k], i) => p * Math.pow(q.eq[i] * Math.abs(k), Math.sign(k)), 1);
    const mol = E.Q(s, q.eq.map(c => c * q.V)), msg = hit(1 / q.K) ? 'That is upside down. Products go on top.' : hit(flat) ? 'You left out the powers. The number in front of each substance becomes its power.' : hit(dbl) ? 'The number in front becomes a power. You don’t multiply by it.'
      : hit(mol) && q.V !== 1 ? 'That used moles. Use the concentrations in the bottom row.' : 'Use only the bottom row. Do the powers first, then multiply, then divide top by bottom.';
    return { bad: ['k'], msg };
  }
  // powers: one number per substance, positive for the top and negative for the bottom
  function checkExpr(q, p) {
    const sp = q.s.sp, bad = p.map((v, i) => i).filter(i => p[i] !== sp[i][1]); if (!bad.length) return { bad };
    if (p.some(v => !v)) return { bad: p.map((v, i) => i).filter(i => !p[i]), msg: 'Put every substance on the top or the bottom.' };
    if (sp.every(([, v], i) => Math.sign(v) === -Math.sign(p[i]))) return { bad, msg: 'It’s upside down. Products (right of the arrow) go on top.' };
    if (bad.some(i => Math.sign(p[i]) !== Math.sign(sp[i][1]))) return { bad: bad.filter(i => Math.sign(p[i]) !== Math.sign(sp[i][1])), msg: 'Products (right of the arrow) go on top. Reactants go on the bottom.' };
    return { bad, msg: 'Right places. Now check the powers: each one is the number in front of that substance in the equation.' };
  }
  function checkX(q, rows, want, row) {
    const got = rows.map(parseX), bad = got.map((g, i) => i).filter(i => !got[i] || !near(got[i][0], want[i][0]) || Math.abs(got[i][1] - want[i][1]) > 1e-6); if (!bad.length) return { bad };
    const none = bad.filter(i => !got[i]);
    if (none.length) return { bad: none, msg: row === 'chg' ? 'Fill in every box with something like +x, −x or +2x.' : 'Fill in every box with something like 0.50 − x or 2x.' };
    if (row === 'chg') {
      if (bad.every(i => Math.abs(got[i][1] + want[i][1]) < 1e-6 && !got[i][0])) return { bad, msg: `Check the signs. This reaction goes ${q.back ? 'in reverse, so the products are used up' : 'forward, so the reactants are used up'}.` };
      return { bad, msg: 'The number in front of each substance is the number in front of x. Leave the initial amounts out of this row.' };
    }
    return { bad, msg: 'Go down each column: initial + change. Keep the x.' };
  }
  const link = q => `../equilibrium-lab/?mode=sandbox&sys=${q.s.key}&c=${q.init.map(num).join(',')}&K=${+q.K.toPrecision(5)}&show=particles,qk,numbers`;
  const api = { findK, findC, parse, parseX, checkConc, checkChange, checkEq, checkK, checkExpr, checkX, link, show, signed, num, near };
  if (typeof module !== 'undefined') module.exports = api; else root.IceModel = api;
})(this);
