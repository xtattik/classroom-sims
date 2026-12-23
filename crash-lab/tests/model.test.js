const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const all = []; for (const speed of [20, 30, 50, 60]) for (const nose of ['solid', 'crumple']) for (const belt of [false, true]) for (const bag of [false, true]) for (const mass of [30, 60, 90]) all.push(M.crash({ speed, nose, belt, bag, mass }));

test('the four main tests give the forces quoted on the page', () => {
  const f = (belt, nose) => M.crash({ belt, nose }).shown;
  assert.deepStrictEqual([f(false, 'solid'), f(false, 'crumple'), f(true, 'solid'), f(true, 'crumple')], [115700, 115700, 19300, 7200]);
});
test('F = ma and a = speed lost ÷ time in every crash', () => all.forEach(r => { near(r.force, r.mass * r.a, 1e-6); near(r.a, r.u / r.ts, 1e-6); }));
test('the moving picture agrees with the formulas', () => all.forEach(r => {
  let x = 0, tx = 0; const dt = r.time / 20000; for (let t = 0; t < r.time; t += dt) { const s = M.at(r, t + dt / 2); x += s.pv * dt; tx += s.tv * dt; }
  near(x, r.xc + r.D, 0.002); near(tx, r.crush, 0.002); const e = M.at(r, r.time + 1); near(e.pv, 0, 1e-9); near(e.tv, 0, 1e-9); near(e.px, r.xc + r.D, 1e-9);
}));
test('the dummy never moves back into the seat or through the dashboard', () => all.forEach(r => { for (let i = 0; i <= 400; i++) { const d = M.at(r, r.time * i / 400).dx; assert(d >= -1e-9 && d <= M.GAP + M.DASH + 1e-9, `${d}`); if (r.belt) assert(d <= M.BELT_BAG + 1e-9); } }));
test('without a belt the trolley has stopped before the dummy reaches the dashboard', () => all.filter(r => !r.belt && !r.bag).forEach(r => { assert(r.tc >= r.tt - 1e-12); near(M.at(r, r.tc).dx, M.GAP, 1e-9); }));
test('an airbag helps most with a belt', () => { const f = (belt, bag) => M.crash({ belt, bag, nose: 'crumple' }).force; assert(f(true, true) < f(true, false)); assert(f(true, false) < f(false, true)); assert(f(false, true) < f(false, false)); });
test('double the speed gives 4 times the force in half the time; half the mass gives half the force', () => {
  const a = M.crash({ speed: 30, belt: true, nose: 'crumple' }), b = M.crash({ speed: 60, belt: true, nose: 'crumple' }), c = M.crash({ speed: 30, belt: true, nose: 'crumple', mass: 30 });
  near(b.force / a.force, 4, 1e-9); near(b.ts / a.ts, 0.5, 1e-9); near(c.force / a.force, 0.5, 1e-9); near(c.a, a.a, 1e-9);
});
test('every question is right and tidy, 300 times each', () => { const r = rng(5); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) { const q = make(r); assert(q.answer > 0 && Number.isFinite(q.answer)); assert(!/NaN|undefined/.test(q.story + q.ask + q.tip + q.work)); near(+q.answer.toFixed(3), q.answer, 1e-9); assert(q.work.replace(/\u00a0/g, '').includes(String(+q.answer.toFixed(3))), q.work); if (q.F) near(q.F, q.m * q.a, 1e-6); if (q.t && q.a) near(q.a, q.u / q.t, 1e-6); } }); });
console.log(`${n} passed`);
