// Ester Lab: what is in the flask after each step, and yield sums. No drawing here.
// Pentyl ethanoate from pentan-1-ol and ethanoic acid, with the quantities on the Esters page (10 mL of each, 1 mL of concentrated sulfuric acid).
(function (root) {
  'use strict';
  const MM = { ester: 130.18, alcohol: 88.15, acid: 60.05, water: 18.02, h2so4: 98.08 };
  const NAME = { ester: 'pentyl ethanoate', alcohol: 'pentan-1-ol', acid: 'ethanoic acid', water: 'water', h2so4: 'sulfuric acid', salt: 'dissolved salts' };
  const BP = { acid: 118, alcohol: 138, ester: 149, water: 100 };
  const START = { alcohol: 10 * 0.814 / MM.alcohol, acid: 10 * 1.049 / MM.acid, h2so4: 0.018, water: 0, ester: 0, salt: 0 };
  const K = 4;
  // moles of ester at equilibrium from a mol of acid and b mol of alcohol, with w mol of water already there
  function equil(a, b, w) { const p = K - 1, q = -(K * (a + b) + (w || 0)), r = K * a * b; return (-q - Math.sqrt(q * q - 4 * p * r)) / (2 * p); }
  const LIMIT = Math.min(START.alcohol, START.acid), XEQ = equil(START.acid, START.alcohol, 0);
  // how: 'reflux' or 'open' (no condenser, so vapour is lost) or 'cold'. cat: is the acid catalyst in?
  const RATE = { reflux: 0.13, open: 0.13, cold: 0.0006 };
  function react(mins, how, cat) {
    const k = RATE[how] * (cat === false ? 0.004 : 1), x = XEQ * (1 - Math.exp(-k * mins)), left = how === 'open' ? Math.exp(-0.05 * mins) : 1;
    return { ester: x * left, alcohol: (START.alcohol - x) * left, acid: (START.acid - x) * left, water: x * left, h2so4: cat === false ? 0 : START.h2so4, salt: 0 };
  }
  // f: what is in the flask. Each step returns { f, note: [key], gas }.
  const cut = (f, o) => { const r = { ...f }; Object.entries(o).forEach(([k, v]) => { r[k] = f[k] * v; }); return r; };
  const STEP = {
    water: f => ({ f: { ...cut(f, { h2so4: 0.04, acid: 0.12, alcohol: 0.85, ester: 0.97, salt: 0.03 }), water: 0.022 }, gas: 0 }),
    bicarb: f => { const gas = f.acid + 2 * f.h2so4; return { f: { ...cut(f, { h2so4: 0, acid: 0, alcohol: 0.88, ester: 0.97 }), water: 0.022, salt: gas * 0.02 }, gas }; },
    dry: f => ({ f: { ...cut(f, { ester: 0.98, alcohol: 0.98 }), water: Math.max(0, f.water - 0.025) }, gas: 0 }),
    // collects from the ester's boiling range; whatever boils nearby or steams over comes too
    distil: f => ({ f: { ester: f.ester * 0.9, alcohol: f.alcohol * 0.12, acid: f.acid * 0.12, water: f.water * 0.5, h2so4: 0, salt: 0 }, gas: 0, char: f.h2so4 > 0.002 }),
  };
  const mass = f => Object.keys(MM).reduce((s, k) => s + f[k] * MM[k], 0) + (f.salt || 0) * 82;
  const purity = f => f.ester * MM.ester / mass(f);
  const pctYield = f => f.ester / LIMIT * 100;
  // the best order, and what to say about each step in a given flask
  const has = f => ({ acid: f.acid * MM.acid > 0.15, h2so4: f.h2so4 > 0.0004, water: f.water * 18 > 0.1, alcohol: f.alcohol * MM.alcohol > 0.4, salt: f.salt > 0.0004 });

  // ---- yield questions ------------------------------------------------------------------------
  const M1 = { acids: [['methanoic acid', 46.03, 1], ['ethanoic acid', 60.05, 2], ['propanoic acid', 74.08, 3], ['butanoic acid', 88.11, 4]], alcs: [['methanol', 32.04, 'methyl'], ['ethanol', 46.07, 'ethyl'], ['propan-1-ol', 60.10, 'propyl'], ['butan-1-ol', 74.12, 'butyl'], ['pentan-1-ol', 88.15, 'pentyl']] };
  const sig = (v, n) => { const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v)))); return v.toFixed(d); };
  function sum(rnd, both, last) {
    for (;;) {
      const a = M1.acids[Math.floor(rnd() * 4)], b = M1.alcs[Math.floor(rnd() * 5)], name = `${b[2]} ${a[0].replace('ic acid', 'ate')}`; if (name === last) continue;
      const ma = +sig(2 + rnd() * 10, 3), mb = +sig(2 + rnd() * 10, 3), na = ma / a[1], nb = mb / b[1]; if (both && Math.abs(na / nb - 1) < 0.15) continue;
      const aLim = both ? na < nb : true, n = aLim ? na : nb, MMe = Math.round((a[1] + b[1] - 18.02) * 100) / 100, th = n * MMe, got = +sig(th * (0.45 + rnd() * 0.33), 3);
      return { acid: a, alc: b, name, ma, mb, na, nb, both, aLim, n, MMe, th, got, pc: got / th * 100 };
    }
  }
  const close = (v, w, t) => Math.abs(v / w - 1) <= (t || 0.012);
  function hint(step, v, q) {
    if (step === 'na') return close(v, q.na) ? '' : close(v, q.ma * q.acid[1]) ? 'You multiplied. Moles = mass ÷ molar mass.' : close(v, q.acid[1] / q.ma) ? 'Upside down. It’s mass ÷ molar mass.' : `n = m ÷ MM = ${q.ma} ÷ ${q.acid[1].toFixed(2)}`;
    if (step === 'nb') return close(v, q.nb) ? '' : close(v, q.alc[1] / q.mb) ? 'Upside down. It’s mass ÷ molar mass.' : `n = m ÷ MM = ${q.mb} ÷ ${q.alc[1].toFixed(2)}`;
    if (step === 'th') { const o = (q.aLim ? q.nb : q.na) * q.MMe; return close(v, q.th) ? '' : q.both && close(v, o) ? 'You used the one that’s left over. The one that runs out sets the limit.' : close(v, q.n / q.MMe) ? 'Mass = moles × molar mass, so multiply.' : `One mole makes one mole of ester. So m = n × MM = ${sig(q.n, 3)} × ${q.MMe.toFixed(2)}`; }
    return close(v, q.pc, 0.015) ? '' : close(v, q.pc / 100, 0.015) ? 'Now multiply by 100 to make it a percentage.' : close(v, 1e4 / q.pc, 0.015) ? 'Upside down. It’s what you got ÷ what you could have got.' : `Percentage yield = what you got ÷ what you could have got × 100 = ${q.got} ÷ ${sig(q.th, 3)} × 100`;
  }
  const Ester = { MM, NAME, BP, START, LIMIT, XEQ, equil, react, STEP, mass, purity, pctYield, has, sum, hint, sig };
  if (typeof module !== 'undefined') module.exports = Ester; else root.Ester = Ester;
})(typeof window !== 'undefined' ? window : globalThis);
