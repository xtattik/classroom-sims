// Acids, bases and buffers: pH from a full charge balance at 25 °C. Ka values are the ones used on the site.
(function (root) {
  'use strict';
  const KW = 1e-14, lg = Math.log10;
  // Ka values in order; z is the charge with every proton still on
  const W = { ethanoic: [[1.8e-5], 0], methanoic: [[1.8e-4], 0], hocl: [[3.0e-8], 0], ammonium: [[KW / 1.8e-5], 1], carbonic: [[4.3e-7, 4.7e-11], 0], citric: [[7.4e-4, 1.7e-5, 4.0e-7], 0], phosphate: [[6.2e-8], -1] };
  // average charge of a weak acid at [H+] = h
  function charge([K, z], h) { let t = 1, n = 1, q = z; K.forEach((k, i) => { t *= k / h; n += t; q += t * (z - i - 1); }); return q / n; }
  // weak: [[name, mol/L]], strong: charge from spectator ions, for example +0.10 for 0.10 mol/L Na+ and −0.10 for Cl−
  function pH(weak, strong) {
    let lo = -1, hi = 15; const net = p => { const h = 10 ** -p; return h - KW / h + (strong || 0) + weak.reduce((s, [n, c]) => s + c * charge(W[n], h), 0); };
    for (let k = 0; k < 90; k++) { const m = (lo + hi) / 2; if (net(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  const ACID = {
    hcl: { name: 'hydrochloric acid', f: 'HCl', a: 'Cl⁻', strong: true }, hno3: { name: 'nitric acid', f: 'HNO₃', a: 'NO₃⁻', strong: true },
    methanoic: { name: 'methanoic acid', f: 'HCOOH', a: 'HCOO⁻', Ka: '1.8 × 10⁻⁴' }, ethanoic: { name: 'ethanoic acid', f: 'CH₃COOH', a: 'CH₃COO⁻', Ka: '1.8 × 10⁻⁵' }, hocl: { name: 'hypochlorous acid', f: 'HOCl', a: 'OCl⁻', Ka: '3.0 × 10⁻⁸' },
  };
  function acid(id, c) { const p = ACID[id].strong ? pH([], -c) : pH([[id, c]], 0), f = ACID[id].strong ? 1 : W[id][0][0] / (W[id][0][0] + 10 ** -p); return { pH: p, f }; }
  const BUFFER = {
    ethanoic: { name: 'ethanoic acid and ethanoate', ha: 'CH₃COOH', a: 'CH₃COO⁻', spect: 1 }, phosphate: { name: 'dihydrogen phosphate and hydrogen phosphate', ha: 'H₂PO₄⁻', a: 'HPO₄²⁻', spect: 3 }, ammonium: { name: 'ammonium and ammonia', ha: 'NH₄⁺', a: 'NH₃', spect: -1 },
  };
  // 100 mL of buffer with conc mol/L of each part, then acid (mmol, positive) or base (negative) added in mL of 1.0 mol/L
  function buffer(id, conc, added, vol) {
    const V0 = vol || 100, V = V0 + Math.abs(added), n = conc * V0;                 // mmol of each part
    const z = W[id] && W[id][1], q = -(z * n + (z - 1) * n);                        // spectators balance the two forms
    return { pH: pH([[id, 2 * n / V]], (q - added) / V), ha: Math.max(0, Math.min(2 * n, n + added)), a: Math.max(0, Math.min(2 * n, n - added)), free: Math.max(0, Math.abs(added) - n) };
  }
  const water = (added, vol) => pH([], -added / ((vol || 100) + Math.abs(added)));
  // the ten 0.10 mol/L solutions in Part A of the practical
  const C = 0.1, SOLN = [
    ['hcl', 'Hydrochloric acid', [], -C], ['hno3', 'Nitric acid', [], -C], ['eth', 'Ethanoic acid', [['ethanoic', C]], 0], ['cit', 'Citric acid', [['citric', C]], 0], ['nh4cl', 'Ammonium chloride', [['ammonium', C]], -C],
    ['nacl', 'Sodium chloride', [], 0], ['nahco3', 'Sodium hydrogen carbonate', [['carbonic', C]], C], ['naeth', 'Sodium ethanoate', [['ethanoic', C]], C], ['nh3', 'Ammonia', [['ammonium', C]], 0], ['naoh', 'Sodium hydroxide', [], C],
  ].map(([id, name, w, s]) => ({ id, name, pH: pH(w, s) }));
  // Part B: 25.0 mL of 0.10 mol/L ethanoic acid with v mL of 0.10 mol/L NaOH
  const partB = v => pH([['ethanoic', 2.5 / (25 + v)]], 0.1 * v / (25 + v));
  const Acid = { W, pH, ACID, acid, BUFFER, buffer, water, SOLN, partB, lg };
  if (typeof module !== 'undefined') module.exports = Acid; else root.Acid = Acid;
})(typeof window !== 'undefined' ? window : globalThis);
