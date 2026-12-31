const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.02) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('polarity now, and at known times', () => { assert.ok(M.normal(0.5)); assert.ok(!M.normal(0.9)); assert.ok(M.normal(1.85)); assert.ok(!M.normal(2.3)); assert.ok(M.normal(2.8)); assert.ok(!M.normal(4)); });
test('rate, width and age agree', () => { near(M.width(5, 10), 500); near(M.ageAt(250, 5), 10); near(M.speed(519, 5.1), 10.2); });
test('sea floor deepens with age, without a jump', () => { near(M.depth(25), 4.25); for (let t = 1; t < 180; t++) { const d = M.depth(t) - M.depth(t - 1); assert.ok(d > 0 && d < 0.4, t); } });
test('hotspot tracks pass through every volcano', () => { ['hawaii', 'aus'].forEach(k => M.CHAIN[k].list.forEach(([, t, x]) => near(M.carried(k, t) + 1, x + 1))); });
test('hotspot speeds are sensible', () => { near(M.speed(2432, 27.7), 8.8); near(M.speed(2190, 33.5), 6.5); });
test('slab pull matters most', () => { assert.ok(M.tug({ slab: 3, ridge: 1, flow: 0 }).v > 7); assert.ok(M.tug({ slab: 0, ridge: 2, flow: 2 }).v < 4); });
test('a thicker block floats higher and has a deeper root', () => { const a = M.float(35, 2.8), b = M.float(60, 2.8); assert.ok(b.top > a.top && b.root > a.root); near(a.top + a.root, 35); });
