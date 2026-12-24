const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const right = l => { const s = { in: l.E / l.scale }; l.outs.forEach((o, i) => { s[i] = o.J / l.scale; }); return s; };

test('energy is conserved in every device, with one useful output and whole squares', () => M.LEVELS.forEach(l => {
  assert(M.balanced(l), l.key); assert.strictEqual(l.outs.filter(o => o.useful).length, 1);
  assert(Number.isInteger(l.E / l.scale) && l.E / l.scale <= 20); l.outs.forEach(o => { assert(Number.isInteger(o.J / l.scale)); assert(o.why); });
  if (l.given) assert(Math.abs(M.efficiency(l) - l.given) < 1e-9); else assert(l.steps.includes('eff'));
}));
test('the device efficiencies are the ones we meant', () => assert.deepStrictEqual(M.LEVELS.map(M.efficiency), [40, 70, 25, 80, 20]));
test('the right widths pass and any wrong width is caught', () => M.LEVELS.forEach(l => {
  assert.strictEqual(M.checkWidths(l, right(l)), null);
  l.outs.forEach((o, i) => [-1, 1].forEach(d => { const s = right(l); s[i] += d; const r = M.checkWidths(l, s); assert(r && r.at === i); assert(/vanish|nowhere/.test(r.msg)); }));
  if (l.findIn) { const s = right(l); s.in--; assert.strictEqual(M.checkWidths(l, s).at, 'in'); }
}));
test('only one kettle scale works', () => { const l = M.LEVELS.find(x => x.scales); assert.deepStrictEqual(l.scales.map(s => s[0]).filter(s => l.E / s <= 20 && [l.E, ...l.outs.map(o => o.J)].every(v => Number.isInteger(v / s))), [l.scale]); });
test('niceScale gives 8 to 20 squares', () => { for (let e = 0.5; e < 1e7; e *= 1.13) { const k = e / M.niceScale(e); assert(k >= 7.99 && k <= 20.01, `${e}: ${k}`); } });
test('every question is right and tidy, 300 times each', () => { const r = rng(5); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) {
  const q = make(r); assert(q.answer > 0); assert(!/NaN|undefined/.test(q.title + q.story + q.ask + q.tip + q.work)); assert(q.work.includes(M.num(q.answer)), q.work);
  if (q.unit === '%') assert(q.answer < 100); assert(Math.abs(q.answer * 10 - Math.round(q.answer * 10)) < 1e-6);
  if (q.chain) assert(Math.abs(q.M2 / q.E * 100 - q.eff) < 1e-9); else { assert(M.balanced(q)); assert(Math.abs(M.efficiency(q) - q.eff) < 1e-9); [q.U, q.W].forEach(v => assert(Number.isInteger(v))); }
} }); });
console.log(`${n} passed`);
