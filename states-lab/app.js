// States of Matter Lab. The page: walkthrough, squash it, build the particles, heat it up, predict and test, how strong is the pull, mystery curves.
(function () {
  'use strict';
  const M = window.StatesModel, P = window.StatesParticles, D = window.StatesDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe, { COL, ease, title, chip } = D;
  const url = new URLSearchParams(location.search), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pickPart = (mode, max) => (url.get('mode') === mode ? clamp(Math.round(+url.get('part')) || 1, 1, max) - 1 : 0);
  const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), pace = CALM ? 0.4 : 1;
  const parts = (cur, list) => `<div class="parts">${chips('part', cur, list.map((t, i) => [i, t]))}</div>`;
  const deg = v => `${String(Math.round(v)).replace('-', '−')} °C`;
  const show = (...names) => names.forEach(n => { if (!S.on(n)) window.Layers.set(n, true); });
  // A question in the panel. It remembers the answer. options: [label, why it is wrong]
  const Q = {}, answered = id => !!(Q[id] && Q[id].ok);
  const quiz = (id, ask, options, right, because) => { const v = Q[id] && Q[id].v; return `<h3>${ask}</h3>${chips('quiz', v === undefined ? null : `${id}:${v}:${right}`, options.map((o, i) => [`${id}:${i}:${right}`, o[0]]), { stack: true })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', options[v][1] + ' Try again.')}`; };
  const onQuiz = d => { if (d.quiz) { const [id, v, r] = d.quiz.split(':'); Q[id] = { v: +v, ok: v === r }; } }, forget = (...ids) => ids.forEach(i => delete Q[i]);

  // ---- Start here ----------------------------------------------------------------------------------------------
  function choc(x, y, k) { // a row of chocolate squares; k: 0 solid, 1 melted
    if (k > 0.02) { S.ctx.beginPath(); S.ctx.ellipse(x, y + 46, 150 + 40 * k, 14 + 16 * k, 0, 0, 7); S.ctx.fillStyle = '#6b3d20'; S.ctx.fill(); }
    if (k < 0.98) for (let i = 0; i < 4; i++) { const h = 84 * (1 - 0.8 * k), X = x - 146 + i * 74; S.box(X, y + 48 - h, 70, h, 8 + 14 * k, '#6b3d20'); S.box(X + 8, y + 56 - h, 54, Math.max(4, h - 18), 6 + 10 * k, '#8a5430'); }
  }
  const intro = [
    { t: 'Everything is made of particles', p: '<p>Chocolate, water and air are all made of tiny <b>particles</b>. They are far too small to see. One square of chocolate has more particles than there are grains of sand on every beach in Australia.</p><p>In this lab, a round window shows the particles. Each ball is <b>one particle</b>.</p>',
      fig: () => { D.begin(); D.bench(500); choc(290, 452, 0); D.zoom('c0', 720, 310, 170, 'solid', 15, COL.chocolate, { to: [330, 440], label: 'a tiny part of it, made much bigger' }); title('A piece of chocolate'); } },
    { t: 'Particles never stop moving', p: '<p>Look closely. The particles in the solid chocolate stay in their places, but they are always <b>jiggling</b>.</p><p><b>Temperature</b> tells you how fast they move. In hot things, particles move faster.</p>',
      fig: () => { D.begin(); D.zoom('cold', 270, 320, 165, 'solid', -90, COL.chocolate, { label: 'in the freezer' }); D.zoom('warm', 730, 320, 165, 'solid', 60, COL.chocolate, { label: 'on the bench' }); title('Cold and warm chocolate, both solid'); },
      ask: ['Which particles have more energy?', ['The cold ones', 'The warm ones', 'They are the same'], 1, 'The warm particles are moving faster, so they have more energy.'] },
    { t: 'Melting chocolate', p: '<p>Hold the chocolate in your warm hand. Heat goes into it, and it <b>melts</b>. Now it is a <b>liquid</b>.</p><p><b>Think of it like this:</b> in assembly, everyone sits in rows and wriggles. When the bell goes, everyone gets up and shuffles past each other to the door. They are the same people, still close together, but they aren’t in rows any more.</p>',
      fig: (g, t) => { D.begin(); D.bench(500); const k = ease((t % 9) / 4); choc(290, 452, k); D.zoom(k > 0.6 ? 'c2' : 'c1', 720, 310, 170, k > 0.6 ? 'liquid' : 'solid', 15 + 25 * k, COL.chocolate, { to: [330, 470], label: k > 0.6 ? 'liquid: sliding past each other' : 'solid: held in place' }); title(k > 0.6 ? 'Melted' : 'Warming up'); },
      ask: ['What changed about each particle?', ['It got bigger', 'It melted', 'Nothing, except how it moves'], 2, 'A particle can’t melt. It is the same size and the same stuff. Only its movement and its place changed.'] },
    { t: 'Particles attract each other', p: '<p>Particles always pull on each other. This is called <b>attraction</b>, and it only works when they are close.</p><ul><li><b>Solid:</b> the attraction holds them in place.</li><li><b>Liquid:</b> they have enough energy to slide past each other, but not to get away.</li><li><b>Gas:</b> they are too far apart for the attraction to matter.</li></ul><p>In the picture, a <b>yellow line</b> joins particles that are holding on to each other.</p>',
      fig: () => { D.begin(); D.zoom('s', 180, 320, 145, 'solid', 0, COL.other, { label: 'solid', pulls: 1 }); D.zoom('l', 500, 320, 145, 'liquid', 60, COL.other, { label: 'liquid', pulls: 1 }); D.zoom('g', 820, 320, 145, 'gas', 100, COL.other, { label: 'gas', pulls: 1 }); title('Who is holding on to whom?'); } },
    { t: 'What you will do', p: '<ol><li><b>Squash</b> a solid, a liquid and a gas</li><li><b>Build</b> your own particles, and see if they act like the real thing</li><li><b>Heat</b> some ice and explain a very odd graph</li><li><b>Predict</b> seven everyday surprises</li><li>Change <b>how strongly</b> particles pull</li><li>Name <b>mystery</b> substances from their graphs</li></ol><p>The buttons under the picture show more detail, such as the thermometer. It is fine to get a prediction wrong. That is how you find out something new.</p>',
      fig: () => { D.begin(); D.zoom('s', 180, 320, 145, 'solid', 0, COL.copper); D.zoom('l', 500, 320, 145, 'liquid', 60, COL.water); D.zoom('g', 820, 320, 145, 'gas', 100, COL.air); title('Same idea, three states'); } },
  ];

  // ---- the container used in activities 1 and 2 ------------------------------------------------------------------
  const TOP = 340, FLOOR = 520, W0 = 200, W1 = 400, KINDS = [['copper', 'Copper'], ['water', 'Water'], ['air', 'Air']], TNAME = { room: 'More room', squash: 'Push the plunger', lid: 'Take off the lid' };
  const DOES = { room: { keeps: 'Keeps its shape', bottom: 'Spreads along the bottom', fills: 'Spreads out to fill it all' }, squash: { no: 'Can’t be squashed', bit: 'Squashes a bit', lots: 'Squashes a lot' }, lid: { stays: 'Stays in the container', leaves: 'Leaves the container' } };
  function shape(test, t, result) {
    const s = { w: W0, lid: TOP, off: 0, rod: test === 'squash' };
    if (test === 'room') s.w = W0 + (W1 - W0) * ease(t / 1.6);
    if (test === 'squash') s.lid = TOP + 180 * { no: 0, bit: 0.34, lots: 0.66 }[result] * ease(t / 1.8) + (result === 'no' && t > 0.2 && t < 2 ? Math.sin(t * 34) * 1.2 : 0);
    if (test === 'lid') s.off = ease(t / 1.1);
    return s;
  }
  function pushArrow(x, s, t, stuck) { if (t > 0 && s.rod) { D.arrow(x + W0 / 2, s.lid - 160, x + W0 / 2, s.lid - 84, D.GOLD, 9); if (stuck && t > 1) chip('won’t move', x + W0 / 2, s.lid - 184, { size: 18 }); } }
  function real(kind, x, s, test, t) {
    const c = S.ctx;
    if (kind === 'copper') { S.box(x + 3, TOP + 1, W0 - 6, 178, 3, D.grad(x, TOP, x + W0, FLOOR, '#f0a873', '#c06a34', '#8f4a20')); S.box(x + 14, TOP + 12, 60, 8, 4, 'rgba(255,255,255,.35)'); }
    if (kind === 'water') { const h = 180 * W0 / s.w, wob = test === 'room' ? Math.sin(t * 7) * 7 * Math.exp(-t * 1.1) * ease(t) : 0; c.beginPath(); c.moveTo(x + 3, FLOOR - h - wob); c.bezierCurveTo(x + s.w * 0.33, FLOOR - h + wob, x + s.w * 0.66, FLOOR - h - wob, x + s.w - 3, FLOOR - h + wob); c.lineTo(x + s.w - 3, FLOOR - 2); c.lineTo(x + 3, FLOOR - 2); c.closePath(); c.fillStyle = D.grad(0, FLOOR - h, 0, FLOOR, 'rgba(110,190,245,.8)', 'rgba(40,110,190,.85)'); c.fill(); }
    if (kind === 'air') { const a = 0.3 * W0 * 180 / (s.w * (FLOOR - s.lid)), out = test === 'lid' ? ease((t - 0.4) / 3) : 0; S.box(x + 3, s.lid, s.w - 6, FLOOR - s.lid - 2, 2, `rgba(255,226,170,${(a * (1 - 0.85 * out)).toFixed(3)})`); if (out) for (let i = 0; i < 22; i++) D.puff(x + s.w / 2 + (D.rnd(i) - 0.5) * (150 + 330 * out), TOP + 30 - out * 260 * D.rnd(i + 7), 70 + 60 * out, 0.2 * Math.sin(Math.PI * Math.min(1, out * 0.95 + 0.02)), '255,226,170'); }
  }

  // ---- 1. Squash it ----------------------------------------------------------------------------------------------
  const K = { kind: 'copper', test: 'room', t: null, rec: { copper: {}, water: {}, air: {} }, wrong: null };
  const nRec = () => Object.values(K.rec).reduce((s, r) => s + Object.keys(r).length, 0);
  const squash = {
    draw(dt) {
      D.begin(); D.bench(FLOOR + 2); if (K.t !== null) { const was = K.t; K.t += dt * pace; if (was < 3 && K.t >= 3) S.render(); }
      const t = K.t === null ? 0 : K.t, r = M.REAL[K.kind][K.test], s = shape(K.test, t, r), x = 300; real(K.kind, x, s, K.test, t); D.chamber(x, FLOOR, s, TOP); pushArrow(x, s, t, r === 'no');
      if (K.kind === 'air' && S.on('labels')) chip('Air is invisible. It is coloured in here so that you can see it.', 500, 600, { size: 17 }); title(`${KINDS.find(k => k[0] === K.kind)[1]}: ${TNAME[K.test].toLowerCase()}`);
    },
    side() {
      const n = nRec(), busy = K.t !== null && K.t < 3, seen = K.t !== null && K.t >= 3, got = K.rec[K.kind][K.test];
      let h = `<h2>Squash it</h2><p>Copper, water and air start out filling the same space. Put each one through three tests. Don’t think about particles yet. Just say what you <b>see</b>.</p>${chips('kind', K.kind, KINDS.map(([k, l]) => [k, `${Object.keys(K.rec[k]).length === 3 ? '✓ ' : ''}${l}`]), { off: busy })}${chips('test', K.test, M.TESTS.map(t => [t, `${K.rec[K.kind][t] ? '✓ ' : ''}${TNAME[t]}`]), { off: busy })}${row(btn('data-run="1"', busy ? 'Watch…' : seen ? 'Watch it again' : 'Do the test', seen, busy))}`;
      if (seen && !got) h += `<h3>What did it do?</h3>${chips('saw', K.wrong, Object.entries(DOES[K.test]).filter(([k]) => k !== 'bit'), { stack: true })}${K.wrong ? fb('bad', 'That isn’t what happened here. Watch it again.') : ''}`;
      if (got) h += fb('good', `Written in your table: <b>${DOES[K.test][got].toLowerCase()}</b>.`) + (n < 9 ? row(btn('data-next="1"', 'Next test')) : '');
      h += `<h3>Your results</h3><table class="t"><tr><th></th>${KINDS.map(k => `<th>${k[1]}</th>`).join('')}</tr>${M.TESTS.map(t => `<tr><td>${TNAME[t]}</td>${KINDS.map(([k]) => `<td>${K.rec[k][t] ? DOES[t][K.rec[k][t]] : '?'}</td>`).join('')}</tr>`).join('')}</table>`;
      if (n === 9) h += quiz('vol', 'Which one changed its shape, but always took up the same amount of space?', [['Copper', 'The copper block never changed its shape.'], ['Water', ''], ['Air', 'Air took up more space when it had more room, and less when you pushed.']], 1, 'Yes. A <b>liquid</b> has a fixed volume, but no fixed shape. A <b>solid</b> has both. A <b>gas</b> has neither.');
      if (answered('vol')) h += S.finished('you know what each state does', 'Next, you will work out <b>why</b>. What must the particles be doing, for copper, water and air to act like that?') + row(btn('data-mode="build"', 'Next: build the particles'));
      return h;
    },
    click(d) {
      onQuiz(d); const pick = (k, t) => { K.kind = k; K.test = t; K.t = K.rec[k][t] ? 9 : null; K.wrong = null; };
      if (d.kind) pick(d.kind, M.TESTS.find(t => !K.rec[d.kind][t]) || 'room'); if (d.test) pick(K.kind, d.test); if (d.run) { K.t = 0; K.wrong = null; }
      if (d.saw) { if (d.saw === M.REAL[K.kind][K.test]) { K.rec[K.kind][K.test] = d.saw; K.wrong = null; } else K.wrong = d.saw; }
      if (d.next) { const order = [K.kind, ...KINDS.map(k => k[0])], k = order.find(q => Object.keys(K.rec[q]).length < 3); if (k) pick(k, M.TESTS.find(t => !K.rec[k][t])); }
      if (d.again) { K.rec = { copper: {}, water: {}, air: {} }; pick('copper', 'room'); forget('vol'); }
    },
  };

  // ---- 2. Build the particles ----------------------------------------------------------------------------------------
  const CHOICES = [['space', 'How close together?', [['touch', 'Touching'], ['gaps', 'Small gaps'], ['far', 'Far apart']]], ['order', 'What pattern?', [['rows', 'Neat rows'], ['jumble', 'Jumbled']]], ['move', 'How do they move?', [['vibrate', 'Jiggle on the spot'], ['slide', 'Slide past each other'], ['fly', 'Fly around']]]];
  const B = { i: 0, c: {}, run: null, res: null, tries: 0, solved: {}, box: null, end: false }, X1 = 60, X2 = 540, LEN = 4.2;
  const kindNow = () => KINDS[B.i][0], ready = () => CHOICES.every(([k]) => B.c[k]);
  const fresh = () => { B.box = ready() ? P.build({ x0: 0, x1: W0, y0: 0, y1: 180, r: 10, speed: 62, seed: 11 }, B.c) : null; };
  const build = {
    draw(dt) {
      D.begin(); if (B.end) { D.zoom('b1', 180, 320, 140, 'solid', 20, COL.copper, { label: 'copper', pulls: S.on('pulls') ? 1 : 0 }); D.zoom('b2', 500, 320, 140, 'liquid', 20, COL.water, { label: 'water', pulls: S.on('pulls') ? 1 : 0 }); D.zoom('b3', 820, 320, 140, 'gas', 20, COL.air, { label: 'air', n: 7, pulls: S.on('pulls') ? 1 : 0 }); title('Three models that work'); return; }
      D.bench(FLOOR + 2); const k = kindNow(); let test = null, t = 0;
      if (B.run !== null) { const was = Math.floor(B.run / LEN); B.run += dt * pace; const now = Math.floor(B.run / LEN); if (now !== was && now < 3) fresh(); if (now >= 3) { B.run = null; B.res = M.judge(k, B.c); B.tries++; if (B.res.solved) B.solved[k] = { ...B.c }; fresh(); S.render(); } else { test = M.TESTS[now]; t = B.run - now * LEN; } }
      const go = t - 0.5, rs = test ? shape(test, go, M.REAL[k][test]) : shape('', 0), ms = test ? shape(test, go, M.behave(B.c)[test]) : shape('', 0);
      real(k, X1, rs, test, Math.max(0, go)); D.chamber(X1, FLOOR, rs, TOP); if (test) pushArrow(X1, rs, go, M.REAL[k][test] === 'no');
      if (B.box) {
        const b = B.box; b.x1 = ms.w; if (test === 'squash') P.press(b, ms.lid - TOP); b.open = test === 'lid' && ms.off > 0.5; b.step(dt * pace); if (b.open) b.p = b.p.filter(q => q.y > -260);
        S.ctx.save(); S.ctx.translate(X2, TOP); D.balls(b, k === 'copper' ? COL.copper : k === 'water' ? COL.water : COL.air); if (S.on('pulls')) D.pulls(b); S.ctx.restore();
      } else S.text('?', X2 + W0 / 2, 432, 90, 'rgba(255,255,255,.35)', 'center', 800);
      D.chamber(X2, FLOOR, ms, TOP); if (test && B.box) pushArrow(X2, ms, go, M.behave(B.c)[test] === 'no');
      S.text(`Real ${KINDS[B.i][1].toLowerCase()}`, X1 + 100, 590, 24, '#fff', 'center', 800); S.text('Your particles', X2 + 100, 590, 24, '#fff', 'center', 800); title(test ? `Test ${M.TESTS.indexOf(test) + 1}: ${TNAME[test].toLowerCase()}` : `Build a model of ${KINDS[B.i][1].toLowerCase()}`);
    },
    side() {
      const k = kindNow(), name = KINDS[B.i][1].toLowerCase(), busy = B.run !== null, r = B.res;
      if (B.end) return `<h2>Your three models</h2><table class="t"><tr><th></th><th>Copper (solid)</th><th>Water (liquid)</th><th>Air (gas)</th></tr><tr><td>Spacing</td><td>touching</td><td>touching</td><td>far apart</td></tr><tr><td>Pattern</td><td>neat rows</td><td>jumbled</td><td>jumbled</td></tr><tr><td>Movement</td><td>jiggle on the spot</td><td>slide past each other</td><td>fly around</td></tr></table>`
        + quiz('gap', 'What is in the space between the air particles?', [['More air', 'The particles <b>are</b> the air. What is between them?'], ['Dust and germs', 'Those are made of huge numbers of particles, so they are far bigger than the gaps.'], ['Nothing. It is empty', '']], 2, 'Yes, it is completely <b>empty</b>. That is why you can squash a gas: you are only pushing particles into empty space.')
        + (answered('gap') ? quiz('why', 'Why can’t you squash water?', [['Its particles are already touching', ''], ['Its particles are very hard', 'Air particles are just as hard, but you can squash air.'], ['It is too heavy', 'You pushed very hard. Its weight wasn’t the problem.']], 0, 'There is no empty space to push the particles into.') : '')
        + (answered('why') ? S.finished('you built three models that work', 'A good model doesn’t have to look real. It has to <b>act</b> like the real thing.') + row(btn('data-mode="heat"', 'Next: heat it up')) : '');
      let h = `<p class="small muted">Model ${B.i + 1} of 3</p><h2>Build a model of ${name}</h2><p>Choose what you think the particles in ${name} are doing. Then test your model next to the real ${name}.</p>`;
      h += CHOICES.map(([key, ask, list]) => `<div class="choice"><b>${ask}</b>${chips(key, B.c[key], list, { off: busy })}</div>`).join('');
      if (!r || !r.solved) h += row(btn('data-run="1"', busy ? 'Watch both containers…' : 'Test my model', false, busy || !ready()));
      if (r) {
        h += `<table class="t"><tr><th>Test</th><th>Real ${name}</th><th>Your model</th></tr>${M.TESTS.map(t => `<tr><td>${TNAME[t]}</td><td>${DOES[t][M.REAL[k][t]]}</td><td class="${r.fails.includes(t) ? 'no' : 'yes'}">${r.fails.includes(t) ? '✗' : '✓'} ${DOES[t][r.got[t]]}</td></tr>`).join('')}</table>`;
        if (r.fails.length) { const hint = { room: { copper: 'The copper kept its shape. How must the particles move, if they never change places?', water: 'The water changed its shape, but it stayed at the bottom. How could the particles move?', air: 'The air spread out to fill all of the space. How could the particles move?' }, squash: { copper: 'If there is space between the particles, you can push them closer together.', water: 'If there is space between the particles, you can push them closer together. Could you squash the real water?', air: 'You can only squash something a lot if there is a lot of empty space between its particles.' }, lid: { copper: 'Copper doesn’t float away when you take off the lid.', water: 'The water stayed in the container.', air: 'The air left. How must the particles move, if they can leave by themselves?' } }[r.fails[0]][k];
          h += fb('bad', `Your model did something that real ${name} doesn’t do. ${B.tries > 1 ? `<b>Hint:</b> ${hint}` : 'Look at the row with a ✗. What could you change?'}`); }
        else if (!r.order) h += fb('info', k === 'copper' ? 'Your model passed all three tests. But the tests can’t tell you about the <b>pattern</b>. Very powerful microscopes can, and they show the particles in copper sitting in <b>neat rows</b>. (Glass is a solid with jumbled particles.) Change the pattern and test it again.' : 'Your model passed all three tests. But look again: the neat rows <b>broke up straight away</b>, because these particles move around. Change the pattern and test it again.');
        else h += fb('good', `<b>Your model acts just like real ${name}.</b> ${{ copper: 'The particles touch, so you can’t squash them. They stay in place, so the block keeps its shape.', water: 'The particles touch, so you can’t squash them. They slide past each other, so water can change its shape.', air: 'There is empty space between the particles, so you can squash them. They fly around, so they fill any container.' }[k]}`) + row(btn('data-next="1"', B.i < 2 ? `Next: ${KINDS[B.i + 1][1].toLowerCase()}` : 'Compare your three models'));
      }
      return h;
    },
    click(d) {
      onQuiz(d); if (B.run !== null) return;
      CHOICES.forEach(([k]) => { if (d[k]) { B.c[k] = d[k]; B.res = null; fresh(); } });
      if (d.run && ready()) { B.run = 0; B.res = null; fresh(); } if (d.next) { if (B.i < 2) B.i++; else B.end = true; Object.assign(B, { c: {}, res: null, tries: 0, box: null }); }
      if (d.again) { Object.assign(B, { i: 0, c: {}, res: null, tries: 0, box: null, end: false }); forget('gap', 'why'); }
    },
  };

  // ---- 3. Heat it up ---------------------------------------------------------------------------------------------------
  const [QA, QB, QC, QD] = M.corners('water', M.START), QEND = QC + 350, QCOOL = QB + 60 * M.SUBS.water.cl, MIN = q => q / M.POWER / 60;
  const newWater = () => P.water({ x0: 0, x1: 290, y0: 0, y1: 290, r: 9.5, speed: 40, seed: 3, cols: 5, rows: 6 });
  const H = { part: pickPart('heat', 3), q: 0, run: false, fast: false, dry: false, done: false, sketch: [], guess: null, cool: 0, coolRun: false, coolDone: false, look: QA / 2, box: newWater(), phase: '' };
  const SHAPES = { line: [[0, -20], [6.35, 100]], jump: [[0, -20], [3, 100], [6.35, 100]], steps: [[0, -20], [1.2, 0], [2.4, 0], [4.4, 100], [6.35, 100]], curve: [[0, -20], [0.8, 25], [1.8, 58], [3.2, 82], [4.8, 95], [6.35, 100]] };
  const heatNow = () => (H.part === 0 ? H.q : H.part === 1 ? H.look : QCOOL - H.cool);
  const inside = () => S.on('particles') || S.on('pulls'), graphBox = () => { const small = inside(), max = H.part === 0 && H.dry ? 17.5 : H.part === 2 ? 4 : 6.5; return { x: small ? 740 : 420, y: 112, w: small ? 235 : 555, h: S.on('meter') && !small ? 340 : 430, x1: max, y0: -40, y1: 120, yStep: 20, xStep: max > 10 ? (small ? 5 : 2) : small ? 2 : 1, xLabel: H.part === 2 ? 'Time in the freezer (min)' : 'Time on the hotplate (min)' }; };
  function trace(q1, back) { const out = []; for (let i = 0; i <= 200; i++) { const q = q1 * i / 200; out.push([MIN(q), M.heat('water', M.START, back ? QCOOL - q : q).T]); } return out; }
  function beaker(st, clock, cold) {
    const x = 70, w = 250, y = 230, h = 270, melted = 1 - st.solid, level = 165 * (1 - st.gas) * (0.12 + 0.88 * melted) * (melted > 0 ? 1 : 0); D.hotplate(60, 505, 270, cold ? H.coolRun : H.run || H.part === 1, cold);
    const n = 7, k = Math.sqrt(st.solid); if (melted > 0) D.liquid(x, y + h - level, w, level);
    if (st.solid > 0) for (let i = 0; i < n; i++) { const s = 66 * (0.25 + 0.75 * k) * (st.solid < 0.03 ? st.solid / 0.03 : 1), col = i % 3, rowN = Math.floor(i / 3), px = x + 50 + col * 75 + (rowN % 2) * 14, rest = y + h - 6 - s / 2 - rowN * s * 0.93, float = y + h - level + s * 0.35 - rowN * s * 0.5; D.ice(px, melted > 0.35 ? Math.min(rest, rest + (float - rest) * ease((melted - 0.35) * 3)) + Math.sin(clock * 1.4 + i) * 2 : rest, s, (D.rnd(i) - 0.5) * 0.35, st.solid); }
    if (st.gas > 0 && level > 8 && !cold) { D.bubbles(x, y + h - level, w, level, H.run || H.part === 1 ? 1 : 0.25, clock); D.cloud(x + w / 2, y - 45, 130, 1, clock); if (S.on('labels')) chip('white cloud: tiny drops of water', 195, 92, { size: 15 }); if (S.on('labels')) chip('steam: invisible', 195, 205, { size: 15 }); }
    D.glass(x, y, w, h, { marks: true }); if (S.on('numbers')) { D.thermometer(x + w - 34, 190, 470, st.T, -40, 120); chip(deg(st.T), 285, 168, { size: 22 }); }
    if (S.on('labels')) S.text({ solid: 'all solid', melting: 'solid and liquid', liquid: 'all liquid', boiling: 'liquid and gas', gas: 'all gas' }[cold && st.phase === 'melting' ? 'melting' : st.phase], 195, 600, 22, '#fff', 'center', 800);
  }
  function meter(st, cold) {
    const small = inside(), x = small ? 352 : 420, y = small ? 432 : 532, w = small ? 296 : 555, max = H.part === 0 && H.dry ? QD : QEND, whole = M.heat('water', M.START, QCOOL), a = cold ? whole.speeding - st.speeding : st.speeding, b = cold ? whole.apart - st.apart : st.apart, now = /melting|boiling/.test(st.phase) ? 1 : 0, on = cold ? H.coolRun : H.run || H.part === 1;
    S.box(x - 12, y - 14, w + 24, small ? 150 : 98, 10, 'rgba(8,18,30,.72)'); S.text(cold ? 'Heat taken out' : 'Where the heat went', x, y + 2, 16, '#dbe8f1', 'left', 700);
    [[cold ? 'slowing particles down' : 'speeding particles up', a, '#ff9a5a'], [cold ? 'letting particles come together' : 'pulling particles apart', b, '#ffe39a']].forEach(([t, v, col], i) => { const yy = y + 18 + i * (small ? 54 : 34); S.box(x, yy, w, 26, 6, 'rgba(255,255,255,.1)'); if (v > 1) S.box(x, yy, Math.max(4, Math.min(w, v / max * w)), 26, 6, col); if (on && now === i) { S.ctx.strokeStyle = '#fff'; S.ctx.lineWidth = 2.5; S.ctx.beginPath(); S.ctx.roundRect(x, yy, w, 26, 6); S.ctx.stroke(); } S.text(t, x + (small ? 0 : w - 10), small ? yy + 38 : yy + 14, 15, '#fff', small ? 'left' : 'right', 700); });
  }
  const heat = {
    draw(dt) {
      D.begin(); D.bench(566); const cold = H.part === 2;
      if (H.part === 0 && H.run) { const end = H.dry ? QD + 0.01 : QEND; H.q = Math.min(end, H.q + dt * pace * (H.dry && H.q >= QEND ? 170 : H.fast ? 100 : 34)); if (H.q >= end) { H.run = false; H.done = true; S.render(); } }
      if (cold && H.coolRun) { H.cool = Math.min(QCOOL, H.cool + dt * pace * 34); if (H.cool >= QCOOL) { H.coolRun = false; H.coolDone = true; S.render(); } }
      if (H.part === 1 && answered('flat1') && answered('both') && !H.back) { speeds(); return; }
      const q = heatNow(), st = M.heat('water', M.START, q); if (st.phase !== H.phase) { H.phase = st.phase; S.render(); } beaker(st, S.clock, cold);
      const b = H.box; b.speed = M.speed(st.T); b.set(st.solid, st.gas); b.step(dt * pace);
      if (inside()) { S.box(346, 76, 302, 302, 12, '#0a1522'); S.ctx.save(); S.ctx.beginPath(); S.ctx.roundRect(346, 76, 302, 302, 12); S.ctx.clip(); S.ctx.translate(352, 82); D.balls(b, COL.water); if (S.on('pulls')) D.pulls(b); S.ctx.restore(); S.ctx.strokeStyle = 'rgba(255,255,255,.7)'; S.ctx.lineWidth = 3; S.ctx.beginPath(); S.ctx.roundRect(346, 76, 302, 302, 12); S.ctx.stroke(); if (S.on('labels')) chip('60 of the water particles', 497, 396, { size: 16 }); }
      if (S.on('meter')) meter(st, cold);
      const lines = []; if (H.part === 0) { if (H.sketch.length) lines.push({ pts: H.sketch, col: '#8fb7ff', w: 4, dash: [10, 8] }); if (q) lines.push({ pts: trace(q), col: '#ff8a4c', w: 5, end: true }); } if (H.part === 1) { lines.push({ pts: trace(QEND), col: 'rgba(255,138,76,.75)', w: 5 }, { pts: [[MIN(q), st.T], [MIN(q), st.T]], col: '#ff8a4c', end: true }); } if (cold && H.cool) lines.push({ pts: trace(H.cool, true), col: '#79b8f2', w: 5, end: true });
      const g = graphBox(); D.graph(g, lines); if (H.part === 0 && !H.sketch.length && !q) S.text('Draw your prediction here', g.x + g.w / 2, g.y + g.h * 0.45, 22, 'rgba(143,183,255,.9)'); if (H.part === 0 && H.sketch.length && S.on('labels')) S.text('blue dashes: your prediction', g.x + g.w, g.y - 20, 15, '#a9c6ff', 'right', 700);
      title(cold ? 'Water in a very cold freezer' : 'Ice on a hotplate');
    },
    side() {
      let h = parts(H.part, ['Heat it', 'Why does it go flat?', 'Cool it']); const st = M.heat('water', M.START, heatNow());
      if (H.part === 0) {
        h += '<h2>Heat some ice</h2><p>You have 100 g of ice at −20 °C. The hotplate adds the <b>same amount of heat every second</b>.</p>';
        if (!H.q) return h + `<h3>1. Predict: what will the graph look like?</h3><p>Draw a line on the graph with your mouse or finger, or start with one of these.</p>${chips('sketch', H.pick, [['line', 'A straight line up'], ['jump', 'Up, then flat'], ['steps', 'Up, flat, up, flat'], ['curve', 'Up fast, then slower']])}${row(btn('data-go="1"', 'Turn on the hotplate', false, H.sketch.length < 2), btn('data-wipe="1"', 'Rub it out', true, !H.sketch.length))}`;
        if (H.run) return h + `<h3>2. Observe</h3>${fb('info', { solid: 'The ice is warming up. It is still solid.', melting: 'The ice is melting. Look at the temperature. Is it going up?', liquid: 'All the ice is gone, and the water is warming up.', boiling: 'The water is boiling. Is the temperature going up now?', gas: '' }[st.phase])}${H.dry ? '<p>This part takes a very long time, so it is sped up.</p>' : row(btn('data-fast="1"', H.fast ? 'Slow down' : 'Speed up', true))}`;
        if (H.dry) h += fb('info', `The last drop took about <b>17 minutes</b>. More than 12 of those were just boiling, and the water stayed at 100 °C the whole time. It takes over <b>five times</b> as much heat to boil water away as to warm it from 0 °C to 100 °C.`);
        h += quiz('flats', 'What was happening while the graph was flat?', [['The hotplate was off', 'It was adding heat the whole time.'], ['The water was changing state', ''], ['The thermometer was stuck', 'It started moving again later, so it works.']], 1, 'It was <b>melting</b> at 0 °C, and <b>boiling</b> at 100 °C. The hotplate kept adding heat, but the temperature didn’t go up. That is strange. Where did the heat go?');
        if (answered('flats')) h += row(btn('data-part="1"', 'Next: find out why'), H.dry ? '' : btn('data-dry="1"', 'Boil it dry', true));
        return h + row(btn('data-reheat="1"', 'Start again with new ice', true));
      }
      if (H.part === 1) {
        const speedy = answered('flat1') && answered('both') && !H.back;
        h += `<h2>Why does it go flat?</h2>`;
        if (speedy) h += '<p>Here are two windows into a pan of boiling water. One is in the water, and one is in a bubble. Both are at <b>100 °C</b>. The bars show the average speed of the particles.</p>' + quiz('same', 'Which particles are faster, on average?', [['The ones in the gas', 'Compare the two bars. Gas particles travel further before they hit something, so they can look faster.'], ['The ones in the liquid', 'Compare the two bars.'], ['Neither. They have the same average speed', '']], 2, 'They are at the <b>same temperature</b>, so they have the same average speed. During a change of state, the <b>arrangement</b> changes, not the speed.');
        else h += `<p>Now you can look inside. Slide along the graph, and watch the particles, the yellow lines and the heat meter.</p><label class="small" for="look"><b>Time on the hotplate</b></label><input type="range" id="look" min="0" max="${Math.round(QEND)}" step="4" value="${Math.round(H.look)}">${chips('jump', null, [['a', 'Ice'], ['b', 'Melting'], ['c', 'Water'], ['d', 'Boiling']])}`
          + quiz('slope', 'Go to a <b>sloping</b> part. What is the heat doing?', [['Speeding the particles up', ''], ['Making the particles bigger', 'Look at one ball. Does its size ever change?'], ['Pulling the particles apart', 'Which bar of the heat meter is growing there?']], 0, 'The particles speed up, so the <b>temperature goes up</b>.');
        if (!speedy && answered('slope')) h += quiz('flat1', 'Go to a <b>flat</b> part. What is the heat doing now?', [['Speeding the particles up', 'Then the temperature would go up. Which bar is growing on the flat part?'], ['Nothing. It is wasted', 'The heat meter shows where it goes.'], ['Pulling the particles away from each other', '']], 2, 'It takes energy to break free from the attraction. All the heat goes into that, so the particles <b>don’t speed up</b>, and the temperature stays the same.');
        if (!speedy && answered('flat1')) h += '<p class="small"><b>Think of it like this:</b> before your family can drive home from camping, everyone has to pull the tents apart. You all work hard, but the car hasn’t moved yet.</p>' + quiz('both', 'Stop halfway along the first flat part. What is in the beaker?', [['Only ice', 'Look at the beaker. Is there any liquid?'], ['Ice and water together', ''], ['Something halfway between ice and water', 'Each particle is either held in place, or it is sliding.']], 1, 'Ice and water, both at <b>0 °C</b>. That is why a drink with ice in it stays at about 0 °C until the ice is gone.');
        if (speedy && answered('same')) h += row(btn('data-part="2"', 'Next: cool it down'), btn('data-back="1"', 'Go back to the slider', true));
        if (H.back) h += row(btn('data-back="1"', 'Back to the last question', true)); return h;
      }
      h += '<h2>Cool it back down</h2><p>This is 100 g of water at 60 °C. It goes into a very cold freezer, which takes out the <b>same amount of heat every second</b>.</p>';
      if (!H.cool) return h + `<h3>Predict: when will it freeze?</h3>${chips('guess', H.guess, [['low', 'At −20 °C'], ['zero', 'At 0 °C, the same as its melting point'], ['any', 'As soon as it gets cold'], ['ten', 'At 10 °C']], { stack: true })}${row(btn('data-cool="1"', 'Put it in the freezer', false, !H.guess))}`;
      if (H.coolRun) return h + fb('info', { liquid: 'The water is cooling down. Its particles are slowing down.', melting: 'It is freezing. Watch the particles find a place.', solid: 'It is all ice now, and it is getting colder.' }[st.phase] || '');
      h += fb(H.guess === 'zero' ? 'good' : 'info', `${H.guess === 'zero' ? 'You predicted it.' : 'Not what you predicted, and that is useful.'} It froze at <b>0 °C</b>, the same temperature that ice melts at. For any pure substance, the freezing point and the melting point are the same.`);
      h += quiz('freeze', 'The graph went flat again. Why?', [['The freezer stopped working', 'It took out heat the whole time.'], ['The particles were coming together, and that gives out heat', ''], ['The particles had stopped moving', 'Even in ice, they are still jiggling.']], 1, 'It is melting backwards. As the attraction pulls the particles into place, energy is given out. That heat has to leave before the ice can get any colder.');
      if (answered('freeze')) h += S.finished('you can explain a heating curve and a cooling curve', '<b>Slope:</b> the particles are speeding up or slowing down. <b>Flat:</b> they are pulling apart or coming together.') + row(btn('data-mode="predict"', 'Next: predict and test'));
      return h;
    },
    down(x, y) { if (H.part || H.q) return false; const g = graphBox(); if (x < g.x - 10 || x > g.x + g.w + 10 || y < g.y - 10 || y > g.y + g.h + 10) return false; H.pen = true; H.sketch = []; H.pick = null; this.dragTo(x, y); return true; },
    dragTo(x, y) { if (!H.pen) return; const g = graphBox(), px = clamp((x - g.x) / g.w, 0, 1) * g.x1, py = clamp(g.y0 + (g.y + g.h - y) / g.h * (g.y1 - g.y0), g.y0, g.y1), last = H.sketch[H.sketch.length - 1]; if (!last || px > last[0] + 0.02) H.sketch.push([px, py]); },
    up() { H.pen = false; },
    input(el) { if (el.id === 'look') H.look = +el.value; },
    click(d) {
      onQuiz(d);
      if (d.part !== undefined) { H.part = +d.part; H.run = H.coolRun = false; H.box = newWater(); if (H.part) show('particles', 'pulls', 'meter'); }
      if (d.sketch) { H.pick = d.sketch; H.sketch = SHAPES[d.sketch].slice(); } if (d.wipe) { H.sketch = []; H.pick = null; } if (d.go && H.sketch.length > 1) H.run = true; if (d.go) H.q = 0.1;
      if (d.fast) H.fast = !H.fast; if (d.dry) { H.dry = true; H.run = true; } if (d.reheat) { Object.assign(H, { q: 0, run: false, dry: false, done: false, fast: false, sketch: [], pick: null, box: newWater() }); forget('flats'); }
      if (d.jump) H.look = { a: QA / 2, b: (QA + QB) / 2, c: (QB + QC) / 2, d: QC + 180 }[d.jump]; if (d.back) H.back = !H.back;
      if (d.guess) H.guess = d.guess; if (d.cool && H.guess) { H.coolRun = true; H.cool = 0.1; H.box = newWater(); } if (d.again) { Object.assign(H, { cool: 0, guess: null, coolRun: false }); forget('freeze'); }
    },
  };
  const avg = {};
  function speeds() { // the average speed is measured from the particles on the screen
    D.begin(); [['liquid', 270, 'water at 100 °C'], ['gas', 730, 'steam at 100 °C']].forEach(([s, x, label]) => {
      const b = D.zoom('sp', x, 260, 175, s, 100, COL.water, { label, n: s === 'gas' ? 12 : 0, pulls: S.on('pulls') ? 1 : 0 }), v = Math.sqrt(b.meanSquare()); avg[s] = avg[s] === undefined ? M.speed(100) * Math.SQRT2 : avg[s] + (v - avg[s]) * 0.006;
      S.box(x - 150, 510, 300, 30, 8, 'rgba(255,255,255,.12)'); S.box(x - 150, 510, Math.min(300, avg[s] * 1.75), 30, 8, '#ff9a5a'); S.text('average speed', x, 565, 18, '#fff'); }); title('Same temperature, different state');
  }

  // ---- 4. Predict and test ----------------------------------------------------------------------------------------------
  const predict = window.Poe.predict({ title: 'What did you find out?', next: ['Next: how strong is the pull?', 'pull'], done: ['you explained seven everyday surprises', 'Each time, the particles stayed the same. Only their <b>speed</b> and <b>spacing</b> changed.'], rounds: window.StatesRounds });

  // ---- 5. How strong is the pull? ------------------------------------------------------------------------------------------
  const LIST = ['oxygen', 'ethanol', 'water', 'gallium', 'copper'], PLACES = [[20, 'A classroom'], [35, 'A hot day, or your closed hand'], [90, 'A cup of very hot tea'], [-200, 'A crater on the Moon that never gets sunlight']], STATES = ['solid', 'liquid', 'gas'];
  const newPull = () => P.water({ x0: 0, x1: 440, y0: 0, y1: 400, r: 12, speed: 40, seed: 4, tight: true });
  const G = { part: pickPart('pull', 2), e: 3, T: -190, log: {}, box: newPull(), i: 0, say: {}, msg: null, ok: false, end: false };
  const strength = {
    draw(dt) {
      D.begin();
      if (G.part === 0) {
        const s = M.pullState(G.e, G.T), b = G.box; b.set(s === 'solid' ? 1 : 0, s === 'gas' ? 1 : 0); b.speed = M.speed(clamp(G.T / 4, -90, 200)); b.step(dt * pace); S.box(274, 84, 452, 412, 12, '#0a1522'); S.ctx.save(); S.ctx.translate(280, 90); D.balls(b, COL.other); D.pulls(b, 0.35 + G.e * 0.32); S.ctx.restore(); S.ctx.strokeStyle = 'rgba(255,255,255,.7)'; S.ctx.lineWidth = 4; S.ctx.beginPath(); S.ctx.roundRect(274, 84, 452, 412, 12); S.ctx.stroke();
        D.thermometer(200, 110, 470, G.T, -200, 800); chip(deg(G.T), 130, 130, { size: 24 }); chip(s, 500, 530, { size: 28, col: { solid: '#3f6fb0', liquid: '#2b8a7e', gas: '#a35a2a' }[s] }); S.text('Pull', 850, 130, 22, '#fff'); for (let i = 0; i < 5; i++) S.box(815, 380 - i * 48, 70, 38, 7, i < G.e ? '#ffe39a' : 'rgba(255,255,255,.1)'); title('An imaginary substance');
      } else {
        const [T, place] = PLACES[G.i]; LIST.forEach((k, i) => { const x = 104 + i * 198, s = M.SUBS[k], st = M.stateAt(k, T), col = { oxygen: COL.air, ethanol: COL.other, water: COL.water, gallium: '#aebccb', copper: COL.copper }[k]; if (G.ok || G.end) D.zoom('pl' + k, x, 300, 88, st, clamp(T, -90, 100), col, { pulls: S.on('pulls') ? 1 : 0 }); else { S.dot(x, 300, 88, '#0a1522'); S.text('?', x, 302, 70, 'rgba(255,255,255,.35)', 'center', 800); } S.text(s.name, x, 170, 23, '#fff', 'center', 800); if (G.ok) S.text(st, x, 412, 24, D.GOLD, 'center', 800); S.text(`melts at ${deg(s.m)}`, x, 456, 16, '#cfe0ec'); S.text(`boils at ${deg(s.b)}`, x, 482, 16, '#cfe0ec'); });
        chip(`${place}: ${deg(T)}`, 500, 100, { size: 26 }); title('Solid, liquid or gas?');
      }
    },
    side() {
      let h = parts(G.part, ['Change the pull', 'Which state?']);
      if (G.part === 0) {
        const got = [1, 3, 5].filter(e => G.log[e]).length;
        h += `<h2>Change the pull</h2><p>In real life you can’t change how strongly particles attract each other. Every substance has its own strength. Here you can, to see what it does.</p><label for="pull"><b>Strength of the pull: ${G.e}</b></label><input type="range" id="pull" min="1" max="5" step="1" value="${G.e}"><label for="temp"><b>Temperature</b></label><input type="range" id="temp" min="-200" max="800" step="10" value="${G.T}">
          <h3>Find the melting point for a pull of 1, 3 and 5</h3><p>Start cold, then warm it up slowly until it melts.</p><table class="t"><tr><th>Pull</th><th>It melts at</th></tr>${[1, 2, 3, 4, 5].map(e => `<tr><td>${e}${e % 2 ? '' : ' (extra)'}</td><td>${G.log[e] ? deg(M.pullPoints(e).m) : '?'}</td></tr>`).join('')}</table>`;
        if (got === 3) h += quiz('trend', 'What does a stronger pull do?', [['The melting point goes up', ''], ['The melting point goes down', 'Compare your results for 1 and 5.'], ['Nothing', 'Compare your results for 1 and 5.']], 0, 'With a stronger pull, particles need <b>more energy</b> to break free. So the substance has to be hotter before it melts. The pull in copper is very strong. The pull in oxygen is very weak.');
        if (answered('trend')) h += quiz('weak', 'You heat a solid until it is a gas. What happens to the pull between its particles?', [['Heat makes it weaker', 'Did the <b>Pull</b> bar change when you moved the temperature slider?'], ['It is just as strong, but the particles are too fast and too far apart for it to hold them', ''], ['Heat destroys it', 'Then the gas could never turn back into a liquid. But it does, when you cool it.']], 1, 'The pull belongs to the substance, and heat doesn’t change it. Cool the gas down, and the same pull brings the particles back together.');
        if (answered('weak')) h += row(btn('data-part="1"', 'Next: which state?')); return h;
      }
      if (G.end) return h + '<h2>Which state?</h2>' + S.finished('you can find the state of anything, at any temperature', '“Oxygen is a gas” is only true if it is warm enough. To find the state, compare the temperature with the melting point and the boiling point.') + row(btn('data-mode="curves"', 'Next: mystery curves'));
      const [T, place] = PLACES[G.i], all = LIST.every(k => G.say[k]);
      h += `<p class="small muted">Place ${G.i + 1} of ${PLACES.length}</p><h2>${place}: ${deg(T)}</h2><p>What state is each substance in? The melting and boiling points are in the picture.</p><details class="small"><summary>Show me how</summary><p>Ask two questions. Has it reached its melting point? If not, it is a <b>solid</b>. Has it reached its boiling point? If so, it is a <b>gas</b>. In between, it is a <b>liquid</b>.</p><p><b>Example:</b> mercury melts at −39 °C and boils at 357 °C. A classroom at 20 °C is between them, so mercury is a liquid there.</p><p>Be careful with negative numbers: −200 °C is <b>colder</b> than −183 °C.</p></details><table class="t">${LIST.map(k => { const s = M.stateAt(k, T), bad = G.msg && G.say[k] !== s; return `<tr><td>${M.SUBS[k].name}</td><td class="${G.ok ? 'yes' : bad ? 'no' : ''}">${G.ok ? '✓ ' + s : `<select data-say="${k}" id="say${k}" aria-label="State of ${M.SUBS[k].name}"><option value="">choose</option>${STATES.map(x => `<option ${G.say[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>${bad ? ' ✗' : ''}`}</td></tr>`; }).join('')}</table>`;
      if (!G.ok) return h + row(btn('data-check="1"', 'Check', false, !all)) + (G.msg ? fb('bad', 'Look again at the ones with a ✗. Is that place hotter or colder than the melting point? What about the boiling point?') : '');
      return h + fb('good', ['Two of these are liquids, one is a gas, and two are solids.', 'Only <b>gallium</b> changed. It is a metal that melts at 30 °C, so it melts in your hand.', '<b>Ethanol</b> is a gas now. It boils before water does, and that is how it can be separated from water by distilling.', 'Even <b>oxygen</b> is a liquid here. Everything else is frozen solid.'][G.i]) + row(btn('data-nextplace="1"', G.i < PLACES.length - 1 ? 'Next place' : 'Finish'));
    },
    input(el) {
      if (el.id === 'pull' || el.id === 'temp') { const was = G.T; if (el.id === 'pull') G.e = +el.value; else G.T = +el.value; const m = M.pullPoints(G.e).m; if (el.id === 'temp' && was < m && G.T >= m && !G.log[G.e]) { G.log[G.e] = true; } }
      if (el.dataset.say) { G.say[el.dataset.say] = el.value || null; G.msg = null; S.render(); }
    },
    click(d) {
      onQuiz(d); if (d.part !== undefined) G.part = +d.part; if (d.check) { if (LIST.every(k => G.say[k] === M.stateAt(k, PLACES[G.i][0]))) G.ok = true; else G.msg = true; }
      if (d.nextplace) { if (G.i < PLACES.length - 1) { G.i++; Object.assign(G, { say: {}, ok: false, msg: null }); } else G.end = true; } if (d.again) Object.assign(G, { i: 0, say: {}, ok: false, msg: null, end: false });
    },
  };

  // ---- 6. Mystery curves ------------------------------------------------------------------------------------------------------
  const TABLE = ['oxygen', 'ethanol', 'mercury', 'water', 'gallium', 'naphthalene', 'copper'], NAMES = ['Mystery A', 'Mystery B', 'Mystery C', 'Mystery D'];
  const C = { i: 0, m: '', b: '', mOK: false, bOK: false, msg: null, name: null, end: false, judge: {}, checked: false };
  const JUDGE = [['Why you can squash a gas', 'yes'], ['What colour the particles really are', 'no'], ['Why the temperature stays the same while ice melts', 'yes'], ['How tiny the particles really are', 'no'], ['Why liquids flow', 'yes'], ['That real particles aren’t smooth, round balls', 'no']];
  const ASK = [
    ['What are the particles doing at <b>C</b>?', [['Jiggling on the spot, faster and faster', 'It has already melted by then.'], ['Sliding past each other, faster and faster', ''], ['Breaking away from the liquid', 'The graph would be flat.']], 1, 'It is a liquid between B and D. The temperature is going up, so the particles are speeding up.'],
    ['This one is <b>cooling</b>. What is happening at <b>B</b>?', [['The liquid is freezing', 'That is the other flat part. Which state is it in at A?'], ['The gas is turning into a liquid', ''], ['The solid is melting', 'It is being cooled, so it can’t melt.']], 1, 'It is <b>condensing</b>. The attraction pulls the gas particles together, and heat is given out.'],
    ['What is in the container at <b>B</b>?', [['Only solid', 'The solid had started to change by then.'], ['Only liquid', 'It is all liquid when the graph starts to go up again.'], ['Solid and liquid together', '']], 2, 'It is melting, so both are there. Mercury is the only metal that is a liquid in a classroom.'],
  ];
  const cases = i => M.CURVES[i], pts = M.CURVES.map(c => M.curve(c));
  function letters(c) { const k = M.corners(c.key, c.from).map(q => Math.min(q, c.stop)), e = [0, ...k, c.stop].filter((q, i, a) => !i || q > a[i - 1] + 0.5), mids = e.slice(1).map((q, i) => (q + e[i]) / 2).map(q => [c.dir > 0 ? q : c.stop - q, M.heat(c.key, c.from, q).T]); return c.dir > 0 ? mids : mids.reverse(); }
  const CHOC = [[0, 5], [20, 18], [34, 26], [48, 30], [66, 33.5], [80, 38], [100, 52]];
  const curves = {
    draw() {
      D.begin();
      if (C.end) { D.zoom('j1', 180, 320, 140, 'solid', 0, COL.other, { label: 'solid' }); D.zoom('j2', 500, 320, 140, 'liquid', 50, COL.other, { label: 'liquid' }); D.zoom('j3', 820, 320, 140, 'gas', 100, COL.other, { label: 'gas' }); title('How good is our model?'); return; }
      if (C.i === 3) { D.graph({ x: 110, y: 110, w: 850, h: 440, x1: 100, y0: 0, y1: 60, yStep: 5, every: 2, from: 0, xLabel: 'Time (heating steadily)' }, [{ pts: CHOC, col: '#c98a5a', w: 6 }]); title(answered('choc') ? 'Mystery D: chocolate' : 'Mystery D'); return; }
      const c = cases(C.i), g = D.graph({ x: 110, y: 110, w: 850, h: 440, x1: c.stop, y0: c.ymin, y1: c.ymax, yStep: c.step, every: 1, from: 0, xLabel: c.dir > 0 ? 'Time (heating steadily)' : 'Time (cooling steadily)' }, [{ pts: pts[C.i], col: c.dir > 0 ? '#ff8a4c' : '#79b8f2', w: 5 }]);
      letters(c).forEach(([x, T], i) => { const X = g.X(x), Y = g.Y(T); S.dot(X, Y, 16, '#fff'); S.text('ABCDE'[i], X, Y + 1, 18, '#23313d', 'center', 800); }); title(C.name === c.key ? `${NAMES[C.i]}: ${M.SUBS[c.key].name.toLowerCase()}` : NAMES[C.i]);
    },
    side() {
      const data = `<table class="t"><tr><th>Substance</th><th>Melts at</th><th>Boils at</th></tr>${TABLE.map(k => `<tr><td>${M.SUBS[k].name}</td><td>${deg(M.SUBS[k].m)}</td><td>${deg(M.SUBS[k].b)}</td></tr>`).join('')}</table>`;
      if (C.end) {
        let h = '<h2>How good is our model?</h2><p>A model is a simple way to show something real. It is useful, but it is never perfect. Can the particle model explain each of these, or does it leave it out?</p>';
        h += `<table class="t">${JUDGE.map(([t, a], i) => `<tr><td>${t}</td><td class="${C.checked ? (C.judge[i] === a ? 'yes' : 'no') : ''}"><select data-judge="${i}" id="judge${i}" aria-label="${t}"><option value="">choose</option><option value="yes" ${C.judge[i] === 'yes' ? 'selected' : ''}>explains it</option><option value="no" ${C.judge[i] === 'no' ? 'selected' : ''}>leaves it out</option></select></td></tr>`).join('')}</table>`;
        const right = JUDGE.every(([, a], i) => C.judge[i] === a); if (!C.checked) return h + row(btn('data-judged="1"', 'Check', false, JUDGE.some((_, i) => !C.judge[i])));
        if (!right) return h + fb('bad', 'Look again at the yellow ones. Did you use the model to <b>explain</b> it, or is it something that the picture gets wrong?');
        return h + S.finished('you finished the States of Matter Lab', 'You tested real things, built a model, used it to explain new things, and found its limits. That is what scientists do.');
      }
      if (C.i === 3) return `<p class="small muted">Curve 4 of 4</p><h2>${NAMES[3]}</h2><p>This one was heated steadily too, and it did melt. But something is different about its graph.</p>` + quiz('choc', 'It has no flat part. What could that mean?', [['It didn’t melt', 'It did. It was runny by the end.'], ['It is a mixture, so its parts melt at different temperatures', ''], ['Somebody turned the heat off', 'The temperature went up the whole time.']], 1, 'It is <b>chocolate</b>, from the start of this lab. Chocolate is a mixture of different fats, sugar and cocoa, so it gets soft over a <b>range</b> of temperatures. Only a <b>pure</b> substance has a sharp melting point. Chemists use this to test if something is pure.') + (answered('choc') ? row(btn('data-tojudge="1"', 'Last step: judge the model')) : '');
      const c = cases(C.i), heatUp = c.dir > 0; let h = `<p class="small muted">Curve ${C.i + 1} of 4</p><h2>${NAMES[C.i]}</h2><p>${heatUp ? 'A pure solid was <b>heated</b> steadily.' : 'A pure gas was <b>cooled</b> steadily.'} Read the graph to find out what it is.</p>`;
      const inp = (id, val, ok, label) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" class="${ok ? 'ok' : ''}" value="${val.replace(/"/g, '')}" ${ok ? 'disabled' : ''}> °C</div>`;
      h += inp('cm', C.m, C.mOK, heatUp ? 'Melting point' : 'Freezing point') + inp('cb', C.b, C.bOK, heatUp ? 'Boiling point' : 'Condensing point (same as its boiling point)');
      if (!(C.mOK && C.bOK)) return h + row(btn('data-read="1"', 'Check')) + (C.msg ? fb('bad', C.msg) : '') + '<p class="small muted">Find the flat parts, and read across to the temperature. Being within 10 °C is fine.</p>';
      h += `<h3>Which substance is it?</h3>${data}${chips('name', C.name, TABLE.map(k => [k, M.SUBS[k].name]))}`; if (C.name && C.name !== c.key) h += fb('bad', 'Compare <b>both</b> of your temperatures with the table.');
      if (C.name === c.key) { h += fb('good', `Yes, it is <b>${M.SUBS[c.key].name.toLowerCase()}</b>.`) + quiz('sec' + C.i, ...ASK[C.i]); if (answered('sec' + C.i)) h += row(btn('data-nextcurve="1"', 'Next curve')); } return h;
    },
    input(el) { if (el.id === 'cm') C.m = el.value; if (el.id === 'cb') C.b = el.value; if (el.dataset.judge !== undefined) { C.judge[+el.dataset.judge] = el.value || null; C.checked = false; S.render(); } },
    click(d) {
      onQuiz(d); const clear = { m: '', b: '', mOK: false, bOK: false, msg: null, name: null };
      if (d.read) { const s = M.SUBS[cases(C.i).key], num = t => parseFloat(t.replace(/[−–]/g, '-').replace(/\s/g, '')), m = num(C.m), b = num(C.b), tol = 10; C.mOK = Math.abs(m - s.m) <= tol; C.bOK = Math.abs(b - s.b) <= (cases(C.i).step > 20 ? 20 : tol); const bad = !C.mOK ? [m, s.m, s.b] : [b, s.b, s.m];
        C.msg = C.mOK && C.bOK ? null : Number.isNaN(bad[0]) ? 'Type a number in each box.' : Math.abs(bad[0] - bad[2]) <= 12 ? 'You have found a flat part, but it is the other one. Which state change happens at the lower temperature?' : Math.abs(bad[0] + bad[1]) <= tol ? 'Is that number above zero or below zero?' : `Look at the ${!C.mOK ? 'lower' : 'higher'} flat part again. What temperature is it level with?`; }
      if (d.name) C.name = d.name; if (d.nextcurve) { C.i++; Object.assign(C, clear); } if (d.tojudge) C.end = true; if (d.judged) C.checked = true;
      if (d.again) { Object.assign(C, clear, { i: 0, end: false, judge: {}, checked: false }); forget('sec0', 'sec1', 'sec2', 'choc'); }
    },
  };

  // ---- the page: drawing on the graph as well as clicks --------------------------------------------------------------------------
  if (H.part) window.addEventListener('DOMContentLoaded', () => show('particles', 'pulls', 'meter'));
  const modes = { start: window.Lesson.tab(intro, ['Start: squash it', 'data-mode="squash"']), squash, build, heat, predict, pull: strength, curves };
  S.start({ modes });
  const cv = document.getElementById('stage'), at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; }, now = () => modes[S.mode];
  cv.addEventListener('pointerdown', e => { if (!S.started || !now().down) return; if (now().down(...at(e))) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* not needed */ } } });
  cv.addEventListener('pointermove', e => { if (now().dragTo) now().dragTo(...at(e)); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { if (now().up) { now().up(); S.render(); } }));
  cv.addEventListener('touchstart', e => { if (S.started && S.mode === 'heat' && !H.part && !H.q && e.cancelable) e.preventDefault(); }, { passive: false });
  window.StatesApp = { H, B, K, G, C, S };
})();
