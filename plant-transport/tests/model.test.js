// node plant-transport/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
const test = (name, fn) => { fn(); console.log('ok', name); };
const combos = lists => Object.entries(lists).reduce((all, [k, vals]) => all.flatMap(o => vals.map(v => Object.assign({}, o, { [k]: v }))), [{}]);

test('water only goes up, sugar goes up and down', () => {
  assert(M.TRACERS.water.from.every(x => M.ROOTS.includes(x)) && !M.TRACERS.water.to.some(x => M.ROOTS.includes(x)));
  ['low', 'high'].forEach(k => { const t = M.TRACERS[k].to; assert(t.includes('tip') && t.includes('r1') && !t.some(x => M.LEAVES.includes(x))); });
});
test('exactly one tube works for each job, and every wrong tube names a fault', () => Object.keys(M.BEST).forEach(job => {
  const all = combos(M.PARTS), good = all.filter(p => M.tube(job, p).flow === 100);
  assert.deepStrictEqual(good, [M.BEST[job]]); all.filter(p => !good.includes(p)).forEach(p => assert(M.tube(job, p).fault));
}));
test('fixing the named fault always leads to the answer', () => Object.keys(M.BEST).forEach(job => {
  const fix = { blocked: 'ends', collapse: 'walls', crowded: 'inside', slow: 'ends', unloaded: 'inside', sealed: 'walls', leak: 'ends' };
  combos(M.PARTS).forEach(p => { let n = 0, q = p; while (M.tube(job, q).fault) { const k = fix[M.tube(job, q).fault]; q = Object.assign({}, q, { [k]: M.BEST[job][k] }); assert(++n < 5); } });
}));
test('ring-barking: roots go first, leaves stay up for weeks. Blocked xylem: leaves go in days', () => {
  assert(M.damage('ring', 7).droop === 0 && M.damage('ring', 7).root < 0.4 && M.damage('ring', 12).droop === 1);
  assert(M.damage('block', 2).droop === 1 && M.damage('block', 3).root === 1);
});
test('potometer: every step goes the way the page says, whatever else is set', () => {
  const order = { light: ['dark', 'dim', 'bright'], wind: ['none', 'gentle', 'strong'], temp: ['10', '20', '30', '40'], air: ['humid', 'normal', 'dry'], leaves: ['none', 'jelly', 'all'] };
  combos(order).forEach(s => Object.keys(order).forEach(k => { const i = order[k].indexOf(s[k]); if (i) assert(M.bubble(s) > M.bubble(Object.assign({}, s, { [k]: order[k][i - 1] }))); }));
  const max = Math.max(...combos(order).map(M.mm)); assert(max <= 100 && max > 80, 'max ' + max); console.log('   start', M.mm({}), 'dark', M.mm({ light: 'dark' }), 'none', M.mm({ leaves: 'none' }), 'max', max);
});
test('each change from the starting setup gives a difference you can see', () => Object.keys(M.VARS).forEach(k => Object.keys(M.VARS[k]).forEach(v => { if (v !== M.START[k]) assert(Math.abs(M.mm({ [k]: v }) - M.mm({})) >= 3, k + v); })));
test('doctor: every wrong cause can be ruled out, by a test done or one still to do', () => Object.keys(M.CAUSES).forEach(a => Object.keys(M.CAUSES).forEach(b => { if (a !== b) { assert(M.clash(a, b, Object.keys(M.TESTS))); assert(M.splitter(a, b, [])); } })));
test('doctor: each cause appears once', () => assert.deepStrictEqual(M.PATIENTS.map(p => p.cause).sort(), Object.keys(M.CAUSES).sort()));
