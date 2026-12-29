const R = require('../rules.js'), TRACKS = require('../tracks.js'), assert = require('assert');
let n = 0; const test = (name, fn) => { const t = Date.now(); fn(); n++; console.log(`ok ${name} (${Date.now() - t} ms)`); };
const make = (...map) => R.parse({ name: 'test', map }), at = (x, y, vx, vy) => ({ x, y, vx, vy, flag: 0 });

test('sand halves towards zero, wind adds one, ice ignores steering', () => {
  const T = make('######', '#Ssi^#', '#....#', '######');
  assert.deepStrictEqual(R.coast(T, at(2, 1, 4, -2)), [2, -1]);
  assert.deepStrictEqual(R.coast(T, at(2, 1, -3, 1)), [-1, 0]);
  assert.deepStrictEqual(R.coast(T, at(4, 1, 3, 0)), [3, -1]);
  assert.deepStrictEqual(R.move(T, at(3, 1, -1, 0), [1, 1]).v, [-1, 0]);
  assert.strictEqual(R.options(T, at(3, 1, 1, 0)).length, 1);
});
test('a path can’t cut a corner, but may clip its exact tip', () => {
  const T = make('#####', '#..##', '#S.##', '#...#', '#####');
  assert(!R.move(T, at(1, 2, 0, 0), [1, 1]).crash);            // straight diagonal
  assert(R.move(T, at(2, 1, 1, 2), [0, 0]).crash);             // cuts through the wall at (3, 2)
  const tip = make('####', '#.##', '#S.#', '####'); assert(!R.move(tip, at(1, 1, 0, 0), [1, 1]).crash);
  const gap = make('####', '#.##', '##.#', '#S.#', '####'); assert(R.move(gap, at(1, 1, 0, 0), [1, 1]).crash); // between two walls
});
test('squares crossed match a slow check that samples the line', () => {
  for (let dx = -7; dx <= 7; dx++) for (let dy = -7; dy <= 7; dy++) {
    const got = new Set(R.crossed(dx, dy).cells.map(c => c.x + ',' + c.y)), slow = new Set();
    for (let i = 0; i <= 5000; i++) { const x = dx * i / 5000 + 0.5, y = dy * i / 5000 + 0.5, fx = x - Math.floor(x), fy = y - Math.floor(y); if (fx > 1e-6 && fx < 1 - 1e-6 && fy > 1e-6 && fy < 1 - 1e-6) slow.add(Math.floor(x) + ',' + Math.floor(y)); }
    slow.delete('0,0'); assert.deepStrictEqual([...got].sort(), [...slow].sort(), `${dx},${dy}`);
  }
});
test('a crash goes back to the start, stopped, with no flags', () => {
  const T = make('######', '#S.1.#', '######'), s = { x: 3, y: 1, vx: 3, vy: 0, flag: 1 }, m = R.move(T, s, [0, 0]);
  assert(m.crash && m.t > 0 && m.t < 1); assert.deepStrictEqual(m.state, R.begin(T));
});
test('crossing the finish before a wall counts, and only after every flag', () => {
  const T = make('######', '#S.1F#', '######');
  const m = R.move(T, at(1, 1, 5, 0), [0, 0]); assert(m.finish && !m.crash && Math.abs(m.t - 0.5) < 1e-9);
  const back = make('#######', '#1.S.F#', '#######'); assert(!R.move(back, at(3, 1, 2, 0), [0, 0]).finish);
});
test('every track: closed in, solvable by every computer driver, and a crash-free best line', () => {
  TRACKS.forEach(t => {
    const T = R.parse(t), S = R.solve(T), L = R.line(T, S), caps = [2, 3].map(c => R.solve(T, c).best); assert(T.start && S.best < Infinity);
    assert(T.rows[0].match(/^#+$/) && T.rows[T.h - 1].match(/^#+$/) && T.rows.every(r => r[0] === '#' && r[T.w - 1] === '#'), T.name + ' has a gap in its edge');
    assert.strictEqual(L.length, S.best); assert(L.every(m => !m.crash) && L[L.length - 1].finish);
    assert(caps[0] < Infinity && caps[0] >= caps[1] && caps[1] >= S.best, T.name);
    [2, 3].forEach(c => { const P = R.solve(T, c), l = R.line(T, P); assert(l.length === P.best && l.every(m => !m.crash)); });
    console.log(`   ${T.name}: best ${S.best}, Racer ${caps[1]}, Cruiser ${caps[0]}, ${S.states} states`);
  });
});
test('the solver matches a slow search on small tracks', () => {
  const slow = T => { let now = [R.begin(T)]; const seen = new Set(); for (let d = 1; d < 40; d++) { const next = []; for (const s of now) for (const a of R.options(T, s)) { const m = R.move(T, s, a); if (m.finish) return d; if (m.crash) continue; const k = JSON.stringify(m.state); if (!seen.has(k)) { seen.add(k); next.push(m.state); } } now = next; } return Infinity; };
  TRACKS.slice(0, 7).forEach(t => { const T = R.parse(t); assert.strictEqual(R.solve(T).best, slow(T), t.name); });
});
test('surfaces matter: sand, ice and wind cost time, and the beach is a close call', () => {
  const plain = (t, re, to) => R.solve(R.parse({ ...t, map: t.map.map(r => r.replace(re, to)) })).best, by = q => TRACKS.find(t => t.name === q);
  const beach = by('Beach Run'), b = R.solve(R.parse(beach)).best, road = plain(beach, /s/g, '#');
  assert(road - b >= 0 && road - b <= 2, `sand ${b}, road ${road}`);
  ['Frozen Lake', 'Crosswind Pass', 'Grand Rally'].forEach(q => assert(plain(by(q), /[si^v<>]/g, '.') < R.solve(R.parse(by(q))).best, q));
});
test('a car going too fast is already lost before it crashes', () => {
  const T = make('##########', '#S......##', '#F######.#', '##########'), S = R.solve(T);
  assert(S.left({ x: 4, y: 1, vx: 1, vy: 0, flag: 0 }) < Infinity); assert.strictEqual(S.left({ x: 6, y: 1, vx: 3, vy: 0, flag: 0 }), Infinity);
});
test('the easy driver makes mistakes, but always gets there without a crash', () => {
  let r = 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  TRACKS.forEach(t => { const T = R.parse(t), S = R.solve(T, 2); let sum = 0; for (let g = 0; g < 40; g++) { let s = R.begin(T), k = 0; while (!s.done) { const m = R.move(T, s, R.choose(T, S, s, rnd())); assert(!m.crash && ++k < 80, T.name); s = m.state; } sum += k; } assert(sum / 40 > S.best); console.log(`   ${T.name}: Cruiser takes about ${(sum / 40).toFixed(1)}`); });
});
console.log(`${n} tests passed`);
