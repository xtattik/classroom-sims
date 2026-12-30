const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('cube sums', () => {
  assert.deepStrictEqual([M.cube(1).sa, M.cube(1).v, M.cube(1).ratio], [6, 1, 6]);
  assert.deepStrictEqual([M.cube(2).sa, M.cube(2).v, M.cube(2).ratio], [24, 8, 3]);
  for (let s = 1; s <= 6; s++) assert.ok(Math.abs(M.cube(s).ratio - 6 / s) < 1e-12);
});
test('every shape holds the same 64 cm³, with different areas', () => {
  M.SHAPES.forEach(s => assert.strictEqual(M.shape(s.key).v, 64, s.key));
  assert.deepStrictEqual(M.SHAPES.map(s => M.shape(s.key).sa), [96, 112, 136, 160, 280, 192, 384]);
  assert.strictEqual(Math.min(...M.SHAPES.map(s => M.shape(s.key).sa)), M.shape('cube').sa);
});
test('same depth soaks in, but a smaller share of a bigger cube', () => {
  assert.ok(M.reached(1, 4) > 0.9 && M.reached(2, 4) < 0.75 && M.reached(3, 4) < 0.55);
  assert.strictEqual(M.reached(1, 10), 1);
  assert.ok(M.reached(2, 10) < 1);
});
