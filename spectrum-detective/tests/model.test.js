const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('every element can be told apart: each wrong pick has a line the star lacks', () => {
  M.STARS.forEach(s => M.KEYS.filter(k => !s.has.includes(k)).forEach(k => assert(M.absentLine(s.has, k), s.name + ' ' + k)));
});
test('lines sit inside the drawn range', () => {
  M.KEYS.forEach(k => M.ELEMENTS[k].lines.forEach(w => assert(w >= M.LO && w <= M.HI)));
});
test('shifted patterns stay on screen', () => {
  M.OBJECTS.forEach(o => M.ELEMENTS.H.lines.forEach(w => { const s = M.shifted(w, o.z); assert(s >= M.LO && s <= M.HI, o.name); }));
});
test('check reports missed and extra elements', () => {
  assert(M.check(['H', 'Ca'], ['Ca', 'H']).ok);
  assert.deepStrictEqual(M.check(['H', 'Ca'], ['H', 'Na']), { ok: false, missed: ['Ca'], extra: ['Na'] });
});
test('further galaxies move away faster, close to Hubble’s law', () => {
  const g = M.OBJECTS.filter(o => o.dist);
  g.forEach((o, i) => { assert(Math.abs(M.speed(o.z) / o.dist / M.H0 - 1) < 0.08, o.name); if (i) assert(o.z > g[i - 1].z); });
});
test('the slider tolerance accepts only a lined-up pattern', () => {
  assert(M.aligned(0.022, 0.022) && M.aligned(0.023, 0.022) && !M.aligned(0.026, 0.022));
});
console.log(n, 'tests passed');
