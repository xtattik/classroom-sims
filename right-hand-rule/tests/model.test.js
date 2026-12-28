const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const H = require('../hand.js');
const D3 = require('../gl.js');

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= (tol || 1e-9), `${a} is not ${b}`);
const same = (a, b) => a.forEach((v, i) => near(v, b[i], 1e-6));
const det = b => M.dot(M.cross(b.x, b.y), b.z);

test('field formulas match the site worked examples', () => {
  near(M.wireB(5, 0.02), 5e-5, 1e-10);
  near(M.wireB(5, 0.04), 2.5e-5, 1e-10);
  near(M.solenoidB(400, 2, 0.25), 4.02e-3, 1e-5);
});

test('current towards you gives an anticlockwise field', () => {
  same(M.wireDir(M.DIRS.out, M.DIRS.right), M.DIRS.up);
  same(M.wireDir(M.DIRS.out, M.DIRS.up), M.DIRS.left);
  same(M.wireDir(M.DIRS.up, M.DIRS.right), M.DIRS.in);
});

test('the drawn hand is a right hand', () => {
  for (const grip of [0.1, 0.62]) {
    const s = H.skeleton(grip);
    // every finger goes round the thumb direction (+y) in the right-hand sense
    for (const f of s.fingers) for (let i = 0; i + 1 < f.length; i++) assert.ok(M.cross(f[i].slice(0, 3), f[i + 1].slice(0, 3))[1] > 0);
    // thumb direction = (the way the fingers leave the palm) x (the way the palm faces)
    const knuckle = s.fingers[1][0], leaving = M.norm([0, 0, knuckle[2] - s.wrist[2]]), palmFaces = [-1, 0, 0];
    const thumb = M.sub(s.thumb[3].slice(0, 3), s.thumb[0].slice(0, 3));
    assert.ok(M.dot(M.cross(leaving, palmFaces), thumb) > 0);
    assert.ok(thumb[1] > 0);
  }
});

test('turning the hand never mirrors it, and the camera does not either', () => {
  for (const d of Object.values(M.DIRS)) { const b = M.basis(d); near(det(b), 1, 1e-6); same(b.y, d); near(M.dot(b.y, b.z), 0, 1e-6); }
  for (const [yaw, pitch] of [[0, 0], [0.6, 0.4], [1.57, 0], [0, 1.54], [-2, -0.3]]) {
    const c = D3.camera({ yaw, pitch, dist: 10 });
    near(det({ x: c.right, y: c.up, z: c.back }), 1, 1e-6);
  }
  const c = D3.camera({ yaw: 0, pitch: 0, dist: 10 });
  assert.ok(D3.project(c, [1, 0, 0])[0] > 500, 'x is to the right');
  assert.ok(D3.project(c, [0, 1, 0])[1] < 320, 'y is up');
});

test('the hand surface builds within the size WebGL can index', () => {
  for (const [g, cell] of [[0.1, 0.04], [0.62, 0.045]]) {
    const m = H.mesh(g, cell), n = m.pos.length / 3;
    assert.ok(n > 3000 && n < 65536, String(n));
    assert.ok(m.idx.every(i => i < n));
    assert.ok([...m.pos, ...m.nor].every(Number.isFinite));
  }
});

test('coil field lines point along +x inside, matching the direction of circulation', () => {
  const wires = M.rings(6, 2, 0.6, 28);
  assert.ok(M.ringField(wires, [0, 0, 0])[0] > 0);
  assert.ok(M.ringField(wires, [0, 1.2, 0])[0] < 0, 'comes back the other way outside');
  for (const line of M.coilLines(6, 2, 0.6)) {
    assert.ok(line.length > 10);
    assert.ok(line.every(p => p.every(Number.isFinite)));
  }
});

test('quiz answers agree with the physics', () => {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let run = 0; run < 200; run++) {
    const list = M.quiz(rand);
    assert.strictEqual(list.length, 10);
    for (const q of list) {
      assert.ok(q.options.includes(q.answer), JSON.stringify(q));
      if (q.type === 'beside' || q.type === 'endon') assert.strictEqual(q.answer, M.dirName(M.wireDir(M.DIRS[q.current], M.DIRS[q.at])));
      if (q.type === 'findI') assert.strictEqual(q.field, M.dirName(M.wireDir(M.DIRS[q.answer], M.DIRS[q.at])));
      if (q.type === 'coil') {
        // current going up the front of a turn around the x axis
        const s = q.front === 'up' ? -1 : 1, wires = M.rings(1, 0, 1, 40);
        const bx = M.ringField(wires, [0, 0, 0])[0] * s;
        const front = M.cross([s, 0, 0], [0, 0, 1]);
        assert.strictEqual(front[1] > 0, q.front === 'up');
        assert.strictEqual(q.answer, bx > 0 ? 'right' : 'left');
      }
      if (q.type === 'loop') assert.strictEqual(q.answer, q.sense === 'anticlockwise' ? 'out' : 'in');
    }
  }
});

test('electromagnet: only iron and steel add much, and only steel holds on', () => {
  const n = k => M.clips(k, 40, 1);
  assert.ok(n('iron') > n('steel') && n('steel') > 5 * Math.max(1, n('air')));
  assert.strictEqual(n('copper'), n('air'));
  assert.ok(M.clips('iron', 80, 1) > n('iron'));
  assert.ok(M.kept('steel', n('steel')) > 0);
  assert.strictEqual(M.kept('iron', n('iron')), 0);
});
