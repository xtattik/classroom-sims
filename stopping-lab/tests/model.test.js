const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

test('matches the Queensland Government figures within about a metre', () => {
  const dry = { 40: [17, 9], 50: [21, 14], 60: [25, 20], 80: [33, 36], 100: [42, 56], 110: [46, 67] };
  const wet = { 40: [17, 13], 50: [21, 20], 60: [25, 29], 80: [33, 52], 100: [42, 80], 110: [46, 97] };
  for (const [road, table] of [['dry', dry], ['wet', wet]]) for (const s in table) { const r = M.stop({ speed: +s, road }); near(r.dr, table[s][0], 0.6); near(r.db, table[s][1], 1.1); }
});
test('double the speed: twice the reaction distance, four times the braking distance', () => { const a = M.stop({ speed: 40 }), b = M.stop({ speed: 80 }); near(b.dr / a.dr, 2, 1e-9); near(b.db / a.db, 4, 1e-9); });
test('the driver changes only reaction distance; the road and trailer change only braking distance', () => {
  const a = M.stop({ speed: 60 }), p = M.stop({ speed: 60, driver: 'phone' }), w = M.stop({ speed: 60, road: 'wet' }), t = M.stop({ speed: 60, trailer: true });
  near(p.db, a.db, 1e-9); near(p.dr, 2 * a.dr, 1e-9); near(w.dr, a.dr, 1e-9); assert(w.db > a.db); near(t.dr, a.dr, 1e-9); near(t.db, 1.5 * a.db, 1e-9); near(t.force, a.force, 1e-9);
});
test('force = mass × acceleration in every run', () => { for (const road in M.ROADS) for (const trailer of [false, true]) { const r = M.stop({ speed: 70, road, trailer }); near(r.force, r.mass * r.a, 1e-6); } });
test('the moving picture agrees with the formulas', () => {
  const r = M.stop({ speed: 90, road: 'wet', driver: 'tired' }); let x = 0; const dt = 0.0005; for (let t = 0; t < r.time; t += dt) x += M.at(r, t + dt / 2).v * dt; near(x, r.total, 0.05);
  near(M.at(r, r.time + 5).x, r.total, 1e-9); assert.strictEqual(M.at(r, r.time + 5).v, 0);
});
test('65 km/h is still doing about 30 km/h where 60 km/h stops', () => { const a = M.stop({ speed: 60 }), b = M.stop({ speed: 65 }); near(M.kmh(M.speedAt(b, a.total)), 31, 1.5); assert.strictEqual(M.speedAt(a, a.total), 0); });
test('the challenges have these answers', () => assert.deepStrictEqual(M.MISSIONS.map(m => M.fastest(m, M.GAP)), [60, 50, 40, 40, 25]));
test('every question is right and tidy, 300 times each', () => { const r = rng(4); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) {
  const q = make(r); assert(q.answer > 0 && q.work.includes('<b>') && !/NaN|undefined/.test(q.story + q.tip + q.work));
  if (q.kind === 'react') near(q.answer, q.v * q.react, 1e-9); if (q.kind === 'total') near(q.answer, q.dr + q.db, 1e-9);
  if (q.kind === 'graph') near(q.answer * q.tb, q.v, 1e-9); if (q.kind === 'force') near(q.force, (q.mass + (q.trailer || 0)) * q.a, 1e-6);
} }); });
test('half the speed is left with a quarter of the braking distance to go, and shown totals add up', () => { const r = M.stop({ speed: 65 }); near(M.speedAt(r, r.dr + 0.75 * r.db), r.u / 2, 1e-9); for (let s = 20; s <= 110; s += 5) { const q = M.stop({ speed: s }); assert.strictEqual(q.shown, Math.round(q.dr) + Math.round(q.db)); near(q.shown, q.total, 1); } });
console.log(`${n} passed`);
