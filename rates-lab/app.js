// Rates Lab: explore a collision box, then predict-observe-explain tests on the four factors
// that change reaction rate, with an activation energy extension.
(function () {
  'use strict';
  const M = window.RateModel, D = window.RateDraw;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const canvas = $('stage'), ctx = canvas.getContext('2d');
  const isOn = n => window.Layers && window.Layers.isOn ? window.Layers.isOn(n) : false;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const params = new URLSearchParams(location.search);

  let dpr = 1;
  function sizeCanvas() { dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = D.W * dpr; canvas.height = D.H * dpr; }
  sizeCanvas();
  const base = () => ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const EA_LEVELS = { low: 2.2, medium: M.EA.none, high: 4.2 };
  const EA_NAMES = { low: 'Low', medium: 'Medium', high: 'High' };
  let seedCounter = 11;

  function summary(c) {
    const bits = [c.temp + ' °C', c.conc + ' acid', M.SIZE_NAMES[c.size].toLowerCase()];
    if (c.catalyst) bits.push('catalyst');
    if (c.amount === 'half') bits.push('half the zinc');
    if (c.eaBase && c.eaBase !== M.EA.none) bits.push((c.eaBase < M.EA.none ? 'low' : 'high') + ' Ea');
    return bits.join(', ');
  }
  const perSec = (n, t) => t > 0 ? n / t : 0;
  const fmt1 = x => (Math.round(x * 10) / 10).toFixed(1);

  // ── Shared state ──────────────────────────────────────────────────────────────────
  let mode = params.get('mode') === 'predict' ? 'predict' : 'explore';
  let started = false;

  // ── Explore ───────────────────────────────────────────────────────────────────────
  const ex = {
    cfg: {
      temp: clamp(parseInt(params.get('temp') || '20', 10) || 20, 10, 70),
      conc: ['low', 'medium', 'high'].includes(params.get('conc')) ? params.get('conc') : 'medium',
      size: ['lump', 'pieces', 'powder'].includes(params.get('size')) ? params.get('size') : 'lump',
      catalyst: params.get('catalyst') === '1',
      amount: params.get('amount') === 'half' ? 'half' : 'full',
      eaLevel: ['low', 'medium', 'high'].includes(params.get('ea')) ? params.get('ea') : 'medium'
    },
    run: null, ghosts: [], playing: false, speed: 1, balls: [], lastBall: 0, lastFlashT: 0
  };
  function exCfg() { return Object.assign({}, ex.cfg, { eaBase: EA_LEVELS[ex.cfg.eaLevel], seed: seedCounter++ }); }
  function exNewRun(keep) {
    if (keep && ex.run && ex.run.t > 0.5) {
      ex.ghosts.push({ run: ex.run, label: summary(ex.run.cfg) });
      if (ex.ghosts.length > 4) ex.ghosts.shift();
    }
    ex.run = M.createRun(exCfg());
    ex.balls = []; ex.lastFlashT = 0;
  }
  exNewRun(false);

  function exSide() {
    const c = ex.cfg;
    const seg = (name, opts, cur) => `<div class="seg" role="group" data-set="${name}">` +
      Object.keys(opts).map(k => `<button type="button" data-v="${k}" aria-pressed="${k === cur}">${opts[k]}</button>`).join('') + '</div>';
    $('side').innerHTML = `
      <h2>Explore the reaction</h2>
      <p class="small muted">Zinc metal sits in hydrochloric acid. When an acid particle hits the zinc hard enough, they react and a bubble of hydrogen gas forms. Change one thing at a time and compare the lines on the graph.</p>
      <div class="row">
        <button class="btn" id="play" type="button">${ex.playing ? 'Pause' : (ex.run.t > 0 ? 'Continue' : 'Start the reaction')}</button>
        <button class="btn ghost" id="reset" type="button">New run</button>
        <button class="btn ghost" id="clear" type="button">Clear graph</button>
      </div>
      <div class="row small">Speed ${seg('speed', { 1: '×1', 2: '×2', 4: '×4' }, String(ex.speed))}</div>
      <div class="settings">
        <label class="slider"><b>Temperature</b> <input type="range" id="temp" min="10" max="70" step="5" value="${c.temp}"> <span id="tempV">${c.temp} °C</span></label>
        <div class="lab">Concentration of acid</div>${seg('conc', { low: 'Low', medium: 'Medium', high: 'High' }, c.conc)}
        <div class="lab">Size of the zinc pieces (surface area)</div>${seg('size', { lump: 'One lump', pieces: 'Small pieces', powder: 'Powder' }, c.size)}
        <label class="chk"><input type="checkbox" id="cat" ${c.catalyst ? 'checked' : ''}> Add a catalyst (copper)</label>
        <div class="lab">Amount of zinc</div>${seg('amount', { full: 'Full amount', half: 'Half' }, c.amount)}
      </div>
      <p class="small muted">Changing a setting starts a fresh run. Your last runs stay on the graph as faint lines.</p>
      <div class="ext" data-layer="energy">
        <h3>Activation energy (extension)</h3>
        <p class="small">Particles glowing yellow are moving fast enough to react. Different reactions need different amounts of energy: try it.</p>
        <div class="lab small">This reaction's activation energy</div>${seg('eaLevel', EA_NAMES, c.eaLevel)}
      </div>`;
    if (window.Layers && Layers.refresh) Layers.refresh();
    $('play').onclick = () => { ex.playing = !ex.playing; if (ex.run.done && ex.playing) { exNewRun(true); } exSide(); };
    $('reset').onclick = () => { exNewRun(true); exSide(); };
    $('clear').onclick = () => { ex.ghosts = []; exNewRun(false); exSide(); };
    $('temp').oninput = e => { c.temp = +e.target.value; $('tempV').textContent = c.temp + ' °C'; changed(); };
    $('temp').onchange = () => exSide();
    $('cat').onchange = e => { c.catalyst = e.target.checked; changed(); exSide(); };
    $('side').querySelectorAll('.seg[data-set]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
      const k = g.dataset.set, v = b.dataset.v;
      if (k === 'speed') ex.speed = +v; else { c[k] = v; changed(); }
      exSide();
    }));
    function changed() {
      // a run that has not started yet just takes the new settings
      exNewRun(ex.run.t > 0.5);
      writeUrl();
    }
  }
  function writeUrl() {
    const p = new URLSearchParams(location.search);
    p.set('mode', mode);
    if (mode === 'explore') {
      const c = ex.cfg;
      c.temp !== 20 ? p.set('temp', c.temp) : p.delete('temp');
      c.conc !== 'medium' ? p.set('conc', c.conc) : p.delete('conc');
      c.size !== 'lump' ? p.set('size', c.size) : p.delete('size');
      c.catalyst ? p.set('catalyst', '1') : p.delete('catalyst');
      c.amount !== 'full' ? p.set('amount', c.amount) : p.delete('amount');
      c.eaLevel !== 'medium' ? p.set('ea', c.eaLevel) : p.delete('ea');
      p.delete('q');
    } else {
      ['temp', 'conc', 'size', 'catalyst', 'amount', 'ea'].forEach(k => p.delete(k));
      p.set('q', String(poe.i + 1));
    }
    history.replaceState(null, '', '?' + p.toString());
  }

  function exNumbers() {
    const run = ex.run, st = M.stats(run, 5), energy = isOn('energy');
    const cells = [
      ['Time', fmt1(run.t) + ' s', ''],
      ['Gas made', st.gasMl.toFixed(1) + ' mL', ''],
      ['Collisions with the zinc', fmt1(st.hitsPerSec) + ' per second', 'last 5 seconds'],
      ['Successful collisions', fmt1(st.winsPerSec) + ' per second', 'these make gas'],
      ['Collisions that work', st.hitsPerSec ? Math.round(100 * st.winShare) + '%' : '-', 'successful ÷ all'],
      ['Zinc exposed', st.exposed + ' faces', 'the surface acid can hit'],
      ['Zinc left', st.zincLeft + ' of ' + run.zinc0, ''],
      ['Acid particles left', st.acidLeft + ' of ' + run.acid0, '']
    ];
    if (energy) cells.push(['Particles with enough energy', Math.round(100 * st.enoughNow) + '%', 'right now (yellow)']);
    $('numbers').innerHTML = cells.map(c => `<div><small>${c[0]}</small><b>${c[1]}</b><small>${c[2]}</small></div>`).join('');
    $('numbersNote').innerHTML = energy
      ? '<div class="eqn">successful collisions per second = collisions per second × share with enough energy</div>'
      : '';
  }

  function exDraw() {
    base(); D.background(ctx);
    const run = ex.run, labels = isOn('labels'), energy = isOn('energy'), numbers = isOn('numbers');
    const bx = 24, by = 200, s = 1;
    // lid and tube to the gas syringe
    ctx.save();
    ctx.strokeStyle = D.COL.glass; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx + 4, by - 4); ctx.lineTo(bx + M.BOX.w - 4, by - 4); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx + M.BOX.w / 2, by - 6); ctx.lineTo(bx + M.BOX.w / 2, 112); ctx.lineTo(600, 112); ctx.stroke();
    ctx.restore();
    D.syringe(ctx, run.gas * M.ML_PER_BUBBLE, 600, 90, 300, { labels, numbers: true });
    D.box(ctx, run, bx, by, s, { energy });
    if (labels) {
      D.legend(ctx, 24, 26, { catalyst: run.cfg.catalyst, energy, wrap: 560 });
      D.label(ctx, 'Hydrochloric acid with zinc', bx + 140, by - 26, { size: 15 });
      D.label(ctx, 'Water particles not shown', bx + M.BOX.w - 4, by + M.BOX.h + 20, { size: 12, color: D.COL.muted, align: 'right' });
    }
    D.label(ctx, summary(run.cfg), bx, by + M.BOX.h + 20, { size: 12.5, color: '#ffad5c', align: 'left' });
    // graph (and energy panels)
    const lines = ex.ghosts.map((g, k) => ({ run: g.run, color: D.RUN_COLORS[(k + 1) % D.RUN_COLORS.length], label: g.label, faint: true }));
    lines.push({ run, color: D.RUN_COLORS[0], label: 'Now: ' + summary(run.cfg) });
    const gx = 566, gw = 420;
    if (energy) {
      D.graph(ctx, lines, gx, 170, gw, 220);
      D.energyGraph(ctx, [{ run, color: '#ffad5c' }], gx, 398, gw, 116, { eaNone: run.cfg.catalyst ? run.cfg.eaBase : null, title: 'Energy of the acid particles now' });
      D.hill(ctx, run, ex.balls, gx, 522, gw, 112, { eaNone: run.cfg.catalyst ? run.cfg.eaBase : null });
    } else {
      D.graph(ctx, lines, gx, 170, gw, 440);
    }
    if (run.done && run.t > run.doneAt) D.label(ctx, 'All the zinc has reacted: the reaction has stopped.', bx + M.BOX.w / 2, by + 30, { size: 15, color: '#7ee0a1' });
  }

  function exTick(dt) {
    const run = ex.run;
    if (ex.playing && (!run.done || run.t < run.doneAt + 3)) {
      M.step(run, dt * ex.speed);
      if (run.done && run.t >= run.doneAt + 3) { ex.playing = false; exSide(); }
    }
    // energy hill balls: one per collision, no more than about 3 a second
    for (const b of ex.balls) b.age += dt;
    ex.balls = ex.balls.filter(b => b.age < 1.6);
    const fresh = run.flashes.filter(f => f.t > ex.lastFlashT);
    if (fresh.length) {
      ex.lastFlashT = fresh[fresh.length - 1].t;
      if (performance.now() - ex.lastBall > 330 && ex.balls.length < 5) {
        const f = fresh.find(x => x.win) || fresh[0];
        ex.balls.push({ e: f.e, win: f.win, age: 0 }); ex.lastBall = performance.now();
      }
    }
  }

  // ── Predict, observe, explain ────────────────────────────────────────────────────
  const BASE = { temp: 20, conc: 'medium', size: 'lump', catalyst: false, amount: 'full' };
  const SHAPES = {
    faster: { tau: 0.42, v: 1, text: 'B is steeper and levels off at the same height' },
    fasterMore: { tau: 0.42, v: 1.55, text: 'B is steeper and goes higher' },
    slower: { tau: 2.1, v: 1, text: 'B is less steep and levels off at the same height' },
    same: { tau: 1, v: 1, text: 'B is the same as A' },
    less: { tau: 1.25, v: 0.5, text: 'B levels off at half the height' },
    slowerSame: { tau: 2.1, v: 1, text: 'B is less steep but makes the same gas' }
  };
  const ITEMS = [
    {
      title: 'Heat the acid', seed: 54, factor: 'Temperature', A: { temp: 20 }, B: { temp: 40 },
      intro: 'Run A is at 20 °C. Run B is exactly the same but the acid is heated to 40 °C.',
      q1: { text: 'What will B\'s line on the gas graph look like?', graph: ['faster', 'fasterMore', 'slower', 'same'], right: 0 },
      q2: { text: 'Why?', options: ['The particles move faster, so they hit the zinc more often and more of the hits have enough energy', 'Heating adds more acid particles', 'Heating makes the zinc lump bigger', 'Heating makes more gas, so the line goes higher'], right: 0 },
      explain: '<p><b>Higher temperature = faster reaction.</b> Hotter particles move faster, so they hit the zinc <b>more often</b>, and each hit has <b>more energy</b>. Far more of the hits have at least the activation energy, so far more of them work.</p><p>The line levels off at the <b>same height</b>: there is the same amount of zinc, so the same amount of gas is made in the end. Heating changes how <b>fast</b>, not how <b>much</b>.</p>'
    },
    {
      title: 'Stronger acid', seed: 41, factor: 'Concentration', A: { conc: 'medium' }, B: { conc: 'high' },
      intro: 'Run A uses medium-strength acid. Run B uses more concentrated acid: more acid particles in the same space.',
      q1: { text: 'What will B\'s line look like?', graph: ['same', 'slower', 'faster', 'fasterMore'], right: 2 },
      q2: { text: 'Why?', options: ['Each acid particle hits harder', 'There are more acid particles in the same space, so they hit the zinc more often', 'The particles move faster in stronger acid', 'Stronger acid has more zinc in it'], right: 1 },
      explain: '<p><b>Higher concentration = faster reaction.</b> More particles crowded into the same space means <b>more collisions every second</b>. The share of hits that work stays about the same, because the particles are no faster: there are just more hits.</p><p>Here the zinc runs out first (there is plenty of acid in both), so both make the <b>same amount</b> of gas.</p>'
    },
    {
      title: 'Powder instead of a lump', seed: 17, factor: 'Surface area', A: { size: 'lump' }, B: { size: 'powder' },
      intro: 'Run A uses one lump of zinc. Run B uses the same mass of zinc ground into powder.',
      q1: { text: 'What will B\'s line look like?', graph: ['fasterMore', 'faster', 'same', 'slower'], right: 1 },
      q2: { text: 'Why?', options: ['Powder is a different chemical', 'There is more zinc in powder', 'Much more of the zinc is on the outside, so the acid can hit it more often', 'Powder particles have more energy'], right: 2 },
      explain: '<p><b>Bigger surface area = faster reaction.</b> In a lump, the zinc on the inside is hidden: acid can only hit the outside. Powder puts almost every zinc particle on the surface, so there are <b>many more collisions every second</b>. Turn on <b>Numbers</b> to see "zinc exposed".</p><p>It is the <b>same mass</b> of zinc, so the same amount of gas is made in the end. This is why flour dust and coal dust can explode.</p>'
    },
    {
      title: 'Add a catalyst', seed: 30, factor: 'Catalyst', A: { catalyst: false }, B: { catalyst: true },
      intro: 'Run B has a few specks of copper added. Copper is a catalyst for this reaction. Watch the copper specks.',
      q1: { text: 'What will B\'s line look like?', graph: ['slower', 'same', 'fasterMore', 'faster'], right: 3 },
      q2: { text: 'Why?', options: ['It makes the particles move faster', 'It adds extra acid particles', 'It gives the reaction an easier path that needs less energy, so more hits work', 'It is used up to make extra gas'], right: 2 },
      explain: '<p><b>A catalyst = faster reaction.</b> A catalyst gives the reaction an easier path with a <b>lower activation energy</b>. The particles are no faster and there are no extra collisions (there are even a few fewer, because a hit that works uses up the acid particle instead of letting it bounce back for another try). But <b>more of the collisions have enough energy</b> to work.</p><p>Count the copper specks at the end: all 6 are still there. A catalyst is <b>not used up</b>, so it can be used again and again. Enzymes are the catalysts in living things.</p>'
    },
    {
      title: 'Half the zinc', seed: 6, factor: 'Amount of reactant', A: { amount: 'full' }, B: { amount: 'half' },
      intro: 'Run B uses half as much zinc (a smaller lump). The acid is the same.',
      q1: { text: 'What will B\'s line look like?', graph: ['same', 'less', 'faster', 'slowerSame'], right: 1 },
      q2: { text: 'Why?', options: ['Less zinc makes the acid weaker', 'The reaction is slower, but it makes the same gas in the end', 'The reaction stops when the zinc runs out, so only half as much gas can be made', 'Less zinc means the particles are slower'], right: 2 },
      explain: '<p><b>The amount of reactant decides how much product you get.</b> The line levels off when one reactant runs out. Here the zinc runs out first (it is the <b>limiting reactant</b>), so half the zinc makes half the gas.</p><p>Its line also starts a little less steep, because a smaller lump has less surface for the acid to hit. Notice how every line gets <b>less steep over time</b>: as the reactants get used up, there are fewer collisions.</p>'
    },
    {
      ext: true, energy: true, title: 'Why heating works so well', seed: 1, factor: 'Temperature and energy', A: { temp: 20 }, B: { temp: 40 },
      intro: 'Back to 20 °C against 40 °C, but now the activation energy layer is on. Yellow particles have enough energy to react. Turn on Numbers too.',
      q1: { text: 'From 20 °C to 40 °C, which goes up more?', options: ['The number of collisions per second', 'The number of successful collisions per second', 'They both go up by the same amount'], right: 1 },
      q2: { text: 'Why?', options: ['The activation energy gets lower when it is hot', 'Hot particles are bigger, so they are easier to hit', 'A much bigger share of the particles have at least the activation energy', 'Only the number of collisions matters'], right: 2 },
      explain: '<p>Heating does two things. The particles collide <b>a bit more often</b>, and a <b>much bigger share</b> of them have at least the activation energy. The second effect is far bigger: look at the energy graph, where the shaded part past the activation energy line grows a lot.</p><div class="eqn">successful collisions per second = collisions per second × share with enough energy</div><p>You may notice the share of collisions that work is a bit bigger than the share of particles with enough energy: fast particles hit the zinc more often than slow ones.</p><p>In real reactions a 10 °C rise makes particles only about 2% faster, but it often <b>doubles</b> the rate, because so many more collisions get over the energy hill.</p>'
    },
    {
      ext: true, energy: true, title: 'What a catalyst really changes', seed: 89, factor: 'Catalyst and energy', A: { catalyst: false }, B: { catalyst: true },
      intro: 'No catalyst (A) against copper catalyst (B), with the activation energy layer on.',
      q1: { text: 'With the catalyst, what happens to the share of collisions that work?', options: ['It goes up, because the particles move faster', 'It goes up, because less energy is needed to react', 'It stays the same', 'It goes down'], right: 1 },
      q2: { text: 'How much catalyst is left at the end?', options: ['All of it', 'About half', 'None: it all reacts'], right: 0 },
      explain: '<p>The temperature is the same, so the particles have the <b>same energies</b> (the curves on the energy graph match). The catalyst moves the <b>activation energy line</b> to the left: the hill is lower. Particles that would have bounced off now have enough energy, so a bigger share of collisions work.</p><p>The catalyst is <b>not used up</b>: all 6 copper specks are still there at the end.</p>'
    }
  ];

  const poe = { i: 0, phase: 'predict', pick: [null, null], runs: null, speed: 2, words: '', score: [] };
  // Each test uses a fixed starting arrangement (seed) that shows the typical result clearly.
  function itemCfg(item, which) { return Object.assign({}, BASE, item[which], { seed: item.seed }); }
  function poeLoad(i) {
    poe.i = clamp(i, 0, ITEMS.length - 1); poe.phase = 'predict'; poe.pick = [null, null]; poe.words = '';
    const it = ITEMS[poe.i];
    poe.runs = [M.createRun(itemCfg(it, 'A')), M.createRun(itemCfg(it, 'B'))];
    if (it.energy && window.Layers && Layers.set) Layers.set('energy', true);
    writeUrl(); poeSide();
  }

  function shapeCanvas(key, w, h) {
    const cv = document.createElement('canvas');
    const r = 2; cv.width = w * r; cv.height = h * r;
    const c = cv.getContext('2d'); c.scale(r, r);
    c.fillStyle = '#0e1630'; c.fillRect(0, 0, w, h);
    const L = 22, R = w - 10, T = 14, B = h - 18;
    c.strokeStyle = 'rgba(220,230,255,.7)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(L, T); c.lineTo(L, B); c.lineTo(R, B); c.stroke();
    c.fillStyle = '#9aa8c4'; c.font = '600 10px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('time', (L + R) / 2, h - 5);
    c.save(); c.translate(10, (T + B) / 2); c.rotate(-Math.PI / 2); c.fillText('gas', 0, 0); c.restore();
    const vA = 0.58;
    const curve = (tau, v, col, dash, off) => {
      c.strokeStyle = col; c.lineWidth = 2.6; c.setLineDash(dash || []); c.beginPath();
      for (let k = 0; k <= 60; k++) {
        const t = k / 60 * 4.2, y = v * vA * (1 - Math.exp(-t / tau));
        const X = L + (R - L) * k / 60, Y = B - (B - T) * y - (off || 0);
        k ? c.lineTo(X, Y) : c.moveTo(X, Y);
      }
      c.stroke(); c.setLineDash([]);
    };
    curve(1, 1, '#7fb8ff', [5, 4]);
    const sh = SHAPES[key];
    curve(sh.tau, sh.v, '#ffad5c', null, key === 'same' ? 2.5 : 0);
    c.font = '700 11px system-ui, sans-serif'; c.textAlign = 'left';
    c.fillStyle = '#7fb8ff'; c.fillText('A', R - 22, B - (B - T) * vA * 0.98 + 13);
    c.fillStyle = '#ffad5c';
    const yB = B - (B - T) * vA * sh.v * (1 - Math.exp(-3 / sh.tau));
    c.fillText('B', L + (R - L) * 0.55, yB - 6);
    return cv;
  }

  function abTable(it) {
    const rows = [
      ['Temperature', c => c.temp + ' °C'], ['Acid', c => M.CONC_NAMES[c.conc]], ['Zinc', c => M.SIZE_NAMES[c.size]],
      ['Amount of zinc', c => c.amount === 'half' ? 'Half' : 'Full'], ['Catalyst', c => c.catalyst ? 'Copper' : 'None']
    ];
    const a = Object.assign({}, BASE, it.A), b = Object.assign({}, BASE, it.B);
    return '<table class="ab"><tr><th></th><th style="color:#2d6fb3">Run A</th><th style="color:#c26a12">Run B</th></tr>' +
      rows.map(([n, f]) => { const d = f(a) !== f(b); return `<tr><td>${n}</td><td class="${d ? 'diff' : ''}">${f(a)}</td><td class="${d ? 'diff' : ''}">${f(b)}</td></tr>`; }).join('') + '</table>';
  }

  function poeSide() {
    const it = ITEMS[poe.i], ph = poe.phase;
    const steps = ['Predict', 'Observe', 'Explain'];
    const stepOn = ph === 'predict' ? 0 : ph === 'explained' ? 2 : 1;
    let h = `<div class="step">Test ${poe.i + 1} of ${ITEMS.length}${it.ext ? '<span class="tag">Extension</span>' : ''}</div>
      <h2>${esc(it.title)}</h2>
      <div class="poe">${steps.map((s, k) => `<span class="${k === stepOn ? 'on' : k < stepOn ? 'done' : ''}">${s}</span>`).join('')}</div>
      <p class="small">${esc(it.intro)}</p>${abTable(it)}`;
    const locked = ph !== 'predict';
    [it.q1, it.q2].forEach((q, qi) => {
      h += `<p class="q">${qi + 1}. ${esc(q.text)}</p>`;
      if (q.graph) {
        h += `<div class="picgrid" data-q="${qi}">` + q.graph.map((k, oi) => `<button type="button" class="choice pic" data-o="${oi}" aria-label="${esc(SHAPES[k].text)}"><span class="letter">${'ABCD'[oi]}</span></button>`).join('') + '</div>';
        h += '<p class="small muted">Dashed blue = run A. Orange = run B.</p>';
      } else {
        h += `<div class="choices" data-q="${qi}">` + q.options.map((t, oi) => `<button type="button" class="choice" data-o="${oi}">${esc(t)}</button>`).join('') + '</div>';
      }
    });
    if (!locked) {
      h += `<div class="row"><button class="btn" id="lock" type="button" ${poe.pick[0] === null || poe.pick[1] === null ? 'disabled' : ''}>Lock in my prediction</button></div>`;
    }
    if (ph === 'running') {
      h += `<div class="row"><b>Running both tests…</b></div><div class="row small">Speed <div class="seg" role="group" id="pspeed">${[1, 2, 4].map(v => `<button type="button" data-v="${v}" aria-pressed="${poe.speed === v}">×${v}</button>`).join('')}</div> <button class="btn ghost" id="skip" type="button">Skip to the end</button></div>`;
    }
    if (ph === 'repeating') h += '<div class="obs">Both runs finished. Repeating each test a few more times to get a fair average…</div>';
    if (ph === 'observed' || ph === 'explained') {
      h += `<div class="obs"><b>What happened</b><br>${observe(it)}</div>`;
      h += [it.q1, it.q2].map((q, qi) => {
        const ok = poe.pick[qi] === q.right;
        const ans = q.graph ? SHAPES[q.graph[q.right]].text : q.options[q.right];
        return `<div class="fb ${ok ? 'good' : 'bad'}">${qi + 1}. ${ok ? 'Your prediction was right.' : 'Not quite. The answer: ' + esc(ans) + '.'}</div>`;
      }).join('');
      if (ph === 'observed') {
        h += `<p class="q">Explain what you saw using collision theory, in your own words.</p>
          <textarea id="words" rows="3" placeholder="The rate changed because…">${esc(poe.words)}</textarea>
          <div class="row"><button class="btn" id="showEx" type="button">Show the explanation</button></div>`;
      } else {
        if (poe.words.trim()) h += `<div class="mine"><small>You wrote</small>${esc(poe.words)}</div>`;
        h += `<div class="explain">${it.explain}</div>`;
        h += `<div class="row">${poe.i < ITEMS.length - 1 ? `<button class="btn" id="next" type="button">Next test</button>` : `<button class="btn" id="finish" type="button">Finish</button>`}<button class="btn ghost" id="again" type="button">Watch again</button></div>`;
      }
    }
    h += `<details style="margin-top:12px"><summary class="small">All tests</summary><div class="list">${ITEMS.map((x, k) => `<button type="button" class="choice" data-go="${k}">${k + 1}. ${esc(x.title)}${x.ext ? ' (extension)' : ''}</button>`).join('')}</div></details>`;
    $('side').innerHTML = h;
    // pictures for graph options
    $('side').querySelectorAll('.picgrid').forEach(g => {
      const q = [it.q1, it.q2][+g.dataset.q];
      g.querySelectorAll('.choice').forEach((b, oi) => b.appendChild(shapeCanvas(q.graph[oi], 220, 132)));
    });
    // selection state
    $('side').querySelectorAll('[data-q]').forEach(g => {
      const qi = +g.dataset.q, q = [it.q1, it.q2][qi];
      g.querySelectorAll('.choice').forEach(b => {
        const oi = +b.dataset.o;
        if (poe.pick[qi] === oi) b.classList.add('sel');
        if (locked) {
          b.disabled = true;
          if (ph === 'observed' || ph === 'explained') {
            if (oi === q.right) b.classList.add('right');
            else if (poe.pick[qi] === oi) b.classList.add('wrong');
          }
        } else b.onclick = () => { poe.pick[qi] = oi; poeSide(); };
      });
    });
    const on = (id, f) => { const el = $(id); if (el) el.onclick = f; };
    on('lock', () => { poe.phase = 'running'; poe.runs = [M.createRun(itemCfg(it, 'A')), M.createRun(itemCfg(it, 'B'))]; poeSide(); });
    on('skip', () => { const [a, b] = poe.runs; while ((!a.done || !b.done) && a.t < 300) { M.step(a, 0.05); M.step(b, 0.05); } finishRuns(); });
    on('showEx', () => { poe.words = $('words').value; poe.phase = 'explained'; if (poe.score[poe.i] === undefined) poe.score[poe.i] = (poe.pick[0] === it.q1.right) + (poe.pick[1] === it.q2.right); poeSide(); });
    on('next', () => poeLoad(poe.i + 1));
    on('again', () => { poe.phase = 'running'; poe.runs = [M.createRun(itemCfg(it, 'A')), M.createRun(itemCfg(it, 'B'))]; poe.again = true; poeSide(); });
    on('finish', () => endScreen());
    const words = $('words'); if (words) words.oninput = () => { poe.words = words.value; };
    const ps = $('pspeed'); if (ps) ps.querySelectorAll('button').forEach(b => b.onclick = () => { poe.speed = +b.dataset.v; poeSide(); });
    $('side').querySelectorAll('[data-go]').forEach(b => b.onclick = () => poeLoad(+b.dataset.go));
  }

  // After the two runs you watched, each test is repeated a few more times (out of sight) and averaged,
  // because one run of a few dozen collisions can be lucky or unlucky.
  const REPEATS = 8;
  function finishRuns() {
    const [a, b] = poe.runs, it = ITEMS[poe.i];
    [a, b].forEach(r => { r.bubbles = []; r.flashes = []; });
    if (poe.again) { poe.again = false; poe.phase = 'explained'; poeSide(); return; }
    poe.phase = 'repeating'; poe.reps = { A: [a.early], B: [b.early] };
    poeSide();
    let k = 1;
    const one = () => {
      if (poe.phase !== 'repeating' || ITEMS[poe.i] !== it) return;
      ['A', 'B'].forEach(w => {
        const r = M.createRun(Object.assign(itemCfg(it, w), { seed: it.seed + 1000 * k }));
        while (r.t < r.early.span) M.step(r, 0.1);
        poe.reps[w].push(r.early);
      });
      if (++k < REPEATS) setTimeout(one, 0);
      else { poe.phase = 'observed'; poeSide(); }
    };
    setTimeout(one, 30);
  }

  function timeTo(run, ml) {
    const n = Math.ceil(ml / M.ML_PER_BUBBLE);
    const e = run.gasLog.find(x => x.n >= n);
    return e ? e.t : null;
  }
  function observe(it) {
    const [a, b] = poe.runs;
    const fa = a.gas * M.ML_PER_BUBBLE, fb = b.gas * M.ML_PER_BUBBLE;
    const half = Math.min(fa, fb) / 2;
    const ta = timeTo(a, half), tb = timeTo(b, half);
    const sum = list => list.reduce((x, e) => ({ hits: x.hits + e.hits, wins: x.wins + e.wins }), { hits: 0, wins: 0 });
    const ra = sum(poe.reps.A), rb = sum(poe.reps.B), span = a.early.span * poe.reps.A.length;
    let s = `In the runs you watched, A took <b>${fmt1(ta)} s</b> to make the first ${half.toFixed(0)} mL of gas and B took <b>${fmt1(tb)} s</b>. `;
    s += `In the end A made <b>${fa.toFixed(0)} mL</b> and B made <b>${fb.toFixed(0)} mL</b>.`;
    s += `<br>Average of ${poe.reps.A.length} runs of each (first ${a.early.span} seconds): A had <b>${fmt1(perSec(ra.hits, span))}</b> collisions per second, <b>${fmt1(perSec(ra.wins, span))}</b> of them successful. B had <b>${fmt1(perSec(rb.hits, span))}</b> per second, <b>${fmt1(perSec(rb.wins, span))}</b> successful.`;
    if (it.energy) {
      const pa = ra.hits ? Math.round(100 * ra.wins / ra.hits) : 0, pb = rb.hits ? Math.round(100 * rb.wins / rb.hits) : 0;
      s += ` That is ${pa}% of A's collisions working, against ${pb}% of B's.`;
    }
    if (it.B.catalyst) s += ' Copper specks at the start: 6. At the end: 6.';
    return s;
  }

  function endScreen() {
    const total = poe.score.reduce((x, y) => x + (y || 0), 0), max = ITEMS.length * 2;
    $('side').innerHTML = `<h2>All tests done</h2>
      <p>You got <b>${total}</b> of ${max} predictions right.</p>
      <table class="ab"><tr><th>Change</th><th>Rate</th><th>Why</th></tr>
      <tr><td>Higher temperature</td><td>Faster</td><td>More collisions, and many more with enough energy</td></tr>
      <tr><td>Higher concentration</td><td>Faster</td><td>More particles in the same space, so more collisions</td></tr>
      <tr><td>Bigger surface area</td><td>Faster</td><td>More particles exposed, so more collisions</td></tr>
      <tr><td>Catalyst</td><td>Faster</td><td>Lower activation energy, so more collisions work; not used up</td></tr>
      <tr><td>Less reactant</td><td>Less product</td><td>The reaction stops when one reactant runs out</td></tr></table>
      <div class="row"><button class="btn" id="restart" type="button">Start again</button><button class="btn ghost" id="toExplore" type="button">Explore freely</button></div>`;
    $('restart').onclick = () => { poe.score = []; poeLoad(0); };
    $('toExplore').onclick = () => setMode('explore');
  }

  function poeDraw() {
    base(); D.background(ctx);
    const it = ITEMS[poe.i], [a, b] = poe.runs, labels = isOn('labels'), energy = isOn('energy'), numbers = isOn('numbers');
    const s = 0.6, bw = M.BOX.w * s;
    D.box(ctx, a, 16, 62, s, { energy, title: 'A: ' + summary(a.cfg), titleColor: '#7fb8ff', titleSize: 14 });
    D.box(ctx, b, 340, 62, s, { energy, title: 'B: ' + summary(b.cfg), titleColor: '#ffad5c', titleSize: 14 });
    [a, b].forEach((r, k) => D.label(ctx, (r.gas * M.ML_PER_BUBBLE).toFixed(1) + ' mL of gas   ' + fmt1(r.t) + ' s', (k ? 340 : 16) + bw / 2, 62 + M.BOX.h * s + 14, { size: 13, color: k ? '#ffad5c' : '#7fb8ff' }));
    const lines = [{ run: a, color: '#7fb8ff', label: 'A' }, { run: b, color: '#ffad5c', label: 'B' }];
    const tMax = D.niceMax(Math.max(40, ...[a, b].map(r => r.done ? r.doneAt + 5 : r.t)));
    const rightCol = energy;
    D.graph(ctx, lines, 16, 340, rightCol ? 636 : 968, 292, { tMax });
    if (labels) D.legend(ctx, 16, 18, { catalyst: a.cfg.catalyst || b.cfg.catalyst, energy, wrap: 970, size: 12 });
    if (numbers) {
      const y0 = 62;
      D.panel(ctx, 664, y0, 324, 262);
      const rows = [['', 'A', 'B']];
      const sa = M.stats(a, 5), sb = M.stats(b, 5);
      rows.push(['Collisions per second', fmt1(sa.hitsPerSec), fmt1(sb.hitsPerSec)]);
      rows.push(['Successful per second', fmt1(sa.winsPerSec), fmt1(sb.winsPerSec)]);
      rows.push(['% that work', sa.hitsPerSec ? Math.round(100 * sa.winShare) + '%' : '-', sb.hitsPerSec ? Math.round(100 * sb.winShare) + '%' : '-']);
      { rows.push(['Zinc exposed (faces)', sa.exposed, sb.exposed]); rows.push(['Zinc left', sa.zincLeft, sb.zincLeft]); rows.push(['Catalyst specks', a.catalyst.length, b.catalyst.length]); }
      rows.forEach((r, k) => {
        const y = y0 + 22 + k * 30;
        D.label(ctx, String(r[0]), 676, y, { size: 12.5, align: 'left', color: '#c9d5f2', shadow: false });
        D.label(ctx, String(r[1]), 880, y, { size: 13, color: '#7fb8ff', shadow: false });
        D.label(ctx, String(r[2]), 950, y, { size: 13, color: '#ffad5c', shadow: false });
      });
      D.label(ctx, '(last 5 seconds)', 676, y0 + 22, { size: 11, align: 'left', color: D.COL.muted, shadow: false, bold: false });
    }
    if (!numbers) {
      D.label(ctx, 'The only difference:', 826, 140, { size: 14, color: D.COL.muted });
      D.label(ctx, it.factor, 826, 166, { size: 20 });
      D.label(ctx, 'A: ' + diffText(it, 'A'), 826, 200, { size: 15, color: '#7fb8ff' });
      D.label(ctx, 'B: ' + diffText(it, 'B'), 826, 224, { size: 15, color: '#ffad5c' });
      D.label(ctx, 'Everything else is kept the same (a fair test).', 826, 262, { size: 12.5, color: D.COL.muted, bold: false });
    }
    if (energy) {
      D.energyGraph(ctx, [{ run: a, color: '#7fb8ff', label: 'A' }, { run: b, color: '#ffad5c', label: 'B' }], 664, 340, 324, 292, { title: 'Energy of the acid particles' });
    }
    if (poe.phase === 'predict') {
      ctx.save(); ctx.fillStyle = 'rgba(6,10,20,.55)'; ctx.fillRect(16, 340, rightCol ? 636 : 968, 292); ctx.restore();
      D.label(ctx, 'Make your prediction, then lock it in to run both tests', 16 + (rightCol ? 318 : 484), 486, { size: 16 });
    }
  }

  function diffText(it, w) {
    const c = Object.assign({}, BASE, it[w]);
    const k = Object.keys(it.A)[0];
    if (k === 'temp') return c.temp + ' °C';
    if (k === 'conc') return M.CONC_NAMES[c.conc];
    if (k === 'size') return M.SIZE_NAMES[c.size];
    if (k === 'catalyst') return c.catalyst ? 'copper catalyst' : 'no catalyst';
    if (k === 'amount') return c.amount === 'half' ? 'half the zinc' : 'full amount of zinc';
    return '';
  }

  function poeTick(dt) {
    if (poe.phase !== 'running') return;
    const [a, b] = poe.runs, h = dt * poe.speed;
    M.step(a, h); M.step(b, h);
    const end = r => r.done && r.t > r.doneAt + 1.5;
    if ((end(a) && end(b)) || a.t > 300) finishRuns();
  }

  // ── Modes, start overlay, loop ────────────────────────────────────────────────────
  function setMode(m) {
    mode = m;
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
    if (m === 'explore') { exSide(); writeUrl(); } else poeLoad(poe.i);
    $('numbersCard').style.display = m === 'explore' ? '' : 'none';
  }
  document.querySelectorAll('nav.tabs button').forEach(b => b.onclick = () => setMode(b.dataset.mode));

  function init() {
    const qStart = parseInt(params.get('q') || '1', 10);
    if (mode === 'predict') poe.i = clamp((qStart || 1) - 1, 0, ITEMS.length - 1);
    $('startTitle').textContent = mode === 'explore' ? 'Particles in a reaction' : 'Predict and test';
    $('startText').textContent = mode === 'explore'
      ? 'Zinc metal is sitting in hydrochloric acid. Watch the acid particles hit the zinc: only hits with enough energy make a bubble of hydrogen gas. Then change the temperature, concentration, surface area or add a catalyst.'
      : 'Each test runs two reactions side by side. Predict what will change, lock in your prediction, then watch and explain what you saw.';
    $('startBtn').onclick = () => {
      $('startOverlay').hidden = true; started = true;
      if (mode === 'explore') { ex.playing = true; exSide(); }
    };
    setMode(mode);
    window.addEventListener('layerchange', () => { if (mode === 'explore') exNumbers(); });

    let last = null, numT = 0;
    function frame(now) {
      if (last === null) last = now;
      const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
      if (started) { if (mode === 'explore') exTick(dt); else poeTick(dt); }
      if (mode === 'explore') exDraw(); else poeDraw();
      numT += dt;
      if (mode === 'explore' && isOn('numbers') && numT > 0.25) { numT = 0; exNumbers(); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.addEventListener('resize', sizeCanvas);
  }
  // wait for the layer chips to read ?show= first
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.RatesLab = { ex, poe, ITEMS, setMode, poeLoad };
})();
