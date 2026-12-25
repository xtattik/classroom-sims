// node states-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js'), P = require('../particles.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol, m) => assert(Math.abs(a - b) <= tol, `${m || ''} ${a} should be ${b} ± ${tol}`);
const run = (b, secs, each) => { for (let t = 0; t < secs; t += 1 / 60) { b.step(1 / 60); if (each) each(); } };

test('the heating curve is flat only while the state changes', () => {
  const [a, b, c, d] = M.corners('water', M.START);
  near(a, 42, 0.01); near(b - a, 334, 0.01); near(c - b, 418, 0.01); near(d - c, 2256, 0.01);
  [a + 1, (a + b) / 2, b - 1].forEach(q => near(M.heat('water', -20, q).T, 0, 1e-9)); [c + 1, d - 1].forEach(q => near(M.heat('water', -20, q).T, 100, 1e-9));
  assert(M.heat('water', -20, a / 2).T < 0 && M.heat('water', -20, (b + c) / 2).T > 40 && M.heat('water', -20, d + 20).T > 100);
});
test('nothing is lost: the fractions add to 1 and all the heat is counted', () => {
  for (let q = 0; q < 3200; q += 13) { const s = M.heat('water', -20, q); near(s.solid + s.liquid + s.gas, 1, 1e-9); near(s.speeding + s.apart, q, 1e-6); }
});
test('mystery curves reach both flat parts', () => M.CURVES.forEach(c => { const T = M.curve(c).map(p => p[1]), s = M.SUBS[c.key]; [s.m, s.b].forEach(v => assert(T.filter(t => Math.abs(t - v) < 0.01).length > 8, `${c.key} ${v}`)); assert(T.every(t => t >= c.ymin && t <= c.ymax)); }));
test('states of the five substances', () => {
  const at = T => ['oxygen', 'ethanol', 'water', 'gallium', 'copper'].map(k => M.stateAt(k, T)[0]).join('');
  assert.strictEqual(at(20), 'gllss'); assert.strictEqual(at(35), 'gllls'); assert.strictEqual(at(90), 'gglls'); assert.strictEqual(at(-200), 'lssss');
});
test('stronger pull, higher melting and boiling points', () => { for (let e = 2; e <= 5; e++) { const a = M.pullPoints(e - 1), b = M.pullPoints(e); assert(b.m > a.m && b.b > a.b && b.b > b.m); } });
test('exactly one model solves each substance', () => ['copper', 'water', 'air'].forEach(k => {
  let ok = []; for (const space of ['touch', 'gaps', 'far']) for (const order of ['rows', 'jumble']) for (const move of ['vibrate', 'slide', 'fly']) if (M.judge(k, { space, order, move }).solved) ok.push({ space, order, move });
  assert.deepStrictEqual(ok, [M.BEST[k]]);
}));
const walls = { x0: 0, x1: 200, y0: 0, y1: 180, r: 10 };
test('at one temperature, the average speed is the same in a solid, a liquid and a gas', () => {
  const v = ['solid', 'liquid', 'gas'].map(s => { const b = P.fill({ x0: 0, x1: 300, y0: 0, y1: 300, r: 10, speed: 75 }, s, s === 'gas' ? 40 : 0); run(b, 3); let sum = 0, k = 0; run(b, 12, () => { sum += b.meanSquare(); k++; }); return Math.sqrt(sum / k); });
  v.forEach(x => near(x, 75 * Math.SQRT2, 9, 'speed'));
});
test('what the particles do matches what the rules say', () => {
  for (const space of ['touch', 'gaps', 'far']) for (const order of ['rows', 'jumble']) for (const move of ['vibrate', 'slide', 'fly']) {
    const c = { space, order, move }, name = Object.values(c).join(' '), b = P.build({ ...walls, speed: 60 }, c), N = b.p.length; run(b, 1.5);
    b.x1 = 400; run(b, 5); const xs = b.p.map(q => q.x), right = Math.max(...xs), low = b.p.filter(q => q.y > 95).length / N;
    if (move === 'vibrate') assert(right < 205, name + ' keeps its shape'); else assert(right > 260, name + ' spreads out ' + right);
    if (move === 'slide' && space === 'touch') assert(low > 0.7, name + ' settles at the bottom ' + low);
    assert(b.p.every(q => q.x > -2 && q.x < 402 && q.y > -2 && q.y < 182), name + ' stays inside');
  }
});
test('water keeps every particle as it melts, boils and goes back', () => {
  const b = P.water({ x0: 0, x1: 300, y0: 0, y1: 300, r: 10, speed: 50 }), N = b.p.length;
  assert(b.p.every(q => q.x > 0 && q.x < 300 && q.y > 0 && q.y < 300));
  for (const [s, g] of [[1, 0], [0.5, 0], [0, 0], [0, 0.3], [0, 1], [0, 0.4], [0, 0], [0.5, 0], [1, 0]]) {
    b.set(s, g); run(b, 2); assert.strictEqual(b.p.length, N); near(b.count('site') / N, s, 0.03); near(b.count('fly') / N, g, 0.03);
    assert(b.p.every(q => q.x > -5 && q.x < 305 && q.y > -5 && q.y < 305), `inside ${s} ${g}`);
  }
  b.p.forEach(q => near(Math.hypot(q.x - q.hx, q.y - q.hy), 0, 14, 'back in place'));
});
test('ice particles are spaced out in a pattern without overlapping', () => { const p = P.water({ x0: 0, x1: 300, y0: 0, y1: 300, r: 10 }).p; p.forEach((a, i) => p.forEach((b, j) => { if (i < j) assert(Math.hypot(a.x - b.x, a.y - b.y) > 20, 'overlap'); })); });
console.log(`${n} tests passed`);
