const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= (tol || 1e-9), `${a} is not ${b}`);

test('the worked examples come out right', () => {
  const s = M.solve(M.CIRCUITS.series()); near(s.I.R1, 1); near(s.V.b, 12);
  const p = M.solve(M.CIRCUITS.parallel()); near(p.I.R1, 3); near(p.I.R2, 2); near(p.I.R3, 1); near(p.I.E, 6); near(p.I.w2, 3);
  const c = M.solve(M.CIRCUITS.combo()); near(c.I.R1, 3); near(c.I.R2, 2); near(c.I.R3, 1);
  const l = M.solve(M.CIRCUITS.ladder()); near(l.I.R1, 2); near(l.I.R2, 1); near(l.I.R4, 1); near(l.I.R4 * 4, 4);
  const t = M.solve(M.CIRCUITS.twocell()); near(t.I.E, 2.4); near(t.I.E2, -0.6); near(t.I.R2, 1.8);
});

test('every junction and every loop balances, whatever the values', () => {
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const make of Object.values(M.CIRCUITS)) {
    for (let run = 0; run < 30; run++) {
      const c = make();
      c.els.forEach(e => { if (e.kind === 'res') e.value = 1 + Math.floor(rand() * 24); if (e.kind === 'cell') e.value = 6 + Math.floor(rand() * 18); });
      const s = M.solve(c);
      for (const n of Object.keys(c.nodes)) { const at = M.atNode(c, s, n); near(at.into, at.out, 1e-6); }
      for (const loop of c.loops) {
        const steps = M.walk(c, s, loop.path);
        assert.ok(steps.every(x => x.el), loop.name);
        near(steps.reduce((a, b) => a + b.delta, 0), 0, 1e-6);
      }
    }
  }
});

test('the real bench differs from the labels, and the rules still hold', () => {
  const kit = M.bench(), a = kit.actual;
  for (const k of ['R1', 'R2', 'R3']) assert.ok(Math.abs(a[k] / kit.nominal[k] - 1) >= 0.015 && Math.abs(a[k] / kit.nominal[k] - 1) <= 0.056, k);
  const m = M.combo(a.V, a.R1, a.R2, a.R3, a.inner);
  near(m.I2 + m.I3, m.I, 1e-12); near(m.V1 + m.V23, m.supply, 1e-12);
  const better = M.combo(m.supply, a.R1, a.R2, a.R3, 0); near(better.I, m.I, 1e-12);
});
