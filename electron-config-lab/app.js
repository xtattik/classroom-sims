// Electron Configuration Lab: the page.
(function () {
  'use strict';
  const M = window.ConfigModel, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', INK = '#10202c';
  const BLOCK = { s: '#8a5a3c', p: '#2f6f5e', d: '#4a5596' };
  const head = t => text(t, 500, 30, 22, GOLD, 'center', 800);
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = v => String(v).split('').map(d => SUP[+d]).join('');
  const ionSym = (z, q) => M.SYMS[z - 1] + (q ? `${Math.abs(q) > 1 ? sup(Math.abs(q)) : ''}${q > 0 ? '⁺' : '⁻'}` : '');
  const fullName = (z, q) => `${M.NAMES[z - 1]} ${q ? 'ion, ' + ionSym(z, q) : 'atom'}`;
  const arrows = v => (v === 2 ? '↑↓' : v === 1 ? '↑' : '');
  function orbitalBox(x, y, v, size, colour) {
    box(x, y, size, size, 6, v ? '#2f6f8f' : '#22344a'); G.ctx.strokeStyle = '#8fa8bd'; G.ctx.lineWidth = 1.5; G.ctx.strokeRect(x, y, size, size);
    if (v) text(arrows(v), x + size / 2, y + size / 2 + 1, size * (v === 2 ? 0.52 : 0.62), colour || '#fff', 'center', 800);
  }
  // the ladder of boxes, lowest energy at the bottom. at: where each sublevel's first box sits.
  const AT = [[190, 588], [190, 536], [330, 510], [190, 458], [330, 432], [190, 380], [520, 354], [330, 302]];
  const CELL = 48;
  function ladder(boxes, outer) {
    line([[96, 620], [96, 290]], DIM, 3); line([[88, 304], [96, 290], [104, 304]], DIM, 3); text('energy', 96, 272, 15, DIM, 'center', 700);
    M.SUBS.forEach(([name, k], i) => {
      const [x, y] = AT[i];
      for (let j = 0; j < k; j++) orbitalBox(x + j * CELL, y, boxes[i][j], 42, outer && outer(i, j));
      text(name, x - 24, y + 22, 18, WHITE, 'center', 800);
    });
  }
  function summary(title, counts, want) {
    box(770, 250, 205, 374, 14, '#16283a');
    text(title, 872, 276, 16, GOLD, 'center', 800);
    const n = counts.reduce((a, b) => a + b, 0);
    text(`${n} of ${want} electrons`, 872, 302, 16, n === want ? GOOD : '#cfe0ee', 'center', 700);
    counts.map((c, i) => [M.SUBS[i][0], c]).filter(([, c]) => c).forEach(([name, c], i) => text(name + sup(c), 872, 340 + i * 34, 24, '#fff', 'center', 800));
  }
  // the periodic table, up to krypton
  function tableCell(z, x0, y0, w, h) { return [x0 + (M.group(z) - 1) * w, y0 + (M.period(z) - 1) * h]; }
  function table(x0, y0, w, h, hi, mark) {
    for (let z = 1; z <= 36; z++) {
      const [x, y] = tableCell(z, x0, y0, w, h), here = z === hi;
      box(x + 1, y + 1, w - 2, h - 2, 6, here ? GOLD : mark === z ? '#2b8a3e' : BLOCK[M.block(z)]);
      text(M.SYMS[z - 1], x + w / 2, y + h / 2 + 3, Math.min(24, h * 0.45), here ? INK : '#fff', 'center', 800);
      text(String(z), x + 10, y + 10, 10, here ? INK : '#cfe0ee', 'center', 700);
    }
  }
  const tableHit = (px, py, x0, y0, w, h) => { for (let z = 1; z <= 36; z++) { const [x, y] = tableCell(z, x0, y0, w, h); if (px >= x && px < x + w && py >= y && py < y + h) return z; } return 0; };

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const boxesFor = n => M.spread(M.config(n));
  const intro = [
    { t: 'Shells are not the whole story', p: '<p>You know the shell model: 2, 8, 8, then 1. Potassium’s 19th electron goes into a <b>fourth</b> shell, even though the third shell can hold 18.</p><p>To see why, we need to look <b>inside</b> the shells.</p>',
      fig: () => {
        head('potassium: 2, 8, 8, 1');
        dot(500, 340, 30, '#c2703d'); text('19+', 500, 341, 20, '#fff', 'center', 800);
        [[75, 2], [135, 8], [195, 8], [255, 1]].forEach(([r, n]) => { G.ctx.strokeStyle = 'rgba(200,235,255,.35)'; G.ctx.lineWidth = 2; G.ctx.beginPath(); G.ctx.arc(500, 340, r, 0, 7); G.ctx.stroke(); for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n - 1.57; dot(500 + r * Math.cos(a), 340 + r * Math.sin(a), 9, r === 255 ? GOLD : '#6fc3ff'); } });
      },
      ask: ['How many electrons can the third shell hold altogether?', ['8', '18', '32'], 1, 'So potassium is not filling the third shell to the top before starting the fourth.'] },
    { t: 'Shells have sublevels', p: '<p>Each shell (energy level) is split into <b>sublevels</b> named <b>s, p, d</b>. Level 1 has only s. Level 2 has s and p. Level 3 has s, p and d.</p><p>Like floors of a building, each with one or more rooms of different heights.</p>',
      fig: () => {
        head('energy levels split into sublevels');
        [[1, ['s'], 560], [2, ['s', 'p'], 430], [3, ['s', 'p', 'd'], 300], [4, ['s', 'p', 'd', 'f'], 150]].forEach(([n, subs, y]) => {
          text(`level ${n}`, 130, y, 22, WHITE, 'center', 800);
          subs.forEach((s, i) => { box(230 + i * 180, y - 24 - i * 14, 150, 44, 10, { s: BLOCK.s, p: BLOCK.p, d: BLOCK.d, f: '#5a3d6b' }[s]); text(n + s, 305 + i * 180, y - 2 - i * 14, 22, '#fff', 'center', 800); });
        });
      },
      ask: ['Which sublevels does level 3 have?', ['only s', 's and p', 's, p and d'], 2, 'Level n has n sublevels.'] },
    { t: 'Sublevels have orbitals', p: '<p>An <b>orbital</b> is a region where an electron is likely to be. Each holds <b>at most 2 electrons</b>, which spin in opposite directions (↑↓).</p><p><b>s</b> has 1 orbital, <b>p</b> has 3, <b>d</b> has 5.</p>',
      fig: () => { head('boxes are orbitals'); [['s', 1, 'holds 2'], ['p', 3, 'holds 6'], ['d', 5, 'holds 10']].forEach(([n, k, h], i) => { const y = 160 + i * 140; text(n, 200, y + 30, 34, GOLD, 'center', 800); for (let j = 0; j < k; j++) orbitalBox(280 + j * 80, y, 2, 64); text(h, 800, y + 32, 24, DIM, 'center', 800); }); },
      ask: ['The most electrons a p sublevel can hold is…', ['2', '6', '8'], 1, 'Three orbitals with two electrons each.'] },
    { t: 'Fill from the bottom', p: '<p><b>Rule 1 (Aufbau):</b> fill the lowest energy first: 1s 2s 2p 3s 3p <b>4s</b> 3d 4p.</p><p>4s is slightly <b>lower</b> than 3d. That is why potassium’s last electron goes into level 4.</p>',
      fig: () => { head('potassium: 4s fills before 3d'); ladder(boxesFor(19), (i) => (i === 5 ? GOLD : '#fff')); summary('potassium', M.config(19), 19); },
      ask: ['After 3p is full, the next electron goes into…', ['3d', '4s', '4p'], 1, '4s is lower in energy than 3d.'] },
    { t: 'Spread out before pairing', p: '<p><b>Rule 2 (Hund):</b> in a sublevel, put one electron in each orbital before pairing any. Electrons repel, so they spread out. Like people taking seats on a bus.</p><p><b>Rule 3 (Pauli):</b> two in one orbital must have opposite spins.</p>',
      fig: () => { head('four electrons in 2p'); [[[2, 1, 1], '✓ spread out, then pair', GOOD, 180], [[2, 2, 0], '✗ paired too early', BAD, 420]].forEach(([v, t, c, y]) => { v.forEach((n, j) => orbitalBox(320 + j * 130, y, n, 100)); text(t, 500, y + 140, 26, c, 'center', 800); }); },
      ask: ['Nitrogen has 3 electrons in 2p. They go…', ['one in each orbital', 'two in one, one in another'], 0, 'One each, with the same spin.'] },
    { t: 'Writing it down', p: '<p>Write each sublevel with the number of electrons as a small number: sulfur is <b>1s² 2s² 2p⁶ 3s² 3p⁴</b>.</p><p>Shorthand: swap the inner part for the noble gas before it: <b>[Ne] 3s² 3p⁴</b>.</p>',
      fig: () => { head('sulfur, 16 electrons'); text('1s² 2s² 2p⁶ 3s² 3p⁴', 500, 250, 56, WHITE, 'center', 800); text('= neon, then 3s² 3p⁴', 500, 350, 30, DIM, 'center', 700); text('[Ne] 3s² 3p⁴', 500, 450, 60, GOLD, 'center', 800); },
      ask: ['[Ar] 4s¹ is…', ['sodium', 'potassium', 'calcium'], 1, 'Argon has 18 electrons, plus one more.'] },
  ];
  const start = Les.tab(intro, ['See the orbitals', 'data-mode="shapes"']);

  // ---- 1. orbital shapes --------------------------------------------------------------------------
  const PICK = { '1s': ['s'], '2s': ['s'], '2p x': ['px'], '2p y': ['py'], '2p z': ['pz'], 'all 2p': ['px', 'py', 'pz'], '3d xy': ['dxy'], '3d xz': ['dxz'], '3d yz': ['dyz'], '3d x²−y²': ['dx2y2'], '3d z²': ['dz2'], 'all 3d': ['dxy', 'dxz', 'dyz', 'dx2y2', 'dz2'] };
  const HUE = { s: '#e8b86d', px: '#ff8f7a', py: '#7dffb0', pz: '#6fc3ff', dxy: '#ffd166', dxz: '#ff8f7a', dyz: '#c9a0ff', dx2y2: '#7dffb0', dz2: '#6fc3ff' };
  const SAY = {
    '1s': 'A ball shape around the nucleus. Every level has one s orbital.', '2s': 'Also a ball, but bigger than 1s: on average the electron is further from the nucleus.',
    '2p x': 'Two lobes, like a dumbbell, along the x axis. The electron uses both lobes.', '2p y': 'The same dumbbell, pointing along the y axis.', '2p z': 'And along the z axis. Three directions, three p orbitals.', 'all 2p': 'The three p orbitals sit at right angles to each other. Together they hold 6 electrons.',
    '3d xy': 'Four lobes, between the x and y axes.', '3d xz': 'Four lobes, between the x and z axes.', '3d yz': 'Four lobes, between the y and z axes.', '3d x²−y²': 'Four lobes again, but lying along the x and y axes.', '3d z²': 'The odd one out: two lobes along z and a ring around the middle.', 'all 3d': 'Five d orbitals hold 10 electrons. You do not need to draw them in Year 11, only to know there are five.',
  };
  const SIZE = { '1s': 0.6, '2s': 1 };       // 2s is drawn bigger than 1s
  const clouds = {};
  const pts = shape => clouds[shape] || (clouds[shape] = M.cloud(shape, shape === 's' ? 1200 : 750, shape.length * 31 + shape.charCodeAt(shape.length - 1)));
  const SQ = [
    ['How many orbitals are in a <b>p</b> sublevel?', ['1', '3', '5'], 1, 'px, py and pz.'],
    ['How many electrons can a <b>d</b> sublevel hold?', ['5', '10', '14'], 1, 'Five orbitals, two in each.'],
    ['How many electrons can <b>level 3</b> hold (3s, 3p and 3d)?', ['8', '9', '18'], 2, '1 + 3 + 5 = 9 orbitals, so 18 electrons.'],
  ];
  // the view each orbital starts from, so that its lobes are not seen end-on: [turn, tilt]
  const VIEW = { '2p x': [0.2, 0.32], '2p y': [1.75, 0.32], '3d xy': [0.25, 1], '3d x²−y²': [0.55, 1], '3d xz': [0.2, 0.3], '3d yz': [1.75, 0.3] };
  const V = { key: '1s', angle: 0.6, tilt: 0.38, turn: true, q: 0, pick: null, done: false };
  const shapes = {
    draw(dt) {
      if (V.turn && G.started) V.angle += dt * 0.22;
      head(`${V.key} ${V.key.startsWith('all') ? 'orbitals' : 'orbital'}`);
      const c = Math.cos(V.angle), s = Math.sin(V.angle), ct = Math.cos(V.tilt), st = Math.sin(V.tilt), S = 250 * (SIZE[V.key] || 1), cx = 500, cy = 340;
      const project = ([x, y, z]) => { const X = x * c - y * s, Y = x * s + y * c; return [cx + X * S, cy - (z * ct + Y * st) * S, Y * ct - z * st]; };
      const axes = [['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]];
      axes.forEach(([n, d]) => { const k = 1.15 * 250 / S, a = project(d.map(v => -v * k)), b = project(d.map(v => v * k)); line([[a[0], a[1]], [b[0], b[1]]], 'rgba(159,180,198,.45)', 2); if (G.on('labels')) text(n, b[0] + 10, b[1] - 6, 20, DIM, 'center', 800); });
      const all = [];
      PICK[V.key].forEach(shape => pts(shape).forEach(p => all.push([project(p), HUE[shape]])));
      all.sort((a, b) => b[0][2] - a[0][2]);
      all.forEach(([[x, y, d], colour]) => { G.ctx.globalAlpha = Math.max(0.25, Math.min(0.85, 0.55 - d * 0.4)); dot(x, y, 2.6, colour); });
      G.ctx.globalAlpha = 1; dot(cx, cy, 6, '#fff'); if (G.on('labels')) text('nucleus', cx + 12, cy + 16, 14, WHITE, 'left', 700);
      text('the dots show where the electron is likely to be found', 500, 615, 17, DIM, 'center', 700);
    },
    side() {
      let h = `<h2>Orbital shapes</h2>${chips('orb', V.key, Object.keys(PICK).map(k => [k, k]))}<p>${SAY[V.key]}</p>${row(btn('data-turn="1"', V.turn ? 'Stop turning' : 'Turn it', true))}`;
      h += '<h3>Check</h3>';
      if (V.done) return h + G.finished('you know how many orbitals and electrons each sublevel holds', 's has 1 orbital, p has 3, d has 5, with two electrons in each.') + row(btn('data-mode="fill"', 'Next: fill the orbitals'));
      const [q, o, right, why] = SQ[V.q];
      h += `<p class="small muted">Question ${V.q + 1} of ${SQ.length}</p><p>${q}</p>${chips('ans', V.pick, o.map((t, i) => [i, t]), { off: V.pick === right })}`;
      if (V.pick !== null) h += fb(V.pick === right ? 'good' : 'bad', V.pick === right ? why : 'Count the orbitals, then allow two electrons in each.') + (V.pick === right ? row(btn('data-nxt="1"', V.q < SQ.length - 1 ? 'Next question' : 'Finish')) : '');
      return h;
    },
    click(d) {
      if (d.orb) { V.key = d.orb; [V.angle, V.tilt] = VIEW[d.orb] || [0.6, 0.38]; }
      if (d.turn) V.turn = !V.turn;
      if (d.ans !== undefined && V.pick !== SQ[V.q][2]) V.pick = +d.ans;
      if (d.nxt) { if (V.q < SQ.length - 1) { V.q++; V.pick = null; } else V.done = true; }
      if (d.again) Object.assign(V, { q: 0, pick: null, done: false });
    },
  };

  // ---- 2. fill the orbitals -----------------------------------------------------------------------
  const CHARGES = { 3: [1], 4: [2], 7: [-3], 8: [-2], 9: [-1], 11: [1], 12: [2], 13: [3], 15: [-3], 16: [-2], 17: [-1], 19: [1], 20: [2], 21: [3], 24: [3], 25: [2], 26: [2, 3], 27: [2], 28: [2], 29: [1, 2], 30: [2], 31: [3], 35: [-1] };
  const TASKS = [[11, 0, 'a sodium atom'], [8, 0, 'an oxygen atom (watch the pairing)'], [20, 0, 'a calcium atom (which comes after 3p?)'], [26, 0, 'an iron atom'], [24, 0, 'a chromium atom (careful)'], [26, 3, 'an Fe³⁺ ion']];
  const HEAT = { 3: { from: 1, to: 2, nm: 670.8, say: '2s to 2p and back gives red light at 671 nm: lithium’s crimson flame.' }, 11: { from: 3, to: 4, nm: 589, say: '3s to 3p and back gives yellow light at 589 nm: sodium’s yellow flame.' }, 19: { from: 5, to: 7, nm: 766.5, say: '4s to 4p and back gives deep red light at 767 nm. A bigger jump, not shown here, gives violet. Together they look lilac.' } };
  const F = { z: 11, q: 0, boxes: null, msg: '', good: false, tries: 0, done: {}, heat: 0, heating: false };
  const blank = () => M.SUBS.map(([, k]) => Array(k).fill(0));
  const clear = () => Object.assign(F, { boxes: blank(), msg: '', good: false, tries: 0, heat: 0, heating: false });
  const choose = (z, q) => { F.z = z; F.q = q || 0; clear(); };
  clear();
  function boxAt(x, y) {
    for (let i = 0; i < AT.length; i++) for (let j = 0; j < M.SUBS[i][1]; j++) { const bx = AT[i][0] + j * CELL, by = AT[i][1]; if (x >= bx && x <= bx + 42 && y >= by && y <= by + 42) return [i, j]; }
    return null;
  }
  const fill = {
    draw(dt) {
      if (F.heating) { F.heat += dt / 5; if (F.heat >= 1) { F.heat = 1; F.heating = false; G.render(); } }
      table(50, 52, 50, 38, F.z);
      if (G.on('labels')) { text('s block', 100, 224, 14, '#d9a27a', 'center', 800); text('d block', 400, 224, 14, '#9fabef', 'center', 800); text('p block', 800, 224, 14, '#7fd6bd', 'center', 800); }
      const h = F.good && !F.q ? HEAT[F.z] : null, p = F.heat, up = h && p > 0.08 && p < 0.62;
      const shown = F.boxes.map((b, i) => (up && i === h.from ? b.map(() => 0) : up && i === h.to ? [1, 0, 0] : b));
      ladder(shown, (i) => (up && i === h.to ? GOLD : '#fff'));
      summary(fullName(F.z, F.q), F.boxes.map(b => b.reduce((a, c) => a + c, 0)), F.z - F.q);
      if (h && p > 0) {
        const [fx, fy] = AT[h.from], ty = AT[h.to][1], col = h.nm < 620 ? '#ffc41e' : h.nm < 700 ? '#ff5a5a' : '#c0392b';
        if (p <= 0.3) { line([[fx + 116, fy + 21], [fx + 48, fy + 21]], '#ff8f4d', 4); line([[fx + 60, fy + 12], [fx + 48, fy + 21], [fx + 60, fy + 30]], '#ff8f4d', 4); text('heat', fx + 122, fy + 21, 17, '#ff8f4d', 'left', 800); }
        if (p >= 0.62) { const q = (p - 0.62) / 0.38, wave = []; for (let k = 0; k <= 60; k++) wave.push([478 + 280 * q * k / 60, ty + 21 + Math.sin(k / 60 * 30) * 9]); line(wave, col, 4); text(`light, ${Math.round(h.nm)} nm`, 620, ty - 2, 17, col, 'center', 800); }
      }
    },
    press(x, y) {
      const z = tableHit(x, y, 50, 52, 50, 38); if (z) return choose(z);
      const b = boxAt(x, y);
      if (b) { const [i, j] = b; F.boxes[i][j] = (F.boxes[i][j] + 1) % 3; F.msg = ''; F.good = false; F.heat = 0; F.heating = false; }
    },
    side() {
      const next = TASKS.findIndex((t, i) => !F.done[i]), ions = CHARGES[F.z] || [];
      let h = `<h2>Fill the orbitals</h2><p class="small">Click a box to put electrons in it: once for one, twice for a pair, three times to empty it. Each box is one orbital.</p>
        <div class="field"><label for="el">Element</label> <select id="el">${M.SYMS.map((s, i) => `<option value="${i + 1}" ${i + 1 === F.z ? 'selected' : ''}>${i + 1} ${M.NAMES[i]}</option>`).join('')}</select></div>
        <div class="chips"><button type="button" class="chip" data-q="0" aria-pressed="${!F.q}">atom</button>${ions.map(q => `<button type="button" class="chip" data-q="${q}" aria-pressed="${F.q === q}">${ionSym(F.z, q)} ion</button>`).join('')}</div>
        ${row(btn('data-check="1"', 'Check my boxes'), btn('data-clear="1"', 'Empty them', true), F.tries > 1 && !F.good ? btn('data-fill="1"', 'Show me', true) : '')}`;
      if (F.msg) h += fb(F.good ? 'good' : 'bad', F.msg);
      if (F.good && HEAT[F.z] && !F.q) h += row(btn('data-heat="1"', F.heating ? 'Watch…' : 'Heat it in a flame')) + (F.heat >= 1 ? fb('good', `${HEAT[F.z].say} This is why <a href="../flame-lab/" target="_blank" rel="noopener">flame tests</a> work.`) : '');
      h += `<h3>Challenges</h3>${TASKS.map(([, , label], i) => `<div class="goal ${F.done[i] ? 'done' : ''}">${F.done[i] ? '✓ ' : ''}Build ${label}.${F.done[i] || i !== next ? '' : ` <button type="button" class="chip" data-task="${i}">Set it up</button>`}</div>`).join('')}`;
      if (next < 0) h += G.finished('you can fill orbitals', 'Lowest energy first, one in each orbital before pairing, and 4s is first in and first out.') + row(btn('data-mode="write"', 'Next: write it'));
      return h;
    },
    input(el) { if (el.id === 'el') { choose(+el.value); G.render(); } },
    click(d) {
      if (d.q !== undefined) choose(F.z, +d.q);
      if (d.task !== undefined) choose(TASKS[+d.task][0], TASKS[+d.task][1]);
      if (d.clear) clear();
      if (d.fill) { F.boxes = M.spread(M.config(F.z, F.q)); F.msg = `${M.notation(M.config(F.z, F.q))}. Empty the boxes and try it yourself.`; F.good = false; }
      if (d.check) {
        const why = M.check(F.boxes, F.z, F.q);
        F.heat = 0; F.heating = false;
        if (why) { F.tries++; F.msg = why; F.good = false; }
        else {
          F.good = true; F.msg = `<b>${M.notation(M.config(F.z, F.q))}</b>. ${F.q ? '' : `Period ${M.period(F.z)}, group ${M.group(F.z)}, ${M.block(F.z)} block.`}`;
          TASKS.forEach(([z, q], i) => { if (z === F.z && q === F.q) F.done[i] = true; });
        }
      }
      if (d.heat && F.good) { F.heat = 0; F.heating = true; }
      if (d.again) { F.done = {}; choose(11); }
    },
  };

  // ---- 3. write it ---------------------------------------------------------------------------------
  const WRITE = [[6, 0], [11, 0], [16, 0], [18, 0], [20, 0], [26, 0], [24, 0], [17, -1], [26, 2]];
  const W = { i: 0, val: '', msg: '', good: false, tries: 0, first: 0, done: false };
  const loadW = i => Object.assign(W, { i, val: '', msg: '', good: false, tries: 0 });
  const write = {
    draw() {
      const [z, q] = WRITE[W.i], counts = M.parse(W.val).counts;
      head(`${fullName(z, q)}: your boxes fill as you type`);
      text(W.val || 'type in the box beside the picture', 500, 130, W.val ? 36 : 22, W.val ? WHITE : '#4f6579', 'center', 800);
      text(`${z} protons, ${z - q} electrons`, 500, 200, 26, GOLD, 'center', 800);
      ladder(M.spread(counts)); summary(ionSym(z, q), counts, z - q);
    },
    side() {
      if (W.done) return '<h2>Write it</h2>' + G.finished('you can write electron configurations', `You got ${W.first} of ${WRITE.length} right first time. Full or noble gas shorthand, both are correct.`) + row(btn('data-mode="table"', 'Next: the periodic table'));
      const [z, q] = WRITE[W.i];
      let h = `<p class="small muted">${W.i + 1} of ${WRITE.length}</p><h2>${fullName(z, q)}</h2><p>Write its electron configuration. Type ordinary numbers, such as <b>1s2 2s2 2p4</b>, or start with a noble gas, such as <b>[He] 2s2 2p4</b>.</p>
        <p><input id="cfg" aria-label="Electron configuration" autocomplete="off" spellcheck="false" value="${W.val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" ${W.good ? 'disabled' : ''}></p>${row(btn('data-check="1"', 'Check', false, W.good), W.tries > 1 && !W.good ? btn('data-show="1"', 'Show me', true) : '')}`;
      if (W.msg) h += fb(W.good ? 'good' : 'bad', W.msg);
      if (W.good) h += row(btn('data-nxt="1"', W.i < WRITE.length - 1 ? 'Next' : 'Finish'));
      return h;
    },
    input(el) { if (el.id === 'cfg') { W.val = el.value; W.msg = ''; } },
    click(d) {
      const [z, q] = WRITE[W.i], full = () => `${M.notation(M.config(z, q))}${M.shorthand(z, q) === M.notation(M.config(z, q)) ? '' : `, or ${M.shorthand(z, q)}`}`;
      if (d.check && !W.good) {
        const r = M.parse(W.val), why = !W.val.trim() ? 'Type a configuration first.' : r.error || M.judge(r.counts, z, q);
        if (why) { if (W.val.trim()) W.tries++; W.msg = why; } else { W.good = true; if (!W.tries) W.first++; W.msg = `Yes: <b>${full()}</b>.`; }
      }
      if (d.show) { W.msg = `${full()}. Type it in yourself to carry on.`; }
      if (d.nxt) { if (W.i < WRITE.length - 1) loadW(W.i + 1); else W.done = true; }
      if (d.again) { W.first = 0; W.done = false; loadW(0); }
    },
  };

  // ---- 4. periodic table -------------------------------------------------------------------------
  const CLUES = [
    ['Which element is <b>[Ne] 3s² 3p⁴</b>?', 16], ['Which element is <b>[Ar] 4s¹</b>?', 19], ['Which element is <b>[He] 2s² 2p³</b>?', 7], ['Which element is <b>[Ar] 4s² 3d⁶</b>?', 26],
    ['Find the <b>p block</b> element in <b>period 3</b> with <b>three</b> outer electrons.', 13], ['An ion with a <b>2+</b> charge is <b>[Ar] 3d⁵</b>. Which element is it?', 25], ['Which element is <b>[Ar] 4s¹ 3d¹⁰</b>?', 29], ['Which element in period 4 ends in <b>4p³</b>?', 33],
  ];
  const T = { view: 'explore', z: 16, i: 0, pick: 0, first: 0, tries: 0, done: false };
  const TX = [50, 120, 50, 82];
  const tableMode = {
    draw() {
      head(T.view === 'explore' ? 'click any element' : 'find the element');
      const solved = T.view === 'find' && T.pick === CLUES[T.i][1];
      table(...TX, T.view === 'explore' ? T.z : solved ? 0 : T.pick, solved ? T.pick : 0);
      if (G.on('labels')) {
        text('s block: outer electron in an s orbital', 190, 490, 18, '#d9a27a', 'center', 800); text('d block: filling d', 480, 510, 18, '#9fabef', 'center', 800); text('p block: filling p', 800, 490, 18, '#7fd6bd', 'center', 800);
        for (let p = 1; p <= 4; p++) text(String(p), 30, 161 + (p - 1) * 82, 20, DIM, 'center', 800); text('period', 30, 100, 15, DIM, 'center', 700);
      }
      text('the period is the highest energy level in use', 500, 580, 20, DIM, 'center', 700);
    },
    press(x, y) {
      const z = tableHit(x, y, ...TX); if (!z) return;
      if (T.view === 'explore') { T.z = z; return; }
      if (T.done || T.pick === CLUES[T.i][1]) return;
      T.pick = z; T.tries++; if (z === CLUES[T.i][1] && T.tries === 1) T.first++;
    },
    side() {
      let h = `<h2>The periodic table</h2>${chips('view', T.view, [['explore', 'Explore'], ['find', 'Find it']])}`;
      if (T.view === 'explore') {
        const z = T.z, c = M.config(z);
        return h + `<h3>${z} ${M.NAMES[z - 1]}</h3><p><b>${M.notation(c)}</b></p>${M.shorthand(z) === M.notation(c) ? '' : `<p>${M.shorthand(z)}</p>`}<p class="small">Period <b>${M.period(z)}</b>: its highest energy level. Group <b>${M.group(z)}</b>, <b>${M.block(z)} block</b>.</p>${z === 24 || z === 29 ? fb('info', 'An exception: one 4s electron has moved into 3d.') : ''}<p class="small muted">Look down a group: the outer part of the configuration repeats. That is why elements in a group react alike.</p>${row(btn('data-view="find"', 'Try “Find it”'))}`;
      }
      if (T.done) return h + G.finished('you can read the table from configurations', `You got ${T.first} of ${CLUES.length} on your first try. Period, block, then position in the block.`) + row(btn('data-mode="evidence"', 'Next: the evidence'));
      const [q, z] = CLUES[T.i], right = T.pick === z;
      h += `<p class="small muted">${T.i + 1} of ${CLUES.length}</p><p>${q}</p><p class="small muted">Click the element on the table.</p>`;
      if (T.pick) h += fb(right ? 'good' : 'bad', right ? `Yes, ${M.NAMES[z - 1]}: ${M.notation(M.config(z))}.` : `That is ${M.NAMES[T.pick - 1]}: ${M.shorthand(T.pick)}. Use the highest level to find the period.`);
      if (right) h += row(btn('data-nxt="1"', T.i < CLUES.length - 1 ? 'Next' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.view) T.view = d.view;
      if (d.nxt) { if (T.i < CLUES.length - 1) Object.assign(T, { i: T.i + 1, pick: 0, tries: 0 }); else T.done = true; }
      if (d.again) Object.assign(T, { i: 0, pick: 0, tries: 0, first: 0, done: false });
    },
  };

  // ---- 5. evidence: ionisation energies -----------------------------------------------------------
  const EQ = {
    Na: { tab: 'sodium', q: 'How many electrons come off before the first big jump?', o: ['1', '2', '8'], right: 0, why: 'One electron is alone in the outer level. The next must come from level 2, which is closer to the nucleus.' },
    Mg: { tab: 'magnesium', q: 'How many electrons come off before the first big jump?', o: ['1', '2', '10'], right: 1, why: 'Two outer electrons (3s²). The third comes from level 2.' },
    Al: { tab: 'aluminium', q: 'How many electrons come off before the first big jump?', o: ['1', '2', '3'], right: 2, why: 'Three outer electrons (3s² 3p¹). There is a small step between 3p and 3s, then the big jump into level 2.' },
    X: { tab: 'mystery X', q: 'X is in period 3. Which group is it in?', o: ['group 2', 'group 13', 'group 14', 'group 16'], right: 2, why: 'Four electrons before the big jump, so four outer electrons: group 14. X is silicon.' },
    B: { tab: 'Be then B', q: 'Why is boron’s first ionisation energy <b>lower</b> than beryllium’s, even though boron has more protons?', o: ['Boron’s outer electron is in 2p, which is higher in energy than 2s', 'Boron has fewer electrons', 'Boron’s nucleus is weaker'], right: 0, why: 'A 2p electron sits a little higher in energy than a 2s electron, so it is easier to remove. This is evidence for sublevels.' },
    O: { tab: 'N then O', q: 'Why is oxygen’s <b>lower</b> than nitrogen’s?', o: ['Oxygen has a smaller nucleus', 'Oxygen has a pair in one 2p orbital, and the two repel', 'Oxygen is in a new energy level'], right: 1, why: 'Nitrogen has one electron in each 2p orbital. Oxygen has to pair one, and that electron is pushed away more easily. This is evidence for Hund’s rule.' },
  };
  const E = { view: 'Na', pick: {} };
  const solvedE = k => E.pick[k] === EQ[k].right;
  function successive(k) {
    const list = M.SUCCESSIVE[k], n = list.length, w = Math.min(60, 830 / n), lo = Math.log10(300), hi = Math.log10(400000), y = v => 560 - (Math.log10(v) - lo) / (hi - lo) * 470;
    head(`${k === 'X' ? 'mystery element X' : EQ[k].tab}: energy to remove each electron in turn`);
    [1000, 10000, 100000].forEach(v => { line([[110, y(v)], [960, y(v)]], '#24384c', 2); text(v.toLocaleString('en-AU'), 70, y(v), 16, DIM, 'center', 700); });
    text('kJ per mole (each line is × 10)', 120, 64, 15, DIM, 'left', 700);
    const outer = k === 'X' ? 4 : { Na: 1, Mg: 2, Al: 3 }[k];
    list.forEach((v, i) => {
      const x = 120 + i * w, inner = i >= n - 2, colour = !solvedE(k) ? '#6f8aa5' : i < outer ? GOLD : inner ? BAD : '#6fc3ff';
      box(x + 4, y(v), w - 8, 560 - y(v), 4, colour); text(String(i + 1), x + w / 2, 578, 15, DIM, 'center', 700);
    });
    text('which electron is being removed', 540, 604, 17, DIM, 'center', 700);
    if (solvedE(k) && G.on('labels')) { text('level 3', 130, 96, 18, GOLD, 'left', 800); text('level 2', 230, 96, 18, '#6fc3ff', 'left', 800); text('level 1', 330, 96, 18, BAD, 'left', 800); }
  }
  function firsts(k) {
    const x = z => 80 + (z - 3) * 57, y = v => 560 - v / 2200 * 470;
    head('first ionisation energy, lithium to argon');
    [500, 1000, 1500, 2000].forEach(v => { line([[60, y(v)], [960, y(v)]], '#24384c', 2); text(String(v), 34, y(v), 15, DIM, 'center', 700); });
    text('kJ per mole', 60, 64, 15, DIM, 'left', 700);
    const list = Object.keys(M.FIRST).map(Number), mark = k === 'B' ? [4, 5] : [7, 8];
    line(list.map(z => [x(z), y(M.FIRST[z])]), '#6f8aa5', 4);
    list.forEach(z => { dot(x(z), y(M.FIRST[z]), mark.includes(z) ? 13 : 8, mark.includes(z) ? GOLD : '#6fc3ff'); text(M.SYMS[z - 1], x(z), 585, 18, mark.includes(z) ? GOLD : WHITE, 'center', 800); if (mark.includes(z)) text(String(M.FIRST[z]), x(z), y(M.FIRST[z]) - 28, 18, GOLD, 'center', 800); });
    if (solvedE(k)) { const set = (name, v, y) => { text(name, 190, y + 21, 18, WHITE, 'right', 800); v.forEach((n, j) => orbitalBox(210 + j * 46, y, n, 40)); }; if (k === 'B') { set('Be outer: 2s', [2], 100); set('B outer: 2p', [1, 0, 0], 156); } else { set('N: 2p', [1, 1, 1], 100); set('O: 2p', [2, 1, 1], 156); } }
  }
  const evidence = {
    draw() { if (M.SUCCESSIVE[E.view]) successive(E.view); else firsts(E.view); },
    side() {
      const c = EQ[E.view], keys = Object.keys(EQ), n = keys.filter(solvedE).length;
      let h = `<h2>The evidence</h2><p class="small">How do we know? Measure the energy needed to pull electrons off atoms: the <b>ionisation energy</b>. A big value means the electron was held tightly.</p>${chips('view', E.view, keys.map(k => [k, `${solvedE(k) ? '✓ ' : ''}${EQ[k].tab}`]))}
        <p class="small muted">${n} of ${keys.length} explained.</p><h3>${c.q}</h3>${chips('ans', E.pick[E.view], c.o.map((t, i) => [i, t]), { stack: true, off: solvedE(E.view) })}`;
      if (E.pick[E.view] !== undefined) h += fb(solvedE(E.view) ? 'good' : 'bad', solvedE(E.view) ? c.why : 'Look at the graph again, and think about which level or orbital the electron comes from.');
      if (solvedE(E.view) && n < keys.length) h += row(btn('data-nxt="1"', 'Next graph'));
      if (n === keys.length) h += G.finished('you can use ionisation energies as evidence', 'Big jumps show the energy levels. The small dips show sublevels and pairing.') + row(btn('data-mode="start"', 'Back to the start'));
      return h;
    },
    click(d) {
      if (d.view) E.view = d.view;
      if (d.ans !== undefined && !solvedE(E.view)) E.pick[E.view] = +d.ans;
      if (d.nxt) E.view = Object.keys(EQ).find(k => !solvedE(k));
      if (d.again) { E.pick = {}; E.view = 'Na'; }
    },
  };

  G.start({ modes: { start, shapes, fill, write, table: tableMode, evidence } });
})();
