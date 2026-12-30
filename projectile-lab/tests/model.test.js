const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not ${b}`);
test('matches the worked examples on the Stage 6 page', () => {
  const a = M.flight(20, 40, 0); near(a.t, 2.63, 0.01); near(a.H, 8.43, 0.07); near(a.R, 40.2, 0.1);
  const b = M.flight(3, 0, 1.2); near(b.t, 0.495, 0.001); near(b.R, 1.49, 0.01); near(b.v, 5.7, 0.01); near(b.down, 58, 0.3);
  const c = M.flight(15, 30, 10); near(c.t, 2.39, 0.01); near(c.R, 31, 0.1);
});
test('angles that add to 90 share a range, and 45 is furthest on level ground', () => { for (let a = 5; a < 45; a += 5) { near(M.flight(20, a, 0).R, M.flight(20, 90 - a, 0).R, 1e-9); assert.ok(M.flight(20, a, 0).R < M.flight(20, 45, 0).R); } });
test('best angle from a height is below 45 and really is the best', () => { const b = M.best(20, 20); near(b, 35.4, 0.1); for (const d of [-3, 3]) assert.ok(M.flight(20, b + d, 20).R < M.flight(20, b, 20).R); });
test('at the end of the flight the ball is on the ground', () => { const f = M.flight(17, 62, 8); near(M.at(f, f.t).y, 0, 1e-9); near(M.at(f, f.tTop).vy, 0, 1e-9); });
test('air makes the flight shorter, and hardly matters when vt is huge', () => { const n = M.flight(25, 45, 0).R; assert.ok(M.air(25, 45, 0, 25).at(-1)[0] < 0.75 * n); near(M.air(25, 45, 0, 5000).at(-1)[0], n, 0.5); });
