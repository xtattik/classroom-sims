// Dilution Bench: the page.
(function () {
  'use strict';
  const M = window.DilutionModel, D = window.DilutionDraw, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { graph } = B, { flask, pipette, beaker, arrow } = D;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BLUE = '#9fd0ff', WHITE = '#eef6fb', fmt = M.fmt;
  const head = t => text(t, 500, 30, 23, GOLD, 'center', 800);
  const ease = p => p * p * (3 - 2 * p), clamp = p => Math.max(0, Math.min(1, p));
  const size = v => ({ 50: 58, 100: 68, 250: 82, 500: 96 }[v]);
  const vol = v => `${v} mL`;
  const DOT = 0.4; // one dot is this many millimoles (0.0004 mol) of solute

  // the sum across the bottom of the picture. Anything not known yet shows as a question mark.
  function equation(o) {
    if (!G.on('equation')) return;
    box(40, 540, 920, 84, 12, '#101f30');
    const cell = (x, top, bottom, colour) => { text(top, x, 566, 15, DIM, 'center', 700); text(bottom, x, 598, 24, colour || WHITE, 'center', 800); };
    cell(130, 'c₁ (mol/L)', o.c1 || '?'); text('×', 215, 598, 24, DIM);
    cell(300, 'V₁ (L)', o.v1 || '?'); text('=', 390, 598, 26, GOLD);
    box(420, 548, 160, 68, 10, '#2b3b22'); cell(500, 'n (mol)', o.n || '?', GOLD); text('=', 610, 598, 26, GOLD);
    cell(700, 'c₂ (mol/L)', o.c2 || '?', BLUE); text('×', 790, 598, 24, DIM);
    cell(870, 'V₂ (L)', o.v2 || '?');
  }
  const litres = v => fmt(v / 1000);

  // ---- 0. walkthrough ------------------------------------------------------------------------------
  const glass = (x, water, label) => beaker({ x, y: 480, w: 150, h: 300, fill: water, c: 0.3 / (water / 0.3), n: 24, label });
  const intro = [
    { t: 'Think of cordial', p: '<p>Pour a capful of cordial syrup into a glass, then add water. More water makes it <b>weaker</b>. But the syrup you poured in is still all there.</p>',
      fig: () => { head('the same syrup in both'); glass(300, 0.3, 'a little water: strong'); glass(700, 0.9, 'lots of water: weak'); },
      ask: ['Which glass has more syrup in it?', ['The strong one', 'The weak one', 'They have the same'], 2, 'The same capful went into both. Only the amount of water changed.'] },
    { t: 'Concentration is how crowded', p: '<p>The white dots are <b>solute</b> (the stuff dissolved). Chemists count it in <b>moles</b>, n.</p><p><b>Concentration</b> is how crowded it is: moles in each litre.</p><p><code>c = n ÷ V</code> (V in litres)</p>',
      fig: () => { head('same number of particles, different crowding'); flask({ x: 320, y: 500, r: 105, fill: 0.55, c: 1, n: 40, label: 'crowded: high c', line: false }); flask({ x: 690, y: 500, r: 105, fill: 1, c: 0.25, n: 40, label: 'spread out: low c', line: false }); },
      ask: ['0.50 mol is dissolved to make 2.0 L. What is c?', ['0.25 mol/L', '1.0 mol/L', '4.0 mol/L'], 0, '0.50 ÷ 2.0 = 0.25 mol in every litre.'] },
    { t: 'Water adds no moles', p: '<p><b>Diluting</b> means adding more solvent, usually water. Water has no solute in it, so the number of moles <b>cannot change</b>. The particles just get further apart.</p>',
      fig: (g, t) => { const k = clamp((t % 9) / 5); head('add water: watch the dots'); flask({ x: 500, y: 500, r: 120, fill: 0.3 + 0.7 * ease(k), c: 0.6 * 0.3 / (0.3 + 0.7 * k), n: 30, label: '30 particles before, 30 after', lineLabel: true }); },
      ask: ['You add water to a solution. The moles of solute…', ['go up', 'go down', 'stay the same'], 2, 'Nothing was added or taken away except water.'] },
    { t: 'The one equation', p: '<p>Since <code>n = cV</code>, and n is the same before (1) and after (2):</p><p><code>c₁V₁ = n = c₂V₂</code></p><p>Three ways of writing the <b>same amount of solute</b>.</p>',
      fig: () => { head('one amount of solute, before and after'); beaker({ x: 250, y: 460, w: 110, h: 200, fill: 0.35, c: 1, n: 20, label: 'before: c₁, V₁' }); arrow(360, 390, 620, 390, GOLD, 'add water'); flask({ x: 750, y: 460, r: 92, fill: 1, c: 0.2, n: 20, label: 'after: c₂, V₂' }); text('n is the same in both', 500, 560, 24, GOLD, 'center', 800); },
      ask: ['100 mL of 1.0 mol/L is made up to 500 mL. What is c₂?', ['5.0 mol/L', '0.20 mol/L', '0.50 mol/L'], 1, 'Five times the volume, so one fifth of the concentration.'] },
    { t: 'The glassware', p: '<p>A <b>pipette</b> delivers one exact volume. A <b>volumetric flask</b> holds one exact total volume when the liquid reaches the <b>line</b>.</p><p>So you pipette the stock in first, then add water <b>up to the line</b>.</p>',
      fig: () => { head('pipette in, then fill to the line'); pipette({ x: 300, y: 150, h: 320, fill: 1, c: 1, n: 14 }); text('pipette: exact V₁', 300, 500, 17, WHITE); flask({ x: 680, y: 500, r: 105, fill: 1, c: 0.12, n: 14, label: 'volumetric flask: exact V₂', lineLabel: true }); },
      ask: ['To make 100 mL of solution, do you add 100 mL of water to the stock?', ['Yes', 'No: add water until the total reaches the line'], 1, 'V₂ is the total volume. The stock already takes up part of it.'] },
    { t: 'Why dilute in steps?', p: '<p>Sometimes you dilute, then dilute that again. This is <b>serial dilution</b>. You might do it because:</p><ul><li>one step would need a <b>tiny volume</b> that is hard to measure well</li><li>you only have <b>certain sizes</b> of pipette and flask</li><li>you need a <b>set of standards</b> to test unknown samples against</li></ul>',
      fig: () => { head('each step is ten times weaker'); [[170, 1, '1.00 mol/L'], [420, 0.1, '0.100'], [650, 0.01, '0.0100'], [870, 0.001, '0.00100']].forEach(([x, c, l], i) => { flask({ x, y: 450, r: 62, fill: 1, c, n: i ? [0, 20, 2, 0][i] : 60, label: l, seed: 7 + i }); if (i) arrow(x - 165, 340, x - 85, 340, GOLD, '÷10'); }); },
      ask: ['Dilute 1 in 10, then 1 in 10 again. Overall that is…', ['1 in 20', '1 in 100', '1 in 10'], 1, 'The factors multiply: 10 × 10 = 100.'] },
  ];
  const start = Les.tab(intro, ['Make a dilution', 'data-mode="make"']);

  // ---- 1. make one dilution ------------------------------------------------------------------------
  const K = { c1: 1, p: 10, f: 100, stage: 0, t: 1, runs: [], guess: '', said: '', got: {} };
  const c2 = () => M.dilute(K.c1, K.p, K.f);
  const made = x => K.runs.some(x);
  const kGoals = B.goals([
    ['tenth', 'Make <b>0.100 mol/L</b> from the 1.00 mol/L stock.', () => made(r => r.c1 === 1 && M.same(M.dilute(1, r.p, r.f), 0.1)), 'One part in ten.'],
    ['other', 'Make 0.100 mol/L again with a <b>different pipette</b>.', () => new Set(K.runs.filter(r => r.c1 === 1 && M.same(M.dilute(1, r.p, r.f), 0.1)).map(r => r.p)).size > 1, 'It is the ratio of V₁ to V₂ that sets the concentration.'],
    ['bigger', 'Use one pipette and stock with <b>two different flasks</b>.', () => made(a => K.runs.some(b => a.c1 === b.c1 && a.p === b.p && a.f !== b.f)), 'The same moles went in both times. The bigger flask spreads them further, so c is lower.'],
  ], K.got);
  const STEPS = () => [`Draw up ${K.p} mL`, 'Run it into the flask', 'Fill to the line and mix'];
  const make = {
    draw(dt) {
      if (K.t < 1) { K.t = Math.min(1, K.t + dt / 2.2); if (K.t >= 1) { if (K.stage === 3) { K.runs.push({ c1: K.c1, p: K.p, f: K.f }); kGoals.check(); } G.render(); } }
      const s = K.stage, t = ease(clamp(K.t)), n = Math.round(K.p * K.c1 / DOT), r = size(K.f);
      beaker({ x: 150, y: 450, w: 160, h: 220, fill: 0.7, c: K.c1, n: Math.round(100 * K.c1), label: 'stock solution', sub: `${fmt(K.c1)} mol/L` });
      // pipette: waits over the stock, fills, carries it over and drains
      const px = s < 2 ? 150 : s === 2 ? 150 + 610 * clamp(t * 2.2) : 440, py = s < 2 ? 140 : s === 2 ? 140 - 80 * Math.sin(Math.min(1, t * 2.2) * Math.PI) - 82 * clamp(t * 2.2) : 130;
      const inPipette = s === 0 ? 0 : s === 1 ? t : s === 2 ? 1 - clamp((t - 0.45) / 0.55) : 0;
      pipette({ x: px, y: s < 2 ? py + (s === 1 ? 60 * Math.sin(Math.PI * clamp(t)) : 0) : py, h: 230, fill: inPipette, c: K.c1, n });
      if (G.on('labels') && s < 2) text(`${K.p} mL pipette`, 150, 122, 15, WHITE);
      // flask: empty, then the stock arrives, then water to the line
      const stockPart = K.p / K.f;
      const inFlask = s < 2 ? 0 : s === 2 ? stockPart * clamp((t - 0.45) / 0.55) : stockPart + (1 - stockPart) * t;
      const conc = s === 3 ? K.c1 * stockPart / Math.max(stockPart, inFlask) : K.c1;
      if (s === 3 && K.t < 1) { line([[760, 90], [760, 470 - r * 1.7]], 'rgba(160,205,255,.75)', 5, [10, 6]); text('distilled water', 772, 100, 15, BLUE, 'left'); }
      flask({ x: 760, y: 470, r, fill: inFlask, c: conc, n: s < 2 ? 0 : s === 2 ? Math.round(n * clamp((t - 0.45) / 0.55)) : n, label: `${K.f} mL volumetric flask`, lineLabel: true, sub: s === 3 && K.t >= 1 ? `${fmt(c2())} mol/L` : '' });
      if (G.on('particles')) { dot(398, 505, 4, '#eaf6ff'); text('1 dot = 0.0004 mol of solute', 410, 506, 13, DIM, 'left'); }
      if (G.on('tolerance')) text(`pipette ${K.p} ± ${M.PIPETTES[K.p]} mL · flask ${K.f} ± ${M.FLASKS[K.f]} mL · uncertainty in c₂: ${M.uncertainty([[K.p, K.f]]).toFixed(2)}%`, 500, 525, 14, BLUE);
      equation({ c1: fmt(K.c1), v1: s >= 1 ? litres(K.p) : '', n: s >= 1 ? fmt(M.moles(K.c1, K.p)) : '', v2: s >= 3 ? litres(K.f) : '', c2: s === 3 && K.t >= 1 ? fmt(c2()) : '' });
      head('make a dilution');
    },
    side() {
      const s = K.stage, busy = K.t < 1;
      const locked = busy || s > 0;
      const pick = (name, value, list) => chips(name, value, list, { off: locked });
      let h = `<h2>Make a dilution</h2><h3>Stock concentration</h3>${pick('stock', K.c1, [[1, '1.00 mol/L'], [0.5, '0.500'], [0.2, '0.200']])}<h3>Pipette (V₁)</h3>${pick('pip', K.p, [5, 10, 20, 25, 50].map(v => [v, vol(v)]))}<h3>Flask (V₂)</h3>${pick('flk', K.f, [100, 250, 500].map(v => [v, vol(v)]))}`;
      h += row(s < 3 ? btn('data-step="1"', `${s + 1}. ${STEPS()[s]}`, false, busy) : btn('data-clear="1"', 'Make another', false, busy), s > 0 && !busy && s < 3 ? btn('data-clear="1"', 'Start over', true) : '');
      if (s === 2 && !busy) h += `<h3>Before you fill: what will c₂ be?</h3><div class="field"><input id="kGuess" inputmode="decimal" value="${K.guess}" aria-label="Your prediction in mol per litre"> mol/L ${btn('data-guess="1"', 'Check', true)}</div>${K.said}`;
      if (s === 1 && !busy) h += fb('info', `The pipette holds <b>n = c₁V₁ = ${fmt(K.c1)} × ${litres(K.p)} = ${fmt(M.moles(K.c1, K.p))} mol</b>. Count the dots: that is all the solute your new solution will ever have.`);
      if (s === 3 && !busy) h += fb('good', `Same ${fmt(M.moles(K.c1, K.p))} mol, now in ${K.f} mL. <b>c₂ = n ÷ V₂ = ${fmt(M.moles(K.c1, K.p))} ÷ ${litres(K.f)} = ${fmt(c2())} mol/L</b>. It is ${+(K.f / K.p).toFixed(1)} times weaker than the stock.`);
      return h + kGoals.html('you can make a dilution', 'Next, find out what does and doesn’t change.') + (['tenth', 'other', 'bigger'].every(k => K.got[k]) ? row(btn('data-mode="predict"', 'What changes?')) : '');
    },
    input(el) { if (el.id === 'kGuess') { K.guess = el.value; K.said = ''; } },
    click(d) {
      const reset = () => { K.stage = 0; K.t = 1; K.guess = ''; K.said = ''; };
      if (d.stock) K.c1 = +d.stock; if (d.pip) K.p = +d.pip; if (d.flk) K.f = +d.flk;
      if (d.step && K.t >= 1 && K.stage < 3) { K.stage++; K.t = 0; }
      if (d.clear) reset();
      if (d.guess) { const v = parseFloat(K.guess); K.said = Number.isNaN(v) ? fb('bad', 'Type a number first.') : Math.abs(v - c2()) <= c2() * 0.01 ? fb('good', 'Yes. Now fill to the line and see.') : fb('bad', 'Not yet. The moles stay the same: c₂ = c₁V₁ ÷ V₂.'); }
      if (d.again) { kGoals.reset(); K.runs = []; reset(); }
    },
  };

  // ---- 2. what changes, what doesn't ---------------------------------------------------------------
  const SM = [['more', 'More'], ['same', 'The same'], ['less', 'Less']];
  const HL = [['higher', 'Higher'], ['same', 'The same'], ['lower', 'Lower']];
  const predict = P.predict({
    title: 'What changes when you dilute?', done: ['you know what dilution changes', 'Water changes how spread out the solute is, never how much there is.'], next: ['Dilute in steps', 'steps'],
    rounds: [
      { title: 'Add more water', intro: 'A beaker holds 100 mL of solution. You tip all of it into a 500 mL flask and add water up to the line.', ask: 'the number of moles of solute will be…', options: SM, right: 'same', go: 'Add the water',
        draw: (g, s) => { const k = ease(s.p); beaker({ x: 250, y: 450, w: 150, h: 200, fill: 0.6 * (1 - clamp(s.p * 2.5)), c: 0.5, n: s.p < 0.4 ? 30 : 0, label: '100 mL, 0.500 mol/L' }); flask({ x: 700, y: 480, r: 110, fill: s.p ? 0.25 + 0.75 * k : 0, c: 0.5 / (1 + 4 * k), n: s.p ? 30 : 0, label: '500 mL flask', sub: s.over ? '0.100 mol/L' : '', lineLabel: true }); if (s.over) text('30 dots before, 30 dots after', 500, 590, 22, GOLD); },
        saw: 'Count the dots: 30 before and 30 after. The concentration fell from 0.500 to 0.100 mol/L, but the moles did not change.', why: [['water', 'Water contains none of the solute, so none is added'], ['spread', 'The solute is weaker, so there is less of it', 'Weaker means more spread out, not fewer. Count the dots.'], ['more', 'There is more liquid, so there is more of everything', 'There is more water, but the extra water carries no solute.']], whyRight: 'water', because: 'n is fixed, V goes up, so c = n ÷ V goes down.' },
      { title: 'Take a sample', intro: 'You pipette 25 mL out of a mixed flask of 0.100 mol/L solution.', ask: 'the concentration in the pipette, compared with the flask, is…', options: HL, right: 'same', go: 'Take the sample',
        draw: (g, s) => { const k = ease(s.p); flask({ x: 320, y: 500, r: 120, fill: 1 - 0.14 * k, c: 0.1, n: 40 - Math.round(8 * k), label: 'the flask', sub: '0.100 mol/L' }); pipette({ x: 700, y: 150, h: 300, fill: k, c: 0.1, n: 8 }); text('25 mL sample', 700, 480, 16, WHITE); if (s.over) text('0.100 mol/L', 700, 505, 16, BLUE); },
        saw: 'The sample is exactly as concentrated as the flask. It holds fewer moles, because it is a smaller volume.', why: [['even', 'The flask is mixed, so every part of it is equally crowded'], ['few', 'The sample has fewer particles, so it is weaker', 'Fewer particles, but in a much smaller volume. Crowding is what concentration measures.'], ['pip', 'A pipette concentrates the liquid', 'Nothing about a pipette removes water.']], whyRight: 'even', because: 'Taking some out changes n and V together. c stays the same. Only adding or removing solvent (or solute) changes c.' },
      { title: 'Scale it up', intro: 'Flask A: 10 mL of stock made up to 100 mL. Flask B: 25 mL of the same stock made up to 250 mL.', ask: 'flask B’s concentration, compared with A, is…', options: HL, right: 'same', go: 'Make both',
        draw: (g, s) => { const k = ease(s.p); flask({ x: 300, y: 500, r: 82, fill: s.p ? 0.1 + 0.9 * k : 0, c: 1 / (1 + 9 * k), n: s.p ? 10 : 0, label: 'A: 10 into 100', sub: s.over ? '0.100 mol/L' : '' }); flask({ x: 690, y: 500, r: 112, fill: s.p ? 0.1 + 0.9 * k : 0, c: 1 / (1 + 9 * k), n: s.p ? 25 : 0, seed: 77, label: 'B: 25 into 250', sub: s.over ? '0.100 mol/L' : '' }); },
        saw: 'Both are 0.100 mol/L. B has more moles, in more volume.', why: [['ratio', 'Both were diluted by the same factor, ten times'], ['bigv', 'B had more stock, so it is stronger', 'It had more stock and also more water, in proportion.'], ['flask', 'Bigger flasks always give weaker solutions', 'Only if the same volume of stock goes in.']], whyRight: 'ratio', because: 'c₂ = c₁ × V₁ ÷ V₂. The ratio 10 : 100 is the same as 25 : 250.' },
      { title: 'A wet pipette', intro: 'The pipette was rinsed with water and still has drops inside. You use it to take 25 mL of stock.', ask: 'the final concentration will be, compared with what you calculate…', options: HL, right: 'lower', go: 'Use the wet pipette',
        draw: (g, s) => { pipette({ x: 250, y: 150, h: 300, fill: 0.92 * ease(clamp(s.p * 2)), c: 0.8, n: 22 }); text('25 mL of liquid…', 250, 480, 16, WHITE); if (!s.on && !s.over) [[244, 290], [258, 330], [248, 420]].forEach(([x, y]) => dot(x, y, 5, '#7fd8ff')); if (s.p > 0.3) text('…but some of it is water', 250, 505, 15, BLUE); flask({ x: 690, y: 500, r: 105, fill: s.p > 0.5 ? (s.p - 0.5) * 2 : 0, c: 0.085, n: s.p > 0.5 ? 22 : 0, label: 'made up to the line', sub: s.over ? 'a bit weaker than planned' : '' }); },
        saw: 'Some of your 25 mL was really water, so fewer moles went in than you calculated.', why: [['fewer', 'Water took up room that stock should have filled, so n is smaller'], ['vol', 'The flask ends up with more water in total', 'The flask is filled to the line either way, so the total volume is the same.'], ['react', 'Water reacts with the solute', 'It is already dissolved in water.']], whyRight: 'fewer', because: 'That is why you rinse a pipette with the solution it is about to measure.' },
      { title: 'Past the line', intro: 'While filling the flask you go well past the line.', ask: 'the concentration will be…', options: HL, right: 'lower', go: 'Keep pouring',
        draw: (g, s) => { flask({ x: 500, y: 500, r: 120, fill: 0.8 + 0.4 * ease(s.p), c: 0.1 / (1 + 0.2 * s.p), n: 30, label: 'target: 0.100 mol/L', lineLabel: true }); if (s.on) line([[500, 80], [500, 260]], 'rgba(160,205,255,.75)', 5, [10, 6]); },
        saw: 'V₂ is now bigger than the flask’s label says, so the same moles are spread further than planned.', why: [['v2', 'n is unchanged but V₂ is too big, so c = n ÷ V₂ is too small'], ['lost', 'Some solute overflowed', 'Nothing has overflowed: it is only past the line.'], ['fix', 'It is fine if you pour some back out', 'Pouring out removes solute as well as water. The concentration stays wrong: you have to start again.']], whyRight: 'v2', because: 'You cannot fix it by tipping some out. Start the dilution again.' },
    ],
  });

  // ---- 3. dilute in steps --------------------------------------------------------------------------
  const S = { m: 0, steps: [], p: null, f: null, run: 0, t: 0, result: null, done: {} };
  const mission = () => M.MISSIONS[S.m];
  const clearRun = () => { S.run = 0; S.t = 0; S.result = null; };
  const load = i => { S.m = i; S.steps = []; S.p = null; S.f = null; clearRun(); };
  const steps = {
    draw(dt) {
      const m = mission(), all = M.chain(m.stock, S.steps), n = S.steps.length;
      if (S.run) {
        S.t += dt / 1.4;
        if (S.t >= n && !S.result) { S.result = M.check(m, S.steps); if (S.result.ok) S.done[m.key] = true; S.t = n; G.render(); }
      }
      const xs = [105, 355, 605, 855], base = 390;
      beaker({ x: xs[0], y: base, w: 110, h: 190, fill: 0.7, c: m.stock, n: 40, label: 'stock', sub: `${fmt(m.stock)} mol/L` });
      for (let i = 0; i < 3; i++) {
        const st = S.steps[i], x = xs[i + 1];
        if (!st) { if (i === n) text(n ? 'next step?' : 'add a step', x, 300, 18, DIM); continue; }
        const [p, f] = st, k = S.run ? ease(clamp(S.t - i)) : 0, a = all[i];
        arrow(xs[i] + 62, 190, x - 62, 190, GOLD, `${p} mL`);
        flask({ x, y: base, r: size(f) * 0.8, fill: k, c: a.c2, n: Math.round(a.n * 1000 / DOT * k), seed: 20 + i * 9, label: `${f} mL`, sub: k >= 1 ? `${fmt(a.c2)} mol/L` : '? mol/L' });
        if (G.on('labels')) text(`÷ ${+(f / p).toFixed(1)}`, (xs[i] + x) / 2, 214, 16, WHITE);
        if (G.on('tolerance')) text(`± ${(M.PIPETTES[p] / p * 100).toFixed(2)}% + ${(M.FLASKS[f] / f * 100).toFixed(2)}%`, x, base + 60, 14, BLUE);
      }
      if (n && G.on('tolerance')) text(`total uncertainty: ${M.uncertainty(S.steps).toFixed(2)}%`, 500, 474, 20, BLUE, 'center', 800);
      if (n) text(`${S.steps.map(([p, f]) => +(f / p).toFixed(1)).join(' × ')}${n > 1 ? ' = ' + +M.factor(S.steps).toFixed(1) : ''} times weaker`, 500, 502, 20, WHITE, 'center', 700);
      if (G.on('particles') && n) { dot(372, 525, 4, '#eaf6ff'); text('1 dot = 0.0004 mol (a flask with no dots has less than that)', 384, 526, 13, DIM, 'left'); }
      // the moles that went into the last flask made
      const i = S.run ? Math.min(n, Math.floor(S.t + 1e-6)) - 1 : -1, a = i >= 0 ? all[i] : null;
      equation(a ? { c1: fmt(a.c1), v1: litres(a.v1), n: fmt(a.n), c2: fmt(a.c2), v2: litres(a.v2) } : {});
      head(`${mission().title.toLowerCase()}: target ${fmt(m.target)} mol/L`);
    },
    side() {
      const m = mission(), n = S.steps.length;
      let h = `<h2>Dilute in steps</h2>${chips('mis', S.m, M.MISSIONS.map((x, i) => [i, `${S.done[x.key] ? '✓ ' : ''}${i + 1}. ${x.title}`]), { stack: true })}<p>${m.story}</p>`;
      if (n) h += `<table class="t"><tr><th>Step</th><th>Pipette</th><th>Flask</th></tr>${S.steps.map(([p, f], i) => `<tr><td>${i + 1}</td><td>${p} mL</td><td>${f} mL</td></tr>`).join('')}</table>${row(btn('data-undo="1"', 'Remove last step', true))}`;
      if (n < 3 && !(S.result && S.result.ok)) h += `<h3>Step ${n + 1}: pipette from the ${n ? `step ${n} flask` : 'stock'}</h3>${chips('sp', S.p, m.pipettes.map(v => [v, vol(v)]))}<h3>into a flask of</h3>${chips('sf', S.f, m.flasks.map(v => [v, vol(v)]))}${row(btn('data-add="1"', 'Add this step', true, !(S.p && S.f)))}`;
      h += row(btn('data-go="1"', 'Make it', false, !n || (!!S.run && !S.result)));
      if (S.result) h += fb(S.result.ok ? 'good' : 'bad', (S.result.ok ? 'That works. ' : '') + S.result.why);
      if (S.result && S.result.ok && S.m < M.MISSIONS.length - 1) h += row(btn(`data-mis="${S.m + 1}"`, 'Next challenge'));
      if (M.MISSIONS.every(x => S.done[x.key])) h += G.finished('you can plan a serial dilution', 'You chose steps to suit the glassware, the accuracy and the job.') + row(btn('data-mode="standards"', 'Make a standard series'));
      return h;
    },
    click(d) {
      if (d.mis !== undefined) load(+d.mis);
      if (d.sp) S.p = +d.sp; if (d.sf) S.f = +d.sf;
      if (d.add && S.p && S.f && S.steps.length < 3) { S.steps.push([S.p, S.f]); S.p = S.f = null; clearRun(); }
      if (d.undo) { S.steps.pop(); clearRun(); }
      if (d.go && S.steps.length) { clearRun(); S.run = 1; }
      if (d.again) { S.done = {}; load(0); }
    },
  };

  // ---- 4. a standard series ------------------------------------------------------------------------
  const R = { method: 'stock', slip: -1, val: '', msg: '', t: 0, made: { stock: 0, chain: 0 }, got: {} };
  const count = () => R.made[R.method], measured = () => count() === 4;
  const rGoals = B.goals([
    ['stock', 'Make and measure the series <b>straight from the stock</b>.', () => R.made.stock === 4, 'Each flask is independent, and you chose any concentrations you liked.'],
    ['chain', 'Make and measure the series <b>by halving</b>.', () => R.made.chain === 4, 'One pipette and one volume, repeated. Quick, and no tiny volumes.'],
    ['slipS', 'See what a <b>slip in flask 2</b> does when each comes from the stock.', () => R.got.seenStock, 'Only flask 2 is wrong. It sticks out from the line, so you can spot it.'],
    ['slipC', 'See what the same slip does in the <b>halving</b> series.', () => R.got.seenChain, 'Every flask after it is wrong too. In a chain, errors carry forward.'],
  ], R.got);
  const standards = {
    draw(dt) {
      R.t = Math.min(1, R.t + dt / 1.2);
      const data = M.series(R.method, R.slip), n = count(), chainMode = R.method === 'chain', xs = [330, 490, 650, 810];
      beaker({ x: 120, y: 250, w: 96, h: 130, fill: 0.7, c: M.STOCK * 4, n: 32, label: 'stock 0.100' });
      data.forEach((x, i) => {
        const have = i < n, k = i === n - 1 ? ease(R.t) : have ? 1 : 0;
        flask({ x: xs[i], y: 250, r: 46, fill: k, c: x.real * 4, label: `flask ${i + 1}`, sub: have ? `${fmt(x.want)}${i === R.slip ? ' (slip!)' : ''}` : '?' });
        if (i <= n && i < 4) { if (chainMode && i) arrow(xs[i - 1] + 40, 120, xs[i] - 40, 120, GOLD); else if (!chainMode && i === n) arrow(170, 92, xs[i] - 24, 92, GOLD); }
      });
      if (measured()) {
        const k = 8; // absorbance per mol/L in this colorimeter
        const pts = right => data.filter(x => M.same(x.real, x.want) === right).map(x => [x.want, k * x.real]);
        const g = graph({ x: 60, y: 310, w: 880, h: 314, title: 'colorimeter reading (absorbance) for each flask', xmin: 0, xmax: 0.1, ymin: 0, ymax: 0.8, xlabel: 'concentration written on the flask (mol/L)', ticks: false,
          series: [{ pts: [[0, 0], [0.1, k * 0.1]], colour: '#ffffff55', width: 2, dash: [8, 6] }, { pts: pts(true), colour: GOOD, dots: true }, { pts: pts(false), colour: '#ff8a80', dots: true }] });
        [0, 0.025, 0.05, 0.075, 0.1].forEach(v => text(v ? v.toFixed(3) : '0', g.X(v), 602, 12, DIM));
        [0, 0.2, 0.4, 0.6, 0.8].forEach(v => text(v ? v.toFixed(1) : '0', g.X(0) - 8, g.Y(v), 12, DIM, 'right'));
      } else text(n ? 'make all four, then they are measured' : 'work out the first volume', 500, 440, 20, DIM);
      head(`standard series: ${M.SERIES[R.method].name.toLowerCase()}`);
    },
    side() {
      const n = count(), data = M.series(R.method, R.slip), chainMode = R.method === 'chain';
      let h = `<h2>Make a standard series</h2><p class="small">To find the concentration of an unknown coloured solution, you compare it with several <b>standards</b> of known concentration. Stock: 0.100 mol/L copper(II) sulfate. Flasks: 50 mL.</p>${chips('method', R.method, Object.entries(M.SERIES).map(([k, v]) => [k, v.name]))}`;
      if (n < 4) {
        h += `<h3>Flask ${n + 1}: ${fmt(data[n].want)} mol/L</h3><p class="small">How much ${chainMode && n ? `of <b>flask ${n}</b> (${fmt(data[n - 1].want)} mol/L)` : 'of the <b>stock</b> (0.100 mol/L)'} goes into this 50 mL flask?</p><div class="field"><input id="rVol" inputmode="decimal" value="${R.val}" aria-label="Volume in millilitres"> mL ${btn('data-mk="1"', 'Make it')}</div>${R.msg}`;
      } else {
        h += `<h3>Flask 2: what if you took 20% too much?</h3>${chips('slip', R.slip, [[-1, 'No slip'], [1, 'Slip in flask 2']])}`;
        if (R.slip === 1) h += fb('info', chainMode ? 'Flask 2 was made too strong, and flasks 3 and 4 were made <b>from</b> it, so all three (red) sit above the line.' : 'Flask 2 (red) sits above the line. The others came straight from the stock, so they are still right.');
        else h += fb('good', 'All four points sit on a straight line through zero. An unknown’s concentration can be read from its absorbance.');
        h += row(btn('data-redo="1"', 'Empty the flasks', true));
      }
      return h + rGoals.html('you can make standards two ways', 'From the stock: errors stay put. In a chain: one pipette does it all, but check your early steps with care.') + (['stock', 'chain', 'slipS', 'slipC'].every(k => R.got[k]) ? row(btn('data-mode="solve"', 'Calculate')) : '');
    },
    input(el) { if (el.id === 'rVol') R.val = el.value; },
    click(d) {
      const tidy = () => { R.val = ''; R.msg = ''; R.slip = -1; };
      if (d.method) { R.method = d.method; tidy(); }
      if (d.mk && count() < 4) {
        const i = count(), v = parseFloat(R.val), want = M.series(R.method, -1)[i];
        if (Number.isNaN(v) || v <= 0) R.msg = fb('bad', 'Type a volume in mL.');
        else if (Math.abs(v - want.take) <= 0.05) { R.made[R.method]++; R.t = 0; R.val = ''; R.msg = fb('good', `Yes: ${+v.toFixed(2)} mL, filled to 50 mL.`); }
        else { const from = R.method === 'chain' && i ? M.series(R.method, -1)[i - 1].want : M.STOCK; R.msg = fb('bad', `${+v.toFixed(2)} mL would give ${fmt(M.dilute(from, v, M.SIZE))} mol/L, not ${fmt(want.want)}. Use V₁ = c₂V₂ ÷ c₁.`); }
      }
      if (d.slip !== undefined) { R.slip = +d.slip; if (R.slip === 1) R.got[R.method === 'stock' ? 'seenStock' : 'seenChain'] = true; }
      if (d.redo) { R.made[R.method] = 0; tidy(); }
      if (d.again) { rGoals.reset(); delete R.got.seenStock; delete R.got.seenChain; R.made = { stock: 0, chain: 0 }; tidy(); }
      rGoals.check();
    },
  };

  // ---- 5. calculations -----------------------------------------------------------------------------
  const one = (rand, a) => a[Math.floor(rand() * a.length)];
  const two = (l, r) => (g, o) => {
    flask({ x: 300, y: 460, r: 86, fill: 1, c: l.c, n: 24, label: l.label, sub: o.solved ? l.after : l.before });
    flask({ x: 700, y: 460, r: 108, fill: 1, c: r.c, n: 24, seed: 33, label: r.label, sub: o.solved ? r.after : r.before });
    arrow(420, 330, 560, 330, GOLD, 'add water');
    if (o.solved || o.hint) text('c₁V₁ = n = c₂V₂', 500, 570, 28, GOLD, 'center', 800);
  };
  const q = o => Object.assign(o, { tol: Math.abs(o.answer) * 0.011 });
  const calc = P.numbers({
    title: 'Dilution calculations', done: ['you can do dilution calculations', 'Label c₁, V₁, c₂, V₂ first, then check: did the concentration go down?'], next: ['Back to the steps', 'steps'],
    make: [
      r => { const c1 = one(r, [2, 4, 5]), cc = one(r, [0.25, 0.5]), v2 = one(r, [250, 500]), v1 = M.stockNeeded(c1, cc, v2);
        return q({ title: 'How much stock?', story: `You need <b>${v2} mL</b> of <b>${fmt(cc)} mol/L</b> hydrochloric acid. The stock is <b>${fmt(c1)} mol/L</b>.`, ask: 'What volume of stock do you need?', answer: v1, unit: 'mL', tip: 'The stock is c₁. Rearrange: V₁ = c₂V₂ ÷ c₁.', work: `V₁ = c₂V₂ ÷ c₁ = ${fmt(cc)} × ${v2} ÷ ${fmt(c1)} = ${fmt(v1)} mL.`, draw: two({ c: 1, label: 'stock', before: `${fmt(c1)} mol/L, ? mL`, after: `${fmt(v1)} mL` }, { c: 0.25, label: `${v2} mL`, before: `${fmt(cc)} mol/L`, after: `${fmt(cc)} mol/L` }) }); },
      r => { const c1 = one(r, [0.4, 0.5, 0.8, 1.2]), v1 = one(r, [10, 20, 25]), v2 = one(r, [100, 250, 500]), a = M.dilute(c1, v1, v2);
        return q({ title: 'How strong now?', story: `<b>${v1}.0 mL</b> of <b>${fmt(c1)} mol/L</b> copper(II) sulfate is made up to <b>${v2} mL</b>.`, ask: 'What is the new concentration?', answer: a, unit: 'mol/L', tip: 'c₂ = c₁V₁ ÷ V₂. The answer must be smaller than the stock.', work: `c₂ = ${fmt(c1)} × ${v1} ÷ ${v2} = ${fmt(a)} mol/L.`, draw: two({ c: c1, label: `${v1} mL taken`, before: `${fmt(c1)} mol/L`, after: `${fmt(c1)} mol/L` }, { c: a, label: `${v2} mL`, before: '? mol/L', after: `${fmt(a)} mol/L` }) }); },
      r => { const c1 = one(r, [3, 6]), v1 = one(r, [10, 20]), cc = one(r, [0.15, 0.3]), v2 = c1 * v1 / cc, w = v2 - v1;
        return q({ title: 'How much water?', story: `You have <b>${v1}.0 mL</b> of <b>${fmt(c1)} mol/L</b> solution and want it at <b>${fmt(cc)} mol/L</b>.`, ask: 'What volume of water must you add? (Assume the volumes simply add.)', answer: w, unit: 'mL', tip: 'First find V₂, the total. The water is what you add on top of what you already have.', work: `V₂ = c₁V₁ ÷ c₂ = ${fmt(c1)} × ${v1} ÷ ${fmt(cc)} = ${fmt(v2)} mL. Water = V₂ − V₁ = ${fmt(v2)} − ${v1} = ${fmt(w)} mL.`, draw: two({ c: 1, label: `${v1} mL`, before: `${fmt(c1)} mol/L`, after: `${fmt(c1)} mol/L` }, { c: cc, label: 'after adding water', before: `${fmt(cc)} mol/L, ? mL`, after: `${fmt(v2)} mL in total` }) }); },
      r => { const c1 = one(r, [1, 2]), v2 = one(r, [100, 250]), take = one(r, [20, 25, 50]), cc = M.dilute(c1, 10, v2), a = M.moles(cc, take);
        return q({ title: 'Moles in a sample', story: `<b>10.0 mL</b> of <b>${fmt(c1)} mol/L</b> solution is made up to <b>${v2} mL</b>. You then pipette <b>${take}.0 mL</b> of the new solution into a beaker.`, ask: 'How many moles of solute are in the beaker?', answer: a, unit: 'mol', tip: 'Find c₂ first. Taking a sample does not change c₂. Then n = cV, with V in litres.', work: `c₂ = ${fmt(c1)} × 10 ÷ ${v2} = ${fmt(cc)} mol/L. n = ${fmt(cc)} × ${fmt(take / 1000)} = ${fmt(a)} mol.`, draw: two({ c: c1, label: '10 mL taken', before: `${fmt(c1)} mol/L`, after: `${fmt(c1)} mol/L` }, { c: cc, label: `${v2} mL, sample ${take} mL`, before: '? mol/L', after: `${fmt(cc)} mol/L` }) }); },
      r => { const seen = one(r, [0.0024, 0.0032, 0.0045]), a = seen * 100;
        return q({ title: 'Work backwards', story: `A very strong sample was diluted <b>10 mL → 100 mL</b>, and then <b>10 mL → 100 mL</b> again. The final solution measures <b>${fmt(seen)} mol/L</b>.`, ask: 'What was the concentration of the original sample?', answer: a, unit: 'mol/L', tip: 'Each step made it 10 times weaker. Undo both steps.', work: `Total factor = 10 × 10 = 100. Original = ${fmt(seen)} × 100 = ${fmt(a)} mol/L.`, draw: two({ c: a, label: 'original sample', before: '? mol/L', after: `${fmt(a)} mol/L` }, { c: seen, label: 'after two steps', before: `${fmt(seen)} mol/L`, after: `${fmt(seen)} mol/L` }) }); },
    ],
  });
  const worked = [
    { t: 'Label the values', p: '<p>“You need 250 mL of 0.50 mol/L acid. The stock is 2.0 mol/L. What volume of stock?”</p><p>The stock is <b>1</b>, the solution you want is <b>2</b>: c₁ = 2.0, V₁ = ?, c₂ = 0.50, V₂ = 250 mL.</p>', fig: () => { head('worked example'); equation({ c1: '2.0', c2: '0.50', v2: '0.250' }); flask({ x: 500, y: 450, r: 100, fill: 1, c: 0.25, n: 25 }); } },
    { t: 'Find n', p: '<p>The final solution tells us the moles needed:</p><p><code>n = c₂V₂ = 0.50 × 0.250 = 0.125 mol</code></p>', fig: () => { head('worked example'); equation({ c1: '2.0', n: '0.125', c2: '0.50', v2: '0.250' }); flask({ x: 500, y: 450, r: 100, fill: 1, c: 0.25, n: 25 }); } },
    { t: 'Find V₁', p: '<p>Those moles must come from the stock:</p><p><code>V₁ = n ÷ c₁ = 0.125 ÷ 2.0 = 0.0625 L = 62.5 mL</code></p><p><b>Check:</b> the new solution is 4 times weaker, and 62.5 is a quarter of 250. ✓</p><p>With a concentrated acid, put some water in the flask first and add the <b>acid to the water</b>. Never add water to concentrated acid.</p>', fig: () => { head('worked example'); equation({ c1: '2.0', v1: '0.0625', n: '0.125', c2: '0.50', v2: '0.250' }); flask({ x: 500, y: 450, r: 100, fill: 1, c: 0.25, n: 25 }); } },
  ];

  G.start({ modes: { start, make, predict, steps, standards, solve: Les.withHelp(calc, worked) } });
})();
