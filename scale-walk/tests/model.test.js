// node scale-walk/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);

test('the basketball scale matches the Stage 4 page: Earth 2 mm at 26 m, Neptune almost 800 m', () => { near(M.mm(M.by.earth.d), 2.2, 0.05); near(M.at('earth'), 26, 0.5); near(M.at('neptune'), 779, 2); });
test('steps to each planet', () => assert.deepStrictEqual(M.PLANETS.map(p => M.steps(M.metres(p.r))), [13, 25, 34, 52, 179, 329, 659, 1038]));
test('light takes about 8 minutes to Earth and 4 hours to Neptune', () => { assert.strictEqual(M.lightText(149.6), '8 min'); assert.strictEqual(M.lightText(4515), '4 h 11 min'); assert.strictEqual(M.lightText(778.5), '43 min'); });
test('light crossing the model takes the same time as light crossing real space', () => near(M.at('earth') / M.LIGHT_M / 60, M.lightMin(149.6), 1e-9));
test('a walker beats light in the model by about 27 times', () => { near(M.LIGHT_M * 100, 5.2, 0.05); near(M.WALK / M.LIGHT_M, 27, 0.5); });
test('30 Earths fit between Earth and the Moon, almost 10 Jupiters and 109 Earths across the Sun', () => { near(M.moonGap, 30, 0.2); near(M.SUN / M.by.jupiter.d, 9.7, 0.05); near(M.SUN / M.by.earth.d, 109, 0.2); });
test('halfway to Neptune you have passed six planets', () => assert.strictEqual(M.PLANETS.filter(p => p.r < 4515 / 2).length, 6));
test('Voyager, the next star and the Milky Way in the model', () => {
  near(M.metres(M.VOYAGER.r), 4467, 15); near(M.metres(M.VOYAGER.r) / M.at('neptune'), 5.7, 0.05); near(M.VOYAGER.r * 1e6 / M.LIGHT / 3600, 24, 0.05);
  near(M.metres(M.PROXIMA_LY * M.LIGHT_YEAR / 1e6) / 1000, 6900, 30); near(M.PROXIMA_LY * M.LIGHT_YEAR / M.VOYAGER.kmPerSec / 3.156e7, 75000, 1000);
  assert(M.metres(M.MILKY_WAY_LY * M.LIGHT_YEAR / 1e6) / 1e9 > 149.6); // million km
});
test('one scale can never fit every planet on the page and keep them big enough to see', () => { for (let s = 3; s <= 9; s += 0.01) { const p = M.page(s, s); assert(!(p.on === 8 && p.seen === 8), s); if (p.on === 8) assert.strictEqual(p.seen, 0); if (p.seen === 8) assert.strictEqual(p.on, 0); } });
test('two scales still leave planets behind the Sun, until the Sun is shrunk too', () => { for (let s = 3; s <= 9; s += 0.05) for (let d = 3; d <= 9; d += 0.05) assert(!M.page(s, d).clear); assert(M.page(4.95, 8.25, true).clear); assert(!M.page(4.95, 8.25, true).toScale); assert(M.page(6, 6).toScale); });
test('both page targets can be reached with the sliders', () => { assert.strictEqual(M.page(8.2, 8.2).on, 8); assert.strictEqual(M.page(4.95, 4.95).seen, 8); });
test('a 100 m oval: Neptune at the end makes Earth too small, Jupiter at the end works, Saturn does not', () => {
  const earth = last => M.plan(M.fromSpace(last, 100), last).rows[2].mm; assert(earth('neptune') < 0.3); assert(earth('jupiter') > 1.6); assert(earth('saturn') < 1);
  near(M.plan(M.fromSpace('neptune', 100), 'neptune').sun, 31, 0.5); near(M.by.neptune.r * 1e6 / (M.by.earth.d * 1000), 354, 0.5);
});
test('beads get an everyday name', () => { assert.strictEqual(M.like(M.mm(M.by.jupiter.d)), 'a large grape'); assert.strictEqual(M.like(8.8), 'a pea'); assert.strictEqual(M.like(240), 'a basketball'); });
console.log(`${n} tests passed`);
