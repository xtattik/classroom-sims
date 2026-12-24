const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
const r = M.rng(42);

test('mean, median, mode, range and standard deviation', () => {
  const a = [250, 310, 280, 250, 900, 270, 260];
  assert.strictEqual(M.mean(a), 360); assert.strictEqual(M.median(a), 270); assert.deepStrictEqual(M.modes(a), [250]); assert.strictEqual(M.range(a), 650);
  assert.strictEqual(M.median([2, 5, 3, 4, 3, 7]), 3.5);
  near(M.sd([-53, -55, -52, -56, -54]), 1.5811, 1e-3); near(M.se([-53, -55, -52, -56, -54]), 0.7071, 1e-3);
});
test('rounding goes half up, without floating point slips', () => { assert.strictEqual(M.round(1.005, 2), 1.01); assert.strictEqual(M.round(12.36, 1), 12.4); assert.strictEqual(M.round(2.5, 0), 3); assert.strictEqual(M.round(0.00000001, 2), 0); });
test('the crowd: 60% overall, 85% at the stall', () => {
  const c = M.crowd(); assert.strictEqual(c.likes.length, 2000); assert.strictEqual(c.likes.filter(Boolean).length, 1200);
  assert.strictEqual(c.stall.length, 600); assert.strictEqual(c.stall.filter(i => c.likes[i]).length, 510);
});
test('bigger random samples settle near 60%; a big sample at the stall does not', () => {
  const c = M.crowd(), many = (k, w) => Array.from({ length: 400 }, () => M.survey(c, k, w, r).pc), s = [5, 50, 500].map(k => many(k));
  s.forEach(x => near(M.mean(x), 60, 3)); assert(M.sd(s[0]) > 2.5 * M.sd(s[1]) && M.sd(s[1]) > 2.5 * M.sd(s[2]));
  assert(s[2].every(v => v < 70)); near(M.mean(many(500, 'stall')), 85, 0.5); assert.strictEqual(new Set(M.survey(c, 500, 'all', r).ids).size, 500);
});
test('the barrel: the top misleads, handfuls from everywhere come close', () => {
  const b = M.barrel(), pc = ids => M.count(b, ids).map(v => 100 * v / ids.length), all = pc(b.map((_, i) => i)), none = new Set();
  assert(b.length > 500); assert.strictEqual(all.indexOf(Math.max(...all)), 0, 'brown is the most common');
  const top = pc(M.handful(b, 0.5, 0.04, 20, none)); assert(top[1] > top[0], 'a handful from the top looks mostly blue');
  const mix = []; [[0.5, 0.04], [0.2, 0.3], [0.5, 0.5], [0.8, 0.7], [0.5, 0.96]].forEach(([x, y]) => mix.push(...M.handful(b, x, y, 20, new Set(mix)))); assert.strictEqual(new Set(mix).size, 100);
  pc(mix).forEach((v, i) => near(v, all[i], 9)); assert.strictEqual(b[M.handful(b, 0.5, 0, 1, none)[0]].c, 1, 'the first lolly is blue');
});
test('25 packs give a much better guess than 1, and about 95% land inside the luck range', () => {
  const e1 = [], e25 = []; let hit = 0; const T = 1500;
  for (let i = 0; i < T; i++) { const g = M.packGame(r), c = i % 6, real = M.packCount([g.big], c), one = M.packCount([g.packs[0]], c) / g.packs[0].length * 400, q = M.packGuess(M.packCount(g.packs, c), M.sum(g.packs.map(x => x.length)), 400); e1.push(Math.abs(one - real)); e25.push(Math.abs(q.guess - real)); if (Math.abs(q.guess - real) <= q.luck) hit++; }
  assert(M.mean(e1) > 2.5 * M.mean(e25)); near(hit / T, 0.95, 0.025);
});
test('the family pack lands inside mean ± 2 standard errors about 85% of the time, not 95%, because it has its own luck', () => {
  let hit = 0, one = 0; const T = 4000; for (let i = 0; i < T; i++) { const g = M.packGame(r), c = i % 6, q = M.packRange(g.packs, c, 400), v = M.packCount([g.big], c); if (v >= q.lo && v <= q.hi) hit++; if (Math.abs(v - q.guess) <= (q.hi - q.guess) / 2) one++; }
  console.log('   inside ±2 SE:', hit / T, ' inside ±1 SE:', one / T); near(hit / T, 0.85, 0.025);
});
test('guessing and tidy groups', () => { near(M.guessing(8, 7), 9 / 256, 1e-12); near(M.guessing(5, 5), 1 / 32, 1e-12); [4, 10, 40].forEach(n => { const a = M.tidy(n, 50, 6); assert.strictEqual(a.length, n); near(M.mean(a), 50, 1e-9); near(M.sd(a), 6, 1e-9); }); });
test('means of samples spread out by SD ÷ √n, and ±2 SE catches the true mean about 94% of the time for n = 25', () => {
  [4, 16, 64].forEach(n => near(M.sd(Array.from({ length: 3000 }, () => M.mean(Array.from({ length: n }, () => 270 + 40 * M.normal(r))))), 40 / Math.sqrt(n), 40 / Math.sqrt(n) * 0.06));
  let hit = 0; for (let i = 0; i < 4000; i++) { const a = Array.from({ length: 25 }, () => 270 + 40 * M.normal(r)); if (Math.abs(M.mean(a) - 270) <= 2 * M.se(a)) hit++; } near(hit / 4000, 0.943, 0.015);
});
test('t-test matches published values', () => {
  // t = 2.306 is the 5% point for 8 degrees of freedom, 2.101 for 18.
  const a = [1, 2, 3, 4, 5], shift = 2.306 * Math.sqrt(2 * 2.5 / 5); near(M.tTest(a, a.map(v => v + shift)).p, 0.05, 1e-4); near(M.tTest(a, a.map(v => v + shift)).df, 8, 1e-9);
  const b = M.tTest([-53, -55, -52, -56, -54], [-49, -51, -47, -50, -48]); assert(b.p < 0.01);
});
test('the shuffle test agrees with the t-test', () => { for (let i = 0; i < 12; i++) { const s = M.study(M.pickOne(M.STUDIES, r), 10, r), p = M.shuffleTest(s.a, s.b, 3000, r).p; near(p, s.p, 0.05); assert.strictEqual(p < 0.05, s.sig); } });
test('every study is well clear of p = 0.05, both ways', () => M.STUDIES.forEach(t => ['yes', 'no'].forEach(w => { for (let i = 0; i < 60; i++) { const s = M.study(t, 10, r, w); assert(w === 'yes' ? s.p < 0.015 : s.p > 0.15); assert.strictEqual(M.shuffleTest(s.a, s.b, 1000, r).p < 0.05, w === 'yes'); } })));
test('investigations have one obvious odd result and a clear verdict', () => M.TESTS.forEach(t => [4, 6, 10].forEach(k => { for (let i = 0; i < 60; i++) {
  const d = M.investigation(t, k, r), g = d[d.odd.g], v = g[d.odd.i]; assert(v > 0); assert.strictEqual(Math.min(...g), v); assert.strictEqual(d.a.length, k);
  assert.strictEqual(d.used.a.length + d.used.b.length, 2 * k - (d.odd.real ? 1 : 0)); assert.strictEqual(M.overlap(d.used.a, d.used.b), d.verdict); assert(d.verdict !== 'between');
  if (d.verdict === 'clear') assert(M.mean(d.used.b) > M.mean(d.used.a), t.id);
} })));
test('both verdicts turn up', () => { const v = Array.from({ length: 80 }, () => M.investigation(M.TESTS[0], 6, r).verdict); assert(v.filter(x => x === 'clear').length > 8 && v.filter(x => x === 'unclear').length > 8); });
test('neat sets have whole-number means and standard deviations', () => { for (let i = 0; i < 100; i++) { const a = M.neatSet(r), s = M.sd(a), m = M.mean(a); near(m, Math.round(m), 1e-9); near(s, Math.round(s), 1e-9); assert(s >= 2); } });
// The published values below are from standard statistical tables (5% level).
test('critical values match published tables', () => {
  [[4, 2.776], [7, 2.365], [9, 2.262], [14, 2.145], [18, 2.101], [30, 2.042]].forEach(([d, v]) => near(M.tCrit(d), v, 6e-4)); [[1, 3.841], [2, 5.991], [3, 7.815], [5, 11.070], [10, 18.307]].forEach(([d, v]) => near(M.chiCrit(d), v, 6e-4)); [[5, 0.878], [8, 0.707], [10, 0.632], [20, 0.444]].forEach(([k, v]) => near(M.rCrit(k), v, 6e-4)); near(M.chiCrit(1, 0.01), 6.635, 6e-4);
});
test('Mendel, correlation and paired tests against known answers', () => {
  near(M.chi2([315, 108, 101, 32], [312.75, 104.25, 104.25, 34.75]), 0.470, 1e-3); near(M.chiP(0.470, 3), 0.925, 1e-3);
  near(M.pearson([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]), 0.7746, 1e-4); near(M.pearson([1, 2, 3], [3, 2, 1]), -1, 1e-12); const f = M.fitLine([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]); near(f.b, 0.6, 1e-9); near(f.a, 2.2, 1e-9);
  // Student's own sleep data (1908): t = 4.06 on 9 degrees of freedom, p = 0.0028.
  const q = M.pairedT([0.7, -1.6, -0.2, -1.2, -0.1, 3.4, 3.7, 0.8, 0, 2], [1.9, 0.8, 1.1, 0.1, -0.1, 4.4, 5.5, 1.6, 4.6, 3.4]); near(q.t, 4.062, 1e-3); near(q.p, 0.00283, 1e-5);
  const w = M.tTest([0.7, -1.6, -0.2, -1.2, -0.1, 3.4, 3.7, 0.8, 0, 2], [1.9, 0.8, 1.1, 0.1, -0.1, 4.4, 5.5, 1.6, 4.6, 3.4]); near(w.p, 0.07939, 1e-4);
});
test('curves and clouds', () => { [-0.9, 0, 0.35, 0.8].forEach(k => { const c = M.cloud(k, 30, r); near(M.pearson(c.x, c.y), k, 1e-9); }); const x = [0, 1, 2, 3, 4, 5, 6]; near(M.curveFit(x, x.map(v => (v - 3) ** 2)), 1, 1e-9); near(M.pearson(x, x.map(v => (v - 3) ** 2)), 0, 1e-9); });
test('fair dice go past the critical value about 5% of the time', () => { let k = 0; for (let i = 0; i < 4000; i++) if (M.chi2(M.tally([1, 1, 1, 1, 1, 1], 120, r), Array(6).fill(20)) > M.chiCrit(5)) k++; near(k / 4000, 0.05, 0.013); });
test('toolkit studies are clear of the cut-off, and the table method agrees with p', () => {
  M.GROUPS.forEach(t => ['yes', 'no'].forEach(w => { for (let i = 0; i < 40; i++) { const s = M.twoGroups(t, 8, r, w); assert.strictEqual(Math.abs(M.tTest(s.a, s.b).t) > M.tCrit(14), s.sig); assert.strictEqual(s.p < 0.05, w === 'yes'); } }));
  M.PAIRS.forEach(t => ['yes', 'no'].forEach(w => { for (let i = 0; i < 40; i++) { const s = M.pairs(t, 8, r, w); assert.strictEqual(Math.abs(M.pairedT(s.a, s.b).t) > M.tCrit(7), s.sig); } }));
  M.LINKS.forEach(t => { for (let i = 0; i < 40; i++) { const s = M.linked(t, 10, r); assert.strictEqual(Math.abs(s.r) > M.rCrit(10), s.sig); } });
  M.COUNTS.forEach(t => ['yes', 'no'].forEach(w => { for (let i = 0; i < 40; i++) { const s = M.counts(t, r, w); assert.strictEqual(M.sum(s.o), t.n); near(M.sum(s.e), t.n, 1e-9); assert(s.e.every(v => v >= 5 && Number.isInteger(v))); assert.strictEqual(s.x > M.chiCrit(s.df), s.sig); } }));
  M.TABLES.forEach(t => ['yes', 'no'].forEach(w => { for (let i = 0; i < 40; i++) { const s = M.table2(t, r, w); assert(s.e.every(Number.isInteger)); assert.strictEqual(s.x > M.chiCrit(1), s.sig); } }));
  for (let i = 0; i < 50; i++) { const q = M.neatPairs(r, 0.6, 0.9); near(M.pearson(q.x, q.y), q.r, 1e-9); }
});
console.log(n + ' tests passed');
