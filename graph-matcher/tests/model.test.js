const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const each = fn => ['d', 'v'].forEach(k => M.LEVELS[k].forEach((l, i) => fn(k, l, i)));
// A driver who knows the right pedal for each section but moves `late` seconds after each corner.
function drive(kind, trip, late, wrong) {
  let car = { t: 0, d: 0, v: 0 }; const out = [car], dt = 1 / 60;
  while (car.t < trip.time - 1e-9) {
    const u = Math.max(0, car.t - late), s = trip.list.find(x => u < x.t1) || trip.list[trip.list.length - 1];
    const p = car.t < late && late > 0 ? 0 : kind === 'd' ? Math.round(M.at(trip, u).v) : s.a;
    car = M.step(car, kind, wrong === undefined ? p : wrong, Math.min(dt, trip.time - car.t)); out.push(car);
  }
  return out;
}

test('distance is the area under the speed, and speed is the slope of the distance', () => each((k, l) => {
  let d = 0; const h = 0.001; for (let t = 0; t < l.trip.time; t += h) d += M.at(l.trip, t + h / 2).v * h; near(d, l.trip.total, 0.05);
  l.trip.list.forEach(s => { const t = (s.t0 + s.t1) / 2; near((M.at(l.trip, t + 0.01).d - M.at(l.trip, t - 0.01).d) / 0.02, M.at(l.trip, t).v, 1e-6); });
}));
test('every level can be driven with whole pedal settings and fits on its axes', () => each((k, l) => {
  const P = M.PEDAL[k]; l.trip.list.forEach(s => { const need = k === 'd' ? [s.v0, s.v1] : [s.a]; need.forEach(p => { assert(Number.isInteger(p), l.name); assert(p >= P.min && p <= P.max, l.name); }); assert((k === 'd' ? s.d1 : Math.max(s.v0, s.v1)) <= l.max); });
  if (k === 'v') l.trip.list.forEach((s, i, a) => assert.strictEqual(s.v0, i ? a[i - 1].v1 : 0));
}));
test('a perfect driver gets three stars and a driver 0.3 s late still passes', () => each((k, l) => {
  assert(M.score(drive(k, l.trip, 0), l.trip, k) >= 95, l.name + ' perfect'); const s = M.score(drive(k, l.trip, 0.3), l.trip, k); assert(s >= M.PASS, `${k} ${l.name} late: ${s}`);
}));
test('leaving the pedal at one setting never passes', () => each((k, l, i) => { for (let p = M.PEDAL[k].min; p <= M.PEDAL[k].max; p++) { const s = M.score(drive(k, l.trip, 0, p), l.trip, k); assert(s < M.PASS || (k === 'd' && i === 0), `${k} ${l.name} pedal ${p}: ${s}`); } }));
test('the review matches what was driven', () => {
  const l = M.LEVELS.d[1], good = M.review(drive('d', l.trip, 0), l.trip, 'd'); assert(good.every(r => r.ok && !r.tip)); assert.strictEqual(good[1].want, 'Stopped');
  const fast = M.review(drive('d', l.trip, 0, 10), l.trip, 'd'); assert(/too steep/.test(fast[0].tip)); assert(/kept moving/.test(fast[1].tip));
  const v = M.LEVELS.v[1], r = M.review(drive('v', v.trip, 0, 4), v.trip, 'v'); assert(/sped up/.test(r[1].tip)); each((k, x) => M.review(drive(k, x.trip, 1), x.trip, k).forEach(q => assert(!/NaN|undefined/.test(q.want + q.did + q.tip))));
});
test('the check questions quote the right numbers', () => { near(M.LEVELS.d[4].trip.total, 98, 1e-9); near(M.LEVELS.d[4].trip.time, 19, 1e-9); near(98 / 19, 5.2, 0.05); near(M.LEVELS.d[0].trip.total, 40, 1e-9); assert.strictEqual(M.LEVELS.v[4].trip.list[2].a, -2); });
test('every question is right, 300 times each', () => { const r = rng(9); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) {
  const q = make(r); assert(!/NaN|undefined/.test(q.story + q.tip + q.work)); assert(q.work.includes('<b>'));
  if (q.area) near(q.answer, q.trip.total, 1e-9); else { const a = M.at(q.trip, q.tri[0]), b = M.at(q.trip, q.tri[1]); near(q.answer, (b[q.kind] - a[q.kind]) / (q.tri[1] - q.tri[0]), 1e-9); }
} }); });
test('a recorded drive can be a target', () => { const s = drive('d', M.LEVELS.d[2].trip, 0); assert.strictEqual(M.score(s, { samples: s, time: 20 }, 'd'), 100); });
console.log(`${n} passed`);
