// Right-Hand Rule Lab: the page.
(function () {
  'use strict';
  const M = window.GripModel, D3 = window.GL3D, H = window.GripHand, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { f, slide, label, say } = B;
  const $ = id => document.getElementById(id);
  const GOLD = '#ffd166', CYAN = '#7fd8ff', RED = '#ff6b6b', DIM = '#9fb4c6';
  const C = { wire: [0.83, 0.5, 0.3], cur: [1, 0.8, 0.3], field: [0.42, 0.8, 1], north: [0.95, 0.27, 0.3], white: [0.92, 0.94, 0.97], plane: [0.45, 0.62, 0.8], case: [0.55, 0.65, 0.76], batt: [0.2, 0.26, 0.34] };
  const head = t => text(t, 500, 30, 23, GOLD, 'center', 800);
  const UP = [0, 1, 0];

  // ---- 3D set-up ----------------------------------------------------------------------------------------
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const gl = D3.create(1000 * dpr, 640 * dpr);
  const cache = new Map();
  function mesh(key, make) {
    let m = cache.get(key);
    if (!m) {
      if (cache.size > 260) { cache.forEach((v, k) => { if (!k.startsWith('hand')) { gl.free(v); cache.delete(k); } }); }
      m = gl.mesh(make()); cache.set(key, m);
    }
    return m;
  }
  // the two hands: a tight grip for a wire and a wide one for a coil. Thumb and fingers are tinted to match their job.
  const raw = {};
  const GOLDT = [1, 0.74, 0.18], BLUET = [0.3, 0.66, 1], REDT = [1, 0.32, 0.32];
  function hand(kind, job) {
    return mesh(`hand-${kind}-${job}`, () => {
      const base = raw[kind] || (raw[kind] = H.mesh(kind === 'wide' ? 0.62 : 0.1, kind === 'wide' ? 0.045 : 0.04));
      const tint = job === 'wire' ? { 1: BLUET, 2: GOLDT } : { 1: GOLDT, 2: REDT };
      const col = new Float32Array(base.col);
      base.part.forEach((p, i) => { if (!tint[p]) return; const w = 0.06 + 0.82 * Math.pow(base.reach[i], 1.6); for (let k = 0; k < 3; k++) col[i * 3 + k] = col[i * 3 + k] * (1 - w) + tint[p][k] * w; });
      return { pos: base.pos, nor: base.nor, col, idx: base.idx };
    });
  }
  // where a point of the hand is once it has been placed
  const handPoint = (basis, at, s, p) => [0, 1, 2].map(i => at[i] + s * (basis.x[i] * p[0] + basis.y[i] * p[1] + basis.z[i] * p[2]));

  const VIEWS = { three: [0.55, 0.33], top: [0, 1.54], front: [0, 0], end: [Math.PI / 2, 0], reveal: [0.6, 0.38] };
  function viewer(name) { return { yaw: VIEWS[name][0], pitch: VIEWS[name][1], ty: VIEWS[name][0], tp: VIEWS[name][1], name }; }
  function aim(v, name) { v.name = name; v.ty = VIEWS[name][0]; v.tp = VIEWS[name][1]; }
  function ease(v, dt) { const k = Math.min(1, (dt || 0.016) * 6); v.yaw += (v.ty - v.yaw) * k; v.pitch += (v.tp - v.pitch) * k; }
  const lens = (v, o) => Object.assign({ yaw: v.yaw, pitch: v.pitch, dist: 12, fov: 29 }, o);
  function paint() { if (gl) G.ctx.drawImage(gl.canvas, 0, 0, 1000, 640); else head('This page needs a browser with 3D graphics (WebGL) switched on'); }
  function tag(t, p, colour, size) {
    const w = (size || 16) * 0.56 * t.length + 14, x = Math.max(w / 2 + 4, Math.min(996 - w / 2, p[0])), y = Math.max(56, Math.min(624, p[1]));
    box(x - w / 2, y - 13, w, 26, 8, 'rgba(8,18,30,.82)'); text(t, x, y, size || 16, colour, 'center', 700);
  }
  function symbol(x, y, out, r, colour) {
    dot(x, y, r, '#0b1726'); const c = G.ctx; c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = colour; c.lineWidth = 3; c.stroke();
    if (out) dot(x, y, r * 0.28, colour); else { const d = r * 0.55; line([[x - d, y - d], [x + d, y + d]], colour, 3); line([[x - d, y + d], [x + d, y - d]], colour, 3); }
  }
  const circle = (r, y, n) => Array.from({ length: (n || 72) + 1 }, (_, i) => { const a = 2 * Math.PI * i / (n || 72); return [r * Math.cos(a), y, r * Math.sin(a)]; });

  // a compass: a ring and a needle whose red end points along the field
  function compass(cam, at, dir) {
    gl.draw(mesh('c-ring', () => D3.tube(circle(0.26, 0, 36), 0.018, C.case, 6)), { at, alpha: 0.8 });
    const d = M.norm(dir), key = 'c-needle';
    const basis = M.basis(d);
    gl.draw(mesh(key, () => D3.merge([D3.cone([0, 0, 0], [0, 0.26, 0], 0.07, C.north, 10), D3.cone([0, 0, 0], [0, -0.26, 0], 0.07, C.white, 10)])), { at, basis });
  }

  // ---- straight wire ------------------------------------------------------------------------------------
  const CM = 0.3; // world units for each centimetre
  // o: { dir: +1 up or -1 down, I, r (cm), hand, lines, compass, current, labels, earth, probe }
  function wireScene(view, o, dt) {
    if (!gl) return paint();
    const d = [0, o.dir, 0];
    const cam = gl.begin(lens(view, { dist: 12 }));
    gl.draw(mesh('wire', () => D3.tube([[0, -2.75, 0], [0, 2.75, 0]], 0.075, C.wire, 14)), {});
    if (o.I > 0 || o.arrow) gl.draw(mesh('wire-arrow' + o.dir, () => D3.cone([0, 2.3 - 0.25 * o.dir, 0], [0, 2.3 + 0.25 * o.dir, 0], 0.2, C.cur, 18)), { glow: 0.2 });
    if (o.current && o.I > 0) {
      const ball = mesh('ball', () => D3.sphere([0, 0, 0], 0.11, C.cur, 8));
      const shift = ((G.clock * (0.15 + o.I * 0.09)) % 0.7) * o.dir;
      for (let y = -2.45; y <= 1.8; y += 0.7) gl.draw(ball, { at: [0, y + shift, 0], glow: 0.35 });
    }
    if (o.lines && o.I > 0) {
      const ring = (r, y, thick, fade, n) => {
        gl.draw(mesh(`ring${r}-${y}`, () => D3.tube(circle(r, y), thick, C.field, 8)), { glow: 0.45, alpha: fade });
        for (let i = 0; i < n; i++) {
          const a = 2 * Math.PI * (i + 0.3) / n, p = [r * Math.cos(a), y, r * Math.sin(a)], t = M.wireDir(d, [p[0], 0, p[2]]);
          gl.draw(mesh(`head${r}-${y}-${i}-${o.dir}`, () => D3.cone(M.sub(p, M.mul(t, 0.11)), M.add(p, M.mul(t, 0.14)), 0.085, C.field, 10)), { glow: 0.35, alpha: fade });
        }
      };
      ring(1 * CM, 1.2, 0.022, 1, 2); ring(2 * CM, 1.2, 0.022, 0.95, 3); ring(4 * CM, 1.2, 0.018, 0.8, 4); ring(7 * CM, 1.2, 0.015, 0.6, 5);
      ring(2 * CM, 2.15, 0.015, 0.65, 3);
      if (o.hand) ring(0.95, o.handY, 0.016, 0.7, 4);
    }
    if (o.compass) {
      [[1.05, 6, 0.2], [1.85, 8, 0]].forEach(([r, n, turn]) => {
        for (let i = 0; i < n; i++) {
          const a = 2 * Math.PI * i / n + turn, p = [r * Math.cos(a), 1.2, r * Math.sin(a)];
          const b = M.mul(M.wireDir(d, [p[0], 0, p[2]]), M.wireB(o.I, r / CM / 100));
          const total = o.earth ? M.add(b, [0, 0, -M.EARTH]) : o.I > 0 ? b : [0, 0, -1];
          compass(cam, p, total);
        }
      });
    }
    let probe = null;
    if (o.probe) {
      const a = 0.75, rr = o.r * CM, p = [rr * Math.cos(a), 1.2, rr * Math.sin(a)], t = M.wireDir(d, [p[0], 0, p[2]]);
      gl.draw(mesh('probe', () => D3.sphere([0, 0, 0], 0.1, C.white, 10)), { at: p });
      if (o.I > 0) {
        const size = Math.min(1.5, 0.25 + Math.sqrt(M.wireB(o.I, o.r / 100) / M.EARTH) * 0.45);
        gl.draw(mesh(`vec${o.r}-${o.dir}-${o.I}`, () => D3.arrow(p, M.add(p, M.mul(t, size)), 0.045, [1, 1, 1])), { glow: 0.5 });
      }
      probe = D3.project(cam, p);
      const foot = D3.project(cam, [0, 1.2, 0]); line([[foot[0], foot[1]], [probe[0], probe[1]]], '#ffffff66', 2, [5, 5]);
    }
    const basis = M.basis(d), at = [0, o.handY, 0], s = 1.05;
    if (o.hand) gl.draw(hand('tight', 'wire'), { basis, at, scale: s, alpha: view.name === 'top' ? 0.55 : undefined });
    paint();
    if (o.labels) {
      if ((o.I > 0 || o.arrow) && view.name !== 'top') { const p = D3.project(cam, [0, 2.45, 0]); tag('current I', [p[0] - 80, p[1]], GOLD); }
      if (o.hand && view.name !== 'top') {
        const tip = D3.project(cam, handPoint(basis, at, s, [0.3, 1.5, 0.15]));
        tag('right thumb: current', [tip[0] + 135, tip[1] + 6], GOLD);
        const fin = D3.project(cam, handPoint(basis, at, s, [-0.5, -0.6, 0]));
        tag('fingers curl: field', [fin[0] - 120, fin[1] + (o.dir > 0 ? 40 : -40)], CYAN);
      }
      if (probe) tag(o.I > 0 ? `B = ${f(M.wireB(o.I, o.r / 100) * 1e6, 1)} μT at ${o.r} cm` : 'no current: no field', [probe[0] + 110, probe[1] + 26], '#fff');
      if (o.compass && o.earth) { const n0 = D3.project(cam, [0, 1.2, -2.6]); tag('Earth’s north', [n0[0], n0[1]], RED, 14); }
    }
    if (view.name === 'top' && Math.abs(view.pitch - view.tp) < 0.05) {
      const c = D3.project(cam, [0, 2.75, 0]); symbol(c[0], c[1], o.dir > 0, 15, GOLD);
      tag(o.dir > 0 ? 'current coming out, towards you' : 'current going in, away from you', [c[0], 604], GOLD);
    }
  }
  const W = { dir: 1, I: 8, r: 4, earth: false, view: viewer('three'), got: {} };
  const wireNow = () => M.wireB(W.I, W.r / 100) * 1e6;
  const wGoals = B.goals([
    ['flip', '<b>Reverse the current</b> and watch the field circles.', () => W.dir < 0 && W.I > 0, 'Turn your hand over: thumb down, so the fingers (and the field) go round the other way.'],
    ['top', 'Look <b>from above</b> with the current coming <b>up towards you</b>.', () => W.view.name === 'top' && W.dir > 0 && W.I > 0, 'Current out of the page ⊙ gives an anticlockwise field.'],
    ['forty', 'Make the field at the white probe exactly <b>40 μT</b>.', () => Math.abs(wireNow() - 40) < 0.01, 'B = 2×10⁻⁷ × I ÷ r. Any pair with I ÷ r = 200 A/m works, such as 2 A at 1 cm or 10 A at 5 cm.'],
  ], W.got);
  const wSay = () => `At <b>${W.r} cm</b> the field is <b>${f(wireNow(), 1)} μT</b>. Earth’s field is about 50 μT.${W.I === 0 ? ' Turn the current up.' : ''}`;
  const wire = {
    draw(dt) {
      ease(W.view, dt);
      wireScene(W.view, { dir: W.dir, I: W.I, r: W.r, handY: -1.35, hand: G.on('hand'), lines: G.on('lines'), compass: G.on('compass'), current: G.on('current'), labels: G.on('labels'), earth: W.earth, probe: true }, dt);
      head('drag the picture to turn it');
    },
    side() {
      return `<h2>Straight wire</h2><p>Grip the wire with your <b>right</b> hand, thumb along the current. Your fingers curl the way the field goes.</p>
        <h3>Current</h3>${chips('dir', W.dir, [[1, 'Up the wire'], [-1, 'Down the wire']])}${slide('I', 'Size of current', W.I, 0, 20, 1, ' A')}${slide('r', 'Probe distance from the wire', W.r, 1, 7, 0.5, ' cm')}
        <h3>Look</h3>${chips('view', W.view.name, [['three', 'In 3D'], ['top', 'From above (end on)'], ['front', 'From the front']])}
        <h3>Compasses</h3>${chips('earth', W.earth ? 1 : 0, [[0, 'Wire’s field only'], [1, 'Add Earth’s field']])}<p class="small muted">Switch on <b>Compasses</b> under the picture to see them.</p>
        <div class="fb info" id="wSay">${wSay()}</div>${wGoals.html('you did all three', 'Circles round the wire, weaker further out, and they reverse with the current.')}`;
    },
    input(el) { W[el.id] = +el.value; label(el.id, el.value + (el.id === 'I' ? ' A' : ' cm')); say('wSay', wSay()); wGoals.check(); },
    click(d) {
      if (d.dir) W.dir = +d.dir; if (d.view) aim(W.view, d.view); if (d.earth !== undefined) { W.earth = d.earth === '1'; if (W.earth) window.Layers.set('compass', true); }
      if (d.again) wGoals.reset();
      wGoals.check();
    },
  };

  // ---- loop and solenoid --------------------------------------------------------------------------------
  const RC = 0.62;
  const lenWorld = L => Math.max(1.2, Math.min(4.6, L * 0.125));
  const turnsShown = o => (o.shape === 'loop' ? 1 : Math.max(4, Math.min(14, Math.round(o.N / 60))));
  // current running along the drawn helix from left to right circulates so that north is on the right
  function helix(turns, len, R) {
    if (turns === 1) return circle(R, 0, 96).map(p => [0, p[0], p[2]]);
    const n = turns * 40;
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = 2 * Math.PI * turns * t; return [-len / 2 + len * t, R * Math.cos(a), R * Math.sin(a)]; });
  }
  const lineCache = {};
  function linesFor(turns, len, R) { const k = `${turns}-${len.toFixed(2)}-${R}`; return lineCache[k] || (lineCache[k] = M.coilLines(turns, len, R)); }
  // o: { shape, north: +1 right or -1 left, N, I, L, hand, lines, compass, current, labels }
  function coilScene(view, o) {
    if (!gl) return paint();
    const turns = turnsShown(o), len = turns === 1 ? 0 : lenWorld(o.L), R = turns === 1 ? 0.85 : RC, s = o.north;
    const endOn = view.name === 'end';
    const cam = gl.begin(lens(view, { dist: 12.5, target: [0, -0.25, 0] }));
    const key = `${turns}-${len.toFixed(2)}`;
    const path = helix(turns, len, R);
    const ends = turns === 1 ? [[-0.1, -R, 0], [0.1, -R, 0]] : [path[0], path[path.length - 1]];
    gl.draw(mesh('coil' + key, () => D3.tube(path, 0.055, C.wire, 8)), {});
    ends.forEach((p, i) => gl.draw(mesh(`lead${key}-${i}`, () => D3.tube([p, [p[0], -2.35, 0], [i ? 0.45 : -0.45, -2.35, 0]], 0.04, C.wire, 8)), {}));
    gl.draw(mesh('battery', () => D3.tube([[-0.42, -2.35, 0], [0.42, -2.35, 0]], 0.2, C.batt, 18)), {});
    if (o.current && o.I > 0) {
      const ball = mesh('ball-s', () => D3.sphere([0, 0, 0], 0.085, C.cur, 8));
      const count = Math.max(8, turns * 4), shift = (G.clock * (0.3 + o.I * 0.25) / count) % (1 / count);
      for (let i = 0; i < count; i++) { let t = i / count + shift; if (s < 0) t = 1 - t; const x = t * (path.length - 1), a = Math.floor(x), p = path[a], q = path[Math.min(path.length - 1, a + 1)]; gl.draw(ball, { at: M.add(p, M.mul(M.sub(q, p), x - a)), glow: 0.4 }); }
    }
    if (o.lines && o.I > 0 && !endOn) {
      linesFor(turns, len, R).forEach((pts, i) => {
        const planes = i === 0 ? [0] : [0, Math.PI / 2];
        planes.forEach(a => {
          const thin = pts.filter((_, j) => j % 3 === 0 || j === pts.length - 1).map(p => M.rotX(p, a));
          const faint = a ? 0.32 : 0.95;
          gl.draw(mesh(`fl${key}-${i}-${a}`, () => D3.tube(thin, 0.018, C.field, 6)), { glow: 0.45, alpha: faint });
          [0.5, 0.12, 0.88].forEach((frac, n) => {
            if (n && thin.length < 40) return;
            const j = Math.max(1, Math.min(thin.length - 2, Math.round(frac * (thin.length - 1)))), t = M.mul(M.norm(M.sub(thin[j + 1], thin[j - 1])), s);
            gl.draw(mesh(`fh${key}-${i}-${a}-${n}-${s}`, () => D3.cone(M.sub(thin[j], M.mul(t, 0.11)), M.add(thin[j], M.mul(t, 0.13)), 0.08, C.field, 10)), { glow: 0.4, alpha: faint });
          });
        });
      });
    }
    if (o.compass && !endOn) {
      const wires = M.rings(turns, len, R, 28), half = len / 2;
      [[-half - 1.3, 0, 0], [half + 1.3, 0, 0], [0, R + 0.75, 0], [-half - 0.6, R + 0.6, 0], [half + 0.6, R + 0.6, 0], [0, 0, 0]].forEach(p => compass(cam, p, o.I > 0 ? M.mul(M.ringField(wires, p), s) : [0, 0, -1]));
    }
    const basis = M.basis([s, 0, 0]), hs = (R + 0.06) / 0.62, at = [0, 0, 0];
    if (o.hand) gl.draw(hand('wide', 'coil'), { basis, at, scale: hs, alpha: endOn ? 0.55 : o.lines ? 0.66 : 0.9 });
    paint();
    if (o.labels) {
      const out = len / 2 + 0.55, pn = D3.project(cam, [s * out, 0, 0]), ps = D3.project(cam, [-s * out, 0, 0]);
      if (o.I > 0 && !(view.name === 'end' && Math.abs(view.yaw - view.ty) < 0.1)) [[pn, 'N', '#d63b46'], [ps, 'S', '#2f6fd0']].forEach(([p, t, c]) => { box(p[0] - 18, p[1] - 62, 36, 36, 8, c); text(t, p[0], p[1] - 44, 24, '#fff', 'center', 800); });
      if (o.hand && view.name !== 'end') {
        const tip = D3.project(cam, handPoint(basis, at, hs, [0.6, 1.55, 0.15]));
        tag('right thumb: north', [tip[0] + s * 60, tip[1] - 28], RED);
        const fin = D3.project(cam, handPoint(basis, at, hs, [-0.9, -0.5, 0]));
        const at2 = [fin[0] - s * 70, Math.max(84, fin[1] - 96)];
        line([[fin[0], fin[1]], at2], GOLD + '99', 2); tag('fingers: the current', at2, GOLD);
      }
      const bat = D3.project(cam, [s > 0 ? -0.62 : 0.62, -2.35, 0]), bm = D3.project(cam, [s > 0 ? 0.62 : -0.62, -2.35, 0]);
      tag('+', bat, GOLD, 20); tag('−', bm, DIM, 20);
    }
    if (view.name === 'end' && Math.abs(view.yaw - view.ty) < 0.05) {
      // a big curved arrow around the coil, the way the current goes as seen from here
      const c = D3.project(cam, [0, 0, 0]), edge = D3.project(cam, [0, R, 0]), r = Math.abs(c[1] - edge[1]) + 30, k = G.ctx;
      if (o.I > 0) {
        k.beginPath(); k.arc(c[0], c[1], r, -2.4, 1.6, false); k.strokeStyle = GOLD; k.lineWidth = 7; k.stroke();
        // screen angles grow clockwise, so anticlockwise points the head at the start of the arc
        const a = s > 0 ? -2.4 : 1.6, way = s > 0 ? -1 : 1, x = c[0] + r * Math.cos(a), y = c[1] + r * Math.sin(a), tx = -Math.sin(a) * way, ty = Math.cos(a) * way;
        k.beginPath(); k.moveTo(x + tx * 26, y + ty * 26); k.lineTo(x - ty * 15, y + tx * 15); k.lineTo(x + ty * 15, y - tx * 15); k.closePath(); k.fillStyle = GOLD; k.fill();
      }
      tag(s > 0 ? 'looking at the north end: current goes anticlockwise' : 'looking at the south end: current goes clockwise', [500, 604], GOLD, 17);
    }
  }
  const S = { shape: 'solenoid', north: 1, N: 400, I: 2, L: 20, view: viewer('three'), got: {} };
  const coilB = () => M.solenoidB(S.shape === 'loop' ? 1 : S.N, S.I, S.L / 100) * 1000;
  const sGoals = B.goals([
    ['swap', 'Put the <b>north pole on the left</b>.', () => S.north < 0 && S.I > 0, 'Reverse the current and the fingers go round the other way, so the thumb (north) points the other way.'],
    ['ten', 'Make at least <b>10 mT</b> inside a solenoid using <b>2 A or less</b>.', () => S.shape === 'solenoid' && S.I <= 2 && coilB() >= 10, 'Without more current, you need more turns in each metre.'],
    ['end', 'Look <b>end on at the north pole</b> and see which way the current goes.', () => S.view.name === 'end' && S.north > 0 && S.I > 0, 'Anticlockwise at the north end, clockwise at the south end.'],
  ], S.got);
  const sSay = () => (S.shape === 'loop' ? 'A single loop: the field goes straight through the middle. It acts like a very short, flat magnet. <code>B = μ₀NI/L</code> is for a long solenoid, so it does not apply to one loop.'
    : `Inside: <b>B = μ₀NI/L = ${f(coilB(), 2)} mT</b>, about ${Math.round(coilB() / 0.05)} times Earth’s field. ${S.N} turns over ${S.L} cm is <b>${Math.round(S.N / (S.L / 100))} turns per metre</b>.`);
  const coil = {
    draw(dt) {
      ease(S.view, dt);
      coilScene(S.view, { shape: S.shape, north: S.north, N: S.N, I: S.I, L: S.L, hand: G.on('hand'), lines: G.on('lines'), compass: G.on('compass'), current: G.on('current'), labels: G.on('labels') });
      head(S.shape === 'loop' ? 'one loop of wire' : 'a solenoid: many loops in a row');
    },
    side() {
      return `<h2>Loop and solenoid</h2><p>Curl your right fingers around the coil the way the current flows. Your thumb points to the <b>north</b> end.</p>
        ${chips('shape', S.shape, [['loop', 'One loop'], ['solenoid', 'Solenoid']])}<h3>Current</h3>${chips('north', S.north, [[1, 'Front of turns goes down'], [-1, 'Front of turns goes up']])}${slide('I', 'Size of current', S.I, 0, 5, 0.5, ' A')}${S.shape === 'solenoid' ? slide('N', 'Number of turns', S.N, 100, 1000, 50, '') + slide('L', 'Length of coil', S.L, 10, 35, 5, ' cm') : ''}
        <h3>Look</h3>${chips('view', S.view.name, [['three', 'In 3D'], ['front', 'From the front'], ['end', 'End on, from the right']])}
        <div class="fb info" id="sSay">${sSay()}</div><p class="small muted">The picture shows fewer turns than the real coil so that you can see between them.</p>${sGoals.html('you did all three', 'Uniform and strong inside, like a bar magnet outside.')}`;
    },
    input(el) { S[el.id] = +el.value; label(el.id, el.value + ({ I: ' A', N: '', L: ' cm' })[el.id]); say('sSay', sSay()); sGoals.check(); },
    click(d) { if (d.shape) S.shape = d.shape; if (d.north) S.north = +d.north; if (d.view) aim(S.view, d.view); if (d.again) sGoals.reset(); sGoals.check(); },
  };

  // ---- electromagnet --------------------------------------------------------------------------------
  const E = { core: 'air', turns: 40, amps: 1, on: false, most: 0, data: [], got: {}, crane: null, fall: 0 };
  const push = () => E.turns * E.amps;
  const holding = () => (E.on ? M.clips(E.core, E.turns, E.amps) : M.kept(E.core, E.most));
  function magnetDraw(dt) {
    const c = G.ctx, n = holding();
    box(16, 56, 968, 568, 10, '#16283a');
    const colour = { air: null, wood: '#b07c46', aluminium: '#cfd6dd', copper: '#d0804f', steel: '#7f8b97', iron: '#59636e' }[E.core];
    if (colour) { box(150, 200, 660, 56, 10, colour); box(806, 204, 30, 48, 14, colour); } else { c.strokeStyle = '#56708a'; c.setLineDash([6, 8]); c.strokeRect(250, 200, 420, 56); c.setLineDash([]); }
    const loops = Math.round(E.turns / 4);
    for (let i = 0; i < loops; i++) { const x = 270 + i * (320 / Math.max(1, loops - 1)); c.strokeStyle = '#d98a55'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, 228, 11, 44, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); }
    line([[270, 184], [270, 130], [400, 130]], '#d98a55', 5); line([[590, 272], [630, 290], [630, 130], [560, 130]], '#d98a55', 5);
    box(400, 106, 100, 48, 8, '#33475c'); text(`${f(E.amps, 2)} A`, 450, 130, 20, '#fff', 'center', 800);
    dot(512, 130, 6, '#dbe7f2'); line([[512, 130], E.on ? [560, 130] : [552, 100]], '#dbe7f2', 5); text(E.on ? 'switch closed' : 'switch open', 535, 82, 15, E.on ? '#7dffb0' : DIM);
    text(`${E.turns} turns`, 200, 130, 20, '#fff', 'center', 700); text(M.CORES[E.core].name, 200, 300, 18, DIM, 'center', 700);
    // paperclips: up to six chains hanging from the right-hand end
    const clip = (x, y, tilt) => { c.save(); c.translate(x, y); c.rotate(tilt); c.strokeStyle = '#e8eef4'; c.lineWidth = 3; c.beginPath(); c.roundRect(-7, 0, 14, 36, 7); c.stroke(); c.beginPath(); c.roundRect(-3, 7, 6, 23, 3); c.stroke(); c.restore(); };
    E.fall = Math.min(1, E.fall + dt * 2);
    for (let i = 0; i < n; i++) { const chain = i % 6, link = Math.floor(i / 6); clip(690 + chain * 24 + Math.sin(chain * 3 + link) * 2 * link, 256 + link * 31, (chain - 2.5) * 0.04); }
    box(640, 540, 180, 30, 8, '#33475c'); for (let i = 0; i < 30 - n; i++) clip(652 + (i % 15) * 11, 532 - Math.floor(i / 15) * 8, 1.57 + Math.sin(i) * 0.4);
    box(60, 420, 420, 130, 10, '#0b1726'); text('paperclips held', 270, 448, 18, DIM); text(String(n), 270, 505, 64, GOLD, 'center', 800);
  }
  const same = (a, b) => a.turns === b.turns && a.amps === b.amps;
  const eGoals = B.goals([
    ['cores', 'Test <b>all six</b> choices of core with the <b>same</b> turns and current.', () => E.data.some(a => new Set(E.data.filter(b => same(a, b)).map(b => b.core)).size === 6), 'Only the steel and iron cores add much. Wood, aluminium and copper are no better than air.'],
    ['turns', 'With one core and current, record a result, then <b>double the turns</b>.', () => E.data.some(a => a.n > 0 && E.data.some(b => b.core === a.core && b.amps === a.amps && b.turns === 2 * a.turns && b.n > a.n)), 'More turns (or more current) makes a stronger electromagnet.'],
    ['off', '<b>Switch off</b> after a strong pull, with a <b>steel</b> core.', () => !E.on && E.core === 'steel' && holding() > 0, 'Steel stays partly magnetised. Soft iron lets go, which is why it is used where a magnet must switch off.'],
    ['crane', 'Answer the scrapyard question.', () => E.crane === 'iron', 'Strong when on, and drops the load when off.'],
  ], E.got);
  const PERM = '<table class="t"><tr><th>Material</th><th>Relative permeability (typical)</th></tr><tr><td>Air, wood</td><td>1</td></tr><tr><td>Aluminium</td><td>1.00002</td></tr><tr><td>Copper</td><td>0.99999</td></tr><tr><td>Steel (many types)</td><td>100 to 1000</td></tr><tr><td>Soft iron</td><td>1000 to 5000</td></tr></table><p class="small muted">Values vary a lot with the exact material and how strong the field is. Check them in your own sources.</p>';
  const magnet = {
    draw(dt) { magnetDraw(dt || 0); head('what makes an electromagnet stronger?'); },
    side() {
      return `<h2>Electromagnet</h2><p>Change one thing at a time, switch on and count the clips.</p><h3>Core inside the coil</h3>${chips('core', E.core, Object.keys(M.CORES).map(k => [k, M.CORES[k].name]))}${slide('turns', 'Turns of wire', E.turns, 10, 80, 10, '')}${slide('amps', 'Current', E.amps, 0.5, 2, 0.5, ' A')}
        ${row(btn('data-switch="1"', E.on ? 'Switch off' : 'Switch on'), btn('data-record="1"', 'Record', true, !E.on), btn('data-clear="1"', 'Clear table', true))}
        ${E.data.length ? `<table class="t"><tr><th>Core</th><th>Turns</th><th>A</th><th>Clips</th></tr>${E.data.slice(-8).map(d => `<tr><td>${M.CORES[d.core].name}</td><td>${d.turns}</td><td>${d.amps}</td><td>${d.n}</td></tr>`).join('')}</table>` : ''}
        <p class="small muted">These are model numbers to show the pattern. Your own counts will be different.</p>
        <h3>Scrapyard crane: which core should it have?</h3>${chips('crane', E.crane, [['copper', 'Copper'], ['steel', 'Steel'], ['iron', 'Soft iron']])}${E.crane ? fb(E.crane === 'iron' ? 'good' : 'bad', E.crane === 'iron' ? 'Yes. It makes a strong magnet and drops the car when you switch off.' : E.crane === 'steel' ? 'Steel would hold on to some of the scrap after switching off.' : 'Copper conducts well, but it does not strengthen the field. Test it.') : ''}
        <details><summary><b>Research data: core materials</b></summary>${PERM}</details>${eGoals.html('you investigated the electromagnet', 'Turns, current and core material all matter.')}`;
    },
    input(el) { E[el.id] = +el.value; label(el.id, el.value + (el.id === 'amps' ? ' A' : '')); if (E.on) E.most = Math.max(E.most, M.clips(E.core, E.turns, E.amps)); },
    click(d) {
      if (d.core && d.core !== E.core) { E.core = d.core; E.on = false; E.most = 0; }
      if (d.switch) { E.on = !E.on; }
      if (E.on) E.most = Math.max(d.switch ? 0 : E.most, M.clips(E.core, E.turns, E.amps));
      if (d.record && E.on && !E.data.some(x => x.core === E.core && same(x, E))) E.data.push({ core: E.core, turns: E.turns, amps: E.amps, n: holding() });
      if (d.clear) E.data = [];
      if (d.crane) E.crane = d.crane;
      if (d.again) { eGoals.reset(); E.data = []; E.crane = null; E.on = false; E.most = 0; }
      eGoals.check();
    },
  };

  // ---- which way? -----------------------------------------------------------------------------------
  const Z = { list: M.quiz(Math.random), i: 0, pick: null, shown: false, first: 0, done: false, view: viewer('front') };
  const load = i => { Object.assign(Z, { i, pick: null, shown: false }); Z.view = viewer('front'); };
  const flatName = k => M.NAMES[k];
  const QTEXT = {
    beside: q => ['A wire in the page', `The current flows <b>${flatName(q.current)}</b>. Point P is beside the wire.`, 'At P, the magnetic field points…'],
    endon: q => ['A wire pointing at you', `You look straight along a wire. The current flows <b>${flatName(q.current)}</b>.`, 'At P, the magnetic field points…'],
    findI: q => ['Work backwards', `At point P the field points <b>${flatName(q.field)}</b>.`, 'Which way is the current in the wire?'],
    coil: q => ['Which end is north?', `A solenoid. On the side facing you, the current goes <b>${q.front === 'up' ? 'up' : 'down'}</b> each turn.`, 'Which end is the north pole?'],
    loop: q => ['Through the loop', `A loop faces you. The current goes <b>${q.sense}</b>.`, 'In the middle of the loop, the field points…'],
  };
  const LABELS = q => q.options.map(k => [k, q.type === 'coil' ? (k === 'left' ? 'The left end' : 'The right end') : M.NAMES[k].replace(/^./, c => c.toUpperCase())]);
  const explain = q => ({
    beside: `Thumb ${flatName(q.current)}, fingers wrap round the wire. On the side ${({ left: 'to the left', right: 'to the right', up: 'above', down: 'below' })[q.at]} of it they go <b>${flatName(q.answer)}</b>.`,
    endon: `Thumb ${q.current === 'out' ? 'towards you' : 'away from you'}: the field goes <b>${q.current === 'out' ? 'anticlockwise' : 'clockwise'}</b>. At P that is <b>${flatName(q.answer)}</b>.`,
    findI: `Point your fingers so that they go ${flatName(q.field)} at P. Your thumb then points <b>${flatName(q.answer)}</b>.`,
    coil: `Curl your fingers so that they go ${q.front} across the front. Your thumb points to the <b>${q.answer}</b> end: north.`,
    loop: `Curl your fingers ${q.sense}. Your thumb points <b>${flatName(q.answer)}</b>.`,
  })[q.type];
  function quizDraw() {
    if (!gl) return paint();
    const q = Z.list[Z.i], v = Z.view, show = Z.shown;
    const cam = gl.begin(lens(v, { dist: 40, fov: 8.6 }));
    let symbols = [], arrows = [], pAt = null, tags = [];
    if (q.type === 'beside' || q.type === 'endon' || q.type === 'findI') {
      const along = q.type === 'endon' ? M.DIRS[q.current] : M.DIRS[q.current], a = M.mul(along, 2.6), wireKey = q.current;
      gl.draw(mesh('qw' + wireKey, () => D3.tube([M.mul(a, -1), a], 0.09, C.wire, 14)), {});
      if (q.type !== 'endon' && (q.type !== 'findI' || show)) gl.draw(mesh('qa' + wireKey, () => D3.cone(M.mul(along, 1.6), M.mul(along, 2.15), 0.22, C.cur, 16)), { glow: 0.2 });
      pAt = M.mul(M.DIRS[q.at], 1.55);
      gl.draw(mesh('probe', () => D3.sphere([0, 0, 0], 0.1, C.white, 10)), { at: pAt });
      if (show) {
        // the field circle through P
        const u = M.DIRS[q.at], w = M.wireDir(along, u);
        const pts = Array.from({ length: 73 }, (_, i) => { const t = 2 * Math.PI * i / 72; return M.add(M.mul(u, 1.55 * Math.cos(t)), M.mul(w, 1.55 * Math.sin(t))); });
        gl.draw(mesh(`qc${q.current}${q.at}`, () => D3.tube(pts, 0.024, C.field, 8)), { glow: 0.45 });
        [0, 24, 48].forEach(i => { const t = M.wireDir(along, M.norm(pts[i])); gl.draw(mesh(`qh${q.current}${q.at}${i}`, () => D3.cone(M.sub(pts[i], M.mul(t, 0.14)), M.add(pts[i], M.mul(t, 0.2)), 0.12, C.field, 12)), { glow: 0.35 }); });
        const hy = M.mul(along, -0.55);
        gl.draw(hand('tight', 'wire'), { basis: M.basis(along), at: hy, scale: 0.95, alpha: 0.92 });
      }
    } else if (q.type === 'coil') {
      const north = q.front === 'up' ? -1 : 1, path = helix(5, 3, 0.75);
      gl.draw(mesh('qcoil', () => D3.tube(path, 0.075, C.wire, 8)), {});
      for (let i = 0; i < 5; i++) { const x = -1.5 + 3 * (i + 0.25) / 5; arrows.push([[x, 0, 0.78], q.front === 'up' ? 1 : -1]); }
      if (show) gl.draw(hand('wide', 'coil'), { basis: M.basis([north, 0, 0]), scale: 1.3, alpha: 0.6 });
    } else {
      const R = 1.25, s = q.sense === 'anticlockwise' ? 1 : -1, pts = circle(R, 0, 96).map(p => [p[0], p[2], 0]);
      gl.draw(mesh('qloop', () => D3.tube(pts, 0.085, C.wire, 12)), {});
      [0, 90, 180, 270].forEach(deg => { const a = deg * Math.PI / 180, p = [R * Math.cos(a), R * Math.sin(a), 0], t = [-Math.sin(a) * s, Math.cos(a) * s, 0]; gl.draw(mesh(`ql${deg}${s}`, () => D3.cone(M.sub(p, M.mul(t, 0.22)), M.add(p, M.mul(t, 0.28)), 0.2, C.cur, 14)), { glow: 0.2 }); });
      if (show) gl.draw(hand('wide', 'coil'), { basis: M.basis([0, 0, s]), scale: (R - 0.02) / 0.62, alpha: 0.75 });
    }
    paint();
    if (pAt) { const p = D3.project(cam, pAt); tag('P', [p[0] + 24, p[1] - 22], '#fff', 20); if (q.type === 'findI' && !show) symbol(p[0], p[1], q.field === 'out', 16, CYAN); }
    if (q.type === 'endon' && !show) { const c = D3.project(cam, [0, 0, 0]); symbol(c[0], c[1], q.current === 'out', 24, GOLD); }
    arrows.forEach(([p, d]) => { const a = D3.project(cam, p); line([[a[0], a[1] + 34 * d], [a[0], a[1] - 34 * d]], GOLD, 7); line([[a[0] - 12, a[1] - 20 * d], [a[0], a[1] - 38 * d], [a[0] + 12, a[1] - 20 * d]], GOLD, 7); });
    if (q.type === 'coil') {
      const north = q.front === 'up' ? 'left' : 'right';
      [['left', -2.2], ['right', 2.2]].forEach(([end, x]) => {
        const p = D3.project(cam, [x, 0, 0]);
        if (!show) { tag(`${end} end`, p, '#fff', 20); return; }
        box(p[0] - 20, p[1] - 20, 40, 40, 8, end === north ? '#d63b46' : '#2f6fd0'); text(end === north ? 'N' : 'S', p[0], p[1], 26, '#fff', 'center', 800);
      });
    }
    head(show ? 'your right hand, turned to fit' : 'picture your right hand, then answer');
  }
  const which = {
    draw(dt) { ease(Z.view, dt); if (Z.done) { wireScene(Z.view, { dir: 1, I: 8, r: 4, handY: -1.35, hand: true, lines: true, current: true, labels: false }, dt); return; } quizDraw(); },
    side() {
      if (Z.done) return `<h2>Which way?</h2>${G.finished('you used your right hand ten times', `${Z.first} of ${Z.list.length} right on the first try.`)}${row(btn('data-mode="solve"', 'Next: calculate'))}`;
      const q = Z.list[Z.i], [title, story, ask] = QTEXT[q.type](q), ok = Z.pick === q.answer;
      return `<p class="small muted">Question ${Z.i + 1} of ${Z.list.length}</p><h2>${title}</h2><p>${story}</p><h3>${ask}</h3>${chips('ans', Z.pick, LABELS(q), { stack: true, off: ok })}
        ${Z.pick ? fb(ok ? 'good' : 'bad', (ok ? 'Correct. ' : 'Not that way. Look at the hand, turn the picture, then try again. ') + (ok ? explain(q) : '')) : '<p class="small muted">Use your own right hand first. The 3D hand appears when you answer.</p>'}
        ${Z.pick ? row(btn('data-flat="1"', Z.view.name === 'front' ? 'Turn to 3D' : 'Back to flat view', true)) : ''}${ok ? row(btn('data-nq="1"', Z.i < Z.list.length - 1 ? 'Next question' : 'Finish')) : ''}`;
    },
    click(d) {
      const q = Z.list[Z.i];
      if (d.ans) { if (!Z.pick && d.ans === q.answer) Z.first++; Z.pick = d.ans; Z.shown = true; aim(Z.view, 'reveal'); }
      if (d.flat) aim(Z.view, Z.view.name === 'front' ? 'reveal' : 'front');
      if (d.nq) { if (Z.i < Z.list.length - 1) load(Z.i + 1); else { Z.done = true; Z.view = viewer('three'); } }
      if (d.again) { Object.assign(Z, { list: M.quiz(Math.random), first: 0, done: false }); load(0); }
    },
  };

  // ---- walkthrough ----------------------------------------------------------------------------------
  const still = viewer('three'), above = viewer('top');
  const demo = o => Object.assign({ dir: 1, I: 8, r: 4, handY: -1.35, hand: false, lines: true, current: true, labels: true }, o);
  const steps = [
    { t: 'A current makes a magnetic field', p: '<p>Run a current through a wire and compasses nearby turn. The wire is now surrounded by a <b>magnetic field</b>.</p><p>The field lines are <b>circles</b> around the wire. The red end of each compass points along the field.</p><p>Drag the picture to look around it.</p>', fig: () => { wireScene(still, demo({ compass: true })); head('current up the wire'); }, ask: ['The field lines around a straight wire are…', ['lines running along the wire', 'circles around the wire', 'lines pointing out from the wire'], 1, 'Every line is a closed circle centred on the wire.'] },
    { t: 'The right-hand grip rule', p: '<p>Pretend to grip the wire with your <b>right</b> hand.</p><p><b>Thumb</b> (gold): along the current.<br><b>Fingers</b> (blue): curl the way the field goes.</p><p>The current here is <b>conventional current</b>, from + to −. Electrons drift the other way.</p>', fig: () => { wireScene(still, demo({ hand: true })); head('try it with your own hand now'); }, ask: ['If the current flows down instead, the field circles…', ['go round the other way', 'stay the same', 'disappear'], 0, 'Turn your thumb down and your fingers curl the opposite way.'] },
    { t: 'Flat diagrams: ⊙ and ⊗', p: '<p>On paper you often look straight along the wire.</p><p>⊙ a dot: current <b>coming towards you</b> (the tip of an arrow).<br>⊗ a cross: current <b>going away</b> (the tail feathers).</p><p>Thumb towards your own face: your fingers go <b>anticlockwise</b>.</p>', fig: () => { wireScene(above, demo({})); head('looking down the wire'); }, ask: ['A wire shows ⊗. The field around it is…', ['anticlockwise', 'clockwise'], 1, 'Thumb into the page, fingers go clockwise.'] },
    { t: 'Coil the wire up', p: '<p>Wind the wire into a <b>solenoid</b>. The circles from every turn add up.</p><p>Inside, the field is strong and even. Outside, it looks like a <b>bar magnet</b>.</p><p>Now your <b>fingers</b> follow the current and your <b>thumb</b> points to the <b>north</b> end. The two jobs swap.</p>', fig: () => { coilScene(still, { shape: 'solenoid', north: 1, N: 400, I: 2, L: 20, hand: true, lines: true, current: true, labels: true }); head('a solenoid is an electromagnet'); }, ask: ['For a coil, your thumb shows…', ['the current', 'the north end', 'the electrons'], 1, 'Fingers follow the current around; the thumb finds north.'] },
    { t: 'How strong?', p: '<p>Near a long straight wire:</p><p><code>B = μ₀I / 2πr</code></p><p>Inside a long solenoid:</p><p><code>B = μ₀NI / L</code></p><p>B is in teslas (T), and μ₀ = 4π×10⁻⁷ N A⁻².</p><p><b>Think of it like this:</b> a wire’s field is like the warmth from a long heater bar: strongest close to it, fading as you step back.</p>', fig: () => { wireScene(still, demo({ probe: true })); head('further out, weaker field'); }, ask: ['Twice as far from a long wire, the field is…', ['a half', 'a quarter', 'the same'], 0, 'B is divided by r, not r².'] },
  ];

  // ---- calculate ------------------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, draw) => Object.assign(o, { draw });
  const wpic = (I, rcm) => () => wireScene(still, demo({ I, r: rcm, probe: true, labels: false, hand: true }));
  const spic = (N, I, L) => () => coilScene(still, { shape: 'solenoid', north: 1, N, I, L, lines: true, current: true, labels: true });
  const make = [
    r => { const [I, d] = pick(r, [[5, 2], [8, 4], [12, 3], [15, 5], [6, 1]]); const a = M.wireB(I, d / 100) * 1e6; return q({ title: 'Near a wire', story: `A long straight wire carries ${I} A.`, ask: `What is the field ${d} cm from it, in μT?`, answer: a, unit: 'μT', tol: a * 0.02, tip: 'Change cm to m first. B = 2×10⁻⁷ × I ÷ r, then 1 T = 1 000 000 μT.', work: `B = 2×10⁻⁷ × ${I} ÷ ${d / 100} = ${f(a, 1)} μT.` }, wpic(I, d)); },
    r => { const [d, k] = pick(r, [[2, 3], [1, 4], [3, 2], [1.5, 4]]); const b = pick(r, [60, 80, 120]); return q({ title: 'Step back', story: `The field ${d} cm from a long wire is ${b} μT.`, ask: `What is it ${d * k} cm from the wire?`, answer: b / k, unit: 'μT', tol: 0.6, tip: 'B is proportional to 1/r. No squares.', work: `${k} times as far, so ${b} ÷ ${k} = ${f(b / k, 1)} μT.` }, wpic(8, Math.min(7, d * k))); },
    r => { const [I, d] = pick(r, [[10, 2], [5, 2.5], [12, 4], [4, 1]]); const b = M.wireB(I, d / 100) * 1e6; return q({ title: 'Find the current', story: `A compass team measures ${f(b, 0)} μT at ${d} cm from a long wire.`, ask: 'What current is in the wire?', answer: I, unit: 'A', tol: 0.15, tip: 'Rearrange: I = 2πrB ÷ μ₀, or I = B × r ÷ (2×10⁻⁷).', work: `I = ${f(b, 0)}×10⁻⁶ × ${d / 100} ÷ 2×10⁻⁷ = ${f(I, 2)} A.` }, wpic(I, d)); },
    r => { const [N, I, L] = pick(r, [[400, 2, 25], [600, 1.5, 30], [250, 4, 20], [500, 3, 15]]); const b = M.solenoidB(N, I, L / 100) * 1000; return q({ title: 'Inside a solenoid', story: `A solenoid has ${N} turns over ${L} cm and carries ${I} A.`, ask: 'What is the field inside, in mT?', answer: b, unit: 'mT', tol: b * 0.02, tip: 'B = μ₀NI/L with L in metres. 1 T = 1000 mT.', work: `4π×10⁻⁷ × ${N} × ${I} ÷ ${L / 100} = ${f(b, 2)} mT.` }, spic(N, I, L)); },
    r => { const [b, I, L] = pick(r, [[5, 2.5, 20], [8, 2, 25], [6, 3, 30], [4, 1.5, 15]]); const n = b / 1000 * L / 100 / (M.MU0 * I); return q({ title: 'How many turns?', story: `You need ${b} mT inside a solenoid ${L} cm long, using ${I} A.`, ask: 'How many turns?', answer: n, unit: 'turns', tol: Math.max(4, n * 0.02), tip: 'N = BL ÷ (μ₀I). Use teslas and metres.', work: `N = ${b / 1000} × ${L / 100} ÷ (4π×10⁻⁷ × ${I}) = ${Math.round(n)} turns.` }, spic(Math.round(n), I, L)); },
    r => { const k = pick(r, [[2, 2, 4], [3, 2, 6], [2, 3, 6], [3, 3, 9]]); return q({ title: 'Change two things', story: `You make the current ${k[0]} times bigger and squash the same turns into 1/${k[1]} of the length.`, ask: 'The field inside is how many times stronger?', answer: k[2], unit: 'times', tol: 0.01, tip: 'B is proportional to I and to 1/L. Multiply the two changes.', work: `${k[0]} × ${k[1]} = ${k[2]} times.` }, spic(200 * k[1], 2, 30 / k[1])); },
  ];
  const worked = [
    { t: '1. Which formula?', p: '<p>A long wire carries 5 A. What is the field 2 cm away?</p><p>A straight wire, so <code>B = μ₀I / 2πr</code>.</p>', fig: () => { wireScene(still, demo({ I: 5, r: 2, probe: true })); head('wire: divide by 2πr'); } },
    { t: '2. SI units', p: '<p>r = 2 cm = <b>0.02 m</b>.</p><p>Short cut: μ₀ ÷ 2π = 2×10⁻⁷.</p><p><code>B = 2×10⁻⁷ × 5 ÷ 0.02 = 5×10⁻⁵ T</code></p><p>That is 50 μT, about the same as Earth’s field.</p>', fig: () => { wireScene(still, demo({ I: 5, r: 2, probe: true })); head('50 μT'); } },
    { t: '3. A solenoid', p: '<p>400 turns, 25 cm, 2 A. Here use <code>B = μ₀NI / L</code>.</p><p><code>4π×10⁻⁷ × 400 × 2 ÷ 0.25 = 4.0×10⁻³ T</code></p><p>L is the length of the <b>coil</b>, not of the wire.</p>', fig: () => { coilScene(still, { shape: 'solenoid', north: 1, N: 400, I: 2, L: 25, lines: true, current: true, labels: true }); head('4.0 mT inside'); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make, next: ['Back to the wire', 'wire'], done: ['you solved all six', 'Wire: divide by 2πr. Solenoid: turns in each metre times current times μ₀.'] }), worked);

  // ---- drag to turn the picture ---------------------------------------------------------------------
  const viewNow = () => ({ start: still, wire: W.view, coil: S.view, which: Z.view })[G.mode];
  let drag = null;
  const cv = $('stage');
  cv.addEventListener('pointerdown', e => { const v = viewNow(); if (v && G.started) { drag = { x: e.clientX, y: e.clientY, v }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* old browser */ } } });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const v = drag.v, k = 3.2 / (cv.clientWidth || 600);
    v.yaw = v.ty = v.yaw - (e.clientX - drag.x) * k * 1.6; v.pitch = v.tp = Math.max(-0.35, Math.min(1.54, v.pitch + (e.clientY - drag.y) * k));
    drag.x = e.clientX; drag.y = e.clientY;
    if (v.name !== 'free') { const was = v.name; v.name = 'free'; if (was === 'front' && G.mode === 'which') G.render(); }
  });
  const drop = () => { if (drag) { drag = null; G.render(); } };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);

  G.start({ modes: { start: Les.tab(steps, ['Now try the wire', 'data-mode="wire"']), wire, coil, magnet, which, solve } });
})();
