const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('force on a wire matches the worked examples', () => { near(M.force(0.25, 3, 0.4), 0.3); near(M.force(0.25, 3, 0.4, 30), 0.15); });
test('torque on a coil uses the angle to the normal', () => { near(M.torque(50, 2, 3e-3, 0.1, 60), 0.026, 0.02); assert.equal(M.torque(50, 2, 3e-3, 0.1, 0), 0); });
const run = (kind, o) => { const s = { a: 0.2, w: 0, t: 0 }; let min = 9e9; for (let i = 0; i < 1500; i++) { M.step(s, 0.02, kind, 4, 0.5, o); if (i > 750) min = Math.min(min, s.w); } return { ...s, min }; };
test('fixed wires: the coil rocks and stops face-on', () => { const s = run('fixed'); assert.ok(Math.abs(s.w) < 0.05); near(s.a, Math.PI / 2, 0.02); });
test('split ring: the coil keeps turning the same way', () => { const s = run('split'); assert.ok(s.a > 20 && s.min > 0); });
test('split ring torque never reverses, and several coils never drop to zero', () => { for (let a = 0; a < 6.3; a += 0.05) { assert.ok(M.twist('split', a) >= 0); assert.ok(M.twist('split', a, { coils: 3 }) > 0.8); } });
test('balance readings rise in proportion to the current and flip when it reverses', () => { near(M.reading(3), 1.32); near(M.reading(-3), -1.32); });
