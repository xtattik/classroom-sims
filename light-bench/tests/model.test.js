const assert = require('assert');
const O = require('../../shared/optics.js'), M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol, m) => assert(Math.abs(a - b) <= tol, `${m || ''} ${a} is not ${b}`);
const ray = (x, y, a) => ({ x, y, a });

test('law of reflection at a turned flat mirror', () => [10, 30, 45, 60].forEach(a => { const t = O.trace(ray(0, 0, 0), [{ kind: 'flat', x: 300, y: 0, a }]); near(t.hits[0].angIn, a, 1e-6); near(Math.cos(Math.atan2(t.dy, t.dx)), -Math.cos(2 * a * O.RAD), 1e-9); }));
test('the back of a mirror stops light', () => assert(O.trace(ray(0, 0, 0), [{ kind: 'flat', x: 300, y: 0, a: 180 }]).stopped));
test('Snell’s law into a block, and out parallel', () => { const t = O.trace(ray(0, 0, 0), [{ kind: 'block', x: 300, y: 0, a: 30 }]); near(Math.sin(t.hits[0].angIn * O.RAD), 1.5 * Math.sin(t.hits[0].angOut * O.RAD), 1e-9); near(t.dy, 0, 1e-9); assert(t.hits.length === 2 && Math.abs(t.pts[2][1]) > 5); });
test('total internal reflection in a right-angled prism', () => { const t = O.trace(ray(0, 20, 0), [{ kind: 'right', x: 300, y: 0, a: 0 }]); assert.strictEqual(t.hits[1].kind, 'total'); near(t.dx, 0, 1e-9); near(t.dy, 1, 1e-9); });
test('focal lengths of every lens and curved mirror match the label', () => M.ALL.filter(id => M.KIT[id].sign).forEach(id => [M.KIT[id].lo, 10, M.KIT[id].hi].forEach(f => {
  const p = M.make(id, 1000, 0, 0, f), t = [-3, 3].map(y => O.trace(ray(0, y, 0), [p], { max: 9000 })), at = O.focus(t), d = (at.x - 1000) / M.CM;
  near(Math.abs(d), f, f * 0.03 + (p.flat ? 1.9 : 1), id); assert.strictEqual(at.ahead, M.KIT[id].sign > 0, id);
})));
test('a lens under water focuses further away', () => { const p = [M.make('convex2', 400, 0)], f = m => O.focus([-3, 3].map(y => O.trace(ray(0, y, 0), p, { medium: m }))).x; assert(f(1.33) - 400 > 3 * (f(1) - 400)); });
test('glass does nothing when everything around it bends light just as much', () => { const t = O.trace(ray(0, 20, 0), [M.make('convex2', 400, 0)], { medium: 1.5 }); near(t.dy, 0, 1e-9); });
test('the seven colours add up to white', () => [0, 1, 2].forEach(i => near(O.SPECTRUM.reduce((s, c) => s + c.rgb[i], 0), 255, 1)));
test('split, then rejoin: the colours are apart at the lens and one white ray at the end', () => {
  const t = M.run(M.REJOIN.box, M.REJOIN.pieces), width = v => Math.max(...v) - Math.min(...v); assert(t.every(r => r.hits.length === 6 && r.hits[5].kind === 'out'));
  assert(width(t.map(r => r.pts[4][1])) > 12); // pixels, and each ray is drawn 4 wide
  const g = t[3], e = g.pts[6], off = d => width(t.map(r => { const q = r.pts[6]; return (e[0] - q[0]) * g.dy - (e[1] - q[1]) * g.dx + d * (r.dx * -g.dy + r.dy * g.dx); })); assert(off(0) < 0.5); assert(off(300) < 0.5);
});
test('violet bends more than red in the prism', () => { const t = M.run(Object.assign({}, M.BOX, { white: true, y: 400, a: -12 }), M.GOALS[6].solve()); assert(t[6].dy > t[0].dy); });
test('each bench challenge starts undone, has a hint, and has an answer', () => M.GOALS.forEach((g, i) => {
  const box = Object.assign({}, M.BOX, g.box), walls = g.walls || [], go = p => M.run(box, [...p, ...walls]);
  assert(!g.ok(go([]), [], g), g.title); assert(g.hint(go([])).length > 10);
  const p = g.solve(); assert(p.every(x => g.kit.includes(x.id))); assert(g.ok(go(p), p, g), 'solution fails: ' + g.title);
}));
test('one mirror can’t beat the wall', () => { const g = M.GOALS[1]; for (let x = 190; x < 1000; x += 30) for (let a = -180; a < 180; a += 1) assert(!g.ok(M.run(Object.assign({}, M.BOX, g.box), [M.make('flat', x, 480, a), ...g.walls]), [], g)); });
test('the wrong mirrors and lenses fail', () => { const go = (i, id) => { const g = M.GOALS[i]; return g.ok(M.run(Object.assign({}, M.BOX, g.box), [M.make(id, 600, 320)]), [], g); };
  assert(!go(2, 'convexM') && !go(2, 'flat') && !go(3, 'concaveM') && !go(3, 'flat') && !go(5, 'convex2') && !go(6, 'block') && !go(6, 'flat')); });
test('focus table: thicker lenses and stronger curves give shorter focal lengths', () => { const a = M.FOCUS.map(r => r.answer); assert(a[0] > a[1] && a[1] > a[2] && a[3] > a[4]); M.FOCUS.forEach(r => near(r.answer, r.f, 1)); });
test('image rules', () => { const p = M.picture; assert(p('convex', 10, 30).m < 0 && p('convex', 10, 30).size === 'smaller'); near(p('convex', 10, 20).m, -1, 1e-9); assert(p('convex', 10, 5).upright && p('convex', 10, 5).size === 'bigger'); assert(p('convex', 10, 10).none); for (let d = 1; d < 40; d++) { assert(p('convexM', 10, d).upright && p('convexM', 10, d).m < 1); assert(p('concave', 10, d).upright); near(p('flat', 10, d).m, 1, 1e-9); } });
test('image goals start undone and can be done', () => M.IMAGE_GOALS.forEach(g => { assert(!g.ok(g.start), g.ask); assert(g.ok(Object.assign({}, g.start, g.solve)), g.ask); }));
test('telescope goals start undone and can be done on the slider', () => M.SCOPE_GOALS.forEach(g => { const go = s => g.ok(M.scope(s.fo, s.fe, s.sep), s), e = Object.assign({}, g.start, g.solve); assert(!go(g.start), g.ask); assert(go(e), g.ask); assert(e.sep % 0.5 === 0 && e.sep >= 20 && e.sep <= 125); }));
test('every telescope pair focuses at the sum of the focal lengths, and nowhere else', () => M.FRONT.forEach(a => M.EYEPIECE.forEach(b => { assert(M.scope(a, b, a + b).sharp); assert(!M.scope(a, b, a + b + 4).sharp || Math.abs(b) > 10); assert(!M.scope(a, b, a + b - Math.sign(b) * 4).sharp); })));
console.log(`${n} passed`);
