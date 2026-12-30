// Will It Precipitate? The page.
(function () {
  'use strict';
  const K = window.Ksp, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { SALT, LIST, sci } = K;
  const GOLD = '#ffd166', DIM = '#9fb4c6', WHITE = '#eef6fb', CAT = '#ffb35c', AN = '#6fb6ff', UP = '#7dffb0', DOWN = '#ff9f8a', KSP = 'K<sub>sp</sub>';
  const url = new URLSearchParams(location.search), head = t => text(t, 500, 26, 25, GOLD, 'center', 800);
  const pow = (t, n) => (n > 1 ? `${t}<sup>${n}</sup>` : t), powT = (t, n) => (n > 1 ? `${t}${K.sup(n)}` : t);
  const expr = s => `${pow(`[${s.cat}]`, s.p)}${pow(`[${s.an}]`, s.q)}`, exprT = s => `${powT(`[${s.cat}]`, s.p)}${powT(`[${s.an}]`, s.q)}`;
  const eqn = s => `${s.f}(s) ⇌ ${s.p > 1 ? s.p : ''}${s.cat}(aq) + ${s.q > 1 ? s.q : ''}${s.an}(aq)`;
  // "Ksp" on the canvas with a proper small sp
  function ksp(x, y, size, col, after) { text('K', x, y, size, col, 'left', 800); const w = G.ctx.measureText('K').width; text('sp', x + w, y + size * 0.26, size * 0.66, col, 'left', 800); const w2 = G.ctx.measureText('sp').width; if (after) text(after, x + w + w2, y, size, col, 'left', 800); }

  // ---- a beaker of ions that can turn into solid and back ------------------------------------------------
  // Counts are dots. want = how many formula units of solid there should be; the tank walks there one unit at a time.
  function tank(o) {
    const T = { ...o, ions: [], solid: [], falling: [], want: 0, tick: 0, beat: 0 };
    const L = () => T.x + 14, R = () => T.x + T.w - 14, top = () => T.y + T.h * (1 - T.level) + 14, bot = () => T.y + T.h - 14;
    const rnd = (a, b) => a + Math.random() * (b - a), S = 13;
    const pileTop = () => bot() - Math.ceil(T.solid.length * (T.s.p + T.s.q) / T.perRow()) * S;
    T.perRow = () => Math.max(4, Math.floor((T.w - 60) / S));
    const ion = (k, x, y) => ({ k, x: x === undefined ? rnd(L(), R()) : x, y: y === undefined ? rnd(top(), Math.min(bot(), pileTop() - 6)) : y, a: rnd(0, 6.28), v: rnd(26, 52) });
    T.fill = (c, a, z, spec) => { T.solid = []; T.falling = []; T.want = z || 0; for (let i = 0; i < T.want; i++) T.solid.push(1); T.ions = []; for (let i = 0; i < c; i++) T.ions.push(ion('c')); for (let i = 0; i < a; i++) T.ions.push(ion('a')); for (let i = 0; i < (spec || 0); i++) T.ions.push(ion('s')); };
    T.add = (k, n) => { for (let i = 0; i < n; i++) T.ions.push(ion(k, undefined, top() + 4)); };
    T.count = k => T.ions.filter(i => i.k === k).length;
    T.total = () => T.solid.length + T.falling.length;
    function take(k, n, x, y) { const l = T.ions.filter(i => i.k === k).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n); T.ions = T.ions.filter(i => !l.includes(i)); return l; }
    function form() { if (T.count('c') < T.s.p || T.count('a') < T.s.q) return false; const c = T.ions.filter(i => i.k === 'c'), z = c[Math.floor(Math.random() * c.length)], g = [...take('c', T.s.p, z.x, z.y), ...take('a', T.s.q, z.x, z.y)]; T.falling.push({ x: g.reduce((t, i) => t + i.x, 0) / g.length, y: g.reduce((t, i) => t + i.y, 0) / g.length, from: g.map(i => ({ x: i.x, y: i.y, k: i.k })), t: 0 }); return true; }
    function melt() { if (!T.solid.length) return; T.solid.pop(); const x = rnd(L() + 20, R() - 20), y = pileTop() - 6; for (let i = 0; i < T.s.p; i++) T.ions.push({ ...ion('c', x + i * 8, y), a: -1.57 + rnd(-0.7, 0.7) }); for (let i = 0; i < T.s.q; i++) T.ions.push({ ...ion('a', x - 8 - i * 8, y), a: -1.57 + rnd(-0.7, 0.7) }); }
    T.step = dt => {
      const gap = Math.max(0.03, 2.4 / Math.max(6, Math.abs(T.want - T.total()) + 4)); T.tick += dt;
      while (T.tick > gap) { T.tick -= gap; if (T.total() < T.want) form(); else if (T.total() > T.want && T.solid.length) melt(); }
      if (T.want === T.total() && T.solid.length) { T.beat += dt; if (T.beat > 1.6) { T.beat = 0; melt(); } }    // at equilibrium: one out, one in
      T.ions.forEach(i => { i.x += Math.cos(i.a) * i.v * dt; i.y += Math.sin(i.a) * i.v * dt; const lo = pileTop() - 4; if (i.x < L()) { i.x = L(); i.a = rnd(-1.2, 1.2); } if (i.x > R()) { i.x = R(); i.a = 3.14 + rnd(-1.2, 1.2); } if (i.y < top()) { i.y = top(); i.a = 1.57 + rnd(-1.2, 1.2); } if (i.y > lo) { i.y = lo; i.a = -1.57 + rnd(-1.2, 1.2); } if (Math.random() < dt * 0.5) i.a += rnd(-0.8, 0.8); });
      T.falling = T.falling.filter(f => { f.t += dt; if (f.t > 0.35) f.y += 210 * dt; if (f.y >= pileTop() - 6) { T.solid.push(1); return false; } return true; });
    };
    const cell = (k, x, y) => { box(x - S / 2 + 0.5, y - S / 2 + 0.5, S - 1, S - 1, 3, T.s.col); dot(x, y, 3.6, k === 'c' ? CAT : AN); };
    T.draw = () => {
      const y0 = T.y + T.h * (1 - T.level); if (T.level > 0) box(T.x + 4, y0, T.w - 8, T.y + T.h - y0 - 4, 10, 'rgba(90,150,200,.16)'); line([[T.x + 4, y0], [T.x + T.w - 4, y0]], T.level > 0 ? '#5f8fb5' : 'rgba(0,0,0,0)', 2);
      line([[T.x, T.y - 8], [T.x, T.y + T.h], [T.x + T.w, T.y + T.h], [T.x + T.w, T.y - 8]], '#9db6cb', 4);
      T.ions.forEach(i => { if (i.k === 's') { if (G.on('spec')) dot(i.x, i.y, 3.2, '#5d7588'); } else dot(i.x, i.y, 5.4, i.k === 'c' ? CAT : AN); });
      const n = T.s.p + T.s.q, per = T.perRow(), x0 = T.x + (T.w - per * S) / 2 + S / 2; for (let i = 0; i < T.solid.length * n; i++) cell(i % n < T.s.p ? 'c' : 'a', x0 + (i % per) * S, bot() - Math.floor(i / per) * S);
      T.falling.forEach(f => { const e = Math.min(1, f.t / 0.35); f.from.forEach((i, k) => { const tx = f.x + (k - (n - 1) / 2) * S; if (e < 1) dot(i.x + (tx - i.x) * e, i.y + (f.y - i.y) * e, 5.4, i.k === 'c' ? CAT : AN); else cell(i.k, tx, f.y); }); });
    };
    return T;
  }
  const legend = (s, x, y) => { dot(x, y, 7, CAT); text(s.cat, x + 16, y + 1, 21, WHITE, 'left', 700); dot(x + 100, y, 7, AN); text(s.an, x + 116, y + 1, 21, WHITE, 'left', 700); box(x + 210, y - 8, 16, 16, 3, s.col); text(s.f + '(s)', x + 236, y + 1, 21, WHITE, 'left', 700); };
  // where Q sits compared with Ksp; each notch is ten times bigger
  function track(s, q, y, opt) {
    const L = 90, R = 910, lk = Math.log10(s.K), X = v => L + (Math.max(-3.4, Math.min(5.4, Math.log10(v) - lk)) + 3.4) / 8.8 * (R - L), k = X(s.K);
    box(L, y, k - L, 20, 6, '#2c6b57'); box(k, y, R - k, 20, 6, '#8a4a3c'); for (let i = -3; i <= 5; i++) line([[X(s.K * 10 ** i), y], [X(s.K * 10 ** i), y + 20]], 'rgba(255,255,255,.35)', 1.5);
    line([[k, y - 12], [k, y + 32]], WHITE, 4); ksp(k - 18, y + 48, 22, WHITE); text('no precipitate', (L + k) / 2, y + 47, 19, UP, 'center', 700); text('precipitate forms', (k + R) / 2 + 20, y + 47, 19, DOWN, 'center', 700);
    if (q > 0) { const x = X(q), c = G.ctx; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 13, y - 22); c.lineTo(x + 13, y - 22); c.closePath(); c.fillStyle = GOLD; c.fill(); text((opt && opt.name) || 'Q', x, y - 36, 24, GOLD, 'center', 800); }
  }

  // ---- 0. walkthrough -------------------------------------------------------------------------------------
  const A1 = SALT.agcl, sat = tank({ x: 300, y: 90, w: 400, h: 430, level: 0.85, s: A1 }); sat.fill(9, 9, 40);
  let lastC = 0; const live = (T, c) => { const dt = c < lastC ? 0 : Math.min(0.05, c - lastC); lastC = c; T.step(dt); T.draw(); };
  function gym(c) {
    head('a full gym: one in, one out'); box(420, 110, 500, 400, 16, '#1b3045'); text('inside: always 12', 670, 560, 24, WHITE, 'center', 700); text('queue', 210, 560, 24, WHITE, 'center', 700);
    const man = (x, y, col) => { dot(x, y - 22, 11, col); box(x - 11, y - 9, 22, 32, 8, col); };
    const t = c % 4, m = Math.min(1, t / 1.6);
    for (let i = 0; i < 12; i++) if (i !== 5) man(490 + (i % 4) * 120, 190 + Math.floor(i / 4) * 120, AN);
    for (let i = 0; i < 5; i++) man(350 - i * 62 - (i ? 0 : 0) + (i ? (t > 1.6 ? 0 : 0) : 0), 400, CAT);
    man(610 + m * 390, 310 + (m < 1 ? 60 * Math.sin(m * 3.14) : 0), AN); if (t > 1.2) man(400 + Math.min(1, (t - 1.2) / 1.4) * 210, 400 - Math.min(1, (t - 1.2) / 1.4) * 90, CAT);
  }
  const card = (rows) => rows.forEach(([a, b, col], i) => { const y = 90 + i * 112; box(80, y, 840, 96, 12, '#1b3045'); text(a, 110, y + 49, 25, DIM, 'left', 700); text(b, 890, y + 49, 29, col || WHITE, 'right', 800); });
  const pair = c => {
    head('each solution waters down the other'); const S1 = [['50 mL', '2.0 × 10⁻⁴', 60, CAT], ['50 mL', '2.0 × 10⁻⁴', 300, AN]];
    const pos = (i, x, w, y, h) => [x + 18 + (((i + 1) * 0.7549) % 1) * (w - 36), y + 14 + (((i + 1) * 0.5698) % 1) * (h - 28)];
    S1.forEach(([v, m, x, col]) => { box(x, 270, 180, 180, 8, 'rgba(90,150,200,.16)'); line([[x, 200], [x, 450], [x + 180, 450], [x + 180, 200]], '#9db6cb', 4); for (let i = 0; i < 12; i++) dot(...pos(i, x, 180, 270, 180), 6, col); text(v, x + 90, 480, 22, DIM); text(m, x + 90, 512, 24, WHITE, 'center', 800); });
    text('+', 270, 350, 40, GOLD); text('→', 535, 350, 40, GOLD); box(600, 90, 320, 360, 8, 'rgba(90,150,200,.16)'); line([[600, 70], [600, 450], [920, 450], [920, 70]], '#9db6cb', 4); for (let i = 0; i < 12; i++) { dot(...pos(i, 600, 320, 90, 360), 6, CAT); dot(...pos(i + 14, 600, 320, 90, 360), 6, AN); }
    text('100 mL', 760, 480, 22, DIM); text('1.0 × 10⁻⁴ of each', 760, 512, 24, WHITE, 'center', 800); text('same dots, twice the space, so half the concentration', 500, 585, 24, GOLD, 'center', 700);
  };
  const intro = [
    { t: '“Insoluble” isn’t quite true', p: '<p>Silver chloride is on the “insoluble” list. But put some in water and a <b>tiny</b> amount does dissolve.</p><p>Once no more can dissolve, the solution is <b>saturated</b>. Watch one unit: ions leave the solid, and other ions join it. Nothing has stopped, but the amounts stay the same.</p>',
      fig: (g, c) => { head('solid silver chloride in water'); live(sat, c); legend(A1, 320, 570); },
      ask: ['In a saturated solution, what is happening?', ['nothing, it’s finished', 'ions leave and join the solid at the same rate', 'the solid is slowly disappearing'], 1, 'It’s a dynamic equilibrium.'] },
    { t: 'One in, one out', p: '<p>Think of a small gym that’s <b>full</b>, with a queue outside. Someone can only go in when someone else comes out.</p><p>The people <b>inside</b> are the dissolved ions. The <b>queue</b> is the solid. A longer queue doesn’t fit any more people in the gym.</p>', fig: (g, c) => gym(c),
      ask: ['You add more solid to a saturated solution. The concentration of ions…', ['goes up', 'stays the same', 'goes down'], 1, 'A longer queue, but the gym is still full.'] },
    { t: 'Ksp: how full is full', p: `<p>${KSP}, the <b>solubility product</b>, tells you where “full” is. Multiply the ion concentrations together. The solid is left out.</p><p class="eqn">${KSP} = [Ag⁺][Cl⁻]</p><p>If the formula has <b>two</b> of an ion, that concentration is <b>squared</b>. For PbI₂:</p><p class="eqn">${KSP} = [Pb²⁺][I⁻]<sup>2</sup></p>`,
      fig: () => { head('the smaller the number, the less dissolves'); card([['calcium sulfate  (plaster)', '4.93 × 10⁻⁵'], ['lead(II) sulfate', '2.53 × 10⁻⁸'], ['silver chloride', '1.77 × 10⁻¹⁰'], ['silver iodide', '8.52 × 10⁻¹⁷']]); text('all at 25 °C, from the data sheet', 500, 570, 22, DIM); },
      ask: ['Which is right for silver sulfate, Ag₂SO₄?', ['[Ag⁺][SO₄²⁻]', '[Ag⁺]²[SO₄²⁻]', '[Ag⁺][SO₄²⁻]²'], 1, 'There are two Ag⁺ in the formula, so [Ag⁺] is squared.'] },
    { t: 'Q: how many are trying to get in', p: `<p>When you mix two solutions, do the same multiplication with the concentrations you <b>have right now</b>. That number is <b>Q</b>.</p><ul><li>Q <b>bigger</b> than ${KSP}: more ions than the water can hold. The extra ones come out as solid.</li><li>Q <b>smaller</b> than ${KSP}: there’s still room. No solid.</li></ul>`,
      fig: (g, c) => { head('compare Q with Ksp'); const e = Math.sin(c * 0.6) * 2.6 + 0.4, q = A1.K * 10 ** e; text(q > A1.K ? 'too many ions: some come out as solid' : 'still room: everything stays dissolved', 500, 200, 30, q > A1.K ? DOWN : UP, 'center', 800); track(A1, q, 350); text('each notch is ten times bigger than the last', 500, 470, 21, DIM); },
      ask: ['Q = 3 × 10⁻⁶ and Ksp = 5 × 10⁻⁵. Is there a precipitate?', ['yes', 'no'], 1, '10⁻⁶ is smaller than 10⁻⁵, so Q is smaller than Ksp.'] },
    { t: 'Which power of ten is bigger?', p: '<p>This is where good chemistry goes wrong. With <b>negative</b> powers, the one <b>closer to zero</b> is bigger.</p><p>Think of money: owing $8 is better than owing $10. So 10⁻⁸ is bigger than 10⁻¹⁰.</p>',
      fig: () => { head('smaller  →  bigger'); line([[80, 300], [920, 300]], DIM, 4); [-12, -10, -8, -6, -4, -2, 0].forEach((e, i) => { const x = 110 + i * 130; line([[x, 286], [x, 314]], DIM, 3); text('10' + K.sup(e), x, 350, 30, e === -8 || e === -10 ? GOLD : WHITE, 'center', 800); }); text('10⁻⁸ is a hundred times bigger than 10⁻¹⁰', 500, 460, 28, GOLD, 'center', 700); text('0.00000001   and   0.0000000001', 500, 520, 26, DIM, 'center', 700); },
      ask: ['Which is bigger?', ['2 × 10⁻⁹', '9 × 10⁻¹²', '5 × 10⁻¹⁰'], 0, 'Look at the power first. −9 is the closest to zero.'] },
    { t: 'Mixing waters down both', p: '<p>Pour 50 mL of one solution into 50 mL of another and you have 100 mL. The same ions are spread through <b>twice</b> the volume.</p><p>So <b>before</b> you work out Q, find the new concentrations:</p><p class="eqn">new = old × its own volume ÷ total volume</p>', fig: (g, c) => pair(c),
      ask: ['25 mL of 0.040 mol/L is mixed with 75 mL of something else. Its new concentration is…', ['0.010 mol/L', '0.013 mol/L', '0.030 mol/L'], 0, '0.040 × 25 ÷ 100 = 0.010.'] },
    { t: 'All together', p: `<p><em>50 mL of 2.0 × 10⁻⁴ mol/L silver nitrate is mixed with 50 mL of 2.0 × 10⁻⁴ mol/L sodium chloride. Does silver chloride form?</em></p><p>Three steps, every time: <b>new concentrations</b>, then <b>Q</b>, then <b>compare</b>.</p>`,
      fig: () => { head('will silver chloride form?'); card([['1. After mixing', 'both 1.0 × 10⁻⁴ mol/L'], ['2. Q = [Ag⁺][Cl⁻]', '(1.0 × 10⁻⁴)² = 1.0 × 10⁻⁸'], ['3. Compare with Ksp', '10⁻⁸ is bigger than 1.77 × 10⁻¹⁰']]); text('Q is bigger, so a white precipitate forms', 500, 480, 29, GOLD, 'center', 800); track(A1, 1e-8, 555); } },
  ];
  const start = Les.tab(intro, ['Mix some yourself', 'data-mode="mix"']);

  // ---- 1. mixing bench ------------------------------------------------------------------------------------
  const BENCH = ['agcl', 'pbi2', 'pbcl2', 'baso4', 'caso4', 'agi', 'caco3', 'mgoh2'], got = {}, M = { mixed: false, q0: 0 };
  const range = (s, n) => K.steps125(K.solubility(s) * n * 0.2, K.solubility(s) * n * 25);
  function salt(id, keep) { M.s = SALT[id]; M.u = K.solubility(M.s); M.CA = range(M.s, M.s.p); M.CB = range(M.s, M.s.q); if (!keep) { M.cA = M.CA[4]; M.cB = M.CB[4]; M.vA = M.vB = 50; } rest(); }
  const main = tank({ x: 330, y: 70, w: 340, h: 370, level: 0, s: A1 }), tA = tank({ x: 40, y: 190, w: 210, h: 250, level: 0.5, s: A1 }), tB = tank({ x: 750, y: 190, w: 210, h: 250, level: 0.5, s: A1 });
  const unit = () => M.u * 0.1 / 3, dots = (c, v) => { const n = c * v / 1000 / unit(); return n > 0 ? Math.max(1, Math.round(n)) : 0; };
  function rest() {
    const { s } = M; M.mixed = false; [main, tA, tB].forEach(t => { t.s = s; }); main.level = 0; main.fill(0, 0, 0); tA.level = M.vA / 100 * 0.86; tB.level = M.vB / 100 * 0.86; const a = dots(M.cA, M.vA), b = dots(M.cB, M.vB); tA.fill(a, 0, 0, a); tB.fill(0, b, 0, b);
  }
  function calc() { const [c, a] = K.mix(M.cA, M.vA, M.cB, M.vB), r = K.settle(M.s, c, a); return { c, a, r, Q: K.Q(M.s, c, a), raw: K.Q(M.s, M.cA, M.cB) }; }
  function pour() {
    const k = calc(); M.mixed = true; const a = dots(M.cA, M.vA), b = dots(M.cB, M.vB); main.level = (M.vA + M.vB) / 200 * 0.9; main.fill(a, b, 0, Math.min(90, a + b));
    let z = Math.round(k.r.x * (M.vA + M.vB) / 1000 / unit()); if (k.r.x > 0 && z < 1) z = 1; main.want = Math.min(z, Math.floor(a / M.s.p), Math.floor(b / M.s.q)); M.end = main.want; tA.level = tB.level = 0; tA.fill(0, 0, 0); tB.fill(0, 0, 0);
  }
  const G1 = B.goals([
    ['yes', 'Make a precipitate.', () => M.mixed && calc().r.x > 0, 'Q was bigger than K<sub>sp</sub>.'],
    ['no', 'Mix the two solutions and get <b>no</b> precipitate.', () => M.mixed && calc().r.x === 0, '“Insoluble” salts stay dissolved if the solutions are weak enough.'],
    ['lead', 'Make <b>PbCl₂</b> form a precipitate.', () => M.mixed && M.s.id === 'pbcl2' && calc().r.x > 0, 'Its K<sub>sp</sub> is fairly large, so it needs much more concentrated solutions than AgCl does.'],
    ['dil', 'Find a mix where the numbers <b>on the bottles</b> give Q bigger than K<sub>sp</sub>, but nothing forms.', () => M.mixed && calc().raw > M.s.K && calc().r.x === 0, 'That’s why you have to work out the concentrations after mixing first.'],
    ['all', 'Take out more than <b>90%</b> of the positive ions. (Try one solution strong and the other weak.)', () => M.mixed && calc().r.c / calc().c < 0.1, 'Lots of extra negative ions push the equilibrium towards the solid. Water treatment uses this to remove lead.'],
  ], got);
  if (SALT[url.get('salt')] && +url.get('a') > 0 && +url.get('b') > 0) {
    const n = (k, d) => Math.max(5, Math.min(100, +url.get(k) || d)); M.vA = n('va', 50); M.vB = n('vb', 50); M.cA = +url.get('a'); M.cB = +url.get('b'); salt(url.get('salt'), true); if (url.get('go')) pour();
  } else salt(SALT[url.get('salt')] ? url.get('salt') : 'agcl');
  const mix = {
    draw(dt) {
      const s = M.s, k = calc(); [main, tA, tB].forEach(t => { t.step(dt); t.draw(); });
      text(s.from[0], 145, 100, 21, WHITE, 'center', 700); text(s.from[1], 855, 100, 21, WHITE, 'center', 700);
      if (G.on('num')) {
        text(`${sci(M.cA)} mol/L`, 145, 130, 21, CAT, 'center', 800); text(`${sci(M.cB)} mol/L`, 855, 130, 21, AN, 'center', 800); text(`${M.vA} mL`, 145, 465, 20, DIM); text(`${M.vB} mL`, 855, 465, 20, DIM);
        if (M.mixed) { text(`right after mixing, in ${M.vA + M.vB} mL:`, 500, 463, 19, DIM); text(`[${s.cat}] = ${sci(k.c)}`, 335, 490, 21, CAT, 'left', 800); text(`[${s.an}] = ${sci(k.a)}`, 665, 490, 21, AN, 'right', 800); }
      }
      if (!M.mixed) { text('press Mix them', 500, 260, 24, DIM); legend(s, 340, 40); } else legend(s, 340, 40);
      if (G.on('track') && M.mixed) { const f = M.end ? Math.min(1, main.total() / M.end) : 1, x = k.r.x * f; track(s, K.Q(s, k.c - s.p * x, k.a - s.q * x), 562, { name: f < 0.05 || !M.end ? 'Q' : f >= 1 ? 'Q = Ksp' : 'Q' }); }
    },
    side() {
      const s = M.s, k = calc(), idx = (L, v) => L.reduce((b, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(L[b] / v)) ? i : b), 0);
      let h = `<h2>Mix two solutions</h2>${chips('salt', s.id, BENCH.concat(BENCH.includes(s.id) ? [] : [s.id]).map(i => [i, SALT[i].f]))}<p class="small">${eqn(s)}<br>${KSP} = ${expr(s)} = <b>${K.kText(s)}</b></p>`;
      const sl = (id, nm, L, v, col) => B.slide(id, `${nm}, concentration`, idx(L, v), 0, L.length - 1, 1, '', `${sci(v)} mol/L`);
      h += sl('kA', s.from[0], M.CA, M.cA) + B.slide('vA', 'volume', M.vA, 10, 100, 5, ' mL') + sl('kB', s.from[1], M.CB, M.cB) + B.slide('vB', 'volume', M.vB, 10, 100, 5, ' mL');
      h += row(btn('data-pour="1"', M.mixed ? 'Mix them again' : 'Mix them'), M.mixed ? btn('data-rest="1"', 'Back to separate beakers', true) : '');
      if (M.mixed) h += fb('info', (k.r.x > 0 ? `<b>${s.f} forms.</b> Q was ${sci(k.Q)}, bigger than ${KSP}. Ions leave the water until Q comes down to ${KSP}. ${sci(100 * k.r.c / k.c, 2)}% of the ${s.cat} is still dissolved.` : `<b>No precipitate.</b> Q is ${sci(k.Q)}, smaller than ${KSP}, so the water can hold all of these ions.`) + ' Move a slider to change the mix.');
      return h + G1.html('you know when a precipitate forms and when it doesn’t', 'Next, make some predictions.') + (Object.keys(got).length === 5 ? row(btn('data-mode="predict"', 'Predict and test')) : '');
    },
    input(el) {
      const v = +el.value; if (el.id === 'kA') { M.cA = M.CA[v]; B.label('kA', `${sci(M.cA)} mol/L`); } if (el.id === 'kB') { M.cB = M.CB[v]; B.label('kB', `${sci(M.cB)} mol/L`); } if (el.id === 'vA') { M.vA = v; B.label('vA', v + ' mL'); } if (el.id === 'vB') { M.vB = v; B.label('vB', v + ' mL'); } rest();
    },
    click(d) { if (d.salt) salt(d.salt); if (d.rest) rest(); if (d.pour) { pour(); G1.check(); } if (d.again) G1.reset(); },
  };

  // ---- 2. predict and test --------------------------------------------------------------------------------
  // each test has a tank whose contents change at the moment the student presses go
  function scene(o) {
    const T = tank({ x: 300, y: 80, w: 400, h: 400, level: 0.7, s: SALT[o.s] }); let fired = false, cl = 0;
    const setup = () => { fired = false; T.level = o.lv || 0.7; T.fill(...o.from); };
    return { setup, draw(g, st) {
      if (!st.on && !st.over && fired) setup(); if (st.on && st.p < 0.03 && fired) setup();
      if (st.on && !fired) { fired = true; o.fire(T); } const dt = Math.min(0.05, Math.max(0, st.clock - cl)); cl = st.clock; if (o.grow && fired && T.level < o.grow) T.level = Math.min(o.grow, T.level + dt * 0.12);
      T.step(dt); T.draw(); legend(T.s, 320, 515); (st.over ? o.after : o.before).forEach((t, i) => text(t, 500, 560 + i * 34, 24, i ? WHITE : GOLD, 'center', 700)); if (o.meter) o.meter(T, st);
    } };
  }
  const yn = [['yes', 'a precipitate forms'], ['no', 'nothing forms']];
  const S1 = scene({ s: 'agcl', from: [30, 0, 0], lv: 0.42, grow: 0.84, fire: T => { T.add('a', 30); T.want = 26; }, before: ['50 mL + 50 mL, each 0.00020 mol/L'], after: ['Q = 1.0 × 10⁻⁸, bigger than 1.77 × 10⁻¹⁰'] });
  const S2 = scene({ s: 'pbcl2', from: [4, 0, 0], lv: 0.42, grow: 0.84, fire: T => { T.add('a', 40); }, before: ['50 mL + 50 mL: 0.0020 mol/L Pb²⁺, 0.020 mol/L Cl⁻'], after: ['Q = 0.0010 × 0.010² = 1.0 × 10⁻⁷, smaller than 1.70 × 10⁻⁵'] });
  const S3 = scene({ s: 'agcl', from: [10, 10, 25], fire: T => { T.solid.push(...Array(50).fill(1)); T.want = 75; }, before: ['10 of each ion dissolved, solid on the bottom'], after: ['3 times as much solid, still 10 of each ion dissolved'] });
  const S4 = scene({ s: 'pbcl2', from: [16, 32, 20], fire: T => { T.add('a', 60); T.want = 31; }, before: ['a saturated solution of PbCl₂'], after: ['more solid, and much less Pb²⁺ left in the water'] });
  const S5 = scene({ s: 'agcl', from: [10, 10, 40], lv: 0.42, grow: 0.84, fire: T => { T.want = 30; }, before: ['10 of each ion, with solid on the bottom'], after: ['twice the water, twice the ions: the same concentration'] });
  const predict = P.predict({
    title: 'Will it precipitate?', done: ['you have tested five ideas', 'Now put numbers on it, one step at a time.'], next: ['Do the calculations', 'sums'],
    rounds: [
      { title: 'Very weak solutions', setup: S1.setup, draw: S1.draw, go: 'Mix them', secs: 6, intro: `Silver nitrate and sodium chloride solutions, both <b>very</b> weak: 0.00020 mol/L. That’s about a pinch of salt in 5 litres of water. ${KSP} of AgCl is 1.77 × 10⁻¹⁰.`, ask: 'you mix 50 mL of each.', options: yn, right: 'yes', saw: 'It went cloudy.',
        whyAsk: 'why did such weak solutions make a solid?', why: [['q', 'Q was still bigger than Ksp', ''], ['r', 'AgCl is insoluble, so it always forms', 'If you made the solutions 100 times weaker, nothing would form. Try it on the bench.'], ['c', 'the solutions weren’t really weak', 'They were: you couldn’t taste the salt in one of them.']], whyRight: 'q', because: `After mixing, each ion is 1.0 × 10⁻⁴ mol/L. Q = 1.0 × 10⁻⁸, which is over 50 times bigger than ${KSP}. AgCl’s limit is so low that even these have too many ions.` },
      { title: 'An “insoluble” chloride', setup: S2.setup, draw: S2.draw, go: 'Mix them', secs: 6, intro: `The rules say chlorides dissolve, <b>except</b> with silver and lead. Here 50 mL of 0.0020 mol/L lead(II) nitrate meets 50 mL of 0.020 mol/L sodium chloride. ${KSP} of PbCl₂ is 1.70 × 10⁻⁵.`, ask: 'you mix them.', options: yn, right: 'no', saw: 'It stayed clear, even though the rules list PbCl₂ as insoluble.',
        whyAsk: 'why did nothing form?', why: [['w', 'the rule is wrong', 'The rule works for the solutions you usually use in class, around 0.1 mol/L. These are weaker.'], ['q', 'Q was smaller than Ksp, so there was room for all the ions', ''], ['n', 'lead and chloride ions don’t attract each other', 'They do: opposite charges always attract. With stronger solutions you’d see a solid.']], whyRight: 'q', because: `After mixing: 0.0010 mol/L Pb²⁺ and 0.010 mol/L Cl⁻. Q = 0.0010 × 0.010² = 1.0 × 10⁻⁷, well below ${KSP}. The solubility rules are a quick guide. ${KSP} gives the real answer.` },
      { title: 'A longer queue', setup: S3.setup, draw: S3.draw, go: 'Add more solid', secs: 6, intro: 'This solution of silver chloride is <b>saturated</b>, with some solid sitting on the bottom. You tip in more solid AgCl.', ask: 'what happens to the concentration of Ag⁺ in the water?', options: [['up', 'it goes up'], ['same', 'it stays the same'], ['down', 'it goes down']], right: 'same', saw: 'There was more solid, but the same number of ions in the water.',
        whyAsk: 'why didn’t more dissolve?', why: [['f', 'the solution was already full: ions rejoin as fast as they leave', ''], ['t', 'it needed stirring', 'Stirring gets it there sooner, but the limit is the same.'], ['s', 'solids can’t dissolve once there is solid there', 'Ions are leaving the solid all the time. Watch it for a few seconds.']], whyRight: 'f', because: `A longer queue doesn’t make the gym bigger. That’s why the solid is left out of ${KSP}.` },
      { title: 'An ion they share', setup: S4.setup, draw: S4.draw, go: 'Add sodium chloride', secs: 7, intro: 'A saturated solution of lead(II) chloride, PbCl₂, has solid at the bottom. You add some strong <b>sodium chloride</b> solution, which also has Cl⁻ in it.', ask: 'what happens to the solid PbCl₂?', options: [['more', 'more solid forms'], ['less', 'some of it dissolves'], ['same', 'no change']], right: 'more', saw: 'Extra PbCl₂ fell out, and there was less Pb²⁺ left in the water.',
        whyAsk: 'why did more solid form?', why: [['n', 'the sodium pushed the lead out', 'Sodium is a spectator here. Look at which ion is on both sides.'], ['q', 'extra Cl⁻ made Q bigger than Ksp, so ions had to leave', ''], ['e', 'salt water can’t dissolve anything else', 'It can: sugar dissolves in salt water. It’s about the ion they share.']], whyRight: 'q', because: 'This is Le Chatelier again: add an ion from the right-hand side and the equilibrium shifts to the left, towards the solid. It’s called the <b>common ion effect</b>.' },
      { title: 'Add water', setup: S5.setup, draw: S5.draw, go: 'Add water and stir', secs: 7, intro: 'A saturated solution of silver chloride has plenty of solid at the bottom. You add water until there is <b>twice</b> as much, and stir until it settles.', ask: 'if there’s still solid at the end, the concentration of Ag⁺ is…', options: [['half', 'half what it was'], ['same', 'the same as before'], ['double', 'double what it was']], right: 'same', saw: 'Some of the solid dissolved, until the water was full again.',
        whyAsk: 'why isn’t it half?', why: [['d', 'more solid dissolved to fill the extra water', ''], ['w', 'adding water never changes a concentration', 'It does if there is no solid left to dissolve. Then the solution just gets weaker.'], ['k', 'Ksp doubled', 'Ksp only changes with temperature.']], whyRight: 'd', because: `Water makes Q smaller than ${KSP} for a moment, so more solid dissolves until Q = ${KSP} again. As long as some solid is left, the solution is saturated and the concentration is the same.` },
    ],
  });

  // ---- 3. step-by-step calculations -----------------------------------------------------------------------
  const KIND = [['mix', 'Will it precipitate?'], ['sol', 'Solubility from Ksp'], ['ksp', 'Ksp from solubility']], LV = [[1, '1: AgCl, CaCO₃…'], [2, '2: PbI₂, Ag₂SO₄…']];
  const Z = { kind: ['mix', 'sol', 'ksp'].includes(url.get('kind')) ? url.get('kind') : 'mix', level: +url.get('level') === 2 ? 2 : 1 };
  const STEPS = { mix: ['mix', 'Q', 'dec'], sol: ['terms', 'expr', 's', 'g'], ksp: ['mol', 'ions', 'K'] };
  function load() { const q = K.question(Z.kind, Z.level, Math.random, Z.q && Z.q.s.id); Object.assign(Z, { q, steps: STEPS[Z.kind], i: 0, v: {}, msg: '', tries: 0, oks: [], first: 0, shown: 0, t: [0, 0] }); }
  load();
  const esc = t => String(t || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const inp = (id, lab, unit) => `<div class="field"><label for="${id}">${lab}</label> <input id="${id}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(Z.v[id])}"> ${unit || ''}</div>`;
  const cubic = s => s.p + s.q === 3;
  const DONE = {
    mix: q => `[${q.s.cat}] = ${sci(q.cA)} × ${q.vA}/${q.vA + q.vB} = <b>${sci(q.c, 3)}</b><br>[${q.s.an}] = ${sci(q.cB)} × ${q.vB}/${q.vA + q.vB} = <b>${sci(q.a, 3)}</b>`,
    Q: q => `Q = ${expr(q.s)} = <b>${sci(q.Q)}</b>`, dec: q => `Q is ${q.yes ? 'bigger' : 'smaller'} than ${KSP}: ${q.yes ? `<b>${q.s.f} forms</b>` : '<b>no precipitate</b>'}.`,
    terms: q => `[${q.s.cat}] = <b>${q.s.p > 1 ? 2 : ''}s</b>, [${q.s.an}] = <b>${q.s.q > 1 ? 2 : ''}s</b>`, expr: q => `${KSP} = ${expr(q.s)} = ${cubic(q.s) ? '(2s)² × s = <b>4s³</b>' : 's × s = <b>s²</b>'}`,
    s: q => `s = ${cubic(q.s) ? `∛(${K.kText(q.s)} ÷ 4)` : `√(${K.kText(q.s)})`} = <b>${sci(q.sol, 3)} mol/L</b>`, g: q => `${sci(q.sol, 3)} × ${q.s.MM} = <b>${sci(q.g, 3)} g/L</b>`,
    mol: q => `s = ${q.g} ÷ ${q.s.MM} = <b>${sci(q.sol, 3)} mol/L</b>`, ions: q => `[${q.s.cat}] = <b>${sci(q.c, 3)}</b>, [${q.s.an}] = <b>${sci(q.a, 3)}</b>`, K: q => `${KSP} = ${expr(q.s)} = <b>${sci(q.K, 2)}</b>`,
  };
  const ASK = {
    mix: q => ['Concentrations after mixing', `<p class="small">Each solution waters down the other. The total volume is ${q.vA + q.vB} mL.</p>${inp('n0', `[${q.s.cat}] =`, 'mol/L')}${inp('n1', `[${q.s.an}] =`, 'mol/L')}`],
    Q: q => ['Work out Q', `<p class="eqn">Q = ${expr(q.s)}</p>${inp('n0', 'Q =')}`],
    dec: q => ['Compare and decide', `<p>Q = <b>${sci(q.Q)}</b> and ${KSP} = <b>${K.kText(q.s)}</b></p>${chips('dec', Z.v.dec, [['y', `Q is bigger: ${q.s.f} forms`], ['n', 'Q is smaller: no precipitate']], { stack: true })}`],
    terms: q => ['Each ion, using s', `<p class="small">Say <b>s</b> mol of ${q.s.f} dissolves in each litre. How much of each ion does that make?</p><p>[${q.s.cat}] =</p>${chips('ta', Z.t[0], [[1, 's'], [2, '2s'], [3, 's²']])}<p>[${q.s.an}] =</p>${chips('tb', Z.t[1], [[1, 's'], [2, '2s'], [3, 's²']])}`],
    expr: q => ['Put them into Ksp', `<p class="eqn">${KSP} = ${expr(q.s)}</p><p>With s in it, that’s the same as…</p>${chips('ex', Z.v.ex, [['s2', 's²'], ['2s', '2s'], ['2s3', '2s³'], ['4s3', '4s³']])}`],
    s: q => ['Find s', `<p class="eqn">${cubic(q.s) ? '4s³' : 's²'} = ${K.kText(q.s)}</p>${inp('n0', 's =', 'mol/L')}`], g: q => ['Change it to grams per litre', `<p class="small">The molar mass (MM) of ${q.s.f} is ${q.s.MM} g/mol.</p>${inp('n0', 'solubility =', 'g/L')}`],
    mol: q => ['Change grams to moles', `<p class="small">MM of ${q.s.f} = ${q.s.MM} g/mol.</p>${inp('n0', 's =', 'mol/L')}`], ions: q => ['Find each ion', `<p class="small">${eqn(q.s)}</p>${inp('n0', `[${q.s.cat}] =`, 'mol/L')}${inp('n1', `[${q.s.an}] =`, 'mol/L')}`], K: q => ['Work out Ksp', `<p class="eqn">${KSP} = ${expr(q.s)}</p>${inp('n0', `${KSP} =`)}`],
  };
  function grade() {
    const q = Z.q, k = Z.steps[Z.i], s = q.s;
    if (k === 'dec') return !Z.v.dec ? 'Choose one first.' : (Z.v.dec === 'y') === q.yes ? '' : 'Look at the powers of ten. The one closer to zero is the bigger number.';
    if (k === 'terms') { if (!Z.t[0] || !Z.t[1]) return 'Choose one for each ion first.'; if (Z.t.includes(3)) return 'The square comes later, in Ksp. For now just count: how many of that ion does one unit make?'; return Z.t[0] === s.p && Z.t[1] === s.q ? '' : `One unit of ${s.f} makes ${s.p} ${s.cat} and ${s.q} ${s.an}.`; }
    if (k === 'expr') { const w = cubic(s) ? '4s3' : 's2', a = Z.v.ex; return !a ? 'Choose one first.' : a === w ? '' : cubic(s) ? (a === '2s3' ? 'Square the whole 2s: 2s × 2s = 4s². Then multiply by the other s.' : 'It’s 2s × 2s × s. Multiply the numbers, then count how many s there are.') : 's × s. Multiplying isn’t the same as adding.'; }
    return K.check(q, k, ['n0', 'n1'].slice(0, k === 'mix' || k === 'ions' ? 2 : 1).map(i => K.parse(Z.v[i])));
  }
  const sums = {
    draw() {
      const q = Z.q, s = q.s, over = Z.i >= Z.steps.length, past = k => Z.steps.indexOf(k) < Z.i; head(eqn(s));
      if (Z.kind === 'mix') {
        const p = past('mix'), H = v => v / 200 * 330, bk = (x, w, v, col, a, b, n) => { const h = H(v); box(x, 440 - h, w, h, 6, 'rgba(90,150,200,.2)'); line([[x, 440 - H(Math.max(v, 100)) - 20], [x, 440], [x + w, 440], [x + w, 440 - H(Math.max(v, 100)) - 20]], '#9db6cb', 4); text(a, x + w / 2, 470, 22, DIM); text(b, x + w / 2, 502, 23, col, 'center', 800); };
        bk(60, 170, q.vA, CAT, `${q.vA} mL of ${s.cat}`, sci(q.cA)); bk(300, 170, q.vB, AN, `${q.vB} mL of ${s.an}`, sci(q.cB)); text('+', 265, 380, 40, GOLD); text('→', 545, 380, 40, GOLD); bk(620, 300, q.vA + q.vB, WHITE, `${q.vA + q.vB} mL`, '');
        text(p ? `[${s.cat}] = ${sci(q.c)}` : `[${s.cat}] = ?`, 770, 502, 23, CAT, 'center', 800); text(p ? `[${s.an}] = ${sci(q.a)}` : `[${s.an}] = ?`, 770, 532, 23, AN, 'center', 800);
        if (over && q.yes) { box(640, 424, 260, 13, 5, s.col); for (let i = 0; i < 40; i++) dot(640 + (i * 67) % 262, 440 - H(q.vA + q.vB) + 12 + (i * 43 + G.clock * 14) % Math.max(10, H(q.vA + q.vB) - 26), 2.4, s.col); }
        if (past('Q')) track(s, q.Q, 577); else text('compare Q with Ksp', 500, 595, 22, DIM); return;
      }
      // solubility questions: one formula unit splitting up
      const t = (G.clock % 4) / 4, e = Math.min(1, Math.max(0, (t - 0.2) / 0.5)), n = s.p + s.q; text('what one unit makes', 500, 90, 22, DIM); box(420, 130, 160, 60, 10, s.col); text(s.f, 500, 161, 27, '#10202f', 'center', 800);
      for (let i = 0; i < n; i++) { const x = 500 + (i - (n - 1) / 2) * 170 * e, y = 160 + 140 * e, c = i < s.p; if (e > 0) { dot(x, y, 34, c ? CAT : AN); text(c ? s.cat : s.an, x, y + 1, 22, '#10202f', 'center', 800); } }
      const L = Z.kind === 'sol' ? [[`Ksp = ${K.kText(s)}`, 1], [`[${s.cat}] = ${s.p > 1 ? '2s' : 's'}     [${s.an}] = ${s.q > 1 ? '2s' : 's'}`, past('terms')], [cubic(s) ? 'Ksp = 4s³' : 'Ksp = s²', past('expr')], [`s = ${sci(q.sol, 3)} mol/L`, past('s')], [`${sci(q.g, 3)} g/L`, past('g')]] : [[`${q.g} g/L dissolves`, 1], [`s = ${sci(q.sol, 3)} mol/L`, past('mol')], [`[${s.cat}] = ${sci(q.c, 3)}     [${s.an}] = ${sci(q.a, 3)}`, past('ions')], [`Ksp = ${sci(q.K, 2)}`, past('K')]];
      L.filter(x => x[1]).forEach(([x], i, a) => text(x, 500, 385 + i * 50, 28, i === a.length - 1 ? GOLD : WHITE, 'center', 800));
    },
    side() {
      const q = Z.q, s = q.s, over = Z.i >= Z.steps.length;
      let h = `<h2>Calculate</h2>${chips('kind', Z.kind, KIND)}${chips('level', Z.level, LV)}<div class="ask">${Z.kind === 'mix' ? `${q.vA} mL of ${sci(q.cA)} mol/L ${s.from[0]} is mixed with ${q.vB} mL of ${sci(q.cB)} mol/L ${s.from[1]}. Will ${s.name} form? ${KSP} = ${K.kText(s)}` : Z.kind === 'sol' ? `${KSP} of ${s.name}, ${s.f}, is ${K.kText(s)}. Find its solubility in g/L.` : `At 25 °C, ${q.g} g of ${s.name}, ${s.f}, dissolves in a litre of water. Find ${KSP}.`}</div>`;
      if (Z.kind === 'mix' && (s.id === 'mgoh2' || s.id === 'caoh2' || s.p > 1 || s.q > 1)) h += `<p class="small muted">The concentrations given are for ${s.cat} and ${s.an}.</p>`;
      if (Z.oks.length) h += `<ul class="oks">${Z.oks.map(t => `<li>${t}</li>`).join('')}</ul>`;
      if (over) return h + `<div class="done"><h3>Done</h3><p>${Z.shown === Z.steps.length ? 'You looked at every step this time. On the next one, try the first step yourself.' : Z.first === Z.steps.length ? 'You got every step on your first go.' : 'Look back up the list. Could you explain each line to a friend?'}</p></div><div class="row">${btn('data-new="1"', 'New question')}${Z.kind === 'mix' ? `<a class="btn ghost" style="text-decoration:none" href="${K.link(q)}" target="_blank" rel="noopener">Watch this one mix on the bench</a>` : ''}</div>`;
      const [t, body] = ASK[Z.steps[Z.i]](q);
      return h + `<h3>Step ${Z.i + 1} of ${Z.steps.length}: ${t.replace('Ksp', KSP)}</h3>${body}${Z.msg ? fb('bad', Z.msg.replace(/Ksp/g, KSP)) : ''}${row(btn('data-check="1"', 'Check'), Z.tries > 1 ? btn('data-show="1"', 'Show me this step', true) : '')}<p class="small muted">Type small numbers like 1.3e-5 or 1.3 x 10^-5.</p>`;
    },
    input(el) { if (/^n\d$/.test(el.id)) Z.v[el.id] = el.value; },
    click(d) {
      if (d.kind) { Z.kind = d.kind; load(); return; } if (d.level) { Z.level = +d.level; load(); return; } if (d.new) { load(); return; }
      if (d.ta) Z.t[0] = +d.ta; if (d.tb) Z.t[1] = +d.tb; if (d.ex) Z.v.ex = d.ex; if (d.dec) Z.v.dec = d.dec;
      if (d.check || d.show) { const m = d.show ? '' : grade(); Z.msg = m; if (m) { if (!/^(Type|Choose)/.test(m)) Z.tries++; return; } if (d.show) Z.shown++; else if (!Z.tries) Z.first++; Z.oks.push(DONE[Z.steps[Z.i]](Z.q)); Z.i++; Z.tries = 0; Z.v = {}; }
    },
  };
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !/^n\d$/.test(e.target.id)) return; e.preventDefault(); const nx = document.getElementById('n1'); if (e.target.id === 'n0' && nx && !nx.value) return nx.focus(); const b = document.querySelector('#side [data-check]'); if (b) { b.click(); const n = document.getElementById('n0'); if (n) n.focus(); } });

  G.start({ modes: { start, mix, predict, sums } });
  G.started = true;
})();
