const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const err = (sp, n, s) => { let t = 0, sum = 0; for (let i = 0; i < 300; i++) { const p = M.plot()[sp], c = Array.from({ length: n }, () => M.count(p, ...M.spot(s), s)); const e = M.estimate(c, s) / p.length - 1; t += Math.abs(e); sum += e; } return [t / 300, sum / 300]; };
test('random quadrats are fair, and more or bigger ones miss by less', () => {
  const a = err('lily', 10, 1), b = err('lily', 40, 1), c = err('daisy', 10, 1), d = err('lily', 10, 2);
  assert.ok(Math.abs(b[1]) < 0.05, String(b[1])); assert.ok(b[0] < a[0] * 0.7); assert.ok(d[0] < a[0]); assert.ok(c[0] > a[0]);
});
test('quadrats stay inside the plot and every plant is counted once', () => {
  const p = M.plot().daisy; let n = 0; for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) n += M.count(p, x, y, 1); assert.strictEqual(n, p.length);
  for (let i = 0; i < 500; i++) { const [x, y] = M.spot(2); assert.ok(x >= 0 && y >= 0 && x <= 18 && y <= 18); }
});
test('the transect gives the zones the questions describe, every time', () => {
  for (let i = 0; i < 200; i++) { const t = M.transect(), top = k => t.reduce((a, b) => (b[k] > a[k] ? b : a)).d; assert.ok([4, 6].includes(top('fern'))); assert.strictEqual(top('sedge'), 0); assert.ok(top('grass') >= 12); assert.ok(t[0].wet > t[9].wet + 50 && t[9].light > t[0].light + 50); }
});
test('broken assumptions push the estimate the way the page says', () => {
  const e = M.breakEstimate; assert.ok(Math.abs(e('none') - 120) < 1); ['lost', 'shy', 'arrive'].forEach(k => assert.ok(e(k) > 140, k)); ['happy', 'soon'].forEach(k => assert.ok(e(k) < 100, k));
});
test('populations behave as each round says', () => {
  const peak = (d, k) => d.reduce((a, b) => (b[k] > a[k] ? b : a)).t, r = M.chase({ prey: 12, pred: 3, food: t => (t < 1 ? 0.35 : t < 4.5 ? 1.6 : 0.35) }); assert.ok(peak(r, 'pred') > peak(r, 'prey') + 0.5);
  const g = M.chase({ prey: 30, pred: 10, food: () => 1, gone: 4 }); assert.ok(Math.abs(g[g.length - 1].prey - 100) < 3);
  const s = M.chase({ prey: 50, pred: 6, food: () => 1 }), late = s.filter(p => p.t > 4).map(p => p.prey); assert.ok(Math.max(...late) > 2 * Math.min(...late));
  const c = M.compete(1), n = M.compete(0.3), l = a => a[a.length - 1]; assert.ok(l(c).a < 5 && l(c).b > 80); assert.ok(l(n).a > 40 && l(n).b > 60);
});
