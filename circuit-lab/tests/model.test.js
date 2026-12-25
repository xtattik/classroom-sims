// Run with: node --test circuit-lab/tests/model.test.js
require('../model.js');
const test = require('node:test'), assert = require('node:assert');
const M = globalThis.CircuitModel, near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} is not ${b}`);
const c = (main, ...br) => ({ v: 12, main, br });

test('one, two and three lamps in series and in parallel', () => {
  [1, 2, 3].forEach(n => {
    const a = M.series(n), s = M.solve(a); near(s.total, 1 / n); near(M.at(a, s, 0, 0).V, 12 / n); near(M.at(a, s, 0, 0).P, 12 / n / n);
    const b = M.parallel(n), p = M.solve(b); near(p.total, n); near(M.at(b, p, n - 1, 0).V, 12); near(M.at(b, p, n - 1, 0).P, 12);
  });
});
test('matches the readings in the Stage 5 figure at 6 V', () => { near(M.solve(M.series(2, 6)).total, 0.25); near(M.solve(M.parallel(2, 6)).total, 1); });
test('every power pack setting leaves the cut-out alone, even with three lamps in parallel', () => [2, 4, 6, 8, 10, 12].forEach(v => assert.equal(M.solve(M.parallel(3, v)).trip, false)));
test('voltages around any loop add up to the supply', () => {
  const a = c(['on', 'lamp'], ['lamp', 'lampq'], ['lamp', 'wire'], ['lampq', 'lamp']), s = M.solve(a);
  near(s.br.reduce((x, y) => x + y), s.total); near(s.vMain + s.vBr, 12);
  a.br.forEach((b, j) => near(b.reduce((x, _, i) => x + M.at(a, s, j, i).V, 0), s.vBr));
});
test('a gap, an open switch, a broken lamp or a hidden break stops a loop', () => ['gap', 'off', 'broken', 'badlead'].forEach(k => { near(M.solve(c([k], ['lamp'])).total, 0); near(M.solve(c(['on'], ['lamp', k])).total, 0); near(M.solve(c(['on'], ['lamp', k], ['lamp'])).total, 1); }));
test('a wire across a lamp turns it off and makes the other one brighter', () => {
  const a = c(['on'], ['lamp', { k: 'lamp', bypass: true }]), s = M.solve(a);
  near(s.total, 1); near(M.at(a, s, 0, 1).P, 0); near(M.at(a, s, 0, 0).P, 12);
});
test('a short circuit trips the cut-out', () => { assert.ok(M.solve(c(['on'], ['lamp'], ['wire'])).trip); assert.ok(M.solve(c(['on'], ['wire'])).trip); assert.ok(M.solve(c(['on'], [{ k: 'lamp', bypass: true }])).trip); });
test('mixed circuit: unscrew C, and A gets dimmer while B gets brighter', () => {
  const a = c(['on', 'lamp'], ['lamp'], ['lamp']), s = M.solve(a), b = c(['on', 'lamp'], ['lamp'], ['broken']), t = M.solve(b);
  assert.ok(M.at(b, t, 'm', 1).P < M.at(a, s, 'm', 1).P); assert.ok(M.at(b, t, 0, 0).P > M.at(a, s, 0, 0).P); near(M.at(a, s, 'm', 1).V, 8); near(M.at(b, t, 0, 0).V, 6);
});
test('in series, lamp Q is brighter than an ordinary lamp in either order', () => [['lamp', 'lampq'], ['lampq', 'lamp']].forEach(b => { const a = c(['on'], b), s = M.solve(a); assert.ok(M.at(a, s, 0, b.indexOf('lampq')).P > 2 * M.at(a, s, 0, b.indexOf('lamp')).P); }));
test('two lamps in parallel take four times the current of two in series', () => near(M.solve(M.parallel(2)).total / M.solve(M.series(2)).total, 4));
test('meters: in series is right for the ammeter, and wrong for the voltmeter', () => {
  near(M.solve(c(['on', 'ammeter'], ['lamp'])).total, 1); assert.ok(M.solve(c(['on'], ['lamp'], ['ammeter'])).trip);
  const a = c(['on', 'voltin'], ['lamp']), s = M.solve(a); assert.ok(M.at(a, s, 0, 0).P < 0.001); near(M.at(a, s, 'm', 1).V, 12);
});
test('each job: the model answer passes, and the empty board fails', () => M.JOBS.forEach(j => {
  const ok = x => M.noShort(x) && j.checks.every(k => k[1](x));
  assert.ok(ok(j.model()), j.key); assert.ok(!ok(j.start()), j.key);
  const m = j.model(), st = j.start(); assert.equal(m.main.length, st.main.length); assert.deepEqual(m.br.map(b => b.length), st.br.map(b => b.length));
  M.each(m).forEach(([, , p]) => assert.ok(j.parts.includes(p), `${j.key} needs ${p}`));
}));
test('wrong designs fail for the right reason', () => {
  const J = Object.fromEntries(M.JOBS.map(j => [j.key, j])), pass = (j, x) => j.checks.map(k => k[1](x));
  assert.deepEqual(pass(J.party, c(['wire'], ['lamp', 'lamp'], ['lamp', 'wire'], ['gap', 'gap'])), [true, false, false]);
  assert.deepEqual(pass(J.cubby, c(['wire'], ['lamp', 'on'], ['lamp', 'on'])), [true, true, true, false]);
  assert.deepEqual(pass(J.cubby, c(['on'], ['lamp', 'wire'], ['lamp', 'wire'])), [true, true, false, true]);
  assert.equal(M.noShort(c(['on'], ['lamp', 'wire'], ['wire', 'wire'])), false);
  assert.equal(M.noShort(c(['on'], ['lamp', 'wire'], ['on', 'wire'])), false);
});
test('kitchen: any two heating appliances are safe with the fridge on, and all three trip the breaker', () => {
  const k = a => M.solve(M.kitchen(a), M.BREAKER).trip;
  assert.equal(k(['kettle', 'toaster', 'heater']), true); [['kettle', 'heater', 'fridge'], ['kettle', 'toaster', 'fridge'], ['toaster', 'heater', 'fridge']].forEach(a => assert.equal(k(a), false));
});
