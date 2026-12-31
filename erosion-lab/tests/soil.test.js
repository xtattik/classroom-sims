// node erosion-lab/tests/soil.test.js
const assert = require('assert'), M = require('../soil.js');
assert.deepStrictEqual(M.SOILS.map(s => M.texture(...s.p)), ['sandyloam', 'sand', 'loam', 'clay']);
M.SOILS.forEach(s => assert.strictEqual(s.p.reduce((a, b) => a + b), 100));
for (let sand = 0; sand <= 100; sand += 5) for (let clay = 0; clay + sand <= 100; clay += 5) assert.ok(M.TYPES[M.texture(sand, 100 - sand - clay, clay)]);
const near = (a, b, f) => assert.ok(a / b < f && b / a < f, `${a} ${b}`);
near(M.loss(6), 40, 1.6); near(M.loss(69) / M.loss(6), 0.3 / 22, 2.2); near(M.loss(87) / M.loss(6), 0.03 / 22, 4);
const end = (...a) => M.paddock(...a)[50];
assert.ok(end('bare', false).mm < 60); assert.ok(end('bare', true).mm > end('bare', false).mm + 90); assert.ok(end('notill', true).mm > 199);
assert.ok(end('stubble', false, true).mm < end('stubble', false).mm); assert.ok(end('pasture', false, true).mm > 195);
console.log(M.PLANS.map(p => [p.k, end(p.k, false).mm.toFixed(0), end(p.k, true).mm.toFixed(0), end(p.k, false, true).mm.toFixed(0)].join(' ')).join(' | ')); console.log('soil: all passed');
