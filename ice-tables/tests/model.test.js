const test = require('node:test'), assert = require('node:assert');
const M = require('../model.js'), E = require('../../shared/equilibrium.js');
let seed = 3; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };

test('every generated question is correct chemistry with tidy numbers', () => {
  const seen = {};
  for (const [make, type] of [[M.findK, 'K'], [M.findC, 'C']]) for (const level of [1, 2, 3]) for (let n = 0; n < 400; n++) {
    const q = make(level, rnd); seen[type + level + q.s.key + (q.back || q.x < 0 ? 'back' : '')] = 1;
    assert.ok(Math.abs(E.Q(q.s, q.eq) / q.K - 1) < 1e-4, 'K fits the bottom row');
    q.eq.forEach((v, i) => { assert.ok(v > 0); assert.ok(Math.abs(q.init[i] + q.chg[i] - v) < 1e-9); assert.ok(Math.abs(q.mol[i] / q.V - q.init[i]) < 1e-6); });
    const u = q.chg.map((c, i) => c / q.s.sp[i][1]); u.forEach(v => assert.ok(Math.abs(v - u[0]) < 1e-6, 'mole ratio'));
    E.settle(q.s, q.init, q.K).forEach((v, i) => assert.ok(Math.abs(v - q.eq[i]) < 2e-4, 'the sandbox settles at the same place'));
    const T = E.tempFor(q.s, q.K); assert.ok(T >= q.s.T[0] && T <= q.s.T[1]);
    assert.equal(q.V === 1, level === 1);
    if (type === 'C' && level === 3) assert.equal(q.Q > q.K, q.back);
  }
  assert.ok(seen.C3hiback && seen.C3hi && seen.C3coback && seen.K1so3 && seen.K2nh3 && Object.keys(seen).some(k => /^K3.*back/.test(k)), Object.keys(seen).join(' '));
});
test('expressions with x are read however students type them', () => {
  assert.deepEqual(M.parseX('0.25 − x'), [0.25, -1]); assert.deepEqual(M.parseX('+2x'), [0, 2]); assert.deepEqual(M.parseX('x'), [0, 1]);
  assert.deepEqual(M.parseX('-2X + 0.4'), [0.4, -2]); assert.deepEqual(M.parseX('.3+x'), [0.3, 1]);
  for (const t of ['', 'abc', '0.2 x x', '--x', '.']) assert.equal(M.parseX(t), null, t);
});
test('each usual mistake gets its own advice', () => {
  const s = E.SYS.so3, q = { s, V: 2, init: [0.4, 0.2, 0], chg: [-0.3, -0.15, 0.3], eq: [0.1, 0.05, 0.3], K: 180, known: 2, mol: [0.8, 0.4, 0], molKnown: 0.6 };
  assert.match(M.checkConc(q, [0.8, 0.4, 0], [0, 1, 2], q.init).msg, /moles/); assert.equal(M.checkConc(q, [0.4, 0.2, 0], [0, 1, 2], q.init).bad.length, 0);
  assert.match(M.checkChange(q, [0.3, 0.15, 0.3]).msg, /sign/); assert.match(M.checkChange(q, [-0.3, -0.3, 0.3]).msg, /same change/); assert.match(M.checkChange(q, [-0.3, -0.6, 0.3]).msg, /upside down/); assert.equal(M.checkChange(q, q.chg).bad.length, 0);
  assert.match(M.checkEq(q, [0.7, 0.35, 0.3]).msg, /signs/); assert.equal(M.checkEq(q, q.eq).bad.length, 0);
  assert.match(M.checkK(q, 1 / 180).msg, /upside down/); assert.match(M.checkK(q, 60).msg, /powers/); assert.equal(M.checkK(q, 180).bad.length, 0); assert.match(M.checkK(q, 90).msg, /moles/);
  assert.match(M.checkExpr(q, [2, 1, -2]).msg, /upside down/); assert.match(M.checkExpr(q, [-1, -1, 1]).msg, /powers/); assert.equal(M.checkExpr(q, [-2, -1, 2]).bad.length, 0);
});
test('K rounded to 2 significant figures is always accepted, and the usual wrong answers are not', () => {
  for (let n = 0; n < 1500; n++) { const q = M.findK(1 + n % 3, rnd); assert.equal(M.checkK(q, +q.K.toPrecision(2)).bad.length, 0, String(q.K)); }
  for (const v of [49, 0.0204]) assert.equal(M.checkK({ s: E.SYS.hi, V: 1, eq: [0.1, 0.1, 0.7], K: 49 }, v).bad.length, v === 49 ? 0 : 1);
});
