const assert = require('assert');
const M = require('../model.js');
const { REAL } = require('../facts.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const outcome = (h, g, gap) => { const r = M.meet(h, g, gap || 180); return M.bill(r.run, r.meet); };

test('a first infection makes a person sick for about a week, and they recover', () => {
  const r = M.run([{ day: 0, what: 'germ', kind: 'flu' }]), b = M.bill(r);
  assert(b.sickDays >= 6 && b.sickDays <= 9); assert(b.sickFrom >= 1 && b.sickFrom <= 3); assert(b.peakTemp > 38.5 && b.peakTemp < 40);
  assert.strictEqual(M.at(r, 14).germs, 0); assert(b.memory > 0.2);
});
test('phagocytes slow the germs, but only lymphocytes clear them', () => {
  const germ = [{ day: 0, what: 'germ', kind: 'flu' }];
  assert(M.at(M.run(germ, { phagocytes: false }), 4).germs > 1.4 * M.at(M.run(germ), 4).germs); assert(M.at(M.run(germ, { lymphocytes: false }), 20).germs > 0.5);
});
test('a vaccine makes antibodies and memory without germs, sickness, damage or spread', () => {
  const b = M.bill(M.run([{ day: 0, what: 'vaccine', kind: 'flu' }]));
  assert(b.peakAnti > 0.5 && b.memory > 0.2); assert.deepStrictEqual([b.sickDays, b.spreadDays, b.peakGerms, b.peakDamage], [0, 0, 0, 0]); assert(b.armDays >= 1 && b.armDays <= 2);
});
test('memory makes the second response much faster and the illness shorter, however it was made', () => {
  const first = outcome('none', 'flu');
  ['had', 'one'].forEach(h => { const b = outcome(h, 'flu'); assert(b.riseDay < first.riseDay - 3, h); assert(b.sickDays <= first.sickDays / 3, h); });
});
test('two doses protect at least as well as one', () => [30, 180, 365].forEach(g => assert(outcome('two', 'flu', g).sickDays <= outcome('one', 'flu', g).sickDays)));
test('a year later, the second dose makes a visible difference', () => assert(outcome('two', 'flu', 365).sickDays < outcome('one', 'flu', 365).sickDays));
test('a changed antigen is only partly recognised, and a different germ not at all', () => {
  const none = outcome('none', 'flu').sickDays, changed = outcome('two', 'newflu').sickDays;
  assert(changed > outcome('two', 'flu').sickDays && changed < none); assert.strictEqual(outcome('two', 'other').sickDays, none);
});
test('levels never go wrong', () => Object.keys(M.HISTORY).forEach(h => Object.keys(M.GERMS).forEach(g => M.meet(h, g, 180).run.forEach(s => Object.entries(s).forEach(([k, v]) => assert(Number.isFinite(v) && v >= 0, k))))));
test('each blood test has one answer', () => {
  Object.entries(M.TESTS).forEach(([k, t]) => assert.strictEqual(M.diagnose(t), k));
  assert.strictEqual(new Set(Object.values(M.TESTS).map(t => [t.virus, t.outer, t.inner].join())).size, Object.keys(M.TESTS).length);
});
test('real numbers fit in 1000 and each question has its answer listed', () => Object.values(REAL).forEach(r => {
  assert(r.ask[1].includes(r.ask[2]) || r.ask[1].includes(+r.ask[2])); [r.disease, r.jab].forEach(l => assert(l.reduce((s, g) => s + g[0], 0) <= 1000));
}));
test('every antigen shape that the model names can be drawn', () => {
  globalThis.window = {}; require('../draw.js'); const { SHAPES } = window.ImmuneDraw || globalThis.ImmuneDraw;
  Object.values(M.GERMS).forEach(g => assert(SHAPES[g.shape], g.shape)); assert.strictEqual(new Set(Object.values(M.GERMS).map(g => g.shape)).size, 3);
});
console.log(n, 'passed');
