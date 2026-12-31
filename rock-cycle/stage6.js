// Rock Cycle Lab, tab 5 (Stage 6 Earth and Environmental Science): cook a mudstone, then key out eight rocks.
(function () {
  const S6 = '<p class="s6note"><span class="s6tag">Stage 6</span> Year 11 and 12 Earth and Environmental Science. Doing Stage 4 Science? Tabs 1 to 4 are for you.</p>';
  'use strict';
  const M = window.DeepModel, D = window.RockDraw, G = window.Stage, K = window.Kit, P = window.Poe, B = window.Bench, Les = window.Lesson;
  const { chips, btn, row, fb } = P, { text, line, box, dot } = G, { arrow, chip, clamp, quiz, path, rnd, oval, ease } = K;
  const GOLD = '#ffd166', DIM = '#9fb4c6', WHITE = '#eef6fb', lab = () => G.on('labels'), num = () => G.on('numbers'), head = t => text(t, 500, 28, 22, GOLD, 'center', 800);

  // ---- a close-up of the crystals -----------------------------------------------------------------------
  // Crystals are flat flakes. With line = 1 they all lie across the squeeze (left and right), so they stand upright.
  function crystals(x, y, r, k) {
    const R = M.ROCKS[k], c = G.ctx; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = R.col; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (R.bands) for (let i = -5; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(45,38,40,.55)' : 'rgba(255,240,225,.35)'; c.beginPath(); for (let j = 0; j <= 12; j++) { const Y = y - r + j * r / 6, X = x + i * r * 0.2 + 9 * Math.sin(j * 0.8 + i * 0.4) * (R.melt ? 2 : 1); if (j) c.lineTo(X, Y); else c.moveTo(X, Y); } for (let j = 12; j >= 0; j--) { const Y = y - r + j * r / 6, X = x + (i + 0.55) * r * 0.2 + 9 * Math.sin(j * 0.8 + i * 0.4) * (R.melt ? 2 : 1); c.lineTo(X, Y); } c.fill(); }
    if (R.size) { const n = Math.round(230 / (0.5 + R.size)), L = 9 + 15 * R.size, w = 2 + 2.6 * R.size; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (rnd(i + 3) - 0.5) * Math.PI * (1 - R.line), X = x + (rnd(i) * 2 - 1) * r, Y = y + (rnd(i + 500) * 2 - 1) * r, s = 0.6 + 0.8 * rnd(i + 90); c.lineCap = 'round'; line([[X - Math.cos(a) * L * s / 2, Y - Math.sin(a) * L * s / 2], [X + Math.cos(a) * L * s / 2, Y + Math.sin(a) * L * s / 2]], R.blue ? ['#7fa4e0', '#32508a', '#a9c3ea'][i % 3] : ['rgba(255,255,255,.42)', 'rgba(25,28,34,.5)', 'rgba(235,225,200,.4)'][i % 3], w); } c.lineCap = 'butt'; }
    if (R.garnet) for (let i = 0; i < 9; i++) { const X = x + (rnd(i + 70) * 1.5 - 0.75) * r, Y = y + (rnd(i + 80) * 1.5 - 0.75) * r; path([0, 1, 2, 3, 4, 5].map(j => [X + 10 * Math.cos(j * 1.047), Y + 10 * Math.sin(j * 1.047)]), '#8d2233'); }
    if (R.spots) for (let i = 0; i < 26; i++) oval(x + (rnd(i + 70) * 2 - 1) * r, y + (rnd(i + 170) * 2 - 1) * r, 7, 6, 'rgba(40,30,30,.6)');
    if (R.melt === 1) for (let i = 0; i < 5; i++) line(Array.from({ length: 9 }, (_, j) => [x + (i - 2) * r * 0.4 + 16 * Math.sin(j + i * 2), y - r + j * r / 4]), 'rgba(255,205,150,.9)', 9);
    if (R.melt === 2) for (let i = 0; i < 9; i++) K.glow(x + (rnd(i) * 2 - 1) * r, y + ((rnd(i + 9) * 2 + G.clock * 0.06) % 2 - 1) * r, r * 0.5, 'rgba(255,215,90,.55)');
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#dbe7f0'; c.lineWidth = 5; c.stroke();
  }

  // ---- the graph of temperature against depth --------------------------------------------------------------
  const GX = 84, GY = 96, GW = 470, GH = 480, TX = t => GX + t / 1000 * GW, DY = d => GY + d / 50 * GH;
  const map = {};
  function chart(seen, names) {
    const id = names ? 'all' : Object.keys(seen).sort().join(); if (map.id !== id) { map.id = id; map.cv = map.cv || Object.assign(document.createElement('canvas'), { width: 235, height: 240 }); const c = map.cv.getContext('2d'); for (let i = 0; i < 235; i++) for (let j = 0; j < 240; j++) { const k = M.rock((i + 0.5) / 235 * 1000, (j + 0.5) / 240 * 50), on = k === 'none' || seen[k] || names; c.fillStyle = M.ROCKS[k].col; c.fillRect(i, j, 1, 1); if (!on) { c.fillStyle = 'rgba(12,21,32,.66)'; c.fillRect(i, j, 1, 1); } } }
    G.ctx.drawImage(map.cv, GX, GY, GW, GH);
    for (let t = 0; t <= 1000; t += 200) { line([[TX(t), GY - 5], [TX(t), GY]], WHITE, 2); text(t, TX(t), GY - 14, 13, DIM); } for (let d = 0; d <= 50; d += 10) { line([[GX - 5, DY(d)], [GX, DY(d)]], WHITE, 2); text(d, GX - 10, DY(d), 13, DIM, 'right'); }
    text('temperature (°C)', GX + GW / 2, 62, 15, WHITE, 'center', 700); K.put(26, GY + GH / 2, -Math.PI / 2, () => text('depth (km)', 0, 0, 15, WHITE, 'center', 700)); if (num()) text('Every 10 km adds about 2750 atmospheres of pressure', GX + GW / 2, GY + GH + 24, 14, DIM);
    const AT = { mudstone: [75, 2.2], slate: [225, 12.6], phyllite: [375, 20], schist: [525, 25], gneiss: [675, 31], migmatite: [825, 38], blueschist: [365, 34], hornfels: [575, 4], magma: [950, 20], baked: [300, 1.5] };
    if (lab()) Object.keys(AT).forEach(k => { if (seen[k] || names) { const [t, d] = AT[k], v = ['phyllite', 'schist', 'gneiss', 'migmatite', 'magma', 'slate'].includes(k); if (v) K.put(TX(t), DY(d), -Math.PI / 2, () => text(M.ROCKS[k].n, 0, 0, 16, '#fff', 'center', 800)); else text(k === 'baked' ? 'baked' : M.ROCKS[k].n, TX(t), DY(d), 14, '#fff', 'center', 800); } }); if (lab()) ['too cold:', 'not found'].forEach((t, i) => text(t, TX(8), DY(46 + i * 2), 13, '#7f97ac', 'left', 700));
  }

  // ---- part 1: cook a mudstone -------------------------------------------------------------------------------
  const LIM = { normal: [30, 2, 12], arc: [20, 1, 6], slab: [50, 2, 20], magma: [1000, 50, 600] }, Co = { place: 'normal', v: 12, u: 0, on: false, got: {}, seen: { mudstone: 1 }, last: null };
  const goals = B.goals([
    ['schist', 'Bury the mudstone under an <b>ordinary continent</b> until it becomes <b>schist</b>.', () => Co.last && Co.last.k === 'schist' && Co.last.place === 'normal', 'This is <b>regional metamorphism</b>. New mica flakes grow flat against the squeeze, so they all line up. That is called <b>foliation</b>.'],
    ['arc', 'Make <b>gneiss</b> less than 15 km down.', () => Co.last && Co.last.k === 'gneiss' && Co.last.place === 'arc', 'Under a volcanic mountain range the crust is hotter, so the same rock forms at a shallower depth.'],
    ['blue', 'Make <b>blueschist</b>.', () => Co.last && Co.last.k === 'blueschist', 'A sinking plate goes down faster than it can heat up: high pressure, low temperature. Blueschist at Port Macquarie shows that a trench was once there.'],
    ['horn', 'Make <b>hornfels</b>.', () => Co.last && Co.last.k === 'hornfels', 'This is <b>contact metamorphism</b>. The rock is baked, but not squeezed from one side more than another, so there are no layers.'],
    ['melt', 'Go too far, and start to <b>melt</b> it.', () => Co.last && Co.last.k === 'migmatite', 'Metamorphism happens in <b>solid</b> rock. Once it melts, what forms next is igneous.'],
  ], Co.got);
  const spotNow = () => { const [T, km] = M.spot(Co.place, Co.v), u = ease(Co.u); if (Co.place !== 'magma') return [15 + (T - 15) * u, km * u]; return u < 0.4 ? [15 + 90 * u / 0.4, 3 * u / 0.4] : [105 + (T - 105) * (u - 0.4) / 0.6, 3]; };
  const vText = () => (Co.place === 'magma' ? `${Co.v} m` : `${Co.v} km`), setPlace = p => { Co.place = p; Co.v = LIM[p][2]; Co.u = 0; Co.on = false; };
  const cook = {
    draw(dt) {
      if (Co.on) { Co.u = Math.min(1, Co.u + dt / 4.5); if (Co.u >= 1) { Co.on = false; const k = M.rock(...M.spot(Co.place, Co.v)); Co.seen[k] = 1; Co.last = { k, place: Co.place }; goals.check(); G.render(); } }
      const [T, km] = spotNow(), k = M.rock(T, km), R = M.ROCKS[k]; if (Co.on) Co.seen[k] = 1; head(Co.u ? `${R.n}: ${Math.round(T)} °C, ${km.toFixed(km < 10 ? 1 : 0)} km down` : 'a lump of mudstone at the surface'); chart(Co.seen);
      const [T1, k1] = M.spot(Co.place, Co.v), far = Co.place === 'magma' ? [[15, 0], [105, 3], [T1, 3]] : [[15, 0], [T1, k1]]; line(far.map(p => [TX(p[0]), DY(p[1])]), 'rgba(255,255,255,.75)', 3, [8, 7]); K.glow(TX(T), DY(km), 26, 'rgba(255,255,255,.7)'); dot(TX(T), DY(km), 9, GOLD); dot(TX(T), DY(km), 4, '#20242b');
      crystals(780, 300, 150, k); const p = clamp(km / 25), side = Co.place !== 'magma' && Co.u > 0; if (side) { arrow(560, 300, 560 + 30 + 34 * p, 300, '#c58bff', 7 + 9 * p); arrow(996, 300, 996 - 26 - 30 * p, 300, '#c58bff', 7 + 9 * p); } if (Co.place === 'magma' && Co.u > 0.4) K.glow(780, 470, 130 * clamp(T / 700), 'rgba(255,110,40,.55)');
      text(R.n, 780, 98, 26, WHITE, 'center', 800); if (lab()) { text(side ? 'squeezed hardest from the sides' : Co.place === 'magma' && Co.u ? 'baked, and pressed evenly all round' : 'soft clay, pressed together', 780, 482, 16, DIM); text(km > 0.1 ? `pressure: ${Math.round(M.pressure(km) * 1000 / 50) * 50} atmospheres` : '', 780, 508, 15, num() ? WHITE : 'rgba(0,0,0,0)'); }
      if (R.line > 0.7 && lab() && !Co.on) chip('flat crystals lined up: foliation', 780, 545, { size: 16 }); if (k === 'hornfels' && lab()) chip('crystals point every way: no layers', 780, 545, { size: 16 });
    },
    side() {
      const [lo, st] = [LIM[Co.place], LIM[Co.place][1]], m = Co.place === 'magma'; let h = `${S6}<h2>Cook a mudstone</h2><p>Think of cookie dough. The same dough can come out soft, crisp or burnt. It depends on the heat and the time, not only on what is in it. Rock is like that too, but it stays <b>solid</b> while it changes.</p><h3>Where does the mudstone go?</h3>${chips('place', Co.place, Object.keys(M.PLACES).map(k => [k, M.PLACES[k].n]), { stack: true, off: Co.on })}${B.slide('cv', m ? 'Distance from the magma' : 'How deep', Co.v, m ? 0 : st, lo[0], st, '', vText())}${row(btn('data-go="1"', Co.on ? 'Watch the graph…' : m ? 'Bake it' : 'Bury it', false, Co.on))}`;
      if (Co.last && !Co.on && Co.u >= 1) h += fb('info', `<b>${M.ROCKS[Co.last.k].n}.</b> ${M.ROCKS[Co.last.k].look}`); h += goals.html('you cooked one rock five ways', 'Metamorphic rock is a record of where it has been. Geologists read the minerals backwards, to work out how hot and how deep a place once was.');
      if (Object.keys(Co.got).length > 4) { h += quiz('dm1', 'You find a cliff of slate. Its sheets stand straight up, like books on a shelf. Which way was it squeezed?', [['From the sides, against the flat faces of the sheets', ''], ['From the top, down on the edges of the sheets', 'Look at the purple arrows and the flakes. Which way do the flakes lie?'], ['Equally from every side', 'Then the flakes would point every way, as in hornfels.']], 0, 'Flat minerals grow at right angles to the strongest squeeze. In a mountain range, two plates push from the sides.'); if (quiz.ok('dm1')) h += quiz('dm2', 'Sandstone and mudstone are buried together, side by side. The mudstone turns into schist. The sandstone turns into quartzite, with no layers. Why?', [['Sandstone has almost no clay, so no flat mica can grow', ''], ['The sandstone wasn’t squeezed', 'They were side by side. What is sand made of?'], ['Sandstone can’t change', 'It did change: the grains locked together.']], 0, 'The starting rock matters as well as the heat and pressure. Quartz grains are chunky, not flat, so there is nothing to line up.') + (quiz.ok('dm2') ? row(btn('data-part="1"', 'Next: the rock key')) : ''); } return h;
    },
    input(el) { if (el.id === 'cv') { Co.v = +el.value; Co.u = 0; Co.on = false; B.label('cv', vText()); } },
    click(d) { if (d.place) setPlace(d.place); if (d.go) { Co.u = 0; Co.on = true; } if (d.again) { goals.reset(); ['dm1', 'dm2'].forEach(quiz.forget); setPlace('normal'); Co.seen = { mudstone: 1 }; Co.last = null; } },
  };
  const at = (T, km, names) => { D.start(); chart({}, names); dot(TX(T), DY(km), 11, GOLD); const k = M.rock(T, km); crystals(780, 300, 150, k); text(M.ROCKS[k].n, 780, 98, 26, WHITE, 'center', 800); };
  const cookHelp = [
    { t: 'Read the graph', p: '<p>This graph works like a map. Going <b>right</b> means hotter. Going <b>down</b> means deeper, so there is more pressure.</p><p>Each colour is the rock that mudstone turns into there.</p>', fig: () => { at(15, 0, true); head('a map of heat and depth'); } },
    { t: 'Follow one rock down', p: '<p>Under an ordinary continent, it gets about <b>30 °C hotter for each kilometre</b> you go down.</p><p>At 10 km that is about 300 °C more than at the surface. Find 315 °C and 10 km on the graph: the mudstone is now <b>phyllite</b>.</p>', fig: (g, t) => { const u = ease(clamp(t / 4)); at(15 + 300 * u, 10 * u, true); head(`${Math.round(15 + 300 * u)} °C, ${(10 * u).toFixed(1)} km down`); }, ask: ['It keeps going down to 16 km. About how hot is it?', ['About 160 °C', 'About 500 °C', 'About 1600 °C'], 1, '16 × 30 = 480, plus 15 °C at the surface. The graph says it is now schist.'] },
  ];

  // ---- part 2: the key ----------------------------------------------------------------------------------------------
  const ORDER = ['granite', 'sandstone', 'hornfels', 'basalt', 'limestone', 'slate', 'shale', 'gneiss'], Ke = { i: 0, a: [], bad: '', done: {} };
  const cur = () => ORDER[Ke.i], nameOf = k => (k === 'hornfels' ? 'Hornfels' : window.RockModel.ROCKS[k].name);
  const HINT1 = { granite: 'The crystals fit together like a jigsaw, in no special direction. What grows like that?', basalt: 'It is one mass of tiny crystals that grew as a liquid cooled. No pieces, no layers.', sandstone: 'You can see separate grains. Some even rub off.', limestone: 'Look for the bits of shell.', shale: 'It crumbles, and it smells like wet clay. Has it been changed, or only pressed?', slate: 'It started as mudstone. Mudstone crumbles, but this rings when you tap it. What happened to it?', gneiss: 'The crystals have sorted themselves into stripes. That doesn’t happen in cooling magma.', hornfels: 'It was found touching granite. What would hot magma do to the rock beside it?' };
  const HINT2 = [['It is made of worn bits of older rock, not of shells or of crystals from water.', 'Look for what it is made of. Did it come from living things, or from worn-down rock?'], ['You can see the crystals without a microscope. Did they have a long time to grow, or a short time?', 'You can’t see the crystals. Did they have a long time to grow, or a short time?'], ['Can you see sheets or stripes? Then it was squeezed as well as heated.', 'There are no sheets or stripes. It was baked, not squeezed.']];
  const key = {
    draw() {
      const k = cur(), R = M.KEY[k], n = Ke.a.length; D.start(); head(n > 1 ? nameOf(k) : `mystery rock ${Ke.i + 1} of 8`); if (k === 'hornfels') crystals(190, 300, 150, 'hornfels'); else D.lens(190, 300, 150, k, {});
      const X = [430, 640, 850], Y = [150, 330, 510], node = (x, y, t, on, w) => { box(x - w / 2, y - 24, w, 48, 10, on ? '#8a4520' : 'rgba(255,255,255,.08)'); text(t, x, y, 15, on ? '#fff' : DIM, 'center', on ? 800 : 600); }; box(X[0] - 75, Y[0] - 78, 570, 32, 8, 'rgba(255,255,255,.05)'); text('What is it made of?', 640, Y[0] - 62, 16, WHITE, 'center', 700);
      const names = [['clastic', 'non-clastic'], ['intrusive', 'extrusive'], ['regional', 'contact']]; X.forEach((x, i) => { const on = n > 0 && R.a[0] === i; node(x, Y[0], M.TYPE[i], on, 150); [0, 1].forEach(j => { const yy = 270 + j * 90, me = on && n > 1 && R.a[1] === j; line([[x - 66, Y[0] + 24], [x - 66, yy], [x - 54, yy]], me ? GOLD : 'rgba(255,255,255,.25)', me ? 4 : 2); node(x + 12, yy, names[i][j], me, 128); }); });
      box(355, 440, 570, 150, 12, 'rgba(255,255,255,.05)'); text('rocks you have named', 640, 462, 15, DIM); ORDER.filter(q => Ke.done[q]).forEach((q, i) => { const x = 425 + (i % 4) * 143, y = 495 + Math.floor(i / 4) * 52; text(nameOf(q), x, y, 16, WHITE, 'center', 700); text(M.TYPE[M.KEY[q].a[0]], x, y + 18, 12, DIM); });
    },
    side() {
      const k = cur(), R = M.KEY[k], n = Ke.a.length, all = Object.keys(Ke.done).length > 7; let h = `${S6}<h2>The rock key</h2><p>A key asks one question at a time, and each answer leads to the next. Look at the picture and read the notes.</p>${fb('note', `<b>Notes:</b> ${R.clues}`)}<h3>1. What is it made of?</h3>${chips('k0', n ? R.a[0] : null, M.STEP1.map((t, i) => [i, t]), { stack: true, off: n > 0 })}`;
      if (n) h += `<h3>2. It is ${M.TYPE[R.a[0]]}. Which kind?</h3>${chips('k1', n > 1 ? R.a[1] : null, M.STEP2[R.a[0]].map((t, i) => [i, t]), { stack: true, off: n > 1 })}`; if (Ke.bad) h += fb('bad', Ke.bad);
      if (n > 1) h += fb('good', `This is <b>${nameOf(k).toLowerCase()}</b>. ${R.use}`) + (all ? G.finished('you keyed out all eight rocks', 'Two questions sorted them: what is it made of, and how did it form?') : row(btn('data-nextrock="1"', 'Next rock'))); return h;
    },
    click(d) {
      const R = M.KEY[cur()]; if (d.k0 !== undefined && !Ke.a.length) { if (+d.k0 === R.a[0]) { Ke.a = [R.a[0]]; Ke.bad = ''; } else Ke.bad = `Not that one. ${HINT1[cur()]}`; } if (d.k1 !== undefined && Ke.a.length === 1) { if (+d.k1 === R.a[1]) { Ke.a = R.a.slice(); Ke.bad = ''; Ke.done[cur()] = 1; } else Ke.bad = `Not that one. ${HINT2[R.a[0]][R.a[1]]}`; }
      if (d.nextrock) Object.assign(Ke, { i: (Ke.i + 1) % 8, a: [], bad: '' }); if (d.again) Object.assign(Ke, { i: 0, a: [], bad: '', done: {} });
    },
  };
  window.RockDeep = K.tabs('deep', ['Cook a mudstone', 'The rock key'], [Les.withHelp(cook, cookHelp), key]);
})();
