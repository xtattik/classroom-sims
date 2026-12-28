const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const one = [{ x: 500, y: 340, q: 2 }];

test('a point charge follows the inverse square law and points away from a positive charge', () => {
  const near10 = M.strength(one, 600, 340);
  near(near10, 1797.5, 1);
  near(M.strength(one, 700, 340), near10 / 4, 0.01);
  assert.ok(M.field(one, 600, 340)[0] > 0);
  assert.ok(M.field([{ x: 500, y: 340, q: -2 }], 600, 340)[0] < 0);
});

test('two equal like charges cancel halfway', () => {
  near(M.strength([{ x: 400, y: 300, q: 2 }, { x: 600, y: 300, q: 2 }], 500, 300), 0, 1e-6);
});

test('field lines of a dipole run from the positive charge to the negative one', () => {
  const ch = [{ x: 370, y: 340, q: 2 }, { x: 630, y: 340, q: -2 }];
  const lines = M.lines(ch, [16, 56, 984, 624]);
  assert.strictEqual(lines.length, 12);
  const landed = lines.filter(l => Math.hypot(l[l.length - 1][0] - 630, l[l.length - 1][1] - 340) < 22);
  assert.ok(landed.length >= 6, String(landed.length));
  for (const l of lines) assert.ok(Math.hypot(l[0][0] - 370, l[0][1] - 340) < 22);
});

test('a single negative charge still gets lines, pointing inwards', () => {
  const lines = M.lines([{ x: 500, y: 340, q: -2 }], [16, 56, 984, 624]);
  assert.strictEqual(lines.length, 12);
  for (const l of lines) assert.ok(Math.hypot(l[l.length - 1][0] - 500, l[l.length - 1][1] - 340) < 22);
});

test('plates, energy and deflection', () => {
  near(M.plateField(600, 0.03), 20000, 1e-9);
  near(M.speedAfter(M.PARTICLES.electron, 300), 1.027e7, 1e4);
  near(M.speedAfter(M.PARTICLES.electron, 500) / M.speedAfter(M.PARTICLES.proton, 500), 42.85, 0.05);
  const e = M.PARTICLES.electron;
  near(M.deflect(e, 100, 0.05, 2e7, 0.1) / M.deflect(e, 100, 0.05, 2e7, 0.05), 4, 1e-9);
  assert.strictEqual(M.flight(e, 200, 0.05, 1e7, 0.1).hit, true);
  assert.strictEqual(M.flight(e, 60, 0.05, 3e7, 0.1).hit, false);
  const aim = M.flight(e, 200, 0.05, 1.5e7, 0.1);
  assert.ok(!aim.hit && aim.y >= 0.01, 'the sideways goal can be reached');
});

test('numbers are written in standard form', () => {
  assert.strictEqual(M.sci(8.01e-17, 2), '8.01×10⁻¹⁷');
  assert.strictEqual(M.sci(9.99e6), '1.0×10⁷');
});
