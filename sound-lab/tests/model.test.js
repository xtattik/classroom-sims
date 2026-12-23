const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
const range = l => { const o = []; for (let v = l.min; v <= l.max; v += l.step) o.push(v); return o; };
const every = fn => range(M.F).forEach(f => range(M.A).forEach(a => fn({ f, a })));

test('playing volume is never above full, and grows with amplitude', () => every(s => { const l = M.loudness(s.f, s.a); assert(l > 0 && l <= 1); if (s.a > 0.5) assert(l > M.loudness(s.f, s.a - 0.5)); }));
test('each scope goal can be reached and is not already met', () => M.GOALS.forEach(g => { let hits = 0; every(s => { if (g.ok(s)) hits++; }); assert(hits > 0); assert(!g.ok(M.FIRST)); }));
test('match challenges are on the sliders, and wrong answers point the right way', () => M.MATCH.forEach(c => {
  assert(range(M.F).includes(c.f) && range(M.A).includes(c.a)); assert.strictEqual(M.check(c, c), 'ok');
  every(s => { const r = M.check(c, s), t = c.tol || 0; assert.strictEqual(r === 'ok', Math.abs(s.f - c.f) <= t && s.a === c.a); if (r === 'high') assert(s.f > c.f); if (r === 'low') assert(s.f < c.f); if (r === 'loud') assert(s.a > c.a); });
}));
test('heard pitch matches the Doppler equation straight ahead and behind', () => M.SPEEDS.forEach(k => { const v = k / 3.6; near(M.run('front', k).end, M.HORN * 340 / (340 - v), 1e-6); near(M.run('behind', k).end, M.HORN * 340 / (340 + v), 1e-6); }));
test('a parked car, or sitting in the car, gives no change', () => { ['front', 'behind', 'side', 'car'].forEach(p => near(M.run(p, 0).end, M.HORN, 1e-9)); M.SPEEDS.forEach(k => near(M.run('car', k).end, M.HORN, 1e-9)); });
test('beside the road the pitch never rises: it starts high and ends low', () => [40, 80, 110].forEach(k => { const r = M.run('side', k); let last = Infinity; for (let t = 0; t <= r.secs; t += 0.02) { const f = r.heard(t).f; assert(f <= last + 1e-6); last = f; } assert(r.start > M.HORN && r.end < M.HORN); }));
test('faster cars make a bigger drop', () => { const d = k => { const r = M.run('side', k); return r.start - r.end; }; assert(d(40) < d(80) && d(80) < d(110)); });
test('drawn waves arrive at the listener when the sound says they do', () => { const r = M.run('front', 110); for (let te = 0; te < 1; te += M.GAP) { const t = te + (r.L - r.x(te)) / M.C; near(r.heard(t).from, te, 1e-6); } });
test('the car never outruns its own sound in the picture, and stops before the listener', () => { const r = M.run('front', 110); assert((r.x(1) - r.x(0)) < M.C * 0.6); assert(r.x(r.secs) < r.L - 100); });
test('every aim can be met', () => M.AIMS.forEach(g => assert(Object.keys(M.PLACES).some(p => M.SPEEDS.some(k => g.ok(M.run(p, k)))))));
test('question answers are right, 300 times each', () => { const r = rng(3); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) {
  const q = make(r); assert(q.answer > 0 && q.tip && q.work.includes('<b>'));
  if (q.kind === 'screen') { near(q.answer, q.n / q.t, 1e-6); near(q.f * q.ms / 1000, q.n, 1e-9); }
  if (q.kind === 'length') near(q.f * q.answer, 340, 1e-6);
  if (q.kind === 'one') near(q.answer * q.ms, 1000, 1e-6);
} }); });
console.log(`${n} passed`);
