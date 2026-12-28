// Counting by Weighing: the page.
(function () {
  'use strict';
  const M = window.MoleModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', PINK = '#ff9ecb', BLUE = '#7cc4ff', WHITE = '#eef6fb';
  const head = t => text(t, 500, 30, 24, GOLD, 'center', 800);
  const pretty = f => f.replace(/\d+/g, (d, i) => (i ? [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('') : d));
  const g2 = v => v.toFixed(2);
  const sig = (v, n) => Number(v.toPrecision(n || 3)).toString();
  const e23 = n => `${(M.particles(n) / 1e23).toPrecision(3)} × 10²³`;
  const molText = n => (n >= 1 ? n.toFixed(2) : n.toFixed(3)) + ' mol';

  // ---- pictures ------------------------------------------------------------------------------------
  // a lab balance with its pan top at y
  function balance(x, y, reading, w) {
    const c = G.ctx; w = w || 280;
    c.fillStyle = '#c9d4de'; c.beginPath(); c.ellipse(x, y + 4, w * 0.4, 12, 0, 0, 7); c.fill();
    box(x - 14, y + 10, 28, 14, 3, '#7b8b9a');
    box(x - w / 2, y + 22, w, 70, 14, '#3a4d61');
    box(x - w * 0.28, y + 34, w * 0.56, 44, 8, '#0a1a14');
    text(reading, x, y + 57, 28, GOOD, 'center', 800);
  }
  // A sample standing on yb. Solids make a heap whose width and height grow with the cube root of the volume,
  // as a real heap would. Water fills a 25 mL measuring cylinder. k is the size in pixels of a 1 cm³ heap.
  function sample(x, yb, k, s, mass, seed) {
    const c = G.ctx;
    if (s.form === 'liquid') {
      const w = k * 2.2, h = k * 7.5, fh = Math.min(1, M.volume(mass, s) / 25) * h;
      if (fh > 0) { c.globalAlpha = 0.9; box(x - w / 2, yb - Math.max(3, fh), w, Math.max(3, fh), 3, s.colour); c.globalAlpha = 1; line([[x - w / 2 + 3, yb - fh + 1], [x + w / 2 - 3, yb - fh + 1]], '#d8f3ff', 2); }
      line([[x - w / 2 - 5, yb - h - 10], [x - w / 2, yb - h - 4], [x - w / 2, yb], [x + w / 2, yb], [x + w / 2, yb - h - 10]], '#bfe2f2', 2.5);
      for (let v = 5; v <= 25; v += 5) line([[x + w / 2 - w * 0.3, yb - v / 25 * h], [x + w / 2, yb - v / 25 * h]], '#8fb3c9', 1.5);
      return;
    }
    // the dish
    const dish = k * 4.2;
    line([[x - dish - 8, yb - 9], [x - dish + 6, yb], [x + dish - 6, yb], [x + dish + 8, yb - 9]], '#bfe2f2', 2.5);
    if (mass <= 0) return;
    const half = k * Math.cbrt(M.volume(mass, s)), high = half * 0.95;
    const shape = () => { c.beginPath(); c.moveTo(x - half, yb - 2); c.bezierCurveTo(x - half * 0.5, yb - high * 0.55, x - half * 0.38, yb - high, x, yb - high); c.bezierCurveTo(x + half * 0.38, yb - high, x + half * 0.5, yb - high * 0.55, x + half, yb - 2); c.closePath(); };
    c.save(); shape(); c.fillStyle = s.colour; c.fill(); c.clip();
    const lumps = s.form === 'lumps', count = Math.round(half * high / (lumps ? 55 : 28));
    for (let i = 0; i < count; i++) {
      const a = (i * 0.7548777 + (seed || 0) * 0.13) % 1, t = (i * 0.5698403 + 0.17) % 1;
      dot(x - half + a * half * 2, yb - 2 - t * high, lumps ? Math.max(2.5, k / 5) : Math.max(1.2, k / 14), i % 2 ? 'rgba(255,255,255,.32)' : 'rgba(0,0,0,.24)');
    }
    c.restore();
    shape(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.stroke();
  }
  // a glass jar for the everyday things
  function jar(x, yb, w, h) {
    line([[x - w / 2 - 6, yb - h - 14], [x - w / 2, yb - h - 6], [x - w / 2, yb], [x + w / 2, yb], [x + w / 2, yb - h - 6], [x + w / 2 + 6, yb - h - 14]], '#bfe2f2', 3);
  }
  const ball = (x, y, r, colour, label, ink) => { dot(x, y, r, colour); dot(x - r * 0.3, y - r * 0.32, r * 0.28, 'rgba(255,255,255,.4)'); if (label) text(label, x, y + 1, Math.max(12, r * 0.8), ink || '#10202c', 'center', 800); };
  const EL = { H: '#f4f7fb', C: '#8d98a6', N: '#6f9bff', O: '#ff7b6b', Na: '#c9a7ff', Mg: '#9be28f', Al: '#c4ccd6', S: '#f2d24b', Cl: '#7de0a0', Ca: '#ffd9a0' };
  function pile(x, yb, n, r, colour, label) {
    let k = 0;
    for (let rowN = 0; k < n; rowN++) {
      const across = 6 - rowN;
      for (let i = 0; i < across && k < n; i++, k++) ball(x + (i - (across - 1) / 2) * r * 2, yb - r - rowN * r * 1.7, r, colour, label);
    }
  }

  // ---- 0. walkthrough ------------------------------------------------------------------------------
  const intro = [
    { t: 'Counting without counting', p: '<p>A bank doesn’t count a bag of coins one by one. It <b>weighs</b> the bag.</p><p>Each Australian $1 coin has a mass of 9.0 g. If you know the mass of <b>one</b>, the mass of the pile tells you <b>how many</b>.</p>',
      fig: () => {
        head('how many coins are in the pile?');
        balance(270, 460, '9.0 g', 240); ball(270, 432, 26, '#d9b24a', '$1');
        balance(700, 460, '450.0 g', 280); pile(700, 460, 20, 20, '#d9b24a', '$1'); text('(a big pile)', 700, 590, 16, DIM);
      },
      ask: ['The pile has a mass of 450 g. How many $1 coins is that?', ['45', '50', '441'], 1, '450 g ÷ 9.0 g for each coin = 50 coins. You counted by weighing.'] },
    { t: 'Same number, different mass', p: '<p>A dozen golf balls and a dozen ping-pong balls are the <b>same number</b> of balls, but the golf balls are far heavier.</p><p>Atoms are like that: each element’s atoms have their own mass.</p>',
      fig: () => {
        head('a dozen of each');
        [['golf balls', 270, '#f4f7fb', '550 g'], ['ping-pong balls', 730, '#ffab4d', '32 g']].forEach(([name, x, colour, m]) => {
          for (let i = 0; i < 12; i++) ball(x - 90 + (i % 4) * 60, 300 + Math.floor(i / 4) * 56, 24, colour);
          balance(x, 460, m, 280); text(`12 ${name}`, x, 200, 22, WHITE, 'center', 800);
        });
      },
      ask: ['You have 550 g of golf balls and 550 g of ping-pong balls. Which pile has more balls?', ['The golf balls', 'The ping-pong balls', 'They are equal'], 1, 'Each ping-pong ball is light, so it takes many more of them to make up the same mass.'] },
    { t: 'Comparing atoms', p: '<p>One atom is far too light to weigh, so chemists <b>compare</b> them. An atom of <b>carbon-12</b> is given the value of exactly 12.</p><p>Every other <b>relative atomic mass</b> is measured against that. Hydrogen is about 1, magnesium about 24.</p>',
      fig: () => {
        head('relative atomic masses');
        [['H', '1.008', 26], ['C', '12.01', 58], ['Mg', '24.31', 74], ['Cu', '63.55', 104]].forEach(([el, m, r], i) => {
          const x = 150 + i * 230; ball(x, 320, r, el === 'Cu' ? '#d07f4e' : EL[el], el); text(m, x, 470, 30, GOLD, 'center', 800);
        });
        text('sizes show heavier and lighter, not the real size of each atom', 500, 560, 16, DIM);
      },
      ask: ['A magnesium atom (24.31) compared with a carbon atom (12.01) is about…', ['half as heavy', 'twice as heavy', '12 g heavier'], 1, '24.31 is about twice 12.01. These are comparisons, so they have no units.'] },
    { t: 'The chemist’s dozen: the mole', p: '<p>Eggs come in <b>dozens</b> (12) and paper in <b>reams</b> (500). Atoms come in <b>moles</b> (mol).</p><p>1 mol = <b>6.022 × 10²³</b> particles. This number is the <b>Avogadro constant</b>.</p><p>The particles can be atoms, molecules or formula units.</p>',
      fig: () => {
        head('bundles for counting');
        [['1 dozen', '12', 180], ['1 ream', '500', 300], ['1 mole', '602 200 000 000 000 000 000 000', 440]].forEach(([n, v, y], i) => { box(70, y - 45, 860, 90, 14, i === 2 ? '#2f6f8f' : '#24384c'); text(n, 110, y, 30, GOLD, 'left', 800); text(v, 900, y, i === 2 ? 27 : 30, WHITE, 'right', 800); });
        text('A mole of marbles would cover Australia about 78 km deep.', 500, 560, 19, DIM);
      },
      ask: ['How many atoms are in 2 mol of iron?', ['2 atoms', 'about 6.0 × 10²³', 'about 1.2 × 10²⁴'], 2, '2 × 6.022 × 10²³ = 1.204 × 10²⁴, just as 2 dozen eggs is 24.'] },
    { t: 'Molar mass: the handy shortcut', p: '<p>The mole was chosen so that <b>one mole has a mass in grams equal to the relative atomic mass</b>.</p><p>Carbon 12.01 → 1 mol of carbon is <b>12.01 g</b>. This is its <b>molar mass</b> (<i>MM</i>), in g mol⁻¹.</p>',
      fig: () => {
        head('one mole of each');
        [['C', 'carbon'], ['Al', 'aluminium'], ['Cu', 'copper']].forEach(([id, name], i) => {
          const x = 190 + i * 310, s = M.byId(id); sample(x, 446, 30, s, s.mm, i);
          balance(x, 448, `${g2(s.mm)} g`, 280); text(`1 mol of ${name}`, x, 290, 22, WHITE, 'center', 800); text('6.022 × 10²³ atoms', x, 320, 16, GOLD, 'center', 700);
        });
      },
      ask: ['What is the mass of 1 mol of sulfur (relative atomic mass 32.07)?', ['16 g', '32.07 g', '6.022 × 10²³ g'], 1, 'The number on the periodic table, in grams.'] },
    { t: 'Moles are the middle of everything', p: '<p>To go from <b>mass</b> to <b>moles</b>, divide by the molar mass:</p><p style="font-size:1.15rem"><b><i>n</i> = <i>m</i> ÷ <i>MM</i></b></p><p>To go back, multiply: <i>m</i> = <i>n</i> × <i>MM</i>. To count particles, multiply moles by 6.022 × 10²³.</p>',
      fig: () => { head('change at Central Station'); mapDraw({ m: 'mass (g)', n: 'moles (mol)', N: 'particles' }); },
      ask: ['54 g of aluminium (MM = 26.98) is about how many moles?', ['0.5 mol', '2 mol', '1457 mol'], 1, '54 ÷ 26.98 = 2.0 mol.'] },
    { t: 'Compounds: add up the atoms', p: '<p>For a compound, add the atomic masses of <b>every atom in the formula</b>.</p><p>Water, H₂O: 2 × 1.008 + 16.00 = <b>18.02 g mol⁻¹</b>.</p>',
      fig: () => {
        head('one water molecule');
        ball(300, 300, 62, EL.H, 'H'); ball(470, 300, 62, EL.H, 'H'); ball(690, 300, 90, EL.O, 'O');
        text('+', 385, 300, 40, DIM); text('+', 562, 300, 40, DIM);
        text('1.008', 300, 440, 28, GOLD, 'center', 800); text('1.008', 470, 440, 28, GOLD, 'center', 800); text('16.00', 690, 440, 28, GOLD, 'center', 800);
        text('= 18.02 g in every mole of water', 500, 530, 30, WHITE, 'center', 800);
      },
      ask: ['What is the molar mass of carbon dioxide, CO₂? (C 12.01, O 16.00)', ['28.01 g mol⁻¹', '44.01 g mol⁻¹', '56.02 g mol⁻¹'], 1, '12.01 + 2 × 16.00 = 44.01 g mol⁻¹. The 2 counts oxygen only.'] },
  ];
  const start = Les.tab(intro, ['Count some things by weighing', 'data-mode="count"']);

  // the mole map: mass, moles and particles, with optional values
  function mapDraw(v, lit) {
    const nodes = [['m', 170, 'MASS'], ['n', 500, 'MOLES'], ['N', 830, 'PARTICLES']];
    const arrow = (x1, x2, y, t) => { line([[x1, y], [x2, y]], DIM, 3); const d = x2 > x1 ? -12 : 12; line([[x2 + d, y - 8], [x2, y], [x2 + d, y + 8]], DIM, 3); text(t, (x1 + x2) / 2, y - 18, 18, WHITE, 'center', 700); };
    arrow(278, 392, 290, '÷ MM'); arrow(392, 278, 370, '× MM'); arrow(608, 722, 290, '× Nᴀ'); arrow(722, 608, 370, '÷ Nᴀ');
    nodes.forEach(([k, x, name]) => {
      box(x - 105, 245, 210, 170, 18, lit === k ? '#2f6f8f' : '#24384c');
      text(name, x, 278, 17, DIM, 'center', 800); text(v[k] || '', x, 345, String(v[k]).length > 12 ? 21 : 27, v[k] === '?' ? GOLD : WHITE, 'center', 800);
    });
  }

  // ---- 1. count everyday things by weighing --------------------------------------------------------
  const pick = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  function jarScene(reading, note, colour, r, n) {
    return (g, st) => {
      balance(500, 500, reading);
      for (let i = 0; i < n; i++) {
        const a = (i * 0.6180339) % 1, rowN = Math.floor(i / 9);
        ball(500 - 112 + (i % 9) * 28 + a * 6, 486 - rowN * 24, r, colour);
      }
      jar(500, 500, 280, 250);
      text(note, 500, 130, 21, WHITE, 'center', 700);
      if (st.solved) text('counted without counting', 500, 172, 18, GOOD, 'center', 700);
    };
  }
  const countQs = [
    rnd => { const k = pick(rnd, 30, 90); return { title: 'Coin bag', story: `A $1 coin has a mass of <b>9.00 g</b>. The balance was zeroed (tared) with the empty container, and now reads <b>${g2(9 * k)} g</b>.`, ask: 'How many coins are there?', answer: k, unit: 'coins', tol: 0.1, tip: 'Total mass ÷ mass of one coin.', work: `${g2(9 * k)} ÷ 9.00 = <b>${k}</b> coins.`, draw: jarScene(`${g2(9 * k)} g`, 'each coin: 9.00 g', '#d9b24a', 13, 36) }; },
    rnd => { const k = pick(rnd, 40, 160), total = 180 + 2.5 * k; return { title: 'Washers in a jar', story: `Each washer has a mass of <b>2.50 g</b>. The empty jar is <b>180.0 g</b>. The jar full of washers is <b>${total.toFixed(1)} g</b>. This time the balance was not zeroed.`, ask: 'How many washers are in the jar?', answer: k, unit: 'washers', tol: 0.1, tip: 'First take away the mass of the empty jar, then divide by the mass of one washer.', work: `(${total.toFixed(1)} − 180.0) ÷ 2.50 = <b>${k}</b> washers.`, draw: jarScene(`${total.toFixed(1)} g`, 'empty jar: 180.0 g · each washer: 2.50 g', '#aab4bf', 12, 45) }; },
    rnd => { const k = pick(rnd, 8, 30), mass = 21 * k; return { title: 'Grains of rice', story: `One grain is too light for this balance, so you weigh <b>100 grains</b>: <b>2.10 g</b>. A bag of the same rice has <b>${mass} g</b> of grains.`, ask: 'About how many grains are in the bag?', answer: 1000 * k, unit: 'grains', tol: 1, tip: 'How many lots of 2.10 g are there? Each lot is 100 grains.', work: `${mass} ÷ 2.10 = ${10 * k} lots of 100 grains, so <b>${(1000 * k).toLocaleString('en-AU')}</b> grains. Counting in bundles is exactly what the mole does.`, draw: jarScene(`${mass}.00 g`, '100 grains: 2.10 g', '#f3ead0', 8, 90) }; },
    rnd => { const k = pick(rnd, 1, 4), mass = 12.01 * k, ans = +(6.022 * k).toFixed(2); return { title: 'Now atoms', story: `One carbon atom has a mass of about <b>1.994 × 10⁻²³ g</b>. You have <b>${g2(mass)} g</b> of carbon.`, ask: 'How many atoms is that? Give your answer as a number of × 10²³ atoms.', answer: ans, unit: '× 10²³ atoms', tol: 0.05, tip: `Total mass ÷ mass of one atom. ${g2(mass)} ÷ 1.994 gives the number in front of × 10²³.`, work: `${g2(mass)} ÷ (1.994 × 10⁻²³) = <b>${ans.toFixed(2)} × 10²³</b> atoms. ${k === 1 ? 'That is one mole.' : `That is ${k} moles.`}`, draw: (g, st) => { balance(500, 500, `${g2(mass)} g`); sample(500, 500, 40, M.byId('C'), mass, 1); text('one atom: 0.000 000 000 000 000 000 000 019 94 g', 500, 130, 20, WHITE, 'center', 700); if (st.solved) text(`${ans.toFixed(2)} × 10²³ atoms`, 500, 180, 26, GOOD, 'center', 800); } }; },
  ];
  const count = P.numbers({ title: 'Counting by weighing', done: ['you can count by weighing', 'The number of things = total mass ÷ mass of one. For atoms, chemists do this with moles.'], next: ['Weigh out a mole', 'scoop'], make: countQs });

  // ---- 2. weigh out a mole -------------------------------------------------------------------------
  const TARGETS = [1, 0.5, 0.25, 0.1], SPOONS = [100, 10, 1, 0.1, 0.01];
  const S = {};
  const freshScoop = () => Object.assign(S, { id: 'C', n: 1, spoon: 10, mass: 0, shelf: [], msg: '', kind: '', ok: false, pour: 0, made: {} });
  freshScoop();
  const sub = () => M.byId(S.id), target = () => M.massOf(S.n, sub().mm);
  const sameMoles = () => TARGETS.some(n => S.shelf.filter(j => j.n === n).length >= 3);
  const sGoals = B.goals([
    ['C', 'Weigh out <b>1.00 mol of carbon</b>.', () => S.made['C:1'], '12.01 g of carbon.'],
    ['Cu', 'Weigh out <b>1.00 mol of copper</b>.', () => S.made['Cu:1'], '63.55 g: the same number of atoms as the carbon, over five times the mass.'],
    ['water', 'Weigh out <b>1.00 mol of water</b>.', () => S.made['H2O:1'], '18.02 g is only about 18 mL: less than a mouthful.'],
    ['line', 'Line up <b>three different substances</b> with the same number of moles.', () => sameMoles(), 'Equal numbers of particles, different masses and different volumes.'],
    ['small', 'Weigh out <b>0.100 mol</b> of anything.', () => Object.keys(S.made).some(k => k.endsWith(':0.1')), 'This is the amount used in the school lab version of the practical.'],
  ], {});
  function addToShelf() {
    const key = S.id + ':' + S.n; S.made[key] = true;
    S.shelf = S.shelf.filter(j => j.key !== key).concat({ key, id: S.id, n: S.n, mass: S.mass }).slice(-5);
  }
  function shelfDraw() {
    box(20, 252, 960, 8, 3, '#8a6a44');
    text(S.shelf.length ? 'your shelf' : 'your shelf: correct samples are kept here to compare', S.shelf.length ? 40 : 500, 66, 15, DIM, S.shelf.length ? 'left' : 'center', 700);
    S.shelf.forEach((j, i) => {
      const s = M.byId(j.id), x = 120 + i * 190;
      sample(x, 250, 13, s, j.mass, i);
      text(s.name, x, 92, s.name.length > 14 ? 14 : 17, WHITE, 'center', 800);
      text(`${molText(j.n)} · ${g2(j.mass)} g`, x, 113, 14, GOLD, 'center', 700);
      text(G.on('counter') ? `${e23(j.n)}` : `${sig(M.volume(j.mass, s), 3)} cm³`, x, 133, 13, DIM, 'center', 700);
    });
  }
  const scoop = {
    draw(dt) {
      const s = sub();
      head(`weigh out ${molText(S.n)} of ${s.name}`);
      shelfDraw();
      balance(500, 538, `${g2(S.mass)} g`, 320); sample(500, 538, 22, s, S.mass, 0);
      if (S.pour > 0) {
        S.pour = Math.max(0, S.pour - dt);
        const c = G.ctx; c.globalAlpha = Math.min(1, S.pour * 3);
        for (let i = 0; i < 9; i++) { const f = (G.clock * 1.6 + i / 9) % 1; dot(494 + (i % 3) * 7, 280 + f * (s.form === 'liquid' ? 90 : 200), s.form === 'lumps' ? 6 : 4, s.colour); }
        c.globalAlpha = 1;
      }
      if (G.on('volume')) text(`takes up ${S.mass ? sig(M.volume(S.mass, s), 3) : 0} cm³${s.form === 'liquid' ? ' (mL)' : ''}`, 500, 610 + 16, 16, DIM, 'center', 700);
      box(40, 330, 250, 130, 14, '#16283a');
      text(s.name, 165, 360, s.name.length > 16 ? 18 : 22, WHITE, 'center', 800);
      text(pretty(s.f), 165, 392, 22, BLUE, 'center', 800);
      text(G.on('molar') ? `MM = ${g2(s.mm)} g mol⁻¹` : 'MM = ?', 165, 430, 19, GOLD, 'center', 800);
      if (G.on('counter') || S.ok) {
        const n = M.moles(S.mass, s.mm);
        box(710, 330, 250, 130, 14, '#16283a');
        text(`${s.particle} on the balance`, 835, 360, 15, DIM, 'center', 700);
        text(S.mass ? e23(n) : '0', 835, 398, 28, GOOD, 'center', 800);
        if (S.ok) text(`= ${molText(S.n)}`, 835, 434, 19, WHITE, 'center', 800);
      }
    },
    side() {
      const s = sub(), liquid = s.form === 'liquid';
      return `<h2>Weigh out a mole</h2><p>Work out the mass you need, then ${liquid ? 'pour' : 'scoop'} until the balance shows it. The balance has been zeroed with the empty ${liquid ? 'measuring cylinder' : 'dish'}.</p>
        <h3>1. Substance</h3><div class="chips">${M.SUBSTANCES.map(x => `<button type="button" class="chip" data-sub="${x.id}" aria-pressed="${S.id === x.id}"><span class="dot" style="background:${x.colour}"></span>${x.name}</button>`).join('')}</div>
        <h3>2. Amount you want</h3>${chips('amount', S.n, TARGETS.map(n => [n, molText(n)]))}
        <p class="small"><b>Think:</b> <i>m</i> = <i>n</i> × <i>MM</i>. ${G.on('molar') ? `For ${pretty(s.f)}, <i>MM</i> = ${g2(s.mm)} g mol⁻¹.` : `Work out <i>MM</i> for ${pretty(s.f)} from the periodic table.`}</p>
        <h3>3. ${liquid ? 'Pour' : 'Scoop'}</h3>${chips('spoon', S.spoon, SPOONS.map(v => [v, `${v} g`]))}
        ${row(btn('data-add="1"', liquid ? 'Pour in' : 'Add a scoop'), btn('data-take="1"', 'Take some back', true, S.mass <= 0), btn('data-empty="1"', 'Empty', true, S.mass <= 0))}
        ${row(btn('data-check="1"', 'Check my sample', false, S.mass <= 0))}
        ${S.msg ? fb(S.kind, S.msg) : ''}
        ${sGoals.html('you can weigh out moles', 'A mole is a number of particles. The mass of that number depends on what the particles are.')}`;
    },
    click(d) {
      const fresh = () => { S.msg = ''; S.ok = false; };
      if (d.sub) { S.id = d.sub; S.mass = 0; fresh(); }
      if (d.amount) { S.n = +d.amount; S.mass = 0; fresh(); }
      if (d.spoon) S.spoon = +d.spoon;
      if (d.add) {
        if (M.volume(S.mass + S.spoon, sub()) > M.capacity(sub())) { S.kind = 'bad'; S.msg = `That would overflow the ${sub().form === 'liquid' ? 'measuring cylinder' : 'dish'}. Use a smaller amount.`; return; }
        S.mass = +(S.mass + S.spoon).toFixed(2); S.pour = 0.7; fresh();
      }
      if (d.take) { S.mass = Math.max(0, +(S.mass - S.spoon).toFixed(2)); fresh(); }
      if (d.empty) { S.mass = 0; fresh(); }
      if (d.check && S.mass > 0) {
        const s = sub(), t = target();
        if (M.closeEnough(S.mass, t)) {
          S.ok = true; S.kind = 'good'; addToShelf();
          S.msg = `Yes. <i>m</i> = <i>n</i> × <i>MM</i> = ${sig(S.n)} × ${g2(s.mm)} = <b>${g2(t)} g</b>. That is ${e23(S.n)} ${s.particle}.`;
        } else {
          S.ok = false; S.kind = 'bad';
          S.msg = `You have ${g2(S.mass)} g, which is ${S.mass > t ? '<b>too much</b>' : '<b>not enough</b>'}. Multiply the moles you want by the molar mass, then aim for that on the balance.`;
        }
      }
      if (d.again) { freshScoop(); sGoals.reset(); }
      sGoals.check();
    },
  };

  // ---- 3. predict on a beam balance ----------------------------------------------------------------
  const ease = t => t * t * (3 - 2 * t);
  function beam(left, right, tilt) {
    const px = 500, py = 190, L = 250, c = G.ctx;
    box(px - 8, py, 16, 390, 4, '#4b6074'); box(px - 110, 570, 220, 20, 8, '#3a4d61');
    const ends = [[px - L * Math.cos(tilt), py - L * Math.sin(tilt)], [px + L * Math.cos(tilt), py + L * Math.sin(tilt)]];
    line(ends, '#c9d4de', 10); dot(px, py, 14, GOLD);
    [left, right].forEach((o, i) => {
      const [x, y] = ends[i], pan = y + 250;
      line([[x, y], [x - 90, pan]], '#8ea2b5', 2); line([[x, y], [x + 90, pan]], '#8ea2b5', 2);
      sample(x, pan, 17, M.byId(o.id), o.mass, i);
      c.fillStyle = '#c9d4de'; c.fillRect(x - 95, pan + 2, 190, 8);
      text(o.label, x, pan + 36, 19, WHITE, 'center', 800);
      if (o.note) text(o.note, x, pan + 62, 18, GOLD, 'center', 800);
    });
  }
  const DOWN = 0.2;
  function round(o) {
    return Object.assign(o, {
      secs: 4,
      draw(g, st) {
        const t = ease(Math.min(1, st.p * 1.4));
        const [a, b] = o.pans(t, st);
        beam(a, b, o.tilt(t));
        if (st.over) text(o.end, 500, 90, 21, GOOD, 'center', 800); else text(o.begin, 500, 90, 18, DIM);
      },
    });
  }
  // a held beam until the test runs, then it swings to where the masses put it
  const pan = (id, mass, label, note) => ({ id, mass, label, note });
  const predict = P.predict({
    title: 'Moles, mass and particles', done: ['you can tell mass and number apart', 'Equal moles means equal numbers of particles. Equal mass does not.'], next: ['Build a molar mass', 'molar'],
    rounds: [
      round({ title: 'One mole each', begin: 'the beam is held level', end: 'copper side down: 63.55 g against 12.01 g', intro: 'One pan has <b>1 mol of carbon</b>, the other <b>1 mol of copper</b>.',
        pans: (t, st) => [pan('C', 12.01, '1 mol carbon', st.over ? '12.01 g' : ''), pan('Cu', 63.55, '1 mol copper', st.over ? '63.55 g' : '')], tilt: t => DOWN * t,
        ask: 'when the beam is released…', options: [['l', 'the carbon side goes down'], ['r', 'the copper side goes down'], ['level', 'it stays level']], right: 'r', saw: 'The copper side dropped. Same number of atoms, very different mass.',
        why: [['heavy', 'Each copper atom has more mass than each carbon atom'], ['many', 'A mole of copper has more atoms', 'A mole is always the same number: 6.022 × 10²³.'], ['space', 'Copper takes up more space', 'Space is not mass. A bag of feathers takes up more room than a brick.']], whyRight: 'heavy', because: 'Same count, heavier items, more mass.' }),
      round({ title: 'Ten grams each', begin: '10 g of aluminium and 10 g of copper', end: 'level, but aluminium 2.23 × 10²³ atoms, copper 0.95 × 10²³', intro: 'Now the <b>masses</b> are equal: <b>10 g</b> of aluminium and <b>10 g</b> of copper.',
        pans: (t, st) => [pan('Al', 10, '10 g aluminium', st.over ? '0.371 mol' : ''), pan('Cu', 10, '10 g copper', st.over ? '0.157 mol' : '')], tilt: () => 0,
        ask: 'which pan holds more atoms?', options: [['l', 'the aluminium'], ['r', 'the copper'], ['same', 'both the same']], right: 'l', saw: 'The beam stayed level, but the aluminium has more than twice as many atoms.',
        why: [['light', 'Aluminium atoms are lighter, so it takes more of them to make 10 g'], ['mass', 'Equal mass means equal atoms', 'Think of the golf balls and ping-pong balls.'], ['big', 'Aluminium takes up more room, so it has more atoms', 'Volume is not a count of atoms. Compare the mass of one atom of each.']], whyRight: 'light', because: 'n = m ÷ MM. A smaller molar mass gives more moles from the same mass.' }),
      round({ title: 'Water and sugar', begin: '1 mol of water and 1 mol of sugar', end: 'both 6.02 × 10²³ molecules, 18 g against 342 g', intro: 'Compare <b>1 mol of water</b> with <b>1 mol of sugar</b> (C₁₂H₂₂O₁₁).',
        pans: (t, st) => [pan('H2O', 18.02, '1 mol water', st.over ? '18.02 g' : ''), pan('sugar', 342.3, '1 mol sugar', st.over ? '342.30 g' : '')], tilt: t => DOWN * 1.2 * t,
        ask: 'which has more molecules?', options: [['l', 'the water'], ['r', 'the sugar'], ['same', 'both the same']], right: 'same', saw: 'The sugar side is far heavier, yet each pan holds the same number of molecules.',
        why: [['mole', 'One mole is the same number of molecules, whatever the substance'], ['big', 'Sugar is heavier, so there is more of it', 'More mass, yes. But what was counted out here?'], ['small', 'Water molecules are smaller, so more fit in a mole', 'A mole is a number, not a space to fill.']], whyRight: 'mole', because: 'Like a dozen: 12 cars and 12 marbles are both 12.' }),
      round({ title: 'Atoms inside', begin: '1 mol of water and 1 mol of aluminium', end: 'water: 3 mol of atoms. Aluminium: 1 mol of atoms', intro: 'This time count <b>atoms</b>: <b>1 mol of water</b> and <b>1 mol of aluminium</b>.',
        pans: (t, st) => [pan('H2O', 18.02, '1 mol water', st.over ? '1.81 × 10²⁴ atoms' : ''), pan('Al', 26.98, '1 mol aluminium', st.over ? '6.02 × 10²³ atoms' : '')], tilt: t => 0.08 * t,
        ask: 'which has more atoms?', options: [['l', 'the water'], ['r', 'the aluminium'], ['same', 'both the same']], right: 'l', saw: 'The aluminium side is heavier, but the water has three times as many atoms.',
        why: [['three', 'Every water molecule is made of three atoms'], ['heavy', 'The heavier side must have more atoms', 'The aluminium side was heavier. Which side had more atoms?'], ['liquid', 'Liquids have more atoms than solids', 'State does not set the count. Look at the formulas.']], whyRight: 'three', because: '1 mol of H₂O molecules contains 2 mol of H atoms and 1 mol of O atoms.' }),
      round({ title: 'Make it level', begin: '1 mol of magnesium against a little carbon', end: 'level at 24.31 g of carbon: that is 2.02 mol', intro: 'The left pan holds <b>24.31 g</b>: 1 mol of magnesium. Carbon (12.01 g mol⁻¹) is poured into the right pan until the beam is level.',
        pans: (t, st) => [pan('Mg', 24.31, '1 mol magnesium', '24.31 g'), pan('C', 24.31 * t, 'carbon', st.p ? `${(24.31 * t).toFixed(2)} g` : '')], tilt: t => -DOWN * (1 - t),
        ask: 'to balance it you need about…', options: [['half', '0.5 mol of carbon'], ['one', '1 mol of carbon'], ['two', '2 mol of carbon']], right: 'two', saw: 'It levelled at 24.31 g of carbon, which is about 2 mol.',
        why: [['ratio', 'A carbon atom has about half the mass of a magnesium atom, so you need twice as many'], ['same', 'One mole always balances one mole', 'Only if the two substances have the same molar mass.'], ['vol', 'Carbon is fluffy, so you need more', 'A balance measures mass, not how fluffy something is.']], whyRight: 'ratio', because: 'n = 24.31 ÷ 12.01 = 2.02 mol.' }),
    ],
  });

  // ---- 4. build a molar mass -----------------------------------------------------------------------
  const MB = {};
  const loadF = i => Object.assign(MB, { i, counts: {}, step: 0, total: '', msg: '' });
  loadF(0); MB.done = {};
  const fm = () => M.BUILD[MB.i];
  const digits = v => String(v || '').replace(/[^0-9.]/g, '');
  const molarMode = {
    draw() {
      const f = fm(), els = Object.entries(f.parts);
      head(`${f.name}, ${pretty(f.f)}`);
      text(pretty(f.f), 500, 130, 66, WHITE, 'center', 800);
      if (MB.step === 0) { text('how many of each atom are in this formula?', 500, 320, 22, DIM); return; }
      // one ball for each atom, grouped by element
      let y = 210;
      els.forEach(([el, n]) => {
        text(`${el} × ${n}`, 110, y + 18, 22, WHITE, 'center', 800);
        for (let k = 0; k < n; k++) ball(190 + k * 46, y + 18, 20, EL[el], el);
        text(MB.step > 1 ? `${n} × ${M.AW[el].toFixed(el === 'H' ? 3 : 2)} = ${g2(n * M.AW[el])}` : `${n} × ${M.AW[el].toFixed(el === 'H' ? 3 : 2)}`, 960, y + 18, 20, GOLD, 'right', 800);
        y += 56;
      });
      // how much each element adds to the total
      const total = M.molarMass(f.parts); let x = 80;
      text(MB.step > 1 ? `molar mass ${g2(total)} g mol⁻¹: each element’s share` : 'share of the mass from each element', 500, 500, 18, DIM, 'center', 700);
      els.forEach(([el, n]) => {
        const w = 840 * n * M.AW[el] / total; box(x, 525, Math.max(3, w - 2), 54, 6, EL[el]);
        if (w > 34) text(el, x + w / 2, 552, 18, '#10202c', 'center', 800);
        x += w;
      });
    },
    side() {
      const f = fm(), els = Object.keys(f.parts), all = M.BUILD.every(b => MB.done[b.id]);
      let h = `<h2>Build a molar mass</h2><div class="chips">${M.BUILD.map((b, i) => `<button type="button" class="chip" data-formula="${i}" aria-pressed="${MB.i === i}">${MB.done[b.id] ? '✓ ' : ''}${pretty(b.f)}</button>`).join('')}</div>
        <h3>1. Count the atoms in ${pretty(f.f)}</h3>${els.map(el => `<div class="field"><label for="n${el}"><b>${el}</b> atoms</label><input id="n${el}" data-el="${el}" inputmode="numeric" value="${digits(MB.counts[el])}" ${MB.step ? 'disabled' : ''}></div>`).join('')}`;
      if (MB.step === 0) h += row(btn('data-atoms="1"', 'Check the atoms'));
      else h += `<h3>2. Multiply and add</h3><p class="small">${Object.entries(f.parts).map(([el, n]) => `${n} × ${M.AW[el]}`).join(' + ')}</p><div class="field"><label for="mmIn"><i>MM</i> =</label><input id="mmIn" inputmode="decimal" value="${digits(MB.total)}" ${MB.step > 1 ? 'disabled' : ''}> g mol⁻¹</div>${MB.step === 1 ? row(btn('data-total="1"', 'Check the total')) : ''}`;
      if (MB.msg) h += fb(MB.step > 1 ? 'good' : 'bad', MB.msg);
      if (MB.step > 1 && !all) h += row(btn('data-nextf="1"', 'Next formula'));
      if (all) h += G.finished('you can build molar masses', 'Count every atom, multiply by its atomic mass, then add.') + row(btn('data-mode="solve"', 'Try the mole problems'));
      return h;
    },
    input(el) { if (el.dataset.el) MB.counts[el.dataset.el] = el.value; if (el.id === 'mmIn') MB.total = el.value; },
    click(d) {
      const f = fm();
      if (d.formula !== undefined) loadF(+d.formula);
      if (d.atoms) {
        const wrong = Object.entries(f.parts).filter(([el, n]) => +MB.counts[el] !== n).map(([el]) => el);
        if (!wrong.length) { MB.step = 1; MB.msg = ''; } else MB.msg = `Check the number of ${wrong.join(' and ')}. ${f.hint}`;
      }
      if (d.total) {
        const v = parseFloat(MB.total), want = M.molarMass(f.parts);
        if (Math.abs(v - want) <= 0.15) { MB.step = 2; MB.done[f.id] = true; MB.msg = `Yes: ${pretty(f.f)} has a molar mass of <b>${g2(want)} g mol⁻¹</b>. One mole of it has a mass of ${g2(want)} g.`; }
        else MB.msg = 'Not yet. Multiply each atomic mass by the number of that atom first, then add them all.';
      }
      if (d.nextf) { const next = M.BUILD.findIndex(b => !MB.done[b.id]); loadF(next < 0 ? 0 : next); }
      if (d.again) { MB.done = {}; loadF(0); }
    },
  };
  const exF = lit => () => {
    head('worked example: calcium hydroxide'); text('Ca(OH)₂', 500, 130, 66, WHITE, 'center', 800);
    [['Ca', 1], ['O', 2], ['H', 2]].forEach(([el, n], i) => {
      const y = 250 + i * 80; for (let k = 0; k < n; k++) ball(300 + k * 66, y, 30, EL[el], el);
      if (lit > 1) text(`${n} × ${M.AW[el]} = ${g2(n * M.AW[el])}`, 700, y, 26, GOLD, 'center', 800);
    });
    if (lit > 2) text('total: 74.10 g mol⁻¹', 500, 540, 32, GOOD, 'center', 800);
  };
  const workedF = [
    { t: 'Count every atom', p: '<p>Ca(OH)₂: the 2 outside the brackets doubles <b>everything inside</b>. So 1 Ca, <b>2</b> O and <b>2</b> H.</p>', fig: exF(1) },
    { t: 'Multiply', p: '<p>Each count × its relative atomic mass:</p><p>1 × 40.08 = 40.08<br>2 × 16.00 = 32.00<br>2 × 1.008 = 2.02</p>', fig: exF(2) },
    { t: 'Add, with units', p: '<p>40.08 + 32.00 + 2.02 = <b>74.10 g mol⁻¹</b>.</p>', fig: exF(3) },
  ];

  // ---- 5. mole problems ----------------------------------------------------------------------------
  const oneOf = (r, list) => list[Math.floor(r() * list.length)];
  const mapScene = (known, unknown) => (g, st) => mapDraw(st.solved ? Object.assign({}, known, unknown) : Object.assign({}, known, Object.fromEntries(Object.keys(unknown).map(k => [k, '?']))), st.solved ? '' : Object.keys(unknown).pop());
  const NS = [0.25, 0.5, 1.5, 2, 2.5, 3];
  const solveQs = [
    r => { const s = M.byId(oneOf(r, ['Al', 'S', 'Fe', 'Cu'])), n = oneOf(r, NS), m = +g2(n * s.mm); return { title: 'Mass to moles', story: `A sample of <b>${s.name}</b> has a mass of <b>${g2(m)} g</b>. Its molar mass is ${g2(s.mm)} g mol⁻¹.`, ask: 'How many moles is that?', answer: n, unit: 'mol', tol: 0.011, tip: 'n = m ÷ MM.', work: `n = m ÷ MM = ${g2(m)} ÷ ${g2(s.mm)} = <b>${sig(n)} mol</b>.`, draw: mapScene({ m: `${g2(m)} g` }, { n: `${sig(n)} mol` }) }; },
    r => { const s = M.byId(oneOf(r, ['NaCl', 'chalk', 'C', 'Pb'])), n = oneOf(r, NS), m = n * s.mm; return { title: 'Moles to mass', story: `A method needs <b>${sig(n)} mol</b> of <b>${s.name}</b> (${pretty(s.f)}, ${g2(s.mm)} g mol⁻¹).`, ask: 'What mass should you weigh out?', answer: m, unit: 'g', tol: Math.max(0.1, m * 0.004), tip: 'm = n × MM.', work: `m = n × MM = ${sig(n)} × ${g2(s.mm)} = <b>${g2(m)} g</b>.`, draw: mapScene({ n: `${sig(n)} mol` }, { m: `${g2(m)} g` }) }; },
    r => { const s = M.byId(oneOf(r, ['H2O', 'sugar'])), m = oneOf(r, [50, 100, 250, 500]), n = m / s.mm; return { title: 'Add up the formula first', story: `You have <b>${m} g</b> of <b>${s.name}</b>, ${pretty(s.f)}. (C 12.01, H 1.008, O 16.00)`, ask: 'How many moles of molecules is that?', answer: n, unit: 'mol', tol: Math.max(0.006, n * 0.006), tip: 'First find MM by adding up every atom in the formula. Then n = m ÷ MM.', work: `MM = ${g2(s.mm)} g mol⁻¹, so n = ${m} ÷ ${g2(s.mm)} = <b>${sig(n)} mol</b>.`, draw: mapScene({ m: `${m} g` }, { n: `${sig(n)} mol` }) }; },
    r => { const s = M.byId(oneOf(r, ['H2O', 'Fe', 'NaCl', 'Cu'])), n = oneOf(r, NS), ans = M.particles(n) / 1e23; return { title: 'Moles to particles', story: `You have <b>${sig(n)} mol</b> of <b>${s.name}</b>. N<sub>A</sub> = 6.022 × 10²³ mol⁻¹.`, ask: `How many ${s.particle} is that? Give the number of × 10²³.`, answer: ans, unit: `× 10²³ ${s.particle}`, tol: Math.max(0.02, ans * 0.005), tip: 'N = n × 6.022 × 10²³. Just type the number that goes in front of × 10²³.', work: `N = n × Nᴀ = ${sig(n)} × 6.022 × 10²³ = <b>${ans.toPrecision(3)} × 10²³</b>.`, draw: mapScene({ n: `${sig(n)} mol` }, { N: `${ans.toPrecision(3)} × 10²³` }) }; },
    r => { const s = M.byId(oneOf(r, ['Al', 'S', 'chalk', 'H2O'])), m = oneOf(r, [5, 10, 20, 50]), n = m / s.mm, ans = M.particles(n) / 1e23; return { title: 'Two steps: mass to particles', story: `You have <b>${m} g</b> of <b>${s.name}</b> (${pretty(s.f)}, ${g2(s.mm)} g mol⁻¹).`, ask: `How many ${s.particle} is that? Give the number of × 10²³.`, answer: ans, unit: `× 10²³ ${s.particle}`, tol: Math.max(0.01, ans * 0.008), tip: 'Change at moles. First n = m ÷ MM, then multiply by 6.022 × 10²³.', work: `n = ${m} ÷ ${g2(s.mm)} = ${sig(n, 4)} mol. N = ${sig(n, 4)} × 6.022 × 10²³ = <b>${ans.toPrecision(3)} × 10²³</b>.`, draw: mapScene({ m: `${m} g` }, { n: `${sig(n)} mol`, N: `${ans.toPrecision(3)} × 10²³` }) }; },
    r => { const s = M.byId(oneOf(r, ['Al', 'Fe', 'Cu', 'Pb'])), n = oneOf(r, [0.25, 0.5, 2]), m = +g2(n * s.mm); return { title: 'Mystery metal', story: `<b>${sig(n)} mol</b> of an unlabelled metal has a mass of <b>${g2(m)} g</b>.`, ask: 'What is its molar mass? (It will tell you which metal it is.)', answer: s.mm, unit: 'g mol⁻¹', tol: 0.3, tip: 'Molar mass is grams for each mole: MM = m ÷ n.', work: `MM = m ÷ n = ${g2(m)} ÷ ${sig(n)} = <b>${g2(s.mm)} g mol⁻¹</b>. On the periodic table that is <b>${s.name}</b>.`, draw: (g, st) => { mapDraw({ m: `${g2(m)} g`, n: `${sig(n)} mol` }, ''); text(st.solved ? `MM = ${g2(s.mm)} g mol⁻¹` : 'MM = ?  (grams for each mole)', 500, 500, 28, GOLD, 'center', 800); } }; },
  ];
  const solve = P.numbers({ title: 'Mole problems', done: ['you can solve mole problems', 'Find what you have, find what you want, and change at moles.'], next: ['Back to weighing moles', 'scoop'], make: solveQs });
  const workedS = [
    { t: 'What do you have, what do you want?', p: '<p>How many molecules are in <b>36.04 g</b> of water?</p><p>Have: <i>m</i> = 36.04 g. Want: number of molecules. There is no direct road, so change at <b>moles</b>.</p>', fig: () => { head('worked example'); mapDraw({ m: '36.04 g', N: '?' }, 'm'); } },
    { t: 'Mass to moles', p: '<p><i>MM</i> of H₂O = 18.02 g mol⁻¹.</p><p><i>n</i> = <i>m</i> ÷ <i>MM</i> = 36.04 ÷ 18.02 = <b>2.000 mol</b>.</p>', fig: () => { head('worked example'); mapDraw({ m: '36.04 g', n: '2.000 mol', N: '?' }, 'n'); } },
    { t: 'Moles to particles', p: '<p><i>N</i> = <i>n</i> × <i>N</i><sub>A</sub> = 2.000 × 6.022 × 10²³ = <b>1.204 × 10²⁴ molecules</b>.</p><p>Check: 2 mol should be twice 6.022 × 10²³. ✓</p>', fig: () => { head('worked example'); mapDraw({ m: '36.04 g', n: '2.000 mol', N: '12.04 × 10²³' }, 'N'); } },
  ];

  G.start({ modes: { start, count, scoop, predict, molar: Les.withHelp(molarMode, workedF), solve: Les.withHelp(solve, workedS) } });
})();
