const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
let seed = 5; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const many = (k, f) => Array.from({ length: k }, f);
test('small populations lose an allele, big ones keep both', () => {
  const f = n => many(200, () => M.lost(M.run(0.5, 40, { n }, R))).filter(Boolean).length / 200;
  const a = f(5), b = f(50), c = f(500); assert.ok(a > 0.9, a); assert.ok(b < 0.12, b); assert.equal(c, 0);
});
test('drift has no direction', () => { const l = many(600, () => M.run(0.5, 20, { n: 20 }, R)[20]); assert.ok(Math.abs(M.mean(l) - 0.5) < 0.05); });
test('selection, gene flow and mutation push the right way', () => { assert.ok(M.run(0.1, 40, { n: Infinity, s: 0.2 })[40] > 0.95); assert.ok(M.run(0.1, 40, { n: Infinity, m: 0.05, pm: 0.8 })[40] > 0.6); const u = M.run(0, 40, { n: Infinity, mu: 0.0005 })[40]; assert.ok(u > 0 && u < 0.03); });
test('a bottleneck loses kinds of allele and breeding cannot bring them back', () => {
  assert.equal(M.FRESH().length, M.COPIES); const k = many(300, () => { const s = M.pick(M.FRESH(), 8, R), g = M.breed(s, 80, R); assert.ok(M.kinds(g) <= M.kinds(s)); return M.kinds(s); }); assert.ok(M.mean(k) < 4.8 && M.mean(k) > 3.2, M.mean(k));
});
test('counting alleles', () => { assert.equal(M.freq(20, 40, 40), 0.4); });
