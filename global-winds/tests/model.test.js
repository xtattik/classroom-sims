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
test('checked against free motion in 3D: north from Sydney drifts west, south drifts east, and both are left', () => {
  const D = Math.PI / 180, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => a.map(x => x / Math.hypot(...a));
  const run = (lo, la, dir) => { let r = [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)]; const e = [-Math.sin(lo * D), Math.cos(lo * D), 0], n = cross(r, e), aim = [0, 1, 2].map(i => Math.sin(dir * D) * e[i] + Math.cos(dir * D) * n[i]), left = cross(r, aim); let v = aim.map(x => 1500 * x); const dt = 2.5 / 20000, w = 2 * Math.PI / 23.934; for (let i = 0; i < 20000; i++) { const a = cross([0, 0, w], v).map(x => -2 * x); v = v.map((x, k) => x + a[k] * dt); const c = dot(v, r); v = unit(v.map((x, k) => x - c * r[k])).map(x => x * 1500); r = unit(r.map((x, k) => x + v[k] * dt / 6371)); } return { lon: Math.atan2(r[1], r[0]) / D, lat: Math.asin(r[2]) / D, left: dot(r, left) * 6371 }; };
  [[151, -34], [140, 36]].forEach(([lo, la]) => [0, 90, 180, 270].forEach(d => { const a = run(lo, la, d), q = M.shot(lo, la, d, 1500, 1, 2.5), b = q.pts[q.pts.length - 1]; near(Math.cos((a.lon - b[0]) * D), 1, 0.001); near(a.lat, b[1], 0.5); assert.ok(la < 0 ? a.left > 300 && q.turn < -6 : a.left < -300 && q.turn > 6, `${la} ${d}`); }));
  const N = M.shot(151, -34, 0, 1500, 1, 2.5).pts.pop(), S = M.shot(151, -34, 180, 1500, 1, 2.5).pts.pop(), T = M.shot(140, 36, 0, 1500, 1, 2.5).pts.pop(); assert.ok(N[0] < 150 && N[1] < 0); assert.ok(S[0] > 152); assert.ok(T[0] > 141);
});
test('no route crosses land: every sailing latitude, and the drifting duck', () => {
  global.window = {}; require('../land.js'); const LAND = global.window.WindLand, inside = (x, y) => LAND.some(p => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; });
  assert.ok(inside(25, -25) && inside(47, -19) && inside(134, -25) && !inside(80, -40));
  for (let s = 10; s <= 60; s++) { const r = M.sail(s).route; for (let k = 1; k < r.length; k++) for (let i = 0; i <= 200; i++) { const x = r[k - 1][0] + (r[k][0] - r[k - 1][0]) * i / 200, y = r[k - 1][1] + (r[k][1] - r[k - 1][1]) * i / 200; if (y < -8) assert.ok(!inside(x, y), `${s} S crosses land at ${x.toFixed(1)}, ${y.toFixed(1)}`); } }
  for (let i = 0; i < 2000; i++) { const [x, y] = M.gyreAt(i / 2000); assert.ok(!inside(x > 180 ? x - 360 : x, y), `duck on land at ${x.toFixed(1)}, ${y.toFixed(1)}`); }
});
