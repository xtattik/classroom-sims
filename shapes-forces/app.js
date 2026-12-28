// Shapes and Forces: the page.
(function () {
  'use strict';
  const M = window.ShapesModel, D = window.ShapesDraw, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot, shuffle } = G, { molecule, dots, tank, place, drawMolecule, view } = D;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', PINK = '#ff9ecb', PALE = '#8fb8d8', LILAC = '#c9a7ff', WHITE = '#eef6fb';
  const head = t => text(t, 500, 30, 23, GOLD, 'center', 800);
  const pretty = f => f.replace(/\+$/, '⁺').replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d]);
  const degrees = v => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v))} °C`;
  const rock = () => { if (view.spin) view.yaw = 0.55 * Math.sin(G.clock * 0.4); };

  // the example molecule used to draw each shape
  const EXAMPLE = { linear: 'CO2', trigonal: 'BF3', bent1: 'SO2', tetrahedral: 'CH4', pyramidal: 'NH3', bent2: 'H2O' };
  const SHORT = { linear: '180°', trigonal: '120°', bent1: 'under 120°', tetrahedral: '109.5°', pyramidal: '107°', bent2: '104.5°' };
  function show3d(m, o) {
    const dirs = o.dirs || M.directions(m.outer.length, m.lone, m.angle);
    molecule(Object.assign({ x: 500, y: 330, s: 105, centre: m.centre, outer: m.outer, lone: G.on('lone'), angles: G.on('angles') }, o, { dirs }));
  }

  // ---- 0. walkthrough ------------------------------------------------------------------------------
  const balloons = M.relax(M.flat(4), [1, 1, 1, 1], 140);
  const frameAt = (frames, t, secs) => frames[Math.min(frames.length - 1, Math.floor(Math.max(0, t) / secs * frames.length))];
  const tankFor = (() => { const kept = {}; return (key, o) => kept[key] || (kept[key] = tank(o)); })();
  const liquidWater = tankFor('intro-water', { id: 'H2O', x: 240, y: 90, w: 520, h: 470, u: 32, n: 16 });
  const still = (id, x, y, rot, u) => drawMolecule(id, place(id, x, y, rot, u), true);
  const intro = [
    { t: 'Pairs push each other away', p: '<p>Electrons are all negative, so they repel. Around an atom they travel in <b>pairs</b>, and the pairs push each other as <b>far apart as they can</b>.</p><p>Tie four balloons together by their knots and they do the same thing.</p>',
      fig: (g, t) => { head('four pairs, pushing apart'); rock(); molecule({ x: 500, y: 340, s: 140, centre: 'C', outer: [], lone: true, dirs: { bonds: [], lone: frameAt(balloons, t - 1, 4) } }); },
      ask: ['How do four balloons sit?', ['Flat, like a + sign', 'Spread in 3D, to the corners of a tetrahedron', 'All on one side'], 1, 'In 3D they can get 109.5° apart. Flat on a table they could only manage 90°.'] },
    { t: 'Two kinds of pair', p: '<p>An <b>electron dot diagram</b> shows the outer electrons.</p><p>A <b style="color:#b8860b">bonding pair</b> is shared between two atoms (gold dots). A <b style="color:#7c4dbe">lone pair</b> belongs to one atom only (purple dots on the middle atom).</p>',
      fig: () => { head('water, drawn flat'); dots({ x: 500, y: 330, s: 1.5, m: M.byId('H2O') }); },
      ask: ['How many lone pairs does the oxygen have?', ['0', '2', '4'], 1, 'Two pairs (four electrons) that are not shared.'] },
    { t: 'Name the shape by the atoms', p: '<p>Lone pairs take up room and push the bonds, but you can’t see them. So the <b>shape name describes where the atoms are</b>.</p><p>This idea is called <b>VSEPR</b>: valence shell electron pair repulsion.</p>',
      fig: () => { head('water in 3D (drag to turn it)'); rock(); show3d(M.byId('H2O'), { s: 125, lone: true, angles: true, angleText: '104.5°' }); },
      ask: ['Water has four pairs around the oxygen. Its shape is called…', ['tetrahedral', 'bent', 'linear'], 1, 'The four pairs point roughly to a tetrahedron, but the three atoms make a bent shape.'] },
    { t: 'Not every share is fair', p: '<p><b>Electronegativity</b> is how hard an atom pulls on shared electrons. Like an uneven tug of war, the electrons sit closer to the stronger puller.</p><p>That end gets a little negative (<b>δ−</b>), the other a little positive (<b>δ+</b>). The bond is <b>polar</b>.</p>',
      fig: () => { head('hydrogen chloride'); still('HCl', 500, 330, 0, 120); },
      ask: ['Chlorine pulls harder than hydrogen. Which end is δ−?', ['The H end', 'The Cl end', 'Neither'], 1, 'The shared electrons spend more time near chlorine.'] },
    { t: 'Do the pulls cancel?', p: '<p>A whole molecule is <b>polar</b> only if it has polar bonds <b>and</b> their pulls don’t cancel. That depends on the shape.</p><p>Orange arrows point at the atom pulling harder.</p>',
      fig: () => {
        head('same kind of bonds, different shape'); view.yaw = 0;
        const co2 = M.byId('CO2'), h2o = M.byId('H2O');
        show3d(co2, { x: 270, s: 78, lone: false, angles: false, pulls: M.dipole(co2).pulls }); show3d(h2o, { x: 730, s: 95, lone: false, angles: false, pulls: M.dipole(h2o).pulls, net: M.dipole(h2o).net });
        text('CO₂: pulls cancel', 270, 520, 20, WHITE, 'center', 800); text('H₂O: pulls add up', 730, 520, 20, PINK, 'center', 800);
      },
      ask: ['CO₂ has two polar bonds. Is the molecule polar?', ['Yes', 'No: the pulls are equal and opposite'], 1, 'Like two equally strong people pulling a box in opposite directions. Water is bent, so its pulls don’t cancel.'] },
    { t: 'Forces between molecules', p: '<p>Inside a molecule, atoms are held by strong <b>covalent bonds</b>. <b>Between</b> molecules are much weaker attractions: <b>intermolecular forces</b> (the dotted lines).</p><p>Think of small Lego cars in a tub: tipping them apart is easy, pulling each car to pieces is not.</p>',
      fig: () => { head('liquid water'); liquidWater.step(0.016, 25, M.substance('H2O')); liquidWater.draw(25, M.substance('H2O'), { forces: true, charges: G.on('charges') }); },
      ask: ['When water boils, what has to be overcome?', ['The O–H covalent bonds', 'The attractions between molecules', 'The atoms break apart'], 1, 'Steam is still H₂O. The molecules separate but stay whole.'] },
    { t: 'Three kinds of force', p: '<p><b>Dispersion</b>: in every substance. Electrons slosh about, making brief dipoles. More electrons, stronger force.</p><p><b>Dipole–dipole</b>: polar molecules, δ+ to δ−.</p><p><b>Hydrogen bonding</b>: an H joined to <b>N, O or F</b>, attracted to the N, O or F of a neighbour.</p><p>Stronger forces need more energy to overcome, so <b>higher melting and boiling points</b>.</p>',
      fig: () => {
        head('the three intermolecular forces');
        const rowOf = (y, id, gap, rot, colour, label) => { still(id, 260, y, rot, 34); still(id, 260 + gap, y, rot, 34); const r = D.radius(id) * 34; line([[260 + r * 0.82, y], [260 + gap - r * 0.82, y]], colour, 4, [4, 5]); text(label, 640, y, 22, colour, 'left', 800); };
        rowOf(150, 'Cl2', 200, 0, PALE, 'dispersion'); rowOf(310, 'HCl', 180, 0, PINK, 'dipole–dipole');
        still('H2O', 260, 470, -0.9, 38); still('H2O', 420, 470, 0.25, 38); line([[284, 470], [398, 468]], GOLD, 4, [4, 5]); text('hydrogen bonding', 640, 470, 22, GOLD, 'left', 800);
      },
      ask: ['Between small molecules, which is usually the strongest?', ['Dispersion', 'Dipole–dipole', 'Hydrogen bonding'], 2, 'But a very large non-polar molecule, with many electrons, can beat a small polar one.'] },
  ];
  const start = Les.tab(intro, ['Build some shapes', 'data-mode="build"']);

  // ---- 1. build a shape ---------------------------------------------------------------------------
  const K = { bonds: 4, lone: 0, seen: {}, t: 99 };
  function settle() {
    const n = K.bonds + K.lone;
    K.frames = M.relax(M.flat(n), M.weightsFor(K.bonds, K.lone), 140); K.t = 0;
  }
  settle(); K.t = 99;
  const kKey = () => M.shapeKey(K.bonds, K.lone);
  const kGoals = B.goals(Object.entries(M.SHAPES).map(([k, s]) => [k, `Build a <b>${s.name}</b> molecule${k === 'bent1' ? ' with <b>one</b> lone pair' : k === 'bent2' ? ' with <b>two</b> lone pairs' : ''}.`, () => !!K.seen[k],
    `${s.bonds} bonding, ${s.lone} lone. ${s.say}, like ${pretty(M.byId(EXAMPLE[k]).f)}.`]), {});
  const build = {
    draw(dt) {
      K.t += dt; rock();
      const k = kKey(), m = M.byId(EXAMPLE[k]), pts = frameAt(K.frames, K.t - 0.8, 4), done = K.t > 4.8;
      head(done ? `${M.SHAPES[k].name} (${pretty(m.f)})` : 'the pairs push apart…');
      show3d(m, { s: 118, dirs: { bonds: pts.slice(0, K.bonds), lone: pts.slice(K.bonds) }, angleText: done ? SHORT[k] : undefined });
      text('drag the molecule to turn it', 500, 615, 15, DIM);
    },
    side() {
      const k = kKey(), s = M.SHAPES[k], n = K.bonds + K.lone;
      return `<h2>Build a shape</h2><p>Choose what surrounds the central atom, and watch where the pairs settle.</p>
        <h3>Bonded atoms (bonding regions)</h3>${chips('bonds', K.bonds, [[2, '2'], [3, '3'], [4, '4']])}
        <h3>Lone pairs on the centre</h3><div class="chips">${[0, 1, 2].map(v => `<button type="button" class="chip" data-lone="${v}" aria-pressed="${K.lone === v}" ${K.bonds + v > 4 ? 'disabled' : ''}>${v}</button>`).join('')}</div>
        <table class="t"><tr><td>Regions of electrons</td><td><b>${n}</b></td></tr><tr><td>The pairs spread out as</td><td><b>${M.ARRANGEMENT[n]}</b></td></tr>
        <tr><td>Shape (atoms only)</td><td><b>${s.name}</b></td></tr><tr><td>Bond angle</td><td><b>${s.say}</b></td></tr></table>
        ${K.lone ? fb('info', 'A lone pair is held by only one nucleus, so it spreads out wider and pushes the bonds closer together.') : ''}
        ${row(btn('data-squash="1"', 'Squash it flat again', true), btn('data-spin="1"', view.spin ? 'Stop rocking' : 'Rock it', true))}
        ${kGoals.html('you have built every shape', 'Count the regions, then name the shape from the atoms.')}${k === 'bent1' || k === 'bent2' ? '<p class="small muted">Two different arrangements are both called “bent”. Their angles differ.</p>' : ''}`;
    },
    click(d) {
      if (d.bonds) { K.bonds = +d.bonds; K.lone = Math.min(K.lone, 4 - K.bonds); }
      if (d.lone !== undefined && K.bonds + +d.lone <= 4) K.lone = +d.lone;
      if (d.bonds || d.lone !== undefined) { settle(); K.seen[kKey()] = true; }
      if (d.squash) { settle(); K.seen[kKey()] = true; }
      if (d.spin) view.spin = !view.spin;
      if (d.again) { kGoals.reset(); K.seen = {}; }
      kGoals.check();
    },
  };

  // ---- 2. why that shape? -------------------------------------------------------------------------
  const tet = M.directions(4, 0).bonds;
  const wob = pts => pts.map((p, i) => [p[0], p[1], p[2] + 0.015 * (i % 2 ? 1 : -1) * (i + 1)]);
  const after = (id, startPts) => { const m = M.byId(id); return M.relax(startPts, M.weightsFor(m.outer.length, m.lone), 140); };
  function round(o) {
    const m = M.byId(o.id), frames = after(o.id, o.from), n = m.outer.length;
    return Object.assign(o, {
      secs: 5,
      draw(g, st) {
        rock();
        const pts = frames[Math.min(frames.length - 1, Math.floor(st.p * frames.length))];
        show3d(m, { s: 118, dirs: { bonds: pts.slice(0, n), lone: pts.slice(n) }, angles: true, angleText: st.over ? o.final : undefined, lone: true });
        text(st.p ? (st.over ? 'settled' : 'pushing apart…') : o.begin, 500, 590, 17, DIM);
      },
    });
  }
  // four starting places, with the lone pairs (if any) listed last
  const fourFrom = [tet[1], tet[2], tet[3], tet[0]];
  const why = P.predict({
    title: 'Why molecules have their shapes', done: ['you can explain a shape', 'Electron pairs repel until they are as far apart as they can get. Lone pairs push a bit harder.'], next: ['Predict some shapes', 'predict'],
    rounds: [
      round({ title: 'Off the page', id: 'CH4', from: wob([[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]]), final: '109.5°', begin: 'methane, drawn flat as on paper: 90° apart', intro: 'On paper, methane looks like a + sign. Real pairs are free to move in any direction.',
        ask: 'the angle between the bonds will…', options: [['same', 'stay at 90°'], ['bigger', 'get bigger'], ['smaller', 'get smaller']], right: 'bigger', saw: 'The bonds left the page and settled at 109.5°: a tetrahedron.',
        why: [['far', 'In 3D the pairs can get further apart than 90°'], ['heavy', 'The hydrogen atoms are heavy, so they sag', 'Gravity is far too weak to matter here.'], ['long', 'The bonds stretched', 'The bond lengths stayed the same. Only the directions changed.']], whyRight: 'far', because: 'Repulsion pushes the pairs as far apart as possible, and that needs all three dimensions.' }),
      round({ title: 'Three pairs', id: 'BF3', from: [[1, 0, 0], [0.766, 0.643, 0], [-0.94, -0.342, 0.01]], final: '120°', begin: 'boron trifluoride, pairs bunched up', intro: 'Boron has only three pairs around it. They start bunched up.',
        ask: 'the angle between neighbouring bonds will settle at…', options: [['90', '90°'], ['120', '120°'], ['180', '180°']], right: '120', saw: 'Three pairs shared the circle evenly: 360° ÷ 3 = 120°, all flat.',
        why: [['even', 'Each pair is pushed equally by the other two, so they space evenly'], ['fl', 'Boron likes to be flat', 'Atoms do not choose. Think about what each pair does to the others.'], ['f', 'Fluorine atoms attract each other', 'They do not attract here. The bonding pairs repel.']], whyRight: 'even', because: 'Even spacing keeps every pair as far as it can from both neighbours.' }),
      round({ title: 'A lone pair joins in', id: 'NH3', from: fourFrom, final: '107°', begin: 'start: a perfect tetrahedron, 109.5°', intro: 'Ammonia has four pairs, but one is a <b>lone pair</b>.',
        ask: 'compared with 109.5°, the H–N–H angle will be…', options: [['bigger', 'bigger'], ['same', 'the same'], ['smaller', 'smaller']], right: 'smaller', saw: 'The lone pair shoved the three bonds closer together, to 107°.',
        why: [['fat', 'A lone pair is held by one nucleus, so it spreads wider and pushes harder'], ['gone', 'A lone pair does not repel', 'If it did not repel, the bonds would spread out flat.'], ['h', 'Hydrogen atoms attract each other', 'They do not. Look at which region is different.']], whyRight: 'fat', because: 'Lone pair repulsion is stronger than bonding pair repulsion.' }),
      round({ title: 'Two lone pairs', id: 'H2O', from: fourFrom, final: '104.5°', begin: 'start: a perfect tetrahedron, 109.5°', intro: 'Water has four pairs, and two of them are lone pairs. Ammonia’s angle was 107°.',
        ask: 'water’s H–O–H angle, compared with 107°, will be…', options: [['bigger', 'bigger'], ['same', 'the same'], ['smaller', 'smaller']], right: 'smaller', saw: 'Two lone pairs squeeze harder than one: 104.5°.',
        why: [['two', 'Two lone pairs push the bonds together more than one does'], ['o', 'Oxygen is smaller than nitrogen, and that is the whole reason', 'Count the lone pairs in each.'], ['less', 'Water has fewer pairs around the centre', 'Count again: water and ammonia both have four.']], whyRight: 'two', because: 'Same four regions, one more lone pair, a slightly smaller angle.' }),
      round({ title: 'Double bonds', id: 'CO2', from: [[1, 0, 0], [0, 1, 0.02]], final: '180°', begin: 'start: bent at 90°', intro: 'Carbon dioxide has <b>four pairs</b> around carbon, in <b>two double bonds</b>.',
        ask: 'its shape will be…', options: [['bent', 'bent'], ['linear', 'a straight line'], ['tet', 'tetrahedral']], right: 'linear', saw: 'The two double bonds went to opposite sides: linear, 180°.',
        why: [['region', 'Both pairs in a double bond point the same way, so it counts as one region'], ['four', 'Four pairs always make a tetrahedron', 'That would mean splitting the double bonds apart.'], ['oo', 'The oxygen atoms are joined to each other', 'They are not. Look at the diagram: both join to carbon.']], whyRight: 'region', because: 'Count regions, not pairs: a single, double or triple bond is one region each.' }),
    ],
  });

  // ---- 3. predict shape and polarity --------------------------------------------------------------
  const TIERS = [['CH4', 'CF4'], ['NF3', 'PCl3'], ['H2S', 'OF2'], ['CO2', 'HCN'], ['BF3', 'CH2O'], ['SO2'], ['CH3Cl', 'CCl4'], ['H3O', 'NH4']];
  const S = {};
  function newMolecule(i) { Object.assign(S, { i, step: 0, pick: [null, null, null, null], msg: '', clean: true }); }
  function newSet() { S.list = TIERS.map(t => t[Math.floor(Math.random() * t.length)]); S.score = 0; S.done = false; newMolecule(0); }
  newSet();
  const sm = () => M.byId(S.list[S.i]);
  const answers = m => [m.outer.length, m.lone, M.SHAPES[M.shapeOf(m)].name, M.dipole(m).polar ? 'yes' : 'no'];
  const NAMES = ['linear', 'trigonal planar', 'tetrahedral', 'trigonal pyramidal', 'bent'];
  const polarReason = m => (!M.dipole(m).polar ? 'The pulls are identical and evenly spread, so they cancel: non-polar.'
    : m.lone ? 'The lone pair side has no bond to balance the others, so the pulls don’t cancel: polar.' : 'The outer atoms are not all the same, so the pulls don’t balance: polar.');
  const hints = (m, k) => [
    `Count the atoms joined to ${m.centre}. A double or triple bond is still one region.`,
    `Look only at the central ${m.centre}. Its lone pairs are the purple pairs.`,
    `${m.outer.length} bonding and ${m.lone} lone make ${M.regions(m)} regions, spread out as ${M.ARRANGEMENT[M.regions(m)]}. Now name the shape from the atoms only.`,
    'Look at the shape. Do the pulls of the bonds cancel each other out?',
  ][k];
  const quiz = {
    draw() {
      const m = sm(), shaped = S.step > 2, asked = S.step > 3;
      head(`${m.name}, ${pretty(m.f)}`);
      dots({ x: 250, y: 320, s: 0.95, m }); text('dot diagram (flat)', 250, 570, 16, DIM);
      line([[500, 90], [500, 560]], '#2b4158', 2);
      if (shaped) {
        rock(); const d = M.dipole(m);
        const off = Math.abs(m.angle - M.SHAPES[M.shapeOf(m)].angle) > 4;
        show3d(m, { x: 750, y: 320, s: 76, angleText: off ? `${m.angle}° measured` : SHORT[M.shapeOf(m)], pulls: asked && !m.charge ? d.pulls : null, net: asked && !m.charge ? d.net : null });
        text('real shape (3D)', 750, 570, 16, DIM);
      } else { text('?', 750, 310, 90, '#3d566f', 'center', 800); text('the 3D shape appears when you have named it', 750, 390, 15, DIM); }
    },
    side() {
      if (S.done) return `<h2>Shapes and polarity</h2>${G.finished('you can predict shapes', `You got ${S.score} of ${S.list.length} molecules with no wrong picks.`)}${row(btn('data-mode="forces"', 'On to the forces'))}`;
      const m = sm(), right = answers(m), last = m.charge ? 3 : 4;
      const Q = [
        ['How many bonded atoms (bonding regions)?', [1, 2, 3, 4].map(v => [v, v])],
        [`How many lone pairs on the central ${m.centre}?`, [0, 1, 2, 3].map(v => [v, v])],
        ['What shape is it?', NAMES.map(v => [v, v])],
        ['Is the molecule polar?', [['yes', 'Yes, polar'], ['no', 'No, non-polar']]],
      ];
      let h = `<p class="small muted">Molecule ${S.i + 1} of ${S.list.length}</p><h2>${pretty(m.f)}: ${m.name}</h2>`;
      for (let k = 0; k <= Math.min(S.step, last - 1); k++) {
        h += `<h3>${k + 1}. ${Q[k][0]}</h3><div class="chips">${Q[k][1].map(([v, t]) => `<button type="button" class="chip" data-ans="${v}" data-k="${k}" aria-pressed="${String(S.pick[k]) === String(v)}" ${k < S.step ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
      }
      if (S.step < last) return h + (S.msg ? fb('bad', S.msg) : '');
      h += fb('good', `${m.outer.length} bonding and ${m.lone} lone: <b>${right[2]}</b>. ${m.charge ? 'It is an ion, so it has a charge overall.' : polarReason(m)}${m.note ? ' ' + m.note : ''}`);
      if (Math.abs(m.angle - M.SHAPES[M.shapeOf(m)].angle) > 4) h += `<p class="small muted">VSEPR would suggest ${M.SHAPES[M.shapeOf(m)].say}; the measured angle is ${m.angle}°. VSEPR gets the shape right, but not every exact angle.</p>`;
      return h + row(btn('data-nextm="1"', S.i < S.list.length - 1 ? 'Next molecule' : 'Finish'));
    },
    click(d) {
      if (d.ans !== undefined && +d.k === S.step) {
        const m = sm(), k = S.step;
        S.pick[k] = d.ans;
        if (String(answers(m)[k]) === d.ans) { S.step++; S.msg = ''; if (S.step === (m.charge ? 3 : 4)) { if (S.clean) S.score++; } } else { S.msg = hints(m, k); S.clean = false; }
      }
      if (d.nextm) { if (S.i < S.list.length - 1) newMolecule(S.i + 1); else S.done = true; }
      if (d.again) newSet();
    },
  };
  const example = (step, extra) => () => {
    const m = M.byId('NH3'); head('worked example: ammonia, NH₃'); dots({ x: 250, y: 320, s: 0.95, m });
    if (step > 1) { rock(); show3d(m, Object.assign({ x: 750, y: 320, s: 76, angleText: '107°', lone: true, angles: true }, extra)); }
  };
  const worked = [
    { t: 'Draw the dots', p: '<p>Nitrogen has 5 outer electrons, each H has 1: 8 electrons, so <b>4 pairs</b>. Three pairs join N to the H atoms. The fourth sits on N.</p>', fig: example(1) },
    { t: 'Count around the centre', p: '<p><b>3 bonding</b> regions and <b>1 lone</b> pair: 4 regions.</p><p>Four regions spread out as a tetrahedral arrangement.</p>', fig: example(1) },
    { t: 'Name the shape', p: '<p>Look at the atoms only. One corner of the tetrahedron is a lone pair, so the atoms make a <b>trigonal pyramid</b>, about 107°.</p>', fig: example(2) },
    { t: 'Polar or not?', p: '<p>N pulls harder than H, so all three bonds are polar. All three pulls lean towards the lone pair side, so they <b>add up</b>: ammonia is polar.</p>', fig: () => { const m = M.byId('NH3'), d = M.dipole(m); example(2, { pulls: d.pulls, net: d.net, angles: false })(); } },
  ];

  // ---- 4. forces and temperature ------------------------------------------------------------------
  const PICK = ['Cl2', 'Br2', 'I2', 'CH4', 'pentane', 'neopentane', 'HCl', 'DME', 'H2S', 'HF', 'H2O', 'ethanol'];
  const uFor = id => Math.max(15, Math.min(36, 56 / D.radius(id)));
  const F = { id: 'H2O', T: 25, seen: {} };
  const fTank = () => tankFor('f-' + F.id, { id: F.id, x: 40, y: 70, w: 760, h: 540, u: uFor(F.id), n: 16 });
  const look = () => {
    const at = (lo, hi) => F.T > lo && F.T < hi;
    if (at(-7, 59) && ['Cl2', 'Br2', 'I2'].includes(F.id)) F.seen[F.id] = true;
    if (at(10, 36) && ['pentane', 'neopentane'].includes(F.id)) F.seen[F.id] = true;
    if (F.id === 'H2O' && F.T >= 100) F.seen.steam = true;
    if (F.id === 'H2O' && F.T < 0) F.seen.ice = true;
    return fGoals.check();
  };
  const fGoals = B.goals([
    ['ice', 'Turn water into <b>ice</b>.', () => F.seen.ice, 'Slowed down enough, the hydrogen bonds hold each molecule in place.'],
    ['steam', '<b>Boil</b> water.', () => F.seen.steam, 'The molecules separate. Each one is still H₂O.'],
    ['halogens', 'Look at <b>Cl₂, Br₂ and I₂ at room temperature</b> (25 °C).', () => F.seen.Cl2 && F.seen.Br2 && F.seen.I2, 'Gas, liquid, solid. More electrons, stronger dispersion forces.'],
    ['isomers', 'Find a temperature where <b>pentane</b> is a liquid but <b>2,2-dimethylpropane</b> is a gas. Look at both.', () => F.seen.pentane && F.seen.neopentane, 'Same atoms. The long chain touches its neighbours over more of its surface.'],
  ], {});
  const thermo = (s, T) => {
    const x = 930, top = 80, bot = 560, Y = v => bot - (v + 220) / 440 * (bot - top);
    box(x - 9, top, 18, bot - top, 9, '#1d3247'); box(x - 6, Y(T), 12, bot - Y(T), 6, '#ff7b6b'); dot(x, bot + 8, 16, '#ff7b6b');
    [[s.mp, 'melts', '#9fd0ff'], [s.bp, 'boils', GOLD]].forEach(([v, t, c], i) => {
      const y = Y(v), close = Math.abs(Y(s.mp) - Y(s.bp)) < 34;
      line([[x - 20, y], [x + 14, y]], c, 3);
      text(`${t} ${degrees(v)}`, x - 24, y + (close ? (i ? -9 : 9) : 0), 14, c, 'right', 800);
    });
    text(degrees(T), x, bot + 46, 20, WHITE, 'center', 800);
  };
  const STATE_NOTE = { solid: 'Held in place: the molecules can only shake.', liquid: 'Still touching, but sliding past each other.', gas: 'The forces can no longer hold them together.' };
  const forcesTab = {
    draw(dt) {
      const s = M.substance(F.id), k = fTank(), state = k.step(dt, F.T, s);
      head(`${s.name}: ${state} at ${degrees(F.T)}`);
      k.draw(F.T, s, { forces: G.on('forces'), charges: G.on('charges') });
      thermo(s, F.T);
      if (G.on('forces') && state !== 'gas') text(`dotted lines: ${s.hbond ? 'hydrogen bonds' : s.polar ? 'dipole–dipole (and dispersion) forces' : 'dispersion forces'}`, 440, 622, 16, s.hbond ? GOLD : s.polar ? PINK : PALE, 'center', 700);
    },
    side() {
      look();
      const s = M.substance(F.id), f = M.forces(s);
      const has = (on, name, why) => `<tr><td>${on ? '✓' : '✗'}</td><td><b>${name}</b><br><span class="small muted">${why}</span></td></tr>`;
      return `<h2>Forces and temperature</h2><div class="chips">${PICK.map(id => { const x = M.substance(id); return `<button type="button" class="chip" data-sub="${id}" aria-pressed="${F.id === id}">${x.name.startsWith('2,2') ? x.name : pretty(x.f) + (id === 'pentane' ? ' pentane' : '')}</button>`; }).join('')}</div>
        ${B.slide('fT', 'Temperature', F.T, -220, 220, 1, '', degrees(F.T))}
        <p id="fState" class="small">${STATE_NOTE[M.phase(s, F.T)]}</p>
        <table class="t">${has(true, 'Dispersion', `${M.electronCount(s)} electrons per molecule`)}${has(f.dipole, 'Dipole–dipole', f.dipole ? 'the molecule is polar' : 'the molecule is non-polar')}${has(f.hbond, 'Hydrogen bonding', f.hbond ? 'H is joined to N, O or F' : 'no H joined to N, O or F')}</table>
        <div id="fGoals">${fGoals.html('you can link forces to state', 'Stronger forces between molecules mean higher melting and boiling points.')}</div>`;
    },
    click(d) {
      if (d.sub) F.id = d.sub;
      if (d.again) { fGoals.reset(); F.seen = {}; F.T = 25; F.id = 'H2O'; }
      look();
    },
    input(el) {
      if (el.id !== 'fT') return;
      F.T = +el.value; B.label('fT', degrees(F.T)); B.say('fState', STATE_NOTE[M.phase(M.substance(F.id), F.T)]);
      if (look()) B.say('fGoals', fGoals.html('you can link forces to state', 'Stronger forces between molecules mean higher melting and boiling points.'));
    },
  };

  // ---- 5. boiling point predictor -----------------------------------------------------------------
  const R = {};
  const FORCE = [['dispersion', 'Dispersion'], ['dipole', 'Dipole–dipole'], ['hbond', 'Hydrogen bonding']];
  function newPair(i) {
    const p = M.PAIRS[i], ids = Math.random() < 0.5 ? [p.a, p.b] : [p.b, p.a], subs = ids.map(M.substance);
    const u = Math.min(uFor(ids[0]), uFor(ids[1]));
    const lo = Math.max(-200, Math.min(subs[0].bp, subs[1].bp) - 18), hi = Math.max(subs[0].bp, subs[1].bp) + 25;
    Object.assign(R, { i, p, ids, subs, ticks: [{}, {}], guess: null, stage: 'choose', T: lo, lo, hi, why: null, reasons: shuffle(p.why.map((t, k) => [k, t])),
      tanks: ids.map((id, k) => tank({ id, x: 30 + k * 480, y: 110, w: 460, h: 390, u, n: 9 })) });
  }
  function newRun() { R.score = 0; R.forceScore = 0; R.done = false; newPair(0); }
  newRun();
  const firstIndex = () => (R.subs[0].bp < R.subs[1].bp ? 0 : 1);
  const forceRight = k => FORCE.every(([key]) => !!R.ticks[k][key] === !!M.forces(R.subs[k])[key]);
  const boil = {
    draw(dt) {
      if (R.stage === 'heat') { R.T = Math.min(R.hi, R.T + (R.hi - R.lo) * dt / 9); if (R.T >= R.hi) { R.stage = 'explain'; G.render(); } }
      head(R.p.title);
      R.subs.forEach((s, k) => {
        const x = 30 + k * 480, state = R.tanks[k].step(dt, R.T, s), boiled = R.stage !== 'choose' && R.T >= s.bp;
        box(x, 105, 460, 400, 14, '#12243680');
        text(`${k ? 'B' : 'A'}: ${s.name}, ${pretty(s.f)}`, x + 230, 78, 20, WHITE, 'center', 800);
        R.tanks[k].draw(R.T, s, { forces: G.on('forces'), charges: G.on('charges') });
        text(R.stage === 'choose' ? `${state} at ${degrees(R.lo)}` : boiled ? `boiled at ${degrees(s.bp)}` : state, x + 230, 530, 19, boiled ? GOLD : DIM, 'center', 800);
      });
      // the temperature bar
      const X = v => 80 + (v - R.lo) / (R.hi - R.lo) * 840;
      box(80, 576, 840, 14, 7, '#1d3247'); box(80, 576, Math.max(8, X(R.T) - 80), 14, 7, '#ff7b6b');
      if (R.stage !== 'choose') R.subs.forEach((s, k) => { if (R.T >= s.bp) { line([[X(s.bp), 566], [X(s.bp), 598]], GOLD, 3); text(k ? 'B' : 'A', X(s.bp), 556, 15, GOLD, 'center', 800); } });
      text(R.stage === 'choose' ? 'press “Heat them” to turn up the temperature' : degrees(R.T), 500, 620, 18, WHITE, 'center', 800);
    },
    side() {
      if (R.done) return `<h2>Boiling point predictor</h2>${G.finished('you can compare boiling points', `You picked the first to boil in ${R.score} of ${M.PAIRS.length} pairs, and got both sets of forces in ${R.forceScore}.`)}
        <p>To explain a boiling point, say: <b>which forces</b>, <b>which are stronger and why</b>, so <b>more energy</b> is needed to separate the molecules.</p>${row(btn('data-mode="forces"', 'Back to the forces', true))}`;
      let h = `<p class="small muted">Pair ${R.i + 1} of ${M.PAIRS.length}</p><h2>${R.p.title}</h2>`;
      const locked = R.stage !== 'choose';
      h += '<h3>1. Which forces act between the molecules? Choose all that apply.</h3>';
      R.subs.forEach((s, k) => {
        h += `<p class="small"><b>${k ? 'B' : 'A'}: ${s.name}</b> (${pretty(s.f)}, ${M.electronCount(s)} electrons)</p><div class="chips">${FORCE.map(([key, t]) => `<button type="button" class="chip" data-force="${key}" data-k="${k}" aria-pressed="${!!R.ticks[k][key]}" ${locked ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
      });
      h += `<h3>2. Which will boil first (at the lower temperature)?</h3>${chips('first', R.guess, [[0, 'A: ' + R.subs[0].name], [1, 'B: ' + R.subs[1].name]], { stack: true, off: locked })}`;
      if (R.stage === 'choose') {
        const ready = R.guess !== null && R.ticks.every(t => Object.values(t).some(Boolean));
        return h + row(btn('data-heat="1"', 'Heat them', false, !ready)) + (ready ? '' : '<p class="small muted">Tick the forces for both, then choose.</p>');
      }
      if (R.stage === 'heat') return h + fb('info', 'Watch which one escapes first…');
      const first = firstIndex(), high = R.subs[1 - first];
      h += fb(R.guess === first ? 'good' : 'info', `${R.guess === first ? 'You predicted it.' : 'Not what you predicted.'} <b>${R.subs[first].name}</b> boiled first, at ${degrees(R.subs[first].bp)}. ${high.name[0].toUpperCase() + high.name.slice(1)} waited until ${degrees(high.bp)}.`);
      R.subs.forEach((s, k) => {
        if (forceRight(k)) return;
        const f = M.forces(s), names = FORCE.filter(([key]) => f[key]).map(([, t]) => t.toLowerCase());
        h += fb('bad', `Forces in ${s.name}: <b>${names.join(', ')}</b>. ${f.hbond ? 'It has H joined to N, O or F.' : f.dipole ? 'It is polar, with no H joined to N, O or F.' : 'It is non-polar, so only dispersion.'}`);
      });
      h += `<h3>3. Why does ${high.name} boil higher?</h3><div class="chips stack">${R.reasons.map(([k, t]) => `<button type="button" class="chip" data-reason="${k}" aria-pressed="${R.why === k}">${t}</button>`).join('')}</div>`;
      if (R.why !== null && R.why !== 0) h += fb('bad', 'That doesn’t explain it. Look again at the forces and the number of electrons.');
      if (R.why === 0) h += fb('good', R.p.explain) + row(btn('data-nextp="1"', R.i < M.PAIRS.length - 1 ? 'Next pair' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.force && R.stage === 'choose') R.ticks[+d.k][d.force] = !R.ticks[+d.k][d.force];
      if (d.first !== undefined && R.stage === 'choose') R.guess = +d.first;
      if (d.heat && R.stage === 'choose') { R.stage = 'heat'; if (R.guess === firstIndex()) R.score++; if (forceRight(0) && forceRight(1)) R.forceScore++; }
      if (d.reason !== undefined) R.why = +d.reason;
      if (d.nextp) { if (R.i < M.PAIRS.length - 1) newPair(R.i + 1); else R.done = true; }
      if (d.again) newRun();
    },
  };

  // drag to turn the 3D molecules
  const cv = document.getElementById('stage');
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (['start', 'build', 'why', 'predict'].includes(G.mode) && G.started) { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    view.spin = false; view.yaw += dx * 0.01; view.pitch = Math.max(-1.4, Math.min(1.4, view.pitch + dy * 0.01)); drag = [e.clientX, e.clientY];
  });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = null; }));

  // each tab starts with the molecules rocking and the view level again
  document.querySelectorAll('nav.tabs button').forEach(b => b.addEventListener('click', () => { view.spin = true; view.pitch = 0.28; }));
  G.start({ modes: { start, build, why, predict: Les.withHelp(quiz, worked), forces: forcesTab, boil } });
})();
