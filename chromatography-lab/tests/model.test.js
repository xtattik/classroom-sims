// node chromatography-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const centre = (r, lane, d, f) => mean(r.lanes[lane].dyes[d].parts.map(q => M.where(q, f)));
const one = k => ({ name: k, dyes: { [k]: 5 } });

test('each dye ends up at its Rf, because of the particles', () => Object.keys(M.DYES).filter(k => !M.DYES[k].smear).forEach(k => ['water', 'salt', 'alcohol'].forEach(liquid => {
  const r = M.run({ lanes: [one(k)], liquid }, 5), want = M.rfOf(one(k), k, liquid); assert(Math.abs(centre(r, 0, 0, 0.88) / 0.88 - want) < 0.03, `${k} ${liquid}`);
})));
test('running for longer keeps the same Rf and widens the gap', () => {
  const r = M.run({ lanes: [{ dyes: { allura: 5, bblue: 5 } }] }, 2), at = f => [centre(r, 0, 0, f), centre(r, 0, 1, f)], [a1, b1] = at(0.45), [a2, b2] = at(0.95);
  assert(Math.abs(a1 / 0.45 - a2 / 0.95) < 0.04); assert(b2 - a2 > (b1 - a1) * 1.7);
});
test('no particle ever gets ahead of the liquid or slides back', () => { const r = M.run({ lanes: Object.values(M.INKS).slice(0, 5) }, 3); r.lanes.forEach(l => l.dyes.forEach(d => d.parts.forEach(q => { let last = 0; for (let f = 0; f <= 1; f += 0.05) { const x = M.where(q, f); assert(x <= f + 1e-6 && x >= last - 1e-6); last = x; } }))); });
test('permanent marker stays put in water and runs in alcohol', () => { assert(M.stuck(M.INKS.marker, 'water')); assert(!M.stuck(M.INKS.marker, 'alcohol')); assert.strictEqual(M.spots(M.INKS.marker, 'alcohol').length, 3); });
test('every black pen that runs in water gives a different strip', () => { const b = Object.values(M.INKS).filter(i => i.group === 'black' && !i.permanent); assert.strictEqual(b.length, 6); b.forEach((x, i) => b.slice(i + 1).forEach(y => assert(M.looks(x, 'water').join() !== M.looks(y, 'water').join()))); });
test('pen dyes separate clearly in water', () => Object.values(M.INKS).filter(i => i.group === 'black' || i.group === 'colour').filter(i => !i.permanent).forEach(i => assert.strictEqual(M.spots(i, 'water').length, Object.keys(i.dyes).length, i.name)));
test('tartrazine and sunset yellow merge in very salty water only', () => { const i = { dyes: { tart: 1, sunset: 1 } }; assert.strictEqual(M.spots(i, 'salt').length, 1); assert.strictEqual(M.spots(i, 'water').length, 2); });
test('heavier or darker dyes are not always slower', () => { const D = M.DYES; assert(D.fgreen.mass > D.sunset.mass && D.fgreen.rf[0] > D.sunset.rf[0]); assert(D.bblue.rf[0] > D.tart.rf[0]); });
test('a good set-up has no faults, and each mistake is named', () => {
  const good = { line: 'pencil', depth: 'below', size: 'small', stop: 'right' }; assert.deepStrictEqual(M.faults(good), []);
  [['line', 'pen'], ['depth', 'above'], ['size', 'big'], ['stop', 'early'], ['stop', 'late']].forEach(([k, v]) => { const f = M.faults(Object.assign({}, good, { [k]: v })); assert.strictEqual(f.length, 1); assert(M.FAULTS[f[0]]); });
});
test('random cases are repeatable, fair and cover every kind of answer', () => {
  const seen = { one: 0, two: 0, none: 0 };
  for (let s = 1; s <= 400; s++) {
    const c = M.randomCase(s); assert.deepStrictEqual(c, M.randomCase(s)); assert.strictEqual(new Set(c.who.map(w => w[0])).size, 4);
    const m = c.who.filter(w => w[1] === c.evidence); assert.strictEqual(c.answer, m.length === 1 ? m[0][0] : m.length ? 'two' : 'none'); seen[m.length === 1 ? 'one' : m.length ? 'two' : 'none']++;
  }
  assert(seen.one > 190 && seen.two > 40 && seen.none > 40, JSON.stringify(seen));
});
console.log(`${n} tests passed`);
