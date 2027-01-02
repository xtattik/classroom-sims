const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const POWERS = Array.from({ length: 33 }, (_, i) => -8 + i / 2);

test('a normal eye sees near and far', () => [0.2, 0.35, 1, 6, 1000].forEach(d => assert(M.see(M.ME, d, 0).sharp)));
test('short-sighted: far is blurry, in front of the retina, near is fine', () => { [0, 2].forEach(i => assert(M.see(M.PEOPLE[i].eye, M.FAR).off > 1)); assert(M.see(M.PEOPLE[0].eye, M.NEAR).sharp); });
test('long-sighted: far is clear but hard work, near is behind the retina', () => { const e = M.PEOPLE[1].eye, f = M.see(e, M.FAR); assert(f.sharp && f.add > 4); assert(M.see(e, M.NEAR).off < -1); });
test('old eye: far is clear, near is not', () => { const e = M.PEOPLE[3].eye; assert(M.see(e, M.FAR).sharp && !M.see(e, M.NEAR).sharp); });
test('everyone starts unfitted, the right sign and a small range of lenses works, and misses get a hint', () => M.PEOPLE.forEach(p => {
  assert(!M.fit(p, 0).ok); const ok = POWERS.filter(g => M.fit(p, g).ok); console.log('  ', p.name, ok.join(' '));
  assert(ok.length >= 1 && ok.length <= 4); ok.forEach(g => assert(Math.sign(g) === (p.kind === 'short' ? -1 : 1)));
  POWERS.filter(g => !ok.includes(g)).forEach(g => assert(M.fit(p, g).hint.length > 10)); if (p.eye.error) assert(ok.includes(p.eye.error));
}));
test('focus and pupil goals start undone and can be done', () => M.FOCUS_GOALS.forEach(g => { const s = Object.assign({ d: g.d }, g.start); assert(!g.ok(s), g.ask); assert(g.ok(Object.assign(s, g.solve)), g.ask); }));
test('laser: centre flattens, ring steepens', () => { const [a, b] = M.PATIENTS; assert(M.laser(a, 'centre', 4).fixed && M.laser(a, 'centre', 4).safe); assert(!M.laser(a, 'ring', 4).fixed); assert(M.laser(b, 'ring', 3).fixed && !M.laser(b, 'centre', 3).fixed); });
test('the thin cornea can’t be fixed safely, and the numbers in its text are right', () => { const p = M.PATIENTS[3]; assert(p.why.includes('108') && p.why.includes('272')); assert.strictEqual(M.laser(p, 'centre', 9).depth, 108); assert.strictEqual(M.laser(p, 'centre', 9).left, 272); for (let d = 8.5; d <= 10; d += 0.5) assert(!M.laser(p, 'centre', d).safe); });
test('the cut is deepest in the right place and ends before the edge', () => { assert.strictEqual(M.profile('centre', 0), 1); assert.strictEqual(M.profile('ring', 0), 0); assert.strictEqual(M.profile('ring', 3), 1); ['centre', 'ring'].forEach(w => assert.strictEqual(M.profile(w, 5), 0)); });
console.log(`${n} passed`);
