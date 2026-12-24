// node magnet-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => M.turn(a, b) < tol;
const bar = M.magnet(500, 320, 0);

test('compasses point away from north and towards south', () => {
  assert(near(M.compass([bar], 640, 320), 0, 0.1), 'north end'); assert(near(M.compass([bar], 360, 320), 0, 0.1), 'south end: needle points in to it');
  assert(near(M.compass([bar], 500, 230), Math.PI, 0.15), 'beside the middle it points back from N to S'); assert(near(M.compass([bar], 500, 410), Math.PI, 0.15));
});
test('with no magnet, every compass points north (up)', () => assert(near(M.compass([], 200, 200), -Math.PI / 2, 1e-9)));
test('the magnet beats Earth everywhere students map', () => [[250, 150], [750, 500], [500, 130], [800, 320]].forEach(([x, y]) => { const [a, b] = M.field([bar], x, y); assert(near(Math.atan2(b, a), M.compass([bar], x, y), 0.35), [x, y].join()); }));
test('the field is strongest at the poles and fades with distance', () => {
  assert(M.strength([bar], 605, 320) > 3 * M.strength([bar], 500, 355)); let last = Infinity; for (let d = 100; d < 400; d += 20) { const s = M.strength([bar], 500 + d, 320); assert(s < last); last = s; }
});
test('opposite poles pull and like poles push, whichever way round, and forces are equal and opposite', () => {
  M.FACES.forEach(([a, b]) => assert.strictEqual(M.cartPull(M.carts(a, b), 60) > 0, M.attract(a, b)));
  const a = M.magnet(200, 200, 0.4), b = M.magnet(420, 300, 2), f = M.force(a, b), g = M.force(b, a); assert(Math.abs(f[0] + g[0]) < 1e-9 && Math.abs(f[1] + g[1]) < 1e-9);
});
test('carts click together or roll apart, in a time worth watching', () => M.FACES.forEach(([a, b]) => { const c = M.carts(a, b); while (!c.over) M.stepCarts(c, 0.02); console.log('  ', a, b, c.gap.toFixed(0), c.t.toFixed(2)); assert(M.attract(a, b) ? c.gap === 0 : c.gap > 180); assert(c.t > 0.7 && c.t < 6.1); }));
test('field lines leave north and arrive at south', () => {
  const box = [0, 0, 1000, 640], L = M.lines([bar], box); assert(L.length > 12); let loops = 0;
  L.forEach(p => { const [x0, y0] = p[0], [x1, y1] = p[p.length - 1]; if (x1 > 0 && x1 < 1000 && y1 > 0 && y1 < 640 && x0 > 0 && x0 < 1000 && y0 > 0 && y0 < 640) { loops++; assert(x0 > 500 && x1 < 500, [x0, x1].join()); } }); assert(loops >= 6, 'loops ' + loops);
});
test('no line joins two like poles; many join opposite poles', () => {
  const box = [0, 0, 1000, 640], count = (a, b) => M.lines([M.magnet(330, 320, a), M.magnet(670, 320, b)], box).filter(p => p[0][0] < 500 && p[0][0] > 380 && p[p.length - 1][0] > 500 && p[p.length - 1][0] < 620 && Math.abs(p[p.length - 1][1] - 320) < 60).length;
  assert.strictEqual(count(0, Math.PI), 0); assert(count(0, 0) >= 4, 'joined ' + count(0, 0));
});
test('clips through card match the Stage 4 site, and the average of three trials is exact', () => { assert.deepStrictEqual(M.HELD, [12, 7, 4, 2, 1, 0]); M.HELD.forEach((h, mm) => { const t = M.trials(mm, [1, -1, 0]); assert.strictEqual(M.mean(t), h); assert(t.every(v => v >= 0)); }); });
test('electromagnet is close to the workbook results', () => { [[10, 3], [20, 6], [30, 8.5], [40, 12]].forEach(([t, c]) => assert(Math.abs(M.lifted(t, 1, 'iron') - c) <= 1, t)); assert(M.lifted(40, 3, 'iron') > 25); assert(M.lifted(40, 3, 'wood') <= 1); });
test('every step up in turns or cells lifts more clips', () => { [1, 2, 3].forEach(c => [10, 20, 30].forEach(t => assert(M.lifted(t + 10, c, 'iron') > M.lifted(t, c, 'iron')))); [10, 20, 30, 40].forEach(t => [1, 2].forEach(c => assert(M.lifted(t, c + 1, 'iron') > M.lifted(t, c, 'iron')))); });
test('only a magnet can be pushed', () => { assert(['N', 'S'].some(e => M.bar('magnet', e) === 'push')); ['iron', 'aluminium'].forEach(k => ['N', 'S'].forEach(e => assert.notStrictEqual(M.bar(k, e), 'push'))); });
test('more rings squash the bottom gap but never close it', () => { assert(M.ringGap(2) < M.ringGap(1)); assert(M.ringGap(2) > 20); });
test('gravity only pulls', () => Object.values(M.EFFECT.earth).forEach(v => assert.strictEqual(v, 'pull')));
test('hidden magnets: judged fairly', () => M.HIDDEN.forEach(h => { assert.strictEqual(M.judge(h, h), 'found'); assert.strictEqual(M.judge({ x: h.x, y: h.y, a: h.a + Math.PI }, h), 'flipped'); assert.strictEqual(M.judge({ x: h.x, y: h.y, a: h.a + Math.PI / 2 }, h), 'turned'); assert.strictEqual(M.judge({ x: h.x + 90, y: h.y, a: h.a }, h), 'place'); }));
console.log(n + ' tests passed');
