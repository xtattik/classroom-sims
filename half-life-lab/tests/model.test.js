const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);

test('half is left after each half-life', () => { near(M.left(80, 24, 8), 10, 1e-9); near(M.left(100, 11400, 5700), 25, 1e-9); });
test('random lifetimes give the right crowd', () => { const s = M.sample(40000, rng(1)); near(M.remaining(s, 1) / 40000, 0.5, 0.01); near(M.remaining(s, 2) / 40000, 0.25, 0.01); near(M.remaining(s, 4) / 40000, 0.0625, 0.005); });
test('a shaken coin never comes back', () => { const r = rng(2); let a = Array(100).fill(true); for (let i = 0; i < 12; i++) { const b = M.shake(a, r); b.forEach((v, k) => assert(!v || a[k])); a = b; } });
test('many trays follow the smooth curve', () => M.classAverage(3000, 6, rng(3)).forEach((v, i) => near(v, 100 / 2 ** i, 0.6)));
test('every question answer agrees with the decay law, 300 times each', () => { const r = rng(4); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) {
  const q = make(r); assert(q.answer > 0 && q.tip && q.work.includes('<b>'));
  if (q.kind === 'chain') { const k = q.steps.length - 1; near(M.left(q.steps[0], k * q.half, q.half), q.steps[k], 1e-9); assert.strictEqual(q.answer, { amount: q.steps[k], time: k * q.half, half: q.half }[q.hide]); }
  else assert.strictEqual(q.answer, q.half);
} }); });
console.log(`${n} passed`);
