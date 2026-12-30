const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('turns ratio matches the worked examples', () => { near(M.vs(12, 200, 4000), 240); near(M.vs(230, 920, 20), 5); near(M.vs(20e3, 1000, 16500), 330e3); });
test('ideal power in equals power out', () => { const l = M.load(12, 20, 1, 24); near(l.is, 0.1); near(l.ip, 2); near(12 * l.ip, l.vs * l.is); });
test('real transformer: energy adds up, and each fix helps', () => { const bad = { wind: 'apart', wire: 'thin', core: 'solid' }, b = M.real(bad), g = M.real({ wind: 'over', wire: 'thick', core: 'lam' }); near(b.pin, b.out + b.cu + b.eddy); assert.ok(b.eff < 0.7 && g.eff > 0.95 && g.V > 11.5); for (const f of [{ wind: 'over' }, { wire: 'thick' }, { core: 'lam' }]) assert.ok(M.real({ ...bad, ...f }).eff > b.eff); });
test('transmission line matches the notes: 1 MW through 5 ohms', () => { near(M.line(1e6, 1e4, 5).loss, 5e4); near(M.line(1e6, 1e5, 5).loss, 500); });
