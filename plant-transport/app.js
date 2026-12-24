// Plant Transport Lab. The page: walkthrough, follow the dye, build a tube, predict and test, what pulls the water, plant doctor.
(function () {
  'use strict';
  const M = window.PlantModel, D = window.PlantDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', { WATER, SUGAR } = D;
  const title = t => S.text(t, 24, 30, 24, GOLD, 'left', 800), lab = () => S.on('labels');
  const XY = '<b style="color:#2272a8">xylem</b>', PH = '<b style="color:#a85f0c">phloem</b>';

  // ---- Start here --------------------------------------------------------------------------------------------------------
  const SL = { x: 780, y: 330, r: 175 };
  const cutMark = () => { D.chip('cut across here', 400, 440, { to: [D.X0 + 12, 415] }); S.line([[D.X0 - 40, 415], [D.X0 + 40, 415]], '#fff', 3, [7, 6]); };
  const intro = [
    { t: 'Stuck in one spot', p: '<p>A plant can’t walk to the tap or the fridge. Its water is underground, and its food is made up in the leaves.</p><ul><li><b>Roots</b> have water, but they are in the dark, so they can’t make food.</li><li><b>Leaves</b> have light, so they can make food (sugar). But they need water, and they dry out easily.</li></ul>',
      fig: () => { D.begin(); D.plant({}); title('One plant, two problems'); D.chip('Leaves: plenty of light', 790, 200, { to: [440, 300], size: 20 }); D.chip('need water', 790, 240, { size: 20, col: '#1d5f8f' }); D.chip('Roots: plenty of water', 790, 520, { to: [420, 580], size: 20 }); D.chip('need sugar', 790, 560, { size: 20, col: '#8a5210' }); }, ask: ['Where does a plant make its sugar?', ['In the roots', 'In the leaves', 'It sucks sugar out of the soil'], 1, 'Leaves use sunlight to make sugar. This is photosynthesis.'] },
    { t: 'Two deliveries', p: '<p>So a plant has to move two things:</p><ul><li><b>water</b> from the roots to the leaves</li><li><b>sugar</b> from the leaves to every part that can’t make its own.</li></ul><p><b>Think of it like this:</b> your house has a pipe that brings water in, and a delivery driver who drops food off to whoever ordered it. They are two separate systems.</p>',
      fig: () => { D.begin(); D.plant({}); title('Two deliveries'); D.chip('water', 790, 260, { size: 22, col: '#1d5f8f' }); D.chip('sugar', 790, 380, { size: 22, col: '#8a5210' }); S.text('How does each one travel?', 790, 320, 20, '#fff', 'center', 700); }, ask: ['Which part of the plant needs sugar delivered to it?', ['The roots', 'A big leaf in the sun', 'None of them'], 0, 'Roots are alive, so they need sugar for energy, but they are in the dark and can’t make it.'] },
    { t: 'Look inside a stem', p: '<p>Cut a stem across and you see rings of tiny circles. Each circle is the <b>end of a tube</b> that runs the whole length of the plant.</p><p><b>Think of it like this:</b> hold a handful of drinking straws and look at the ends. You see circles, but each one is a long tube.</p><p>There are two kinds, <b>inner tubes</b> and <b>outer tubes</b>. You are about to find out what each one does.</p>',
      fig: () => { D.begin(); D.plant({}); cutMark(); D.slice(SL); title('A stem, cut across'); const a = D.slicePoint(SL, 'inner', 1), b = D.slicePoint(SL, 'outer', 7); D.chip('inner tubes', 905, 110, { to: a }); D.chip('outer tubes', 650, 110, { to: b }); }, ask: ['What are the small circles in the cut stem?', ['Seeds', 'The ends of long tubes', 'Air bubbles'], 1, 'They are tubes, and they run from the roots right up into the leaves.'] },
    { t: 'One more puzzle', p: '<p>Your blood is pushed around by a pump: your heart. Some gum trees are taller than a 25-storey building, and water gets all the way to the top.</p><p>But if you cut a tree open, you won’t find a heart, or any kind of pump. Keep that puzzle in mind. You can solve it in activity 4.</p>',
      fig: () => { D.begin(); D.plant({}); title('Where is the pump?'); S.text('?', 780, 320, 260, 'rgba(255,209,102,.85)', 'center', 800); } },
  ];

  // ---- 1. Follow the dye ---------------------------------------------------------------------------------------------------
  const EXP = [
    { key: 'water', name: 'Dye in the water', col: WATER, go: 'Pour in the dye', intro: 'Mix blue food dye into the water in the soil. Wherever the water goes, the blue goes too.', ways: [['up', 'Up, to the leaves'], ['down', 'Down, away from the leaves'], ['both', 'Up and down']], way: 'up', tube: 'inner', no: 'Watch it again. Where does the blue start, and where does it finish?', tubeNo: 'Look at the cut stem again. Which circles turned blue?', found: `The blue went <b>up only</b>, through the <b>inner</b> tubes. These tubes are called ${XY} (say “zy-lem”). Xylem carries water, and minerals dissolved in it, from the roots to the leaves.` },
    { key: 'low', name: 'A tag on the sugar', col: SUGAR, go: 'Tag the sugar', intro: 'Scientists can put a harmless tag on the sugar made in <b>one leaf</b>, then track where it goes. Here the tagged sugar shows up orange. It starts in the lower leaf on the right.', ways: [['up', 'Up only'], ['down', 'Down only'], ['both', 'Up and down']], way: 'both', tube: 'outer', no: 'Look again. Did any orange reach the roots? Did any reach the tomato or the top of the plant?', tubeNo: 'Look at the cut stem again. Which circles turned orange?', found: `The orange went <b>up and down</b>, through the <b>outer</b> tubes. These tubes are called ${PH} (say “flo-em”). Phloem carries sugar from the leaves to wherever it is needed.` },
  ];
  const F = {}; const setF = (n, free) => Object.assign(F, { n, free: free || null, guess: null, on: false, over: false, p: 0, way: null, tube: null });
  setF(0); F.last = null; F.fin = false;
  const tracerKey = () => F.free || EXP[F.n].key;
  const inTube = k => M.TRACERS[k].tube;
  function tracer(k, p, still) {
    const t = M.TRACERS[k], col = k === 'water' ? WATER : SUGAR;
    if (k === 'water') t.to.forEach((to, i) => D.flow(D.route(t.from[[0, 3, 1, 4, 2][i]], to, 'xylem'), p, col, { still, width: 4, shift: i * 9 }));
    else t.to.forEach((to, i) => D.flow(D.route(t.from[0], to, 'phloem'), p, col, { still, width: 4, shift: i * 7, speed: 38 }));
  }
  const tintFor = (k, p) => (k === 'water' && p > 0.8 ? { l1: WATER, l2: WATER, l3: WATER, l4: WATER, tip: WATER } : k !== 'water' && p > 0 ? { [M.TRACERS[k].from[0]]: SUGAR } : null);
  const follow = {
    draw(dt) {
      D.begin(); if (F.on) { F.p = Math.min(1, F.p + dt / 5); if (F.p >= 1) { F.on = false; F.over = true; S.render(); } }
      const k = tracerKey(), named = F.fin || !!F.free; D.plant({ named, tint: tintFor(k, F.p) }); if (F.p > 0) tracer(k, F.p);
      const seen = F.over || F.p > 0.55; cutMark(); D.slice(Object.assign({ named }, SL, seen ? { [inTube(k) === 'xylem' ? 'inner' : 'outer']: k === 'water' ? WATER : SUGAR } : {}));
      title(F.free ? { water: 'Blue dye in the water', low: 'Sugar from a low leaf', high: 'Sugar from a high leaf' }[k] : EXP[F.n].name); S.text('The stem, cut across', SL.x, 118, 19, '#cfe3ee', 'center', 700);
      if (lab()) { const nm = named ? ['xylem', 'phloem'] : ['inner tubes', 'outer tubes']; D.chip(nm[0], 905, 560, { to: D.slicePoint(SL, 'inner', 3) }); D.chip(nm[1], 655, 560, { to: D.slicePoint(SL, 'outer', 5) }); }
    },
    side() {
      if (F.fin) {
        const all = [['water', 'Blue dye in the water'], ['low', 'Sugar from a low leaf'], ['high', 'Sugar from a high leaf']];
        let h = `<h2>Follow the dye</h2><table class="t"><tr><th></th><th>${XY}</th><th>${PH}</th></tr><tr><td>Carries</td><td>water and minerals</td><td>sugar</td></tr><tr><td>Which way?</td><td>up only</td><td>up and down</td></tr><tr><td>In the stem</td><td>inner tubes</td><td>outer tubes</td></tr></table><h3>Watch any of them again</h3>${chips('free', F.free, all, { stack: true })}`;
        h += `<h3>One last look: which parts did <b>not</b> get any of the orange sugar?</h3>${chips('last', F.last, [['roots', 'The roots'], ['fruit', 'The tomato'], ['leaves', 'The other big leaves']])}`;
        if (F.last === 'leaves') h += fb('good', 'Yes. Big green leaves make their own sugar, so they don’t need a delivery. Phloem takes sugar to parts that can’t make enough: roots, fruit and new growth.') + S.finished('you worked out what each tube does', 'A way to remember them: <b>ph</b>loem carries <b>f</b>ood, and they start with the same sound. Water goes up the xylem.') + row(btn('data-mode="tubes"', 'Next: build a tube'));
        else if (F.last) h += fb('bad', 'Watch the sugar from the low leaf again. Orange dots do go there.');
        return h;
      }
      const e = EXP[F.n], lock = F.on || F.over;
      let h = `<p class="small muted">Experiment ${F.n + 1} of 2</p><h2>${e.name}</h2><p>${e.intro}</p><h3>1. Predict: which way will the ${F.n ? 'sugar' : 'water'} go?</h3>${chips('guess', F.guess, e.ways, { off: lock })}`;
      if (!F.over) return h + row(btn('data-go="1"', F.on ? 'Watch the plant…' : e.go, false, !F.guess || F.on)) + (F.guess ? '' : '<p class="small muted">Choose a prediction first. It doesn’t matter if it is wrong.</p>');
      h += row(btn('data-replay="1"', 'Watch it again', true)) + `<h3>2. What did you see? Which way did it go?</h3>${chips('way', F.way, e.ways, { off: F.way === e.way })}`;
      if (F.way && F.way !== e.way) h += fb('bad', e.no); if (F.way !== e.way) return h;
      h += fb('good', F.guess === e.way ? 'Yes, just as you predicted.' : 'Yes. That isn’t what you predicted, so you have learnt something new.') + `<h3>3. Look at the cut stem. Which tubes changed colour?</h3>${chips('tube', F.tube, [['inner', 'Inner tubes'], ['outer', 'Outer tubes'], ['all', 'All of them']], { off: F.tube === e.tube })}`;
      if (F.tube && F.tube !== e.tube) h += fb('bad', e.tubeNo);
      if (F.tube === e.tube) h += fb('good', e.found) + row(btn('data-nextexp="1"', F.n ? 'Compare the two' : 'Next: follow the sugar'));
      return h;
    },
    click(d) {
      if (d.guess && !F.on && !F.over) F.guess = d.guess; if (d.go && F.guess && !F.over) { F.on = true; F.p = 0; } if (d.replay) { F.p = 0; F.on = true; }
      if (d.way) F.way = d.way; if (d.tube) F.tube = d.tube; if (d.last) F.last = d.last;
      if (d.nextexp) { if (F.n) { F.fin = true; F.free = 'low'; F.on = true; F.p = 0; } else setF(1); } if (d.free) { F.free = d.free; F.p = 0; F.on = true; }
      if (d.again) { F.fin = false; F.last = null; setF(0); }
    },
  };

  // ---- 2. Build a tube --------------------------------------------------------------------------------------------------------
  const ASK = {
    inside: ['Inside the cells', { empty: 'Dead and empty', alive: 'Alive, with living contents' }], ends: ['Where two cells join', { none: 'No end wall', sieve: 'End wall with holes', solid: 'Solid end wall' }], walls: ['Side walls', { thick: 'Thick and woody', thin: 'Thin and soft' }],
  };
  const JOB = {
    water: { name: 'Job 1: carry water', say: 'Water has to go <b>up</b> to the leaves, fast. The leaves <b>pull</b> on it from above, like you sucking on a straw.', win: `You have built ${XY}. When the cells are fully grown they die, and they leave hollow, woody pipes. That sounds sad, but an empty pipe is perfect for water. <b>Wood is mostly old xylem.</b>`,
      fault: { blocked: 'Each cell has a solid floor and ceiling, so the water is stuck in every cell.', collapse: 'The tube got sucked flat. It is like sucking a thick milkshake through a soft paper straw. The pull is strong, so the sides need to be stronger.', crowded: 'Some water got through, but the living contents are in the way, like a water pipe that is half full of jelly.', slow: 'It works, but only half as well as it could. The water is slowed down at every wall with holes. Could there be nothing in the way at all?' } },
    sugar: { name: 'Job 2: deliver sugar', say: 'Sugar has to be <b>moved into</b> the tube from the leaf cells beside it, then flow to the parts that need it. Insects like to bite these tubes, so they also need to <b>seal up</b> quickly.', win: `You have built ${PH}. Its cells stay alive, so they can load sugar in. The end walls have holes like a kitchen <b>sieve</b>: sugary sap flows through them, but they can be plugged when the tube is damaged.`,
      fault: { blocked: 'Each cell has a solid floor and ceiling, so the sugar can’t get from one cell to the next.', unloaded: 'The sugar is waiting outside. It takes energy to load sugar into the tube, and dead cells can’t do any work.', sealed: 'Thick, woody walls keep the sugar out. Only a little gets in from the leaf cells next door.', leak: 'An insect bit the tube, and all the sugar is pouring out. With no end walls, there is nothing to plug. What could slow the leak, but still let sugar through?' } },
  };
  const B = { job: 'water', p: { inside: 'alive', ends: 'solid', walls: 'thin' }, res: null, t: null, won: {}, tries: 0, q: null };
  const blank = job => Object.assign(B, { job, p: { inside: job === 'water' ? 'alive' : 'empty', ends: 'solid', walls: job === 'water' ? 'thin' : 'thick' }, res: null, t: null, tries: 0 });
  const tubes = {
    draw(dt) {
      D.begin(); if (B.t !== null) B.t += dt; const res = B.res || { flow: 0, fault: null }; D.tubeView(B.job, B.p, res, B.t); title(JOB[B.job].name);
      if (lab()) { const w = B.p.walls === 'thick' ? 382 : 374; D.chip(B.p.walls === 'thick' ? 'thick woody wall' : 'thin wall', 640, 150, { to: [w, 175] }); if (B.p.ends !== 'none') D.chip(B.p.ends === 'solid' ? 'solid end wall' : 'end wall with holes', 645, 205, { to: [350, 220] }); D.chip('living cells around the tube', 670, 560, { to: [470, 520] }); }
      if (B.res) { const v = Math.min(1, B.t / 1.5) * B.res.flow, col = B.job === 'water' ? WATER : SUGAR; S.text(`How much ${B.job === 'water' ? 'water' : 'sugar'} gets there`, 770, 290, 20, '#cfe3ee', 'center', 700); S.box(610, 312, 320, 30, 15, 'rgba(255,255,255,.12)'); S.box(610, 312, Math.max(16, 3.2 * v), 30, 15, col); if (S.on('numbers')) S.text(`${Math.round(v)} out of 100`, 770, 366, 22, '#fff', 'center', 800); if (B.t > 1 && B.res.fault) S.text({ blocked: 'Blocked!', collapse: 'Sucked flat!', crowded: 'Too crowded', slow: 'Slowed down', unloaded: 'Nothing gets in', sealed: 'Hardly any gets in', leak: 'It leaks!' }[B.res.fault], 770, 420, 30, '#ff9d8a', 'center', 800); if (B.t > 1 && !B.res.fault) S.text('It works!', 770, 420, 30, '#7fdc9a', 'center', 800); }
    },
    side() {
      const j = JOB[B.job], done = B.res && !B.res.fault;
      let h = `<h2>Build a tube</h2>${chips('job', B.job, Object.keys(JOB).map(k => [k, (B.won[k] ? '✓ ' : '') + JOB[k].name]))}<p>${j.say}</p><p>Choose the parts, then test your tube.</p>`;
      h += Object.keys(ASK).map(k => `<h3>${ASK[k][0]}</h3>${chips('part', k + ':' + B.p[k], Object.entries(ASK[k][1]).map(([v, t]) => [k + ':' + v, t]), { off: done })}`).join('');
      if (!done) h += row(btn('data-test="1"', B.tries ? 'Test it again' : 'Test it'));
      if (B.res && B.res.fault) h += fb('bad', `<b>${B.res.flow} out of 100.</b> ${j.fault[B.res.fault]}`);
      if (done) { h += fb('good', `<b>It works, after ${B.tries} test${B.tries > 1 ? 's' : ''}.</b> ${j.win}`); if (!B.won.water || !B.won.sugar) h += row(btn(`data-job="${B.job === 'water' ? 'sugar' : 'water'}"`, B.job === 'water' ? 'Next: deliver sugar' : 'Now carry water')); }
      if (B.won.water && B.won.sugar) h += `<h3>Compare your two tubes</h3><table class="t"><tr><th></th><th>${XY}</th><th>${PH}</th></tr><tr><td>Cells</td><td>dead and empty</td><td>alive</td></tr><tr><td>End walls</td><td>none</td><td>holes, like a sieve</td></tr><tr><td>Side walls</td><td>thick, woody</td><td>thin</td></tr></table>${S.finished('each tube suits its job', 'Scientists call this <b>structure and function</b>: the way something is built helps it to do its job.')}${row(btn('data-mode="predict"', 'Next: predict and test'))}`;
      return h;
    },
    click(d) {
      if (d.job) blank(d.job); if (d.part && !(B.res && !B.res.fault)) { const [k, v] = d.part.split(':'); B.p[k] = v; B.res = null; B.t = null; }
      if (d.test) { B.res = M.tube(B.job, B.p); B.t = 0; B.tries++; if (!B.res.fault) B.won[B.job] = true; } if (d.again) { B.won = {}; blank('water'); }
    },
  };

  // ---- 3. Predict and test ----------------------------------------------------------------------------------------------------------
  const clock = (t, x) => D.chip(t, x || 780, 90, { size: 22, col: '#22405a' });
  const states = (rows, y) => rows.forEach(([n, v, good], i) => { S.text(n, 620, y + i * 62, 20, '#cfe3ee', 'left', 700); S.text(v, 940, y + i * 62, 20, good ? '#7fdc9a' : '#ff9d8a', 'right', 800); });
  const ROUTES = [['r1', 'l1'], ['r5', 'l2'], ['r2', 'l3'], ['r4', 'l4']];
  const water = (droop, o) => ROUTES.forEach(([a, b], i) => D.flow(D.route(a, b, 'xylem', droop), 1, WATER, Object.assign({ width: 3, r: 2.8, shift: i * 9 }, o)));
  const rounds = [
    { title: 'A ring of bark is gone', intro: 'Something has chewed a ring of bark off this young tree, all the way around. The <b>outer</b> tubes go with the bark. The <b>inner</b> tubes are deeper in the wood, so they are fine.', ask: 'which part of the tree will be in trouble <b>first</b>?', options: [['leaves', 'The leaves, because they can’t get water'], ['roots', 'The roots, because they can’t get sugar'], ['none', 'Nothing. It is only bark']], right: 'roots', secs: 9, go: 'Run 12 weeks',
      draw(g, st) { D.begin(); const wk = st.p * 12, d = M.damage('ring', wk); D.plant({ woody: true, fruit: false, ring: true, bulge: d.bulge, root: d.root, droop: d.droop, dry: d.dry, named: true }); if (d.root > 0.15) water(d.droop, { still: !st.on }); if (d.droop < 0.5) ['l2', 'l3'].forEach(l => { const m = D.measure([[D.X0 + (l === 'l2' ? 15 : -15), l === 'l2' ? 345 : 262], [D.X0 + (l === 'l2' ? 15 : -15), 422]]); D.flow(m, 1, SUGAR, { width: 3, r: 2.8, speed: 36, still: !st.on }); }); clock(`Week ${Math.floor(wk)}`); states([['Leaves', d.droop > 0.3 ? 'wilting' : 'green and firm', d.droop <= 0.3], ['Roots', d.root > 0.75 ? 'healthy' : d.root > 0.15 ? 'running out of sugar' : 'dead', d.root > 0.75], ['Bark above the ring', d.bulge > 0.35 ? 'swelling up' : 'normal', d.bulge <= 0.35]], 200); if (lab()) D.chip('bark missing', 130, 440, { to: [D.X0 - 20, 446] }); if (lab() && d.bulge > 0.6) D.chip('swelling', 440, 400, { to: [D.X0 + 26, 424] }); },
      saw: 'The leaves stayed green for weeks. The roots ran out of sugar and died first. Only then did the leaves wilt. The bark also swelled up just above the ring.', whyAsk: 'why did it swell above the ring?', whyRight: 'pile', why: [['heal', 'The tree was growing new bark to cover the gap', 'The swelling is only on the top side, so it isn’t a patch over the gap.'], ['pile', 'Sugar coming down from the leaves had nowhere to go'], ['water', 'Water coming up got stuck there', 'Water travels in the inner tubes, and they still work. The leaves stayed firm.']], because: `The ${PH} is in the bark, so its road was cut. Sugar piled up above the ring, and none got down to the roots. The ${XY} is deeper, so the leaves had water until the roots died. This is called <b>ring-barking</b>. A bigger tree has more sugar stored in its roots, so it can take a year or more to die.` },
    { title: 'The inner tubes are blocked', intro: 'This time, the bark is fine, but the <b>inner</b> tubes in the stem are plugged. The soil is nice and wet.', ask: 'what will you see first?', options: [['wilt', 'The leaves wilt within a day or two'], ['roots', 'The roots starve, but the leaves stay firm for weeks'], ['none', 'Nothing, because the soil is wet']], right: 'wilt', secs: 7, go: 'Run 3 days',
      draw(g, st) { D.begin(); const t = st.p * 3, d = M.damage('block', t); D.plant({ plug: true, droop: d.droop, dry: d.dry, named: true }); ['r1', 'r5'].forEach((r, i) => { const m = D.route(r, i ? 'l2' : 'l1', 'xylem', 0), n = m.pts.findIndex(q => q[1] < 460), below = D.measure([...m.pts.slice(0, n), [m.pts[n - 1][0], 436]]); D.flow(below, 1, WATER, { width: 3, r: 2.8, still: true }); }); clock(`Day ${Math.floor(t)}`); states([['Leaves', d.droop > 0.3 ? 'wilting' : 'green and firm', d.droop <= 0.3], ['Roots', 'healthy', true], ['Soil', 'wet', true]], 200); if (lab()) D.chip('blocked', 130, 440, { to: [D.X0 - 5, 410] }); },
      saw: 'The leaves wilted in about a day, even though the roots were sitting in wet soil.', whyAsk: 'why was this so much quicker than losing the bark?', whyRight: 'store', why: [['store', 'Leaves lose water all day, and they hardly store any'], ['sugar', 'The leaves ran out of sugar', 'Leaves make their own sugar. It is water that they need delivered.'], ['soil', 'The soil dried out', 'The soil stayed wet the whole time.']], because: 'Leaves lose water into the air all day long, so they need a steady supply. Stop it, and they go floppy very quickly. Roots have some sugar stored, so they can last for weeks without a delivery.' },
    { title: 'With and without leaves', intro: 'Two stems stand in the same amount of water. Stem A keeps its leaves. All the leaves are cut off stem B. A little oil on top stops the water evaporating straight from the cylinder.', ask: 'which one will take up more water in a day?', options: [['a', 'Stem A, with leaves'], ['b', 'Stem B, without leaves'], ['same', 'About the same']], right: 'a', secs: 7, go: 'Run 1 day',
      draw(g, st) { D.begin(); D.cylinders(st.p); clock(`${Math.floor(st.p * 24)} hours`); S.text('A', 60, 350, 30, '#fff', 'center', 800); S.text('B', 340, 350, 30, '#fff', 'center', 800); const f = [['Stem A took up', 70], ['Stem B took up', 4]]; f.forEach(([n, v], i) => { S.text(n, 610, 200 + i * 110, 20, '#cfe3ee', 'left', 700); S.box(610, 220 + i * 110, 330, 28, 14, 'rgba(255,255,255,.12)'); S.box(610, 220 + i * 110, Math.max(14, 330 * v / 80 * st.p), 28, 14, WATER); if (S.on('numbers')) S.text(`${Math.round(v * st.p)} mL`, 940, 200 + i * 110, 20, '#fff', 'right', 800); }); },
      saw: 'Stem A took up lots of water. Stem B hardly took up any.', whyAsk: 'what does this tell you about how water gets up a stem?', whyRight: 'pull', why: [['pump', 'The stem pumps the water up', 'Both have a stem, but only one of them moved much water.'], ['roots', 'The roots push it up', 'Neither of these stems has any roots.'], ['pull', 'The leaves pull it up']], because: 'No leaves, no pull. Water escapes from the leaves into the air, and that pulls more water up behind it. There is no pump. You can test this pull yourself in activity 4.' },
    { title: 'Two dyes, one flower', intro: 'The stem of a white flower is split up the middle. One half sits in red dye, and the other half sits in blue dye.', ask: 'what will the flower look like tomorrow?', options: [['purple', 'Purple all over'], ['half', 'Half red and half blue'], ['white', 'Still white']], right: 'half', secs: 7, go: 'Run 1 day',
      draw(g, st) { D.begin(); D.splitFlower(st.p); clock(`${Math.floor(st.p * 24)} hours`); D.para(st.over ? 'Red on the left. Blue on the right. No purple.' : 'What colour will the petals be?', 770, 250, 340, 24, '#fff'); },
      saw: 'One half of the petals turned red, and the other half turned blue. The colours hardly mixed.', whyAsk: 'why didn’t the dyes mix and make purple?', whyRight: 'sep', why: [['sep', 'Each tube runs separately, all the way from the stem to the petals'], ['oil', 'Red and blue dye can’t mix', 'They can. Stir them together in a glass and you get purple.'], ['wait', 'They need longer', 'They could mix if they were in the same tube. Think about the bundle of straws.']], because: `The ${XY} tubes are like a bundle of separate straws. Water in one tube mostly stays in that tube, so each half of the flower gets its own colour. You can try this at school with a white carnation.` },
    { title: 'A potato in a dark cupboard', intro: 'A forgotten potato is growing a shoot in the dark. It has no real leaves, so it can’t make any sugar. A potato is an underground stem, packed with stored food.', ask: 'which way will sugar travel in the shoot?', options: [['down', 'Down, because phloem carries sugar to the roots'], ['up', 'Up, from the potato to the growing tip'], ['none', 'It won’t move, because there are no leaves']], right: 'up', secs: 8, go: 'Run 3 weeks',
      draw(g, st) { D.begin(); const p = st.p; D.plant({ leaves: false, fruit: false, tuber: true, grow: p, store: 1 - p * 0.9, named: true, wet: 0.2 }); const top = 330 - p * 90 + 30; if (p > 0.02) [-1, 1].forEach((k, i) => D.flow(D.measure([[D.X0 + k * 20, 545], [D.X0 + k * 15, 505], [D.X0 + k * 13, top]]), Math.min(1, p * 4), SUGAR, { width: 4, shift: i * 12, speed: 40, still: st.over })); clock(`Week ${Math.floor(p * 3)}`); states([['Shoot', p > 0.4 ? 'taller' : 'short', true], ['Potato', p > 0.5 ? 'shrinking' : 'fat and firm', p <= 0.5]], 220); if (lab()) D.chip('potato', 480, 600, { to: [D.X0 + 60, 570] }); },
      saw: 'Sugar went up, out of the potato and into the growing shoot. The potato shrank as its food was used.', whyAsk: 'so what decides which way sugar goes?', whyRight: 'need', why: [['grav', 'Gravity pulls it down', 'This time it went up, against gravity.'], ['need', 'It goes from where there is plenty to where it is needed'], ['light', 'It always goes towards the light', 'It was dark in the cupboard. And in the tomato plant, sugar went down to the dark roots.']], because: `Phloem carries sugar from where there is plenty (a leaf in the sun, or a potato full of food) to where it is needed (roots, fruit or a growing tip). That can be up or down.` },
  ];
  const predict = window.Poe.predict({ title: 'What did you find out?', next: ['Next: what pulls the water?', 'pull'], done: ['you tested five ideas about plant transport', 'Think about how this is different from your own blood. Your blood goes around in a circle, pushed by a heart. A plant’s water goes one way and leaves through the leaves.'], rounds });

  // ---- 4. What pulls the water? (extension) --------------------------------------------------------------------------------------------
  const VAR = {
    light: ['Light', { dark: 'Dark', dim: 'Dim', bright: 'Bright' }, 'Does light matter?', 'The tiny holes in the leaf open in the light and close in the dark. Shut holes let hardly any water out.'],
    wind: ['Wind', { none: 'No wind', gentle: 'Gentle', strong: 'Strong' }, 'Does wind matter?', 'Wind blows away the damp air near the leaf, so more water can escape. It is the same reason that clothes dry faster on a windy day.'],
    temp: ['Temperature', { 10: '10 °C', 20: '20 °C', 30: '30 °C', 40: '40 °C' }, 'Does temperature matter?', 'Water evaporates faster when it is warm.'],
    air: ['Air', { dry: 'Dry', normal: 'Normal', humid: 'Humid (bag on)' }, 'Does damp air matter?', 'Humid air already holds a lot of water vapour, so less can escape from the leaf. It is why sweat won’t dry on a sticky day.'],
    leaves: ['Leaves', { all: 'All on', jelly: 'Jelly underneath', none: 'Cut off' }, 'Do the leaves matter?', 'Most of the holes are on the underside of a leaf. Block them with petroleum jelly, or cut off the leaves, and the pull almost stops.'],
  }, KEYS = Object.keys(VAR);
  const start = {}; KEYS.forEach(k => { const v = url.get(k); start[k] = v && VAR[k][1][v] ? v : M.START[k]; });
  const P = { s: start, on: false, t: 0, moved: 0, log: [], end: null };
  const diff = (a, b) => KEYS.filter(k => a.s[k] !== b.s[k]);
  const fair = k => { let best = null; P.log.forEach((a, i) => P.log.slice(i + 1).forEach(b => { const d = diff(a, b); if (d.length === 1 && d[0] === k) { const [lo, hi] = a.mm < b.mm ? [a, b] : [b, a]; if (!best || hi.mm - lo.mm > best.hi.mm - best.lo.mm) best = { lo, hi }; } })); return best && best.hi.mm - best.lo.mm >= 3 ? best : best ? { small: true } : null; };
  const goal = k => { const f = fair(k), [n, names, ask, because] = VAR[k]; return f && !f.small ? `<div class="goal done">✓ <b>${ask}</b> ${names[f.lo.s[k]]}: ${f.lo.mm} mm. ${names[f.hi.s[k]]}: ${f.hi.mm} mm.<br>${because}</div>` : `<div class="goal">☐ <b>${ask}</b><br><span class="small muted">${f ? 'There was hardly any difference. Try a setup where the bubble moves further, then change this again.' : `Change only the ${n.toLowerCase()} between two tests.`}</span></div>`; };
  const ENDS = [['roots', 'The roots push water up, like a pump', 'This shoot has no roots at all, and the water still moved.'], ['escape', 'Water escapes from the leaves, and that pulls more water up behind it', ''], ['stem', 'The stem squeezes water up', 'Cutting off the leaves nearly stopped the bubble, and the stem was still there.']];
  const endP = () => { P.on = false; P.moved = M.mm(P.s); P.log.push({ s: Object.assign({}, P.s), mm: P.moved }); };
  const pull = {
    draw(dt) {
      D.begin(); const rate = M.bubble(P.s); if (P.on) { P.t += dt; P.moved = Math.min(1, P.t / 5) * M.mm(P.s); if (P.t >= 5) { endP(); S.render(); } }
      D.potometer(P.s, P.moved, rate, M.stomata(P.s)); title('A leafy shoot, drinking through a thin tube'); S.text(P.on ? `${Math.min(60, Math.round(P.t * 12))} seconds` : 'Underside of a leaf, close up', 815, 72, 18, '#fff', 'center', 700);
      if (lab()) { if (P.s.leaves !== 'none') D.chip('stoma (a tiny hole)', 815, 400, { to: [815, 262] }); D.chip('air bubble', 850, 460, { to: [928 - P.moved * 5.6, 512] }); D.chip('mm', 322, 566, { size: 15 }); }
    },
    side() {
      const last = P.log[P.log.length - 1], prev = P.log[P.log.length - 2], done = KEYS.filter(k => { const f = fair(k); return f && !f.small; }).length;
      let h = `<p class="small muted">Extension</p><h2>What pulls the water up?</h2><p>This is a <b>potometer</b>. As the shoot takes in water, the air bubble slides towards it. The further it goes in 1 minute, the faster the shoot is drinking.</p>`;
      h += KEYS.map(k => `<h3 class="tight">${VAR[k][0]}</h3>${chips('set', k + ':' + P.s[k], Object.entries(VAR[k][1]).sort((a, b) => Object.keys(M.VARS[k]).indexOf(a[0]) - Object.keys(M.VARS[k]).indexOf(b[0])).map(([v, t]) => [k + ':' + v, t]), { off: P.on })}`).join('');
      h += row(btn('data-run="1"', P.on ? 'Timing 1 minute…' : P.log.length ? 'Run another minute' : 'Run for 1 minute', false, P.on), P.on ? btn('data-skip="1"', 'Skip to the end', true) : ''); if (P.on) return h;
      if (last && P.moved) { h += `<p>The bubble moved <b>${last.mm} mm</b>.</p>`; if (prev) { const d = diff(prev, last); h += d.length === 1 ? fb('good', `<b>Fair test.</b> You only changed the ${VAR[d[0]][0].toLowerCase()}, so that is what made the difference.`) : d.length ? fb('bad', `You changed ${d.length} things at once: ${d.map(k => VAR[k][0].toLowerCase()).join(' and ')}. You can’t tell which one made the difference. Change just one next time.`) : fb('info', 'Same setup, same result. Now change one thing.'); } }
      h += `<h3>Five things to find out (${done} done)</h3>${KEYS.map(goal).join('')}`;
      if (done >= 3 && P.log.length) { h += `<h3>So what moves water up a plant?</h3>${chips('end', P.end, ENDS.map(x => [x[0], x[1]]), { stack: true })}`; if (P.end === 'escape') h += fb('good', 'Yes. Water leaves through tiny holes called <b>stomata</b> (one is a stoma). Losing water like this is called <b>transpiration</b>. It works like you sucking on a straw: the pull is at the top. That is how water reaches the top of a tall gum tree with no pump.') + S.finished('you solved the puzzle', 'The holes have to open to let carbon dioxide in for making sugar, so losing water is the price that a plant pays for food. On very hot, dry days, many plants partly close their stomata to save water.') + row(btn('data-mode="doctor"', 'Next: plant doctor')); else if (P.end) h += fb('bad', ENDS.find(x => x[0] === P.end)[2]); }
      if (P.log.length) h += `<h3>Your results</h3><div class="log"><table class="t"><tr>${KEYS.map(k => `<th>${VAR[k][0].replace('Temperature', 'Temp.')}</th>`).join('')}<th>mm</th></tr>${P.log.map((l, i) => `<tr>${KEYS.map(k => `<td class="${i && l.s[k] !== P.log[i - 1].s[k] ? 'ch' : ''}">${VAR[k][1][l.s[k]].replace(' (bag on)', '')}</td>`).join('')}<td><b>${l.mm}</b></td></tr>`).slice(-7).join('')}</table></div><p class="small muted">Yellow shows what changed since the test before.</p>`;
      return h;
    },
    click(d) {
      if (d.set && !P.on) { const [k, v] = d.set.split(':'); P.s[k] = v; P.moved = 0; } if (d.run && !P.on) { P.on = true; P.t = 0; P.moved = 0; } if (d.skip && P.on) endP();
      if (d.end) P.end = d.end; if (d.again) Object.assign(P, { s: Object.assign({}, M.START), log: [], end: null, moved: 0 });
    },
  };

  // ---- 5. Plant doctor --------------------------------------------------------------------------------------------------------------------
  const SAY = {
    soil: { dry: 'Dusty and cracked. There is no water in it.', damp: 'Nicely damp, with plenty of air in it.', soaked: 'Soaking wet. Water is pooling on top, and it smells bad.' },
    stem: { fine: 'The inner and outer tubes both look healthy.', clogged: 'The outer tubes look fine. The inner tubes are dark brown and clogged.', nobark: 'The outside layer is missing, all the way around. The inner tubes look fine.' },
    dye: { up: 'The blue dye goes up the stem and into the leaves.', stuck: 'Hardly any blue dye gets into the leaves.' },
    roots: { fine: 'The roots are pale and firm, with lots of root hairs.', starved: 'The roots are thin and shrivelled, with no stored sugar left.', rotten: 'The roots are black, soft and mushy.' },
    under: { clean: 'The leaf looks normal, with no insects.', bugs: 'It is sticky, and covered in tiny green insects.' },
  };
  const CASE = {
    rot: { story: 'Bella’s basil started to droop, so Bella gave it more water. It got worse, so now Bella waters it three times a day.', look: { droop: 0.75, dry: 0.45, wet: 1.2, rot: true, fruit: false }, why: 'Roots are alive, and they need air from the gaps in the soil. In flooded soil they drown and rot, so they can’t take in water. The plant is thirsty while standing in water! <b>Fix:</b> let the soil dry out, and use a pot with holes in the bottom.' },
    clog: { story: 'On a banana farm in Queensland, the older leaves turn yellow, then collapse around the plant. The farm gets plenty of rain, and extra fertiliser hasn’t helped.', look: { droop: 0.85, dry: 0.6, fruit: false }, why: 'A fungus from the soil has got into the xylem and blocked it. This is based on a real one, called <b>Panama disease</b>. Fertiliser can’t help, because minerals travel up the xylem too. There is no cure, so farmers wash boots, tools and trucks to stop infected soil from spreading.' },
    ring: { story: 'This young apple tree stands in long grass, so nobody has seen the bottom of its trunk lately. The leaves were green for weeks. Now they are wilting. Rabbits live nearby.', look: { droop: 0.55, dry: 0.4, woody: true, wrap: true, root: 0.15, fruit: false }, why: 'Rabbits ate the bark all the way around, and the phloem went with it. Sugar couldn’t get down, so the roots starved. Now they can’t take in enough water. <b>Fix:</b> it is probably too late for this tree, but a guard around the trunk will protect the others.' },
    heat: { story: 'It is a dry, windy, 41 °C day. At 3 pm the tomato plants are droopy. The gardener says that they look perfect again every morning.', look: { droop: 0.6, dry: 0.05 }, why: 'Nothing is broken. Hot, dry wind pulls water out of the leaves faster than the roots can replace it. At night the plant catches up. <b>Fix:</b> some shade on very hot days. If they were still droopy in the morning, that would be a different problem.' },
    aphid: { story: 'The new shoots on this rose are small and curled. Everything under it feels sticky, and ants keep climbing the stem. It doesn’t wilt.', look: { droop: 0.15, dry: 0.25, fruit: false }, why: 'These insects are <b>aphids</b>. They push a mouthpart like a tiny needle into a phloem tube, and sugary sap flows out. They drip the extra sugar, which makes everything sticky, and ants come to eat it. The new shoots get less sugar, so they grow badly. <b>Fix:</b> wash the aphids off with water, or let ladybirds eat them.' },
    dry: { story: 'Year 8 planted a garden, then went away for the summer holidays. When they come back, every plant is flat.', look: { droop: 0.95, dry: 0.35, wet: 0, fruit: false }, why: 'The tubes work, but there is no water to put in them. Water inside the cells keeps a soft plant firm, like air in a bike tyre, so without it the plant flops. <b>Fix:</b> water it slowly, so that it soaks in. If the roots are still alive, it may stand up again within hours.' },
  };
  const order = Object.keys(M.CAUSES);
  const Q = { i: M.clamp(Math.round(+url.get('case')) || 1, 1, M.PATIENTS.length) - 1, solved: {}, fin: false }; const load = i => Object.assign(Q, { i, done: [], view: null, guess: null, wrong: 0 }); load(Q.i);
  const doctor = {
    draw() {
      D.begin(); const k = M.PATIENTS[Q.i].cause, C = CASE[k]; D.plant(Object.assign({ named: true }, C.look, { hideRoots: !Q.done.includes('roots') }, Q.done.includes('soil') ? {} : { wet: 0.7 })); // what is underground stays hidden until it is tested
      if (lab() && !Q.done.includes('roots')) D.chip('roots: not dug up yet', 290, 560, { size: 15 }); title(M.PATIENTS[Q.i].name);
      if (Q.view) { D.evidence(Q.view, M.CAUSES[k][Q.view], 785, 270, 165, !!C.look.woody); S.text(M.TESTS[Q.view], 785, 76, 21, '#fff', 'center', 800); D.para(SAY[Q.view][M.CAUSES[k][Q.view]], 785, 475, 360, 20); if (lab() && Q.view === 'stem') { const o = { x: 785, y: 270, r: 165, wood: !!C.look.woody }; D.chip('xylem', 935, 130, { to: D.slicePoint(o, 'inner', o.wood ? 3 : 1) }); if (M.CAUSES[k].stem !== 'nobark') D.chip('phloem', 640, 130, { to: D.slicePoint(o, 'outer', o.wood ? 17 : 7) }); } } else D.para('Run a test to collect some evidence.', 785, 300, 320, 24, '#9fb4c6');
    },
    side() {
      const who = M.PATIENTS[Q.i], k = who.cause, ok = Q.guess === k, n = Object.keys(Q.solved).length;
      if (Q.fin) return `<h2>Plant doctor</h2>${S.finished('you worked out what was wrong with all six plants', `You got ${Object.values(Q.solved).filter(Boolean).length} of 6 with your first answer. Five of these plants drooped, but for five different reasons. That is why a good scientist collects evidence before deciding.`)}<h3>Explain it to a partner</h3><p>Bella’s basil and the school garden both had floppy leaves. Why would it be a mistake to give them the same treatment?</p>`;
      let h = `<h2>Plant doctor</h2>${chips('patient', Q.i, M.PATIENTS.map((p, i) => [i, (Q.solved[i] !== undefined ? '✓ ' : '') + p.name]))}<p>${CASE[k].story}</p><h3>1. Collect evidence (at least two tests)</h3>${chips('test', Q.view, Object.entries(M.TESTS))}`;
      if (Q.done.length) h += `<table class="t">${Q.done.map(t => `<tr><td><b>${M.TESTS[t]}</b></td><td>${SAY[t][M.CAUSES[k][t]]}</td></tr>`).join('')}</table>`;
      if (Q.done.length < 2) return h; h += `<h3>2. What is the cause?</h3>${chips('cause', Q.guess, order.map(c => [c, M.CAUSES[c].name]), { stack: true, off: ok })}`;
      if (Q.guess && !ok) { const c = M.clash(k, Q.guess, Q.done), s = M.splitter(k, Q.guess, Q.done); h += fb('bad', c ? `Check your evidence: “${SAY[c][M.CAUSES[k][c]]}” Does that fit with your answer?` : `Your evidence so far fits that idea, but it fits another cause too. Try this test: <b>${M.TESTS[s]}</b>.`); }
      if (ok) h += fb('good', `<b>${M.CAUSES[k].name}.</b> ${CASE[k].why}`) + row(btn('data-nextp="1"', n < M.PATIENTS.length ? 'Next plant' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.patient !== undefined) load(+d.patient); if (d.test) { Q.view = d.test; if (!Q.done.includes(d.test)) Q.done.push(d.test); }
      if (d.cause && Q.guess !== M.PATIENTS[Q.i].cause) { Q.guess = d.cause; if (d.cause === M.PATIENTS[Q.i].cause) { if (Q.solved[Q.i] === undefined) Q.solved[Q.i] = !Q.wrong; } else Q.wrong++; }
      if (d.nextp) { const left = M.PATIENTS.map((_, i) => (Q.i + 1 + i) % M.PATIENTS.length).find(i => Q.solved[i] === undefined); if (left === undefined) Q.fin = true; else load(left); } if (d.again) { Q.solved = {}; Q.fin = false; load(0); }
    },
  };

  window.addEventListener('DOMContentLoaded', () => { S.start({ modes: { start: window.Lesson.tab(intro, ['Follow the dye', 'data-mode="follow"']), follow, tubes, predict, pull, doctor } }); });
})();
