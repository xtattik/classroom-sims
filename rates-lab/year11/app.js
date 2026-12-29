// Collision Theory Lab: the page.
(function () {
  'use strict';
  const M = window.CollisionModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot, shuffle } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff';
  const head = (t, x) => text(t, x || 500, 30, 22, GOLD, 'center', 800);
  const pct = v => `${v < 0.095 ? (100 * v).toFixed(1) : Math.round(100 * v)}%`;

  // ---- the energy curve -----------------------------------------------------------------------------
  const X0 = 90, X1 = 960, EMAX = 8;
  const ex = e => X0 + (X1 - X0) * e / EMAX;
  // o: { temp, amount, ea, base (y of the axis), top (tallest y), label, ghost }
  function curve(o) {
    const c = G.ctx, base = o.base || 560, top = o.top || 90, ymax = 1.1, hy = v => base - (base - top) * Math.min(v, ymax) / ymax;
    const pts = (temp, amount, from) => { const a = []; for (let e = from || 0; e <= EMAX + 1e-9; e += 0.04) a.push([ex(e), hy(M.height(e, temp, amount))]); return a; };
    // shaded: particles with at least the activation energy
    const shade = pts(o.temp, o.amount, o.ea);
    c.beginPath(); c.moveTo(ex(o.ea), base); shade.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(X1, base); c.closePath(); c.fillStyle = 'rgba(255,209,102,.55)'; c.fill();
    line([[X0, top - 20], [X0, base], [X1 + 10, base]], DIM, 3);
    text('kinetic energy →', (X0 + X1) / 2, base + 30, 18, DIM, 'center', 700);
    c.save(); c.translate(40, (base + top) / 2); c.rotate(-Math.PI / 2); text('number of particles with that energy', 0, 0, 18, DIM, 'center', 700); c.restore();
    if (o.ghost && G.on('ghost')) line(pts(20, 1), 'rgba(200,220,240,.55)', 3, [8, 6]);
    line(pts(o.temp, o.amount), BLUE, 5);
    if (o.ghost && G.on('ghost') && o.ea !== M.EA.none) { line([[ex(M.EA.none), base], [ex(M.EA.none), top + 40]], 'rgba(255,143,122,.45)', 3, [8, 6]); }
    line([[ex(o.ea), base], [ex(o.ea), top + 40]], BAD, 4);
    text('activation energy, Eₐ', ex(o.ea) + 8, top + 30, 18, BAD, 'left', 800);
    if (G.on('share') && o.label !== false) {
      box(640, top + 70, 320, 84, 12, '#16283a');
      text('share with at least Eₐ', 800, top + 94, 17, DIM, 'center', 700);
      text(pct(M.share(o.temp, o.ea)), 800, top + 130, 34, GOLD, 'center', 800);
    }
  }

  // ---- two molecules and an energy hill --------------------------------------------------------------
  function atom(x, y, r, colour, label) { dot(x, y, r, colour); text(label, x, y + 1, r * 0.9, '#10202c', 'center', 800); }
  // p: 0 to 1 through the collision. result: react, slow, wrong, both. turn: the angle of A–B (0 = B faces C, π = A faces C).
  const facing = end => (end === 'B' ? 0 : Math.PI);
  function collision(p, energy, end, result, y, turn) {
    const speed = energy / 5, hit = 0.45, done = result === 'react';
    const approach = Math.min(1, p / hit), after = Math.max(0, p - hit) / (1 - hit);
    // the AB molecule sits in the middle, and C comes in from the left
    const abx = 440, gap = 76, a = turn === undefined ? facing(end) : turn;
    const near = abx - gap / 2, meet = near - 84, start = 160;
    let cx = start + (meet - start) * approach, shiftB = 0, shiftA = 0, joined = true;
    if (after > 0) {
      if (done) { joined = false; shiftB = -(near - (cx + 68)) * Math.min(1, after * 4) - 190 * Math.max(0, after - 0.25) * speed; cx = meet - 190 * Math.max(0, after - 0.25) * speed; shiftA = 160 * after; }
      else { cx = meet - (meet - start) * after * speed; shiftA = shiftB = 34 * after * speed; }
    }
    const bx = abx - (gap / 2) * Math.cos(a) + shiftB, by = y - (gap / 2) * Math.sin(a), ax = abx + (gap / 2) * Math.cos(a) + shiftA, ay = y + (gap / 2) * Math.sin(a);
    if (joined) line([[bx, by], [ax, ay]], '#cfe3f3', 12);
    else line([[cx, y], [bx, by]], '#cfe3f3', 12);
    atom(ax, ay, 42, '#8fd0ff', 'A'); atom(bx, by, 42, '#ff9f6f', 'B'); atom(cx, y, 42, '#b9f27c', 'C');
    if (after > 0 && (result === 'wrong' || result === 'both')) text('C hit the A end, so no new bond', abx + 30, y + 74, 20, BAD, 'center', 800);
    if (approach < 1) { const len = 30 + 60 * speed; line([[cx - 30 - len, y - 66], [cx - 30 + len * 0.3, y - 66]], GOLD, 5); const tip = cx - 30 + len * 0.3; line([[tip - 14, y - 76], [tip, y - 66], [tip - 14, y - 56]], GOLD, 5); }
  }
  function hill(p, energy, ea, result) {
    const base = 560, scale = 46, x0 = 560, x1 = 960, top = base - ea * scale;
    const h = x => { const u = (x - x0) / (x1 - x0), bump = ea * Math.exp(-Math.pow((u - 0.5) / 0.17, 2)); return base - scale * (bump - (u > 0.5 ? 0.9 * (u - 0.5) * 2 : 0)); };
    const pts = []; for (let x = x0; x <= x1; x += 4) pts.push([x, h(x)]);
    line(pts, DIM, 4);
    line([[x0, top], [x1, top]], BAD, 2, [8, 6]); text('Eₐ', x1 - 8, top - 16, 20, BAD, 'right', 800);
    line([[x0, base - energy * scale], [x0 + 90, base - energy * scale]], GOLD, 4); text('energy of this hit', x0, base - energy * scale - 16, 16, GOLD, 'left', 800);
    text('energy hill', (x0 + x1) / 2, base + 46, 17, DIM, 'center', 700);
    // the ball climbs as high as its energy allows
    const t = Math.max(0, (p - 0.35) / 0.65), over = energy >= ea && result === 'react';
    let u;
    if (over) u = t * 0.92;
    else { const reach = energy >= ea ? 0.42 : 0.5 - 0.17 * Math.sqrt(Math.max(0, Math.log(ea / Math.max(0.05, energy)))); u = Math.max(0.03, reach) * Math.sin(Math.PI * Math.min(1, t)); }
    const x = x0 + 14 + u * (x1 - x0 - 14); dot(x, h(x) - 14, 14, GOLD);
  }

  // ---- 0. walkthrough ---------------------------------------------------------------------------------
  const wDemo = (end, energy, title) => (g, t) => { head(title); const p = (t % 4) / 3.2, result = M.collide(energy, M.EA.none, end); collision(Math.min(1, p), energy, end, result, 190); hill(Math.min(1, p), energy, M.EA.none, result); };
  const intro = [
    { t: 'First, collide', p: '<p>Particles can only react if they <b>bump into each other</b>. But billions of collisions every second do nothing at all.</p>', fig: wDemo('B', 1.5, 'a gentle bump: they bounce off'),
      ask: ['Does every collision cause a reaction?', ['yes', 'no', 'only in liquids'], 1, 'Most particles just bounce apart.'] },
    { t: 'Enough energy', p: '<p>To break old bonds the hit needs at least the <b>activation energy, Eₐ</b>. Think of rolling a ball over a hill: too slow and it rolls back.</p>', fig: wDemo('B', 4.5, 'a hard hit, the right way round'),
      ask: ['Activation energy is…', ['the energy given out', 'the minimum energy needed for a collision to work', 'the temperature of the flask'], 1, 'Less than that and the particles bounce.'] },
    { t: 'The right way round', p: '<p>The right parts must touch: the <b>orientation</b>. Here C can only take atom B, so it has to hit the B end.</p><p>Like a key: force is no use if it is in backwards.</p>', fig: wDemo('A', 4.5, 'plenty of energy, wrong end'),
      ask: ['A very fast C hits the A end. What happens?', ['it reacts', 'it bounces off'], 1, 'Energy and orientation are both needed.'] },
    { t: 'Not all particles are equal', p: '<p>At one temperature some particles are slow, most are middling and a few are very fast. The graph of this is the <b>Maxwell-Boltzmann distribution</b>.</p><p>Like the running speeds at a school athletics carnival.</p>', fig: () => { head('how the energy is shared out'); curve({ temp: 20, amount: 1, ea: M.EA.none, label: false }); },
      ask: ['Where are the most particles?', ['with zero energy', 'around the peak', 'far out to the right'], 1, 'The height shows how many have that energy.'] },
    { t: 'The shaded part', p: '<p>Only particles to the <b>right of Eₐ</b> can react. The <b>area</b> under the curve is the number of particles, so the shaded area is the number with enough energy.</p>', fig: () => { head('shaded: enough energy to react'); curve({ temp: 20, amount: 1, ea: M.EA.none }); },
      ask: ['The whole area under the curve stands for…', ['all the particles', 'the particles that react', 'the temperature'], 0, 'So heating can’t change the total area.'] },
    { t: 'Rate', p: '<p><b>Rate depends on successful collisions per second.</b></p><p>Two ways to get more: collide <b>more often</b>, or have a <b>bigger share</b> of collisions succeed.</p>', fig: () => { head('the one idea to keep'); Les.Fig.flow(G, ['collisions|per second', '× share with|enough energy', '× share the|right way round', '= rate'], undefined, 270); },
      ask: ['Which raises the share with enough energy?', ['grinding a solid', 'more concentration', 'heating'], 2, 'So does a catalyst, by lowering Eₐ.'] },
  ];
  const start = Les.tab(intro, ['Make them react', 'data-mode="collide"']);

  // ---- 1. make them react -----------------------------------------------------------------------------
  const C = { energy: 2, end: 'A', turn: Math.PI, p: 0, run: false, result: '', got: {} };
  const SAY = { slow: 'Right way round, but not enough energy. They bounce.', wrong: 'Enough energy, but C hit the wrong end. They bounce.', both: 'Too gentle and the wrong end. They bounce.', react: 'Success: enough energy and the right way round. A new molecule, BC, forms.' };
  const cGoals = B.goals([
    ['slow', 'Make a collision that fails because it is <b>too gentle</b> (but the right way round).', () => C.got.slow, 'The ball rolled back down the hill.'],
    ['wrong', 'Make a collision that fails because of its <b>orientation</b> (with plenty of energy).', () => C.got.wrong, 'Energy alone is not enough.'],
    ['react', 'Make a <b>successful</b> collision.', () => C.got.react, 'Both conditions met: over the hill to the products.'],
  ], {});
  const collideMode = {
    draw(dt) {
      // turn the molecule in view until the chosen end faces C
      const want = facing(C.end); C.turn = Math.abs(want - C.turn) < 0.02 ? want : C.turn + Math.sign(want - C.turn) * Math.min(Math.abs(want - C.turn), dt * 5);
      if (C.run) { C.p = Math.min(1, C.p + dt / 3); if (C.p >= 1) { C.run = false; C.result = M.collide(C.energy, M.EA.none, C.end); C.got[C.result] = true; cGoals.check(); G.render(); } }
      head('A–B  +  C  →  A  +  B–C');
      collision(C.p, C.energy, C.end, M.collide(C.energy, M.EA.none, C.end), 190, C.p ? undefined : C.turn);
      hill(C.p, C.energy, M.EA.none, M.collide(C.energy, M.EA.none, C.end));
    },
    side() {
      let h = `<h2>Make them react</h2>${B.slide('en', 'How hard C is moving (energy of the hit)', C.energy, 0.5, 5.5, 0.1, '', C.energy >= M.EA.none ? 'fast' : C.energy > 1.8 ? 'medium' : 'slow')}
        <h3>Which end of the molecule faces C?</h3>${chips('end', C.end, [['A', 'the A end'], ['B', 'the B end']])}
        ${row(btn('data-fire="1"', C.run ? 'Watch…' : 'Fire', false, C.run))}`;
      if (C.result) h += fb(C.result === 'react' ? 'good' : 'info', SAY[C.result]);
      h += cGoals.html('you know what a successful collision needs', 'They must collide, with at least the activation energy, the right way round.');
      if (C.got.slow && C.got.wrong && C.got.react) h += row(btn('data-mode="curve"', 'How many have enough energy?'));
      return h;
    },
    input(el) { if (el.id === 'en') { C.energy = +el.value; B.label('en', C.energy >= M.EA.none ? 'fast' : C.energy > 1.8 ? 'medium' : 'slow'); C.p = 0; C.run = false; C.result = ''; } },
    click(d) {
      if (d.end) { C.end = d.end; C.p = 0; C.run = false; C.result = ''; }
      if (d.fire && !C.run) Object.assign(C, { p: 0, run: true, result: '', turn: facing(C.end) });
      if (d.again) { C.got = {}; C.result = ''; C.p = 0; cGoals.reset(); }
    },
  };

  // ---- 2. shape the curve -------------------------------------------------------------------------------
  const K = { temp: 20, cat: false, dbl: false, shown: { temp: 20, amount: 1, ea: M.EA.none }, q: {} };
  const ea = () => (K.cat ? M.EA.catalyst : M.EA.none);
  const ease = (a, b, dt) => (Math.abs(a - b) < 0.02 ? b : a + (b - a) * Math.min(1, dt * 5));
  const QUESTIONS = [
    ['peak', 'Heat it. What happens to the peak?', [['up', 'higher, to the left'], ['down', 'lower, to the right'], ['same', 'it does not move']], 'down', 'The particles spread over a wider range of energies, so the peak drops and moves right. The area stays the same.'],
    ['cat', 'Add the catalyst. What changes?', [['curve', 'the curve shifts right'], ['line', 'the Eₐ line moves left'], ['both', 'both']], 'line', 'A catalyst offers a path with a lower activation energy. The particles’ energies don’t change.'],
    ['conc', 'Double the concentration. What happens to the share with enough energy?', [['same', 'stays the same'], ['dbl', 'doubles'], ['half', 'halves']], 'same', 'The curve is twice as tall, so twice as many particles have enough energy, but the share is the same. They also collide more often.'],
  ];
  const curveMode = {
    draw(dt) {
      const s = K.shown;
      s.temp = ease(s.temp, K.temp, dt); s.amount = ease(s.amount, K.dbl ? 2 : 1, dt); s.ea = ease(s.ea, ea(), dt);
      head(`${K.temp === 20 ? 'room temperature' : K.temp > 20 ? 'hotter' : 'colder'}${K.cat ? ', with catalyst' : ''}${K.dbl ? ', twice the particles' : ''}`);
      curve({ temp: s.temp, amount: s.amount, ea: s.ea, ghost: true });
    },
    side() {
      let h = `<h2>The energy curve</h2>${B.slide('tp', 'Temperature', K.temp, 0, 60, 5, ' °C')}
        <div class="chips"><button type="button" class="chip" data-cat="1" aria-pressed="${K.cat}">catalyst</button><button type="button" class="chip" data-dbl="1" aria-pressed="${K.dbl}">twice the concentration</button></div>
        <p class="small">Share with at least Eₐ: <b>${pct(M.share(K.temp, ea()))}</b>. Compared with the start, the number of particles with enough energy is <b>× ${(M.successes(K.temp, ea(), K.dbl ? 2 : 1) / M.successes(20, M.EA.none, 1)).toFixed(1)}</b>.</p>`;
      QUESTIONS.forEach(([k, q, opts, right, why]) => {
        h += `<h3>${q}</h3><div class="chips">${opts.map(([v, t]) => `<button type="button" class="chip" data-q="${k}:${v}" aria-pressed="${K.q[k] === v}">${t}</button>`).join('')}</div>`;
        if (K.q[k]) h += fb(K.q[k] === right ? 'good' : 'bad', K.q[k] === right ? why : 'Try it on the graph, then look again.');
      });
      if (QUESTIONS.every(x => K.q[x[0]] === x[3])) h += G.finished('you can read an energy distribution', 'Heat reshapes the curve. A catalyst moves the line. Concentration scales the whole curve.') + row(btn('data-mode="predict"', 'Test yourself'));
      return h;
    },
    input(el) { if (el.id === 'tp') { K.temp = +el.value; B.label('tp', `${K.temp} °C`); } },
    click(d) {
      if (d.cat) K.cat = !K.cat;
      if (d.dbl) K.dbl = !K.dbl;
      if (d.q) { const [k, v] = d.q.split(':'); K.q[k] = v; }
      if (d.again) Object.assign(K, { temp: 20, cat: false, dbl: false, q: {} });
    },
  };

  // ---- 3. predict ----------------------------------------------------------------------------------------
  const mix = (a, b, p) => a + (b - a) * p;
  const pdraw = (a, b) => (g, st) => curve({ temp: mix(a.temp, b.temp, st.p), amount: mix(a.amount, b.amount, st.p), ea: mix(a.ea, b.ea, st.p), ghost: true, base: 560, top: 100 });
  const AT = { temp: 20, amount: 1, ea: M.EA.none }, to = o => Object.assign({}, AT, o);
  const predict = P.predict({
    title: 'Predict the curve', done: ['you can predict what each factor does to the graph', 'Ask: does it change the energies, the number of particles, the line, or none of them?'], next: ['Explain it in words', 'explain'],
    rounds: [
      { title: 'Turn up the heat', secs: 3, intro: 'The mixture is warmed from 20 °C to 40 °C.', ask: 'what happens to the graph?', options: [['up', 'the whole curve moves straight up'], ['flat', 'the peak gets lower and moves right'], ['line', 'the Eₐ line moves left']], right: 'flat', saw: 'The curve flattened and stretched to the right, and much more of it is past Eₐ.', draw: pdraw(AT, to({ temp: 40 })),
        why: [['wide', 'More particles have high energies, and the total number is unchanged'], ['more', 'Heating adds particles', 'No particles were added, so the area is the same.'], ['ea', 'Heat lowers the activation energy', 'Eₐ is fixed for a reaction pathway. Only a catalyst gives a lower one.']], whyRight: 'wide', because: 'Same area, spread further right.' },
      { title: 'Add a catalyst', secs: 3, intro: 'A catalyst is added at 20 °C.', ask: 'what happens?', options: [['curve', 'the curve moves right'], ['line', 'the Eₐ line moves left'], ['both', 'both happen']], right: 'line', saw: 'Only the line moved, and a bigger share is now past it.', draw: pdraw(AT, to({ ea: M.EA.catalyst })),
        why: [['path', 'It provides another pathway that needs less energy'], ['push', 'It gives the particles more energy', 'Then the curve would move. It didn’t.'], ['used', 'It reacts and gets used up', 'A catalyst is still there at the end.']], whyRight: 'path', because: 'Same particles, lower hurdle.' },
      { title: 'More concentrated', secs: 3, intro: 'The concentration is doubled at the same temperature.', ask: 'what happens?', options: [['tall', 'the curve gets taller, same shape'], ['right', 'the curve moves right'], ['none', 'nothing']], right: 'tall', saw: 'The curve is twice as tall. The peak is at the same energy.', draw: pdraw(AT, to({ amount: 2 })),
        why: [['num', 'There are twice as many particles, with the same spread of energies'], ['fast', 'Crowded particles move faster', 'Speed depends on temperature.'], ['easy', 'Crowding lowers Eₐ', 'Eₐ does not depend on concentration.']], whyRight: 'num', because: 'More particles, so more collisions per second, and more of them successful.' },
      { title: 'Grind the solid', secs: 3, intro: 'A marble chip is ground to a powder and added to the same acid at the same temperature.', ask: 'what happens to this graph?', options: [['tall', 'the curve gets taller'], ['right', 'the curve moves right'], ['none', 'the graph does not change']], right: 'none', saw: 'The energy graph did not change at all.', draw: pdraw(AT, AT),
        why: [['surf', 'Grinding changes how often particles meet the solid, not their energies'], ['slow', 'Powder reacts at the same rate as a chip', 'Powder is much faster, but look at what the graph shows: energies only.'], ['ea', 'Powder has a higher Eₐ', 'It is the same reaction.']], whyRight: 'surf', because: 'Surface area raises the collision frequency. The energy distribution stays the same.' },
      { title: 'Into the fridge', secs: 3, intro: 'Milk goes into the fridge: from 20 °C down to 5 °C.', ask: 'what happens?', options: [['left', 'the peak gets taller and moves left'], ['line', 'the Eₐ line moves right'], ['short', 'the whole curve gets shorter']], right: 'left', saw: 'The curve bunched up at low energies. Very little is past Eₐ.', draw: pdraw(AT, to({ temp: 5 })),
        why: [['share', 'Fewer particles have enough energy, so the reactions that spoil food slow down'], ['stop', 'All reactions stop', 'Milk still goes off in the fridge, just more slowly.'], ['gone', 'Some particles disappear', 'The area under the curve is the same.']], whyRight: 'share', because: 'Cooling shrinks the share with at least Eₐ.' },
    ],
  });

  // ---- 4. explain it -------------------------------------------------------------------------------------
  const CHAIN = ['1. What it does to the particles', '2. What that does to collisions', '3. What that does to the rate'];
  const Q = [
    ['Heating the reactants', ['Particles move faster and more of them have at least Eₐ', 'They collide more often AND a bigger share of collisions succeed', 'More successful collisions per second, so a faster rate'], ['The activation energy goes down', 'The particles get bigger, so they are easier to hit', 'More product is made in the end']],
    ['Increasing the concentration', ['There are more particles in the same volume', 'They collide more often', 'More successful collisions per second, so a faster rate'], ['The particles move faster', 'A bigger share of the collisions have enough energy', 'The activation energy goes down, so a faster rate']],
    ['Grinding a solid to powder', ['More of the solid’s particles are exposed on the surface', 'Collisions with the other reactant happen more often', 'More successful collisions per second, so a faster rate'], ['The particles gain energy from being ground', 'Each collision is harder', 'More product is made in the end']],
    ['Adding a catalyst', ['It provides a pathway with a lower activation energy', 'A bigger share of collisions have at least Eₐ', 'More successful collisions per second, so a faster rate'], ['It gives the particles more energy', 'The particles collide much more often', 'It is used up to make more product']],
  ];
  const E = { i: 0, slot: 0, built: [], opts: null, msg: '', done: false, first: 0, slips: 0 };
  const options = () => E.opts || (E.opts = shuffle([Q[E.i][1][E.slot], Q[E.i][2][E.slot]]));
  const explain = {
    draw() {
      head(E.done ? 'four explanations built' : Q[E.i][0].toLowerCase());
      for (let k = 0; k < 3; k++) {
        const y = 100 + k * 160, got = E.built[k];
        box(90, y, 820, 120, 16, got ? '#1f5c46' : k === E.slot ? '#2f6f8f' : '#24384c');
        text(CHAIN[k].slice(3), 120, y + 32, 18, got ? GOOD : DIM, 'left', 800);
        text(got || '…', 500, y + 80, 22, WHITE, 'center', 700);
        if (k < 2) text('▼', 500, y + 140, 22, DIM);
      }
    },
    side() {
      if (E.done) return `<h2>Explain it</h2>${G.finished('you can explain the rate factors', `You picked every sentence first time for ${E.first} of ${Q.length}. Use this chain in an exam: what changed, particles, collisions, rate.`)}`;
      const full = E.built.length === 3;
      let h = `<p class="small muted">Factor ${E.i + 1} of ${Q.length}</p><h2>${Q[E.i][0]}</h2><p>Build the explanation one link at a time.</p>`;
      if (!full) h += `<h3>${CHAIN[E.slot]}</h3><div class="chips stack">${options().map((o, k) => `<button type="button" class="chip" data-say="${k}">${o}</button>`).join('')}</div>`;
      if (E.msg) h += fb('bad', E.msg);
      if (full) h += fb('good', `<b>${Q[E.i][0]}:</b> ${E.built.join('. ')}.`) + row(btn('data-nextf="1"', E.i < Q.length - 1 ? 'Next factor' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.say !== undefined && E.built.length < 3) {
        const picked = options()[+d.say];
        if (picked === Q[E.i][1][E.slot]) { E.built.push(picked); E.slot = Math.min(2, E.slot + 1); E.opts = null; E.msg = ''; }
        else { E.slips++; E.msg = E.slot === 0 ? 'Think about what this change really does to the particles: their energy, number, exposure or pathway.' : E.slot === 1 ? 'Does this change how OFTEN they collide, or what SHARE succeed?' : 'Changing the rate changes how fast, not how much.'; }
      }
      if (d.nextf) { if (!E.slips) E.first++; if (E.i < Q.length - 1) Object.assign(E, { i: E.i + 1, slot: 0, built: [], opts: null, msg: '', slips: 0 }); else E.done = true; }
      if (d.again) Object.assign(E, { i: 0, slot: 0, built: [], opts: null, msg: '', done: false, first: 0, slips: 0 });
    },
  };

  G.start({ modes: { start, collide: collideMode, curve: curveMode, predict, explain } });
})();
