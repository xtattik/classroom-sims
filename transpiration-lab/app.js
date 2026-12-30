// Transpiration Lab: the page.
(function () {
  'use strict';
  const M = window.TranModel, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', WATER = '#6fc3ff', GREEN = '#4f9d57', DARK = '#2f6b3a', WOOD = '#8a6a4a';
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v)), smooth = v => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const oval = (x, y, rx, ry, a, col) => { const c = G.ctx; c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, 7); c.fillStyle = col; c.fill(); };

  // ---- pictures -----------------------------------------------------------------------------------
  // The surface of a leaf with one stoma. open: 0 to 1. out: vapour leaving per second (0 to about 2). damp: 0 to 1.
  function stoma(x, y, r, o) {
    const c = G.ctx, w = r * (0.03 + 0.26 * o.open);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    c.fillStyle = '#3c7a45'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.strokeStyle = 'rgba(20,50,25,.55)'; c.lineWidth = r * 0.025;
    for (let i = -3; i <= 3; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(x + i * r * 0.36 + Math.sin(k * 1.4 + i) * r * 0.08, y - r + k * r / 6); c.stroke(); }
    // guard cells curve apart as they fill with water
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(x, y - r * 0.6); c.quadraticCurveTo(x + s * (r * 0.5 + w * 1.5), y, x, y + r * 0.6); c.quadraticCurveTo(x + s * w * 2, y, x, y - r * 0.6); c.fillStyle = '#8fd07f'; c.fill(); c.strokeStyle = '#2b5b31'; c.stroke(); });
    c.beginPath(); c.moveTo(x, y - r * 0.6); c.quadraticCurveTo(x + w * 2, y, x, y + r * 0.6); c.quadraticCurveTo(x - w * 2, y, x, y - r * 0.6); c.fillStyle = '#0d1d14'; c.fill();
    const n = Math.round((o.out || 0) * 16);
    for (let i = 0; i < n; i++) { const u = (G.clock * (0.35 + 0.25 * (o.out || 0)) + rnd(i)) % 1, a = rnd(i + 50) * 7; dot(x + Math.cos(a) * u * r * 1.05 + (o.wind || 0) * u * r * 0.4, y + Math.sin(a) * u * r * 1.05, r * 0.035, `rgba(160,220,255,${1 - u * 0.8})`); }
    for (let i = 0; i < Math.round((o.damp || 0) * 26); i++) dot(x + Math.cos(rnd(i) * 7) * r * (0.3 + 0.65 * rnd(i + 9)), y + Math.sin(rnd(i) * 7 + Math.sin(G.clock * 0.3) * 0.2) * r * (0.3 + 0.65 * rnd(i + 9)), r * 0.035, 'rgba(160,220,255,.7)');
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#cfe3f3'; c.lineWidth = 3; c.stroke();
  }
  function leafShape(x, y, L, W, a, col) {
    const c = G.ctx; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.45, -W, L, 0); c.quadraticCurveTo(L * 0.45, W, 0, 0); c.fillStyle = col || GREEN; c.fill();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.92, 0); c.strokeStyle = 'rgba(220,255,210,.45)'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  // A tree beside a magnified xylem vessel. o: { flow, broken (y of a gap), bag, night, thin (0 to 1), offset }
  let run = 0, seen = 0;
  function column(o) {
    const c = G.ctx, dt = Math.max(0, Math.min(0.05, G.clock - seen)); seen = G.clock; run += dt * (o.flow || 0) * 70;
    c.fillStyle = o.night ? '#0a1424' : '#1c4a68'; c.fillRect(20, 60, 960, 440); c.fillStyle = '#4a3828'; c.fillRect(20, 500, 960, 125);
    if (o.night) for (let i = 0; i < 20; i++) dot(40 + (i * 137) % 920, 75 + (i * 53) % 200, 1.6, '#dfe8f5'); else dot(905, 125, 34, '#ffd76a');
    // tree
    const tw = 30 - 8 * (o.thin || 0); box(180 - tw / 2, 210, tw, 300, 6, WOOD);
    [[-1, 230], [1, 260], [-1, 300], [1, 330]].forEach(([s, y]) => line([[180, y + 30], [180 + s * 70, y]], WOOD, 8));
    [[180, 160, 74], [110, 210, 56], [250, 220, 56], [105, 280, 42], [258, 300, 42]].forEach(([x, y, r]) => dot(x, y, r, o.night ? '#234d2e' : '#3f8a4b'));
    [[-60, 590], [0, 610], [60, 585]].forEach(([d, y]) => line([[180, 505], [180 + d * 0.5, 550], [180 + d, y]], WOOD, 6));
    if (o.bag) { c.beginPath(); c.ellipse(180, 215, 140, 145, 0, 0, 7); c.fillStyle = 'rgba(220,240,255,.16)'; c.fill(); c.strokeStyle = 'rgba(230,245,255,.7)'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 22 * (o.wet || 0); i++) { const a = i * 1.9; dot(180 + Math.cos(a) * 134, 215 + Math.sin(a) * 139, 4, WATER); } }
    line([[195, 400], [470, 118]], 'rgba(200,220,240,.35)', 2, [6, 6]); line([[195, 420], [470, 560]], 'rgba(200,220,240,.35)', 2, [6, 6]);
    // magnified vessel, with a leaf at the top and soil water below
    const w = 90 - 22 * (o.thin || 0), x = 560; box(x - w / 2 - 12, 118, w + 24, 442, 10, '#a98a5e'); box(x - w / 2, 118, w, 442, 4, '#17324a');
    leafShape(x, 122, 230, 46, -0.05, o.night ? '#2f6b3a' : GREEN);
    c.save(); c.beginPath(); c.rect(x - w / 2, 112, w, 452); c.clip();
    const gap = 34, k = Math.floor(run / gap), pts = [];
    for (let i = 0; i < 16; i++) { const y = 580 - i * gap - (run % gap); if (o.broken && Math.abs(y - o.broken) < 40) { pts.push(null); continue; } pts.push([x + Math.sin((i - k) * 2.2) * w * 0.2, y]); }
    pts.forEach((p, i) => { if (p && pts[i - 1]) line([pts[i - 1], p], 'rgba(160,215,255,.75)', 3, [3, 4]); }); pts.forEach(p => { if (p) dot(p[0], p[1], 11, WATER); });
    if (o.broken) { c.beginPath(); c.ellipse(x, o.broken, w * 0.44, 42, 0, 0, 7); c.fillStyle = 'rgba(235,245,250,.28)'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    c.restore();
    const out = o.leave === undefined ? o.flow : o.leave;
    for (let i = 0; i < Math.round(out * 16); i++) { const u = (G.clock * 0.35 + rnd(i)) % 1; dot(x + 60 + rnd(i + 60) * 170 + u * 30, 105 - u * 44, 4, `rgba(160,220,255,${1 - u})`); }
    if (G.on('labels')) {
      text('water evaporates from the leaf', 800, 175, 17, WHITE, 'center', 700); text('water molecules cling together', 790, 290, 17, WATER, 'center', 700); text('(cohesion)', 790, 312, 16, DIM, 'center', 700);
      text('and to the xylem walls', 790, 350, 17, WATER, 'center', 700); text('(adhesion)', 790, 372, 16, DIM, 'center', 700); text(o.cut ? 'the cut end sits in water' : 'roots take in soil water', 770, 540, 17, WHITE, 'center', 700); text('inside one xylem vessel', 560, 590, 17, DIM, 'center', 700);
    }
  }
  // Two boxes of vapour: leaf air spaces (always damp) and the air outside.
  function gradient(x, damp, name) {
    box(x, 90, 380, 450, 16, '#17324a'); box(x, 330, 380, 210, 16, '#2f6b3a'); box(x + 165, 322, 50, 30, 0, '#17324a');
    text('inside the leaf: always damp', x + 190, 520, 18, WHITE, 'center', 700); text(name, x + 190, 112, 22, WHITE, 'center', 800);
    for (let i = 0; i < 42; i++) dot(x + 24 + rnd(i) * 335 + Math.sin(G.clock + i) * 4, 365 + rnd(i + 80) * 130, 5, WATER);
    for (let i = 0; i < damp * 42; i++) dot(x + 24 + rnd(i + 200) * 335 + Math.sin(G.clock + i) * 4, 140 + rnd(i + 300) * 165, 5, WATER);
    for (let i = 0; i < (1 - damp) * 16; i++) { const u = (G.clock * 0.4 + rnd(i)) % 1; dot(x + 190 + (rnd(i + 40) - 0.5) * u * 200, 340 - u * 170, 5, WATER); }
    G.ctx.save(); const h = 30 + (1 - damp) * 110; line([[x + 300, 330], [x + 300, 330 - h]], GOLD, 5 + (1 - damp) * 9); text('▲', x + 300, 324 - h, 30, GOLD); G.ctx.restore();
  }

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const intro = [
    { t: 'Leaves leak water', p: '<p>A plant takes in far more water than it uses. Most of it escapes from the leaves as <b>water vapour</b>. This is <b>transpiration</b>.</p><p>It is like washing drying on a line: liquid water evaporates and drifts away.</p>',
      fig: () => { head('water vapour leaving a leaf'); leafShape(180, 360, 640, 170, -0.06); for (let i = 0; i < 40; i++) { const u = (G.clock * 0.25 + rnd(i)) % 1; dot(280 + rnd(i + 60) * 440 + u * 30, 330 - u * 230, 6, `rgba(160,220,255,${1 - u})`); } if (G.on('labels')) text('water vapour', 500, 100, 22, WATER, 'center', 800); },
      ask: ['In transpiration, water leaves the leaf as…', ['liquid drops', 'water vapour', 'sugar solution'], 1, 'It evaporates inside the leaf, then diffuses out.'] },
    { t: 'Tiny doors', p: '<p>Vapour leaves through pores called <b>stomata</b>. Each one has two <b>guard cells</b>. When they fill with water they bend apart and the pore opens. When they lose water it closes.</p><p>The plant can’t just keep them shut: the same pores let in the <b>carbon dioxide</b> it needs for photosynthesis.</p>',
      fig: () => { head('open in the light, nearly closed in the dark'); stoma(270, 320, 190, { open: 1, out: 1.6 }); stoma(730, 320, 190, { open: 0, out: 0 }); text('light: open', 270, 555, 26, GOOD, 'center', 800); text('dark: nearly closed', 730, 555, 26, DIM, 'center', 800); if (G.on('labels')) text('guard cells', 500, 210, 19, WHITE, 'center', 700); },
      ask: ['Why don’t plants keep their stomata shut all the time?', ['They need carbon dioxide to get in', 'The guard cells are too weak', 'They need to lose heat only'], 0, 'Every open stoma is a trade: carbon dioxide in, water out.'] },
    { t: 'A chain of water', p: '<p>Water molecules stick to each other: <b>cohesion</b>. They also stick to the walls of the <b>xylem</b>: <b>adhesion</b>.</p><p>As water evaporates from the leaf, it pulls on the molecules behind it, all the way down to the roots. The stretched column is under <b>tension</b>, like a rope being pulled from the top. This is the <b>cohesion–tension theory</b>.</p>',
      fig: () => { head('pulled from the top'); column({ flow: 1 }); },
      ask: ['What lifts water to the top of a tall tree?', ['Roots pushing hard', 'The leaves pulling, as water evaporates', 'The heart of the tree pumping'], 1, 'No living pump is needed. Energy from the Sun evaporates the water.'] },
    { t: 'Dry air pulls harder', p: '<p>The air spaces inside a leaf are always damp. Vapour <b>diffuses</b> from damp to dry. The bigger the difference, the steeper the <b>concentration gradient</b> and the faster water leaves.</p><p>Washing dries quickly on a hot, dry, windy day and slowly on a humid one. Leaves are the same.</p>',
      fig: () => { head('the same leaf in two kinds of air'); gradient(90, 0.15, 'dry air'); gradient(530, 0.85, 'humid air'); text('fast', 280, 585, 26, GOOD, 'center', 800); text('slow', 720, 585, 26, BAD, 'center', 800); },
      ask: ['On a very humid day, transpiration is…', ['faster', 'slower', 'unchanged'], 1, 'There is little difference between inside and outside.'] },
    { t: 'Measuring it', p: '<p>A <b>potometer</b> is a cut shoot joined to a thin tube of water with an <b>air bubble</b> in it. As the shoot takes up water, the bubble moves along the scale.</p><p>It really measures <b>water uptake</b>. Nearly all of that water is transpired, so uptake is a good stand-in for transpiration.</p>',
      fig: () => { head('a potometer'); potometer(210, 20, { bubble: (G.clock * 6) % 60, c: M.BASE, scale: 1.7 }); },
      ask: ['A potometer directly measures…', ['how much water the shoot takes up', 'how much sugar is made', 'how wide the stomata are'], 0, 'A little of that water is used by the plant, so it is a close estimate of transpiration.'] },
  ];
  const start = Les.tab(intro, ['Next: the pull', 'data-mode="pull"']);

  // ---- 1. the pull --------------------------------------------------------------------------------
  const pull = P.predict({
    title: 'The pull', done: ['you can explain the transpiration stream', 'Evaporation at the leaf pulls an unbroken column of water, held together by cohesion.'], next: ['Next: the potometer prac', 'bench'],
    rounds: [
      { title: 'Cut off the roots', intro: 'A leafy branch is cut from the tree and its end is put straight into a bucket of water. It now has <b>no roots</b>.', ask: 'will water still rise to the leaves?', options: [['yes', 'Yes'], ['no', 'No']], right: 'yes', draw: (g, s) => { column({ flow: s.on || s.over ? 1 : 0, leave: 1, cut: true }); box(60, 495, 240, 130, 10, '#2b5a7d'); text('bucket of water', 180, 560, 20, WHITE, 'center', 800); }, saw: 'Water kept rising. This is why cut flowers in a vase stay fresh for days.', why: [['a', 'The stem pumps the water', 'Xylem vessels are dead, empty tubes. They can’t pump.'], ['b', 'The leaves do the pulling, so roots are not needed for the lift'], ['c', 'Water runs up by itself', 'It needs a pull. Take the leaves off and the flow almost stops.']], whyRight: 'b', because: 'Roots absorb water from soil, but the lift comes from evaporation in the leaves.' },
      { title: 'An air bubble', intro: 'On a very dry day the tension gets so strong that an <b>air bubble</b> forms in one xylem vessel.', ask: 'what happens to the water in that vessel?', options: [['same', 'It keeps rising past the bubble'], ['stop', 'It stops rising'], ['fast', 'It rises faster']], right: 'stop', draw: (g, s) => { const b = s.p > 0.35; column({ flow: b ? 0 : 1, leave: 1, broken: b ? 330 : 0 }); if (b) text('chain broken', 340, 330, 24, BAD, 'center', 800); }, saw: 'The column snapped and that vessel stopped working. The plant uses its other vessels.', why: [['a', 'The bubble blocks the light', 'Xylem doesn’t need light.'], ['b', 'The bubble pushes water back to the roots', 'It isn’t pushing. Look at the links between molecules.'], ['c', 'The pull can only pass along an unbroken chain of water']], whyRight: 'c', because: 'Cohesion only works while the molecules touch. That is why you cut a shoot <b>under water</b> for a potometer.' },
      { title: 'After dark', intro: 'The sun sets. The soil is still wet.', ask: 'what happens to the flow in the xylem?', options: [['same', 'It stays the same'], ['slow', 'It almost stops'], ['fast', 'It speeds up']], right: 'slow', draw: (g, s) => column({ flow: s.p > 0.35 ? 0.08 : 1, night: s.p > 0.35 }), saw: 'The water column barely moved.', why: [['a', 'The stomata close, so little water evaporates to pull on the column'], ['b', 'The roots go to sleep', 'The roots are still working.'], ['c', 'The water freezes', 'It is only night, not freezing.']], whyRight: 'a', because: 'Without light there is no photosynthesis, so most plants shut their stomata and save water.' },
      { title: 'A bag over the branch', intro: 'A clear plastic bag is tied around the leaves on a sunny day.', ask: 'what happens to transpiration?', options: [['fast', 'It speeds up'], ['slow', 'It slows down'], ['same', 'It stays the same']], right: 'slow', draw: (g, s) => column({ flow: 1 - 0.8 * smooth(s.p * 1.3), bag: true, wet: s.p }), saw: 'The bag fogged up with droplets, and the flow slowed.', why: [['a', 'The bag stops light getting in', 'It is clear plastic.'], ['b', 'The air in the bag becomes humid, so the concentration gradient shrinks'], ['c', 'The plant ran out of water', 'The soil is still wet.']], whyRight: 'b', because: 'Vapour diffuses more slowly into air that is already damp.' },
      { title: 'Measure the trunk', intro: 'A very sensitive band is wrapped around the trunk. It measures the thickness from dawn until a hot afternoon.', ask: 'what happens to the trunk?', options: [['thin', 'It gets very slightly thinner'], ['same', 'It stays exactly the same'], ['thick', 'It gets thicker']], right: 'thin', draw: (g, s) => { column({ flow: 0.3 + s.p, thin: smooth(s.p) }); text('(shrinking exaggerated)', 180, 480, 15, WHITE, 'center', 700); }, saw: 'It shrank a tiny amount (much less than drawn here), then swelled again overnight.', why: [['a', 'The tree burns wood for energy', 'It would not grow back overnight.'], ['b', 'The water is pulled so hard that the trunk is drawn inwards, like sucking on a soft straw'], ['c', 'Heat makes wood shrink', 'The change follows the water, not the temperature.']], whyRight: 'b', because: 'This is real evidence for <b>tension</b>. If roots were pushing, the trunk would swell by day instead.' },
    ],
  });

  // ---- 2. potometer prac --------------------------------------------------------------------------
  // o: { bubble (mm), c, scale }
  function potometer(x0, y0, o) {
    const c = G.ctx, s = o.scale || 1, X = v => x0 + v * s, Y = v => y0 + v * s, k = o.c;
    if (k.light) { const g = c.createRadialGradient(X(50), Y(75), 0, X(50), Y(75), 170 * s); g.addColorStop(0, `rgba(255,235,150,${0.15 + 0.5 * k.light / 60})`); g.addColorStop(1, 'rgba(255,235,150,0)'); c.fillStyle = g; c.fillRect(X(-120), Y(-95), 340 * s, 340 * s); }
    box(X(30), Y(50), 42 * s, 26 * s, 6, k.light ? '#ffe28a' : '#56636f');
    line([[X(130), Y(340)], [X(130), Y(150)]], '#7a5b3b', 7 * s);
    const sway = Math.sin(G.clock * 5) * 0.03 * k.wind;
    [[150, -0.6], [185, 0.35], [220, -0.4], [255, 0.45]].forEach(([y, a], i) => { leafShape(X(130), Y(y + 20), 78 * s, 24 * s, -0.5 + a * 0.3 + sway, GREEN); leafShape(X(130), Y(y + 10), 78 * s, 24 * s, Math.PI + 0.5 - a * 0.3 - sway, i % 2 ? '#469150' : GREEN); });
    leafShape(X(130), Y(155), 70 * s, 22 * s, -1.5 + sway, GREEN);
    if (k.humid >= 80) { c.beginPath(); c.ellipse(X(130), Y(205), 98 * s, 105 * s, 0, 0, 7); c.fillStyle = 'rgba(220,240,255,.14)'; c.fill(); c.strokeStyle = 'rgba(230,245,255,.55)'; c.lineWidth = 2; c.stroke(); }
    if (k.wind) { const fx = X(18), fy = Y(300); line([[fx, fy + 45 * s], [fx, fy]], '#9fb4c6', 5 * s); for (let i = 0; i < 3; i++) { const a = G.clock * (3 + 4 * k.wind) + i * 2.094; oval(fx + Math.cos(a) * 13 * s, fy + Math.sin(a) * 13 * s, 14 * s, 6 * s, a, '#cfe3f3'); } for (let i = 0; i < 3; i++) { const u = (G.clock * (0.3 + 0.25 * k.wind) + i / 3) % 1; line([[X(40 + u * 130), Y(265 + i * 16)], [X(62 + u * 130), Y(262 + i * 16)]], `rgba(220,240,255,${0.6 * (1 - u)})`, 3); } }
    // tube
    line([[X(130), Y(335)], [X(130), Y(400)], [X(345), Y(400)]], '#cfe3f3', 18 * s); line([[X(130), Y(338)], [X(130), Y(400)], [X(345), Y(400)]], '#2f79ad', 11 * s); box(X(118), Y(326), 24 * s, 18 * s, 4, '#3b3b3b');
    line([[X(345), Y(392)], [X(345), Y(445)]], '#cfe3f3', 12 * s); box(X(318), Y(425), 54 * s, 42 * s, 5, 'rgba(111,195,255,.45)');
    const mm = v => X(312 - v * 1.7); for (let v = 0; v <= 100; v += 10) { line([[mm(v), Y(412)], [mm(v), Y(v % 20 ? 418 : 423)]], WHITE, 2); if (v % 20 === 0) text(String(v), mm(v), Y(433), Math.max(13, 12 * s), DIM, 'center', 700); }
    text('mm', X(225), Y(450), Math.max(14, 13 * s), DIM, 'center', 700);
    oval(mm(Math.min(100, o.bubble)), Y(400), 7 * s, 5 * s, 0, '#fff');
    if (G.on('labels')) { text('air bubble', mm(Math.min(78, Math.max(14, o.bubble))), Y(382), Math.max(15, 13 * s), WHITE, 'center', 700); text('reservoir', X(345), Y(478), Math.max(14, 12 * s), DIM, 'center', 700); }
  }
  const SHAPES = [['up', 'keep getting faster'], ['level', 'get faster, then level off'], ['down', 'get slower'], ['peak', 'get faster, then slower again']];
  const SEEN = { up: 'kept rising, more and more steeply', level: 'rose, then levelled off', down: 'fell steadily' };
  const WHY = {
    light: ['b', [['a', 'Light heats the water in the tube'], ['b', 'Light opens the stomata. Once they are fully open, more light can’t open them further'], ['c', 'Light pushes water out of the leaf']]],
    temp: ['a', [['a', 'Warm air can hold much more vapour and water evaporates faster, so the gradient is steeper'], ['b', 'The bubble expands in the heat'], ['c', 'Warm plants drink more because they are thirsty']]],
    wind: ['c', [['a', 'Wind blows the stomata open'], ['b', 'Wind cools the roots'], ['c', 'Wind clears away the damp air beside the leaf. Once it is gone, more wind adds little']]],
    humid: ['b', [['a', 'Humid air blocks the light'], ['b', 'The air outside is nearly as damp as inside the leaf, so vapour diffuses out slowly'], ['c', 'The leaves absorb water from the air instead']]],
  };
  const B = { key: 'light', guess: {}, data: {}, val: null, p: 1, why: {}, done: {} };
  const cond = () => Object.assign({}, M.BASE, B.val === null ? {} : { [B.key]: B.val });
  const pts = k => M.VARS[k].values.filter(v => B.data[k] && B.data[k][v] !== undefined);
  const unit = (k, v) => (k === 'light' ? (v ? `${v},000 lux` : 'dark') : `${v}${k === 'humid' ? '%' : ` ${M.VARS[k].unit}`}`);
  const NEED = 5;
  const bench = {
    draw(dt) {
      if (B.val !== null && B.p < 1) { B.p = Math.min(1, B.p + dt / 3); if (B.p >= 1) { (B.data[B.key] = B.data[B.key] || {})[B.val] = M.run(cond()); G.render(); } }
      head('how far does the bubble move in 5 minutes?');
      const c = cond(), got = B.val !== null && B.data[B.key] && B.data[B.key][B.val], moved = B.val === null ? 0 : B.p >= 1 && got !== undefined ? got : M.rate(c) * M.MINUTES * B.p;
      potometer(25, 70, { bubble: moved, c });
      text(`${c.temp} °C · ${c.humid}% humidity`, 215, 575, 18, WHITE, 'center', 800); text(`${c.light ? c.light + ',000 lux' : 'dark'} · wind ${c.wind} m/s`, 215, 602, 17, DIM, 'center', 700);
      if (B.val !== null && B.p < 1) text(`${(B.p * 5).toFixed(1)} min`, 330, 330, 24, GOLD, 'center', 800);
      if (G.on('close')) { stoma(350, 180, 82, { open: (M.lightFactor(c.light) - 0.06) / 0.94, out: B.val !== null && B.p < 1 ? M.rate(c) / 7 : 0.25 * M.rate(c) / 7, wind: c.wind / 4, damp: c.humid > 60 ? (c.humid - 50) / 50 : 0 }); if (G.on('labels')) text('one stoma', 350, 280, 15, DIM, 'center', 700); }
      const V = M.VARS[B.key], L = 540, R = 960, T = 90, Bt = 520, X = v => L + (v - V.min) / (V.max - V.min) * (R - L), Y = v => Bt - v / 80 * (Bt - T);
      box(465, 62, 520, 558, 14, '#16283a');
      for (let v = 0; v <= 80; v += 20) { line([[L, Y(v)], [R, Y(v)]], '#2b4158', 1); text(String(v), L - 22, Y(v), 15, DIM, 'center', 700); }
      V.values.forEach(v => { line([[X(v), T], [X(v), Bt]], '#2b4158', 1); text(String(v), X(v), Bt + 20, 15, DIM, 'center', 700); });
      text(`${V.name} (${V.unit})`, (L + R) / 2, Bt + 56, 16, WHITE, 'center', 700);
      const g = G.ctx; g.save(); g.translate(486, (T + Bt) / 2); g.rotate(-Math.PI / 2); text('distance in 5 min (mm)', 0, 0, 16, WHITE, 'center', 700); g.restore();
      const l = pts(B.key).map(v => [X(v), Y(B.data[B.key][v])]); if (l.length > 1) line(l, GOLD, 3); l.forEach(q => dot(q[0], q[1], 7, GOLD));
    },
    side() {
      const V = M.VARS[B.key], n = pts(B.key).length, guess = B.guess[B.key], busy = B.p < 1;
      let h = `<h2>Potometer prac</h2><p class="small">The shoot was cut and joined under water, so there is no air in the xylem. Investigate all four conditions: <b>${Object.keys(B.done).length} of 4</b> done.</p>
        <h3>1. What will you change?</h3>${chips('var', B.key, Object.keys(M.VARS).map(k => [k, `${B.done[k] ? '✓ ' : ''}${M.VARS[k].name}`]), { off: busy })}
        <p class="small muted">Keep the same (controlled): ${[['light', 'light 20,000 lux'], ['temp', '20 °C'], ['wind', 'wind 1 m/s'], ['humid', '50% humidity'], ['x', 'same shoot'], ['y', '5 minutes']].filter(x => x[0] !== B.key).map(x => x[1]).join(', ')}.</p>
        <h3>2. Predict: as ${V.name.toLowerCase()} increases, water uptake will…</h3>${chips('shape', guess, SHAPES, { stack: true, off: n > 0 })}`;
      if (!guess) return h + '<p class="small muted">Predict first. It doesn’t matter if it is wrong.</p>';
      h += `<h3>3. Test (at least ${NEED} values)</h3>${chips('val', B.val, V.values.map(v => [v, `${B.data[B.key] && B.data[B.key][v] !== undefined ? '✓ ' : ''}${unit(B.key, v)}`]), { off: busy })}`;
      if (n) h += `<table class="t"><tr><th>${V.name}</th><th>distance (mm)</th><th>rate (mm/min)</th></tr>${pts(B.key).map(v => `<tr><td>${unit(B.key, v)}</td><td>${B.data[B.key][v]}</td><td>${(B.data[B.key][v] / M.MINUTES).toFixed(1)}</td></tr>`).join('')}</table>`;
      if (n < NEED) return h + `<p class="small muted">${n} of ${NEED} so far.</p>`;
      const [right, why] = WHY[B.key];
      h += guess === V.shape ? fb('good', `Your prediction was right. The rate ${SEEN[V.shape]}.`) : fb('bad', `That prediction was not right. The rate ${SEEN[V.shape]}.`);
      h += `<h3>4. Explain it</h3>${chips('why', B.why[B.key], why, { stack: true, off: B.done[B.key] })}`;
      if (B.why[B.key] && B.why[B.key] !== right) h += fb('bad', 'Not that one. Think about the stomata and the gradient of water vapour, then try another.');
      if (B.done[B.key]) {
        const next = Object.keys(M.VARS).find(k => !B.done[k]); h += fb('good', `Yes. ${why.find(w => w[0] === right)[1]}.`);
        h += next ? row(btn(`data-var="${next}"`, 'Next condition')) : G.finished('you tested all four conditions', 'Light works on the stomata. Temperature, wind and humidity work on the gradient of water vapour.') + row(btn('data-mode="sums"', 'Next: work out the rate'));
      }
      return h;
    },
    click(d) {
      if (d.var && B.p >= 1) { B.key = d.var; B.val = null; }
      if (d.shape && !pts(B.key).length) B.guess[B.key] = d.shape;
      if (d.val !== undefined && B.p >= 1) { B.val = +d.val; B.p = 0; }
      if (d.why && !B.done[B.key]) { B.why[B.key] = d.why; if (d.why === WHY[B.key][0]) B.done[B.key] = true; }
      if (d.again) Object.assign(B, { key: 'light', guess: {}, data: {}, val: null, p: 1, why: {}, done: {} });
    },
  };

  // ---- 3. sums ------------------------------------------------------------------------------------
  const pickOf = (r, a) => a[Math.floor(r() * a.length)];
  const sheet = (d, rows) => (g, s) => { potometer(30, 60, { bubble: d, c: M.BASE, scale: 1.1 }); box(520, 110, 440, 420, 16, '#16283a'); rows.concat(s.solved ? [] : s.hint ? [['Look at the units you are asked for.', GOLD]] : []).forEach(([t, col], i) => text(t, 740, 170 + i * 58, 22, col || WHITE, 'center', 700)); };
  const sums = P.numbers({
    title: 'Work out the rate', done: ['you can turn a bubble into a rate', 'Distance ÷ time gives a rate. Multiply by the area of the tube to get a volume.'], next: ['Next: a leaf’s day', 'day'],
    make: [
      r => { const t = pickOf(r, [4, 5, 8]), v = pickOf(r, [6, 7, 9, 11]); return { title: 'How fast?', story: `The bubble moves <b>${v * t} mm</b> in <b>${t} minutes</b>.`, ask: 'What is the rate?', answer: v, unit: 'mm/min', tol: 0.05, tip: 'Rate = distance ÷ time.', work: `${v * t} mm ÷ ${t} min = ${v} mm/min.`, draw: sheet(v * t, [['rate = distance ÷ time', DIM], [`distance ${v * t} mm`], [`time ${t} min`]]) }; },
      r => { const d = pickOf(r, [30, 40, 50, 60]), a = M.volume(d); return { title: 'What volume?', story: `The bubble moves <b>${d} mm</b>. The inside of the tube has a <b>radius of 0.5 mm</b>. The water in the tube is a long, thin cylinder: V = πr²d.`, ask: 'What volume did the shoot take up? (to 1 decimal place)', answer: a, unit: 'mm³', tol: 0.15, tip: 'Square the radius first: 0.5 × 0.5 = 0.25. Then multiply by π and by the distance.', work: `V = π × 0.5² × ${d} = ${a.toFixed(1)} mm³. That is the same as ${a.toFixed(1)} µL, less than a drop.`, draw: sheet(d, [['V = πr²d', DIM], ['radius r = 0.5 mm'], [`distance d = ${d} mm`]]) }; },
      r => { const a = pickOf(r, [24, 30, 36]), b = a * pickOf(r, [1.5, 2, 2.5]); return { title: 'Compare with a fan', story: `In still air the bubble moved <b>${a} mm</b>. With a fan it moved <b>${b} mm</b> in the same time.`, ask: 'By what percentage did uptake increase?', answer: (b - a) / a * 100, unit: '%', tol: 0.6, tip: 'Find the increase, then divide by the <b>starting</b> value and multiply by 100.', work: `(${b} − ${a}) ÷ ${a} × 100 = ${(b - a) / a * 100}%.`, draw: sheet(b > 95 ? 95 : b, [['% change = change ÷ start × 100', DIM], [`still air: ${a} mm`], [`fan: ${b} mm`]]) }; },
      r => { const v = pickOf(r, [4, 5, 6, 8]), n = pickOf(r, [50, 80, 100]); return { title: 'A fair comparison', story: `Shoot A takes up <b>${v * n / 10} mm³</b> of water per minute and has <b>${n} cm²</b> of leaf. To compare it with a bigger shoot, find the uptake for each cm² of leaf.`, ask: 'What is the uptake per cm²?', answer: v / 10, unit: 'mm³/min per cm²', tol: 0.006, tip: 'Divide the uptake by the leaf area.', work: `${v * n / 10} ÷ ${n} = ${v / 10} mm³/min per cm². Now a big shoot and a small shoot can be compared fairly.`, draw: sheet(40, [['uptake ÷ leaf area', DIM], [`uptake ${v * n / 10} mm³/min`], [`leaf area ${n} cm²`]]) }; },
    ],
  });

  // ---- 4. a leaf's day ----------------------------------------------------------------------------
  const D = { key: 'mild', plan: { mild: [0, 0, 0, 0, 0, 0], hot: [0, 0, 0, 0, 0, 0] }, p: 1, ran: {}, won: {}, why: null };
  const STATE = ['shut', 'half', 'open'];
  const dayMode = {
    draw(dt) {
      const d = M.DAYS[D.key], ran = D.ran[D.key], res = M.day(d, D.plan[D.key]);
      if (D.p < 1) { D.p = Math.min(1, D.p + dt / 4); if (D.p >= 1) { D.ran[D.key] = res; if (M.dayWin(d, D.plan[D.key])) D.won[D.key] = true; G.render(); } }
      head(d.name); const show = D.p < 1 ? Math.floor(D.p * 6) : ran ? 5 : -1, X = i => 130 + i * 142;
      for (let i = 0; i < 6; i++) {
        box(X(i) - 64, 62, 128, 230, 12, i === show && D.p < 1 ? '#2a5270' : '#16283a'); text(M.TIMES[i], X(i), 82, 16, WHITE, 'center', 800); text(`${d.temp[i]} °C`, X(i), 108, 20, d.temp[i] > 32 ? BAD : GOLD, 'center', 800); text(`${d.humid[i]}% humidity`, X(i), 132, 14, DIM, 'center', 700);
        stoma(X(i), 208, 52, { open: D.plan[D.key][i] / 2, out: i <= show ? res[i].lost / 9 : 0 }); text(STATE[D.plan[D.key][i]], X(i), 276, 16, WHITE, 'center', 700);
      }
      box(66, 310, 868, 300, 12, '#16283a'); const Yw = v => 560 - Math.max(0, v) / 100 * 215; text('Water in the leaf (%)', 86, 330, 16, WATER, 'left', 700); text(`Sugar made (goal ${d.goal})`, 914, 330, 16, GOLD, 'right', 700);
      line([[80, Yw(M.WILT)], [920, Yw(M.WILT)]], BAD, 2, [8, 6]); text('wilts below this line', 200, Yw(M.WILT) + 14, 15, BAD, 'center', 700); line([[80, 560], [920, 560]], '#4b6178', 2);
      for (let i = 0; i <= show; i++) { box(X(i) - 18, 560 - res[i].sugar / 110 * 215, 36, res[i].sugar / 110 * 215, 3, 'rgba(255,209,102,.75)'); text(String(Math.round(res[i].sugar)), X(i), 578, 16, GOLD, 'center', 700); }
      line([[80, 560 - d.goal / 110 * 215], [920, 560 - d.goal / 110 * 215]], 'rgba(255,209,102,.6)', 2, [3, 6]);
      const w = [[80, Yw(100)]]; for (let i = 0; i <= show; i++) w.push([X(i), Yw(res[i].water)]); if (w.length > 1) { line(w, WATER, 5); w.slice(1).forEach((q, i) => { dot(q[0], q[1], 8, res[i].wilted ? BAD : WATER); if (res[i].wilted) box(q[0] - 30, q[1] - 32, 60, 22, 6, '#16283a'); if (res[i].wilted) text('wilted', q[0], q[1] - 20, 15, BAD, 'center', 800); }); }
      text('time of day →', 500, 598, 14, DIM, 'center', 700);
    },
    side() {
      const d = M.DAYS[D.key], r = D.ran[D.key], off = D.p < 1;
      let h = `<h2>A leaf’s day</h2><p class="small">You control the stomata. Open them to let in carbon dioxide and make sugar. But every open stoma loses water, most of all in hot, dry air.</p>${chips('day', D.key, Object.keys(M.DAYS).map(k => [k, `${D.won[k] ? '✓ ' : ''}${k === 'mild' ? 'Mild day' : 'Hot, dry day'}`]), { off })}
        <p><b>Goal:</b> make at least ${d.goal} units of sugar without wilting.</p><table class="t plan"><tr><th>Time</th><th>Stomata</th></tr>${M.TIMES.map((t, i) => `<tr><td>${t}<br><span class="small muted">${d.temp[i]} °C, ${d.humid[i]}%</span></td><td>${chips(`st${i}`, D.plan[D.key][i], STATE.map((s, v) => [v, s]), { off })}</td></tr>`).join('')}</table>${row(btn('data-run="1"', off ? 'Watch the day…' : r ? 'Run the day again' : 'Run the day', false, off))}`;
      if (!r || off) return h;
      const wilt = r.findIndex(x => x.wilted);
      if (wilt >= 0) h += fb('bad', `The leaf wilted at ${M.TIMES[wilt]}: it lost water faster than the roots could replace it. A wilted leaf makes no sugar. Which hours cost the most water?`);
      else if (r[5].sugar < d.goal) h += fb('bad', `No wilting, but only ${Math.round(r[5].sugar)} units of sugar. The leaf needs ${d.goal}. When could the stomata open wider at a low cost in water?`);
      else h += fb('good', `${Math.round(r[5].sugar)} units of sugar and no wilting.${D.key === 'mild' ? ' On a mild day the leaf can stay open for most of the daylight. Now try the hot day.' : ''}`);
      if (D.won.hot && D.key === 'hot') {
        h += `<h3>What did you have to do on the hot day?</h3>${chips('dw', D.why, [['a', 'Open early, then cut back when it was hottest and driest'], ['b', 'Stay fully open all day'], ['c', 'Open only in the hottest part, when the light was best']], { stack: true })}`;
        if (D.why === 'a') h += fb('good', 'Many Australian plants do exactly this. It is called <b>midday closure</b>. They make most of their sugar in the cooler morning.') + (D.won.mild ? G.finished('you kept a leaf alive on both days', 'Stomata balance carbon dioxide in against water out.') + row(btn('data-mode="leaf"', 'Next: design a leaf')) : row(btn('data-day="mild"', 'Now the mild day')));
        else if (D.why) h += fb('bad', 'Look back at the plan that worked. What were the stomata doing between 12 and 4 pm?');
      } else if (D.won[D.key]) h += row(btn('data-day="hot"', 'Try the hot, dry day'));
      return h;
    },
    click(d) {
      if (D.p < 1) return;
      if (d.day) D.key = d.day;
      for (let i = 0; i < 6; i++) if (d[`st${i}`] !== undefined) { D.plan[D.key][i] = +d[`st${i}`]; D.ran[D.key] = null; }
      if (d.run) { D.p = 0; D.ran[D.key] = null; } if (d.dw) D.why = d.dw;
      if (d.again) Object.assign(D, { key: 'mild', plan: { mild: [0, 0, 0, 0, 0, 0], hot: [0, 0, 0, 0, 0, 0] }, ran: {}, won: {}, why: null });
    },
  };

  // ---- 5. design a leaf ---------------------------------------------------------------------------
  const F = { place: 'forest', on: { forest: ['wax', 'needle'], woodland: [], desert: [] }, tested: false, won: {} };
  const SKY = { forest: ['#12332a', '#3a2c1e'], woodland: ['#2b617f', '#7a5a38'], desert: ['#3b6f8f', '#b5623a'] };
  function bar(x, y, w, v, max, mark, name, good, over) {
    text(name, x, y - 16, 17, WHITE, 'left', 700); box(x, y, w, 24, 6, '#0d1b29'); box(x, y, Math.max(3, Math.min(1, v / max) * w), 24, 6, good ? GOOD : BAD);
    const m = x + mark / max * w; line([[m, y - 6], [m, y + 30]], GOLD, 4); text(over, m, y + 44, 15, GOLD, 'center', 700);
  }
  const leafMode = {
    draw() {
      const c = G.ctx, on = F.on[F.place], has = k => on.includes(k), r = M.leaf(F.place, on), pl = M.PLACES[F.place];
      head(pl.name); c.fillStyle = SKY[F.place][0]; c.fillRect(20, 55, 560, 420); c.fillStyle = SKY[F.place][1]; c.fillRect(20, 400, 560, 75); if (F.place !== 'forest') dot(520, 110, F.place === 'desert' ? 34 : 28, '#ffd76a'); else for (let i = 0; i < 8; i++) oval(60 + i * 72, 60, 60, 30, 0, '#0b241c');
      // the plant
      line([[300, 440], [300, 170]], WOOD, 9); const n = has('needle'), col = has('hairs') ? '#a9bfa8' : has('wax') ? '#3f8f63' : GREEN, W = n ? 5 : has('roll') ? 13 : 38, L = n ? 95 : has('hang') ? 110 : 130;
      for (let i = 0; i < 5; i++) [-1, 1].forEach(s => { const y = has('hang') ? 180 + i * 22 : 185 + i * 48 + (s > 0 ? 18 : 0), a = has('hang') ? Math.PI / 2 - s * 0.18 : s > 0 ? -0.35 : Math.PI + 0.35, x = 300 + s * (has('hang') ? 40 + i * 30 : 0); if (has('hang')) line([[300, y - 10], [x, y]], WOOD, 4); leafShape(x, y, L, W, a, col); if (has('wax')) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(L * 0.45, -W * 0.22, L * 0.2, Math.max(1.5, W * 0.08), 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.restore(); } });
      // a slice through the leaf
      box(600, 55, 380, 420, 14, '#16283a'); text('a slice through the leaf', 790, 78, 17, DIM, 'center', 700);
      if (has('roll')) {
        c.beginPath(); c.arc(790, 265, 100, -0.35 * Math.PI, 1.35 * Math.PI); c.strokeStyle = '#4f9d57'; c.lineWidth = 44; c.stroke();
        if (has('wax')) { c.beginPath(); c.arc(790, 265, 124, -0.35 * Math.PI, 1.35 * Math.PI); c.strokeStyle = '#f3e3a0'; c.lineWidth = 8; c.stroke(); }
        for (let i = 0; i < 7; i++) { const a = 0.0 + i * 0.52, q = has('sunken') ? 96 : 84; dot(790 + Math.cos(a) * q, 265 + Math.sin(a) * q, 7, '#0d1d14'); if (has('hairs')) line([[790 + Math.cos(a + 0.2) * 78, 265 + Math.sin(a + 0.2) * 78], [790 + Math.cos(a + 0.2) * 58, 265 + Math.sin(a + 0.2) * 58]], '#e8eef0', 3); }
        for (let i = 0; i < 22; i++) dot(790 + Math.cos(rnd(i) * 7) * rnd(i + 30) * 58, 265 + Math.sin(rnd(i) * 7) * rnd(i + 30) * 58 + Math.sin(G.clock + i) * 3, 4, WATER); text('damp air trapped inside', 790, 425, 17, WATER, 'center', 700);
      } else {
        box(630, 180, 320, 110, 10, '#4f9d57'); for (let i = 0; i < 10; i++) box(640 + i * 30.5, 190, 24, 44, 8, '#2f7a3e'); const deep = has('sunken') ? 50 : 0;
        c.fillStyle = '#16283a'; c.fillRect(760, 290 - deep, 60, deep + 2); c.fillStyle = '#0d1d14'; c.fillRect(784, 262 - deep * 0.6, 12, 30); [-1, 1].forEach(s => oval(790 + s * 14, 286 - deep, 9, 13, 0, '#a8e29a'));
        if (has('wax')) { box(630, 168, 320, 14, 5, '#f3e3a0'); if (G.on('labels')) text('thick waxy cuticle', 790, 150, 17, '#f3e3a0', 'center', 700); }
        if (has('hairs')) for (let i = 0; i < 16; i++) if (Math.abs(640 + i * 20 - 790) > 34 || !deep) line([[640 + i * 20, 291], [634 + i * 20, 318]], '#e8eef0', 3);
        const vap = Math.round(r.water / 8); for (let i = 0; i < vap; i++) { const u = (G.clock * 0.35 + rnd(i)) % 1; dot(790 + (rnd(i + 60) - 0.5) * 2 * u * 90, 296 - deep + u * 105, 4, `rgba(160,220,255,${1 - u})`); }
        if (deep || has('hairs')) for (let i = 0; i < 9; i++) dot(766 + (i * 17) % 50, (deep ? 252 : 298) + (i * 11) % 32, 4, WATER);
        if (G.on('labels')) text(deep ? 'sunken stoma' : 'stoma', 878, 340, 17, WHITE, 'center', 700);
      }
      if (F.tested) { bar(60, 520, 380, r.water, 160, pl.budget, `Water lost: ${Math.round(r.water)}`, !r.thirsty, `most it can lose: ${pl.budget}`); bar(560, 520, 380, r.sugar, 130, pl.need, `Sugar made: ${Math.round(r.sugar)}`, !r.hungry, `least it needs: ${pl.need}`); } else text('Choose features, then test the leaf', 500, 550, 22, WHITE, 'center', 700);
    },
    side() {
      const on = F.on[F.place], r = M.leaf(F.place, on), pl = M.PLACES[F.place];
      let h = `<h2>Design a leaf</h2><p class="small">Every feature that saves water also costs some sugar. Find a leaf that suits each place.</p>${chips('place', F.place, Object.keys(M.PLACES).map(k => [k, `${F.won[k] ? '✓ ' : ''}${M.PLACES[k].name}`]))}<p><b>${pl.name}.</b> ${pl.about}</p>
        <h3>Features (tap to add or remove)</h3><div class="chips stack">${Object.keys(M.FEATURES).map(k => `<button type="button" class="chip" data-feat="${k}" aria-pressed="${on.includes(k)}">${M.FEATURES[k].name}</button>`).join('')}</div>${on.length ? `<ul class="small">${on.map(k => `<li><b>${M.FEATURES[k].name}:</b> ${M.FEATURES[k].why}</li>`).join('')}</ul>` : '<p class="small muted">A plain leaf: large, thin and flat.</p>'}${row(btn('data-try="1"', 'Test the leaf'))}`;
      if (!F.tested) return h;
      if (r.ok) {
        h += fb('good', `This leaf survives here. ${pl.real}`); const next = Object.keys(M.PLACES).find(k => !F.won[k]);
        h += next ? row(btn(`data-place="${next}"`, 'Next place')) : G.finished('you designed a leaf for all three places', 'There is no best leaf, only a leaf that suits its environment. These features are inherited: a plant doesn’t choose them.');
      } else h += fb('bad', r.thirsty && r.hungry ? 'It loses too much water and makes too little sugar. Swap a costly feature for a cheaper one.' : r.thirsty ? 'It loses more water than it can get here. Which feature would save the most?' : 'It saves plenty of water but starves: too little light or carbon dioxide gets in. Take something off.');
      return h;
    },
    click(d) {
      if (d.place) { F.place = d.place; F.tested = false; }
      if (d.feat) { const l = F.on[F.place], i = l.indexOf(d.feat); if (i < 0) l.push(d.feat); else l.splice(i, 1); F.tested = false; }
      if (d.try) { F.tested = true; if (M.leaf(F.place, F.on[F.place]).ok) F.won[F.place] = true; }
      if (d.again) Object.assign(F, { place: 'forest', on: { forest: ['wax', 'needle'], woodland: [], desert: [] }, tested: false, won: {} });
    },
  };

  G.start({ modes: { start, pull, bench, sums, day: dayMode, leaf: leafMode } });
})();
