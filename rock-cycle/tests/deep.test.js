// node rock-cycle/tests/deep.test.js
const assert = require('assert'), M = require('../deep.js'), at = (p, v) => M.rock(...M.spot(p, v));
assert.deepStrictEqual([2, 6, 12, 17, 22, 27].map(k => at('normal', k)), ['mudstone', 'slate', 'phyllite', 'schist', 'gneiss', 'migmatite']);
assert.strictEqual(at('slab', 30), 'blueschist'); assert.strictEqual(at('slab', 5), 'mudstone');
assert.strictEqual(at('magma', 0), 'hornfels'); assert.strictEqual(at('magma', 1000), 'mudstone'); assert.strictEqual(at('magma', 400), 'baked');
assert.ok(M.spot('arc', 10)[0] > M.spot('normal', 10)[0]); // the same depth is hotter under volcanoes
assert.ok(Math.abs(M.pressure(10) - 2.75) < 0.01);
for (let T = 0; T <= 1000; T += 20) for (let k = 0; k <= 50; k++) assert.ok(M.ROCKS[M.rock(T, k)]);
Object.entries(M.KEY).forEach(([k, r]) => assert.ok(M.STEP2[r.a[0]][r.a[1]], k));
console.log('deep: all passed');
