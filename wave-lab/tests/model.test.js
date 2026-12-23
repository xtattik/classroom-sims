const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
const crests = (s, v) => { const out = []; for (let x = 0.02; x < M.LENGTH; x += 0.01) if (s.at(x, v) > s.at(x - 0.01, v) && s.at(x, v) >= s.at(x + 0.01, v) && s.at(x, v) > 0.05) out.push(x); return out; };

test('crests on the rope are one wavelength apart for every setting', () => Object.values(M.SPEEDS).forEach(v => { for (let f = 0.75; f <= 2; f += 0.25) {
  const s = M.shaker(); s.f = f; s.step(12); const c = crests(s, v); assert(c.length >= 1); for (let i = 1; i < c.length; i++) near(c[i] - c[i - 1], v / f, 0.03);
} }));
test('the slinky coils never pass through each other', () => { const steepest = M.SIZES.big * M.SLINKY * 2 * Math.PI * 2 / M.SPEEDS.loose; assert(steepest < 1, String(steepest)); });
test('the amplitude is the size that was chosen', () => { const s = M.shaker(); s.a = 0.6; s.step(10); let top = 0; for (let x = 0; x < 10; x += 0.01) top = Math.max(top, s.at(x, 3)); near(top, 0.6, 0.005); });
test('a flick travels at the wave speed and leaves the rope flat', () => { const s = M.shaker(); s.on = false; s.step(3); s.flick(); s.step(2.25); near(s.at(6, 3), 0.4, 0.01); s.step(5); for (let x = 0; x < 10; x += 0.5) near(s.at(x, 3), 0, 1e-3); });
test('a change of frequency moves in from the hand', () => { const s = M.shaker(); s.step(8); const before = s.at(3, 3); s.f = 2; s.step(1); near(s.at(6, 3), before, 1e-3); });
test('measured wavelengths are judged fairly', () => { assert.strictEqual(M.judge(3.1, 3), 'ok'); assert.strictEqual(M.judge(1.5, 3), 'half'); assert.strictEqual(M.judge(6, 3), 'many'); assert.strictEqual(M.judge(2.4, 3), 'short'); assert.strictEqual(M.judge(4, 3), 'long'); });
test('every challenge accepts its own answer and explains any other', () => M.CHALLENGES.forEach(c => { assert.strictEqual(M.check(c, c), 'ok');
  for (const rope of c.lock === 'rope' ? [c.rope] : Object.keys(M.SPEEDS)) for (const f of c.lock === 'f' ? [c.f] : [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]) for (const size of Object.keys(M.SIZES)) {
    const r = M.check(c, { rope, f, size }), same = rope === c.rope && f === c.f && size === c.size; assert.strictEqual(r === 'ok', same);
    if (r === 'closer') assert(M.wavelength(M.SPEEDS[rope], f) < M.wavelength(M.SPEEDS[c.rope], c.f));
  } }));
test('every question answer fits v = f × λ, 300 times each', () => { const r = rng(4); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) {
  const q = make(r); assert(q.answer > 0 && q.tip && q.work.includes('<b>'));
  if (q.kind === 'tri') { near(q.v / (q.f * q.L), 1, 1e-6); near(q.answer, { v: q.v, f: q.f, L: q.unit === 'cm' ? q.L * 100 : q.L }[q.find], 1e-6); }
  if (q.kind === 'space') { assert.strictEqual(q.answer, q[q.show]); assert(q.L * 1.25 <= 40); }
} }); });
console.log(`${n} passed`);
