const t = require('node:test'), A = require('node:assert'), M = require('../ester.js');
const near = (a, b, d) => A.ok(Math.abs(a - b) <= d, `${a} vs ${b}`);
t('equilibrium yields match the site (K = 4)', () => { near(M.equil(1, 1), 2 / 3, 1e-9); near(M.equil(1, 3), 0.90, 0.005); const x = M.XEQ; near(x * x / ((M.START.acid - x) * (M.START.alcohol - x)), 4, 1e-6); });
t('molar masses balance', () => near(M.MM.acid + M.MM.alcohol, M.MM.ester + M.MM.water, 0.001));
t('reflux gets to equilibrium, an open flask loses it, cold or no catalyst hardly starts', () => { near(M.react(30, 'reflux').ester / M.XEQ, 0.98, 0.01); A.ok(M.react(30, 'open').ester < 0.3 * M.XEQ); A.ok(M.react(30, 'cold').ester < 0.03 * M.XEQ); A.ok(M.react(30, 'reflux', false).ester < 0.03 * M.XEQ); });
const run = l => l.reduce((f, s) => M.STEP[s](f).f, M.react(30, 'reflux'));
t('the site order gives a pure ester; other orders are worse', () => {
  const good = run(['water', 'bicarb', 'dry', 'distil']); A.ok(M.purity(good) > 0.97, 'purity ' + M.purity(good)); A.ok(M.pctYield(good) > 55 && M.pctYield(good) < 75);
  A.ok(M.purity(run(['distil'])) < 0.9); A.ok(M.has(run(['dry', 'water'])).water); A.ok(!M.has(run(['water', 'bicarb', 'dry'])).water); A.ok(M.STEP.bicarb(M.react(30, 'reflux')).gas > 3 * M.STEP.bicarb(run(['water'])).gas);
});
t('worked examples on the site', () => { near(12 / 60.05 * 88.11, 17.6, 0.05); const q = { ma: 4, mb: 5, acid: ['', 60.05], alc: ['', 60.1], na: 4 / 60.05, nb: 5 / 60.1, both: true, aLim: true, n: 4 / 60.05, MMe: 102.13, th: 6.8, got: 4.1, pc: 60.3 }; A.equal(M.hint('th', 6.80, q), ''); A.equal(M.hint('pc', 60.3, q), ''); A.match(M.hint('th', 8.5, q), /left over/); });
t('random sums accept answers rounded to 3 figures', () => { [false, true].forEach(b => { let l = ''; for (let i = 0; i < 500; i++) { const q = M.sum(Math.random, b, l); A.notEqual(q.name, l); l = q.name; A.equal(M.hint('na', +M.sig(q.na, 3), q), ''); A.equal(M.hint('nb', +M.sig(q.nb, 3), q), ''); A.equal(M.hint('th', +M.sig(q.th, 3), q), ''); A.equal(M.hint('pc', +M.sig(q.pc, 3), q), ''); A.ok(q.pc < 80); } }); });
