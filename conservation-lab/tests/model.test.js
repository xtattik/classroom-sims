const assert = require('assert');
const M = require('../model.js'), P = require('../particles.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= (tol || 0.005), `${a} is not close to ${b}`);
const keys = Object.keys(M.EXPERIMENTS);

test('open containers: which way each reading goes', () => assert.deepStrictEqual(
  Object.fromEntries(keys.map(k => [k, M.direction(M.change(k, 'open'))])), { bicarb: 'down', wool: 'up', mix: 'same', carbonate: 'down', candle: 'down' }));
test('sealed containers never change', () => keys.forEach(k => [0, 0.3, 1].forEach(p => near(M.reading(k, 'sealed', p), M.EXPERIMENTS[k].setup.sealed, 1e-9))));
test('gas masses match hand calculations', () => {
  near(M.EXPERIMENTS.wool.gasIn, 0.917); near(M.EXPERIMENTS.bicarb.gasOut, 1.10); near(M.EXPERIMENTS.carbonate.gasOut, 0.88);
  const c = M.EXPERIMENTS.candle; near(c.gasOut - c.gasIn, 0.50); // the wax that burnt
  assert(c.sealed.gasIn < 0.05 * 2 * 1.4); // a 2 L jar of air holds about 0.56 g of oxygen, and the flame dies long before it is gone
});
test('every experiment has a reason that fits', () => keys.forEach(k => ['open', 'sealed'].forEach(b => assert(M.reasons(k, b).length))));
test('particle zoom: a sealed box keeps every atom, all the way through', () => keys.forEach(k => {
  const start = P.count(P.atoms(k, true, 0, 0));
  for (let p = 0; p <= 1; p += 0.05) for (const t of [0, 3, 11, 40]) assert.deepStrictEqual(P.count(P.atoms(k, true, p, t)), start);
}));
test('particle zoom: open boxes gain or lose the right atoms', () => {
  const ends = k => [P.count(P.atoms(k, false, 0, 5)), P.count(P.atoms(k, false, 1, 5))];
  assert.deepStrictEqual(ends('wool'), [{ Fe: 6 }, { Fe: 6, O: 8 }]);
  assert.deepStrictEqual(ends('carbonate'), [{ Cu: 3, O: 9, C: 3 }, { Cu: 3, O: 3 }]);
  assert.deepStrictEqual(ends('candle'), [{ C: 4, H: 8 }, {}]);
  const [a, b] = ends('bicarb'); assert.strictEqual(a.C - b.C, 2); assert.strictEqual(a.O - b.O, 4); assert.strictEqual(a.H, b.H); assert.strictEqual(a.Na, b.Na);
  const [c, d] = ends('mix'); assert.deepStrictEqual(c, d);
});
test('missing mass: both sides add up and the answer is sensible, 500 times each', () => M.QUESTIONS.forEach(make => {
  for (let i = 0; i < 500; i++) { const q = make(Math.random); assert.strictEqual(M.total(q.before), M.total(q.after)); assert([...q.before, ...q.after].every(x => Number.isInteger(x[1]) && x[1] > 0)); }
}));
test('only a sealed bottle, weighed as a whole, with enough gas for the balance, gives good evidence', () => {
  const good = [];
  for (const box in M.DESIGN.box) for (const weigh in M.DESIGN.weigh) for (const grams in M.DESIGN.grams) for (const step in M.DESIGN.step) if (M.design({ box, weigh, grams, step }).ok) good.push([box, weigh, grams, step].join(' '));
  assert.deepStrictEqual(good.sort(), ['bottle all 0.2 0.01', 'bottle all 2 0.01', 'bottle all 2 0.1']);
});
test('a balloon keeps the gas but the reading still falls, by less than an open flask', () => {
  const d = M.design({ box: 'balloon', weigh: 'all', grams: 2, step: 0.01 }), o = M.design({ box: 'open', weigh: 'all', grams: 2, step: 0.01 });
  near(d.diff, -0.70, 0.02); near(o.diff, -1.05, 0.01);
});
console.log(`${n} passed`);
