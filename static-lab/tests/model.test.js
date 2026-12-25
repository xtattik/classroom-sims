// node static-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('rubbing only moves electrons, so the total never changes', () => Object.keys(M.PAIRS).forEach(p => { for (let r = 0; r <= M.MAX_RUBS; r++) { const c = M.counts(p, r); assert.strictEqual(c.a + c.b, 2 * M.PROTONS); assert.strictEqual(M.charge(c.a) + M.charge(c.b), 0); } }));
test('real directions: balloon and plastic pipe go negative, glass goes positive', () => { const s = p => M.sign(M.charge(M.counts(p, 2).a)); assert.deepStrictEqual([s('balloon'), s('pipe'), s('glass')], ['neg', 'neg', 'pos']); });
test('like charges push, opposite charges pull, and a charged object pulls a neutral one', () => {
  assert.strictEqual(M.effect('pos', 'pos'), 'push'); assert.strictEqual(M.effect('neg', 'neg'), 'push'); assert.strictEqual(M.effect('neg', 'pos'), 'pull');
  ['pos', 'neg'].forEach(q => assert.strictEqual(M.effect(q, 'none'), 'weak pull')); assert.strictEqual(M.effect('none', 'none'), 'nothing');
});
test('only a push proves that an object is charged', () => ['pos', 'neg'].forEach(t => { assert.strictEqual(['pos', 'neg', 'none'].filter(k => M.effect(t, k) === 'push').length, 1); assert(M.effect(t, 'none').includes('pull')); }));
test('more rubs make paper jump from further away, whatever the scatter', () => { for (let i = 1; i < M.RUBS.length; i++) assert(M.measured(M.RUBS[i], 0) > M.measured(M.RUBS[i - 1], 0.999), String(M.RUBS[i])); });
test('a neutral wall is always pulled, by either kind of charge, and more strongly up close', () => [-1, 1].forEach(q => { let last = Infinity; for (let g = 0; g <= 1; g += 0.05) { const w = M.wall(q, g); assert(w.net > 0 && w.net < last); assert.strictEqual(Math.sign(w.shift), -Math.sign(q)); last = w.net; } }));
test('an uncharged balloon does nothing to the wall', () => assert.strictEqual(M.wall(0, 0.1).net, 0));
test('each zap goal can be reached, and only dry carpet gives a big spark', () => {
  assert(M.sparkMm(M.volts('carpet', 'dry', 10)) > 3); ['humid'].forEach(a => assert.strictEqual(M.sparkMm(M.volts('carpet', a, 12)), 0)); assert.strictEqual(M.sparkMm(M.volts('wood', 'dry', 12)), 0);
});
test('the truck has one safe order, out of 24', () => {
  const perm = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]))), all = perm(Object.keys(M.TRUCK));
  assert.deepStrictEqual(all.filter(o => M.truck(o) === 'safe'), [['wire', 'pump', 'stop', 'off']]);
});
console.log(`${n} tests passed`);
