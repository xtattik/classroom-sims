// Circuit Lab. The page: walkthrough, make it light, where the current goes, add another lamp, measure it, predict and test, design jobs.
(function () {
  'use strict';
  const M = window.CircuitModel, D = window.CircuitDraw, S = window.Stage, Poe = window.Poe, { chips, fb, btn, row } = Poe, { GOLD, RED, GREEN, ease } = D;
  const url = new URLSearchParams(location.search), title = t => S.text(t, 500, 30, 25, GOLD, 'center', 800), C = (v, main, ...br) => ({ v, main, br });
  const pickUrl = (k, n) => Math.max(0, Math.min(n - 1, (parseInt(url.get(k), 10) || 1) - 1));
  const parts = (on, names) => `<div class="chips parts">${names.map((n, i) => `<button type="button" class="chip" data-part="${i}" aria-pressed="${i === on}">${n}</button>`).join('')}</div>`;
  // Two circuits side by side.
  const LEFT = [16, 56, 478, 568], RIGHT = [506, 56, 478, 568];
  const two = (a, b, dt, o) => [D.circuit(a, Object.assign({ rect: LEFT, k: 0.86, id: 'left', dt }, o, o && o.a)), D.circuit(b, Object.assign({ rect: RIGHT, k: 0.86, id: 'right', dt }, o, o && o.b))];
  // Quick questions inside an activity. Each answer has its own feedback.
  const answers = {};
  const quiz = (id, q, options, right, because) => { const p = answers[id]; return `<h3>${q}</h3>${chips('quiz', p === undefined ? '' : id + ':' + p, options.map((o, i) => [id + ':' + i, o[0]]), { stack: true })}${p === undefined ? '' : fb(p === right ? 'good' : 'bad', p === right ? because : options[p][1] + ' Try another answer.')}`; };
  const onQuiz = d => { if (d.quiz) { const [id, i] = d.quiz.split(':'); answers[id] = +i; } };
  const got = (id, right) => answers[id] === right, forget = (...ids) => ids.forEach(i => { delete answers[i]; });
  const table = (head, rows) => `<div class="log"><table class="t"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;

  // ---- Start here ------------------------------------------------------------------------------------------------------------
  let step = 0; const frame = t => { const d = Math.max(0, Math.min(0.05, t - step)); step = t; return d; };
  const intro = [
    { t: 'A path all the way around', p: '<p>This <b>power pack</b> is joined to a <b>lamp</b> and a <b>switch</b>. The lamp lights because there is a path that goes out of the power pack, through the lamp and <b>all the way back</b>.</p><p>That path is called a <b>circuit</b>. The moving blue dots are <b>electrons</b>, which carry electric charge. A flow of charge is called a <b>current</b>.</p>',
      fig: (g, t) => { title('A complete circuit'); D.circuit(M.series(1), { dt: frame(t), id: 'i1', charges: true }); }, ask: ['Put your finger on the power pack and follow the wire. Where do you end up?', ['At the lamp', 'Back at the power pack', 'At the switch'], 1, 'The path goes all the way around. Every working circuit does.'] },
    { t: 'One lead isn’t enough', p: '<p>Now one lead has been unplugged. The lamp is still joined to the power pack on one side, but it has gone out.</p><p>With a gap, no charge can go around. The current stops <b>everywhere</b> in the loop, not just at the gap.</p><p><b>Think of it like this:</b> a circuit is like a bike chain. If one link is missing, no part of the chain can go around.</p>',
      fig: (g, t) => { title('A gap in the loop'); D.circuit(C(12, ['on'], ['lamp', 'gap']), { dt: frame(t), id: 'i2', charges: true }); }, ask: ['A switch turns a lamp off. What does the switch really do?', ['It uses up the current', 'It makes a gap in the loop', 'It turns off the power pack'], 1, 'An open switch is just a gap that is easy to close again.'] },
    { t: 'The electrons are already there', p: '<p>Watch what happens when the switch closes. The electrons in <b>every</b> part of the wire start moving at the same time.</p><p>They don’t start in the power pack and race to the lamp. The wires are always full of electrons, just like a bike chain is always full of links. The power pack only <b>pushes</b> them.</p>',
      fig: (g, t) => { const on = t % 5 > 2; title(on ? 'Switch closed: they all move together' : 'Switch open: nothing moves'); D.circuit(C(12, [on ? 'on' : 'off'], ['lamp']), { dt: frame(t), id: 'i3', charges: true }); }, ask: ['Why does a lamp light up straight away, even with long wires?', ['Electrons race from the power pack to the lamp', 'Electrons are already in the lamp, and they all start moving together'], 1, 'Each electron actually moves very slowly, but they all start at once.'] },
    { t: 'What the power pack does', p: '<p>The number on the power pack is its <b>voltage</b>, measured in <b>volts (V)</b>. It tells you how much energy the pack gives to the charge.</p><p>The size of the current is measured in <b>amps (A)</b>.</p><p>Watch the lamp as the voltage goes up. These lamps are made for <b>12 V</b>, so 12 V is fully bright.</p>',
      fig: (g, t) => { const v = [4, 8, 12][Math.floor(t / 2.2) % 3]; title(`Power pack set to ${v} V`); D.circuit(C(v, ['on'], ['lamp']), { dt: frame(t), id: 'i4', charges: true, meters: true }); }, ask: ['The voltage goes from 4 V to 12 V. What happens to the current?', ['It gets bigger', 'It stays the same', 'It gets smaller'], 0, 'A bigger push makes the charge flow faster, so the lamp is brighter.'] },
    { t: 'Two ways to add a lamp', p: '<p>There are two ways to add a second lamp.</p><ul><li><b>In series:</b> both lamps are in the <b>same loop</b>. There is only one path.</li><li><b>In parallel:</b> each lamp is on its own <b>branch</b>. There is more than one path.</li></ul><p>Does it matter which way you choose? You’ll find out in activity 3.</p>',
      fig: () => { title('Series or parallel?'); two(C(0, ['on'], ['lamp', 'lamp']), C(0, ['on'], ['lamp'], ['lamp']), 0, { charges: false, meters: false, a: { title: 'Series: one path' }, b: { title: 'Parallel: two paths' } }); }, ask: ['Trace each circuit with your finger. In which one can you get back without going through both lamps?', ['Series', 'Parallel'], 1, 'In parallel, each lamp has its own path back to the power pack.'] },
  ];

  // ---- 1. Make it light ------------------------------------------------------------------------------------------------------------
  const FAULTS = [
    { v: 12, main: ['off', 'wire'], br: [['lamp', 'wire']], fix: 'switch', say: 'The switch was open, so there was a gap.' },
    { v: 0, main: ['on', 'wire'], br: [['lamp', 'wire']], fix: 'pack', say: 'The loop was complete, but nothing was pushing the charge. A circuit needs an energy source.' },
    { v: 12, main: ['on', 'wire'], br: [['broken', 'wire']], fix: 'lamp', say: 'The thin wire inside the lamp had snapped. That made a gap inside the lamp.' },
    { v: 12, main: ['on', 'wire'], br: [['lamp', 'gap']], fix: 'lead2', say: 'The second lead was missing. The current needs a way back to the power pack.' },
    { v: 12, main: ['on', 'badlead'], br: [['lamp', 'wire']], fix: 'lead1', hidden: true, say: 'The copper inside that lead had snapped, but the plastic outside looked fine. You can’t see a fault like that. You find it by swapping one part at a time.' },
  ];
  const FIX = { pack: ['Turn the power pack up to 12 V', c => { c.v = 12; }], switch: ['Close the switch', c => { c.main[0] = 'on'; }], lamp: ['Swap the lamp', c => { c.br[0][0] = 'lamp'; }], lead1: ['Swap the lead at the top', c => { c.main[1] = 'wire'; }], lead2: ['Swap the lead at the bottom', c => { c.br[0][1] = 'wire'; }] };
  const L = { part: url.get('mode') === 'light' ? pickUrl('part', 2) : 0, i: 0, c: M.clone(FAULTS[0]), tried: [], all: false, item: null, guess: null, on: false, log: {} };
  const lit = c => M.solve(c).total > 0.01, loadFault = i => { L.i = i; L.c = M.clone(FAULTS[i]); L.tried = []; };
  const light = {
    draw(dt) {
      if (!L.part) { title(L.all ? 'Every circuit works' : `Dead circuit ${L.i + 1} of ${FAULTS.length}`); D.circuit(L.c, { dt, id: 'f' }); return; }
      const c = C(12, ['on'], ['lamp', L.on ? L.item : 'gap']); title(L.on ? M.TESTS[L.item].name : 'Put something in the gap'); D.circuit(c, { dt, id: 't' });
    },
    side() {
      let h = parts(L.part, ['Find the fault', 'What conducts?']);
      if (!L.part) {
        if (L.all) return h + S.finished('you fixed five circuits', 'A circuit needs an <b>energy source</b>, a <b>complete loop</b> and parts that <b>conduct</b>. If it doesn’t work, check one part at a time.') + row(btn('data-part="1"', 'Next: what conducts?'));
        const F = FAULTS[L.i], ok = lit(L.c);
        h += `<p class="small muted">Circuit ${L.i + 1} of ${FAULTS.length}</p><h2>Why won’t it light?</h2><p>Something is wrong with this circuit. Look closely, then try a repair. ${F.hidden ? '<b>This fault can’t be seen from the outside.</b>' : ''}</p>${chips('fix', L.tried[L.tried.length - 1], Object.entries(FIX).map(([k, v]) => [k, v[0]]), { stack: true, off: ok })}`;
        if (ok) h += fb('good', `<b>It lights!</b> ${F.say}${L.tried.length > 1 ? ` It took you ${L.tried.length} tries.` : ''}`) + row(btn('data-next="1"', L.i < FAULTS.length - 1 ? 'Next circuit' : 'Finish'));
        else if (L.tried.length) h += fb('info', `Still no light, so that wasn’t the problem. You have ruled out ${L.tried.length} thing${L.tried.length > 1 ? 's' : ''}.${L.tried.length > 1 ? ' Follow the wire all the way around, and check each part for a gap.' : ''}`);
        return h;
      }
      const keys = Object.keys(M.TESTS), n = keys.filter(k => L.log[k]).length, T = L.item && M.TESTS[L.item];
      h += `<h2>What conducts?</h2><p>A <b>conductor</b> lets current through. An <b>insulator</b> doesn’t. Choose something, predict, then put it in the gap.</p>${chips('item', L.item, keys.map(k => [k, (L.log[k] ? '✓ ' : '') + M.TESTS[k].name]))}`;
      if (T && !L.on) h += `<h3>Will the lamp light?</h3>${chips('will', L.guess, [['yes', 'Yes, it conducts'], ['no', 'No, it’s an insulator']])}${row(btn('data-test="1"', 'Put it in the gap', false, !L.guess))}`;
      if (T && L.on) h += fb((L.guess === 'yes') === T.conducts ? 'good' : 'info', T.say);
      if (n) h += table(['Material', 'You predicted', 'Result'], keys.filter(k => L.log[k]).map(k => [M.TESTS[k].name, L.log[k] === 'yes' ? 'conductor' : 'insulator', M.TESTS[k].conducts ? '<b>conductor</b>' : 'insulator']));
      if (n >= 6 && L.log.lead) {
        h += quiz('metal', 'What is the best rule for your results?', [['Only metals conduct', 'Look at the pencil lead. Graphite isn’t a metal.'], ['Metals conduct, and so do a few other materials', ''], ['Hard things conduct', 'Glass is hard, but the lamp stayed off.']], 1, 'All metals conduct. Graphite and salty water do too, but not as well.');
        if (got('metal', 1)) h += S.finished('you can tell conductors from insulators', 'That is why a lead has copper on the inside and plastic on the outside.') + row(btn('data-mode="current"', 'Next: where does the current go?'));
      } else if (n) h += `<p class="small muted">Test at least six things, with the pencil lead as one of them.</p>`;
      return h;
    },
    click(d) {
      onQuiz(d); if (d.part !== undefined) L.part = +d.part;
      if (d.fix && !lit(L.c)) { if (!L.tried.includes(d.fix)) L.tried.push(d.fix); else { L.tried = L.tried.filter(x => x !== d.fix).concat(d.fix); } FIX[d.fix][1](L.c); }
      if (d.next) { if (L.i < FAULTS.length - 1) loadFault(L.i + 1); else L.all = true; }
      if (d.item) { L.item = d.item; L.guess = L.log[d.item] || null; L.on = !!L.log[d.item]; } if (d.will) L.guess = d.will; if (d.test && L.guess) { L.on = true; L.log[L.item] = L.guess; }
      if (d.again) { if (!L.part) { L.all = false; loadFault(0); } else { L.log = {}; L.item = null; L.on = false; L.guess = null; forget('metal'); } }
    },
  };

  // ---- predict, observe, explain: dt is passed on so that the charges keep moving --------------------------------------------------------
  let DT = 0; const poe = o => { const m = Poe.predict(o), d = m.draw; m.draw = dt => { DT = dt; d(dt); }; return m; };
  const amm = hide => ({ k: 'ammeter', hide }), P = { k: 'lamp', tag: 'P' }, Q = { k: 'lampq', tag: 'Q' };

  // ---- 2. Where does the current go? ------------------------------------------------------------------------------------------------------
  const current = poe({
    title: 'Where does the current go?', next: ['Next: add another lamp', 'add'], done: ['you followed the current', 'The current is the <b>same</b> all the way around one loop. A lamp takes <b>energy</b> from the charge. It doesn’t use up the charge.'],
    rounds: [
      { title: 'Before and after a lamp', intro: 'The electrons go up through the bottom ammeter, through the lamp, and then through the top ammeter. The bottom one reads <b>1.00 A</b>.', ask: 'what does the top ammeter read, after the lamp?', options: [['less', 'Less than 1 A, because the lamp uses some up'], ['same', 'Exactly 1 A'], ['zero', '0 A, because the lamp uses it all']], right: 'same', go: 'Read the top ammeter', secs: 5,
        draw: (g, s) => D.circuit(C(12, ['on'], [amm(s.p < 0.45), 'lamp', amm(false)]), { dt: DT, id: 'c1', k: 1.15, meters: false }),
        saw: 'Both ammeters read 1.00 A.', whyAsk: 'why are they the same?', why: [['none', 'Electrons don’t get used up. Every one that goes into the lamp comes out again', ''], ['refill', 'The power pack tops up the electrons after the lamp', 'The wire goes straight from the lamp to the ammeter. There is nothing there to add more.'], ['small', 'The lamp is small, so it only uses a little', 'The readings are exactly the same, not nearly the same.']], whyRight: 'none', because: 'Think of a bike chain. The same number of links come off the back wheel as go onto it.' },
      { title: 'Two different lamps', intro: 'P and Q are different kinds of lamp, in one loop. Q is brighter than P here. There is an ammeter between them.', ask: 'where is the current biggest?', options: [['first', 'Before the first lamp'], ['mid', 'Between the lamps'], ['same', 'It’s the same everywhere']], right: 'same', go: 'Read all three ammeters', secs: 5,
        draw: (g, s) => D.circuit(C(12, ['on'], [amm(s.p < 0.7), P, amm(s.p < 0.5), Q, amm(s.p < 0.3)]), { dt: DT, id: 'c2', k: 0.98, meters: false }),
        saw: 'All three read 0.25 A.', whyAsk: 'so why is one lamp brighter?', why: [['kind', 'Q has more resistance, so more energy is transferred there', ''], ['near', 'Q is closer to the start, so it gets the current first', 'All of the electrons start moving together. No lamp is first. You can test this in activity 5.'], ['more', 'Q gets more current than P', 'Look at the ammeters again.']], whyRight: 'kind', because: 'Lamps in one loop always have the same current. How much energy each one gets depends on its resistance.' },
      { title: 'What does the lamp take?', intro: 'The current is the same before and after the lamp. But the lamp gives out light and heat, so it must take something.', ask: 'what is different about the electrons after the lamp?', options: [['few', 'There are fewer of them'], ['slow', 'They move more slowly'], ['energy', 'They carry less energy']], right: 'energy', go: 'Show the energy', secs: 6,
        draw: (g, s) => D.circuit(C(12, ['on'], ['lamp']), { dt: DT, id: 'c3', energy: s.p > 0.2 || S.on('energy'), charges: true }),
        saw: 'The yellow glow shows the energy. Each electron reaches the lamp with energy from the power pack, and leaves without it. There are just as many, and they move just as fast.', whyAsk: 'where do they get more energy?', why: [['pack', 'From the power pack, each time they go around', ''], ['wire', 'From the wires', 'The wires only carry them.'], ['lamp', 'From the lamp', 'The lamp is where the energy goes.']], whyRight: 'pack', because: 'It’s like a delivery run. The truck picks up a load at the warehouse, drops it at the house, and drives back empty for more. The truck isn’t used up.' },
    ],
  });

  // ---- 3. Add another lamp ----------------------------------------------------------------------------------------------------------
  const A = { g: {}, on: false, n: [1, 1], seen: {}, t: 0 };
  const DIM = [['brighter', 'Brighter'], ['same', 'The same'], ['dimmer', 'Dimmer']], bright = P => { const f = P / 12; return f > 0.98 ? 'full' : f > 0.2 ? '¼ of the power' : '<sup>1</sup>⁄<sub>9</sub> of the power'; };
  const note = () => { if (A.on) A.n.forEach((n, i) => { A.seen[i + '-' + n] = true; }); };
  const rowOf = (i, n) => { const c = i ? M.parallel(n) : M.series(n), s = M.solve(c), a = M.at(c, s, 0, 0); return [n, M.amps(s.total), M.volts(a.V), bright(a.P)]; };
  const stepper = i => `<div class="team"><b>${i ? 'Parallel' : 'Series'}</b><div class="n"><button type="button" data-lamps="${i}-" aria-label="Fewer lamps in ${i ? 'parallel' : 'series'}" ${A.n[i] < 2 ? 'disabled' : ''}>−</button><span>${A.n[i]}</span><button type="button" data-lamps="${i}+" aria-label="More lamps in ${i ? 'parallel' : 'series'}" ${A.n[i] > 2 ? 'disabled' : ''}>+</button></div></div>`;
  const add = {
    draw(dt) { title(A.on ? 'Same lamps, joined in two ways' : 'Two copies of the same circuit'); two(M.series(A.n[0]), M.parallel(A.n[1]), dt, { a: { title: A.on ? 'Series: one loop' : 'Circuit 1' }, b: { title: A.on ? 'Parallel: branches' : 'Circuit 2' } }); },
    side() {
      if (!A.on) return `<h2>Add another lamp</h2><p>Both circuits have one lamp, and it is fully bright. You are going to add a second lamp to each one, in two different ways.</p><h3>Circuit 1: put it in the same loop (series)</h3><p class="small">Compared with now, each lamp will be…</p>${chips('ga', A.g.a, DIM)}<h3>Circuit 2: put it on a new branch (parallel)</h3><p class="small">Compared with now, each lamp will be…</p>${chips('gb', A.g.b, DIM)}${row(btn('data-addon="1"', 'Add the lamps', false, !A.g.a || !A.g.b))}`;
      const rows = i => [1, 2, 3].filter(n => A.seen[i + '-' + n]).map(n => rowOf(i, n)), full = [2, 3].every(n => A.seen['0-' + n] && A.seen['1-' + n]);
      let h = `<h2>Add another lamp</h2>${fb(A.g.a === 'dimmer' && A.g.b === 'same' ? 'good' : 'info', `<b>Series: dimmer. Parallel: the same.</b> You said ${DIM.find(x => x[0] === A.g.a)[1].toLowerCase()} for series and ${DIM.find(x => x[0] === A.g.b)[1].toLowerCase()} for parallel.`)}<p>Now try <b>three</b> lamps in each. Turn on <b>Meters</b> or <b>Moving charges</b> to see what else changes.</p><div class="teams">${stepper(0)}${stepper(1)}</div>`;
      h += `<h3>Series</h3>${table(['Lamps', 'Current from the pack', 'Voltage across each lamp', 'Each lamp gets'], rows(0))}<h3>Parallel</h3>${table(['Lamps', 'Current from the pack', 'Voltage across each lamp', 'Each lamp gets'], rows(1))}`;
      if (!full) return h + '<p class="small muted">Get to three lamps in both circuits to unlock the questions.</p>';
      h += quiz('aS', '1. Why do lamps get dimmer in series?', [['The first lamp uses up the current', 'You tested this in activity 2. The current is the same everywhere in a loop.'], ['They share the voltage, and there is less current', ''], ['The power pack gets tired', 'It is still giving 12 V.']], 1, 'Every lamp adds more <b>resistance</b> to the one path, so less current flows. The 12 V is shared between the lamps.');
      if (got('aS', 1)) h += quiz('aP', '2. Why do they stay bright in parallel?', [['Each lamp has its own path, with the full 12 V across it', ''], ['The current splits, so each one gets half as much as before', 'Look at your table. The pack gives <b>more</b> current when you add a branch, so nobody misses out.'], ['The branches are shorter', 'The length of these wires makes no real difference.']], 0, 'Each branch is joined straight across the power pack, so it gets the full 12 V.');
      if (got('aP', 0)) h += quiz('aB', '3. A friend says, “A power pack always gives out the same current.” What do your tables show?', [['They are right', 'Look down the “Current from the pack” column.'], ['They are wrong. The current depends on what is joined to it', '']], 1, 'It was the <b>voltage</b> that stayed at 12 V. The current changed every time you added a lamp.');
      if (got('aB', 1)) h += S.finished('you know why it matters how you join them', '<b>Series:</b> one path, shared voltage, dimmer lamps. <b>Parallel:</b> more paths, full voltage each, and more current from the pack.') + row(btn('data-mode="measure"', 'Next: measure it'));
      return h;
    },
    click(d) {
      onQuiz(d); if (d.ga) A.g.a = d.ga; if (d.gb) A.g.b = d.gb; if (d.addon && A.g.a && A.g.b) { A.on = true; A.n = [2, 2]; A.seen = { '0-1': true, '1-1': true }; note(); }
      if (d.lamps) { const i = +d.lamps[0]; A.n[i] = Math.max(1, Math.min(3, A.n[i] + (d.lamps[1] === '+' ? 1 : -1))); note(); const key = d.lamps; queueMicrotask(() => { const b = document.querySelector(`[data-lamps="${key}"]`); if (b) b.focus({ preventScroll: true }); }); }
      if (d.again) { Object.assign(A, { g: {}, on: false, n: [1, 1], seen: {} }); forget('aS', 'aP', 'aB'); }
    },
  };

  // ---- 4. Measure it --------------------------------------------------------------------------------------------------------------------
  const R = { part: url.get('mode') === 'measure' ? pickUrl('part', 3) : 0, a: null, v: null, kind: 'series', volts: 12, log: [] };
  const across = [['loop', 'In the loop, in series with the lamp'], ['across', 'Across the lamp, on its own branch']];
  const place = {
    draw(dt) {
      const m = !R.a ? 'none' : R.a !== 'loop' ? 'abad' : !R.v ? 'aok' : R.v === 'loop' ? 'vbad' : 'ok';
      const c = { none: C(12, ['on', 'wire'], ['lamp']), abad: C(12, ['on', 'wire'], ['lamp'], ['ammeter']), aok: C(12, ['on', 'ammeter'], ['lamp']), vbad: C(12, ['on', 'ammeter', 'voltin'], ['lamp']), ok: Object.assign(C(12, ['on', 'ammeter'], ['lamp']), { volts: true }) }[m];
      title({ none: 'Where do the meters go?', abad: 'The power pack has cut out!', aok: 'Ammeter in the loop', vbad: 'The lamp has gone out', ok: 'Both meters are in the right place' }[m]);
      D.circuit(c, { dt, id: 'm' + m, hot: m === 'abad' ? 0.55 + 0.1 * Math.sin(S.clock * 3) : 0, path: [0, 1, 2, 4, 5] });
    },
    side() {
      let h = `<h2>Where do the meters go?</h2><p>An <b>ammeter</b> measures <b>current</b>, so the current has to go through it. A <b>voltmeter</b> compares the <b>energy</b> of the charge on two sides of a part.</p><h3>1. Where should the ammeter go?</h3>${chips('am', R.a, across, { stack: true })}`;
      if (R.a === 'across') h += fb('bad', '<b>Short circuit!</b> An ammeter has almost no resistance, so a huge current rushed through it and missed the lamp. The power pack cut out to protect itself. In a real prac, this can damage the ammeter.');
      if (R.a === 'loop') { h += fb('good', 'Yes. All of the current in the lamp goes through the ammeter too. It reads <b>1.00 A</b>.') + `<h3>2. Where should the voltmeter go?</h3>${chips('vm', R.v, across, { stack: true })}`; if (R.v === 'loop') h += fb('bad', 'The lamp went out. A voltmeter has a <b>huge</b> resistance, so hardly any current can get through it. It has blocked the loop.'); }
      if (R.a === 'loop' && R.v === 'across') h += fb('good', 'Yes. One side of the voltmeter touches the wire before the lamp, and the other touches the wire after it. It reads <b>12 V</b>.') + S.finished('both meters are connected properly', '<b>A</b>mmeter: in the loop (series). <b>V</b>oltmeter: across the part (parallel).') + row(btn('data-part="1"', 'Next: find the pattern'));
      return h;
    },
    click(d) { if (d.am) { R.a = d.am; R.v = null; } if (d.vm) R.v = d.vm; if (d.again) R.a = R.v = null; },
  };
  const readings = (k, v) => { const c = k === 'series' ? C(v, ['on', 'ammeter'], ['lamp', 'ammeter', 'lamp', 'ammeter']) : C(v, ['on', 'ammeter'], ['lamp', 'ammeter'], ['lamp', 'ammeter']); c.volts = true; return c; };
  const pattern = {
    draw(dt) { title(R.kind === 'series' ? 'Two lamps in series' : 'Two lamps in parallel'); D.circuit(readings(R.kind, R.volts), { dt, id: 'r' + R.kind, k: R.kind === 'series' ? 1.02 : 1.12, meters: false }); },
    side() {
      const rows = k => R.log.filter(l => l[0] === k), n = { series: rows('series').length, parallel: rows('parallel').length }, done = n.series > 1 && n.parallel > 1, here = R.log.some(l => l[0] === R.kind && l[1] === R.volts), H = R.volts / 12;
      let h = `<h2>Find the pattern</h2><p>Take readings for <b>both</b> circuits, at two or more voltages each.</p><h3>Circuit</h3>${chips('kind', R.kind, [['series', 'Series'], ['parallel', 'Parallel']])}<h3>Power pack</h3>${chips('volts', R.volts, [2, 4, 6, 8, 10, 12].map(v => [v, v + ' V']))}${row(btn('data-rec="1"', here ? 'Recorded ✓' : 'Record these readings', false, here))}`;
      if (n.series) h += `<h3>Series</h3>${table(['Pack', 'Current, all three meters', 'Lamp 1', 'Lamp 2'], rows('series').map(([, v]) => [v + ' V', M.amps(v / 24), M.volts(v / 2), M.volts(v / 2)]))}`;
      if (n.parallel) h += `<h3>Parallel</h3>${table(['Pack', 'Main current', 'Branch 1', 'Branch 2', 'Lamp 1', 'Lamp 2'], rows('parallel').map(([, v]) => [v + ' V', M.amps(v / 6), M.amps(v / 12), M.amps(v / 12), v + ' V', v + ' V']))}`;
      if (!done) return h + `<p class="small muted">Recorded so far: ${n.series} for series and ${n.parallel} for parallel. You need two of each.</p>`;
      const add2 = 'Add the two numbers up and compare them with the pack.';
      h += quiz('mSV', '1. In series, how are the two lamp voltages linked to the pack?', [['Each one is the same as the pack', 'Look at the Lamp 1 and Pack columns.'], ['They add up to the pack', '']], 1, 'The voltage is <b>shared</b>. The two lamps add up to the supply.');
      if (got('mSV', 1)) h += quiz('mPI', '2. In parallel, how are the two branch currents linked to the main current?', [['They add up to the main current', ''], ['Each one is the same as the main current', add2.replace('pack', 'main current')]], 0, 'The current <b>splits</b> at the junction and joins up again. None is lost.');
      if (got('mPI', 0)) h += quiz('mPV', '3. In parallel, what is the voltage across each lamp?', [['Half of the pack', 'Look at the Lamp 1 and Pack columns in the parallel table.'], ['The same as the pack', '']], 1, 'Every branch gets the <b>full</b> supply voltage.');
      if (got('mPV', 1)) h += S.finished('you found the rules for series and parallel', '<b>Series:</b> same current, shared voltage. <b>Parallel:</b> same voltage, shared current.') + row(btn('data-part="2"', 'Next: use the rules'));
      return h;
    },
    click(d) { onQuiz(d); if (d.kind) R.kind = d.kind; if (d.volts) R.volts = +d.volts; if (d.rec && !R.log.some(l => l[0] === R.kind && l[1] === R.volts)) { R.log.push([R.kind, R.volts]); R.log.sort((a, b) => a[1] - b[1]); } if (d.again) { R.log = []; forget('mSV', 'mPI', 'mPV'); } },
  };
  const pick = (r, a) => a[Math.floor(r() * a.length)], L2 = r => ({ k: 'lamp', r }), n2 = x => String(Math.round(x * 100) / 100), hint = '#ffd166', an = v => (v === 8 ? 'an 8' : 'a ' + v);
  const show = (c, notes, k) => D.circuit(c, { dt: DT, id: 'num', k: k || 1.15, notes, meters: false });
  const work = Poe.numbers({
    title: 'Use the rules', next: ['Next: predict and test', 'predict'], done: ['you can work out missing readings', 'Series: the voltages add up. Parallel: the currents add up.'],
    make: [
      r => { const v = pick(r, [8, 10, 12]), a = pick(r, [2, 3, 5]), I = 0.5; return { title: 'A missing voltage', story: `Two different lamps are in <b>series</b> with ${an(v)} V supply. The voltage across lamp 1 is <b>${a} V</b>.`, ask: 'What is the voltage across lamp 2?', answer: v - a, unit: 'V', tip: 'In series, the two voltages add up to the supply.', work: `${a} + ? = ${v}, so it’s ${v} − ${a} = <b>${v - a} V</b>.`, draw: (g, s) => show(C(v, ['on'], [L2(a / I), L2((v - a) / I)]), [[0, 0, `lamp 1: ${a} V`], [0, 1, s.solved ? `lamp 2: ${v - a} V` : 'lamp 2: ? V', hint]]) }; },
      r => { const n = pick(r, [2, 3]), v = pick(r, n === 2 ? [6, 8, 10] : [6, 12]); return { title: 'Sharing equally', story: `${n === 2 ? 'Two' : 'Three'} <b>identical</b> lamps are in <b>series</b> with ${an(v)} V supply.`, ask: 'What is the voltage across each lamp?', answer: v / n, unit: 'V', tip: 'Identical lamps in series share the voltage equally.', work: `${v} ÷ ${n} = <b>${v / n} V</b> each.`, draw: (g, s) => show(M.series(n, v), Array.from({ length: n }, (_, i) => [0, i, s.solved ? `${v / n} V` : '? V', hint]), n > 2 ? 1 : 1.15) }; },
      r => { const a = pick(r, [0.2, 0.3, 0.4]), b = pick(r, [0.5, 0.6, 0.9]); return { title: 'The main current', story: `Two different lamps are in <b>parallel</b> on a 12 V supply. One branch carries <b>${a} A</b> and the other carries <b>${b} A</b>.`, ask: 'What current comes from the power pack?', answer: a + b, unit: 'A', tip: 'In parallel, the branch currents add up to the main current.', work: `${a} + ${b} = <b>${n2(a + b)} A</b>.`, draw: (g, s) => show(C(12, ['on', 'wire'], [L2(12 / a)], [L2(12 / b)]), [[0, 0, `${a} A`], [1, 0, `${b} A`], ['m', 1, s.solved ? `${n2(a + b)} A` : '? A', hint]]) }; },
      r => { const a = pick(r, [0.2, 0.4, 0.5]), t = pick(r, [0.7, 0.9, 1.2]); return { title: 'A missing branch', story: `The power pack supplies <b>${t} A</b> to two lamps in <b>parallel</b>. One branch carries <b>${a} A</b>.`, ask: 'What current is in the other branch?', answer: t - a, unit: 'A', tip: 'The two branches add up to the main current, so take one away.', work: `${t} − ${a} = <b>${n2(t - a)} A</b>.`, draw: (g, s) => show(C(12, ['on', 'wire'], [L2(12 / a)], [L2(12 / (t - a))]), [['m', 1, `${t} A`], [0, 0, `${a} A`], [1, 0, s.solved ? `${n2(t - a)} A` : '? A', hint]]) }; },
      r => { const v = pick(r, [4, 6, 10]), I = pick(r, [0.2, 0.3, 0.4]); return { title: 'Which rule do you need?', story: `Two lamps are in <b>series</b> with ${an(v)} V supply. The current in lamp 1 is <b>${I} A</b>.`, ask: 'What is the current in lamp 2?', answer: I, unit: 'A', tip: 'How many paths are there? Does current get used up?', work: `There is one path, so the current is the same everywhere: <b>${I} A</b>.`, draw: (g, s) => show(C(v, ['on'], [L2(v / I * 0.6), L2(v / I * 0.4)]), [[0, 0, `lamp 1: ${I} A`], [0, 1, s.solved ? `lamp 2: ${I} A` : 'lamp 2: ? A', hint]]) }; },
      r => { const v = pick(r, [6, 8, 12]); return { title: 'One more branch', story: `Three identical lamps are in <b>parallel</b> with ${an(v)} V supply.`, ask: 'What is the voltage across each lamp?', answer: v, unit: 'V', tip: 'Does each branch share the voltage, or get all of it?', work: `Every branch is joined straight across the supply, so each lamp gets the full <b>${v} V</b>.`, draw: (g, s) => show(M.parallel(3, v), [0, 1, 2].map(j => [j, 0, s.solved ? `${v} V` : '? V', hint]), 1) }; },
    ],
  });
  { const d = work.draw; work.draw = dt => { DT = dt; d(dt); }; }
  const three = [place, pattern, work], measure = { draw(dt) { three[R.part].draw(dt); }, side() { return parts(R.part, ['Connect the meters', 'Find the pattern', 'Use the rules']) + three[R.part].side(); }, click(d) { if (d.part !== undefined) { R.part = +d.part; return; } three[R.part].click(d); }, input(el) { if (R.part === 2) work.input(el); } };

  // ---- 5. Predict and test ------------------------------------------------------------------------------------------------------------
  const solo = (c, o) => D.circuit(c, Object.assign({ dt: DT, id: 'p' }, o)), late = s => s.p > 0.4;
  const predict = poe({
    title: 'Predict and test', next: ['Next: design jobs', 'jobs'], done: ['you tested seven tricky circuits', 'A change in <b>one place</b> can change the <b>whole circuit</b>. To predict it, look for the paths first.'],
    rounds: [
      { title: 'Move the switch', intro: 'The switch is usually on the + side of the lamp. Now it’s on the <b>other side</b>, between the lamp and the − terminal.', ask: 'the switch is opened. What does the lamp do?', options: [['off', 'It goes off'], ['on', 'It stays on, because the current still gets to it'], ['dim', 'It gets dimmer']], right: 'off', go: 'Open the switch', secs: 5,
        draw: (g, s) => solo(C(12, ['wire'], ['lamp', late(s) ? 'off' : 'on'])), saw: 'The lamp went off straight away.', whyAsk: 'why does the position not matter?', why: [['gap', 'A gap anywhere stops the current everywhere in the loop', ''], ['back', 'The electrons turned back at the switch', 'They don’t turn around. They all stop.'], ['luck', 'It would only stay on if the switch was on the + side', 'You have seen that position too, and it turned the lamp off.']], whyRight: 'gap', because: 'It’s one loop. If the charge can’t move in one place, it can’t move anywhere.' },
      { title: 'Swap two lamps', intro: 'P and Q are different kinds of lamp, in <b>series</b>. Q is on the bottom, and it’s brighter.', ask: 'they swap places. Which one is brighter now?', options: [['p', 'P, because it’s on the bottom now'], ['q', 'Still Q'], ['same', 'They are the same']], right: 'q', go: 'Swap them', secs: 5,
        draw: (g, s) => solo(C(12, ['on'], late(s) ? [Q, P] : [P, Q])), saw: 'Q is still the brighter one, on the top.', why: [['kind', 'The current is the same in both places, so only the kind of lamp matters', ''], ['mem', 'Q got warmed up first', 'If you started again with Q on the top, you would get the same result.'], ['top', 'The top lamp always gets more', 'Q was brighter on the bottom as well.']], whyRight: 'kind', because: 'No lamp comes “first”. Q has more resistance, so it gets a bigger share of the voltage wherever you put it.' },
      { title: 'Unscrew a lamp', intro: 'One lamp is unscrewed from a series circuit, and one from a parallel circuit.', ask: 'what happens to the lamps that are left?', options: [['both', 'They both go off'], ['par', 'The series one goes off. The parallel one stays on'], ['none', 'They both stay on']], right: 'par', go: 'Unscrew them', secs: 5,
        draw: (g, s) => { const x = late(s) ? 'gap' : 'lamp'; two(C(12, ['on'], ['lamp', x]), C(12, ['on'], ['lamp'], [x]), DT, { a: { title: 'Series' }, b: { title: 'Parallel' } }); }, saw: 'The series lamp went off. The parallel lamp stayed just as bright.', why: [['path', 'The parallel lamp still has a complete loop of its own', ''], ['more', 'The parallel power pack is stronger', 'Both power packs are set to 12 V.'], ['jump', 'The current jumps across the gap in parallel', 'It doesn’t need to. Follow the other branch with your finger.']], whyRight: 'path', because: 'That is why one broken light doesn’t turn off your whole house.' },
      { title: 'A wire across a lamp', intro: 'Two lamps are in <b>series</b>. A plain wire is clipped from one side of the bottom lamp to the other.', ask: 'what happens?', options: [['bottom', 'The bottom lamp goes off, and the top one doesn’t change'], ['bright', 'The bottom lamp goes off, and the top one gets brighter'], ['nothing', 'Nothing changes'], ['both', 'They both go off']], right: 'bright', go: 'Clip on the wire', secs: 5,
        draw: (g, s) => solo(C(12, ['on'], ['lamp', late(s) ? { k: 'lamp', bypass: true } : 'lamp'])), saw: 'The bottom lamp went off, and the top lamp is now fully bright.', why: [['skip', 'The current takes the easy path, so there is only one lamp left to push through', ''], ['left', 'The bottom lamp’s light went to the top lamp', 'Light doesn’t travel through wires. Think about resistance.'], ['add', 'The wire added more energy', 'A wire is not an energy source.']], whyRight: 'skip', because: 'The wire has almost no resistance, so nearly all of the current takes it. With less resistance in the loop, the current doubles, and the top lamp gets the full 12 V.' },
      { title: 'Which battery goes flat first?', intro: 'Now each circuit runs on a <b>battery</b>, not a power pack. One has two lamps in series. The other has two in parallel.', ask: 'which battery goes flat first?', options: [['ser', 'Series'], ['par', 'Parallel'], ['tie', 'Both at the same time']], right: 'par', go: 'Leave them on', secs: 8,
        draw: (g, s) => { const f = Math.min(1, s.p * 1.05), a = 1 - f * 0.28, b = Math.max(0, 1 - f * 1.12), dead = b <= 0; two(M.series(2), C(dead ? 0 : 12, ['on'], ['lamp'], ['lamp']), DT, { source: 'battery', dia: false, a: { title: 'Series', batt: a }, b: { title: 'Parallel', batt: b } }); }, saw: 'The parallel battery went flat first. The series one still had plenty left.', why: [['cur', 'In parallel, more current flows, so energy is used faster', ''], ['volt', 'In parallel, the battery has a higher voltage', 'They are the same kind of battery.'], ['wire', 'There is more wire to fill up', 'The wires are already full of electrons.']], whyRight: 'cur', because: 'Two in parallel take four times the current of two in series: 2 A instead of 0.5 A. Brighter lamps have to get that energy from somewhere.' },
      { title: 'A wire across the power pack', intro: 'A lamp is on. Then a plain wire is joined straight across the power pack, next to the lamp. <b>Only do this one on a screen.</b>', ask: 'what happens?', options: [['same', 'The lamp stays on, just as bright'], ['more', 'The lamp gets brighter'], ['cut', 'The lamp goes off, and the power pack cuts out']], right: 'cut', go: 'Join the wire', secs: 6,
        draw: (g, s) => solo(late(s) ? C(12, ['on'], ['wire'], ['lamp']) : C(12, ['on'], ['gap'], ['lamp']), { hot: s.p > 0.4 ? 0.9 - 0.6 * ease((s.p - 0.6) / 0.4) : 0, path: [0, 3, 5] }), saw: 'A huge current rushed through the wire. The power pack switched itself off, so the lamp went out.', whyAsk: 'why was the current so big?', why: [['low', 'The wire has almost no resistance', ''], ['len', 'The wire was too long', 'A longer wire has a little <b>more</b> resistance, which would make the current smaller.'], ['two', 'Two paths always double the current', 'This was much more than double.']], whyRight: 'low', because: 'This is a <b>short circuit</b>. The wire gets very hot. A power pack has a cut-out to protect it, but a battery doesn’t. Shorted batteries can burn you or start a fire.' },
      { title: 'A tricky one', intro: 'Lamp A is in the main loop. Lamps B and C are on branches after it.', ask: 'lamp C is unscrewed. What happens to A and B?', options: [['same', 'Nothing changes'], ['both', 'They both get brighter'], ['mix', 'A gets dimmer and B gets brighter'], ['down', 'They both get dimmer']], right: 'mix', go: 'Unscrew C', secs: 6,
        draw: (g, s) => solo(C(12, ['on', { k: 'lamp', tag: 'A' }], [{ k: 'lamp', tag: 'B' }], [late(s) ? 'gap' : { k: 'lamp', tag: 'C' }])), saw: 'A got dimmer and B got brighter. Now they are the same.', why: [['paths', 'With one path fewer, less current flows through A. But B now gets all of it', ''], ['near', 'C’s energy went to B because it’s closer', 'Being closer makes no difference. Count the paths.'], ['pack', 'The power pack gave less voltage', 'It’s still set to 12 V.']], whyRight: 'paths', because: 'A and B are now just two lamps in series, so they match. Before, the current through A had to split between B and C.' },
    ],
  });

  // ---- 6. Design jobs ------------------------------------------------------------------------------------------------------------------
  const N = M.JOBS.length, J = { i: url.get('mode') === 'jobs' ? pickUrl('job', N + 1) : 0, c: null, tool: 'wire', res: null, tries: 0, done: {}, sel: null, k: ['fridge'], trip: false, shown: false };
  const loadJob = i => { J.i = i; J.c = i < N ? M.JOBS[i].start() : null; J.tool = 'wire'; J.res = null; J.tries = 0; J.sel = null; J.shown = false; }; loadJob(J.i);
  const TOOL = { wire: 'Wire', lamp: 'Lamp', bell: 'Doorbell', on: 'Switch', gap: 'Take it out' }, SLOT = { wire: 'wire', lamp: 'lamp', bell: 'doorbell', on: 'switch (closed)', off: 'switch (open)', gap: 'gap' };
  const putPart = (w, i) => { const a = w === 'm' ? J.c.main : J.c.br[w]; J.sel = [w, i]; a[i] = J.tool === 'on' ? (a[i] === 'on' ? 'off' : 'on') : J.tool; J.res = null; };
  const plates = () => M.solve(M.kitchen(J.k), M.BREAKER);
  let geo = null;
  const jobs = {
    draw(dt) {
      if (J.i === N) {
        const s = plates(), hot = s.trip || J.k.length > 1 ? Math.min(0.75, s.wanted / 30) : 0; S.text('Current in the main wires', 228, 550, 17, '#cfe3ee', 'right', 600); title(s.trip ? 'The circuit breaker has tripped' : 'Kitchen circuit, 230 V'); D.circuit(M.kitchen(J.k), { dt: dt * Math.cos(S.clock * 5), energy: false, id: 'k', k: 0.95, rect: [16, 56, 968, 440], limit: M.BREAKER, slow: 0.35, source: 'mains', meters: false });
        // How much current the wires in the wall are asked to carry.
        S.box(240, 532, 520, 34, 8, '#22384a'); S.box(240, 532, Math.min(520, s.wanted / 26 * 520), 34, 8, s.trip ? RED : hot > 0.45 ? GOLD : GREEN); S.line([[240 + 20 / 26 * 520, 522], [240 + 20 / 26 * 520, 576]], '#fff', 3); S.text('breaker trips at 20 A', 240 + 400, 594, 17, '#fff', 'center', 700); S.text(`${s.wanted.toFixed(1)} A`, 250, 550, 20, s.trip || s.wanted > 2 ? '#14211a' : '#fff', 'left', 800);
        return;
      }
      title(M.JOBS[J.i].name); geo = D.circuit(J.c, { dt, id: 'j' + J.i, k: 1.05, slots: true, sel: J.sel, say: M.solve(J.c).trip ? 'Short circuit! There is a path with no lamp in it.' : '' }).g;
    },
    press(x, y) { if (J.i < N && geo) { const q = D.hit(geo, x, y); if (q) putPart(q.w, q.i); } },
    side() {
      let h = `<div class="chips parts">${[...M.JOBS.map(j => j.name), 'Kitchen overload'].map((n, i) => `<button type="button" class="chip" data-job="${i}" aria-pressed="${i === J.i}">${J.done[i] ? '✓ ' : ''}${n}</button>`).join('')}</div>`;
      const all = Object.keys(J.done).length === N + 1, end = all ? S.finished('you finished every job', 'Use <b>series</b> when one thing should control everything, like a main switch. Use <b>parallel</b> when things should work by themselves.') : '';
      if (J.i === N) {
        const s = plates(), three3 = ['kettle', 'toaster', 'heater'], onNow = three3.filter(k => J.k.includes(k)); if (s.trip) J.trip = true;
        h += `<h2>Kitchen overload</h2><p>The power points in a kitchen are wired in <b>parallel</b>, so everything gets 230 V. A <b>circuit breaker</b> switches them all off if the wires have to carry more than 20 A.</p><p>It’s a cold morning. The fridge has to stay on. Turn on the kettle, the toaster and the heater.</p><p class="small muted">The electrons move back and forth here because mains electricity is <b>alternating current</b> (AC).</p>${chips('app', '', ['kettle', 'toaster', 'heater'].map(k => [k, `${M.PARTS[k].name}: ${J.k.includes(k) ? 'ON' : 'off'}`]))}`;
        if (s.trip) h += fb('bad', `<b>Everything went off, even the fridge.</b> Each thing you turned on added a branch. The main wires were asked to carry ${s.wanted.toFixed(1)} A.`);
        else if (J.trip) h += fb('good', `The breaker is happy again. The wires are carrying ${s.wanted.toFixed(1)} A.`); else h += fb('info', `${onNow.length ? `The main wires are carrying ${s.wanted.toFixed(1)} A.` : 'Only the fridge is on.'}`);
        if (J.trip && !s.trip) { h += quiz('kb', 'The family still wants all three on. What is the safest fix?', [['Use a breaker that trips at 30 A', 'The wires in the wall are only safe up to a certain current. They could overheat and start a fire before a 30 A breaker trips.'], ['Plug the heater into a different circuit, such as in the lounge room', ''], ['Join the three appliances in series', 'They would have to share the 230 V, so none of them would work properly.'], ['Use a power board', 'All of the current still goes through the same wires in the wall.']], 1, 'Homes have several circuits, each with its own breaker. Spreading things out keeps the current in each one safe.'); if (got('kb', 1)) { J.done[N] = true; const fin = Object.keys(J.done).length === N + 1; h += fin ? S.finished('you finished every job', 'Use <b>series</b> when one thing should control everything, like a main switch or a circuit breaker. Use <b>parallel</b> when things should work by themselves.') : fb('good', 'Job done. Try the other jobs too.'); } }
        return h;
      }
      const j = M.JOBS[J.i], cell = (w, i, p) => `<button type="button" class="slot${J.sel && J.sel[0] === w && J.sel[1] === i ? ' sel' : ''}" data-slot="${w}-${i}">${SLOT[p]}</button>`;
      h += `<h2>${j.name}</h2><p>${j.brief}</p><h3>1. Choose a part</h3>${chips('tool', J.tool, j.parts.map(p => [p, TOOL[p]]))}<h3>2. Tap a slot on the screen, or here</h3><table class="t slots"><tr><th>Main loop</th><td>${J.c.main.map((p, i) => cell('m', i, p)).join('')}</td></tr>${J.c.br.map((b, k) => `<tr><th>Branch ${k + 1}</th><td>${b.map((p, i) => cell(k, i, p)).join('')}</td></tr>`).join('')}</table><p class="small muted">${J.tool === 'on' ? 'Tap a switch again to open or close it.' : 'You can leave a whole branch empty if you don’t need it.'}</p>${row(btn('data-check="1"', 'Test my circuit'), btn('data-clear="1"', 'Clear', true), J.tries > 2 && !J.done[J.i] ? btn('data-showme="1"', 'Show me one answer', true) : '')}`;
      if (J.res) { h += `<ul class="checks">${J.res.map(([t, ok]) => `<li class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'} ${t}</li>`).join('')}</ul>`; const ok = J.res.every(r => r[1]); h += ok ? fb('good', `<b>${J.shown ? 'This one works.' : 'It works!'}</b> ${j.say}`) + row(btn(`data-job="${J.i + 1}"`, J.i < N - 1 ? 'Next job' : 'Last job')) : fb('info', `Not yet. ${j.tip}`); }
      return h + end;
    },
    click(d) {
      onQuiz(d); if (d.job !== undefined) return loadJob(+d.job); if (d.app) { J.k = J.k.includes(d.app) ? J.k.filter(x => x !== d.app) : J.k.concat(d.app); return; } if (d.again) { J.done = {}; J.k = ['fridge']; J.trip = false; forget('kb'); return loadJob(0); }
      if (d.tool) J.tool = d.tool; if (d.slot) { const [w, i] = d.slot.split('-'); putPart(w === 'm' ? 'm' : +w, +i); const key = d.slot; queueMicrotask(() => { const b = document.querySelector(`[data-slot="${key}"]`); if (b) b.focus({ preventScroll: true }); }); }
      if (d.clear) { J.c = M.JOBS[J.i].start(); J.res = null; J.sel = null; } if (d.showme) { J.c = M.JOBS[J.i].model(); J.shown = true; J.sel = null; }
      if (d.check || d.showme) { const j = M.JOBS[J.i]; if (d.check) { J.tries++; J.shown = false; } J.res = [['No short circuit', M.noShort(J.c)], ...j.checks.map(([t, f]) => [t, f(J.c)])]; if (J.res.every(r => r[1])) J.done[J.i] = true; }
    },
  };

  const modes = { start: window.Lesson.tab(intro, ['Start: make it light', 'data-mode="light"']), light, current, add, measure, predict, jobs };
  S.start({ modes });
  window.CircuitApp = { L, A, R, J, S };
})();
