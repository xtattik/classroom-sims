const R = require('../rules.js'), M = require('../maps.js'), assert = require('assert');
let n = 0; const test = (name, fn) => { const t = Date.now(); fn(); n++; console.log(`ok ${name} (${Date.now() - t} ms)`); };
const near = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, `${a} is not ${b}`), O = [5, 5];
const landOk = L => p => L.height(p[0], p[1]) > 6;

test('bearings go clockwise from north', () => {
  [[[5, 6], 0], [[6, 6], 45], [[6, 5], 90], [[5, 4], 180], [[4, 5], 270], [[4, 6], 315]].forEach(([q, b]) => near(R.bearing(O, q), b));
  for (let b = 0; b < 360; b += 7) near(R.gap(R.bearing(O, R.go(O, b, 3)), b), 0);
  assert.strictEqual(R.three(7), '007°'); assert.strictEqual(R.three(359.7), '000°');
  assert.deepStrictEqual([40, 150, 210, 320, 90].map(R.compass), ['N40°E', 'S30°E', 'S30°W', 'N40°W', 'due east']);
});
test('rays and circles cross where they should', () => {
  const c = R.cross([0, 0], 45, [4, 0], 315); near(c[0], 2); near(c[1], 2); assert.strictEqual(R.cross([0, 0], 225, [4, 0], 315), null);
  R.circles([0, 0], 5, [6, 0], 5).forEach(p => { near(p[0], 3); near(Math.abs(p[1]), 4); }); assert.strictEqual(R.circles([0, 0], 1, [6, 0], 1).length, 0);
});
test('every mission can be solved from its own working, with rounded answers', () => {
  for (let level = 1; level <= 8; level++) for (let set = 1; set <= 120; set++) for (let i = 0; i < R.ALL; i++) {
    const m = R.mission(level, set, i, landOk(M.countryFor(level))), text = m.steps.join(' '), id = `level ${level} set ${set} mission ${i + 1}`;
    assert(R.inside(m.walker, 0.5), id); assert(!/NaN|undefined|null/.test(text + m.say + m.data + m.hint), id);
    const b = [...text.matchAll(/<b>(\d{3})°<\/b>/g)].pop(), d = [...text.matchAll(/<b>([\d.]+) km<\/b>/g)].pop(); assert(b && d, id + ' ' + text);
    const f = R.fly(m, +b[1], +d[1]); assert(f.found, `${id}: ${text}`); assert(R.dist(f.end, m.walker) < 0.2, id);
    m.wrong.forEach(w => assert(!R.fly(m, R.bearing(m.from, w.p), R.dist(m.from, w.p) * m.scale).found, id));
  }
});
test('the same set gives the same missions, and different sets differ', () => {
  const s = (set, l) => JSON.stringify([0, 1, 2, 3, 4].map(i => R.mission(l, set, i).say)); for (let l = 2; l < 9; l++) { assert.strictEqual(s(4, l), s(4, l)); assert.notStrictEqual(s(4, l), s(5, l)); }
  for (let set = 1; set < 40; set++) assert.strictEqual(new Set([0, 1, 2, 3, 4].map(i => R.mission(8, set, i).kind)).size, 5);
});
test('common mistakes get the right advice', () => {
  const m = R.finish({ scale: 2, walker: R.go(R.BASE, 130, 4), steps: [] }, 'A', 0), say = (b, d) => R.why(m, R.fly(m, b, d));
  assert(/clockwise/.test(say(230, 8))); assert(/opposite/.test(say(310, 8))); assert(/from east/.test(say(320, 8))); assert(/kilometres/.test(say(130, 4))); assert(/too far/.test(say(130, 12))); assert(/wrong quarter/.test(say(20, 8)));
  for (let set = 1; set < 60; set++) { const k = R.mission(2, set, 0), e = R.BASE, dx = Math.abs(k.walker[0] - e[0]), dy = Math.abs(k.walker[1] - e[1]), s = R.why(k, R.fly(k, k.b, dx + dy)); if (dx + dy < R.toEdge(e, k.b)) assert(/added/.test(s), s); }
});
test('landmarks stand on land and the grid matches the map', () => {
  M.ISLANDS.forEach(L => Object.entries(L.places).forEach(([k, p]) => assert(L.height(p[0], p[1]) > 8, `${L.name}: ${k} is in the sea`)));
  assert.deepStrictEqual(R.gridAt(23, 42), [6, 4]); assert.strictEqual(R.gridWords([21.8, 44.2]), '218 442'); assert.strictEqual(R.gridWords([23, 42]), '23 42');
});
test('all twelve treasure maps are fair, and the clues mean what they say', () => {
  assert.strictEqual(M.TREASURE.length, 12);
  M.TREASURE.forEach(T => { const I = M.ISLANDS[T.island]; assert.strictEqual(R.fair(T, I), '', T.name); check(T, I); });
});
test('surprise maps are fair and repeatable', () => {
  for (let level = 1; level <= 4; level++) for (let set = 1; set <= 150; set++) { const T = R.surprise(level, set, M.ISLANDS); check(T, M.ISLANDS[T.island]); if (set < 6) assert.deepStrictEqual(T, R.surprise(level, set, M.ISLANDS)); }
});
// Checks each step against its own words, without using follow()
function check(T, I) {
  const S = R.solveMap(T, I), P = k => I.places[k]; T.clues.forEach((c, i) => {
    const q = S.pts[i], p = S.pts[i - 1], b = R.dirOf(c), u = c.until, D = k => R.dist(q, P(k)); assert(!/undefined|NaN/.test(R.words(c, T.scale)));
    if (b !== undefined) near(R.gap(R.bearing(p, q), b), 0, 1e-3); if (c.d) near(R.dist(p, q), c.d);
    if (c.seen) { near(R.gap(R.bearing(q, P(c.seen[0])), c.seen[1]), 0, 1e-3); near(R.gap(R.bearing(q, P(c.seen[2])), c.seen[3]), 0, 1e-3); }
    if (c.from) near(R.gap(R.bearing(P(c.from[0]), q), c.from[1]), 0, 1e-3); if (c.rings) { near(D(c.rings[0]), c.rings[1]); near(D(c.rings[2]), c.rings[3]); }
    if (u && u.equal) near(D(u.equal[0]), D(u.equal[1]), 1e-3); if (u && u.ratio) near(D(u.ratio[0]), u.ratio[2] * D(u.ratio[1]), 1e-3); if (u && u.height !== undefined) near(I.height(q[0], q[1]), u.height, 0.1);
    if (u && u.due) near(R.gap(R.bearing(q, P(u.due[1])), { N: 0, E: 90, S: 180, W: 270 }[u.due[0]]), 0, 1e-3); if (u && u.see) near(R.gap(R.bearing(q, P(u.see[0])), u.see[1]), 0, 1e-3);
  });
  assert(R.dig(T, S, S.X).found); S.wrong.forEach(w => { const d = R.dig(T, S, w.p); assert(!d.found && d.say); });
}
console.log(`${n} tests passed`);
