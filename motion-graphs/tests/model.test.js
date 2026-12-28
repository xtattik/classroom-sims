const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
test('a throw that comes back', () => {
  const t = M.trip(0, 6, [[6, -2]]);
  near(M.at(t, 3).x, 9); near(M.at(t, 3).v, 0); near(M.travel(t, 6).displacement, 0); near(M.travel(t, 6).distance, 18);
});
test('parts join up', () => {
  const t = M.trip(0, 0, [[4, 2], [3, 0]]);
  near(M.at(t, 7).x, 40); near(M.at(t, 4).v, 8); near(M.at(t, 4).a, 0);
});
test('a table of positions gives velocity and acceleration', () => {
  const d = M.table(M.trip(0, 1, [[5, 2]]), 1);
  assert.deepEqual(d.x, [0, 2, 6, 12, 20, 30]); assert.deepEqual(d.v, [2, 4, 6, 8, 10]); assert.deepEqual(d.a, [2, 2, 2, 2]);
});
