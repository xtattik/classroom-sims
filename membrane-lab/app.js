// Membrane Transport Lab: the page.
(function () {
  'use strict';
  const M = window.MemModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff', INK = '#10202c';
  const HEAD = '#e8a25c', TAIL = '#c9b27a', PROT = '#7d8ff0', CARR = '#4fb58a', PUMP = '#d96fb0';
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const label = (t, x, y, colour, size) => { if (G.on('labels')) text(t, x, y, size || 16, colour || DIM, 'center', 700); };

  // ---- the membrane -------------------------------------------------------------------------------
  // A bilayer across the stage, centred on y, with gaps where proteins sit.
  function bilayer(y, gaps, x0, x1) {
    for (let x = (x0 || 10) + 12; x < (x1 || 990); x += 24) {
      if ((gaps || []).some(([a, b]) => x > a - 12 && x < b + 12)) continue;
      [[-34, 1], [34, -1]].forEach(([dy, dir]) => {
        line([[x - 4, y + dy], [x - 6, y + dy + dir * 30]], TAIL, 3); line([[x + 4, y + dy], [x + 6, y + dy + dir * 30]], TAIL, 3);
        dot(x, y + dy, 11, HEAD);
      });
    }
  }
  // A channel: two halves with a gap down the middle.
  function channel(x, y) { box(x - 34, y - 48, 25, 96, 10, PROT); box(x + 9, y - 48, 25, 96, 10, PROT); }
  // A carrier: opens to one side, then the other. open: 0 = facing up, 1 = facing down.
  function carrier(x, y, open, colour) {
    const o = Math.max(0, Math.min(1, open));
    [-1, 1].forEach(s => {
      const c = G.ctx; c.beginPath();
      c.moveTo(x + s * (6 + 22 * (1 - o)), y - 48); c.lineTo(x + s * 40, y - 48); c.lineTo(x + s * 40, y + 48); c.lineTo(x + s * (6 + 22 * o), y + 48); c.closePath();
      c.fillStyle = colour || CARR; c.fill();
    });
  }
  const atp = (x, y, on) => { box(x - 34, y - 14, 68, 28, 14, on ? GOLD : '#3a4a5a'); text(on ? 'ATP' : 'no ATP', x, y + 1, 15, on ? INK : DIM, 'center', 800); };

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const wander = (i, t, a) => [Math.sin(t * 0.7 + i * 2.4) * a, Math.cos(t * 0.6 + i * 1.7) * a];
  const cloud = (n, x, y, w, h, colour, t, r) => {
    const cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) { const [dx, dy] = wander(i, t, 9); dot(x + (i % cols + 0.5) * w / cols + dx, y + (Math.floor(i / cols) + 0.5) * h / rows + dy, r || 10, colour); }
  };
  const intro = [
    { t: 'A wall with doors', p: '<p>Every cell is wrapped in a <b>cell membrane</b>. It keeps the inside of the cell different from the outside, but food and oxygen still have to get in, and wastes have to get out.</p><p>Think of a <b>fly screen</b>: air goes straight through, flies do not. A membrane is <b>selectively permeable</b>: it lets some things through and not others.</p>',
      fig: (g, t) => { head('a cell: outside, membrane, inside'); g.ctx.beginPath(); g.ctx.ellipse(500, 340, 270, 210, 0, 0, 7); g.ctx.fillStyle = '#1d4a52'; g.ctx.fill(); g.ctx.lineWidth = 16; g.ctx.strokeStyle = HEAD; g.ctx.stroke(); text('inside the cell', 500, 340, 28, WHITE, 'center', 800); text('cell membrane', 500, 105, 22, HEAD, 'center', 800); text('outside', 110, 340, 24, DIM, 'center', 800); cloud(5, 800, 160, 160, 360, '#ff8f7a', t); },
      ask: ['A membrane that lets only some substances through is called…', ['waterproof', 'selectively permeable', 'solid'], 1, 'Permeable means things can pass. Selectively means only some of them.'] },
    { t: 'What it is made of', p: '<p>The membrane is mostly a double layer of <b>phospholipids</b>. Each has a <b>head</b> that mixes well with water and two <b>tails</b> that avoid water. So the tails hide in the middle, away from the water on both sides.</p><p><b>Proteins</b> sit in the layer and act as doors. <b>Cholesterol</b> helps keep it flexible but not floppy, and <b>glycoproteins</b> (proteins with sugar chains) help cells recognise each other.</p>',
      fig: () => {
        head('the phospholipid bilayer'); bilayer(330, [[250, 316], [610, 690]]); channel(283, 330); carrier(650, 330, 0);
        [460, 484].forEach(x => box(x - 5, 306, 10, 34, 5, '#ffe08a')); line([[650, 282], [650, 240], [622, 212]], GOOD, 4); line([[650, 250], [684, 214]], GOOD, 4); [[622, 212], [684, 214], [650, 240]].forEach(([x, y]) => dot(x, y, 9, GOOD));
        [['channel protein', 283, 200], ['glycoprotein', 650, 180], ['cholesterol', 472, 250], ['head (likes water)', 130, 250], ['tails (avoid water)', 135, 440], ['carrier protein', 650, 420]].forEach(([s, x, y]) => text(s, x, y, 19, WHITE, 'center', 700));
        line([[130, 265], [130, 290]], WHITE, 2); line([[135, 425], [135, 345]], WHITE, 2); line([[472, 264], [472, 304]], WHITE, 2);
        text('water outside', 880, 130, 22, BLUE, 'center', 800); text('water inside the cell', 850, 560, 22, BLUE, 'center', 800);
      },
      ask: ['Why do the tails point to the middle?', ['They are heavier', 'They avoid water, and there is water on both sides'], 1, 'The double layer keeps every tail away from the water.'] },
    { t: 'Diffusion: spreading out', p: '<p>Particles are always moving at random. If there are more on one side, more happen to wander away from that side than come back. That net movement from <b>higher</b> to <b>lower</b> concentration is <b>diffusion</b>.</p><p>Spray deodorant at one end of the change room and soon everyone can smell it. It costs the cell <b>no energy</b>.</p>',
      fig: (g, t) => { head('before and after'); box(60, 110, 400, 420, 18, '#16283a'); box(540, 110, 400, 420, 18, '#16283a'); line([[260, 110], [260, 530]], DIM, 2, [8, 8]); line([[740, 110], [740, 530]], DIM, 2, [8, 8]); cloud(24, 70, 130, 180, 380, '#ff8f7a', t); cloud(12, 550, 130, 180, 380, '#ff8f7a', t); cloud(12, 750, 130, 180, 380, '#ff8f7a', t + 2); text('all on one side', 260, 565, 24, WHITE, 'center', 800); text('spread evenly', 740, 565, 24, WHITE, 'center', 800); },
      ask: ['When the two sides are even, the particles…', ['stop moving', 'keep moving, equally in both directions'], 1, 'There is no net change, but they never stop.'] },
    { t: 'Straight through, or through a door', p: '<p><b>Small particles with no charge</b>, like oxygen and carbon dioxide, slip between the phospholipids: <b>simple diffusion</b>.</p><p>Glucose is too big and polar, and ions are charged, so the oily middle stops them. They need a protein. This is <b>facilitated diffusion</b>: still from high to low, still no energy.</p>',
      fig: (g, t) => {
        head('simple and facilitated diffusion'); bilayer(330, [[640, 720]]); channel(680, 330); const p = (t % 3) / 3;
        dot(230, 180 + p * 300, 13, '#ff8f7a'); dot(330, 180 + ((p + 0.5) % 1) * 300, 13, '#ff8f7a'); dot(680, 180 + p * 300, 11, '#b79cff');
        cloud(8, 130, 80, 300, 160, '#ff8f7a', t); cloud(8, 560, 80, 300, 160, '#b79cff', t);
        text('oxygen: between the lipids', 280, 560, 22, WHITE, 'center', 800); text('sodium ion: through a channel', 690, 560, 22, WHITE, 'center', 800);
      },
      ask: ['Which one needs a protein to cross?', ['oxygen', 'carbon dioxide', 'a sodium ion'], 2, 'It is charged, so it cannot get through the oily middle.'] },
    { t: 'Osmosis: water’s turn', p: '<p>Water moves too. Where lots of salt or sugar is dissolved, there is less free water.</p><p><b>Osmosis</b> is the net movement of water across a selectively permeable membrane, from the <b>dilute</b> side (more free water) to the <b>concentrated</b> side (less free water).</p><p>A memory line: <b>water follows the salt</b>.</p>',
      fig: (g, t) => {
        head('water moves towards the concentrated side'); box(60, 100, 880, 460, 18, '#16314a'); line([[500, 100], [500, 560]], HEAD, 12, [30, 14]);
        cloud(40, 80, 120, 400, 420, BLUE, t, 8); cloud(20, 520, 120, 400, 420, BLUE, t + 1, 8); cloud(18, 520, 130, 400, 400, WHITE, t * 0.4 + 3, 13);
        const x = 420 + ((t % 2) / 2) * 160; dot(x, 330, 14, BLUE); line([[410, 370], [590, 370]], GOLD, 6); line([[570, 356], [592, 370], [570, 384]], GOLD, 6);
        text('dilute: lots of water', 280, 590, 22, BLUE, 'center', 800); text('concentrated: much dissolved salt', 720, 590, 22, WHITE, 'center', 800);
      },
      ask: ['A cell is put in very salty water. Water will mostly move…', ['into the cell', 'out of the cell', 'nowhere'], 1, 'The outside is more concentrated, so water leaves the cell.'] },
    { t: 'Active transport: pushing uphill', p: '<p>Sometimes a cell needs to move something from <b>low</b> to <b>high</b> concentration. That is uphill, so it takes energy from <b>ATP</b> (made by cellular respiration) and a protein <b>pump</b>.</p><p>It is like bailing water out of a leaky tinnie: stop working and it comes back.</p>',
      fig: (g, t) => { head('a pump uses ATP to move particles uphill'); bilayer(330, [[455, 545]]); carrier(500, 330, 1 - Math.abs((t % 3) / 1.5 - 1), PUMP); cloud(26, 90, 70, 820, 180, '#b79cff', t); cloud(5, 90, 420, 820, 180, '#b79cff', t + 2); dot(500, 450 - ((t % 3) / 3) * 250, 11, '#b79cff'); atp(610, 420, true); text('many outside', 870, 270, 20, WHITE, 'center', 800); text('few inside', 870, 400, 20, WHITE, 'center', 800); },
      ask: ['What does active transport need that diffusion does not?', ['energy from ATP', 'a higher concentration on the starting side'], 0, 'It works against the gradient, so it has to be powered.'] },
  ];
  const start = Les.tab(intro, ['Get something across', 'data-mode="gate"']);

  // ---- 1. the gate --------------------------------------------------------------------------------
  const MEM = 320, CH = 250, CA = 750, PU = 500;
  const S = { key: 'o2', channel: false, carrier: false, pump: false, atp: true, parts: [], inW: 0, outW: 0, since: 0, pumpT: 0, carryT: 0, got: {} };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sideY = inside => (inside ? rnd(MEM + 80, 610) : rnd(60, MEM - 80));
  function particle(inside) { const a = rnd(0, 7); return { x: rnd(30, 970), y: sideY(inside), vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, inside, move: null }; }
  function fill(outside, inside) {
    S.parts = []; for (let i = 0; i < outside; i++) S.parts.push(particle(false)); for (let i = 0; i < inside; i++) S.parts.push(particle(true));
    S.inW = S.outW = S.since = 0;
  }
  const sub = () => M.SUBSTANCES[S.key];
  const load = key => { S.key = key; fill(sub().outside, sub().inside); };
  load('o2');
  const count = inside => S.parts.filter(p => p.inside === inside && !p.move).length + S.parts.filter(p => p.move && p.move.to === inside).length;
  const GOALS = [
    ['o2', 'Get oxygen into the cell until both sides are about even.', () => S.key === 'o2' && S.inW > 6 && Math.abs(count(true) - count(false)) <= 4, 'Simple diffusion: no protein and no energy needed. Watch the crossings: they never stop, there is just no net change now.'],
    ['co2', 'Now clear carbon dioxide out of the cell.', () => S.key === 'co2' && S.outW > 6 && count(true) <= count(false) + 4, 'Each substance follows its own gradient. Oxygen goes in while carbon dioxide comes out.'],
    ['glucose', 'Get glucose into the cell.', () => S.key === 'glucose' && count(true) >= 14, 'A carrier protein changes shape to pass glucose through. This is facilitated diffusion.'],
    ['ion', 'Let sodium ions flow with their gradient.', () => S.key === 'na' && S.channel && !S.pump && S.inW >= 3, 'A channel is a water-filled tunnel. It is facilitated diffusion, so it needs no ATP.'],
    ['pump', 'Get sodium inside the cell down to 4 or fewer.', () => S.key === 'na' && count(true) <= 4 && S.pump && S.atp, 'Pumping from low to high concentration is active transport. Switch the ATP off and see what a channel then does to your hard work.'],
  ];
  const goals = B.goals(GOALS, S.got);
  const openSet = () => [S.channel && [CH - 40, CH + 40], S.carrier && [CA - 44, CA + 44], S.pump && [PU - 44, PU + 44]].filter(Boolean);
  function stepParticles(dt) {
    const r = M.routes(S.key, S);
    S.since += dt; S.pumpT += dt; S.carryT = Math.max(0, S.carryT - dt);
    S.parts.forEach(p => {
      if (p.move) {
        const m = p.move; m.t += dt / m.secs;
        p.x += (m.x - p.x) * Math.min(1, dt * 8); p.y = m.y0 + (m.y1 - m.y0) * Math.min(1, m.t);
        if (m.t >= 1) { p.inside = m.to; p.move = null; const a = rnd(0.3, 2.8) * (p.inside ? 1 : -1); p.vx = Math.cos(a) * 90; p.vy = Math.sin(a) * 90; if (m.to) S.inW++; else S.outW++; }
        return;
      }
      if (Math.random() < dt * 0.8) { const a = rnd(0, 7); p.vx = Math.cos(a) * 90; p.vy = Math.sin(a) * 90; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 14 || p.x > 986) { p.vx *= -1; p.x = Math.max(14, Math.min(986, p.x)); }
      const top = p.inside ? MEM + 56 : 52, bottom = p.inside ? 620 : MEM - 56;
      const atMembrane = p.inside ? p.y < top : p.y > bottom;
      if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy); }
      if (p.y > bottom) { p.y = bottom; p.vy = -Math.abs(p.vy); }
      if (!atMembrane) return;
      const go = (x, secs) => { p.move = { t: 0, secs, x, y0: p.y, y1: p.inside ? MEM - 62 : MEM + 62, to: !p.inside }; };
      if (r.passive === 'lipid' && Math.random() < 0.7) go(p.x, 0.9);
      else if (r.passive === 'channel' && Math.abs(p.x - CH) < 110) go(CH, 0.8);
      else if (r.passive === 'carrier' && Math.abs(p.x - CA) < 190 && S.carryT <= 0) { S.carryT = 0.45; go(CA, 1); }
    });
    // The pump takes one ion from inside at a time and puts it outside.
    if (r.active && S.pumpT > 0.4) {
      const inside = S.parts.filter(p => p.inside && !p.move);
      if (inside.length) {
        const p = inside.reduce((a, b) => (Math.hypot(a.x - PU, a.y - MEM) < Math.hypot(b.x - PU, b.y - MEM) ? a : b));
        p.move = { t: 0, secs: 0.9, x: PU, y0: p.y, y1: MEM - 70, to: false }; S.pumpT = 0;
      }
    }
  }
  const netText = () => {
    if (S.since < 3 || S.inW + S.outW === 0) return S.since < 3 ? 'watching…' : 'nothing is crossing';
    const gap = count(false) - count(true);
    if (M.routes(S.key, S).active) return 'pumping out';
    if (!M.routes(S.key, S).passive) return 'none';
    return gap > 4 ? 'into the cell' : gap < -4 ? 'out of the cell' : 'none: about even';
  };
  const gate = {
    draw(dt) {
      stepParticles(dt);
      box(0, 0, 1000, MEM, 0, 'rgba(111,195,255,.06)'); box(0, MEM, 1000, 640 - MEM, 0, 'rgba(79,181,138,.12)');
      text('outside the cell', 20, 28, 20, BLUE, 'left', 800); text('inside the cell', 20, 612, 20, GOOD, 'left', 800);
      bilayer(MEM, openSet());
      if (S.channel) { channel(CH, MEM); label('channel', CH, MEM + 66, WHITE); }
      if (S.carrier) { carrier(CA, MEM, S.carryT > 0 ? 1 - S.carryT / 0.45 : 0); label('glucose carrier', CA, MEM + 66, WHITE); }
      if (S.pump) { carrier(PU, MEM, S.atp ? Math.min(1, S.pumpT / 0.4) : 0, PUMP); label('sodium pump', PU, MEM + 66, WHITE); atp(PU + 90, MEM + 62, S.atp); }
      const s = sub(), big = S.key === 'protein' ? 26 : S.key === 'glucose' ? 13 : 9;
      S.parts.forEach(p => { if (S.key === 'glucose') { const c = G.ctx; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(p.x + big * Math.cos(i * Math.PI / 3), p.y + big * Math.sin(i * Math.PI / 3)); c.closePath(); c.fillStyle = s.colour; c.fill(); } else dot(p.x, p.y, big, s.colour); });
      if (G.on('numbers')) { box(850, 14, 136, 34, 10, '#16283a'); text(`outside ${count(false)}`, 918, 31, 17, WHITE, 'center', 800); box(850, 592, 136, 34, 10, '#16283a'); text(`inside ${count(true)}`, 918, 609, 17, WHITE, 'center', 800); }
      B.say('nOut', String(count(false))); B.say('nIn', String(count(true))); B.say('net', netText());
      if (goals.check()) G.render();
    },
    side() {
      const s = sub();
      let h = `<h2>Get it across</h2><p class="small">Choose a substance, then decide what the membrane needs.</p>${chips('sub', S.key, Object.keys(M.SUBSTANCES).map(k => [k, M.SUBSTANCES[k].symbol]))}<p class="small"><b>${s.name[0].toUpperCase() + s.name.slice(1)}</b>: ${s.kind}.</p>
        <h3>In the membrane</h3><div class="chips">${[['channel', 'Sodium channel'], ['carrier', 'Glucose carrier'], ['pump', 'Sodium pump'], ['atp', 'ATP supply']].map(([k, t]) => `<button type="button" class="chip" data-part="${k}" aria-pressed="${S[k]}">${S[k] ? '✓ ' : ''}${t}</button>`).join('')}</div>
        <div class="readout"><div>outside<b id="nOut">${count(false)}</b></div><div>inside<b id="nIn">${count(true)}</b></div><div>net movement<b id="net" style="font-size:.95rem">${netText()}</b></div></div>
        ${row(btn('data-reset="1"', 'Put the particles back', true))}`;
      if (S.key === 'protein') h += fb('info', 'Too big for any channel or carrier here. Cells move things this size inside <b>vesicles</b>: see tab 5.');
      return h + goals.html('you can move substances across a membrane', 'Down the gradient is free (simple or facilitated diffusion). Up the gradient costs ATP.') + (GOALS.every(g => S.got[g[0]]) ? row(btn('data-mode="speed"', 'Next: how fast?')) : '');
    },
    click(d) {
      if (d.sub) load(d.sub);
      if (d.part) { S[d.part] = !S[d.part]; S.since = 0; S.inW = S.outW = 0; }
      if (d.reset) fill(sub().outside, sub().inside);
      if (d.again) { goals.reset(); load(S.key); }
    },
  };

  // ---- 2. how fast? -------------------------------------------------------------------------------
  const CONC = [1, 2, 4, 8, 16, 32, 64];
  const R = { sub: 'o2', c: 8, carriers: 1, data: {}, guess: {}, t: 0, why: null };
  const rateNow = () => (R.sub === 'o2' ? M.diffusionRate(R.c) : M.facilitatedRate(R.c, R.carriers));
  const seriesKey = (s, n) => (s === 'o2' ? 'o2' : `g${n}`);
  const SERIES = { o2: ['oxygen', '#ff8f7a'], g1: ['glucose, 1 carrier', GOLD], g2: ['glucose, 2 carriers', GOOD] };
  const has = k => Object.keys(R.data[k] || {}).length;
  const speed = {
    draw(dt) {
      R.t += dt;
      head('rate of uptake: how much gets in each second');
      bilayer(150, R.sub === 'glucose' ? (R.carriers === 2 ? [[140, 228], [280, 368]] : [[210, 298]]) : [], 20, 420);
      const col = R.sub === 'o2' ? '#ff8f7a' : GOLD;
      if (R.sub === 'glucose') (R.carriers === 2 ? [184, 324] : [254]).forEach((x, i) => { const busy = Math.min(1, R.c / (8 + R.c)), p = (R.t * (0.4 + busy) + i * 0.5) % 1; carrier(x, 150, p); dot(x, 100 + 100 * p, 11, col); });
      else for (let i = 0; i < Math.min(8, Math.ceil(R.c / 8)); i++) { const p = (R.t * 0.5 + i * 0.37) % 1; dot(60 + i * 47, 80 + 140 * p, 9, col); }
      for (let i = 0; i < R.c; i++) dot(34 + (i % 22) * 18 + Math.sin(R.t + i) * 4, 56 + Math.floor(i / 22) * 16 + Math.cos(R.t * 0.8 + i) * 3, 6, col);
      text(`outside: ${R.c} units`, 220, 250, 18, WHITE, 'center', 800); text('inside: kept nearly empty', 220, 276, 16, DIM, 'center', 700);
      // the graph
      const L = 500, T = 80, W = 460, H = 480, X = c => L + c / 64 * W, Y = v => T + H - v / 80 * H;
      box(440, 56, 540, 560, 14, '#16283a');
      for (let v = 0; v <= 80; v += 20) { line([[L, Y(v)], [L + W, Y(v)]], '#2b4158', 1); text(String(v), L - 22, Y(v), 15, DIM, 'center', 700); }
      for (let c = 0; c <= 64; c += 16) { line([[X(c), T], [X(c), T + H]], '#2b4158', 1); text(String(c), X(c), T + H + 18, 15, DIM, 'center', 700); }
      text('concentration outside (units)', L + W / 2, T + H + 44, 16, WHITE, 'center', 700);
      const c = G.ctx; c.save(); c.translate(458, T + H / 2); c.rotate(-Math.PI / 2); text('rate of uptake (particles per second)', 0, 0, 16, WHITE, 'center', 700); c.restore();
      Object.keys(SERIES).forEach((k, n) => {
        const pts = Object.keys(R.data[k] || {}).map(Number).sort((a, b) => a - b).map(x => [X(x), Y(R.data[k][x])]);
        if (pts.length > 1) line(pts, SERIES[k][1], 3); pts.forEach(p => dot(p[0], p[1], 7, SERIES[k][1]));
        if (pts.length) { dot(520, 96 + n * 26, 7, SERIES[k][1]); text(SERIES[k][0], 536, 96 + n * 26, 16, WHITE, 'left', 700); }
      });
    },
    side() {
      const k = seriesKey(R.sub, R.carriers);
      let h = `<h2>How fast?</h2><p>Does a bigger difference in concentration always mean faster uptake? Measure it.</p><h3>1. Predict for each: if the concentration outside keeps doubling, the rate will…</h3>`;
      h += ['o2', 'glucose'].map(s => `<p class="small"><b>${s === 'o2' ? 'Oxygen (simple diffusion)' : 'Glucose (through carriers)'}</b></p>${chips(`g${s}`, R.guess[s], [['up', 'keep doubling'], ['level', 'level off'], ['same', 'not change']], { off: has(s === 'o2' ? 'o2' : 'g1') > 0 })}`).join('');
      if (!R.guess.o2 || !R.guess.glucose) return h + '<p class="small muted">Make both predictions first.</p>';
      h += `<h3>2. Measure</h3>${chips('sub2', R.sub, [['o2', 'Oxygen'], ['glucose', 'Glucose']])}${R.sub === 'glucose' ? chips('n', R.carriers, [[1, '1 carrier'], [2, '2 carriers']]) : ''}<p class="small">Concentration outside:</p>${chips('c', R.c, CONC.map(c => [c, c]))}${row(btn('data-measure="1"', 'Measure the rate'), btn('data-clear="1"', 'Clear graph', true))}`;
      h += (R.data[k] && R.data[k][R.c] !== undefined) ? fb('info', `At ${R.c} units, ${SERIES[k][0]} enters at <b>${R.data[k][R.c].toFixed(1)}</b> particles per second.`) : '';
      h += `<p class="small muted">Points so far: oxygen ${has('o2')}, glucose ${has('g1')}${has('g2') ? `, 2 carriers ${has('g2')}` : ''}. You need 5 oxygen and 5 glucose.</p>`;
      // Say plainly, for each substance, whether the prediction matched what was measured.
      const PICK = { up: 'keep doubling', level: 'level off', same: 'not change' };
      const verdict = (name, guess, right, happened) => fb(guess === right ? 'good' : 'bad', `<b>${name}</b>: you predicted “${PICK[guess]}”. ${guess === right ? 'Your prediction was right' : 'Your prediction was not right this time'}: ${happened}.`);
      if (has('o2') >= 5) h += verdict('Oxygen', R.guess.o2, 'up', 'the rate doubles every time the concentration doubles, so it is a straight line');
      if (has('g1') >= 5) h += verdict('Glucose', R.guess.glucose, 'level', 'the rate climbs at first, then levels off');
      if (has('o2') >= 5 && has('g1') >= 5) {
        h += `<h3>3. Explain: why does the glucose line flatten?</h3>${chips('why', R.why, [['busy', 'The carriers are all busy, like every checkout at the supermarket being full'], ['tired', 'The carriers run out of ATP'], ['full', 'The inside of the cell fills up']], { off: R.why === 'busy' })}`;
        if (R.why === 'tired') h += fb('bad', 'Facilitated diffusion uses no ATP.');
        if (R.why === 'full') h += fb('bad', 'In this test the inside is kept nearly empty.');
        if (R.why === 'busy') h += fb('good', `Each carrier can only work so fast. Once they are all busy, more glucose outside makes little difference. Try 2 carriers and see the ceiling rise.`) + G.finished('you can tell simple and facilitated diffusion apart from a graph', 'A straight line keeps rising. A curve that levels off means something is being used to capacity.') + row(btn('data-mode="water"', 'Next: water on the move'));
      }
      return h;
    },
    click(d) {
      if (d.go2) R.guess.o2 = d.go2; if (d.gglucose) R.guess.glucose = d.gglucose;
      if (d.sub2) R.sub = d.sub2; if (d.n) R.carriers = +d.n; if (d.c) R.c = +d.c;
      if (d.measure) { const k = seriesKey(R.sub, R.carriers); (R.data[k] = R.data[k] || {})[R.c] = rateNow(); }
      if (d.clear) R.data = {};
      if (d.why) R.why = d.why;
      if (d.again) { R.data = {}; R.guess = {}; R.why = null; }
    },
  };

  // ---- 3. water: cells in solutions ---------------------------------------------------------------
  const smooth = p => p * p * (3 - 2 * p);
  const solutes = (n, clock, clear) => {
    for (let i = 0; i < n; i++) {
      const x = 40 + (i * 137.5) % 920, y = 110 + (i * 89.3) % 490;
      if (clear(x, y)) continue;
      dot(x + Math.sin(clock * 0.6 + i) * 6, y + Math.cos(clock * 0.5 + i) * 6, 7, WHITE);
    }
  };
  const arrows = (dir, p, from) => {
    if (!dir || p <= 0 || p >= 1) return;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([ux, uy]) => {
      const a = from + (ux ? 40 : 0), k = (p * 4) % 1, far = a + 90, at = dir > 0 ? far - 70 * k : a + 70 * k;
      const x = 500 + ux * at, y = 345 + uy * at; dot(x, y, 10, BLUE);
      const tip = dir > 0 ? -1 : 1; line([[x - ux * tip * 4 - uy * 9, y - uy * tip * 4 - ux * 9], [x + ux * tip * 16, y + uy * tip * 16], [x - ux * tip * 4 + uy * 9, y - uy * tip * 4 + ux * 9]], BLUE, 4);
    });
  };
  // end: what the animal cell turns into. 'burst', 'shrink' or 'same'.
  const animal = (saltDots, end) => (g, st) => {
    const p = smooth(st.p), r = end === 'burst' ? 130 + 70 * Math.min(1, p / 0.75) : end === 'shrink' ? 130 - 55 * p : 130 + Math.sin(st.clock * 1.4) * 2;
    box(20, 80, 960, 545, 18, '#16314a'); solutes(saltDots, st.clock, (x, y) => Math.hypot(x - 500, y - 345) < r + 24);
    const c = g.ctx;
    if (end === 'burst' && st.p > 0.75) {
      const q = (st.p - 0.75) / 0.25;
      for (let i = 0; i < 9; i++) { const a = i * 0.7; c.beginPath(); c.arc(500 + Math.cos(a) * 40 * q, 345 + Math.sin(a) * 40 * q, 200 + 20 * q, a, a + 0.4); c.strokeStyle = '#e5533d'; c.lineWidth = 9; c.stroke(); }
      for (let i = 0; i < 30; i++) dot(500 + Math.cos(i * 2.4) * (40 + q * (80 + i * 5)), 345 + Math.sin(i * 2.4) * (40 + q * (80 + i * 5)), 12, 'rgba(229,83,61,.6)');
      text('burst', 500, 345, 40, WHITE, 'center', 800);
    } else {
      c.beginPath();
      for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, spike = end === 'shrink' ? Math.abs(Math.sin(a * 8)) * 18 * p : 0; const rr = r + spike; c.lineTo(500 + rr * Math.cos(a), 345 + rr * Math.sin(a)); }
      c.fillStyle = '#c8433a'; c.fill(); c.lineWidth = 7; c.strokeStyle = HEAD; c.stroke();
      text('red blood cell', 500, 345, 22, WHITE, 'center', 800);
    }
    if (st.on && end !== 'same') arrows(end === 'burst' ? 1 : -1, st.p, r);
    if (st.on && end === 'same') { const k = (st.p * 4) % 1; dot(500 - r - 60 + 90 * k, 325, 10, BLUE); dot(500 - r + 30 - 90 * k, 365, 10, BLUE); }
  };
  const plant = (saltDots, end) => (g, st) => {
    const p = smooth(st.p), c = g.ctx;
    box(20, 80, 960, 545, 18, '#16314a'); solutes(saltDots, st.clock, (x, y) => Math.abs(x - 500) < 185 && Math.abs(y - 345) < 185);
    box(330, 175, 340, 340, 26, '#5f8f3f'); box(346, 191, 308, 308, 18, '#16314a');
    // outside solution fills the space between the wall and the membrane
    if (end === 'shrink') for (let i = 0; i < 22; i++) { const t = i / 22, edge = i % 2 ? 368 : 632; dot(edge + Math.sin(i) * 8, 210 + t * 270, 6, p > 0.4 ? WHITE : 'rgba(0,0,0,0)'); }
    const half = end === 'turgid' ? 134 + 20 * p : end === 'shrink' ? 134 - 48 * p : 134;
    const round = end === 'turgid' ? 40 - 24 * p : end === 'shrink' ? 40 + 40 * p : 40;
    box(500 - half, 345 - half, half * 2, half * 2, Math.min(round, half), '#a9d18e');
    c.beginPath(); c.roundRect(500 - half, 345 - half, half * 2, half * 2, Math.min(round, half)); c.lineWidth = 7; c.strokeStyle = HEAD; c.stroke();
    const v = end === 'turgid' ? 84 + 40 * p : end === 'shrink' ? 84 - 46 * p : 84;
    c.beginPath(); c.ellipse(500, 345, v, v * 0.92, 0, 0, 7); c.fillStyle = BLUE; c.fill();
    text('vacuole', 500, 345, 18, INK, 'center', 800);
    [[-0.78, -0.55], [0.76, -0.62], [-0.7, 0.7], [0.72, 0.66]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(500 + dx * half, 345 + dy * half, 17, 10, dx, 0, 7); c.fillStyle = '#2b7a2b'; c.fill(); });
    if (G.on('labels')) { text('cell wall', 500, 145, 19, '#a9d18e', 'center', 800); line([[672, 250], [745, 230]], HEAD, 2); text('membrane', 795, 228, 19, HEAD, 'center', 800); }
    if (st.on && end !== 'same') arrows(end === 'turgid' ? 1 : -1, st.p, 150);
    if (st.over) { box(400, 532, 200, 46, 12, '#0f1b28'); text(end === 'turgid' ? 'turgid: firm' : end === 'shrink' ? 'plasmolysed' : 'flaccid: limp', 500, 556, 26, WHITE, 'center', 800); }
  };
  // The right reason is put in a different place each round.
  let whyTurn = 0;
  const WHY = (right, a, b, c) => { const list = [['a', a[0], a[1]], ['b', b[0], b[1]], ['c', c[0], c[1]]]; list.splice([2, 0, 3, 1][whyTurn++ % 4], 0, ['right', right]); return list; };
  const animalOptions = [['burst', 'It swells, and may burst'], ['same', 'It stays about the same'], ['shrink', 'It shrivels']];
  const plantOptions = [['turgid', 'It swells and becomes firm, but does not burst'], ['same', 'It stays limp, about the same'], ['shrink', 'The inside shrinks away from the wall'], ['burst', 'It bursts']];
  const water = P.predict({
    title: 'Water on the move', done: ['you can predict what water will do', 'Water moves towards the more concentrated side. Animal cells can burst or shrivel; a plant cell’s wall stops it bursting.'], next: ['Next: the potato prac', 'potato'],
    rounds: [
      { title: 'Red blood cell in pure water', intro: 'Pure water has nothing dissolved in it. The white dots are dissolved substances.', ask: 'what happens to the cell?', options: animalOptions, right: 'burst', draw: animal(0, 'burst'), saw: 'Water moved in until the membrane could not stretch any more.',
        why: WHY('The inside is more concentrated, so there is a net movement of water in', ['The cell pumped water in using ATP', 'Osmosis is passive. No ATP is used to move water.'], ['Salt moved out of the cell', 'Think about what moved: water, shown by the blue arrows.'], ['The water pressed on the cell', 'Pressure from outside would make it smaller, not bigger.']), whyRight: 'right', because: 'The outside solution is <b>hypotonic</b> (more dilute than the cell). Water moves in, and with no cell wall the cell bursts.' },
      { title: 'Red blood cell in very salty water', intro: 'This is 3% salt, close to sea water.', ask: 'what happens to the cell?', options: animalOptions, right: 'shrink', draw: animal(130, 'shrink'), saw: 'Water moved out and the cell crinkled.',
        why: WHY('The outside is more concentrated, so there is a net movement of water out', ['Salt rushed in and squashed it', 'The membrane holds most of the salt ions out. Watch the water.'], ['The salt dissolved the membrane', 'The membrane is still there, just crinkled.'], ['Water always leaves cells', 'In pure water it moved in.']), whyRight: 'right', because: 'The outside is <b>hypertonic</b> (more concentrated). Water leaves and the cell shrivels. This is why a salted snail shrinks.' },
      { title: 'Red blood cell in 0.9% salt', intro: 'This is the strength of the saline drip used in hospitals.', ask: 'what happens to the cell?', options: animalOptions, right: 'same', draw: animal(48, 'same'), saw: 'No change. Water still crossed, equally in both directions.',
        why: WHY('Both sides are equally concentrated, so there is no net movement of water', ['Water cannot cross in salty solutions', 'The blue dots were still crossing, both ways.'], ['The membrane closed up', 'The membrane did not change.'], ['There was no water outside', 'Salt solution is mostly water.']), whyRight: 'right', because: 'The solution is <b>isotonic</b>. That is why a drip is salt water and not pure water.' },
      { title: 'Plant cell in pure water', intro: 'A plant cell has a strong <b>cell wall</b> outside its membrane, and a large vacuole.', ask: 'what happens to the cell?', options: plantOptions, right: 'turgid', draw: plant(0, 'turgid'), saw: 'Water moved in and the cell pressed firmly against its wall.',
        why: WHY('Water moves in, and the wall pushes back so it cannot burst', ['Water cannot get into plant cells', 'The vacuole clearly grew.'], ['Plant membranes are much stronger than animal ones', 'It is the wall, not the membrane, that holds it.'], ['The vacuole pumped the water out again', 'The vacuole kept the water.']), whyRight: 'right', because: 'The cell is <b>turgid</b>. Turgid cells hold up soft stems and make celery crisp.' },
      { title: 'Plant cell in very salty water', intro: 'Now the same kind of plant cell in strong salt water.', ask: 'what happens to the cell?', options: plantOptions, right: 'shrink', draw: plant(130, 'shrink'), saw: 'The membrane pulled away from the wall. The salt solution fills the gap, because the wall lets it through.',
        why: WHY('Water moves out, so the cell contents shrink but the stiff wall keeps its shape', ['The wall dissolved', 'The wall is still there.'], ['Salt is heavier and pushed the membrane in', 'The cause is water leaving.'], ['The chloroplasts used up the water', 'This happens far faster than photosynthesis uses water.']), whyRight: 'right', because: 'This is <b>plasmolysis</b>. Many cells like this and the plant wilts, which is why salty soil is so hard on crops.' },
    ],
  });

  // ---- 4. the potato prac -------------------------------------------------------------------------
  const TESTS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
  const T = { iso: 0.22 + Math.random() * 0.13, got: {}, c: null, p: 1, est: '', msg: '', ok: false, tries: 0 };
  const potato = {
    draw(dt) {
      if (T.c !== null && T.p < 1) { T.p = Math.min(1, T.p + dt / 2.5); if (T.p >= 1) { T.got[T.c] = M.soak(T.c, T.iso); G.render(); } }
      head('potato cylinders in sugar solution, left for 30 minutes');
      // the beaker
      const r = T.c === null ? null : T.got[T.c];
      box(60, 190, 250, 330, 18, '#24384c'); box(70, 230, 230, 280, 14, 'rgba(111,195,255,.25)');
      if (T.c !== null) for (let i = 0; i < T.c * 100; i++) dot(82 + (i * 61.7) % 206, 242 + (i * 37.3) % 256, 4, WHITE);
      const change = r ? r.change : 0, grow = T.p * change / 100;
      if (T.c !== null) { const h = 190 * (1 + grow), w = 56 * (1 + grow * 1.5); box(185 - w / 2, 480 - h, w, h, change < -5 ? 26 : 8, '#e9d8a6'); }
      text(T.c === null ? 'choose a solution' : `${T.c.toFixed(1)} mol/L sucrose`, 185, 550, 20, WHITE, 'center', 800);
      text('start: 4.00 g', 185, 130, 19, DIM, 'center', 700); if (r && T.p >= 1) text(`end: ${r.mass.toFixed(2)} g`, 185, 162, 22, GOLD, 'center', 800);
      // the graph
      const L = 440, R = 950, Tp = 90, Bt = 540, X = c => L + c / 0.6 * (R - L), Y = v => (Tp + Bt) / 2 - v / 18 * (Bt - Tp) / 2;
      box(360, 62, 620, 558, 14, '#16283a');
      for (let v = -15; v <= 15; v += 5) { line([[L, Y(v)], [R, Y(v)]], v ? '#2b4158' : WHITE, v ? 1 : 2); text(`${v > 0 ? '+' : ''}${v}`, L - 24, Y(v), 15, DIM, 'center', 700); }
      TESTS.forEach(c => { line([[X(c), Tp], [X(c), Bt]], '#2b4158', 1); text(c.toFixed(1), X(c), Bt + 20, 15, DIM, 'center', 700); });
      text('sucrose concentration (mol/L)', (L + R) / 2, Bt + 52, 16, WHITE, 'center', 700);
      const c = G.ctx; c.save(); c.translate(382, (Tp + Bt) / 2); c.rotate(-Math.PI / 2); text('change in mass (%)', 0, 0, 16, WHITE, 'center', 700); c.restore();
      const pts = TESTS.filter(t => T.got[t]).map(t => [X(t), Y(T.got[t].change)]);
      if (pts.length > 1) line(pts, GOLD, 3); pts.forEach(p => dot(p[0], p[1], 7, GOLD));
      if (T.ok) { line([[X(T.iso), Tp], [X(T.iso), Bt]], GOOD, 3, [8, 8]); text(`no change at about ${T.iso.toFixed(2)}`, X(T.iso) + 8, Tp + 16, 18, GOOD, 'left', 800); }
    },
    side() {
      const n = Object.keys(T.got).length;
      let h = `<h2>Potato prac</h2><p>How concentrated is the inside of a potato cell? You can’t look, but you can find a sugar solution where a piece of potato <b>neither gains nor loses</b> mass.</p><p class="small">Fair test: same potato, same size pieces, same time and temperature. Only the concentration changes.</p><h3>1. Soak a piece (mol/L)</h3>${chips('soak', T.c, TESTS.map(c => [c, `${T.got[c] ? '✓ ' : ''}${c.toFixed(1)}`]), { off: T.p < 1 })}`;
      if (n) h += `<table class="t"><tr><th>mol/L</th><th>end mass (g)</th><th>change (%)</th></tr>${TESTS.filter(t => T.got[t]).map(t => `<tr><td>${t.toFixed(1)}</td><td>${T.got[t].mass.toFixed(2)}</td><td>${T.got[t].change > 0 ? '+' : ''}${T.got[t].change.toFixed(1)}</td></tr>`).join('')}</table>`;
      if (n < 5) return h + `<p class="small muted">Test at least 5 concentrations (${n} done).</p>`;
      h += `<h3>2. Read the graph</h3><p class="small">Where does the line cross zero change? Type the concentration to 2 decimal places.</p><div class="field"><input id="est" inputmode="decimal" aria-label="Concentration in mol per litre" value="${T.est}"> mol/L ${btn('data-check="1"', 'Check', false, T.ok)}</div>`;
      if (T.msg) h += fb(T.ok ? 'good' : 'bad', T.msg);
      if (T.ok) h += `<h3>What it tells you</h3><p class="small">Below this concentration water moved <b>into</b> the potato (mass up). Above it, water moved <b>out</b> (mass down). At the crossing point the solution is <b>isotonic</b> with the potato cells.</p>` + G.finished('you measured something you cannot see', 'The percentage change lets you compare pieces that did not start at exactly the same mass.') + row(btn('data-again="1"', 'Try another potato', true), btn('data-mode="sort"', 'Next: which way?'));
      return h;
    },
    input(el) { if (el.id === 'est') T.est = el.value; },
    click(d) {
      if (d.soak !== undefined && T.p >= 1) { T.c = +d.soak; T.p = 0; delete T.got[T.c]; }
      if (d.check && !T.ok) {
        const v = parseFloat(T.est);
        if (Number.isNaN(v)) { T.msg = 'Type a number first, such as 0.25.'; return; }
        T.tries++; T.ok = Math.abs(v - T.iso) <= 0.035;
        T.msg = T.ok ? `Yes. This potato’s cells act like a ${T.iso.toFixed(2)} mol/L sugar solution.` : T.tries > 2 ? `Not quite. Look between the last point above zero and the first point below it. It is near ${T.iso.toFixed(1)}.` : 'Not quite. Find where your line crosses the thick zero line, then read straight down.';
      }
      if (d.again) Object.assign(T, { iso: 0.22 + Math.random() * 0.13, got: {}, c: null, p: 1, est: '', msg: '', ok: false, tries: 0 });
    },
  };

  // ---- 5. which way through? ----------------------------------------------------------------------
  // what: the substance; from: 'out' or 'in' (where it starts); o, i: how many dots outside and inside.
  const scene = c => (g, st) => {
    const out = c.from === 'out', p = st.pick ? (st.t * 0.45) % 1 : 0, way = st.pick;
    text(c.head, 500, 70, 19, GOLD, 'center', 800);
    text('outside the cell', 20, 70, 18, BLUE, 'left', 800); text('inside the cell', 20, 610, 18, GOOD, 'left', 800);
    bilayer(330, way === 'facil' || way === 'active' ? [[456, 544]] : way === 'endo' || way === 'exo' ? [[350, 650]] : []);
    cloud(c.o, 30, 90, 940, 150, c.colour, st.clock, c.r); cloud(c.i, 30, 430, 940, 150, c.colour, st.clock + 4, c.r);
    const y0 = out ? 250 : 410, y1 = out ? 410 : 250, y = y0 + (y1 - y0) * (st.ok ? p : Math.min(p, 1 - p) * 0.5);
    const mover = (x, yy) => dot(x, yy, c.r || 11, c.colour);
    if (way === 'simple' || way === 'osmosis') { mover(420, y); mover(580, y0 + (y - y0) * 0.8); }
    if (way === 'facil' || way === 'active') { carrier(500, 330, out ? p : 1 - p, way === 'active' ? PUMP : CARR); mover(500, y); if (way === 'active') atp(610, out ? 280 : 390, true); }
    if (way === 'endo' || way === 'exo') {
      // a pocket of membrane pinches off (or joins) on the inside face
      const k = way === 'endo' ? p : 1 - p, cy = 340 + 170 * Math.max(0, k - 0.35) / 0.65, c2 = g.ctx;
      c2.beginPath();
      if (k < 0.6) { c2.moveTo(350, 330); c2.bezierCurveTo(430, 330, 390, 330 + 190 * k, 500, 330 + 190 * k); c2.bezierCurveTo(610, 330 + 190 * k, 570, 330, 650, 330); } else { c2.moveTo(350, 330); c2.lineTo(650, 330); c2.moveTo(562, cy); c2.arc(500, cy, 62, 0, 7); }
      c2.strokeStyle = HEAD; c2.lineWidth = 20; c2.stroke();
      const my = k < 0.6 ? 300 + 130 * k : cy; [[-18, 0], [16, -12], [8, 18]].forEach(([dx, dy]) => mover(500 + dx, my + dy));
    }
    if (way && !st.ok) text('that would not do it', 500, 330, 26, BAD, 'center', 800);
  };
  const WAYS = { simple: 'Simple diffusion', facil: 'Facilitated diffusion', osmosis: 'Osmosis', active: 'Active transport', endo: 'Endocytosis (a vesicle brings it in)', exo: 'Exocytosis (a vesicle sends it out)' };
  const opts = (right, wrong) => [[WAYS[right[0]], right[1], true, right[0]], ...wrong.map(([k, why]) => [WAYS[k], why, false, k])];
  const sort = P.cases({
    title: 'Which way through?', word: 'Case', done: ['you can choose the route', 'Ask three things: which way is the gradient, what is the particle like, and does it take energy?'], next: ['Back to the start', 'start'],
    list: [
      { title: 'Oxygen into a red blood cell', story: 'In the lungs there is more oxygen outside the red blood cell than inside it.', ask: 'How does oxygen get in?', options: opts(['simple', 'Small, no charge, and moving down its gradient: straight through the lipids.'], [['active', 'It is already going from high to low, so no energy is needed.'], ['endo', 'Oxygen molecules are tiny. No vesicle is needed.']]), draw: scene({ head: 'oxygen: much outside, little inside', from: 'out', o: 26, i: 5, colour: '#ff8f7a' }) },
      { title: 'Glucose into a muscle cell', story: 'After lunch there is more glucose in the blood than inside a muscle cell.', ask: 'How does glucose get in?', options: opts(['facil', 'Down its gradient, but too big and polar for the lipids, so a carrier protein takes it.'], [['simple', 'Glucose is too big and polar to slip between the lipids.'], ['osmosis', 'Osmosis is only the movement of water.']]), draw: scene({ head: 'glucose: much outside, little inside', from: 'out', o: 24, i: 5, colour: GOLD, r: 13 }) },
      { title: 'Minerals into a root hair', story: 'A root hair cell already has far more nitrate ions inside than the soil water around it, and it keeps taking in more.', ask: 'How?', options: opts(['active', 'Low to high is uphill, so it needs a protein pump and ATP.'], [['facil', 'Facilitated diffusion only goes from high to low.'], ['simple', 'Diffusion would carry the ions out of the cell, not in.']]), draw: scene({ head: 'ions: little outside, much inside', from: 'out', o: 5, i: 26, colour: '#b79cff' }) },
      { title: 'Water into a limp celery stick', story: 'You stand limp celery in a glass of water. Its cells have sugars and salts dissolved inside.', ask: 'How does the water get into the cells?', options: opts(['osmosis', 'Water moves from the dilute outside to the more concentrated inside. No energy needed.'], [['active', 'Cells do not pump water. It follows the dissolved substances.'], ['endo', 'Water crosses the membrane itself, through the lipids and aquaporin channels.']]), draw: scene({ head: 'water: more free water outside', from: 'out', o: 34, i: 18, colour: BLUE, r: 8 }) },
      { title: 'Insulin out of a pancreas cell', story: 'Insulin is a protein made inside the cell and packed into small sacs.', ask: 'How does it get out?', options: opts(['exo', 'The sac (vesicle) joins the membrane and empties outside. This uses energy.'], [['facil', 'A whole protein is far too big for a carrier.'], ['simple', 'Proteins are much too large to diffuse through.']]), draw: scene({ head: 'a large protein, made inside', from: 'in', o: 3, i: 7, colour: GOOD, r: 16 }) },
      { title: 'A white blood cell meets a bacterium', story: 'The white blood cell needs to get the whole bacterium inside to destroy it.', ask: 'How?', options: opts(['endo', 'The membrane wraps around it and pinches off a vesicle. This uses energy.'], [['facil', 'A bacterium is thousands of times too big for any protein door.'], ['exo', 'That sends things out of a cell.']]), draw: scene({ head: 'something very large outside', from: 'out', o: 4, i: 0, colour: '#8fdc6a', r: 18 }) },
      { title: 'Carbon dioxide out of a working muscle', story: 'Respiration makes carbon dioxide all the time, so there is more inside the muscle cell than in the blood.', ask: 'How does it leave?', options: opts(['simple', 'Small and uncharged, moving from high to low.'], [['exo', 'No vesicle is needed for a tiny molecule.'], ['active', 'It is moving down its gradient, so no energy is needed.']]), draw: scene({ head: 'carbon dioxide: much inside, little outside', from: 'in', o: 5, i: 26, colour: '#c9d3dc' }) },
    ],
  });

  G.start({ modes: { start, gate, speed, water, potato, sort } });
})();
