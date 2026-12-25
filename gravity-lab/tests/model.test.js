// node gravity-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('weights match the Stage 4 site and workbook', () => { assert.strictEqual(M.weight(5, 'earth'), 49); assert.strictEqual(M.weight(5, 'moon'), 8); assert.strictEqual(M.weight(20, 'mars'), 74); assert.strictEqual(M.weight(5, 'mars'), 18.5); });
test('Moon gravity is about one sixth of Earth, and Jupiter about two and a half times', () => { assert(Math.abs(M.g('earth') / M.g('moon') - 6) < 0.2); assert(Math.abs(M.g('jupiter') / M.g('earth') - 2.5) < 0.05); });
test('things take longer to fall where gravity is weaker', () => { const w = Object.keys(M.WORLDS).sort((a, b) => M.g(a) - M.g(b)); for (let i = 1; i < w.length; i++) assert(M.fallTime(w[i]) <= M.fallTime(w[i - 1])); assert(Math.abs(M.fallTime('earth') - 1.43) < 0.01); });
test('every hurdle can be cleared somewhere, but not on Earth', () => M.HURDLES.forEach(h => { assert(Object.keys(M.WORLDS).some(k => M.jumpHeight(k) > h.h), h.k); assert(M.jumpHeight('earth') < h.h); }));
test('each mystery world has only one possible answer', () => M.MYSTERY.forEach(q => { assert(q.from.includes(q.world)); assert.strictEqual(new Set(q.from.map(M.g)).size, q.from.length); }));
test('the simulated ball agrees with the orbit sums at every speed on the slider', () => {
  for (let v = 10; v <= 120; v += 5) { const s = v / 10, b = M.launch(s); for (let i = 0; i < 40000 && !b.end; i++) M.fly(b, 20, true); assert.strictEqual(b.end, M.outcome(s), `${s} km/s`); }
});
test('faster balls land further around the Earth, and about 7.4 km/s gives a circle', () => {
  let last = 0; [2, 4, 6, 7].forEach(s => { const b = M.launch(s); while (!b.end) M.fly(b, 5, true); assert(b.turned > last); last = b.turned; });
  assert(Math.abs(M.circular - 7.35) < 0.01); const b = M.launch(M.circular); for (let i = 0; i < 300; i++) { M.fly(b, 10, true); assert(Math.abs(Math.hypot(b.x, b.y) - M.R0) < 5); }
});
test('with gravity off, the ball goes in a straight line at a steady speed', () => { const b = M.launch(7.4); M.fly(b, 1000, true); const { x, y, vx, vy } = b; M.fly(b, 600, false); assert(Math.abs(b.x - x - vx * 600) < 1e-6 && Math.abs(b.y - y - vy * 600) < 1e-6 && b.vx === vx); });
test('gravity only pulls, and it is the only one that acts on all three things', () => { Object.values(M.EFFECT.earth).forEach(v => assert.strictEqual(v, 'pull')); assert(Object.values(M.EFFECT.balloon).includes('push')); assert(Object.values(M.EFFECT.magnet).includes('nothing')); });
console.log(`${n} tests passed`);
