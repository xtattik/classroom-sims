// Calorimeter Lab: the page.
(function () {
  'use strict';
  const M = window.HeatModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { f, slide, label, say, graph } = B;
  const { STUFF, CUPS, ROOM } = M;
  const GOLD = '#ffd166', A = '#4fb3ff', C = '#ffb454', SUM = '#7dffb0', DIM = '#9fb4c6', PANEL = '#16283a';
  const head = t => text(t, 500, 30, 24, GOLD, 'center', 800);
  const range = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  const layers = () => ({ particles: G.on('particles'), graph: G.on('graph'), energy: G.on('energy') });

  // ---- pictures ---------------------------------------------------------------------------------
  function thermo(x, y, T) {
    box(x - 7, y, 14, 140, 7, '#eef6fb'); dot(x, y + 146, 13, '#ff5d6c');
    const h = Math.max(4, Math.min(132, T / 120 * 132)); box(x - 3, y + 140 - h, 6, h, 3, '#ff5d6c');
    text(`${T.toFixed(1)} °C`, x, y - 16, 22, '#fff', 'center', 800);
  }
  // particles jiggle harder when hotter
  function jiggle(x, y, w, h, T, clock) {
    const n = 7, m = Math.max(2, Math.floor(h / 24)), amp = 0.6 + Math.max(0, T) / 14;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const k = i * 13 + j * 7;
      dot(x + (i + 0.5) * w / n + amp * Math.sin(clock * 7 + k), y + (j + 0.5) * h / m + amp * Math.cos(clock * 8 + k * 2), 5, '#ffffffaa');
    }
  }
  // a sample: a beaker of liquid or a solid block, with its size showing its mass
  function sample(x, key, m, T, clock, particles, heater) {
    const s = STUFF[key], h = 40 + Math.min(1.5, m) * 90, y = 230 - h;
    if (s.liquid) { box(x - 74, 70, 148, 164, 8, '#ffffff14'); box(x - 68, y, 136, h, 4, s.colour + 'cc'); }
    else box(x - 68, y, 136, h, 6, s.colour);
    if (particles) jiggle(x - 66, y + 4, 132, h - 8, T, clock);
    if (heater !== undefined) { box(x - 82, 238, 164, 14, 4, heater ? '#ff8a3d' : '#56697c'); }
    text(`${s.name}, ${m} kg`, x, 270, 17, '#fff', 'center', 800);
    thermo(x + 112, 80, T);
  }
  function tempGraph(y, title, tmax, series, ymin, ymax) {
    graph({ x: 16, y, w: 968, h: 628 - y, title, xmin: 0, xmax: tmax, ymin: ymin || 0, ymax: ymax || 120, xlabel: 'time (s)', series });
  }

  // ---- heating race -----------------------------------------------------------------------------
  const H = { a: 'water', b: 'copper', ma: 0.5, mb: 0.5, P: 200, t: 0, run: false, got: {} };
  const TA = t => M.warm(H.ma, STUFF[H.a].c, H.P, t), TB = t => M.warm(H.mb, STUFF[H.b].c, H.P, t);
  const hot = () => Math.max(TA(H.t), TB(H.t));
  const hGoals = B.goals([
    ['race', 'Heat <b>equal masses of water and a metal</b> for at least 30 s.', () => H.a === 'water' && !STUFF[H.b].liquid && H.ma === H.mb && H.t >= 30, 'Same energy in, same mass, very different rise. Water has a high specific heat capacity.'],
    ['match', 'Make two <b>different</b> substances warm up <b>at the same rate</b> (within 5%).', () => H.a !== H.b && H.t >= 10 && Math.abs(H.ma * STUFF[H.a].c / (H.mb * STUFF[H.b].c) - 1) < 0.05, 'What matters is mass × specific heat capacity.'],
    ['double', 'Give the <b>same</b> substance on both sides <b>different masses</b> and heat for 30 s.', () => H.a === H.b && H.ma !== H.mb && H.t >= 30, 'Twice the mass needs twice the energy for the same rise.'],
  ], H.got);
  const hSay = () => `After ${H.t.toFixed(0)} s each has had <b>${f(H.P * H.t / 1000, 1)} kJ</b>.<br>${STUFF[H.a].name} has risen ${f(TA(H.t) - ROOM, 1)} °C. ${STUFF[H.b].name} has risen ${f(TB(H.t) - ROOM, 1)} °C.`;
  const opts = list => list.map(k => [k, STUFF[k].name]);
  const all = Object.keys(STUFF);
  const heatMode = {
    draw(dt) {
      if (H.run) { H.t += dt * 8; if (hot() >= 100) { H.run = false; G.render(); } if (hGoals.check()) G.render(); else say('hSay', hSay()); }
      const L = layers();
      box(16, 56, 968, L.graph ? 240 : 540, 10, PANEL);
      sample(220, H.a, H.ma, TA(H.t), G.clock, L.particles, H.run); sample(690, H.b, H.mb, TB(H.t), G.clock, L.particles, H.run);
      if (L.graph) { const tm = Math.max(60, H.t), ts = range(60, 0, H.t); tempGraph(306, 'temperature (°C): blue is the left, orange the right', tm, [{ pts: ts.map(t => [t, TA(t)]), colour: A }, { pts: ts.map(t => [t, TB(t)]), colour: C }]); }
      head('two identical heaters, switched on together');
    },
    side() {
      return `<h2>Heating race</h2><p>Each side gets the same heater power. The heaters stop when either side reaches 100 °C.</p><h3>Left</h3>${chips('a', H.a, opts(all))}${slide('ma', 'Left mass', H.ma, 0.1, 1.5, 0.1, ' kg')}<h3>Right</h3>${chips('b', H.b, opts(all))}${slide('mb', 'Right mass', H.mb, 0.1, 1.5, 0.1, ' kg')}${slide('P', 'Power of each heater', H.P, 50, 500, 50, ' W')}${row(btn('data-play="1"', H.run ? 'Pause' : 'Switch on', false, hot() >= 100), btn('data-reset="1"', 'Reset', true))}<div class="fb info" id="hSay">${hSay()}</div><p class="small">c in J kg⁻¹ K⁻¹: ${STUFF[H.a].name} ${STUFF[H.a].c}, ${STUFF[H.b].name} ${STUFF[H.b].c}.</p>${hGoals.html('you did all three', 'The energy needed is Q = mcΔT.')}`;
    },
    input(el) { H[el.id] = +el.value; H.t = 0; H.run = false; label(el.id, el.value + (el.id === 'P' ? ' W' : ' kg')); },
    click(d) { if (d.a) { H.a = d.a; H.t = 0; H.run = false; } if (d.b) { H.b = d.b; H.t = 0; H.run = false; } if (d.play) H.run = !H.run; if (d.reset) { H.t = 0; H.run = false; } if (d.again) { hGoals.reset(); H.t = 0; } },
  };

  // ---- mixing picture (shared) ------------------------------------------------------------------
  function mixScene(s, t, o) {
    const L = o.L, T = M.mixing(s.m1, STUFF[s.hot].c, s.T1, s.m2, 4180, s.T2, t, s.cup), liquid = STUFF[s.hot].liquid, col = s.hide ? '#a9b2bd' : STUFF[s.hot].colour;
    box(16, 56, 968, L.graph || L.energy ? 240 : 540, 10, PANEL);
    const level = 150 + s.m2 * 20;
    box(384, 76, 232, 178, 8, s.cup === 'can' ? '#9aa8b6' : s.cup === 'foam' ? '#f3f0e6' : '#c9a6ff');
    box(396, 82, 208, 164, 4, '#0b1726'); box(396, 246 - level, 208, level, 4, '#4fb3ffcc');
    if (L.particles) jiggle(400, 250 - level, 200, level - 8, T.cold, G.clock);
    if (s.cup === 'foam') box(378, 66, 244, 14, 4, '#f3f0e6');
    const inside = t > 0, mx = inside ? 500 : 190, my = inside ? 214 : 160, size = 34 + s.m1 * 60;
    if (!(liquid && inside)) { box(mx - size / 2, my - size / 2, size, size, liquid ? 14 : 5, col); if (L.particles) jiggle(mx - size / 2 + 2, my - size / 2 + 2, size - 4, size - 4, T.hot, G.clock); }
    text(`${s.hide ? 'mystery metal' : STUFF[s.hot].name}, ${s.m1} kg`, 190, 266, 17, C, 'center', 800); text(`water, ${s.m2} kg`, 500, 272, 17, A, 'center', 800);
    thermo(300, 80, T.hot); thermo(700, 80, T.cold);
    text('hot', 300, 252, 14, C, 'center', 700); text('water', 700, 252, 14, A, 'center', 700);
    text(CUPS[s.cup].name, 850, 160, 15, DIM, 'center', 700);
    let y = 306;
    if (L.energy) {
      const lost = M.heat(s.m1, STUFF[s.hot].c, s.T1 - T.hot), gained = M.heat(s.m2, 4180, T.cold - s.T2), max = Math.max(1, M.heat(s.m1, STUFF[s.hot].c, s.T1 - M.final(s.m1, STUFF[s.hot].c, s.T1, s.m2, 4180, s.T2)));
      box(16, y, 968, 100, 10, PANEL);
      [['lost by hot', lost, C], ['gained by water', gained, A]].forEach(([n, q, c], i) => { const yy = y + 14 + i * 40; text(n, 30, yy + 14, 15, c, 'left', 800); box(190, yy, Math.max(0, Math.min(1.2, q / max)) * 560, 28, 4, c); text(s.hide ? '' : `${f(q / 1000, 2)} kJ`, 900, yy + 14, 17, '#fff', 'center', 800); });
      y += 110;
    }
    if (L.graph) {
      const ts = range(120, 0, t), pt = x => M.mixing(s.m1, STUFF[s.hot].c, s.T1, s.m2, 4180, s.T2, x, s.cup);
      tempGraph(y, 'temperature (°C): orange is the hot object, blue the water', 60, [{ pts: ts.map(x => [x, pt(x).hot]), colour: C }, { pts: ts.map(x => [x, pt(x).cold]), colour: A }]);
    }
  }
  const K = { hot: 'copper', m1: 0.3, T1: 100, m2: 0.3, T2: 20, cup: 'ideal', t: 0, run: false, guess: '', got: {}, hits: 0 };
  const eq = () => M.final(K.m1, STUFF[K.hot].c, K.T1, K.m2, 4180, K.T2);
  const settled = () => K.t >= 60;
  const miss = () => Math.abs(parseFloat(K.guess) - M.mixing(K.m1, STUFF[K.hot].c, K.T1, K.m2, 4180, K.T2, 60, K.cup).cold);
  const kGoals = B.goals([
    ['guess', 'Predict the final temperature <b>within 2 °C</b>.', () => settled() && miss() <= 2, 'Both end at the same temperature: thermal equilibrium.'],
    ['half', 'Make them finish <b>halfway</b> between their two starting temperatures.', () => settled() && K.cup === 'ideal' && Math.abs(eq() - (K.T1 + K.T2) / 2) < 1, 'That needs equal mass × specific heat capacity, for example equal masses of water.'],
    ['leak', 'See what a <b>leaky cup</b> does.', () => settled() && K.cup === 'can', 'After reaching equilibrium with each other, both keep cooling towards room temperature.'],
  ], K.got);
  const kSay = () => (K.t === 0 ? 'Predict the final temperature, then drop it in.' : !settled() ? 'Heat is moving from hot to cold.' : `Both are about <b>${M.mixing(K.m1, STUFF[K.hot].c, K.T1, K.m2, 4180, K.T2, 60, K.cup).cold.toFixed(1)} °C</b>. Your prediction was ${K.guess || 'blank'}${K.guess ? ` (${miss() <= 2 ? 'very close' : `${miss().toFixed(1)} °C out`})` : ''}.`);
  const reset = () => { K.t = 0; K.run = false; };
  const mix = {
    draw(dt) { if (K.run) { K.t = Math.min(60, K.t + dt * 7); if (K.t >= 60) { K.run = false; kGoals.check(); G.render(); } } mixScene(K, K.t, { L: layers() }); head('hot into cold'); },
    side() {
      return `<h2>Hot meets cold</h2><h3>Hot object</h3>${chips('hot', K.hot, opts(['copper', 'aluminium', 'iron', 'lead', 'granite', 'water']))}${slide('m1', 'Its mass', K.m1, 0.1, 1, 0.1, ' kg')}${slide('T1', 'Its temperature', K.T1, 40, 100, 5, ' °C')}${slide('m2', 'Mass of water', K.m2, 0.1, 1, 0.1, ' kg')}${slide('T2', 'Water temperature', K.T2, 5, 35, 5, ' °C')}<h3>Cup</h3>${chips('cup', K.cup, Object.keys(CUPS).map(k => [k, CUPS[k].name]))}<div class="field"><label for="guess">I predict</label> <input id="guess" inputmode="decimal" value="${K.guess.replace(/"/g, '')}"> °C</div>${row(btn('data-go="1"', settled() ? 'Do it again' : K.run ? 'Mixing…' : 'Drop it in', false, K.run), btn('data-reset="1"', 'Reset', true))}<div class="fb info">${kSay()}</div>${kGoals.html('you did all three', 'Heat lost by the hot object = heat gained by the water, when nothing escapes.')}`;
    },
    input(el) { if (el.id === 'guess') { K.guess = el.value; return; } K[el.id] = +el.value; reset(); label(el.id, el.value + (el.id[0] === 'm' ? ' kg' : ' °C')); },
    click(d) { if (d.hot) { K.hot = d.hot; reset(); } if (d.cup) { K.cup = d.cup; reset(); } if (d.go) { K.t = 0.01; K.run = true; } if (d.reset) reset(); if (d.again) { kGoals.reset(); reset(); K.guess = ''; } },
  };

  // ---- mystery metal ----------------------------------------------------------------------------
  const METALS = ['aluminium', 'titanium', 'iron', 'copper', 'lead'];
  const Y = { cup: 'foam', n: 0, t: 0, run: false, val: '', msg: '', stage: 'run', pick: null, done: false, order: G.shuffle(METALS) };
  const trial = () => ({ hot: Y.order[Y.n], m1: 0.4, T1: 100, m2: 0.2, T2: 20, cup: Y.cup, hide: true });
  const finalT = () => +M.mixing(0.4, STUFF[Y.order[Y.n]].c, 100, 0.2, 4180, 20, 30, Y.cup).cold.toFixed(1);
  const cCalc = () => M.unknownC(0.4, 100, 0.2, 20, finalT());
  const table = () => `<table class="t"><tr><th>Metal</th><th>c (J kg⁻¹ K⁻¹)</th></tr>${METALS.map(k => `<tr><td>${STUFF[k].name}</td><td>${STUFF[k].c}</td></tr>`).join('')}</table>`;
  const mystery = {
    draw(dt) { if (Y.run) { Y.t = Math.min(60, Y.t + dt * 12); if (Y.t >= 60) { Y.run = false; Y.stage = 'calc'; G.render(); } } mixScene(trial(), Y.t, { L: Object.assign(layers(), { energy: false }) }); head(`mystery metal ${Y.n + 1}`); },
    side() {
      if (Y.done) return '<h2>Mystery metal</h2>' + G.finished('you identified three metals', 'This is the method of mixtures. Good insulation is what makes it accurate.');
      let h = `<p class="small muted">Metal ${Y.n + 1} of 3</p><h2>Mystery metal</h2><p>A 0.4 kg piece is heated in boiling water to 100 °C, then dropped into 0.2 kg of water at 20.0 °C.</p><h3>Choose your cup</h3>${chips('cup', Y.cup, Object.keys(CUPS).map(k => [k, CUPS[k].name]), { off: Y.stage !== 'run' })}`;
      if (Y.stage === 'run') return h + row(btn('data-go="1"', Y.run ? 'Mixing…' : 'Drop it in', false, Y.run));
      h += `<div class="fb info">Final temperature: <b>${finalT().toFixed(1)} °C</b></div><h3>1. Work out c</h3><p class="small">Heat gained by the water = heat lost by the metal.<br><code>0.2 × 4180 × (T − 20) = 0.4 × c × (100 − T)</code></p>`;
      if (Y.stage === 'calc') return h + `<div class="field"><input id="cin" inputmode="decimal" aria-label="c" value="${Y.val.replace(/"/g, '')}"> J kg⁻¹ K⁻¹ ${btn('data-check="1"', 'Check')}</div>${Y.msg ? fb('bad', Y.msg) : ''}`;
      h += fb('good', `c = ${f(cCalc(), 0)} J kg⁻¹ K⁻¹.`) + `<h3>2. Which metal is it?</h3>${table()}${chips('id', Y.pick, METALS.map(k => [k, STUFF[k].name]), { off: Y.stage === 'found' })}`;
      if (Y.pick && Y.pick !== Y.order[Y.n]) h += fb('bad', Y.cup !== 'ideal' ? 'Not that one. Remember that some heat escaped, which makes your c come out lower than the true value.' : 'Not that one. Find the closest value in the table.');
      if (Y.stage === 'found') h += fb('good', `Yes, it is ${STUFF[Y.pick].name.toLowerCase()}.` + (Y.cup !== 'ideal' ? ` Your value was ${f(100 * (1 - cCalc() / STUFF[Y.pick].c), 0)}% low because heat escaped from the cup.` : ' With no heat lost, your value matches.')) + row(btn('data-nextm="1"', Y.n < 2 ? 'Next metal' : 'Finish'));
      return h;
    },
    input(el) { if (el.id === 'cin') Y.val = el.value; },
    click(d) {
      if (d.cup && Y.stage === 'run') { Y.cup = d.cup; Y.t = 0; Y.run = false; }
      if (d.go) { Y.t = 0.01; Y.run = true; }
      if (d.check) { const v = parseFloat(Y.val.replace(/[\s,]/g, '')); if (Math.abs(v - cCalc()) <= Math.max(3, cCalc() * 0.02)) { Y.stage = 'pick'; Y.msg = ''; } else Y.msg = 'Not yet. Work out the left side first, then divide by 0.4 × (100 − T).'; }
      if (d.id && Y.stage === 'pick') { Y.pick = d.id; if (d.id === Y.order[Y.n]) Y.stage = 'found'; }
      if (d.nextm) { if (Y.n < 2) Object.assign(Y, { n: Y.n + 1, t: 0, run: false, val: '', msg: '', stage: 'run', pick: null }); else Y.done = true; }
      if (d.again) Object.assign(Y, { n: 0, t: 0, run: false, val: '', msg: '', stage: 'run', pick: null, done: false, order: G.shuffle(METALS) });
    },
  };

  // ---- walkthrough ------------------------------------------------------------------------------
  const lay = { particles: true, graph: true, energy: false };
  const duo = (a, b, Ta, Tb) => clock => { box(16, 56, 968, 240, 10, PANEL); sample(220, a, 0.5, Ta, clock, true); sample(690, b, 0.5, Tb, clock, true); };
  const scn = o => Object.assign({ hot: 'copper', m1: 0.3, T1: 100, m2: 0.3, T2: 20, cup: 'ideal' }, o);
  const steps = [
    { t: 'Temperature is not heat', p: '<p><b>Temperature</b> tells how hard the particles are jiggling on average.</p><p><b>Heat</b> is energy that moves from a hotter thing to a colder one, measured in joules.</p><p>A bath of warm water holds far more energy than a hot spark.</p>', fig: (g, t) => { duo('water', 'water', 20, 90)(t); head('the hotter particles jiggle harder'); }, ask: ['Heat moves…', ['from cold to hot', 'from hot to cold', 'both ways equally'], 1, 'Always from higher to lower temperature.'] },
    { t: 'Specific heat capacity', p: '<p>The energy to raise <b>1 kg</b> of a substance by <b>1 °C</b> (or 1 K) is its <b>specific heat capacity</b>, c.</p><p><code>Q = mcΔT</code></p><p>Water: 4180. Copper: 385.</p><p><b>Think of it like this:</b> at the beach the dry sand burns your feet while the sea stays cool, under the same Sun.</p>', fig: (g, t) => { duo('water', 'copper', 27, 96)(t); head('same energy, very different rise'); }, ask: ['A high specific heat capacity means the substance…', ['warms up slowly', 'warms up quickly', 'is always hot'], 0, 'It needs a lot of energy for each degree.'] },
    { t: 'Thermal equilibrium', p: '<p>Put hot and cold together and heat flows until both are at the <b>same temperature</b>. That is <b>thermal equilibrium</b>.</p><p>If none escapes:<br><code>heat lost = heat gained</code></p>', fig: (g, t) => { mixScene(scn(), (t * 7) % 60 + 0.01, { L: lay }); head('the two lines meet'); }, ask: ['100 °C copper goes into an equal mass of 20 °C water. The result is…', ['60 °C', 'much closer to 20 °C', 'much closer to 100 °C'], 1, 'Water needs about eleven times more energy per degree than copper.'] },
    { t: 'Calorimetry', p: '<p>A <b>calorimeter</b> is an insulated cup. By measuring temperatures in it, you can work out energy changes, or find c for an unknown material.</p><p>Heat that escapes is the main source of error.</p>', fig: (g, t) => { mixScene(scn({ cup: 'can' }), (t * 7) % 60 + 0.01, { L: lay }); head('a leaky cup keeps cooling'); }, ask: ['To make a calorimeter better you should…', ['add a lid and insulation', 'use a metal can', 'wait much longer before reading'], 0, 'Less heat escapes. Waiting longer makes it worse.'] },
  ];

  // ---- predict ----------------------------------------------------------------------------------
  const see = (o, t) => (g, st) => mixScene(scn(o), st.ok ? Math.min(60, st.t * 7 + 0.01) : 0, { L: lay });
  const cases = [
    { title: 'Equal water', story: '1 kg of water at 80 °C is mixed with 1 kg of water at 20 °C in an insulated cup.', ask: 'Final temperature?',
      options: [['50 °C', 'Yes. Same mass and same c, so they meet halfway.', true], ['100 °C', 'Temperatures do not add.'], ['60 °C', 'Neither side has an advantage.']], draw: see({ hot: 'water', m1: 1, T1: 80, m2: 1 }) },
    { title: 'Lead or aluminium?', story: 'Equal masses of lead and aluminium, both at 100 °C, go into identical cups of cool water.', ask: 'Which warms the water more?',
      options: [['Aluminium', 'Yes. Its c is about seven times larger, so it gives out far more energy while cooling.', true], ['Lead, it is heavier stuff', 'The masses are equal. What matters is c.'], ['The same', 'Same temperature does not mean same stored energy.']], draw: see({ hot: 'aluminium' }) },
    { title: 'Hot pie', story: 'The filling and the pastry of a meat pie have been in the oven together.', ask: 'Why does the filling burn your mouth?',
      options: [['It holds more energy per degree', 'Yes. It is mostly water, with a high specific heat capacity, so it has much more energy to give your tongue.', true], ['It was hotter in the oven', 'Both reached the oven\'s equilibrium.'], ['Pastry is colder than the air', 'Pastry is hot too, it just has less energy to give.']], draw: see({ hot: 'water' }) },
    { title: 'Coastal weather', story: 'Two towns get the same sunshine. One is on the coast and one is far inland.', ask: 'Which has the smaller temperature swing between day and night?',
      options: [['The coastal town', 'Yes. The sea takes a lot of energy to warm, and gives it back slowly.', true], ['The inland town', 'Land has a much lower specific heat capacity than the sea, so it heats and cools faster.'], ['No difference', 'The nearby water makes a big difference.']], draw: see({ hot: 'granite' }) },
    { title: 'Left on the bench', story: 'A metal spoon and a wooden spoon have been on the bench all day. The metal one feels colder.', ask: 'Their temperatures are…',
      options: [['the same', 'Yes. Both are in equilibrium with the room. Metal just carries heat from your hand faster.', true], ['lower for metal', 'Nothing is keeping it colder than the room.'], ['lower for wood', 'Both have had all day to reach room temperature.']], draw: see({ hot: 'iron', T1: 40 }) },
  ];
  const predict = P.cases({ title: 'What happens?', word: 'Case', list: cases, next: ['Next: calculate', 'solve'], done: ['you worked through five cases', 'Think about energy, specific heat capacity and equilibrium, not just temperature.'] });

  // ---- calculate --------------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, s, t) => Object.assign(o, { draw(g, st) { mixScene(scn(s), st.solved ? 60 : 0, { L: lay }); } });
  const make = [
    r => { const [m, d] = pick(r, [[0.5, 20], [2, 15], [1.5, 40], [0.25, 60]]); return q({ title: 'Energy to heat water', story: `${m} kg of water warms by ${d} °C. c = 4180 J kg⁻¹ K⁻¹.`, ask: 'How much energy is that, in kJ?', answer: m * 4180 * d / 1000, unit: 'kJ', tol: 0.5, tip: 'Q = mcΔT, then divide by 1000.', work: `${m} × 4180 × ${d} = ${f(m * 4180 * d, 0)} J = ${f(m * 4180 * d / 1000)} kJ.` }, { hot: 'water' }); },
    r => { const [k, m, Q] = pick(r, [['copper', 0.5, 3850], ['aluminium', 0.2, 3600], ['iron', 1, 9000], ['lead', 0.5, 1280]]), c = STUFF[k].c; return q({ title: 'Temperature rise', story: `${Q} J goes into ${m} kg of ${k} (c = ${c}).`, ask: 'By how much does its temperature rise?', answer: Q / (m * c), unit: '°C', tol: 0.1, tip: 'ΔT = Q ÷ (mc).', work: `${Q} ÷ (${m} × ${c}) = ${f(Q / (m * c))} °C.` }, { hot: k }); },
    r => { const [m, d, Q] = pick(r, [[0.5, 10, 4500], [2, 5, 3850], [0.25, 40, 1280], [1, 20, 10400]]); return q({ title: 'Find c', story: `${Q} J raises ${m} kg of a solid by ${d} °C.`, ask: 'What is its specific heat capacity?', answer: Q / (m * d), unit: 'J kg⁻¹ K⁻¹', tol: 1, tip: 'c = Q ÷ (mΔT).', work: `${Q} ÷ (${m} × ${d}) = ${f(Q / (m * d), 0)} J kg⁻¹ K⁻¹.` }, { hot: 'iron' }); },
    r => { const [m, d, P0] = pick(r, [[1, 20, 2000], [0.5, 50, 1000], [1.5, 40, 2000], [0.3, 70, 1500]]); return q({ title: 'Kettle time', story: `A ${P0} W kettle heats ${m} kg of water by ${d} °C. Assume no heat is lost.`, ask: 'How long does it take?', answer: m * 4180 * d / P0, unit: 's', tol: 1, tip: 'Energy needed, then time = energy ÷ power.', work: `Q = ${m} × 4180 × ${d} = ${f(m * 4180 * d, 0)} J, so t = Q ÷ ${P0} = ${f(m * 4180 * d / P0, 1)} s.` }, { hot: 'water' }); },
    r => { const [m1, T1, m2, T2] = pick(r, [[1, 90, 3, 10], [2, 70, 2, 30], [1, 80, 4, 20], [3, 60, 1, 20]]), T = M.final(m1, 4180, T1, m2, 4180, T2); return q({ title: 'Mixing water', story: `${m1} kg of water at ${T1} °C is mixed with ${m2} kg at ${T2} °C. No heat escapes.`, ask: 'What is the final temperature?', answer: T, unit: '°C', tol: 0.2, tip: 'Heat lost = heat gained. c cancels for water with water.', work: `${m1}(${T1} − T) = ${m2}(T − ${T2}), so T = ${f(T, 1)} °C.` }, { hot: 'water', m1: m1 / 4, T1, m2: m2 / 4, T2 }); },
    r => { const [k, m1, m2] = pick(r, [['copper', 0.5, 0.2], ['aluminium', 0.3, 0.3], ['iron', 0.4, 0.2], ['lead', 1, 0.2]]), T = M.final(m1, STUFF[k].c, 100, m2, 4180, 20); return q({ title: 'Metal into water', story: `${m1} kg of ${k} (c = ${STUFF[k].c}) at 100 °C goes into ${m2} kg of water at 20 °C. No heat escapes.`, ask: 'What is the final temperature?', answer: T, unit: '°C', tol: 0.3, tip: 'm₁c₁(100 − T) = m₂c₂(T − 20). Expand both sides, then collect T.', work: `${f(m1 * STUFF[k].c, 1)}(100 − T) = ${f(m2 * 4180, 0)}(T − 20), so T = ${f(T, 1)} °C.` }, { hot: k, m1, m2 }); },
  ];
  const worked = [
    { t: '1. Who loses, who gains?', p: '<p>0.3 kg of copper at 100 °C goes into 0.3 kg of water at 20 °C. Find the final temperature T.</p><p>Copper loses heat. Water gains it.</p>', fig: () => { mixScene(scn(), 0, { L: lay }); head('before'); } },
    { t: '2. Write both sides', p: '<p><code>lost = 0.3 × 385 × (100 − T)</code><br><code>gained = 0.3 × 4180 × (T − 20)</code></p>', fig: () => { mixScene(scn(), 6, { L: lay }); head('during'); } },
    { t: '3. Make them equal', p: '<p><code>115.5(100 − T) = 1254(T − 20)</code><br><code>11550 − 115.5T = 1254T − 25080</code><br><code>36630 = 1369.5T</code><br><code>T = 26.7 °C</code></p>', fig: () => { mixScene(scn(), 60, { L: lay }); head('equilibrium at 26.7 °C'); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make, next: ['Back to hot meets cold', 'mix'], done: ['you solved all six', 'Q = mcΔT, and heat lost equals heat gained.'] }), worked);

  G.start({ modes: { start: Les.tab(steps, ['Now race two heaters', 'data-mode="heat"']), heat: heatMode, mix, mystery, predict, solve } });
})();
