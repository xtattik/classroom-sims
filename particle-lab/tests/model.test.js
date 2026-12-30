const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('electron gun matches the worked examples', () => { near(M.gunSpeed(M.e, M.me, 500), 1.33e7); near(M.gunSpeed(M.e, M.mp, 500), 3.1e5, 0.02); });
test('radius matches the worked examples', () => { near(M.radius(M.mp, 3e6, M.e, 0.2), 0.157); near(M.radius(M.me, 2e7, -M.e, 1e-3), 0.114); near(M.massFrom(0.083, M.e, 0.5, 2e5), 3.3e-26, 0.02); });
test('plates: 200 V over 2 cm moves the electron 5.5 mm', () => near(M.deflect(M.e, M.me, 1e4, 0.05, 2e7), 5.5e-3));
test('followed path agrees with the parabola and gains speed', () => { const t = M.track(-M.e, M.me, 2e7, 1e4, 0, 0.05, 0.02), p = t.pts.at(-1); assert.equal(t.end, 'through'); near(-p[1], 5.5e-3, 0.02); assert.ok(Math.hypot(p[2], p[3]) > 2e7); });
test('magnetic path is a circle at constant speed', () => { const v = 2e6, B = -1, t = M.track(M.e, M.mp, v, 0, B, 0.2, 0.05), r = M.radius(M.mp, v, M.e, B), p = t.pts.at(-1); assert.equal(t.end, 'back'); near(p[1], 2 * r, 0.02); near(Math.hypot(p[2], p[3]), v, 1e-4); });
test('field into the page pushes a right-moving positive charge up, and an electron down', () => { assert.ok(M.track(M.e, M.mp, 2e6, 0, -0.1, 0.05, 0.05).pts.at(-1)[1] > 0); assert.ok(M.track(-M.e, M.me, 2e7, 0, -1e-3, 0.05, 0.05).pts.at(-1)[1] < 0); });
test('crossed fields: only v = E/B goes straight', () => { const y = v => M.track(M.e, 3.82e-26, v, -2e4, -0.1, 0.1, 0.005).pts.at(-1)[1]; assert.ok(Math.abs(y(2e5)) < 1e-9); assert.ok(y(2.4e5) > 1e-3); assert.ok(y(1.6e5) < -1e-3); });
