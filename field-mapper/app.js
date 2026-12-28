// Field Mapper: the page.
(function () {
  'use strict';
  const M = window.FieldModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { f, slide, label, say } = B;
  const $ = id => document.getElementById(id);
  const GOLD = '#ffd166', POS = '#ff6b6b', NEG = '#4da3ff', LINE = '#8fd3ff', FORCE = '#7dffb0', DIM = '#9fb4c6', PANEL = '#101f30';
  const BOX = [16, 56, 984, 624];
  const head = t => text(t, 500, 30, 23, GOLD, 'center', 800);
  const tag = (t, x, y, colour, size) => { const w = (size || 16) * 0.56 * t.length + 14, cx = Math.max(w / 2 + 20, Math.min(980 - w / 2, x)), cy = Math.max(72, Math.min(608, y)); box(cx - w / 2, cy - 13, w, 26, 8, 'rgba(8,18,30,.85)'); text(t, cx, cy, size || 16, colour, 'center', 700); };

  // ---- drawing pieces -----------------------------------------------------------------------------
  function arrow(x, y, dx, dy, colour, width) {
    const L = Math.hypot(dx, dy); if (L < 3) return;
    const ux = dx / L, uy = dy / L, h = Math.min(L * 0.6, 7 + (width || 3) * 2.2), x2 = x + dx, y2 = y + dy, c = G.ctx;
    line([[x, y], [x2 - ux * h * 0.8, y2 - uy * h * 0.8]], colour, width || 3);
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - ux * h - uy * h * 0.55, y2 - uy * h + ux * h * 0.55); c.lineTo(x2 - ux * h + uy * h * 0.55, y2 - uy * h - ux * h * 0.55); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function head2(x, y, ux, uy, colour, h) { const c = G.ctx; c.beginPath(); c.moveTo(x + ux * h, y + uy * h); c.lineTo(x - ux * h * 0.6 - uy * h * 0.75, y - uy * h * 0.6 + ux * h * 0.75); c.lineTo(x - ux * h * 0.6 + uy * h * 0.75, y - uy * h * 0.6 - ux * h * 0.75); c.closePath(); c.fillStyle = colour; c.fill(); }
  function ball(x, y, q, r, ring) {
    const c = G.ctx, col = q > 0 ? POS : q < 0 ? NEG : '#cfd8e3';
    const g = c.createRadialGradient(x, y, r * 0.3, x, y, r * 2.6); g.addColorStop(0, col + '66'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, 7); c.fill();
    const s = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); s.addColorStop(0, '#ffffff'); s.addColorStop(0.3, col); s.addColorStop(1, q > 0 ? '#a32a36' : q < 0 ? '#1c5aa8' : '#7b8794'); dot(x, y, r, s);
    if (ring) { c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); }
    line([[x - r * 0.45, y], [x + r * 0.45, y]], '#fff', Math.max(3, r / 5)); if (q > 0) line([[x, y - r * 0.45], [x, y + r * 0.45]], '#fff', Math.max(3, r / 5));
  }
  const drawLines = list => list.forEach(pts => {
    line(pts, LINE + 'cc', 2);
    let run = 0, next = 70;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy);
      run += l;
      if (run >= next) { head2(pts[i][0], pts[i][1], dx / l, dy / l, LINE, 8); next += 190; }
    }
  });

  // ---- map the field ------------------------------------------------------------------------------
  const PRESETS = {
    plus: [{ x: 500, y: 340, q: 2 }], minus: [{ x: 500, y: 340, q: -2 }],
    dipole: [{ x: 370, y: 340, q: 2 }, { x: 630, y: 340, q: -2 }], likes: [{ x: 370, y: 340, q: 2 }, { x: 630, y: 340, q: 2 }],
  };
  const copy = k => PRESETS[k].map(c => Object.assign({}, c));
  const F = { charges: copy('plus'), preset: 'plus', test: { x: 600, y: 340 }, sign: 1, sel: 0, data: [], got: {}, ver: 0, cache: null };
  const changed = () => { F.ver++; };
  function cached(charges, key, colour, lines) {
    if (F.cache && F.cache.key === key && F.cache.charges === charges) return F.cache;
    const cv = document.createElement('canvas'); cv.width = 121; cv.height = 72;
    const c = cv.getContext('2d'), img = c.createImageData(121, 72);
    for (let j = 0; j < 72; j++) for (let i = 0; i < 121; i++) {
      const v = M.voltage(charges, BOX[0] + i * 8, BOX[1] + j * 8), a = Math.min(1, Math.sqrt(Math.abs(v) / 500)), n = (j * 121 + i) * 4;
      img.data[n] = v > 0 ? 235 : 50; img.data[n + 1] = v > 0 ? 70 : 130; img.data[n + 2] = v > 0 ? 80 : 245; img.data[n + 3] = Math.round(a * 170);
    }
    c.putImageData(img, 0, 0);
    F.cache = { key, charges, cv, lines: M.lines(charges, BOX) };
    return F.cache;
  }
  // o: { charges, test, sign, lines, grid, colour, force, sel, pairs }
  function map(o) {
    const c = G.ctx, ch = o.charges, k = JSON.stringify(ch);
    const data = cached(ch, k);
    box(BOX[0], BOX[1], BOX[2] - BOX[0], BOX[3] - BOX[1], 10, PANEL);
    c.save(); c.beginPath(); c.roundRect(BOX[0], BOX[1], BOX[2] - BOX[0], BOX[3] - BOX[1], 10); c.clip();
    if (o.colour) { c.imageSmoothingEnabled = true; c.drawImage(data.cv, BOX[0] - 4, BOX[1] - 4, 121 * 8, 72 * 8); }
    if (o.grid) for (let x = 60; x < 980; x += 62) for (let y = 98; y < 620; y += 62) {
      if (ch.some(q => Math.hypot(x - q.x, y - q.y) < 36)) continue;
      const e = M.field(ch, x, y), m = Math.hypot(...e); if (m < 20) continue;
      const L = Math.min(40, 8 + 12 * Math.log10(m / 100 + 1) * 1.6), a = Math.max(0.3, Math.min(1, Math.log10(m) / 4));
      arrow(x - e[0] / m * L / 2, y - e[1] / m * L / 2, e[0] / m * L, e[1] / m * L, `rgba(220,235,250,${a})`, 2.5);
    }
    if (o.lines) drawLines(data.lines);
    c.restore();
    // Coulomb forces between exactly two charges
    if (o.pairs && ch.length === 2) {
      const [a, b] = ch, r = Math.hypot(b.x - a.x, b.y - a.y), F12 = M.coulomb(a.q * 1e-9, b.q * 1e-9, r / 1000), push = a.q * b.q > 0 ? -1 : 1;
      const L = o.quiet ? 70 : Math.min(150, 30 + 34 * Math.log10(1 + F12 * 1e6 * 4)), ux = (b.x - a.x) / r, uy = (b.y - a.y) / r;
      if (a.q && b.q) { arrow(a.x, a.y, ux * L * push, uy * L * push, GOLD, 6); arrow(b.x, b.y, -ux * L * push, -uy * L * push, GOLD, 6); if (!o.quiet) tag(`each feels ${f(F12 * 1e6, 2)} μN, ${f(r / 10, 1)} cm apart`, (a.x + b.x) / 2, Math.max(a.y, b.y) + 64, GOLD); }
    }
    ch.forEach((q, i) => { ball(q.x, q.y, q.q, 15 + 2 * Math.abs(q.q), o.sel === i); if (!o.plain) text(`${q.q > 0 ? '+' : q.q < 0 ? '−' : ''}${Math.abs(q.q)} nC`, q.x, q.y + 32 + 2 * Math.abs(q.q), 15, '#fff', 'center', 700); });
    if (o.test) {
      const t = o.test, e = M.field(ch, t.x, t.y), m = Math.hypot(...e), s = o.sign || 1;
      if (o.force && m >= 20 && !o.quiet) { const L = Math.min(150, 26 + 40 * Math.log10(1 + m / 200)); arrow(t.x, t.y, s * e[0] / m * L, s * e[1] / m * L, FORCE, 6); }
      ball(t.x, t.y, s, 10);
      const near = ch.length === 1 ? ` · r = ${f(Math.hypot(t.x - ch[0].x, t.y - ch[0].y) / 10, 1)} cm` : '';
      tag(o.quiet ? `E = ?${near}` : `E = ${f(m, 0)} N/C${near}`, t.x, t.y - 34, '#fff');
      if (o.force) tag(`force on test charge ${f(m * 1e-3, 2)} μN`, t.x, t.y + 34, FORCE, 15);
    }
    text('1 cm', 62, 602, 13, DIM); line([[45, 614], [55, 614]], DIM, 3);
  }
  const zero = () => F.charges.length >= 2 && M.strength(F.charges, F.test.x, F.test.y) < 60 && F.charges.every(q => Math.hypot(q.x - F.test.x, q.y - F.test.y) > 60);
  const single = () => F.data.filter(d => d.alone);
  const fGoals = B.goals([
    ['quarter', 'With <b>one</b> charge, record E at one distance, then at <b>twice</b> that distance.', () => single().some(a => single().some(b => a.q === b.q && Math.abs(b.r / a.r - 2) < 0.06)), 'Twice as far gives a quarter of the field: an inverse square law.'],
    ['sign', 'Record with a positive test charge, then <b>swap it to negative</b> and record at about the same spot.', () => F.data.some(a => a.sign > 0 && F.data.some(b => b.sign < 0 && a.key === b.key && Math.hypot(a.x - b.x, a.y - b.y) < 25)), 'The force flips. The field stays the same: it belongs to the place, not to the test charge.'],
    ['zero', 'With two charges, find a spot where <b>E is zero</b> (under 60 N/C).', zero, 'The two fields are equal and opposite there. Forces add as vectors.'],
  ], F.got);
  const fSay = () => { const e = M.strength(F.charges, F.test.x, F.test.y); return `At the test charge: <b>E = ${f(e, 0)} N/C</b>. Force on ${F.sign > 0 ? '+' : '−'}1 nC: <b>F = qE = ${f(e * 1e-3, 2)} μN</b>${e < 20 ? '' : F.sign > 0 ? ', along the field' : ', against the field'}.`; };
  const table = () => (F.data.length ? `<table class="t"><tr><th>r (cm)</th><th>E (N/C)</th><th>Test</th></tr>${F.data.slice(-6).map(d => `<tr><td>${d.alone ? f(d.r, 1) : '–'}</td><td>${f(d.E, 0)}</td><td>${d.sign > 0 ? '+' : '−'}</td></tr>`).join('')}</table>` : '');
  const mapMode = {
    kind: 'map',
    draw() { map({ charges: F.charges, test: G.on('test') ? F.test : null, sign: F.sign, lines: G.on('lines'), grid: G.on('arrows'), colour: G.on('volts'), force: true, sel: F.sel, pairs: G.on('pairs') }); head('drag the charges and the small test charge'); },
    side() {
      const q = F.charges[F.sel];
      return `<h2>Map the field</h2><p>The field points the way a <b>positive</b> test charge is pushed. Drag anything on the picture.</p>
        <h3>Start from</h3>${chips('preset', F.preset, [['plus', 'One +'], ['minus', 'One −'], ['dipole', '+ and −'], ['likes', '+ and +']])}
        ${q ? slide('q', 'Chosen charge (tap one to choose it)', q.q, -4, 4, 1, ' nC') : ''}${row(btn('data-add="1"', 'Add a charge', true, F.charges.length >= 6), btn('data-remove="1"', 'Remove chosen', true, !q))}
        <h3>Test charge</h3>${chips('sign', F.sign, [[1, '+1 nC'], [-1, '−1 nC']])}<div class="fb info" id="fSay">${fSay()}</div>${row(btn('data-record="1"', 'Record reading'), btn('data-clear="1"', 'Clear', true))}${table()}
        ${fGoals.html('you mapped the field', 'Lines start on positive charges, end on negative ones, and crowd where the field is strong.')}`;
    },
    input(el) { if (el.id === 'q' && F.charges[F.sel]) { F.charges[F.sel].q = +el.value; F.preset = ''; label('q', el.value + ' nC'); say('fSay', fSay()); changed(); } },
    click(d) {
      if (d.preset) { F.preset = d.preset; F.charges = copy(d.preset); F.sel = 0; Object.assign(F.test, F.charges.length > 1 ? { x: 500, y: 190 } : { x: 600, y: 340 }); }
      if (d.sign) F.sign = +d.sign;
      if (d.add && F.charges.length < 6) { const spot = [[500, 180], [500, 500], [220, 200], [780, 200], [220, 480], [780, 480]].find(s => F.charges.every(c => Math.hypot(c.x - s[0], c.y - s[1]) > 90)) || [800, 340]; F.charges.push({ x: spot[0], y: spot[1], q: F.charges.length % 2 ? -2 : 2 }); F.sel = F.charges.length - 1; F.preset = ''; }
      if (d.remove && F.charges[F.sel]) { F.charges.splice(F.sel, 1); F.sel = 0; F.preset = ''; }
      if (d.record) {
        const c = F.charges[0];
        F.data.push({ E: M.strength(F.charges, F.test.x, F.test.y), sign: F.sign, x: F.test.x, y: F.test.y, alone: F.charges.length === 1, r: c ? Math.hypot(F.test.x - c.x, F.test.y - c.y) / 10 : 0, q: c ? c.q : 0, key: JSON.stringify(F.charges) });
      }
      if (d.clear) F.data = [];
      if (d.again) { fGoals.reset(); F.data = []; }
      fGoals.check();
    },
    grab(x, y) {
      if (Math.hypot(x - F.test.x, y - F.test.y) < 24 && G.on('test')) return F.test;
      const i = F.charges.findIndex(c => Math.hypot(x - c.x, y - c.y) < 34);
      if (i >= 0) { F.sel = i; F.preset = ''; return F.charges[i]; }
      if (G.on('test')) { F.test.x = x; F.test.y = y; return F.test; }
      return null;
    },
    dropped() { fGoals.check(); },
    dragged() { say('fSay', fSay()); if (fGoals.check()) G.render(); },
  };

  // ---- parallel plates ------------------------------------------------------------------------------
  const L = { V: 600, d: 3, test: { x: 420, y: 320 }, sign: 1, stamps: [], got: {} };
  const PPC = 58; // pixels for each centimetre
  const gapY = d => [330 - d * PPC / 2, 330 + d * PPC / 2];
  function plates(o) {
    const c = G.ctx, [top, bot] = gapY(o.d), x1 = 200, x2 = 800, E = M.plateField(o.V, o.d / 100);
    box(16, 56, 968, 568, 10, PANEL);
    const g = c.createLinearGradient(0, top, 0, bot), a = Math.min(0.5, o.V / 1600);
    g.addColorStop(0, `rgba(235,70,80,${a})`); g.addColorStop(1, `rgba(50,130,245,${a})`); c.fillStyle = g; c.fillRect(x1, top, x2 - x1, bot - top);
    if (o.V > 0 && o.lines) {
      const n = Math.max(2, Math.min(31, Math.round(E / 1600)));
      for (let i = 0; i < n; i++) { const x = x1 + (x2 - x1) * (i + 0.5) / n; line([[x, top], [x, bot]], LINE + 'cc', 2); head2(x, (top + bot) / 2, 0, 1, LINE, 8); }
      // the field bulges out at the edges
      [[x1, -1], [x2, 1]].forEach(([x, s]) => [26, 58].forEach(b => { c.beginPath(); c.moveTo(x, top); c.bezierCurveTo(x + s * b, top + (bot - top) * 0.25, x + s * b, bot - (bot - top) * 0.25, x, bot); c.strokeStyle = LINE + '66'; c.lineWidth = 2; c.stroke(); }));
    }
    [[top - 18, POS, '+'], [bot, NEG, '−']].forEach(([y, col, s]) => { box(x1 - 10, y, x2 - x1 + 20, 18, 5, col); if (o.V) for (let x = x1 + 20; x < x2; x += 46) text(s, x, y + 9, 18, '#fff', 'center', 800); });
    line([[x2 + 70, top], [x2 + 70, bot]], '#fff', 2); [top, bot].forEach(y => line([[x2 + 58, y], [x2 + 82, y]], '#fff', 2)); tag(`d = ${o.d} cm`, x2 + 118, (top + bot) / 2, '#fff');
    tag(`V = ${o.V} V`, 104, (top + bot) / 2, GOLD, 19); line([[104, (top + bot) / 2 - 16], [104, top - 9], [x1 - 10, top - 9]], GOLD, 2); line([[104, (top + bot) / 2 + 16], [104, bot + 9], [x1 - 10, bot + 9]], GOLD, 2);
    const probe = (p, faint) => {
      if (o.V > 0) { const len = Math.min(120, 22 + E / 320); arrow(p.x, p.y, 0, o.sign * len, faint ? FORCE + '88' : FORCE, faint ? 4 : 6); }
      ball(p.x, p.y, o.sign, faint ? 7 : 11);
    };
    (o.stamps || []).forEach(p => { if (p.y > top && p.y < bot) probe(p, true); });
    if (o.test) { probe(o.test); tag(`force ${f(E * 1e-3, 1)} μN`, o.test.x + 92, o.test.y, FORCE, 15); }
    tag(o.quiet ? 'E = ?' : `E = V ÷ d = ${f(E, 0)} V/m`, 500, 600, '#fff', 20);
  }
  const clampPlates = () => { const [t, b] = gapY(L.d); L.test.x = Math.max(215, Math.min(785, L.test.x)); L.test.y = Math.max(t + 12, Math.min(b - 12, L.test.y)); };
  const lGoals = B.goals([
    ['three', 'Stamp the force in <b>three places</b>: near the top plate, near the bottom and near one end.', () => { const [t, b] = gapY(L.d); return L.stamps.some(p => p.y - t < (b - t) * 0.3) && L.stamps.some(p => b - p.y < (b - t) * 0.3) && L.stamps.some(p => p.x < 300 || p.x > 700); }, 'The arrows are identical. The field between plates is uniform.'],
    ['target', 'Make the field <b>20 000 V/m</b>.', () => Math.abs(L.V / (L.d / 100) - 20000) < 1, 'E = V ÷ d, such as 600 V across 3 cm.'],
    ['far', 'Make the same 20 000 V/m with the plates <b>at least 4 cm</b> apart.', () => L.d >= 4 && Math.abs(L.V / (L.d / 100) - 20000) < 1, 'Further apart needs more voltage in the same proportion.'],
  ], L.got);
  const lSay = () => `<b>E = V/d = ${L.V} ÷ ${f(L.d / 100, 2)} = ${f(M.plateField(L.V, L.d / 100), 0)} V/m</b>. Force on ${L.sign > 0 ? '+' : '−'}1 nC: <b>F = qE = ${f(M.plateField(L.V, L.d / 100) * 1e-3, 1)} μN</b>, the same everywhere between the plates.`;
  const platesMode = {
    kind: 'plates',
    draw() { clampPlates(); plates({ V: L.V, d: L.d, sign: L.sign, test: L.test, stamps: L.stamps, lines: true }); head('drag the test charge between the plates'); },
    side() {
      return `<h2>Parallel plates</h2><p>Two charged plates make a field that is the <b>same everywhere</b> between them.</p>${slide('V', 'Voltage', L.V, 0, 1000, 100, ' V')}${slide('d', 'Plate separation', L.d, 2, 8, 1, ' cm')}
        <h3>Test charge</h3>${chips('sign', L.sign, [[1, '+1 nC'], [-1, '−1 nC']])}${row(btn('data-stamp="1"', 'Stamp the force here'), btn('data-clear="1"', 'Clear stamps', true))}<div class="fb info" id="lSay">${lSay()}</div>${lGoals.html('you know the plates', 'Uniform field, E = V ÷ d, from the positive plate to the negative plate.')}`;
    },
    input(el) { L[el.id] = +el.value; label(el.id, el.value + (el.id === 'V' ? ' V' : ' cm')); clampPlates(); say('lSay', lSay()); lGoals.check(); },
    click(d) { if (d.sign) L.sign = +d.sign; if (d.stamp) L.stamps.push({ x: L.test.x, y: L.test.y }); if (d.clear) L.stamps = []; if (d.again) { lGoals.reset(); L.stamps = []; } lGoals.check(); },
    grab(x, y) { L.test.x = x; L.test.y = y; clampPlates(); return L.test; },
    dragged: () => clampPlates(),
  };

  // ---- energy and motion ----------------------------------------------------------------------------
  const U = { job: 'release', who: 'proton', V: 500, pos: 0, t: 0, run: false, v0: 2, Vd: 100, done: {}, got: {} };
  const part = () => M.PARTICLES[U.who];
  function bars(Uj, Kj, max) {
    [['potential energy U', Uj, '#b48cff'], ['kinetic energy K', Kj, FORCE], ['total', Uj + Kj, GOLD]].forEach(([n, v, col], i) => {
      const y = 500 + i * 36;
      text(n, 270, y, 15, DIM, 'right'); box(284, y - 11, 500, 22, 5, '#24384c'); if (v > 0) box(284, y - 11, Math.max(2, 500 * v / max), 22, 5, col);
      text(`${M.sci(v)} J`, 800, y, 15, '#fff', 'left', 700);
    });
  }
  // the two vertical plates, positive on the left. frac is how far the particle is from the positive plate.
  function uphill(who, V, frac, moving, mode) {
    const c = G.ctx, p = M.PARTICLES[who], x1 = 200, x2 = 800;
    box(16, 56, 968, 568, 10, PANEL);
    const g = c.createLinearGradient(x1, 0, x2, 0); g.addColorStop(0, 'rgba(235,70,80,.35)'); g.addColorStop(1, 'rgba(50,130,245,.35)'); c.fillStyle = g; c.fillRect(x1, 100, x2 - x1, 260);
    for (let y = 130; y < 350; y += 55) { line([[x1, y], [x2, y]], LINE + '55', 2); head2(500, y, 1, 0, LINE + '99', 8); }
    [[x1 - 18, POS, '+'], [x2, NEG, '−']].forEach(([x, col, s]) => { box(x, 96, 18, 268, 5, col); for (let y = 120; y < 350; y += 40) text(s, x + 9, y, 18, '#fff', 'center', 800); });
    text(`${V} V`, x1 - 70, 230, 24, GOLD, 'center', 800); text('0 V', x2 + 70, 230, 24, DIM, 'center', 800);
    const x = x1 + 24 + frac * (x2 - x1 - 48), dir = p.q > 0 ? 1 : -1;
    if (moving) arrow(x, 230, dir * 90, 0, FORCE, 6);
    ball(x, 230, p.q, who === 'proton' ? 20 : 13); tag(who, x, 272, '#fff');
    if (mode === 'push' && moving !== 'no') arrow(x, 190, -dir * 80, 0, GOLD, 5);
    // the "height": how much potential energy the particle would have at each place
    const hy = fr => 455 - 75 * (p.q > 0 ? 1 - fr : fr);
    line([[x1, hy(0)], [x2, hy(1)]], '#b48cff', 5); ball(x, hy(frac) - 12, p.q, 10); text('the energy hill for this particle', 500, 385, 15, '#cbb0ff', 'center', 700);
  }
  const releaseFrac = () => { const start = U.who === 'proton' ? 0 : 1, gone = U.t * U.t; return start + (U.who === 'proton' ? 1 : -1) * gone; };
  function deflection(who, V, v0, t) {
    const c = G.ctx, p = M.PARTICLES[who], x1 = 200, x2 = 800, top = 170, bot = 470, S = 60; // 60 px = 1 cm
    box(16, 56, 968, 568, 10, PANEL);
    const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, `rgba(235,70,80,${V / 500})`); g.addColorStop(1, `rgba(50,130,245,${V / 500})`); c.fillStyle = g; c.fillRect(x1, top, x2 - x1, bot - top);
    if (V) for (let x = x1 + 50; x < x2; x += 100) { line([[x, top], [x, bot]], LINE + '55', 2); head2(x, 400, 0, 1, LINE + '99', 8); }
    [[top - 16, POS, '+'], [bot, NEG, '−']].forEach(([y, col, s]) => { box(x1, y, x2 - x1, 16, 4, col); for (let x = x1 + 25; x < x2; x += 50) text(V ? s : '', x, y + 8, 16, '#fff', 'center', 800); });
    const fl = M.flight(p, V, 0.05, v0 * 1e7, 0.1), way = p.q < 0 ? -1 : 1, at = x => [x1 + x * 100 * S, 320 + way * M.deflect(p, V, 0.05, v0 * 1e7, x) * 100 * S];
    const xNow = t * fl.x, path = Array.from({ length: 41 }, (_, i) => at(xNow * i / 40));
    line([[60, 320], [x1, 320]], '#ffffff55', 2, [6, 6]); line([[x1, 320], [x2 + 100, 320]], '#ffffff33', 2, [6, 6]);
    line([[60, 320]].concat(path), GOLD, 4);
    let tip = path[path.length - 1];
    if (t >= 1 && !fl.hit) { const slope = way * 2 * M.deflect(p, V, 0.05, v0 * 1e7, 0.1) / 0.1; const end = [x2 + 100, tip[1] + slope * 100]; line([tip, end], GOLD, 4, [8, 6]); }
    box(34, 300, 60, 40, 8, '#8ba0b4'); text('gun', 64, 320, 14, '#0d1b2a', 'center', 800);
    ball(tip[0], tip[1], p.q, who === 'proton' ? 15 : 10);
    if (t >= 1) tag(fl.hit ? `hit the ${p.q < 0 ? 'positive' : 'negative'} plate` : `moved ${f(fl.y * 100, 2)} cm sideways`, x2, p.q < 0 ? 120 : 520, fl.hit ? POS : FORCE, 19);
    text('plates 10 cm long, 5 cm apart', 500, 510, 16, DIM); tag(`V = ${V} V   E = ${f(V / 0.05, 0)} V/m`, 500, 560, '#fff', 18);
  }
  const uGoals = B.goals([
    ['both', 'Release a <b>proton</b> and an <b>electron</b> through the same voltage.', () => U.done['proton' + U.V] && U.done['electron' + U.V], 'Same charge and voltage: the same kinetic energy. The electron is far lighter, so it is about 43 times faster.'],
    ['push', '<b>Push</b> a charge all the way up its energy hill.', () => U.job === 'push' && U.pos === 100, 'Your work was stored as potential energy: W = ΔU = qV.'],
    ['aim', 'Fire an <b>electron</b> so that it moves at least <b>1 cm</b> sideways and <b>misses</b> the plates.', () => U.job === 'fire' && U.who === 'electron' && U.t >= 1 && !U.run && (() => { const fl = M.flight(M.PARTICLES.electron, U.Vd, 0.05, U.v0 * 1e7, 0.1); return !fl.hit && fl.y >= 0.01; })(), 'Sideways there is a constant force, forwards there is none: a parabola, like a thrown ball.'],
  ], U.got);
  const pushFrac = () => (part().q > 0 ? 1 - U.pos / 100 : U.pos / 100);
  const uSay = () => {
    const p = part(), W = Math.abs(p.q) * U.V;
    if (U.job === 'push') return `Work done so far: <b>W = qV = ${M.sci(W * U.pos / 100)} J</b>. It is now stored as potential energy.`;
    if (U.job === 'release') {
      if (U.t < 1) return `Released from rest at the ${p.q > 0 ? 'positive' : 'negative'} plate, 5 cm from the other.`;
      const v = M.speedAfter(p, U.V), a = Math.abs(p.q) * (U.V / 0.05) / p.m;
      return `<b>K = qV = ${M.sci(W)} J</b>, so <b>v = √(2qV/m) = ${M.sci(v)} m/s</b>. It took ${M.sci(v / a * 1e9)} ns. Shown in very slow motion.`;
    }
    const fl = M.flight(p, U.Vd, 0.05, U.v0 * 1e7, 0.1);
    if (U.t < 1 || U.run) return 'Forwards: constant speed. Sideways: <code>a = F/m = qE/m</code>.';
    return `Sideways <b>a = qE/m = ${M.sci(Math.abs(p.q) * U.Vd / 0.05 / p.m)} m/s²</b>. ${fl.hit ? 'It hit a plate. Go faster or lower the voltage.' : `It moved <b>${f(fl.y * 100, 2)} cm</b> sideways.`}${U.who === 'proton' ? ' A proton is about 1800 times heavier, so it hardly turns at this speed.' : ''}`;
  };
  const energy = {
    kind: 'energy',
    draw(dt) {
      if (U.run) { U.t = Math.min(1, U.t + dt / 2.5); if (U.t >= 1) { U.run = false; if (U.job === 'release') U.done[U.who + U.V] = true; uGoals.check(); G.render(); } }
      const W = Math.abs(part().q) * U.V;
      if (U.job === 'release') { uphill(U.who, U.V, releaseFrac(), U.run, 'release'); bars(W * (1 - U.t * U.t), W * U.t * U.t, W); head('potential energy turns into kinetic energy'); }
      else if (U.job === 'push') { uphill(U.who, U.V, pushFrac(), U.pos > 0 && U.pos < 100 ? true : 'no', 'push'); bars(W * U.pos / 100, 0, W); head('push it uphill, against the force of the field'); }
      else { deflection(U.who, U.Vd, U.v0, U.t); head('fired in sideways to the field'); }
    },
    side() {
      return `<h2>Energy and motion</h2>${chips('job', U.job, [['release', 'Let it go'], ['push', 'Push it uphill'], ['fire', 'Fire it in']])}<h3>Particle</h3>${chips('who', U.who, [['proton', 'Proton (+)'], ['electron', 'Electron (−)']])}
        ${U.job === 'fire' ? slide('v0', 'Firing speed', U.v0, 1, 3, 0.25, '', `${U.v0}×10⁷ m/s`) + slide('Vd', 'Plate voltage', U.Vd, 0, 200, 20, ' V') : slide('V', 'Voltage between the plates', U.V, 100, 1000, 100, ' V')}
        ${U.job === 'push' ? slide('pos', 'Push', U.pos, 0, 100, 5, '%') : row(btn('data-go="1"', U.run ? 'Moving…' : U.job === 'fire' ? 'Fire' : 'Let it go', false, U.run))}
        <div class="fb info" id="uSay">${uSay()}</div>${uGoals.html('you tracked the energy', 'Work by the field: W = qV = qEd = ΔK.')}`;
    },
    input(el) { U[el.id] = +el.value; if (el.id !== 'pos') { U.t = 0; U.run = false; } label(el.id, el.id === 'v0' ? `${el.value}×10⁷ m/s` : el.value + (el.id === 'pos' ? '%' : ' V')); say('uSay', uSay()); uGoals.check(); },
    click(d) {
      if (d.job) { U.job = d.job; U.t = 0; U.run = false; U.pos = 0; if (d.job === 'fire') U.who = 'electron'; }
      if (d.who) { U.who = d.who; U.t = 0; U.run = false; }
      if (d.go) { U.t = 0; U.run = true; }
      if (d.again) { uGoals.reset(); U.done = {}; U.t = 0; U.pos = 0; }
      uGoals.check();
    },
  };

  // ---- walkthrough ----------------------------------------------------------------------------------
  const one = [{ x: 500, y: 340, q: 2 }], pair = copy('dipole');
  const steps = [
    { t: 'A field is a property of a place', p: '<p>Charges push and pull on each other without touching. We say each charge sets up an <b>electric field</b> around it.</p><p>A small <b>positive test charge</b> shows which way the field points at any spot.</p><p><b>Think of it like this:</b> phone signal. It is there at the bus stop whether or not anyone holds a phone.</p>', fig: () => { map({ charges: one, test: { x: 640, y: 250 }, sign: 1, force: true, grid: true }); head('the arrow is the push on the test charge'); }, ask: ['Around a single positive charge, the field points…', ['towards it', 'away from it', 'in circles'], 1, 'A positive test charge is pushed away.'] },
    { t: 'Field lines', p: '<p>Lines show the field at a glance.</p><p>They point <b>away from +</b> and <b>into −</b>. Closer lines mean a stronger field. They never cross.</p>', fig: () => { map({ charges: pair, lines: true }); head('from positive to negative'); }, ask: ['Where is the field strongest here?', ['far from both charges', 'where the lines are crowded', 'it is the same everywhere'], 1, 'Crowded lines mean a strong field.'] },
    { t: 'How strong?', p: '<p>Around a point charge:</p><p><code>E = q / (4πε₀r²)</code></p><p>and the force on a charge q placed there is <code>F = qE</code>. E is in N/C.</p><p>Twice as far gives a <b>quarter</b> of the field.</p>', fig: () => { map({ charges: one, test: { x: 700, y: 340 }, sign: 1, force: true, lines: true }); head('20 cm away: a quarter of the field at 10 cm'); }, ask: ['At 10 cm E is 1800 N/C. At 30 cm it is…', ['600 N/C', '200 N/C', '900 N/C'], 1, '1800 ÷ 3² = 200.'] },
    { t: 'Parallel plates', p: '<p>Two flat plates with a voltage across them make a <b>uniform</b> field: straight, evenly spaced lines.</p><p><code>E = V / d</code></p><p>More voltage or a smaller gap gives a stronger field.</p>', fig: () => { plates({ V: 600, d: 4, sign: 1, lines: true, test: { x: 380, y: 300 }, stamps: [{ x: 640, y: 370 }, { x: 250, y: 260 }] }); head('the same force everywhere'); }, ask: ['A test charge moves closer to one plate. The force on it…', ['grows', 'shrinks', 'stays the same'], 2, 'The field between plates is uniform.'] },
    { t: 'The energy hill', p: '<p>Pushing a positive charge towards the positive plate is like pushing a ball up a hill. Your work is stored as <b>potential energy</b>.</p><p>Let go and it becomes <b>kinetic energy</b>.</p><p><code>W = qV = qEd = ΔK</code></p><p><b>Voltage</b> is the height of the hill: joules for each coulomb.</p>', fig: (g, t) => { const u = (t % 4) / 4, k = Math.min(1, u * 1.4); uphill('proton', 500, k * k, k < 1, 'release'); bars(Math.abs(M.E_CHARGE) * 500 * (1 - k * k), M.E_CHARGE * 500 * k * k, M.E_CHARGE * 500); head('downhill'); }, ask: ['An electron released between the plates moves towards…', ['the positive plate', 'the negative plate'], 0, 'Negative charges are pushed against the field direction.'] },
  ];

  // ---- predict ----------------------------------------------------------------------------------------
  const still = o => () => map(o);
  const cases = [
    { title: 'Twice as far', story: 'A test charge sits 10 cm from a point charge. You move it to 20 cm.', ask: 'The field there is…',
      options: [['a quarter as strong', 'Yes. r is squared in the formula.', true], ['half as strong', 'That would be 1/r. Point charges follow 1/r².'], ['the same', 'The field gets weaker with distance.']],
      draw: (g, st) => map({ charges: one, test: { x: st.ok ? 700 : 600, y: 340 }, sign: 1, force: true, lines: true }) },
    { title: 'Swap the test charge', story: 'You replace a +1 nC test charge with a −1 nC one in the same spot.', ask: 'What changes?',
      options: [['The force reverses, the field does not', 'Yes. The field is made by the other charges.', true], ['The field reverses', 'The field belongs to the charges that make it.'], ['Nothing', 'The push on a negative charge is the other way.']],
      draw: (g, st) => map({ charges: one, test: { x: 650, y: 260 }, sign: st.ok ? -1 : 1, force: true, lines: true }) },
    { title: 'Halfway between two likes', story: 'Two equal positive charges. A test charge is exactly halfway between them.', ask: 'The field there is…',
      options: [['zero', 'Yes. Equal pushes in opposite directions cancel.', true], ['twice as strong', 'The two fields point opposite ways there.'], ['pointing up', 'There is nothing to push it up or down on the line between them.']],
      draw: (g, st) => map({ charges: copy('likes'), test: { x: 500, y: 340 }, sign: 1, force: true, lines: !!st.ok }) },
    { title: 'Plates further apart', story: 'Plates stay connected to the same battery, and you double the gap.', ask: 'The field is…',
      options: [['half as strong', 'Yes. E = V/d, with V unchanged.', true], ['a quarter as strong', 'Plates do not follow an inverse square law.'], ['unchanged', 'The same voltage is spread over twice the distance.']],
      draw: (g, st) => plates({ V: 600, d: st.ok ? 6 : 3, sign: 1, lines: true, test: { x: 500, y: 330 } }) },
    { title: 'Electron between plates', story: 'An electron is released from rest, halfway between a positive top plate and a negative bottom plate.', ask: 'It…',
      options: [['speeds up towards the positive plate', 'Yes. The force on a negative charge is opposite to the field.', true], ['follows the field lines down', 'That is what a positive charge does.'], ['stays still', 'There is a force on it.']],
      draw: (g, st) => { const k = st.ok ? Math.min(1, st.t / 1.5) : 0; plates({ V: 600, d: 5, sign: -1, lines: true, test: { x: 500, y: 330 - 130 * k * k } }); } },
    { title: 'Coulomb’s law', story: 'Two small charged spheres attract. You double one charge and also double the distance between them.', ask: 'The force is now…',
      options: [['half as big', 'Yes. ×2 from the charge, ÷4 from the distance.', true], ['the same', 'The distance is squared.'], ['a quarter', 'You also doubled a charge.']],
      draw: (g, st) => map({ charges: st.ok ? [{ x: 240, y: 340, q: 4 }, { x: 760, y: 340, q: -2 }] : [{ x: 370, y: 340, q: 2 }, { x: 630, y: 340, q: -2 }], pairs: true, lines: true }) },
  ];
  const predict = P.cases({ title: 'What happens?', word: 'Case', list: cases, next: ['Next: calculate', 'solve'], done: ['you worked through six cases', 'Point charges: inverse square. Plates: uniform. Negative charges feel a force against the field.'] });

  // ---- calculate --------------------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, draw) => Object.assign(o, { draw });
  const pt = (nc, cm) => (g, st) => map({ charges: [{ x: 300, y: 340, q: nc }], test: { x: 300 + cm * 10, y: 340 }, sign: 1, lines: true, quiet: !st.solved, plain: true });
  function uniformBox(e) {
    box(16, 56, 968, 568, 10, PANEL);
    for (let y = 130; y < 560; y += 80) { line([[80, y], [920, y]], LINE + '88', 2); for (let x = 200; x < 920; x += 240) head2(x, y, 1, 0, LINE, 9); }
    ball(470, 330, 1, 24); tag(`uniform field E = ${e} N/C`, 500, 590, '#fff', 20);
  }
  const make = [
    r => { const [nc, cm] = pick(r, [[2, 10], [4, 20], [3, 15], [2, 30]]); const e = M.K * nc * 1e-9 / (cm / 100) ** 2; return q({ title: 'Field of a point charge', story: `A +${nc} nC point charge. ε₀ = 8.854×10⁻¹².`, ask: `What is E at ${cm} cm from it, in N/C?`, answer: e, unit: 'N/C', tol: e * 0.02, tip: 'Use metres and coulombs: E = q ÷ (4πε₀r²). 1 nC = 10⁻⁹ C.', work: `E = ${nc}×10⁻⁹ ÷ (4π × 8.854×10⁻¹² × ${cm / 100}²) = ${f(e, 0)} N/C.` }, pt(nc, Math.min(40, cm))); },
    r => { const [e, uc] = pick(r, [[2000, 3], [5000, 2], [1500, 4], [800, 5]]); const F2 = e * uc * 1e-6 * 1000; return q({ title: 'Force in a field', story: `A +${uc} μC charge is in a field of ${e} N/C.`, ask: 'What force acts on it, in mN?', answer: F2, unit: 'mN', tol: F2 * 0.02, tip: 'F = qE, with q in coulombs. 1 N = 1000 mN.', work: `F = ${uc}×10⁻⁶ × ${e} = ${f(F2 / 1000, 4)} N = ${f(F2, 2)} mN.` }, () => { uniformBox(e); }); },
    r => { const [a, b, cm] = pick(r, [[2, 3, 10], [4, 5, 20], [3, 3, 15], [6, 2, 30]]); const F2 = M.coulomb(a * 1e-6, b * 1e-6, cm / 100); return q({ title: 'Two charges', story: `Charges of ${a} μC and ${b} μC are ${cm} cm apart.`, ask: 'What force is there between them, in N?', answer: F2, unit: 'N', tol: F2 * 0.02, tip: 'F = q₁q₂ ÷ (4πε₀r²). Square the distance, in metres.', work: `F = (${a}×10⁻⁶)(${b}×10⁻⁶) ÷ (4π × 8.854×10⁻¹² × ${cm / 100}²) = ${f(F2, 2)} N.` }, (g, st) => map({ charges: [{ x: 500 - cm * 5, y: 340, q: 2 }, { x: 500 + cm * 5, y: 340, q: 2 }], pairs: true, quiet: !st.solved, plain: true })); },
    r => { const [V, cm] = pick(r, [[600, 3], [240, 2], [900, 6], [500, 4]]); return q({ title: 'Between plates', story: `Parallel plates ${cm} cm apart have ${V} V across them.`, ask: 'What is the field between them, in V/m?', answer: V / (cm / 100), unit: 'V/m', tol: V / cm, tip: 'E = V ÷ d with d in metres.', work: `E = ${V} ÷ ${cm / 100} = ${f(V / (cm / 100), 0)} V/m.` }, (g, st) => plates({ V, d: cm, sign: 1, lines: true, quiet: !st.solved })); },
    r => { const V = pick(r, [200, 500, 1000, 1500]); const k = M.E_CHARGE * V / 1e-17; return q({ title: 'Energy gained', story: `An electron starts from rest and moves through ${V} V. e = 1.602×10⁻¹⁹ C.`, ask: 'How much kinetic energy does it gain, in units of 10⁻¹⁷ J?', answer: k, unit: '×10⁻¹⁷ J', tol: k * 0.02, tip: 'ΔK = W = qV. Then divide by 10⁻¹⁷.', work: `W = 1.602×10⁻¹⁹ × ${V} = ${M.sci(M.E_CHARGE * V, 2)} J, so type ${f(k, 2)}.` }, (g, st) => { uphill('electron', V, st.solved ? 0 : 1, false, 'release'); if (st.solved) bars(0, M.E_CHARGE * V, M.E_CHARGE * V); }); },
    r => { const V = pick(r, [200, 500, 800, 2000]); const v = M.speedAfter(M.PARTICLES.proton, V) / 1e5; return q({ title: 'How fast?', story: `A proton (m = 1.673×10⁻²⁷ kg, q = 1.602×10⁻¹⁹ C) starts from rest and moves through ${V} V.`, ask: 'What is its final speed, in units of 10⁵ m/s?', answer: v, unit: '×10⁵ m/s', tol: v * 0.02, tip: 'qV = ½mv². Rearrange: v = √(2qV ÷ m).', work: `v = √(2 × 1.602×10⁻¹⁹ × ${V} ÷ 1.673×10⁻²⁷) = ${M.sci(v * 1e5, 2)} m/s.` }, (g, st) => uphill('proton', V, st.solved ? 1 : 0, true, 'release')); },
  ];
  const worked = [
    { t: '1. Field between the plates', p: '<p>An electron is released at the negative plate. The plates are 2.0 cm apart with 300 V across them. How fast is it at the other plate?</p><p><code>E = V/d = 300 ÷ 0.020 = 15 000 V/m</code></p>', fig: () => { plates({ V: 300, d: 2, sign: -1, lines: true, test: { x: 500, y: 370 } }); head('uniform field'); } },
    { t: '2. Work done by the field', p: '<p><code>W = qV = 1.602×10⁻¹⁹ × 300 = 4.8×10⁻¹⁷ J</code></p><p>All of it becomes kinetic energy.</p>', fig: () => { uphill('electron', 300, 0, true, 'release'); bars(0, M.E_CHARGE * 300, M.E_CHARGE * 300); head('W = ΔK'); } },
    { t: '3. Speed', p: '<p><code>½mv² = 4.8×10⁻¹⁷</code><br><code>v = √(2 × 4.8×10⁻¹⁷ ÷ 9.109×10⁻³¹)</code><br><code>v = 1.0×10⁷ m/s</code></p><p>Check with forces: <code>a = qE/m</code> and <code>v² = 2ad</code> give the same answer.</p>', fig: () => { uphill('electron', 300, 0, true, 'release'); head('1.0×10⁷ m/s'); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make, next: ['Back to the map', 'map'], done: ['you solved all six', 'Always change cm, nC and μC to metres and coulombs first.'] }), worked);

  // ---- dragging --------------------------------------------------------------------------------------
  const modes = { start: Les.tab(steps, ['Now map a field', 'data-mode="map"']), map: mapMode, plates: platesMode, energy, predict, solve };
  const cv = $('stage');
  let held = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; };
  const clampPos = ([x, y]) => [Math.max(30, Math.min(970, x)), Math.max(70, Math.min(610, y))];
  cv.addEventListener('pointerdown', e => { const m = modes[G.mode]; if (!G.started || !m.grab) return; held = m.grab(...clampPos(pos(e))); if (held) { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* old browser */ } e.preventDefault(); G.render(); } });
  cv.addEventListener('pointermove', e => { if (!held) return; const [x, y] = clampPos(pos(e)); held.x = x; held.y = y; if (modes[G.mode].dragged) modes[G.mode].dragged(); });
  const drop = () => { if (!held) return; held = null; if (modes[G.mode].dropped) modes[G.mode].dropped(); G.render(); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  // stop the page scrolling under a finger that has picked something up
  cv.addEventListener('touchmove', e => { if (held) e.preventDefault(); }, { passive: false });

  G.start({ modes });
})();
