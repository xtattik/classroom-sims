// Galvanic Cell Builder: the page.
(function () {
  'use strict';
  const M = window.Cell, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench, D = window.MassDraw;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { H, sgn } = M;
  const GOLD = '#ffd166', DIM = '#9fb4c6', WHITE = '#eef6fb', EL = '#ffe45c', KP = '#ff9fb0', NO = '#8fd0ff', UP = '#7dffb0', AN = '#ff9f8a', CA = '#7dffb0';
  const url = new URLSearchParams(location.search), head = t => text(t, 500, 26, 25, GOLD, 'center', 800), rand = D.rand, c01 = D.clamp;
  const cap = w => w[0].toUpperCase() + w.slice(1), elec = h => (h.inert ? h.inert : h.name);

  // ---- pictures -------------------------------------------------------------------------------------------
  // the position a fraction f of the way along a bent line
  function along(pts, f) {
    const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = L.reduce((a, b) => a + b, 0); let d = (((f % 1) + 1) % 1) * tot;
    for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = L[i] ? d / L[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= L[i]; }
    return pts[pts.length - 1];
  }
  const sign = (x, y, r, s) => { line([[x - r * 0.5, y], [x + r * 0.5, y]], '#10202f', 2.4); if (s > 0) line([[x, y - r * 0.5], [x, y + r * 0.5]], '#10202f', 2.4); };
  const ball = (x, y, r, col, s) => { dot(x, y, r, col); if (s) sign(x, y, r, s); };
  function lcd(x, y, v, w) { box(x, y, w || 190, 84, 12, '#d9dee3'); box(x + 12, y + 12, (w || 190) - 24, 48, 6, '#0c1520'); text(v === null ? '– – –' : `${v < -0.004 ? '−' : ''}${Math.abs(v).toFixed(2)} V`, x + (w || 190) / 2, y + 37, 34, UP, 'center', 800); text('voltmeter', x + (w || 190) / 2, y + 72, 14, '#33444f', 'center', 700); }
  function fan(x, y, a) { box(x - 52, y - 46, 104, 92, 14, '#33485c'); dot(x, y, 38, '#1b2c3c'); for (let i = 0; i < 3; i++) { const t = a + i * 2.094; D.ellipse(G, x + Math.cos(t) * 19, y + Math.sin(t) * 19, 15, 9, '#dfe8ee'); } dot(x, y, 7, GOLD); }
  const BX = [90, 570], EX = [250, 750], TOP = 215;
  const solCol = (h, k) => { const s = h.sol; return s ? s + ('0' + Math.round(255 * k).toString(16)).slice(-2) : 'rgba(120,170,210,.16)'; };

  // o: { l, r ids, bridge, wire, dev: 'meter'|'motor', reading, run 0-1, clock, flow, ions, names, half, spin, big }
  function cell(o) {
    const ids = [o.l, o.r], p = M.pair(o.l, o.r), live = o.bridge && o.wire && p.volts > 0, an = p.anode === o.l ? 0 : 1, run = o.run || 0, spd = o.dev === 'motor' ? 1 : 0.45, t = o.clock * spd;
    // salt bridge: behind the beaker fronts
    const br = [[385, 440], [385, 268], [615, 268], [615, 440]];
    ids.forEach((id, i) => { // beaker and solution
      const h = H[id], x = BX[i], k = h.sol ? 0.42 * (live || run ? (i === an ? (h.inert ? 1 : 1 + 0.5 * run) : 1 - 0.75 * run) : 1) : 0;
      box(x + 4, 345, 332, 211, 12, solCol(h, k)); line([[x + 4, 345], [x + 336, 345]], '#7fa9c9', 2);
    });
    if (o.bridge) { line(br, 'rgba(215,232,244,.85)', 40); line(br, '#31495f', 30); if (!o.ions) text('salt bridge: KNO₃', 500, 238, 20, DIM); }
    ids.forEach((id, i) => { // electrode
      const h = H[id], x = EX[i], a = i === an && p.volts > 0, w = (o.big && o.big[i] ? 84 : 46), eat = !h.inert && a ? run * 0.6 : 0, wid = w * (1 - eat);
      box(x - w / 2, TOP, w, 135, 4, h.metal); box(x - wid / 2, 350, wid, 165 * (1 - eat * 0.35), 4, h.metal); box(x - w / 2 + 4, TOP + 4, 5, 125, 2, 'rgba(255,255,255,.25)');
      if (!h.inert && !a && run > 0) for (let j = 0; j < 46 * run; j++) dot(x + (j % 2 ? 1 : -1) * (w / 2 + rand(j) * 13 * run), 365 + rand(j + 60) * 148, 5 + rand(j + 9) * 6 * run, h.metal);
      if (h.gas) { line([[x - w / 2 - 22, 300], [x - w / 2 - 22, 535], [x - 8, 535]], '#c9d8e4', 5); for (let j = 0; j < 9; j++) { const f = (o.clock * 0.35 + j / 9) % 1; dot(x - w / 2 - 6 + rand(j) * (w + 12), 530 - f * 180, 4 + j % 3, 'rgba(235,246,255,.6)'); } }
      line([[BX[i], 300], [BX[i], 560], [BX[i] + 340, 560], [BX[i] + 340, 300]], '#9db6cb', 5);
      const role = o.names && p.volts > 0 ? (a ? 'anode (−)' : 'cathode (+)') : ''; if (role) { box(x - (i ? -44 : 164), 222, 120, 36, 8, a ? AN : CA); text(role, x - (i ? -104 : 104), 241, 19, '#10202f', 'center', 800); }
      if (o.half && p.volts > 0) { text(a ? M.oxidation(h) : M.reduction(h), BX[i] + 170, 586, 22, a ? AN : CA, 'center', 800); text(a ? 'oxidation: loses electrons' : 'reduction: gains electrons', BX[i] + 170, 613, 18, DIM); }
      else { text(`${cap(h.name)}${h.inert ? ` (${h.inert} electrode)` : ''}`, BX[i] + 170, 586, 23, WHITE, 'center', 800); text(h.inert ? `${h.ox[0][1]} and ${h.red[0][1]}` : `${h.red[0][1]} in ${h.ox[0][1]} solution`, BX[i] + 170, 613, 18, DIM); }
    });
    const wire = [[EX[0], TOP], [EX[0], 120], [EX[1], 120], [EX[1], TOP]];
    if (o.wire) line(wire, '#556b80', 9);
    if (live && o.flow) for (let j = 0; j < 16; j++) { const f = t * 0.09 + j / 16, [x, y] = along(an ? [...wire].reverse() : wire, f); ball(x, y, 9, EL, -1); }
    if (o.wire) { if (o.dev === 'motor') { fan(500, 118, o.spin || 0); } else { lcd(405, 72, o.reading === undefined ? (live ? M.r2(H[o.r].E - H[o.l].E) : 0) : o.reading); if (!o.plain) { dot(395, 120, 9, o.swap ? '#ff5a4d' : '#20303f'); dot(605, 120, 9, o.swap ? '#20303f' : '#ff5a4d'); } } }
    if (o.ions) {
      ids.forEach((id, i) => { // each dot of a metal ion leaves the anode or lands on the cathode
        const h = H[id], x = EX[i], a = i === an && p.volts > 0, W = 23, dirn = j => (j % 2 ? 1 : -1), P2 = (j, out) => { const f = (t * 0.16 + j * 0.381) % 1, d = out ? f : 1 - f; return [x + dirn(j) * (W + 6 + d * 92), 372 + rand(j + 5) * 130 + Math.sin(o.clock + j) * 5, f]; };
        const ic = h.sol || '#d9c8ff', two = h.inert && !h.gas; for (let j = 0; j < 8; j++) if (!live) ball(x + dirn(j) * (48 + rand(j) * 70), 372 + rand(j + 5) * 130 + Math.sin(o.clock + j) * 6, 11, two && j % 4 > 1 ? '#c9b3ff' : ic, id === 'i2' ? (j % 4 > 1 ? -1 : 0) : 1);
        if (live) for (let j = 0; j < 6; j++) { if (!h.inert || h.gas) { const [u, v] = P2(j, a); ball(u, v, 11, ic, 1); } else { const [u, v] = P2(j, j % 2 === 0); const oxd = (j % 2 === 0) === a; ball(u, v, 11, oxd ? ic : '#c9b3ff', id === 'i2' ? (oxd ? 0 : -1) : 1); } }
      });
      if (o.bridge) { for (let j = 0; j < 10; j++) { const k = j % 2, toRight = k ? an === 0 : an === 1, f = (live ? t * 0.07 : 0) + j / 10, [x, y] = along(toRight ? br : [...br].reverse(), f + (k ? 0 : 0.05)); ball(x + (x === 385 || x === 615 ? (k ? 7 : -7) : 0), y + (y === 268 ? (k ? 7 : -7) : 0), 8.5, k ? KP : NO, k ? 1 : -1); } ball(430, 236, 8, KP, 1); text('K⁺', 446, 237, 18, WHITE, 'left', 700); ball(525, 236, 8, NO, -1); text('NO₃⁻', 541, 237, 18, WHITE, 'left', 700); }
    }
    return { live, an, p };
  }
  // the E° ladder: how far apart are the two half-cells?
  // small: fits under the salt bridge, between the beakers
  function ladder(a, b, small) {
    const [x, y, w, h, ax, z] = small ? [406, 304, 188, 226, 44, 17] : [375, 70, 250, 265, 78, 19];
    const Y = v => y + (0.95 - v) / 3.4 * h; box(x, y - 14, w, h + 28, 12, '#0f1d2b'); line([[x + ax, y], [x + ax, y + h]], '#6d849a', 3); [0, -1, -2].forEach(v => { line([[x + ax - 8, Y(v)], [x + ax + 8, Y(v)]], '#6d849a', 2); text(sgn(v).replace(/\.00/, ''), x + ax - 14, Y(v), 15, DIM, 'right'); });
    const p = M.pair(a, b), same = !p.volts; [a, b].forEach((k, i) => { const v = H[k].E, near = Math.abs(H[a].E - H[b].E) < 0.3 && !same ? (v === Math.max(H[a].E, H[b].E) ? -9 : 9) : 0; if (same && i) return; dot(x + ax, Y(v), 8, k === p.cathode ? CA : AN); text(`${H[k].metal && !H[k].inert ? H[k].red[0][1] : H[k].ox[0][1]}  ${sgn(v)}${small ? '' : ' V'}`, x + ax + 18, Y(v) + near, z, WHITE, 'left', 800); });
    if (!same && p.volts > 0.7) { line([[x + ax + 26, Y(H[p.cathode].E) + 13], [x + ax + 26, Y(H[p.anode].E) - 13]], GOLD, 3); text(`${small ? '' : 'gap '}${p.volts.toFixed(2)} V`, x + ax + 38, (Y(H[a].E) + Y(H[b].E)) / 2, z, GOLD, 'left', 800); }
  }

  // ---- 0. walkthrough -------------------------------------------------------------------------------------
  const Zc = (c, x) => cell({ l: 'zn', r: 'cu', bridge: true, wire: true, dev: 'motor', clock: c, spin: c * 4, ...x });
  const blob = (x, y, r, t, col) => { dot(x, y, r, col); text(t, x, y + 1, r * 0.62, '#10202f', 'center', 800); };
  const intro = [
    { t: 'Zinc gives electrons to copper ions', p: '<p>Put zinc metal in blue copper sulfate solution. Each zinc atom hands <b>2 electrons</b> to a copper ion.</p><ul><li>Zn <b>loses</b> electrons: that’s <b>oxidation</b>.</li><li>Cu²⁺ <b>gains</b> electrons: that’s <b>reduction</b>.</li></ul><p>Remember <b>OIL RIG</b>: Oxidation Is Loss, Reduction Is Gain.</p>',
      fig: (g, c) => { head('one handover'); const t = c % 6, e = c01((t - 1.2) / 1.6); blob(290, 300, 85, e > 0.05 ? 'Zn²⁺' : 'Zn', '#a9b4bf'); blob(710, 300, 85, e >= 1 ? 'Cu' : 'Cu²⁺', e >= 1 ? '#d9804a' : '#3f8fe8'); [0, 1].forEach(i => { if (e < 1) ball(375 + e * 250, 270 + i * 60 - Math.sin(e * 3.14) * 40, 18, EL, -1); }); text(e < 1 ? '2 electrons change hands' : 'done: Zn²⁺ and Cu', 500, 480, 28, GOLD, 'center', 700); },
      ask: ['What happens to the zinc?', ['it’s oxidised', 'it’s reduced'], 0, 'It loses electrons, so it’s oxidised.'] },
    { t: 'Make the electrons take the long way', p: '<p>When they touch, the electrons jump straight across and all you get is a bit of heat.</p><p>So keep them <b>apart</b>. Put the zinc in one beaker and the copper ions in another, then join the metals with a wire. Now the electrons have to go <b>through the wire</b>, and on the way they can do a job, like turning a fan.</p><p>That’s a <b>galvanic cell</b>. Every battery works like this.</p>',
      fig: (g, c) => { head('electrons go through the wire and turn the fan'); Zc(c, { flow: true }); },
      ask: ['Where do the electrons travel?', ['through the solution', 'through the wire', 'through the salt bridge'], 1, 'Electrons only go through the metal parts. In the solutions, it’s ions that move.'] },
    { t: 'Two half-cells', p: '<p>Each beaker is a <b>half-cell</b>: a metal strip (an <b>electrode</b>) in a solution of its own ions.</p><ul><li>The <b>anode</b> is where <b>oxidation</b> happens. Here it’s zinc, and it slowly dissolves.</li><li>The <b>cathode</b> is where <b>reduction</b> happens. Here it’s copper, and it gets thicker.</li></ul><p>Remember <b>AN OX</b> and <b>RED CAT</b>.</p>',
      fig: (g, c) => { head('zinc dissolves, copper builds up'); Zc(c, { flow: true, names: true, half: true, run: c01((c % 12) / 10) }); },
      ask: ['Electrons leave the zinc and pile up there first. So the anode is the…', ['negative end', 'positive end'], 0, 'The anode is the source of electrons, so it’s the negative end of the cell.'] },
    { t: 'What the salt bridge is for', p: '<p>Think of a one-way footbridge between two crowded rooms. If people only ever leave one room and arrive in the other, it soon jams.</p><p>Here, Zn²⁺ ions pile up on the left (too much <b>+</b>), and Cu²⁺ ions get used up on the right (too little <b>+</b>). The <b>salt bridge</b> lets its own ions drift in to even things up: NO₃⁻ to the anode side, K⁺ to the cathode side.</p><p>No salt bridge, no current.</p>',
      fig: (g, c) => { head('ions even up the charge'); Zc(c, { flow: true, ions: true }); },
      ask: ['Which way do the negative ions (NO₃⁻) go?', ['to the zinc side', 'to the copper side'], 0, 'Extra Zn²⁺ is building up there, and negative ions balance it. <b>An</b>ions go to the <b>an</b>ode.'] },
    { t: 'Voltage is the size of the drop', p: '<p>Think of a waterfall. The higher the drop, the harder the water pushes.</p><p>Every half-cell has a number for how strongly it <b>pulls</b> electrons, called its <b>standard reduction potential</b>, <b>E°</b>. The voltage is the <b>gap</b> between the two numbers.</p><p>Copper is +0.34 and zinc is −0.76. The gap is 0.34 − (−0.76) = <b>1.10 V</b>.</p>',
      fig: () => { head('the gap between two half-cells'); const Y = v => 330 - v * 260; line([[300, 90], [300, 580]], '#6d849a', 4); [[0.34, 'copper  +0.34 V', CA], [-0.76, 'zinc  −0.76 V', AN]].forEach(([v, t, c]) => { line([[300, Y(v)], [640, Y(v)]], c, 7); text(t, 665, Y(v), 29, WHITE, 'left', 800); }); line([[286, Y(0)], [314, Y(0)]], '#cfe3ef', 4); text('0.00 (hydrogen)', 275, Y(0), 22, DIM, 'right'); D.arrow(G, 460, Y(-0.05) + 5, 460, Y(0.34) + 14, GOLD, 5); D.arrow(G, 460, Y(-0.37), 460, Y(-0.76) - 10, GOLD, 5); text('1.10 V', 460, Y(-0.21), 38, GOLD, 'center', 800); },
      ask: ['You swap zinc for magnesium, which is −2.36. The voltage will be…', ['smaller', 'bigger', 'the same'], 1, 'Magnesium is further from copper, so the gap is bigger: 0.34 − (−2.36) = 2.70 V.'] },
    { t: 'Which one is the cathode?', p: '<p>The half-cell with the <b>more positive</b> E° pulls electrons harder. It wins them, so it’s <b>reduced</b>, and it’s the <b>cathode</b>. The other one has to give them up.</p><p class="ask"><b>E°cell = E°cathode − E°anode</b></p><p>If the answer is positive, the reaction goes by itself. We say it’s <b>spontaneous</b>.</p>',
      fig: () => { head('a tug of war for electrons'); [[230, 'Zn', '−0.76', AN, 62], [770, 'Cu²⁺', '+0.34', CA, 92]].forEach(([x, s, e, c, r]) => { blob(x, 290, r, s, c); text(e + ' V', x, 430, 32, WHITE, 'center', 800); }); line([[295, 290], [676, 290]], '#c9b28a', 9); [430, 470, 510, 550, 590].forEach(x => ball(x + 30, 290, 16, EL, -1)); D.arrow(G, 520, 215, 660, 215, GOLD, 7); text('more positive: pulls harder', 700, 500, 26, CA, 'center', 700); },
      ask: ['Iron is −0.44 and lead is −0.13. Which is the cathode?', ['iron', 'lead'], 1, '−0.13 is more positive than −0.44, so lead is the cathode.'] },
  ];
  const start = Les.tab(intro, ['Build a cell', 'data-mode="build"']);

  // ---- 1. build -------------------------------------------------------------------------------------------
  const IDS = ['mg', 'al', 'zn', 'fe', 'ni', 'pb', 'h2', 'cu', 'i2', 'fe3', 'ag'], okId = (k, d) => (H[url.get(k)] ? url.get(k) : d), pre = url.get('on') === '1';
  const S = { l: okId('a', 'zn'), r: okId('b', 'cu'), bridge: pre, wire: pre, dev: 'meter', run: 0, spin: 0, seen: {} }, gotB = {};
  const short = k => (H[k].inert ? { h2: 'H⁺ / H₂', i2: 'I₂ / I⁻', fe3: 'Fe³⁺ / Fe²⁺' }[k] : H[k].red[0][1]);
  const alive = () => S.bridge && S.wire && M.pair(S.l, S.r).volts > 0, vNow = () => M.pair(S.l, S.r).volts;
  const G1 = B.goals([
    ['on', 'Get a <b>voltage reading</b> from zinc and copper.', () => alive() && S.dev === 'meter' && [S.l, S.r].sort().join() === 'cu,zn', 'It needs both: the wire for electrons and the salt bridge for ions.'],
    ['big', 'Build a cell of more than <b>2.5 V</b>.', () => alive() && vNow() > 2.5, 'A big gap needs one half-cell high on the E° ladder and one low down.'],
    ['cu', 'Make <b>copper</b> the <b>anode</b>, so it dissolves.', () => alive() && M.pair(S.l, S.r).anode === 'cu', 'Anode or cathode isn’t a fixed job. It depends on which partner pulls harder.'],
    ['zero', 'Build a complete cell that reads <b>0.00 V</b>.', () => S.bridge && S.wire && S.dev === 'meter' && S.l === S.r, 'Both sides pull equally, so the electrons have no reason to move.'],
    ['run', 'Join a <b>fan</b> and run it until the anode is nearly gone.', () => S.run >= 0.97 && !H[M.pair(S.l, S.r).anode || 'h2'].inert, 'That’s a flat battery: the anode, or the ions at the cathode, have been used up.'],
  ], gotB);
  const build = {
    draw(dt) {
      const live = alive(); if (live && S.dev === 'motor') { S.spin += dt * 3 * vNow(); const was = S.run; S.run = Math.min(1, S.run + dt * 0.075); if (was < 0.97 && S.run >= 0.97) { if (G1.check()) G.render(); } } const flat = S.run >= 1;
      head(!S.wire ? 'two half-cells, not joined yet' : !S.bridge ? 'the wire is on, but the circuit isn’t complete' : !vNow() ? 'both sides pull equally' : flat ? 'the cell has gone flat' : 'the cell is running');
      cell({ ...S, bridge: S.bridge, clock: flat ? 0 : G.clock, flow: G.on('flow') && !flat, ions: G.on('ions'), names: G.on('names'), half: G.on('half'), reading: flat ? 0 : undefined, plain: true });
      if (G.on('height')) ladder(S.l, S.r, true);
    },
    side() {
      const p = M.pair(S.l, S.r), live = alive();
      let h = `<h2>Build a cell</h2><h3>Left half-cell</h3>${chips('l', S.l, IDS.map(k => [k, short(k)]))}<h3>Right half-cell</h3>${chips('r', S.r, IDS.map(k => [k, short(k)]))}<h3>Join them up</h3>${row(btn('data-wire="1"', S.wire ? 'Take the wire off' : 'Connect the wire', true), btn('data-bridge="1"', S.bridge ? 'Take the salt bridge out' : 'Put the salt bridge in', true))}${chips('dev', S.dev, [['meter', 'Voltmeter'], ['motor', 'Fan']])}`;
      if (S.wire && !S.bridge) h += fb('info', '0.00 V. The first few electrons made one side too positive and the other too negative, and that stopped the rest. The ions need a way across.');
      else if (S.bridge && !S.wire) h += fb('info', 'The electrons have no path from one metal to the other yet.');
      else if (live && S.run >= 1) h += fb('info', 'It’s flat. Choose a half-cell again to start fresh.');
      else if (live) h += fb('good', `${sgnV(S)} ${cap(H[p.cathode].name)} pulls electrons harder, so electrons flow from the ${H[p.anode].name} side to the ${H[p.cathode].name} side.${S.dev === 'meter' && p.cathode === S.l ? ' The minus sign only means the red lead is on the anode.' : ''}`);
      if (live && G.on('half')) h += `<p class="ask"><b>Overall:</b> ${M.overall(p.cathode, p.anode).text}</p>`;
      return h + G1.html('you can build a cell and say what each part does', 'Next, make some predictions.') + (Object.keys(gotB).length === 5 ? row(btn('data-mode="predict"', 'Predict and test')) : '<p class="small muted">Stuck? Switch on the E° ladder under the picture.</p>');
    },
    click(d) {
      if (d.l || d.r) { if (d.l) S.l = d.l; if (d.r) S.r = d.r; S.run = 0; } if (d.wire) S.wire = !S.wire; if (d.bridge) S.bridge = !S.bridge; if (d.dev) S.dev = d.dev;
      if (d.again) G1.reset(); else G1.check();
    },
  };
  const sgnV = s => (s.dev === 'meter' ? `The meter reads ${H[s.r].E < H[s.l].E ? '−' : ''}${M.pair(s.l, s.r).volts.toFixed(2)} V.` : `The fan spins, driven by ${M.pair(s.l, s.r).volts.toFixed(2)} V.`);

  // ---- 2. predict and test --------------------------------------------------------------------------------
  const nt = (t, s) => { if (s.over) text(t, 500, 60, 22, GOLD, 'center', 700); };
  const pr = (s, o) => cell({ clock: s.clock, wire: true, bridge: true, dev: 'meter', plain: true, ...o }), done = (s, at) => s.over || s.p > at;
  const predict = P.predict({
    title: 'Predict and test', done: ['you have tested six ideas about cells', 'Next, work out some voltages yourself.'], next: ['Work out the voltage', 'volts'],
    rounds: [
      { title: 'No salt bridge', secs: 5, go: 'Connect the wire', intro: 'Zinc and copper half-cells sit side by side. You connect the wire and voltmeter, but there’s <b>no salt bridge</b>.', ask: 'what does the voltmeter read?', options: [['full', '1.10 V, the same as with a bridge'], ['half', 'about half of 1.10 V'], ['zero', '0.00 V']], right: 'zero', draw(g, s) { pr(s, { l: 'zn', r: 'cu', bridge: false, wire: s.on || s.over, reading: 0 }); nt('no path for the ions, so no current', s); }, saw: 'The meter stayed on 0.00 V.',
        why: [['w', 'the wire was too long', 'The wire is fine. It’s the same one as before.'], ['c', 'charge would build up in each beaker, and nothing can balance it', ''], ['e', 'the electrons need the salt bridge to travel through', 'Electrons never go through the salt bridge. Ions do.']], whyRight: 'c', because: 'A circuit has to be a complete loop. Electrons carry the charge in the wire and <b>ions</b> carry it in the salt bridge. Break either part and it all stops.' },
      { title: 'Which strip gets heavier?', secs: 9, go: 'Run it for a day', intro: 'You weigh both metal strips, run a zinc and copper cell with a fan for a day, then weigh them again.', ask: 'what has changed?', options: [['zn', 'zinc is heavier, copper is lighter'], ['same', 'both weigh the same as before'], ['cu', 'copper is heavier, zinc is lighter']], right: 'cu', draw(g, s) { pr(s, { l: 'zn', r: 'cu', dev: 'motor', spin: s.on ? s.clock * 4 : 0, flow: s.on, ions: s.on, run: s.over ? 1 : s.on ? s.p : 0 }); nt('zinc dissolved, and copper came out of solution', s); }, saw: 'The zinc strip shrank. The copper strip grew a rough new coat, and the blue faded.',
        why: [['e', 'copper gained electrons, and electrons are heavy', 'Electrons have almost no mass. Something else landed on the strip.'], ['m', 'zinc atoms went across the wire to the copper', 'Atoms can’t move through a wire. Look at what is in each solution.'], ['i', 'Zn turned into Zn²⁺ ions, and Cu²⁺ ions turned into Cu metal', '']], whyRight: 'i', because: 'Anode: Zn → Zn²⁺ + 2e⁻. Cathode: Cu²⁺ + 2e⁻ → Cu. The blue colour <b>is</b> the Cu²⁺, so it fades as they’re used up.' },
      { title: 'Swap in magnesium', secs: 5, go: 'Swap zinc for magnesium', intro: 'A zinc and copper cell reads 1.10 V. You swap the zinc half-cell for magnesium. E° is −0.76 for zinc and −2.36 for magnesium.', ask: 'what happens to the voltage?', options: [['up', 'it goes up'], ['same', 'it stays at 1.10 V'], ['down', 'it goes down, because −2.36 is a smaller number']], right: 'up', draw(g, s) { pr(s, { l: done(s, 0.4) ? 'mg' : 'zn', r: 'cu', flow: true }); ladder(done(s, 0.4) ? 'mg' : 'zn', 'cu', true); }, saw: 'It went up from 1.10 V to 2.70 V.',
        why: [['h', 'magnesium is a lighter metal', 'Mass doesn’t set the voltage. Look at the ladder.'], ['g', 'magnesium is further below copper, so the gap is bigger', ''], ['m', 'more magnesium dissolves', 'How much dissolves depends on how long you run it, not on the voltage.']], whyRight: 'g', because: '0.34 − (−2.36) = 2.70 V. Magnesium holds its electrons more loosely than zinc does, so the drop is bigger.' },
      { title: 'Bigger strips', secs: 5, go: 'Use the wide strips', intro: 'You build the zinc and copper cell again, but with strips <b>twice as wide</b>.', ask: 'what does the voltmeter read?', options: [['two', '2.20 V'], ['same', '1.10 V'], ['half', '0.55 V']], right: 'same', draw(g, s) { pr(s, { l: 'zn', r: 'cu', flow: true, big: done(s, 0.35) ? [1, 1] : null }); nt('wider strips, same voltage', s); }, saw: 'It still read 1.10 V.',
        why: [['l', 'the wider strips were made of a different metal', 'Same metals, just wider.'], ['p', 'the voltage depends on which half-cells you use, not on how big they are', ''], ['b', 'the salt bridge was too small', 'The bridge didn’t change anything here.']], whyRight: 'p', because: 'A wider waterfall isn’t a taller one. An AA and a AAA battery are both 1.5 V for the same reason. The bigger one just lasts longer and can supply more current.' },
      { title: 'Copper meets silver', secs: 6, go: 'Join them', intro: 'Copper was the cathode with zinc, magnesium, iron and lead. Now you join it to <b>silver</b> (+0.80). Copper is +0.34.', ask: 'which way will the electrons go?', options: [['cu', 'from silver to copper, because copper is the cathode'], ['ag', 'from copper to silver'], ['no', 'nowhere, both are positive']], right: 'ag', draw(g, s) { pr(s, { l: 'cu', r: 'ag', wire: s.on || s.over, flow: true, names: s.over }); nt('copper is the anode this time', s); }, saw: 'They went from copper to silver, and the meter read 0.46 V.',
        why: [['s', 'silver has the more positive E°, so it pulls harder', ''], ['v', 'silver is worth more', 'True, but electrons don’t care about price.'], ['z', 'both numbers are positive, so they add', 'The reading was 0.46, which is 0.80 − 0.34. It’s still a gap.']], whyRight: 's', because: 'Compare the two you have in front of you. The more positive one is always the cathode. So copper is oxidised here: Cu → Cu²⁺ + 2e⁻.' },
      { title: 'Straight in the beaker', secs: 7, go: 'Drop them in', intro: 'No wires now. You put a <b>copper</b> strip into zinc sulfate solution, and a <b>zinc</b> strip into copper sulfate solution.', ask: 'where will there be a reaction?', options: [['both', 'in both'], ['zn', 'only zinc in copper sulfate'], ['cu', 'only copper in zinc sulfate']], right: 'zn', draw(g, s) { const p = s.over ? 1 : s.on ? s.p : 0; [[90, '#d9804a', 'Cu strip in Zn²⁺', 0], [570, '#a9b4bf', 'Zn strip in Cu²⁺', 1]].forEach(([x, m, t, r]) => { box(x + 4, 320, 332, 236, 12, r ? `rgba(63,143,232,${0.42 - 0.3 * p})` : 'rgba(120,170,210,.16)'); const y = 190 + (s.on || s.over ? Math.min(1, p * 5) * 60 : 0); box(x + 145, y, 50, 270, 4, m); if (r) for (let j = 0; j < 70 * p; j++) dot(x + 145 + rand(j) * 50 + (j % 2 ? 5 : -5), 335 + rand(j + 40) * 180, 4 + rand(j + 9) * 6, '#a8552a'); line([[x, 280], [x, 560], [x + 340, 560], [x + 340, 280]], '#9db6cb', 5); text(t, x + 170, 592, 24, WHITE, 'center', 800); if (s.over) text(r ? '0.34 − (−0.76) = +1.10 V' : '−0.76 − 0.34 = −1.10 V', x + 170, 100, 25, r ? UP : AN, 'center', 800); }); }, saw: 'The zinc strip grew a red-brown coat of copper. The copper strip just sat there.',
        why: [['c', 'copper metal doesn’t react with anything', 'It does with silver ions. You just saw that.'], ['p', 'only that pair gives a positive E°cell', ''], ['b', 'copper sulfate is blue', 'The colour doesn’t cause it. Work out E° for the one gaining minus the one losing.']], whyRight: 'p', because: 'Take the one that <b>would</b> gain electrons minus the one that <b>would</b> lose them. Positive means it goes by itself. Negative means it won’t, but the reverse will.' },
    ],
  });

  // ---- 3. work out the voltage ----------------------------------------------------------------------------
  const Q = { level: [1, 2, 3].includes(+url.get('level')) ? +url.get('level') : 1, count: 0, last: '' };
  function newQ() { const q = M.question(Q.level, Math.random, Q.last); Object.assign(Q, { q, last: q.key, step: 0, pick: null, val: '', msg: '', eq: null, opts: G.shuffle(M.equations(q)), way: null, tries: 0 }); }
  newQ();
  const hm = id => `${M.reduction(H[id])}`;
  const volts = {
    draw() {
      const q = Q.q, solved = Q.step >= 4; head(solved ? 'your cell, running' : 'your two half-cells');
      cell({ l: q.a, r: q.b, bridge: solved, wire: solved, clock: G.clock, flow: solved, ions: solved && G.on('ions'), names: Q.step > 0 && (G.on('names') || solved), half: Q.step > 2 || (G.on('half') && Q.step > 0), dev: 'meter', plain: true, reading: solved ? q.volts : undefined });
      if (Q.step > 0 && !solved) ladder(q.a, q.b); else if (!solved) { box(340, 90, 320, 96, 14, '#1b3045'); text('E° values are in the panel', 500, 138, 22, DIM); }
    },
    side() {
      const q = Q.q, c = H[q.cathode], a = H[q.anode], st = Q.step, dn = [];
      let h = `<h2>Work out the voltage</h2>${chips('level', Q.level, [[1, 'Level 1: 2 electrons each'], [2, 'Level 2: different numbers'], [3, 'Level 3: mixed half-cells']])}<p>A cell is made from these two half-cells:</p><p class="ask">${[q.a, q.b].map(k => `${hm(k)} &nbsp; <b>${sgn(H[k].E)} V</b>`).join('<br>')}</p>`;
      if (st > 0) dn.push(`${cap(c.name)} is the cathode, because ${sgn(c.E)} is more positive than ${sgn(a.E)}.`);
      if (st > 1) dn.push(`E°cell = ${sgn(c.E)} − (${sgn(a.E)}) = <b>${sgn(q.volts)} V</b>`);
      if (st > 2) dn.push(`Overall: <b>${M.overall(q.cathode, q.anode).text}</b>`);
      if (st > 3) dn.push(`Electrons flow through the wire from ${a.name} to ${c.name}.`);
      if (dn.length) h += `<ul class="oks">${dn.map(x => `<li>${x}</li>`).join('')}</ul>`;
      if (st === 0) h += `<h3>Step 1. Which one is the cathode?</h3>${chips('cat', Q.pick, [q.a, q.b].map(k => [k, cap(H[k].name)]))}${Q.msg ? fb('bad', Q.msg) : '<p class="small muted">The cathode pulls electrons harder, so it has the more positive E°.</p>'}`;
      if (st === 1) h += `<h3>Step 2. What is E°cell?</h3><div class="field"><label for="vv">E°cathode − E°anode =</label> <input id="vv" inputmode="text" autocomplete="off" value="${Q.val.replace(/"/g, '')}"> V ${btn('data-vcheck="1"', 'Check')}</div>${Q.msg ? fb('bad', Q.msg) : ''}${Q.tries > 2 ? row(btn('data-vshow="1"', 'Show me the working', true)) : ''}`;
      if (st === 2) h += `<h3>Step 3. Which is the overall equation?</h3>${chips('eqn', Q.eq, Q.opts.map((o, i) => [i, o[0]]), { stack: true })}${Q.msg ? fb('bad', Q.msg) : `<p class="small muted">Keep the cathode reaction. Flip the anode one. Match the electrons, then add.</p>`}`;
      if (st === 3) h += `<h3>Step 4. Which way do electrons flow in the wire?</h3>${chips("way", Q.way, [["ab", `from ${H[q.a].name} to ${H[q.b].name}`], ["ba", `from ${H[q.b].name} to ${H[q.a].name}`]], { stack: true })}${Q.msg ? fb('bad', Q.msg) : ''}`;
      if (st === 4) h += fb('good', `Done. The meter agrees: ${q.volts.toFixed(2)} V. It’s positive, so this reaction goes by itself.`) + row(btn('data-new="1"', 'Another one'), btn('data-tobench="1"', 'Open it in the cell builder', true)) + `<p class="small muted">You’ve finished ${Q.count} so far.</p>`;
      return h;
    },
    input(el) { if (el.id === 'vv') Q.val = el.value; },
    click(d) {
      const q = Q.q, next = () => { Q.step++; Q.msg = ''; Q.tries = 0; };
      if (d.level) { Q.level = +d.level; newQ(); } if (d.new) newQ();
      if (d.cat) { Q.pick = d.cat; if (d.cat === q.cathode) next(); else Q.msg = `Not that one. ${sgn(H[q.cathode].E)} is ${H[q.cathode].E < 0 ? 'closer to zero, so it’s' : ''} more positive than ${sgn(H[q.anode].E)}. Look for the higher one on the ladder.`; }
      if (d.vcheck) { const v = parseFloat(Q.val.replace(/[−–]/g, '-').replace(/[^\d.+-]/g, '')); if (Number.isNaN(v)) { Q.msg = 'Type a number first, like 1.10.'; return; } Q.tries++; Q.msg = M.voltHint(v, q); if (!Q.msg) next(); }
      if (d.vshow) next();
      if (d.eqn !== undefined) { Q.eq = +d.eqn; const o = Q.opts[Q.eq]; if (o[1]) next(); else Q.msg = o[2]; }
      if (d.way) { Q.way = d.way; if ((d.way === 'ab' ? q.a : q.b) === q.anode) { next(); Q.count++; } else Q.msg = 'The anode loses electrons, so they start there.'; }
      if (d.tobench) { Object.assign(S, { l: q.a, r: q.b, bridge: true, wire: true, dev: 'meter', run: 0 }); document.querySelector('nav [data-mode="build"]').click(); }
    },
  };

  // ---- 4. virtual prac ------------------------------------------------------------------------------------
  // readings wobble a little, like a real voltmeter
  const wob = () => (Math.random() - 0.5) * 0.02, PM = ['mg', 'zn', 'fe', 'pb', 'ag'], T = { part: ['A', 'B', 'C'].includes((url.get('part') || '').toUpperCase()) ? url.get('part').toUpperCase() : 'A', m: 'zn', red: false, got: {}, cur: null, pair: 'zn-ag', guess: {}, val: '', two: {}, dil: 0.1, dgot: {}, msg: '' };
  const PAIRS = [['zn', 'ag'], ['mg', 'pb'], ['fe', 'ag'], ['zn', 'pb']], pk = () => T.pair.split('-');
  const pracCell = () => (T.part === 'A' ? [T.m, 'cu'] : T.part === 'B' ? pk() : ['zn', 'cu']);
  const prac = {
    draw() {
      const [l, r] = pracCell(); head({ A: 'Part A: each metal against copper', B: 'Part B: predict first, then measure', C: 'Part C: dilute the copper solution' }[T.part]);
      cell({ l, r, bridge: true, wire: true, dev: 'meter', reading: T.cur, swap: T.red, clock: G.clock, flow: false }); text('red lead', T.red ? 330 : 670, 96, 18, '#ff8a80', 'center', 700); text('black lead', T.red ? 670 : 330, 96, 18, DIM, 'center', 700);
      if (T.part === 'C') { box(BX[1] + 215, 470, 116, 40, 8, 'rgba(12,22,34,.8)'); text(`${T.dil.toFixed(T.dil < 0.1 ? 3 : 2)} mol/L`, BX[1] + 273, 491, 18, GOLD, 'center', 800); }
    },
    side() {
      const f = v => (v === undefined ? '' : v.toFixed(2)), lead = `${row(btn('data-lead="1"', 'Swap the leads', true), btn('data-read="1"', 'Take a reading'))}${T.msg ? fb('info', T.msg) : ''}`;
      let h = `<h2>Virtual prac</h2>${chips('part', T.part, [['A', 'A: against copper'], ['B', 'B: predict a cell'], ['C', 'C: dilute it']])}`;
      if (T.part === 'A') {
        h += `<p class="small">The copper half-cell stays put. Swap the other metal, take a reading, and record which metal is on the <b>red</b> lead when the reading is positive. All solutions are 0.10 mol/L.</p>${chips('metal', T.m, PM.map(k => [k, cap(H[k].name)]))}${lead}<div class="scroll"><table class="t"><tr><th>Cell</th><th>Positive terminal</th><th>Measured (V)</th></tr>${PM.map(k => `<tr><td>${H[k].red[0][1]} and Cu</td><td>${T.got[k] === undefined ? '' : cap(k === 'ag' ? 'silver' : 'copper')}</td><td>${f(T.got[k])}</td></tr>`).join('')}</table></div>`;
        if (PM.every(k => T.got[k] !== undefined)) h += `<div class="done"><h3>All five measured</h3><p>Which metal gave up its electrons most easily? Rank all six, then compare your order with the E° table. Then work out E°cell for each one. How close did you get?</p></div>${row(btn('data-part="B"', 'Next: predict a cell'))}`;
      } else if (T.part === 'B') {
        const k = T.pair, [x, y] = pk(), g = T.guess[k];
        h += `<p class="small">Now two metals without copper. Work out E°cell <b>first</b>, then measure it.</p>${chips('pair', k, PAIRS.map(p => [p.join('-'), `${H[p[0]].red[0][1]} and ${H[p[1]].red[0][1]}`]))}<p class="ask">${[x, y].map(i => `${hm(i)} &nbsp; <b>${sgn(H[i].E)} V</b>`).join('<br>')}</p>`;
        h += g === undefined ? `<div class="field"><label for="pg">I predict</label> <input id="pg" inputmode="decimal" autocomplete="off" value="${T.val.replace(/"/g, '')}"> V ${btn('data-guess="1"', 'Lock it in')}</div>${T.msg ? fb('bad', T.msg) : ''}` : lead;
        h += `<div class="scroll"><table class="t"><tr><th>Cell</th><th>Predicted (V)</th><th>Measured (V)</th></tr>${PAIRS.map(p => p.join('-')).map(p => `<tr><td>${p.split('-').map(i => H[i].red[0][1]).join(' and ')}</td><td>${f(T.guess[p])}</td><td>${f(T.two[p])}</td></tr>`).join('')}</table></div>`;
        if (T.two[k] !== undefined) { const e = M.pair(x, y).volts, d = Math.abs(T.guess[k] - e); h += d < 0.006 ? fb('good', `Your prediction was right: E°cell = ${e.toFixed(2)} V. The reading is a bit lower.${x === 'mg' ? ' It’s lowest for magnesium, because its oxide coat gets in the way.' : ''} What else could be different from standard conditions?`) : fb('info', `E°cell = ${sgn(H[M.pair(x, y).cathode].E)} − (${sgn(H[M.pair(x, y).anode].E)}) = ${e.toFixed(2)} V. Compare that with your working.`); }
      } else {
        h += `<p class="small">Use the zinc and copper cell. Keep the zinc solution at 0.10 mol/L, and make the copper solution more dilute.</p><h3>Copper sulfate solution</h3>${chips('dil', T.dil, [[0.1, '0.10 mol/L'], [0.01, '0.010 mol/L'], [0.001, '0.0010 mol/L']])}${lead}<div class="scroll"><table class="t"><tr><th>[Cu²⁺] (mol/L)</th><th>Measured (V)</th></tr>${[[0.1, '0.10'], [0.01, '0.010'], [0.001, '0.0010']].map(([v, t]) => `<tr><td>${t}</td><td>${f(T.dgot[v])}</td></tr>`).join('')}</table></div>`;
        if (Object.keys(T.dgot).length === 3) h += `<div class="done"><h3>All three measured</h3><p>Zn + Cu²⁺ ⇌ Zn²⁺ + Cu. You took away some Cu²⁺. Which way does Le Chatelier’s principle say this shifts, and does your voltage agree?</p></div>`;
      }
      return h + '<p class="small muted">These readings come from a model, not from a real experiment, so don’t report them as your own prac results.</p>';
    },
    input(el) { if (el.id === 'pg') T.val = el.value; },
    click(d) {
      const reset = () => { T.cur = null; T.msg = ''; };
      if (d.part) { T.part = d.part; T.red = d.part === 'A' ? false : T.red; reset(); } if (d.metal) { T.m = d.metal; reset(); } if (d.pair) { T.pair = d.pair; T.val = ''; reset(); } if (d.dil) { T.dil = +d.dil; reset(); } if (d.lead) { T.red = !T.red; reset(); }
      if (d.guess) { const v = parseFloat(T.val.replace(/[−–]/g, '-')); if (Number.isNaN(v)) T.msg = 'Type your predicted voltage first.'; else { T.guess[T.pair] = v; T.msg = ''; } }
      if (d.read) {
        const [l, r] = pracCell(), v0 = T.part === 'C' ? -M.lab('zn', T.dil) : M.lab2(r, l), v = (T.red ? -1 : 1) * (v0 + wob()); T.cur = v;
        if (v < 0) T.msg = 'It’s negative, so the red lead is on the anode. Swap the leads and read it again.'; else { T.msg = `Recorded. ${cap(H[T.red ? l : r].name)} is the positive terminal, so it’s the cathode.`; if (T.part === 'A') T.got[T.m] = v; else if (T.part === 'B') T.two[T.pair] = v; else T.dgot[T.dil] = v; }
      }
    },
  };

  G1.check();
  G.start({ modes: { start, build, predict, volts, prac } });
  G.started = true;
})();
