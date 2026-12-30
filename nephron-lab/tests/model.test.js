const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
test('amounts left never rise along the tube, and there is one for every part', () => { for (const l of Object.values(M.LEFT)) { assert.equal(l.length, M.PARTS.length); l.forEach((v, i) => i && assert.ok(v <= l[i - 1])); } assert.ok(Math.abs(M.FILTERED * M.LEFT.water[6] / 100 - 1.8) < 1e-9); });
test('urine stays inside what a kidney can do', () => { assert.ok(Math.abs(M.urine(100) - 0.5) < 1e-9); assert.equal(M.urine(0), 12); assert.ok(M.urine(70) > 1 && M.urine(70) < 1.6); });
test('each day can be balanced, and needs ADH in the right order', () => {
  const best = d => { const l = []; for (let a = 0; a <= 100; a += 2) if (M.state(M.net(d, a)) === 'ok') l.push(a); assert.ok(l.length >= 2, d + l); return l; };
  const n = best('normal'), h = best('hot'), k = best('drink'); assert.ok(Math.min(...h) > Math.max(...n)); assert.ok(Math.max(...k) < Math.min(...n));
});
test('only no urea, same glucose and same salt is safe', () => {
  const ok = []; for (const u in M.FLUID) for (const g in M.FLUID) for (const s in M.FLUID) if (M.fine('urea', M.dial('urea', u, 4)) && M.fine('glucose', M.dial('glucose', g, 4)) && M.fine('salt', M.dial('salt', s, 4))) ok.push([u, g, s].join());
  assert.deepEqual(ok, ['none,same,same']);
});
