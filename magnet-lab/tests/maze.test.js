// node magnet-lab/tests/maze.test.js    Solves every level, so that no level can be impossible.
const assert = require('assert');
const Z = require('../maze.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

// Every way to place up to max magnets.
function plans(l) {
  let out = [{}]; l.sites.forEach(s => { out = out.flatMap(p => [p, ...(Object.keys(p).length < l.max ? l.use.map(pole => Object.assign({}, p, { [s.k]: { pole, s: 3 } })) : [])]); }); return out;
}
// One way through each electromagnet level: magnet, pole, strength. The puck stops before each switch, so nobody needs fast fingers.
const ROUTES = { 'Switch it': 'bS2 cS2 fS2', Snake: 'aN2 cS2 bN2 eS2 eN2', 'The bully': 'bN3 aN3 cS1', 'The big maze': 'aS3 dN3 aN2 bN3 eN1 hS2 fS3 gS3' };
function replay(l, route) { const p = Z.create(l); route.split(' ').forEach(m => { p.t = p.still = 0; p.vx = p.vy = 0; while (!p.end && p.t < 15 && p.still < 0.6) Z.step(p, { [m[0]]: { pole: m[1], s: +m[2] } }, 0.016); }); return p.end; }
test('maps are the right shape, with one start, one star and closed edges', () => Z.LEVELS.forEach(l => { assert.strictEqual(l.map.length, 11, l.name); l.map.forEach(r => assert.strictEqual(r.length, 18, l.name + ' ' + r)); assert(l.start && l.goal && l.sites.length); l.solid.forEach((r, i) => assert(r[0] && r[17] && (i % 10 || r.every(Boolean)), l.name)); }));
test('doing nothing never wins', () => Z.LEVELS.forEach(l => assert.notStrictEqual(Z.run(l, {}).end, 'goal', l.name)));
Z.LEVELS.filter(l => l.kind === 'place').forEach(l => test(`place: ${l.name}`, () => {
  const all = plans(l), wins = all.filter(p => Z.run(l, p).end === 'goal'); console.log('  ', all.length, 'plans,', wins.length, 'work:', wins.slice(0, 14).map(p => Object.keys(p).map(k => k + p[k].pole).join('+')).join('  '));
  assert(wins.length && wins.length < all.length / 2); if (l.max > 1 && l.name !== 'Mind the holes') assert(!wins.some(p => Object.keys(p).length < 2), 'one magnet is not enough');
}));
Z.LEVELS.filter(l => l.kind === 'live').forEach(l => test(`live: ${l.name}`, () => { const r = ROUTES[l.name]; assert.strictEqual(replay(l, r), 'goal'); assert.strictEqual(l.par, r.split(' ').length); r.split(' ').forEach(m => assert(l.use.includes(m[1]) && l.strengths.includes(+m[2]))); l.sites.forEach(s => l.use.forEach(pole => l.strengths.forEach(k => assert.notStrictEqual(replay(l, s.k + pole + k), 'goal', 'one magnet is not enough')))); }));
test('reach grows with strength', () => { console.log('  ', [1, 2, 3].map(s => (Z.reach(s) / Z.CELL).toFixed(1)).join(', '), 'cells'); assert(Z.reach(1) < Z.reach(2) && Z.reach(2) < Z.reach(3)); });
console.log(n + ' tests passed');
