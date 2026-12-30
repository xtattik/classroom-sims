const t = require('node:test'), A = require('node:assert'), M = require('../cell.js');
const near = (a, b, d) => A.ok(Math.abs(a - b) <= d, `${a} vs ${b}`);
const CH = { '⁺': 1, '⁻': -1, '²⁺': 2, '³⁺': 3 };
const read = s => { const m = s.match(/^(\d*)([A-Za-z]+)(₂?)(.*)$/); const n = +(m[1] || 1); return { el: m[2], atoms: n * (m[3] ? 2 : 1), q: n * (CH[m[4]] || 0) }; };
t('voltages match the worked examples on the site', () => { near(M.pair('zn', 'cu').volts, 1.10, 1e-9); near(M.pair('ag', 'al').volts, 2.48, 1e-9); near(M.pair('fe', 'pb').volts, 0.31, 1e-9); near(M.willReact('fe3', 'i2'), 0.23, 1e-9); near(M.willReact('zn', 'cu'), -1.10, 1e-9); A.equal(M.pair('fe', 'pb').cathode, 'pb'); });
t('overall equations', () => { A.equal(M.overall('cu', 'zn').text, 'Zn + Cu²⁺ → Zn²⁺ + Cu'); A.equal(M.overall('ag', 'al').text, 'Al + 3Ag⁺ → Al³⁺ + 3Ag'); A.equal(M.overall('fe3', 'i2').text, '2I⁻ + 2Fe³⁺ → I₂ + 2Fe²⁺'); A.equal(M.overall('fe3', 'fe').text, 'Fe + 2Fe³⁺ → 3Fe²⁺'); });
t('every overall equation balances for atoms and charge', () => {
  const ids = Object.keys(M.H);
  ids.forEach(a => ids.forEach(b => { if (a === b) return; const o = M.overall(a, b), sum = l => l.reduce((s, [c, x]) => { const r = read(c + x); s.q += r.q; s[r.el] = (s[r.el] || 0) + r.atoms; return s; }, { q: 0 }); A.deepEqual(Object.entries(sum(o.left)).sort(), Object.entries(sum(o.right)).sort(), o.text); }));
});
t('lab readings are close to the typical values on the site', () => { const w = { mg: 2.5, zn: 1.09, fe: 0.76, pb: 0.46 }; Object.entries(w).forEach(([m, v]) => near(-M.lab(m), v, 0.025)); near(M.lab('ag'), 0.42, 0.015); near(-M.lab('zn', 0.01), 1.06, 0.01); near(M.lab2('ag', 'zn'), 1.52, 0.02); });
t('questions: one right equation, no repeats among the options, hints work', () => {
  [1, 2, 3].forEach(l => { let last = ''; for (let i = 0; i < 300; i++) { const q = M.question(l, Math.random, last); A.notEqual(q.key, last); last = q.key; const o = M.equations(q); A.equal(o.filter(x => x[1]).length, 1); A.equal(new Set(o.map(x => x[0])).size, o.length); A.ok(q.volts > 0); A.equal(M.voltHint(q.volts, q), ''); A.ok(M.voltHint(-q.volts, q)); } });
});
