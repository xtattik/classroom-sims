// Run with: node change-lab/tests/model.test.js
const assert = require('assert'), M = require('../model.js');
let n = 0; const test = (name, f) => { f(); n++; console.log('ok', name); };
const subsets = a => a.reduce((s, x) => [...s, ...s.map(y => [...y, x])], [[]]).filter(s => s.length);

test('14 changes, and the short set is half physical and half chemical', () => {
  assert.equal(M.IDS.length, 14); assert.equal(M.SHORT.length, 8);
  assert.equal(M.SHORT.filter(M.isChemical).length, 4);
});
test('every sign turns up in both kinds of change', () => {
  for (const s of M.SIGNS) { const ids = M.IDS.filter(id => M.has(id, s.k)); assert(ids.some(M.isChemical), s.k + ' chemical'); assert(ids.some(id => !M.isChemical(id)), s.k + ' physical'); }
});
test('“can’t undo it” gets close but still fails', () => {
  const e = M.judge(['undo'], 'any'); assert.deepEqual(e.out, []); assert.deepEqual(e.in.sort(), ['glass', 'paint']);
});
test('no rule made only from signs and “can’t undo it” sorts all 14', () => {
  const keys = [...M.SIGNS.map(s => s.k), 'undo']; let best = 99;
  for (const r of subsets(keys)) for (const need of ['any', 'two', 'all']) { const e = M.judge(r, need), w = e.in.length + e.out.length; best = Math.min(best, w); assert(w > 0, r + ' ' + need); }
  assert(best >= 1);
});
test('“a new substance is made” sorts all 14', () => { const e = M.judge(['fresh'], 'any'); assert.equal(e.in.length + e.out.length, 0); });
test('temperatures match the workbook and start at room temperature', () => {
  const at = (id, f) => { let v = M.CHANGES[id].temp(0); for (let p = 0; p <= 1; p += 0.01) v = f(v, M.CHANGES[id].temp(p)); return Math.round(v); };
  assert.equal(at('bicarb', Math.min), 16); assert.equal(at('epsom', Math.min), 19); assert.equal(at('wool', Math.max), 25);
  M.IDS.filter(id => id !== 'crystals').forEach(id => assert.equal(M.CHANGES[id].temp(0), 21, id));
});
test('the temp sign matches the thermometer', () => {
  M.IDS.forEach(id => { const c = M.CHANGES[id]; let d = 0; for (let p = 0; p <= 1; p += 0.05) d = Math.max(d, Math.abs(c.temp(p) - c.temp(0))); assert.equal(d > 0.5, c.signs.includes('temp'), id); assert.equal(!!c.heat, c.signs.includes('temp'), id); });
});
test('every change has a test that settles it', () => { M.IDS.forEach(id => assert(M.CHANGES[id].tests.some(t => t[3]), id)); });
test('word equations only use names from the pool', () => { Object.values(M.ZOOMS).forEach(z => [...z.left, ...z.right].forEach(x => assert(z.pool.includes(x), x))); });
test('a physical change has the same names on both sides', () => { Object.entries(M.ZOOMS).forEach(([id, z]) => assert.equal(M.same(z.left, z.right), !M.isChemical(id), id)); });
test('each case has five tests, with strong and weak ones', () => { M.CASES.forEach(c => { assert.equal(c.tests.length, 5); const s = c.tests.filter(t => t[3]).length; assert(s >= 2 && s < 5, c.id); assert(c.extra[1].some(o => o[0] === c.extra[2])); }); });
test('heating copper sulfate: 5.0 g of blue crystals leaves 3.2 g', () => { const cu = 63.546 + 32.06 + 4 * 15.999, w = 5 * 18.015; assert.equal((5 * cu / (cu + w)).toFixed(1), '3.2'); });
console.log(n + ' tests passed');

// ---- the particle close-ups
const Z = require('../zoom.js'), P = require('../../conservation-lab/particles.js');
test('no atoms appear or disappear in any close-up', () => { for (const id of Object.keys(M.ZOOMS)) { const a = Z.count(Z.items(id, 0, 0)); for (let p = 0; p <= 1; p += 0.1) assert.deepEqual(Z.count(Z.items(id, p, p * 7)), a, id + p); } });
test('rust: 8 iron and 12 oxygen atoms make 4 iron oxide groups', () => { assert.deepEqual(Z.count(Z.items('wool', 1, 0)), { Fe: 8, O: 12 }); });
test('of the three pictures, only “gone” is missing atoms', () => { for (const id of Object.keys(M.ZOOMS)) { const a = Z.count(Z.items(id, 0, 0)); const same = k => JSON.stringify(Object.entries(Z.count(Z.option(id, k))).sort()) === JSON.stringify(Object.entries(a).sort()); assert(same('moved'), id); assert(same('joined'), id); assert(!same('gone'), id); } });
console.log(n + ' tests passed in total');
