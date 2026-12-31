const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not ${b}`);
test('left in the south, right in the north, straight without spin or along the equator', () => {
  [0, 90, 180, 270].forEach(d => { assert.ok(M.shot(151, -34, d, 1500, 1, 3).turn < -10); assert.ok(M.shot(140, 36, d, 1500, 1, 3).turn > 10); assert.equal(M.shot(151, -34, d, 1500, 0, 3).turn, 0); });
  near(M.shot(104, 0, 90, 1500, 1, 3).turn, 0, 0.001); const a = M.shot(151, -34, 0, 1500, 1, 2).pts.pop(); assert.ok(a[0] < 150);
});
test('a ball that is not deflected follows a great circle at steady speed', () => { const p = M.shot(0, 0, 0, 1000, 0, 4).pts.pop(); near(p[1], 4000 / 111.2, 0.4); });
test('ground speed', () => { near(M.groundSpeed(0), 1667, 1); near(M.groundSpeed(-34), 1382, 2); });
test('trade winds, westerlies and polar easterlies', () => { const s = M.wind(-15), w = M.wind(-45), p = M.wind(-75); assert.ok(s[0] < 0 && s[1] > 0); assert.ok(w[0] > 0 && w[1] < 0); assert.ok(p[0] < 0); assert.ok(M.wind(15)[1] < 0); assert.ok(M.wind(-15, true)[0] > 0); near(M.wind(-30)[0], 0, 1e-9); });
test('the quickest safe route is in the Roaring Forties', () => { let best = 99, at; for (let s = 10; s <= 55; s++) if (M.sail(s).days < best) { best = M.sail(s).days; at = s; } assert.ok(at >= 38 && at <= 48, at); assert.ok(M.sail(15).days > 2 * best); });
test('sea water density', () => { near(M.density(5, 35), 1027.675, 0.01); assert.ok(M.density(2, 35) > M.density(20, 35)); assert.ok(M.density(10, 36) > M.density(10, 34)); assert.ok(M.LAYERS[0].d < M.LAYERS[1].d && M.LAYERS[1].d < M.LAYERS[2].d); });
test('belts move with the seasons', () => { assert.ok(M.season(0).belt < -10 && M.season(6).belt > 5); assert.ok(M.season(0).ridge < -37 && M.season(6).ridge > -29); });
