// node microbe-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const mean = (d, ...on) => M.typical(d, on).mean, DIS = Object.keys(M.DISEASES);

test('bacteria double every 20 minutes at body temperature, slowly on the bench, and not in the fridge', () => {
  assert(Math.abs(M.grow('bacteria', 'bag', true, 1) - 800) < 1); const b = M.doublings(22); assert(b > 0.5 && b < 1.2);
  ['fridge', 'freezer'].forEach(p => assert.strictEqual(M.grow('bacteria', p, true, 168), 100)); assert.strictEqual(M.grow('bacteria', 'bag', false, 168), 100); assert(M.grow('bacteria', 'oven', true, 6) < 0.5);
});
test('viruses never increase outside a living cell', () => Object.keys(M.PLACES).filter(p => p !== 'cell').forEach(p => [6, 24, 168].forEach(h => assert(M.grow('virus', p, true, h) <= 100))));
test('flu viruses are nearly gone from a hard surface after two days', () => { const v = M.grow('virus', 'bench', true, 24); assert(v > 2 && v < 10); assert(M.grow('virus', 'bench', true, 48) < 1); });
test('mould matches the sample results in the workbook', () => assert.deepStrictEqual([['bench', true], ['bench', false], ['fridge', true], ['fridge', false]].map(([p, d]) => M.grow('mould', p, d, 168)), [60, 15, 5, 0]));
test('every mission can be done, never by the settings it opens with, and has one right reason', () => M.MISSIONS.forEach(m => {
  const wins = []; Object.keys(M.PLACES).filter(p => p !== 'cell' || m.kind === 'virus').forEach(place => [true, false].forEach(damp => [6, 24, 168].filter(h => !m.only || h === m.only).forEach(hours => { if (m.ok(M.grow(m.kind, place, damp, hours), { place, damp, hours })) wins.push([place, damp, hours].join()); })));
  assert(wins.length, m.k); assert.strictEqual(m.opts.filter(o => o[1]).length, 1); if (m.k !== 'yeast') assert(!wins.includes('bench,true,6'), m.k);
}));
test('with no protection, every disease reaches most of the class', () => DIS.forEach(d => assert(mean(d) > 14 && mean(d) < 23, d + mean(d))));
test('the best protection is clearly the best, and the wrong ones do nearly nothing', () => DIS.forEach(d => {
  const best = M.DISEASES[d].best; assert(mean(d, best) < 6, d); Object.keys(M.PROTECT).filter(p => p !== best).forEach(p => { assert(mean(d, p) > mean(d, best) + 1, d + p); if (p !== 'home') assert(mean(d, p) > mean(d) * 0.9, d + p); });
}));
test('staying home helps with flu and gastro, but not with tinea or Ross River virus', () => { ['flu', 'gastro'].forEach(d => assert(mean(d, 'home') > 2.5 && mean(d, 'home') < 8)); ['tinea', 'ross'].forEach(d => assert.strictEqual(mean(d, 'home'), mean(d))); });
test('two protections beat one', () => assert(mean('flu', 'mask', 'home') < 1.6 && mean('flu', 'mask', 'home') < mean('flu', 'mask')));
test('the outbreak that is played is close to the average', () => DIS.forEach(d => [[], ...Object.keys(M.PROTECT).map(p => [p])].forEach(on => { const x = M.typical(d, on); assert(Math.abs(x.run.total - x.mean) <= 1, d + on); assert.strictEqual(x.run.frames.length, 60); })));
test('people: the counts in each case match the clues', () => M.CASES.forEach(c => { const p = M.people(c); assert.strictEqual(p.filter(x => x.sick).length, c.sick); c.clues.forEach(([k, , a, b]) => { assert.strictEqual(p.filter(x => x.sick && x.yes[k]).length, a); assert.strictEqual(p.filter(x => !x.sick && x.yes[k]).length, b); }); }));
test('only the real source makes a big difference', () => M.CASES.forEach(c => c.clues.forEach(([k]) => { const s = M.share(c, k), gap = s.n === null ? 0 : s.y - s.n; if (k === c.source) assert(gap > 0.6, c.k); else assert(Math.abs(gap) < 0.16, c.k + k + gap); })));
test('cases: one right answer and one right fix', () => M.CASES.forEach(c => { assert.strictEqual(c.opts.filter(o => o[1]).length, 1); assert.strictEqual(c.fix.filter(o => o[1]).length, 1); assert(c.clues.length >= 4); }));
console.log(`${n} tests passed`);
