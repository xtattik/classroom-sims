// Activity Series Lab: the page.
(function () {
  'use strict';
  const M = window.ActivityModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot, shuffle } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', BLUE = '#6fc3ff', WHITE = '#eef6fb';
  const head = (t, x) => text(t, x || 500, 30, 22, GOLD, 'center', 800);
  const PRAC = ['Mg', 'Zn', 'Fe', 'Cu'];
  const metals = () => (G.on('more') ? Object.keys(M.METALS) : PRAC);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const liquidName = l => (l === 'water' ? 'cold water' : l === 'acid' ? 'dilute hydrochloric acid' : `${M.IONS[l].salt} solution`);
  const sub = f => G.sub(f);

  // ---- a test tube with a strip of metal -----------------------------------------------------------
  // o: { x, metal, liquid, p (0 to 1, how far the reaction has gone), t (clock), sanded, label }
  function tube(o) {
    const c = G.ctx, x = o.x, w = o.w || 190, top = o.top || 110, bot = o.bot || 560, lt = top + 80;
    const r = M.observe(o.metal, o.liquid), p = (o.p || 0) * (o.slow || 1), going = r.react && p > 0;
    const ion = M.IONS[o.liquid];
    // the solution and its colour
    box(x - w / 2, lt, w, bot - lt, 14, 'rgba(150,205,240,.14)');
    const tint = (colour, a) => { if (a <= 0) return; c.globalAlpha = Math.min(0.75, a); box(x - w / 2, lt, w, bot - lt, 14, colour); c.globalAlpha = 1; };
    if (ion && ion.colour) tint(ion.colour, 0.55 * (o.liquid === 'Cu' && r.react ? 1 - 0.8 * p : 1));
    if (going && o.metal === 'Cu') tint('#2f8fe0', 0.4 * p);
    if (going && o.metal === 'Fe') tint('#8fcf9a', 0.3 * p);
    if (going && o.liquid === 'water') tint('#ff6fae', 0.28 * p);
    line([[x - w / 2, top], [x - w / 2, bot - 14]], '#bfe2f2', 3); line([[x + w / 2, top], [x + w / 2, bot - 14]], '#bfe2f2', 3);
    c.strokeStyle = '#bfe2f2'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, bot - 14); c.quadraticCurveTo(x - w / 2, bot, x - w / 2 + 16, bot); c.lineTo(x + w / 2 - 16, bot); c.quadraticCurveTo(x + w / 2, bot, x + w / 2, bot - 14); c.stroke();
    line([[x - w / 2, lt], [x + w / 2, lt]], 'rgba(200,235,255,.6)', 2);
    // the metal strip
    const sw = 44, sy = top + 30, sh = bot - 70 - sy;
    box(x - sw / 2, sy, sw, sh, 6, M.METALS[o.metal].look);
    box(x - sw / 2 + 6, sy + 4, 8, sh - 8, 4, 'rgba(255,255,255,.3)');
    if (going && o.liquid !== 'water' && o.liquid !== 'acid') {
      // the other metal grows on the strip, a few grains at a time
      const count = Math.round(150 * p);
      for (let i = 0; i < count; i++) {
        const a = (i * 0.7548777) % 1, b = (i * 0.5698403) % 1;
        dot(x - sw / 2 - 5 + a * (sw + 10), lt + 8 + b * (sy + sh - lt - 10), 4 + (i % 3) + 2 * p, ion.deposit);
      }
    }
    // bubbles
    const rate = o.liquid === 'acid' ? M.ACID[o.metal] : o.liquid === 'water' ? M.WATER[o.metal] : 0;
    if (rate && p > 0) {
      const ramp = o.metal === 'Al' ? Math.max(0.15, p) : 1, n = Math.max(2, Math.round(46 * rate * ramp));
      for (let i = 0; i < n; i++) {
        const f = ((o.t || 0) * (0.18 + 0.2 * rate) + i * 0.6180339) % 1, side = i % 2 ? 1 : -1;
        const bx = x + side * (sw / 2 + 6 + ((i * 0.3819661) % 1) * 26 * f), by = sy + sh - f * (sy + sh - lt - 6);
        c.strokeStyle = 'rgba(230,248,255,.85)'; c.lineWidth = 1.5; c.beginPath(); c.arc(bx, by, 2.5 + (i % 3), 0, 7); c.stroke();
      }
    }
    text(o.label === undefined ? `${M.METALS[o.metal].name} in ${liquidName(o.liquid)}` : o.label, x, bot + 28, o.labelSize || 17, WHITE, 'center', 800);
  }

  // ---- 0. walkthrough ------------------------------------------------------------------------------
  const demo = (metal, liquid, title) => (g, t) => { head(title); tube({ x: 500, metal, liquid, p: Math.min(1, t / 5), t }); };
  function series(y, lit) {
    const list = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Sn', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
    list.forEach((m, i) => { const x = 40 + i * 71; box(x, y, 64, 64, 10, m === 'H' ? '#4b5a6b' : lit && lit.includes(m) ? '#2f6f8f' : '#24384c'); text(m === 'H' ? '(H)' : m, x + 32, y + 33, 22, m === 'H' ? DIM : WHITE, 'center', 800); });
    line([[40, y + 96], [960, y + 96]], GOLD, 3); text('◄ gives away electrons more easily', 40, y + 122, 18, GOLD, 'left', 800); text('holds on to them ►', 960, y + 122, 18, DIM, 'right', 800);
  }
  const intro = [
    { t: 'Something for nothing?', p: '<p>Put a strip of <b>zinc</b> in blue <b>copper sulfate</b> solution. A pink-brown coat appears and the blue fades.</p><p>The zinc has <b>displaced</b> the copper: copper comes out as a metal, and zinc goes into the water as ions.</p>',
      fig: demo('Zn', 'Cu', 'watch the strip and the colour'),
      ask: ['Where did the pink-brown copper come from?', ['The zinc turned into copper', 'Copper ions in the solution became copper atoms', 'The glass'], 1, 'Atoms of one element never turn into another in a chemical reaction.'] },
    { t: 'It is all about electrons', p: '<p>Zinc atoms <b>give away</b> 2 electrons each. Copper ions <b>take</b> them.</p><p><b>OIL RIG</b>: <b>O</b>xidation <b>I</b>s <b>L</b>oss, <b>R</b>eduction <b>I</b>s <b>G</b>ain (of electrons). The two always happen together.</p>',
      fig: (g, t) => {
        head('electrons move from zinc to copper ions');
        box(150, 250, 180, 180, 16, M.METALS.Zn.look); text('Zn atom', 240, 340, 30, '#10202c', 'center', 800);
        box(670, 250, 180, 180, 16, '#2f8fe0'); text('Cu²⁺ ion', 760, 340, 30, '#fff', 'center', 800);
        const f = (t * 0.28) % 1;
        [0, 0.12].forEach(d => { const k = Math.max(0, Math.min(1, f - d) / 0.85); dot(340 + 320 * k, 300 - 60 * Math.sin(Math.PI * k), 14, GOLD); text('−', 340 + 320 * k, 300 - 60 * Math.sin(Math.PI * k), 18, '#10202c', 'center', 800); });
        text('loses 2e⁻: oxidised', 240, 480, 22, BAD, 'center', 800); text('gains 2e⁻: reduced', 760, 480, 22, GOOD, 'center', 800);
      },
      ask: ['The copper ions gain electrons. They are…', ['oxidised', 'reduced', 'unchanged'], 1, 'Reduction is gain. Their charge is reduced from 2+ to 0.'] },
    { t: 'Keeping score: oxidation states', p: '<p>An <b>oxidation state</b> is a score of electrons lost or gained. A metal on its own is <b>0</b>. A simple ion’s score is its charge.</p><p>Score goes <b>up</b>: oxidised. Score goes <b>down</b>: reduced.</p>',
      fig: () => {
        head('before and after');
        [['Zn', '0', 'Zn²⁺', '+2', 'up: oxidised', BAD, 220], ['Cu²⁺', '+2', 'Cu', '0', 'down: reduced', GOOD, 420]].forEach(([a, x, b, y, note, colour, at]) => {
          box(140, at - 50, 220, 100, 14, '#24384c'); box(640, at - 50, 220, 100, 14, '#24384c');
          text(`${a}: ${x}`, 250, at, 32, WHITE, 'center', 800); text(`${b}: ${y}`, 750, at, 32, WHITE, 'center', 800);
          line([[380, at], [620, at]], colour, 5); line([[604, at - 10], [620, at], [604, at + 10]], colour, 5); text(note, 500, at - 26, 21, colour, 'center', 800);
        });
      },
      ask: ['Mg changes into Mg²⁺. Its oxidation state goes from…', ['+2 to 0', '0 to +2', '0 to −2'], 1, 'It has lost two electrons, so it has been oxidised.'] },
    { t: 'The activity series', p: '<p>Some metals give away electrons more easily than others. Ranked, they make the <b>activity series</b>.</p><p><b>Rule:</b> a metal displaces the ions of any metal to its <b>right</b>. Like a tug of war: the stronger giver wins.</p>',
      fig: () => { head('the activity series'); series(270, ['Zn', 'Cu']); },
      ask: ['Will copper metal displace zinc from zinc sulfate?', ['Yes', 'No', 'Only if heated'], 1, 'Copper is to the right of zinc, so it cannot.'] },
    { t: 'Two half-equations', p: '<p>Write the loss and the gain separately:</p><p>Zn → Zn²⁺ + 2e⁻<br>Cu²⁺ + 2e⁻ → Cu</p><p>Add them and the electrons cancel: <b>Zn + Cu²⁺ → Zn²⁺ + Cu</b>. The sulfate ions do nothing: they are <b>spectators</b>.</p>',
      fig: () => { head('add the halves'); text('Zn → Zn²⁺ + 2e⁻', 500, 220, 40, BAD, 'center', 800); text('Cu²⁺ + 2e⁻ → Cu', 500, 320, 40, GOOD, 'center', 800); line([[250, 380], [750, 380]], DIM, 3); text('Zn + Cu²⁺ → Zn²⁺ + Cu', 500, 450, 44, WHITE, 'center', 800); },
      ask: ['Before adding two half-equations, what must match?', ['The number of atoms of each metal', 'The number of electrons lost and gained', 'The colours'], 1, 'Every electron lost has to be gained by something.'] },
    { t: 'Why the order?', p: '<p>A metal is more reactive when its outer electrons are <b>easier to remove</b>: a bigger atom, a lower ionisation energy.</p><p>So reactivity <b>increases down a group</b> and <b>decreases across a period</b>.</p>',
      fig: () => {
        head('easier to remove, more reactive');
        [['Li', 152, 520, 200], ['Na', 186, 496, 500], ['K', 227, 419, 800]].forEach(([m, r, ie, x]) => { dot(x, 300, r * 0.55, '#2f6f8f'); text(m, x, 300, 34, WHITE, 'center', 800); text(`radius ${r} pm`, x, 470, 20, DIM, 'center', 700); text(`IE ${ie} kJ mol⁻¹`, x, 505, 20, GOLD, 'center', 800); });
      },
      ask: ['Which is most reactive?', ['lithium', 'sodium', 'potassium'], 2, 'The biggest atom holds its outer electron least tightly.'] },
  ];
  const start = Les.tab(intro, ['Test some metals', 'data-mode="test"']);

  // ---- 1. test the metals --------------------------------------------------------------------------
  const T = { metal: 'Zn', liquid: 'Cu', p: 0, run: false, ask: false, seen: {}, msg: '', kind: '' };
  const key = (m, l) => `${m}|${l}`;
  const done = (m, l) => T.seen[key(m, l)] !== undefined;
  const tGoals = B.goals([
    ['cu', 'Test <b>magnesium, zinc, iron and copper</b> in copper(II) sulfate.', () => PRAC.every(m => done(m, 'Cu')), 'Magnesium, zinc and iron all gave electrons to the copper ions. Copper cannot displace itself.'],
    ['acid', 'Test the same four in <b>dilute acid</b>.', () => PRAC.every(m => done(m, 'acid')), 'Magnesium fizzes fastest, then zinc, then iron. Copper does nothing.'],
    ['grid', 'Fill the <b>four by four</b> grid of metals and solutions.', () => PRAC.every(m => PRAC.every(i => m === i || done(m, i))), 'Each metal displaced everything below it and nothing above it.'],
  ], {});
  function results() {
    const rows = metals(), cols = ['water', 'acid'].concat(rows), x0 = 420, w = Math.min(92, 560 / (cols.length + 1)), h = Math.min(62, 440 / rows.length), y0 = 130;
    text('your results', x0 + (cols.length + 1) * w / 2, 66, 17, DIM, 'center', 800);
    cols.forEach((l, i) => { const x = x0 + (i + 1) * w + w / 2; text(l === 'water' ? 'water' : l === 'acid' ? 'acid' : M.ion(l), x, 108, w < 60 ? 13 : 16, WHITE, 'center', 800); });
    rows.forEach((m, j) => {
      const y = y0 + j * h; text(m, x0 + w / 2, y + h / 2, 18, WHITE, 'center', 800);
      cols.forEach((l, i) => {
        const x = x0 + (i + 1) * w, v = T.seen[key(m, l)], here = T.metal === m && T.liquid === l;
        box(x + 2, y + 2, w - 4, h - 4, 7, m === l ? '#1a2a3c' : v === undefined ? '#24384c' : v ? '#1f5c46' : '#4a3438');
        if (here) { const c = G.ctx; c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(x + 2, y + 2, w - 4, h - 4); }
        text(m === l ? '—' : v === undefined ? '' : v ? '✓' : '✗', x + w / 2, y + h / 2, 22, m === l ? '#4f6579' : v ? GOOD : BAD, 'center', 800);
      });
    });
    text('✓ reacted    ✗ no reaction', x0 + (cols.length + 1) * w / 2, y0 + rows.length * h + 28, 15, DIM, 'center', 700);
  }
  const testMode = {
    draw(dt) {
      if (T.run) { T.p = Math.min(1, T.p + dt / 4); if (T.p >= 1) { T.run = false; T.ask = true; G.render(); } }
      if (!metals().includes(T.metal)) T.metal = 'Zn';
      if (M.METALS[T.liquid] && !metals().includes(T.liquid)) T.liquid = 'Cu';
      head(T.p ? (T.p < 1 ? 'watching…' : 'what do you see?') : 'ready', 210);
      tube({ x: 210, metal: T.metal, liquid: T.liquid, p: T.p, t: G.clock, labelSize: 16 });
      results();
    },
    side() {
      const chip = (name, v, current, label) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${current === v}">${label}</button>`;
      let h = `<h2>Test the metals</h2><h3>Metal</h3><div class="chips">${metals().map(m => chip('metal', m, T.metal, M.METALS[m].name)).join('')}</div>
        <h3>Put it into</h3><div class="chips">${chip('liquid', 'water', T.liquid, 'cold water')}${chip('liquid', 'acid', T.liquid, 'dilute acid')}${metals().map(m => chip('liquid', m, T.liquid, `${sub(M.IONS[m].formula)} <span class="small">(${M.ion(m)})</span>`)).join('')}</div>
        ${row(btn('data-drop="1"', T.run ? 'Watching…' : T.p ? 'Do it again' : 'Drop the metal in', false, T.run))}`;
      if (T.ask) h += `<h3>Did it react?</h3>${row(btn('data-call="yes"', 'Yes, it reacted', true), btn('data-call="no"', 'No reaction', true))}`;
      if (T.msg) h += fb(T.kind, T.msg);
      return h + tGoals.html('you have tested the metals', 'A metal only takes over from metals below it in the series.') + (PRAC.every(m => PRAC.every(i => m === i || done(m, i))) ? row(btn('data-mode="series"', 'Now rank them')) : '');
    },
    click(d) {
      const reset = () => Object.assign(T, { p: 0, run: false, ask: false, msg: '' });
      if (d.metal) { T.metal = d.metal; reset(); }
      if (d.liquid) { T.liquid = d.liquid; reset(); }
      if (d.drop && !T.run) { reset(); T.run = true; }
      if (d.call && T.ask) {
        const r = M.observe(T.metal, T.liquid), right = (d.call === 'yes') === r.react;
        if (right) { T.ask = false; T.seen[key(T.metal, T.liquid)] = r.react; T.kind = 'good'; T.msg = r.see; }
        else { T.kind = 'bad'; T.msg = `Look again. ${r.see}`; }
      }
      if (d.again) { tGoals.reset(); T.seen = {}; reset(); }
      tGoals.check();
    },
  };

  // ---- 2. build the series -------------------------------------------------------------------------
  const S = { order: [], checked: false, right: false, list: null };
  const pool = () => { const want = metals(); if (!S.list || S.list.length !== want.length) { S.list = shuffle(want); S.order = []; S.checked = false; } return S.list; };
  const truth = () => metals().slice().sort((a, b) => M.rank(a) - M.rank(b));
  const beaten = m => metals().filter(o => M.reacts(m, o)).length;
  const build = {
    draw() {
      const n = metals().length, h = Math.min(92, 500 / n);
      head('most reactive at the top');
      for (let i = 0; i < n; i++) {
        const y = 80 + i * h, m = S.order[i], good = S.checked && m === truth()[i];
        box(330, y + 4, 340, h - 8, 12, m ? (S.checked ? (good ? '#1f5c46' : '#4a3438') : '#2f6f8f') : '#1d3044');
        text(`${i + 1}`, 300, y + h / 2, 20, DIM, 'center', 800);
        if (m) { box(346, y + 14, h - 28, h - 28, 6, M.METALS[m].look); text(M.METALS[m].name, 510, y + h / 2, 24, WHITE, 'center', 800); if (S.right) text(`displaces ${beaten(m)}`, 820, y + h / 2, 18, GOLD, 'center', 700); }
      }
    },
    side() {
      const left = pool().filter(m => !S.order.includes(m));
      let h = `<h2>Build the series</h2><p>Select the metals in order, <b>most reactive first</b>. Use your results: the more reactive a metal, the more solutions it reacts with.</p>
        <div class="chips">${left.map(m => `<button type="button" class="chip" data-add="${m}">${M.METALS[m].name}</button>`).join('')}</div>
        ${row(btn('data-undo="1"', 'Take the last one back', true, !S.order.length || S.right), btn('data-check="1"', 'Check my series', false, left.length > 0 || S.right))}`;
      if (S.checked) h += S.right ? fb('good', `<b>${truth().map(m => M.METALS[m].name).join(' &gt; ')}</b>. That matches the published activity series.`) + G.finished('you built an activity series', 'Now use it on metals you have not seen.') + row(btn('data-mode="mystery"', 'Mystery metals'), btn('data-again="1"', 'Start again', true))
        : fb('bad', 'Not quite: the red ones are out of place. A metal that displaces more of the others belongs higher.');
      return h;
    },
    click(d) {
      if (d.add && !S.right) { S.order.push(d.add); S.checked = false; }
      if (d.undo) { S.order.pop(); S.checked = false; }
      if (d.check) { S.checked = true; S.right = S.order.join() === truth().join(); }
      if (d.again) Object.assign(S, { order: [], checked: false, right: false, list: null });
    },
  };

  // ---- 3. mystery metals ---------------------------------------------------------------------------
  const SLOTS = ['above magnesium', 'between magnesium and zinc', 'between zinc and iron', 'between iron and copper', 'below copper'];
  function clue(rows) {
    return (g, st) => {
      rows.forEach(([what, yes, see], i) => {
        const y = 90 + i * 104;
        box(120, y, 760, 88, 14, '#24384c'); text(what, 150, y + 30, 22, WHITE, 'left', 800); text(see, 150, y + 62, 17, DIM, 'left', 600);
        text(yes ? '✓' : '✗', 840, y + 44, 40, yes ? GOOD : BAD, 'center', 800);
      });
    };
  }
  const slots = (right, why) => SLOTS.map((s, i) => [s, i === right ? why : 'Check each clue: X must beat everything below it and lose to everything above it.', i === right]);
  const mystery = P.cases({
    title: 'Mystery metals', word: 'Metal', done: ['you placed every mystery metal', 'Two good tests can trap a metal between two others.'], next: ['Follow the electrons', 'electrons'],
    list: [
      { title: 'Grey metal', story: 'Use the clues to place metal X in the series.', ask: 'Where does X belong?', fixed: true, options: slots(2, 'Yes: it beats iron but not zinc.'),
        draw: clue([['X in zinc sulfate', false, 'nothing happens'], ['X in iron(II) sulfate', true, 'a dark grey coating'], ['X in dilute acid', true, 'steady bubbles']]) },
      { title: 'Shiny metal', story: 'Use the clues to place metal X in the series.', ask: 'Where does X belong?', fixed: true, options: slots(4, 'Yes: even copper ions will not take its electrons, so it is below copper.'),
        draw: clue([['X in copper(II) sulfate', false, 'nothing happens'], ['X in dilute acid', false, 'no bubbles'], ['copper in X nitrate', true, 'crystals of X grow, solution turns blue']]) },
      { title: 'Very keen metal', story: 'Use the clues to place metal X in the series.', ask: 'Where does X belong?', fixed: true, options: slots(0, 'Yes: it beats magnesium, so it is more reactive than magnesium.'),
        draw: clue([['X in cold water', true, 'steady bubbles'], ['X in magnesium sulfate', true, 'a reaction, though hidden by bubbles'], ['X in dilute acid', true, 'vigorous fizzing']]) },
      { title: 'Heavy metal', story: 'Use the clues to place metal X in the series.', ask: 'Where does X belong?', fixed: true, options: slots(3, 'Yes: iron displaces it, and it displaces copper.'),
        draw: clue([['iron in X nitrate', true, 'crystals of X on the iron'], ['X in copper(II) sulfate', true, 'a pink-brown coating'], ['X in iron(II) sulfate', false, 'nothing happens']]) },
    ],
  });

  // ---- 4. follow the electrons ---------------------------------------------------------------------
  const REACTIONS = [['Zn', 'Cu'], ['Mg', 'Fe'], ['Cu', 'Ag'], ['Al', 'Cu'], ['Mg', 'Ag'], ['Al', 'Pb']];
  const E = { i: 0, a: 1, b: 1, p: 0, run: false, ran: false, msg: '', made: {} };
  const eReset = () => Object.assign(E, { a: 1, b: 1, p: 0, run: false, ran: false, msg: '' });
  const rx = () => REACTIONS[E.i];
  function atom(x, y, r, fill, label, ink) { dot(x, y, r, fill); text(label, x, y + 1, r * 0.72, ink || '#10202c', 'center', 800); }
  const electrons = {
    draw(dt) {
      if (E.run) { E.p = Math.min(1, E.p + dt / 5); if (E.p >= 1) { E.run = false; E.ran = true; E.made[E.i] = true; G.render(); } }
      const [m, o] = rx(), nm = M.METALS[m].n, no = M.METALS[o].n, p = E.p;
      head(`${M.METALS[m].name} in a solution of ${M.ion(o)}`);
      box(60, 90, 250, 480, 14, '#22344a'); text(`${M.METALS[m].name} strip`, 185, 112, 17, DIM, 'center', 800);
      text('solution', 700, 112, 17, DIM, 'center', 800); box(312, 90, 630, 480, 14, 'rgba(120,180,230,.10)');
      for (let j = 0; j < 7; j++) for (let i = 0; i < 2; i++) atom(110 + i * 66, 165 + j * 62, 27, M.METALS[m].look, m);
      const ys = k => 180 + k * 130;
      // first the ions drift to the metal, then the electrons jump, then the new ions drift away
      const step = (from, to) => Math.max(0, Math.min(1, (p - from) / (to - from)));
      const arrive = step(0, 0.35), jump = step(0.38, 0.66), leave = step(0.66, 1);
      for (let k = 0; k < 3; k++) {
        const used = k < E.a, gone = used && jump > 0.3, x = 245 + 300 * (used ? leave : 0), y = ys(k) - 24 * (used ? leave : 0);
        atom(x, y, 30, M.METALS[m].look, gone ? M.ion(m) : m);
      }
      for (let k = 0; k < 3; k++) {
        const used = k < E.b, x = 640 - 295 * (used ? arrive : 0), turned = used && jump >= 1;
        atom(x, ys(k) + 42, 30, turned ? M.IONS[o].deposit : '#3f7fb5', turned ? o : M.ion(o), turned ? '#10202c' : '#fff');
      }
      if (jump > 0 && jump < 1) for (let k = 0; k < E.a; k++) for (let e = 0; e < nm; e++) {
        const target = Math.floor((k * nm + e) / no); if (target >= E.b) continue;
        const x = 262 + 83 * jump + (e - 1) * 7 * (1 - jump), y = ys(k) - 34 + (ys(target) + 42 - ys(k) + 34) * jump;
        dot(x, y, 10, GOLD); text('−', x, y, 15, '#10202c', 'center', 800);
      }
      if (G.on('spectators')) for (let i = 0; i < 6; i++) { const x = 750 + (i % 2) * 90, y = 190 + Math.floor(i / 2) * 130; atom(x, y, 26, '#56677a', o === 'Ag' || o === 'Pb' ? 'NO₃⁻' : 'SO₄²⁻', '#cfe0ee'); }
      const lost = E.a * nm, gained = E.b * no;
      text(`electrons given: ${lost}`, 185, 600, 20, BAD, 'center', 800); text(`electrons taken: ${gained}`, 620, 600, 20, GOOD, 'center', 800);
      text(lost === gained ? '=' : '≠', 402, 600, 30, lost === gained ? GOOD : GOLD, 'center', 800);
    },
    side() {
      const [m, o] = rx(), nm = M.METALS[m].n, no = M.METALS[o].n;
      let h = `<h2>Follow the electrons</h2>${chips('rx', E.i, REACTIONS.map(([a, b], i) => [i, `${E.made[i] ? '✓ ' : ''}${a} + ${M.ion(b)}`]))}
        <h3>1. How many of each half-equation?</h3>
        <p class="eqn">${m} → ${M.ion(m)} + ${nm > 1 ? nm : ''}e⁻ <span class="small muted">(oxidation)</span></p>${chips('a', E.a, [1, 2, 3].map(v => [v, `× ${v}`]))}
        <p class="eqn">${M.ion(o)} + ${no > 1 ? no : ''}e⁻ → ${o} <span class="small muted">(reduction)</span></p>${chips('b', E.b, [1, 2, 3].map(v => [v, `× ${v}`]))}
        ${row(btn('data-run="1"', E.run ? 'Watch…' : E.ran ? 'Watch again' : '2. Let it react', false, E.run))}`;
      if (E.msg) h += fb('bad', E.msg);
      if (E.ran) h += fb('good', `<b>${M.net(m, o)}</b><br>${cap(M.METALS[m].name)} goes from 0 to +${nm}: <b>oxidised</b>. The ${M.METALS[o].name} ions go from +${no} to 0: <b>reduced</b>.`);
      if (REACTIONS.every((_, i) => E.made[i])) h += G.finished('you balanced every reaction', 'Match the electrons first, then add the half-equations.') + row(btn('data-mode="predict"', 'Make some predictions'));
      return h;
    },
    click(d) {
      if (d.rx !== undefined) { E.i = +d.rx; eReset(); }
      if (d.a) { E.a = +d.a; E.p = 0; E.ran = false; E.run = false; E.msg = ''; }
      if (d.b) { E.b = +d.b; E.p = 0; E.ran = false; E.run = false; E.msg = ''; }
      if (d.run && !E.run) {
        const [m, o] = rx(), want = M.balance(m, o);
        if (E.a * M.METALS[m].n !== E.b * M.METALS[o].n) { E.msg = `The electrons don’t match: ${E.a * M.METALS[m].n} given but ${E.b * M.METALS[o].n} taken. Electrons can’t be left over.`; E.ran = false; E.p = 0; }
        else if (E.a !== want.metal) E.msg = 'They match, but use the smallest whole numbers.';
        else { E.msg = ''; E.p = 0; E.ran = false; E.run = true; }
      }
      if (d.again) { E.made = {}; E.i = 0; eReset(); }
    },
  };

  // ---- 5. predict ----------------------------------------------------------------------------------
  const one = (metal, liquid, slow) => (g, st) => tube({ x: 500, metal, liquid, p: st.p, t: st.clock, slow, bot: 540 });
  const pairTubes = (a, b) => (g, st) => { tube({ x: 290, metal: a[0], liquid: a[1], p: st.p, t: st.clock, bot: 540 }); tube({ x: 710, metal: b[0], liquid: b[1], p: st.p, t: st.clock, bot: 540 }); };
  const predict = P.predict({
    title: 'Predict the reaction', done: ['you can predict displacement', 'Find both metals in the series. The one that is higher ends up as ions.'], next: ['Oxidation states', 'states'],
    rounds: [
      { title: 'A copper wire', secs: 5, draw: one('Cu', 'Ag'), intro: 'A clean copper wire is placed in colourless <b>silver nitrate</b> solution.', ask: 'what will happen?', options: [['none', 'nothing: copper is unreactive'], ['grow', 'silver grows on it and the solution turns blue'], ['fizz', 'it fizzes']], right: 'grow', saw: 'Silver crystals grew and the solution turned blue.',
        why: [['above', 'Copper is above silver in the series'], ['shiny', 'Silver is attracted to shiny things', 'Shine has nothing to do with it. Compare positions in the series.'], ['heat', 'The solution was warm', 'No heating happened.']], whyRight: 'above', because: 'Copper gives its electrons to the silver ions.' },
      { title: 'An iron nail', secs: 4, draw: one('Fe', 'Zn'), intro: 'An iron nail is placed in <b>zinc sulfate</b> solution.', ask: 'what will happen?', options: [['coat', 'zinc coats the nail'], ['none', 'nothing'], ['blue', 'the solution turns blue']], right: 'none', saw: 'Nothing happened.',
        why: [['below', 'Iron is below zinc, so it cannot take zinc’s place'], ['nail', 'Nails are too big to react', 'Size changes how fast, not whether.'], ['col', 'The solution has no colour', 'Silver nitrate has no colour and still reacts with copper.']], whyRight: 'below', because: 'Zinc holds on to its place: it is the more reactive of the two.' },
      { title: 'Zinc and copper in acid', secs: 4, draw: pairTubes(['Zn', 'acid'], ['Cu', 'acid']), intro: 'A strip of zinc and a strip of copper each go into <b>dilute hydrochloric acid</b>.', ask: 'which will bubble?', options: [['both', 'both'], ['zn', 'only the zinc'], ['cu', 'only the copper']], right: 'zn', saw: 'Only the zinc made hydrogen bubbles.',
        why: [['h', 'Zinc is above hydrogen in the series and copper is below it'], ['dense', 'Copper is denser', 'Density does not decide this.'], ['time', 'Copper needs longer', 'Wait as long as you like: dilute hydrochloric acid does not react with copper.']], whyRight: 'h', because: 'Only metals above hydrogen can give their electrons to H⁺ ions.' },
      { title: 'The quiet foil', secs: 5, draw: one('Al', 'Cu', 0.06), intro: 'A piece of kitchen <b>aluminium foil</b>, straight off the roll, is dipped in copper(II) sulfate. Aluminium is far above copper.', ask: 'in the first few seconds you will see…', options: [['lots', 'a fast, obvious reaction'], ['little', 'almost nothing'], ['melt', 'the foil dissolving at once']], right: 'little', saw: 'Almost nothing happened, even though the series says it should react.',
        why: [['oxide', 'A thin, tough layer of aluminium oxide is in the way'], ['wrong', 'The activity series is wrong about aluminium', 'Sand the surface and it reacts quickly. Something was covering it.'], ['cold', 'Aluminium cannot lose electrons when cold', 'It loses them readily once the metal can touch the solution.']], whyRight: 'oxide', because: 'Sanding removes the oxide layer. That is why samples are cleaned before the prac.' },
      { title: 'Which fizzes fastest?', secs: 4, draw: pairTubes(['Mg', 'acid'], ['Fe', 'acid']), intro: 'Equal pieces of <b>magnesium</b> and <b>iron</b> go into the same acid.', ask: 'which fizzes faster?', options: [['mg', 'magnesium'], ['fe', 'iron'], ['same', 'the same']], right: 'mg', saw: 'Magnesium fizzed much faster.',
        why: [['easy', 'Magnesium gives up its outer electrons more easily'], ['light', 'Magnesium is lighter, so it moves more', 'The strip is not moving. Think about electrons.'], ['acid', 'The acid is stronger on the left', 'It was the same acid.']], whyRight: 'easy', because: 'Higher in the series: electrons are lost more readily, so the reaction is faster.' },
    ],
  });

  // ---- 6. oxidation states -------------------------------------------------------------------------
  const rules = hi => () => {
    head('the rules');
    ['An element on its own is 0.', 'A simple ion equals its charge.', 'Oxygen in a compound is usually −2; hydrogen usually +1.', 'A compound adds to 0; an ion adds to its charge.'].forEach((t, i) => { box(90, 110 + i * 105, 820, 80, 14, hi === i ? '#2f6f8f' : '#24384c'); text(`${i + 1}. ${t}`, 500, 150 + i * 105, 24, WHITE, 'center', 800); });
  };
  const q = (formula, el, answer, parts, work) => () => ({
    title: `${el} in ${formula}`, story: `Find the oxidation state of <b>${el}</b> in <b>${formula}</b>. Type it with its sign, such as +2 or -3.`, ask: `What is the oxidation state of ${el}?`, answer, unit: '', tol: 0.1,
    tip: parts, work,
    draw: (g, st) => { text(formula, 500, 250, 84, WHITE, 'center', 800); text(st.solved ? `${el} is ${answer > 0 ? '+' : '−'}${Math.abs(answer)}` : `${el} = x`, 500, 400, 40, st.solved ? GOOD : GOLD, 'center', 800); if (st.hint && !st.solved) text(parts, 500, 500, 20, DIM, 'center', 700); },
  });
  const states = P.numbers({
    title: 'Oxidation states', done: ['you can work out oxidation states', 'Use the known ones, then make the total match.'], next: ['Back to the metals', 'test'],
    make: [
      q('MgO', 'Mg', 2, 'O is −2 and the total is 0.', 'x + (−2) = 0, so x = <b>+2</b>.'),
      q('NH₃', 'N', -3, 'Three H at +1 each. The total is 0.', 'x + 3(+1) = 0, so x = <b>−3</b>.'),
      q('Fe₂O₃', 'Fe', 3, 'Three O make −6. There are TWO iron atoms.', '2x + 3(−2) = 0, so x = <b>+3</b>.'),
      q('SO₄²⁻', 'S', 6, 'Four O make −8. The total is the ion’s charge, −2.', 'x − 8 = −2, so x = <b>+6</b>.'),
      q('NO₃⁻', 'N', 5, 'Three O make −6. The total is −1.', 'x − 6 = −1, so x = <b>+5</b>.'),
      q('KMnO₄', 'Mn', 7, 'K is +1 and four O make −8. The total is 0.', '+1 + x − 8 = 0, so x = <b>+7</b>.'),
    ],
  });
  const workedO = [
    { t: 'Write what you know', p: '<p>Sulfur in SO₃²⁻. Oxygen is −2, and there are three: <b>−6</b>.</p>', fig: rules(2) },
    { t: 'What must the total be?', p: '<p>It is an ion with charge 2−, so the total is <b>−2</b>.</p>', fig: rules(3) },
    { t: 'Solve', p: '<p>x + (−6) = −2, so <b>x = +4</b>.</p><p>Check: +4 − 6 = −2 ✓</p>', fig: rules(3) },
  ];

  G.start({ modes: { start, test: testMode, series: build, mystery, electrons, predict, states: Les.withHelp(states, workedO) } });
})();
