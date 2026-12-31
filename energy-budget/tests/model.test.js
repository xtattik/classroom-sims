const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.5) => assert.ok(Math.abs(a - b) <= t, `${a} is not ${b}`);
test('known temperatures', () => { near(M.settle(0.29, 280), 14, 0.01); near(M.settle(0.29, 0), -18); near(M.settle(0.29, 560), 17, 0.01); near(M.settle(0.32, 560), 14); });
test('energy out equals energy in once settled', () => { M.PPM.forEach(p => [0.1, 0.29, 0.6].forEach(a => near(M.out(M.settle(a, p), p), M.absorbed(a), 0.01))); });
test('the 100 units balance everywhere', () => { const u = M.UNITS; assert.equal(u.reflected + u.air + u.ground, 100); assert.equal(u.evap + u.rise + u.caught + u.window, u.ground); assert.equal(u.air + u.evap + u.rise + u.caught, u.airOut); assert.equal(u.reflected + u.window + u.airOut, 100); });
test('darker samples end hotter', () => { for (let i = 1; i < M.TILES.length; i++) assert.ok(M.lamp(M.TILES[i].a, 10) < M.lamp(M.TILES[i - 1].a, 10)); });
test('Foote’s jars finish on her readings', () => { near(M.jar('co2', 15), 51.7, 0.1); near(M.jar('air', 15), 41.1, 0.1); });
test('ice feedback: makes changes bigger, both ways', () => { near(M.run(14, 0, true), 14, 0.6); [-5, 5].forEach(p => assert.ok(Math.abs(M.run(14, p, true) - 14) > Math.abs(M.run(14, p, false) - 14))); });
test('snowball: tips over, stays frozen, and melts only with a huge push', () => { assert.ok(M.run(14, -5, true) > 0); const s = M.run(14, -9, true); assert.ok(s < -40); assert.ok(M.run(s, 0, true) < -40); assert.ok(M.run(s, 12, true) < -40); const h = M.run(s, 60, true); assert.ok(h > 40); near(M.run(h, 0, true), 14, 0.6); });
