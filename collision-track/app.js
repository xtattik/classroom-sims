// Collision Track: the page. Walkthrough, crash lab, predictions, classifying collisions, calculations.
(function () {
  'use strict';
  const M = window.CollisionModel, G = window.Stage, D = window.CollisionDraw, P = window.Poe, Les = window.Lesson, { chips, fb, btn, row } = P, { COL, TC, T, scene, make, boom } = D;
  const { text } = G, f = v => +v.toFixed(2);
  const head = t => text(t, 500, 30, 24, COL.GOLD, 'center', 800);
  const loop = t => Math.min(T, t % (T + 1.5));
  const all = { velocity: true, momentum: true, energy: true };

  // ---- walkthrough ----------------------------------------------------------------------------
  const fig = (s, o, title) => (g, t) => { scene(s, loop(t), o); head(title); };
  const steps = [
    { t: 'Momentum: how hard to stop', p: '<p><b>Momentum</b> is mass × velocity.</p><p><code>p = mv</code>, in kg m/s.</p><p>A heavy thing is hard to stop, and so is a fast thing. Momentum counts both.</p><p>It has a <b>direction</b>. To the right is positive and to the left is negative.</p>', fig: fig(make(3, 2, 1, -3, 0), { velocity: true, momentum: true }, 'right is positive, left is negative'), ask: ['A 2 kg cart moves left at 3 m/s. Its momentum is…', ['6 kg m/s', '−6 kg m/s', '5 kg m/s'], 1, 'Mass × velocity, and left makes the velocity negative.'] },
    { t: 'The total never changes', p: '<p>In a collision, each cart pushes on the other: <b>equal</b> size, <b>opposite</b> ways, for the <b>same time</b> (Newton\'s third law).</p><p>So whatever momentum one loses, the other gains.</p><p><b>Think of it like this:</b> you tap your card to pay a friend $5. Your balance drops and theirs rises, but the total between you is the same.</p><p>This holds when nothing outside, such as friction or a hand, pushes on the carts.</p>', fig: fig(make(2, 4, 3, -1, 1), { velocity: true, momentum: true, forces: true }, 'watch the green total'), ask: ['Cart 1 loses 8 kg m/s in a collision. Cart 2…', ['gains 8 kg m/s', 'also loses 8 kg m/s', 'gains less than 8, because some is used up'], 0, 'Momentum is passed across, never used up.'] },
    { t: 'Kinetic energy can go missing', p: '<p><b>Kinetic energy</b> is the energy of movement.</p><p><code>K = ½mv²</code>, in joules. It has no direction, so it is never negative.</p><p>In most collisions, some of it turns into <b>sound, heat and dents</b>. The energy still exists, but the carts no longer have it as movement.</p>', fig: fig(make(2, 5, 2, 0, 0), all, 'the total momentum stays, kinetic energy drops'), ask: ['Two carts crash and stick. What is kept the same?', ['Momentum and kinetic energy', 'Momentum only', 'Kinetic energy only'], 1, 'Total momentum is kept. Some kinetic energy becomes sound, heat and deformation.'] },
    { t: 'Elastic or inelastic?', p: '<ul><li><b>Elastic</b>: the total kinetic energy after equals the total before.</li><li><b>Inelastic</b>: some kinetic energy has changed into other forms.</li><li><b>Perfectly inelastic</b>: the objects stick together. This loses the most.</li></ul><p><b>Think of it like this:</b> a superball gets back almost to your hand, a tennis ball less, and a lump of Blu Tack not at all.</p><p>Very few real collisions are perfectly elastic. Billiard balls and magnetic bumpers come close.</p>', fig: fig(make(2, 4, 1, 0, 0.5), all, 'they bounce apart, but energy is still lost'), ask: ['Two cars bounce apart after a crash. Was it elastic?', ['Yes, because they bounced', 'No collision that bounces can be elastic', 'You cannot tell without comparing kinetic energy'], 2, 'Bouncing is not enough. Add up the kinetic energy before and after.'] },
  ];

  // ---- 1. crash lab ----------------------------------------------------------------------------
  const E = { m1: 2, u1: 4, m2: 2, u2: 0, e: 1, E: 24, spring: false, t: 0, run: false, got: {} };
  const PRE = [['Equal carts', 2, 4, 2, 0, 1], ['Truck hits car', 6, 4, 2, 0, 0], ['Small hits big', 1, 4, 6, 0, 1], ['Head-on', 3, 3, 3, -3, 0], ['Rear-ender', 2, 5, 3, 1, 0.5]];
  const cur = () => (E.spring ? boom(E.m1, E.m2, E.E) : make(E.m1, E.u1, E.m2, E.u2, E.e));
  const done = () => E.t >= T;
  const GOALS = [
    ['stop', 'Make <b>cart 1 stop dead</b> while cart 2 moves off.', s => !s.spring && Math.abs(s.v1) < 0.005 && s.v2 > 0, 'Equal masses in an elastic collision swap velocities. Newton\'s cradle and billiard shots use this.'],
    ['back', 'Make <b>cart 1 bounce backwards</b>.', s => !s.spring && s.v1 < -0.005 && s.u1 > 0, 'Its momentum is now negative, so cart 2 gained more than cart 1 started with.'],
    ['dead', 'Make <b>both carts stop dead</b> after both were moving.', s => !s.spring && s.u1 !== 0 && s.u2 !== 0 && Math.abs(s.v1) < 0.005 && Math.abs(s.v2) < 0.005, 'Their momenta were equal and opposite, so the total was zero all along. All the kinetic energy changed form.'],
    ['lossy', 'Make a collision where they <b>bounce apart but still lose energy</b>.', s => !s.spring && s.e > 0.05 && s.e < 0.95 && s.v2 - s.v1 > 0.005, 'Bouncing does not mean elastic.'],
  ];
  const check = () => { const s = cur(); let news = false; if (s.hit && done()) GOALS.forEach(([k, , met]) => { if (!E.got[k] && met(s)) { E.got[k] = true; news = true; } }); return news; };
  const readout = () => {
    const s = cur(), p0 = M.momentum(s.m1, s.u1, s.m2, s.u2), K0 = M.kinetic(s.m1, s.u1, s.m2, s.u2);
    if (!s.hit) return 'With these velocities the carts <b>never meet</b>. Cart 1 must be faster to the right than cart 2.';
    if (E.t < TC) return `<b>Before the hit</b><br>Total momentum ${f(p0)} kg m/s. Kinetic energy ${f(K0)} J.<br>Predict first: which way will each cart go?`;
    const p = M.momentum(s.m1, s.v1, s.m2, s.v2), K = M.kinetic(s.m1, s.v1, s.m2, s.v2), kind = M.classify(s.m1, s.u1, s.m2, s.u2, s.v1, s.v2);
    const verdict = s.spring ? 'The spring\'s stored energy became kinetic energy.' : kind === 'elastic' ? '<b>Elastic</b>: no kinetic energy lost.' : `<b>${kind === 'stick' ? 'Perfectly inelastic' : 'Inelastic'}</b>: ${f(K0 - K)} J changed into heat, sound and dents.`;
    return `<b>After the ${s.spring ? 'push' : 'hit'}</b><br>Cart 1 ${f(s.v1)} m/s, cart 2 ${f(s.v2)} m/s.<br>Momentum: ${f(p0)} before, ${f(p)} after.<br>Kinetic energy: ${f(K0)} J before, ${f(K)} J after.<br>${verdict}`;
  };
  const put = () => { const el = document.getElementById('eSay'); if (el) el.innerHTML = readout(); };
  const slide = (id, label, v, min, max, step, unit) => `<label class="slide">${label}: <b id="${id}v">${v}${unit}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const UNIT = { m1: ' kg', u1: ' m/s', m2: ' kg', u2: ' m/s', e: '', E: ' J' };
  const bounce = e => (e > 0.95 ? 'fully springy' : e < 0.05 ? 'sticks' : `${Math.round(e * 100)}% of the closing speed`);
  const restart = () => { E.t = 0; E.run = false; };
  const explore = {
    draw(dt) {
      if (E.run) { const before = E.t < TC; E.t = Math.min(T, E.t + dt); if (before && E.t >= TC) put(); if (done()) { E.run = false; check(); G.render(); } }
      scene(cur(), E.t, { velocity: G.on('velocity'), momentum: G.on('momentum'), energy: G.on('energy'), forces: G.on('forces') });
      head(E.t >= TC ? (E.spring ? 'after the push' : cur().hit ? 'after the hit' : 'they never meet') : E.spring ? 'two carts held together by a squashed spring' : E.run ? 'here they come' : 'press Run to crash them');
    },
    side() {
      const kind = `<h3>Kind of event</h3>${chips('kind', E.spring ? 1 : 0, [[0, 'Collision'], [1, 'Spring apart']])}`;
      const sliders = E.spring
        ? slide('m1', 'Mass of cart 1', E.m1, 1, 8, 1, ' kg') + slide('m2', 'Mass of cart 2', E.m2, 1, 8, 1, ' kg') + slide('E', 'Energy stored in the spring', E.E, 4, 60, 4, ' J')
        : `<h3>Try one</h3>${chips('pre', '', PRE.map((p, i) => [i, p[0]]))}${slide('m1', 'Mass of cart 1', E.m1, 1, 8, 1, ' kg')}${slide('u1', 'Velocity of cart 1', E.u1, -4, 6, 1, ' m/s')}${slide('m2', 'Mass of cart 2', E.m2, 1, 8, 1, ' kg')}${slide('u2', 'Velocity of cart 2', E.u2, -6, 4, 1, ' m/s')}<label class="slide">Bumpers: <b id="ev">${bounce(E.e)}</b><input type="range" id="e" min="0" max="1" step="0.1" value="${E.e}" aria-label="Bounciness"></label>`;
      return `<h2>Crash lab</h2><p>Set up the carts, then run. Turn on <b>Momentum bars</b> and <b>Energy bar</b> under the picture.</p>${kind}${sliders}${row(btn('data-play="1"', E.run ? 'Pause' : done() ? 'Run again' : 'Run'), btn('data-reset="1"', 'Reset', true))}<div class="fb info" id="eSay">${readout()}</div><h3>Can you do these?</h3>${GOALS.map(([k, t, , why]) => `<div class="goal ${E.got[k] ? 'done' : ''}">${E.got[k] ? '✓ ' : ''}${t}${E.got[k] ? `<br><span class="small">${why}</span>` : ''}</div>`).join('')}${GOALS.every(x => E.got[x[0]]) ? G.finished('you did all four', 'Total momentum stayed the same every time. Kinetic energy did not.') : ''}`;
    },
    input(el) { E[el.id] = +el.value; restart(); const l = document.getElementById(el.id + 'v'); if (l) l.textContent = el.id === 'e' ? bounce(E.e) : el.value + UNIT[el.id]; put(); },
    click(d) {
      if (d.kind !== undefined) { E.spring = d.kind === '1'; restart(); }
      if (d.pre !== undefined) { const [, m1, u1, m2, u2, e] = PRE[+d.pre]; Object.assign(E, { m1, u1, m2, u2, e }); restart(); }
      if (d.play) { if (done()) E.t = 0; E.run = !E.run; }
      if (d.reset) restart();
      if (d.again) { E.got = {}; Object.assign(E, { m1: 2, u1: 4, m2: 2, u2: 0, e: 1, spring: false }); restart(); }
    },
  };

  // ---- 2. what happens? ------------------------------------------------------------------------
  // Before a right answer the carts wait at the start; after it, the collision plays.
  const watch = (s, extra) => (g, st) => scene(s, st.ok ? Math.min(T, st.t) : 0, Object.assign({ velocity: true, momentum: st.ok, forces: st.ok }, st.ok ? extra : null));
  const cases = [
    { title: 'A straight swap', story: 'A cart rolls into an identical cart that is at rest. The bumpers are fully springy (elastic).', ask: 'What happens?',
      options: [['Cart 1 stops and cart 2 moves off at the same speed', 'Yes. All of the momentum and kinetic energy passes to cart 2.', true], ['Both move off at half the speed', 'That keeps momentum, but it loses half the kinetic energy. That happens when they stick.'], ['Cart 1 bounces back and cart 2 stays still', 'Then the total momentum would point the other way.']],
      draw: watch(make(3, 4, 3, 0, 1), { energy: true }) },
    { title: 'Truck meets car', story: 'A 6 kg "truck" cart runs into a 2 kg "car" cart that is at rest.', ask: 'During the hit, which gets the bigger force?',
      options: [['The car', 'The car changes its velocity more, but that is because it has less mass.'], ['The truck', 'Feeling more damaging is not the same as pushing harder.'], ['Both get the same size of force', 'Yes. Newton\'s third law. The same force changes the light cart\'s velocity three times as much.', true]],
      draw: watch(make(6, 4, 2, 0, 0)) },
    { title: 'Stuck together', story: 'A 2 kg cart at 6 m/s hits a 4 kg cart at rest, and they stick.', ask: 'How fast do they move together?',
      options: [['6 m/s', 'Now 6 kg would be moving at 6 m/s, which is three times the momentum you started with.'], ['3 m/s', 'Halving would be right for equal masses. Here the total mass is three times cart 1.'], ['2 m/s', 'Yes. The same 12 kg m/s is now shared by 6 kg.', true]],
      draw: watch(make(2, 6, 4, 0, 0), { energy: true }) },
    { title: 'Small against big', story: 'A light 1 kg cart hits a heavy 8 kg cart at rest. The bumpers are elastic.', ask: 'What does the light cart do?',
      options: [['Stops', 'That happens when the masses are equal.'], ['Bounces back, nearly as fast as it came', 'Yes. It keeps most of the kinetic energy. The heavy cart takes even more momentum than the light one started with.', true], ['Pushes on forwards', 'A light object cannot carry on through a much heavier one in an elastic hit.']],
      draw: watch(make(1, 5, 8, 0, 1)) },
    { title: 'Head-on', story: 'A 2 kg cart moving right at 3 m/s and a 2 kg cart moving left at 3 m/s stick together.', ask: 'What is the total momentum, and what happens?',
      options: [['12 kg m/s, and they carry on moving', 'Momentum has direction. +6 and −6 do not add to 12.'], ['Zero, and both stop', 'Yes. +6 and −6 make zero, before and after. All the kinetic energy changes form.', true], ['Zero before, so momentum was not conserved', 'It was zero before and it is zero after. It is conserved.']],
      draw: watch(make(2, 3, 2, -3, 0), { energy: true }) },
    { title: 'Push off', story: 'Two carts at rest are held together with a squashed spring between them: cart 1 is 2 kg, cart 2 is 6 kg. Then they are let go.', ask: 'Which is true afterwards?',
      options: [['The light cart moves three times as fast', 'Yes. Equal and opposite momentum, so a third of the mass means three times the speed.', true], ['They move apart at equal speeds', 'Then the heavy cart would have more momentum, and the total would not be zero.'], ['The heavy cart moves faster', 'The same force changes the heavy cart\'s velocity less.']],
      draw: watch(boom(2, 6, 48), { energy: true }) },
  ];
  const predict = P.cases({ title: 'What happens?', word: 'Collision', list: cases, next: ['Next: elastic or not?', 'judge'], done: ['you predicted six collisions', 'Momentum passes from one cart to the other. The total stays put.'] });

  // ---- 3. elastic or not? ----------------------------------------------------------------------
  const ROUNDS = [
    ['Trolleys with springy bumpers', 2, 3, 1, 0, 1], ['Trolleys with Velcro', 2, 3, 1, 0, 0], ['A bounce', 1, 4, 2, 0, 0.125], ['Head-on with magnets', 3, 4, 1, -4, 1], ['Two lumps of clay', 2, 3, 2, -3, 0], ['Rubber bumpers', 1, 2, 3, 0, 0.5],
  ].map(([title, m1, u1, m2, u2, e]) => ({ title, s: make(m1, u1, m2, u2, e) }));
  const FIELDS = [['pb', 'Total momentum before (kg m/s)'], ['pa', 'Total momentum after (kg m/s)'], ['kb', 'Total kinetic energy before (J)'], ['ka', 'Total kinetic energy after (J)']];
  const KINDS = [['elastic', 'Elastic'], ['inelastic', 'Inelastic, bounces apart'], ['stick', 'Perfectly inelastic']];
  const J = { i: 0, v: {}, mark: {}, pick: null, first: 0, tries: 0, t: 0, done: false };
  const answers = s => ({ pb: M.momentum(s.m1, s.u1, s.m2, s.u2), pa: M.momentum(s.m1, s.v1, s.m2, s.v2), kb: M.kinetic(s.m1, s.u1, s.m2, s.u2), ka: M.kinetic(s.m1, s.v1, s.m2, s.v2) });
  const sumsOk = () => FIELDS.every(([k]) => J.mark[k] === 'ok');
  const loadJ = i => Object.assign(J, { i, v: {}, mark: {}, pick: null, tries: 0, t: 0 });
  const judge = {
    draw(dt) {
      J.t += dt; const { s, title } = ROUNDS[J.i], right = J.pick === M.classify(s.m1, s.u1, s.m2, s.u2, s.v1, s.v2);
      scene(s, loop(J.t), { velocity: true, momentum: right, energy: right });
      head(title);
    },
    side() {
      if (J.done) return `<h2>Elastic or not?</h2>` + G.finished('you classified six collisions', `You got ${J.first} of ${ROUNDS.length} right first time. Momentum never decided it: only kinetic energy did.`) + row(btn('data-mode="solve"', 'Next: calculate'));
      const { s } = ROUNDS[J.i], right = M.classify(s.m1, s.u1, s.m2, s.u2, s.v1, s.v2), say = v => (v ? `${v > 0 ? '+' : ''}${f(v)} m/s` : 'at rest');
      let h = `<p class="small muted">Collision ${J.i + 1} of ${ROUNDS.length}</p><h2>${ROUNDS[J.i].title}</h2><table class="t"><tr><th></th><th>Mass</th><th>Before</th><th>After</th></tr><tr><td>Cart 1</td><td>${s.m1} kg</td><td>${say(s.u1)}</td><td>${say(s.v1)}</td></tr><tr><td>Cart 2</td><td>${s.m2} kg</td><td>${say(s.u2)}</td><td>${say(s.v2)}</td></tr></table>`;
      h += `<h3>1. Calculate</h3><p class="small">Momentum is mv. Kinetic energy is ½mv². Add the two carts, and keep the minus signs for momentum.</p><div class="sum">${FIELDS.map(([k, label]) => `<label for="j_${k}">${label}</label><input id="j_${k}" inputmode="decimal" class="${J.mark[k] || ''}" value="${J.v[k] === undefined ? '' : String(J.v[k]).replace(/"/g, '')}" ${sumsOk() ? 'disabled' : ''}>`).join('')}</div>`;
      if (!sumsOk()) return h + row(btn('data-jcheck="1"', 'Check'), J.tries > 1 ? btn('data-jshow="1"', 'Fill in for me', true) : '') + (J.tries ? fb('bad', 'The boxes outlined in red need another go. For momentum, a velocity to the left is negative. For energy, square the velocity first, then halve and multiply by the mass.') : '');
      h += `<h3>2. Decide: what kind of collision?</h3>${chips('jk', J.pick, KINDS, { stack: true, off: J.pick === right })}`;
      if (J.pick && J.pick !== right) h += fb('bad', J.pick === 'elastic' ? 'Compare your two kinetic energy totals. Are they equal?' : right === 'elastic' ? 'Compare your two kinetic energy totals. Was anything lost?' : right === 'stick' ? 'Look at the velocities afterwards. Are the carts moving together?' : 'Look at the velocities afterwards. Do the carts move together?');
      if (J.pick === right) h += fb('good', right === 'elastic' ? 'Yes. The kinetic energy is the same before and after.' : `Yes. ${f(answers(s).kb - answers(s).ka)} J of kinetic energy changed into heat, sound and dents. Momentum did not change.`) + row(btn('data-jnext="1"', J.i < ROUNDS.length - 1 ? 'Next collision' : 'Finish'));
      return h;
    },
    input(el) { if (el.id && el.id.startsWith('j_')) J.v[el.id.slice(2)] = el.value; },
    click(d) {
      const { s } = ROUNDS[J.i];
      if (d.jcheck) { const a = answers(s); FIELDS.forEach(([k]) => { const v = parseFloat(String(J.v[k] || '').replace(/[\s,]/g, '').replace('−', '-')); J.mark[k] = !Number.isNaN(v) && Math.abs(v - a[k]) <= 0.051 ? 'ok' : 'no'; }); if (!sumsOk()) J.tries++; }
      if (d.jshow) { const a = answers(s); FIELDS.forEach(([k]) => { J.v[k] = f(a[k]); J.mark[k] = 'ok'; }); }
      if (d.jk && sumsOk()) { const right = M.classify(s.m1, s.u1, s.m2, s.u2, s.v1, s.v2); if (!J.pick && d.jk === right && J.tries === 0) J.first++; J.pick = d.jk; }
      if (d.jnext) { if (J.i < ROUNDS.length - 1) loadJ(J.i + 1); else J.done = true; }
      if (d.again) { J.first = 0; J.done = false; loadJ(0); }
    },
  };

  // ---- 4. calculate ----------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, s, extra) => Object.assign(o, { draw(g, st) { scene(s, st.solved ? loop(g.clock) : 0, { velocity: false, momentum: st.solved, energy: st.solved && extra }); } });
  const make_ = [
    r => { const m = pick(r, [2, 3, 4, 5]), v = pick(r, [2, 3, 4, 5]); return q({ title: 'Momentum has a sign', story: `A ${m} kg cart moves to the <b>left</b> at ${v} m/s. Right is positive.`, ask: 'What is its momentum?', answer: -m * v, unit: 'kg m/s', tip: 'p = mv, and moving left makes v negative.', work: `p = ${m} × (−${v}) = −${m * v} kg m/s.` }, make(1, 0, m, -v, 1)); },
    r => { const [m1, m2, u] = pick(r, [[2, 1, 6], [3, 1, 8], [2, 3, 5], [4, 2, 6], [1, 4, 10]]), v = m1 * u / (m1 + m2); return q({ title: 'Couple up', story: `A ${m1} kg trolley at ${u} m/s hits a ${m2} kg trolley at rest. They stick together.`, ask: 'What is their velocity afterwards?', answer: v, unit: 'm/s', tol: 0.05, tip: 'Momentum before = (total mass) × v after.', work: `${m1} × ${u} = (${m1} + ${m2})v, so ${m1 * u} = ${m1 + m2}v and v = ${f(v)} m/s.` }, make(m1, u, m2, 0, 0), true); },
    r => { const [m1, u1, m2, u2] = pick(r, [[2, 3, 1, -9], [3, 2, 2, -8], [1, 4, 3, -4], [2, 6, 4, -6]]), v = (m1 * u1 + m2 * u2) / (m1 + m2); return q({ title: 'Head-on', story: `A ${m1} kg cart moving right at ${u1} m/s meets a ${m2} kg cart moving left at ${-u2} m/s. They stick.`, ask: 'What is their velocity? (Use a minus sign for left.)', answer: v, unit: 'm/s', tol: 0.05, tip: 'The second cart has negative momentum.', work: `(${m1})(${u1}) + (${m2})(−${-u2}) = ${m1 * u1 + m2 * u2} = ${m1 + m2}v, so v = ${f(v)} m/s.` }, make(m1, u1, m2, u2, 0), true); },
    r => { const [m1, u1, m2, v1] = pick(r, [[1, 4, 2, 1], [3, 5, 2, 2], [2, 6, 4, 1], [4, 5, 5, 1]]), v2 = m1 * (u1 - v1) / m2; return q({ title: 'After the bounce', story: `A ${m1} kg cart at ${u1} m/s hits a ${m2} kg cart at rest. Afterwards the ${m1} kg cart moves at ${v1} m/s, still to the right.`, ask: 'How fast does the second cart move?', answer: v2, unit: 'm/s', tol: 0.05, tip: 'Total momentum after must equal total momentum before.', work: `${m1} × ${u1} = ${m1} × ${v1} + ${m2} × v, so ${m1 * u1} = ${m1 * v1} + ${m2}v and v = ${f(v2)} m/s.` }, make(m1, u1, m2, 0, (v2 - v1) / u1)); },
    r => { const [m1, m2, v2] = pick(r, [[2, 6, 2], [3, 6, 4], [1, 5, 2], [4, 8, 3]]), v1 = -m2 * v2 / m1, s = boom(m1, m2, 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2); return q({ title: 'Recoil', story: `Two carts at rest spring apart. The ${m2} kg cart moves right at ${v2} m/s.`, ask: `What is the velocity of the ${m1} kg cart?`, answer: v1, unit: 'm/s', tol: 0.05, tip: 'The total started at zero, so it must stay zero. Include the sign.', work: `0 = ${m1}v + ${m2} × ${v2}, so v = ${f(v1)} m/s. The minus sign means left.` }, s, true); },
    r => { const [m, u] = pick(r, [[2, 4], [1, 6], [3, 4], [2, 8]]), K = 0.5 * m * u * u; return q({ title: 'Energy gone', story: `A ${m} kg cart at ${u} m/s hits an identical cart at rest, and they stick.`, ask: 'How much kinetic energy changed into other forms?', answer: K / 2, unit: 'J', tol: 0.05, tip: 'First find the shared velocity, then compare ½mv² totals before and after.', work: `Before: ½ × ${m} × ${u}² = ${K} J. After: ½ × ${2 * m} × ${u / 2}² = ${K / 2} J. Lost: ${K / 2} J.` }, make(m, u, m, 0, 0), true); },
    r => { const [m1, m2, u] = pick(r, [[1, 3, 8], [3, 1, 4], [2, 4, 6], [5, 1, 3]]), s = make(m1, u, m2, 0, 1), K = 0.5 * m1 * u * u, K1 = 0.5 * m1 * s.v1 * s.v1; return q({ title: 'An elastic hit', story: `A ${m1} kg cart at ${u} m/s hits a ${m2} kg cart at rest, <b>elastically</b>. Afterwards the ${m1} kg cart moves at ${f(s.v1)} m/s.`, ask: `How much kinetic energy does the ${m2} kg cart have afterwards?`, answer: K - K1, unit: 'J', tol: 0.05, tip: 'Elastic means the total kinetic energy is unchanged.', work: `Total = ½ × ${m1} × ${u}² = ${f(K)} J. Cart 1 keeps ½ × ${m1} × ${f(Math.abs(s.v1))}² = ${f(K1)} J, so cart 2 has ${f(K - K1)} J. Check: cart 2 moves at ${f(s.v2)} m/s.` }, s, true); },
  ];
  const worked = [
    { t: '1. Draw it and choose a direction', p: '<p>A 3 kg cart moving right at 4 m/s hits a 1 kg cart moving <b>left</b> at 2 m/s. They stick. Find the velocity, and the kinetic energy lost.</p><p>Right is positive, so <code>u₁ = +4</code> and <code>u₂ = −2</code>.</p>', fig: (g) => { scene(make(3, 4, 1, -2, 0), 0, { velocity: true, momentum: true }); head('before'); } },
    { t: '2. Total momentum before', p: '<p><code>p = (3)(+4) + (1)(−2)</code><br><code>= 12 − 2 = +10 kg m/s</code></p>', fig: (g) => { scene(make(3, 4, 1, -2, 0), 0, { velocity: true, momentum: true }); head('before: total +10'); } },
    { t: '3. Before = after', p: '<p>They stick, so there is one mass of 4 kg with one velocity.</p><p><code>10 = 4v</code><br><code>v = +2.5 m/s</code> (to the right)</p>', fig: (g) => { scene(make(3, 4, 1, -2, 0), T, { velocity: true, momentum: true }); head('after: total still +10'); } },
    { t: '4. Compare the kinetic energy', p: '<p>Before: <code>½(3)(4²) + ½(1)(2²) = 24 + 2 = 26 J</code></p><p>After: <code>½(4)(2.5²) = 12.5 J</code></p><p>Lost: <code>13.5 J</code>, so it is inelastic.</p><p>Notice that the minus sign disappears when the velocity is squared.</p>', fig: (g) => { scene(make(3, 4, 1, -2, 0), T, all); head('13.5 J changed form'); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make: make_, next: ['Back to the crash lab', 'explore'], done: ['you solved all seven', 'Choose a direction, total the momentum, then check the energy.'] }), worked);

  G.start({ modes: { start: Les.tab(steps, ['Now crash some carts', 'data-mode="explore"']), explore, predict, judge, solve } });
})();
