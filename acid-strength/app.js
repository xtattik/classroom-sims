// Acid Strength and Buffer Lab: the page.
(function () {
  'use strict';
  const M = window.Acid, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { ACID, BUFFER } = M;
  const GOLD = '#ffd166', DIM = '#9fb4c6', WHITE = '#eef6fb', AN = '#6fb6ff', OHC = '#c792ea', HA = '#5b86ad', UP = '#7dffb0', DOWN = '#ff9f8a';
  const url = new URLSearchParams(location.search), head = t => text(t, 500, 26, 25, GOLD, 'center', 800), rnd = (a, b) => a + Math.random() * (b - a);
  const conc = c => c.toFixed(c >= 0.1 ? 2 : c >= 0.01 ? 3 : 4), pct = f => (f > 0.995 ? '100' : f * 100 >= 10 ? (f * 100).toFixed(0) : f * 100 >= 0.1 ? (f * 100).toFixed(1) : (f * 100).toFixed(2)) + '%';
  const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

  // ---- pictures -------------------------------------------------------------------------------------------
  function glass(x, y, w, h, level) { const y0 = y + h * (1 - level); if (level) box(x + 4, y0, w - 8, y + h - y0 - 4, 10, 'rgba(90,150,200,.15)'); line([[x + 4, y0], [x + w - 4, y0]], '#5f8fb5', 2); line([[x, y - 8], [x, y + h], [x + w, y + h], [x + w, y - 8]], '#9db6cb', 4); }
  const whole = (x, y, r) => { dot(x + r * 0.75, y - r * 0.35, r * 0.72, GOLD); dot(x, y, r, HA); };
  function meter(x, y, p, o) { box(x, y, 150, 62, 10, '#0c1520'); G.ctx.strokeStyle = '#6d849a'; G.ctx.lineWidth = 2; G.ctx.strokeRect(x + 1, y + 1, 148, 60); text('pH', x + 28, y + 32, 21, DIM, 'center', 700); text(p === null ? '– –' : p.toFixed(2), x + 94, y + 33, 34, (o && o.col) || UP, 'center', 800); }
  const key = (items, y) => { let x = 500 - items.reduce((s, [t]) => s + 50 + t.length * 10.5, 0) / 2; items.forEach(([t, k]) => { if (k === 'ha') whole(x, y, 8); else dot(x, y, 7.5, k); text(t, x + 18, y + 1, 20, WHITE, 'left', 700); x += 50 + t.length * 10.5; }); };

  // A beaker of acid. n particles started as whole molecules; on average n × f of them are split at any moment.
  function beaker(x, y, w, h, level) {
    const b = { x, y, w, h, level, ps: [], f: 0, t: 0 }, L = () => b.x + 14, R = () => b.x + b.w - 14, T = () => b.y + b.h * (1 - b.level) + 14, D = () => b.y + b.h - 14;
    const mv = (p, dt) => { p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt; if (p.x < L()) { p.x = L(); p.a = rnd(-1.2, 1.2); } if (p.x > R()) { p.x = R(); p.a = 3.14 + rnd(-1.2, 1.2); } if (p.y < T()) { p.y = T(); p.a = 1.57 + rnd(-1.2, 1.2); } if (p.y > D()) { p.y = D(); p.a = -1.57 + rnd(-1.2, 1.2); } if (Math.random() < dt * 0.6) p.a += rnd(-0.9, 0.9); };
    const mk = () => ({ x: rnd(L(), R()), y: rnd(T(), D()), a: rnd(0, 6.28), v: rnd(16, 34), h: null }), split = p => { p.h = { x: p.x + 6, y: p.y, a: rnd(0, 6.28), v: rnd(40, 60) }; };
    b.set = (n, f) => { while (b.ps.length > n) b.ps.pop(); while (b.ps.length < n) b.ps.push(mk()); b.f = f; const want = f > 0.995 ? n : Math.round(n * f); let k = b.ps.filter(p => p.h).length; b.ps.forEach(p => { p.spent = false; }); b.ps.forEach(p => { if (k < want && !p.h) { split(p); k++; } else if (k > want && p.h) { p.h = null; k--; } }); };
    // the first k molecules have lost their H⁺ for good (to OH⁻ or a metal), so only A⁻ is left of them
    b.spend = k => b.ps.forEach((p, i) => { if (i < k && !p.spent) { p.spent = true; p.h = null; p.back = false; } });
    b.step = dt => {
      b.ps.forEach(p => { mv(p, dt); if (p.h && p.back) { const d = Math.hypot(p.x - p.h.x, p.y - p.h.y); if (d < 8) { p.h = null; p.back = false; } else { p.h.x += (p.x - p.h.x) / d * 190 * dt; p.h.y += (p.y - p.h.y) / d * 190 * dt; } } else if (p.h) mv(p.h, dt); });
      b.t += dt; if (b.f > 0.995 || b.t < 0.55) return; b.t = 0; const live = b.ps.filter(p => !p.spent); if (!live.length) return;
      // a weak acid never stops swapping: one splits, another joins up, around the right average
      const on = live.filter(p => p.h && !p.back), off = live.filter(p => !p.h), want = live.length * b.f;
      if (on.length && Math.random() < Math.min(0.9, 0.5 * on.length / Math.max(want, 0.02))) on[Math.floor(Math.random() * on.length)].back = true;
      if (off.length && on.length < want + 1 && Math.random() < Math.min(0.5, 0.5 * Math.max(want, 0.004))) split(off[Math.floor(Math.random() * off.length)]);
    };
    b.draw = r => { glass(b.x, b.y, b.w, b.h, b.level); const q = r || 6; b.ps.forEach(p => { if (p.h || p.spent) dot(p.x, p.y, q, AN); else whole(p.x, p.y, q); }); b.ps.forEach(p => { if (p.h) dot(p.h.x, p.h.y, q * 0.85, GOLD); }); };
    return b;
  }

  // ---- 0. walkthrough -------------------------------------------------------------------------------------
  const w1 = beaker(70, 90, 380, 400, 0.86), w2 = beaker(550, 90, 380, 400, 0.86); w1.set(75, 1); w2.set(75, 1 / 75);
  const grid4 = [[60, 60, 40, 1], [540, 60, 5, 1], [60, 345, 40, 0.03], [540, 345, 5, 0.12]].map(([x, y, n, f]) => { const b = beaker(x, y, 400, 215, 0.86); b.set(n, f); return b; });
  let lc = 0; const tick = c => { const d = c < lc ? 0 : Math.min(0.05, c - lc); lc = c; return d; };
  const person = (x, y, up, col) => { if (!up) box(x - 20, y + 14, 40, 10, 4, '#7f5f3f'); const h = up ? -20 : 0; dot(x, y - 26 + h, 11, col); box(x - 11, y - 13 + h, 22, up ? 46 : 27, 8, col); };
  const sponge = (x, y, lev, t) => { box(x, y, 220, 150, 18, '#e9d27a'); G.ctx.save(); G.ctx.beginPath(); G.ctx.roundRect(x, y, 220, 150, 18); G.ctx.clip(); box(x, y + 150 * (1 - lev), 220, 150 * lev, 0, 'rgba(70,140,210,.75)'); G.ctx.restore(); for (let i = 0; i < 14; i++) dot(x + 20 + (i * 53) % 185, y + 18 + (i * 37) % 118, 6, 'rgba(120,95,30,.35)'); text(t, x + 110, y + 182, 22, WHITE, 'center', 700); };
  const intro = [
    { t: 'Acids give away a proton', p: '<p>An acid molecule has a hydrogen it can hand over to water, as H⁺ (a proton). When it does, it splits into two ions. That’s <b>ionising</b>.</p><p>The H⁺ rides on a water molecule as <b>H₃O⁺</b>. More H₃O⁺ means more acidic.</p>',
      fig: (g, c) => { head('one molecule of acid, meeting water'); const t = c % 6, e = Math.min(1, Math.max(0, (t - 1.5) / 1.6)); dot(300, 280, 62, e > 0.02 ? AN : HA); text('A', 300, 282, 44, '#10202f', 'center', 800); dot(690, 280, 62, '#4e6a80'); text('H₂O', 690, 282, 34, WHITE, 'center', 800); const x = 372 + e * 240; dot(x, 255 - Math.sin(e * 3.14) * 70, 34, GOLD); text('H⁺', x, 256 - Math.sin(e * 3.14) * 70, 25, '#10202f', 'center', 800); text(e < 1 ? (e > 0 ? 'handing over H⁺…' : 'HA: a whole acid molecule') : 'A⁻  and  H₃O⁺: it has ionised', 500, 450, 30, e < 1 ? DIM : GOLD, 'center', 700); },
      ask: ['Which particle makes a solution acidic?', ['A⁻', 'H₃O⁺', 'H₂O'], 1, 'It’s the H₃O⁺. A pH meter measures how much of it there is.'] },
    { t: 'Strong or weak: who gives up their seat?', p: '<p>Picture a train carriage where giving up your seat means giving away H⁺.</p><ul><li><b>Strong acid</b>: <b>everyone</b> stands up straight away, and nobody asks for the seat back.</li><li><b>Weak acid</b>: people stand up, but they keep sitting down again. At any moment only a few are standing.</li></ul>',
      fig: (g, c) => { head('same number of people in each carriage'); [[70, 'strong', 1], [550, 'weak', 0]].forEach(([x, t, s]) => { box(x, 90, 380, 400, 22, '#1b3045'); for (let i = 0; i < 12; i++) person(x + 65 + (i % 4) * 84, 185 + Math.floor(i / 4) * 125, s || i === Math.floor(c / 1.3) * 5 % 12, s || i === Math.floor(c / 1.3) * 5 % 12 ? GOLD : HA); text(t, x + 190, 525, 28, WHITE, 'center', 800); }); },
      ask: ['In a weak acid, are the same molecules always the ones that are split?', ['yes', 'no, they keep swapping'], 1, 'It’s an equilibrium: some split while others join back up.'] },
    { t: 'The same thing in a beaker', p: '<p>Both beakers have 75 acid molecules in the same volume of water.</p><p>In hydrochloric acid (HCl), all 75 have split. In ethanoic acid (the one in vinegar), about <b>1</b> in 75 has.</p><p>We write a strong acid with → and a weak acid with ⇌.</p>', fig: (g, c) => { const d = tick(c); head('0.10 mol/L of each'); [w1, w2].forEach(b => { b.step(d); b.draw(); }); text('hydrochloric acid', 260, 520, 24, WHITE); text('ethanoic acid', 740, 520, 24, WHITE); key([['whole molecule, HA', 'ha'], ['A⁻', AN], ['H₃O⁺', GOLD]], 585); },
      ask: ['Which beaker has the lower pH?', ['hydrochloric acid', 'ethanoic acid', 'they’re the same'], 0, 'It has far more H₃O⁺. More H₃O⁺ means a lower pH.'] },
    { t: 'Strong is not the same as concentrated', p: '<p><b>Strength</b>: what share of the molecules split. That depends on which acid it is.</p><p><b>Concentration</b>: how many acid molecules are in each litre. That depends on how much you put in.</p><p>You can have any mix of the two, just like a packed carriage of people who won’t stand up.</p>', fig: (g, c) => { const d = tick(c); grid4.forEach((b, i) => { b.step(d); b.draw(7); text(['strong and concentrated', 'strong and dilute', 'weak and concentrated', 'weak and dilute'][i], b.x + 200, b.y + 242, 23, i === 1 || i === 2 ? GOLD : WHITE, 'center', 700); }); head(''); },
      ask: ['You add a lot of water to some hydrochloric acid. It becomes…', ['a weak acid', 'a dilute strong acid', 'both weak and dilute'], 1, 'Every molecule is still split. There are just fewer of them in each litre.'] },
    { t: 'pH goes down as H₃O⁺ goes up', p: '<p>Every step of <b>1</b> on the pH scale is <b>10 times</b> more or less H₃O⁺.</p><p>So pH 2 has ten times as much H₃O⁺ as pH 3, and a hundred times as much as pH 4.</p>', fig: () => { head('lower pH, more H₃O⁺'); [[1, '0.1'], [2, '0.01'], [3, '0.001'], [4, '0.0001'], [5, '0.00001']].forEach(([p, h], i) => { const y = 80 + i * 92; box(80, y, 840, 76, 10, '#1b3045'); text('pH ' + p, 115, y + 39, 30, GOLD, 'left', 800); text(h + ' mol/L of H₃O⁺', 890, y + 39, 27, WHITE, 'right', 700); }); text('each row is ten times less than the one above', 500, 575, 23, DIM); },
      ask: ['pH goes from 3 to 5. How much H₃O⁺ is there now?', ['a hundredth as much', 'half as much', 'a hundred times more'], 0, 'Two steps, each 10 times less: 10 × 10 = 100.'] },
    { t: 'A buffer is a half-wet sponge', p: '<p>A <b>buffer</b> is a solution that hardly changes pH when you add a bit of acid or base.</p><p>Think of a sponge that’s <b>half full</b>. Spill some water and it soaks it up. Wipe the bench dry and it can let some out. A sponge that is bone dry or soaking wet can only do one of those.</p>', fig: () => { head('only the middle one can cope with both'); sponge(60, 210, 0.04, 'dry: can only soak up'); sponge(390, 210, 0.5, 'half full: can do both'); sponge(720, 210, 1, 'soaked: can only let out'); text('a buffer needs plenty of both parts', 500, 490, 28, GOLD, 'center', 700); },
      ask: ['Why does a buffer need two parts?', ['one to catch H⁺ and one to give H⁺', 'to make it twice as strong', 'so one can dissolve the other'], 0, 'One handles added acid. The other handles added base.'] },
    { t: 'The two parts: HA and A⁻', p: '<p>Mix a <b>weak acid</b> (HA) with the ion it turns into (A⁻).</p><ul><li>Add <b>acid</b>: an A⁻ <b>catches</b> the H⁺ and becomes HA.</li><li>Add <b>base</b>: an HA <b>gives</b> its H⁺ to the OH⁻, which becomes water.</li></ul><p>Either way the extra H⁺ or OH⁻ is gone, so the pH barely moves.</p>', fig: (g, c) => { head('added acid gets caught'); glass(200, 110, 600, 400, 0.85); const t = c % 5, e = Math.min(1, t / 2.2); for (let i = 0; i < 14; i++) { const x = 265 + (i % 7) * 78, y = 250 + Math.floor(i / 7) * 130, a = i % 2; if (a && !(i === 5 && e >= 1)) dot(x, y, 24, AN); else whole(x, y, 24); } if (e < 1) dot(655, 60 + e * 185, 17, GOLD); key([['HA', 'ha'], ['A⁻', AN], ['added H₃O⁺', GOLD]], 555); text(e < 1 ? 'here comes some acid…' : 'A⁻ caught it and became HA', 500, 605, 25, GOLD, 'center', 700); },
      ask: ['Which could make a buffer?', ['HCl and NaCl', 'ethanoic acid and sodium ethanoate', 'water and salt'], 1, 'A weak acid and its own A⁻. Cl⁻ won’t catch H⁺, because HCl is a strong acid.'] },
  ];
  const start = Les.tab(intro, ['Compare some acids', 'data-mode="compare"']);

  // ---- 1. compare -----------------------------------------------------------------------------------------
  const CS = [0.2, 0.1, 0.05, 0.02, 0.01, 0.001], b1 = beaker(50, 135, 400, 340, 0.88), b2 = beaker(550, 135, 400, 340, 0.88), C = [{ id: 'hcl', c: 0.1, b: b1 }, { id: 'ethanoic', c: 0.1, b: b2 }], got = {};
  const pick = (k, d) => (ACID[url.get(k)] ? url.get(k) : d); C[0].id = pick('a', 'hcl'); C[1].id = pick('b', 'ethanoic'); [['ca', 0], ['cb', 1]].forEach(([k, i]) => { if (CS.includes(+url.get(k))) C[i].c = +url.get(k); });
  const info = q => M.acid(q.id, q.c), sync = () => C.forEach(q => q.b.set(Math.max(1, Math.round(q.c * 1000)), info(q).f)); sync();
  const st = q => !!ACID[q.id].strong;
  const G1 = B.goals([
    ['same', 'Put <b>different</b> acids in the beakers at the <b>same</b> concentration, and get different pHs.', () => C[0].c === C[1].c && Math.abs(info(C[0]).pH - info(C[1]).pH) > 0.3, 'Same number of molecules, but a different share of them split.'],
    ['beat', 'Get a <b>weak</b> acid with a <b>lower</b> pH than a strong acid.', () => { const s = C.find(st), w = C.find(q => !st(q)); return s && w && info(w).pH < info(s).pH - 0.05; }, 'So “strong” doesn’t always mean a lower pH. Concentration matters too.'],
    ['three', 'Make a <b>strong</b> acid with a pH of <b>3.00</b>.', () => C.some(q => st(q) && Math.abs(info(q).pH - 3) < 0.01), '0.0010 mol/L. It’s very dilute, but every molecule is still split.'],
    ['ten', 'Get more than <b>10%</b> of a weak acid to split. (Switch on “% split”.)', () => C.some(q => !st(q) && info(q).f > 0.1), 'The more dilute a weak acid is, the bigger the share that splits. The ions are further apart, so they meet and join up less often.'],
    ['match', 'Get two acids with the <b>same pH</b> (within 0.10) from different concentrations.', () => C[0].id !== C[1].id && C[0].c !== C[1].c && Math.abs(info(C[0]).pH - info(C[1]).pH) <= 0.1, 'Same H₃O⁺, but the weaker acid needs many more molecules to make it.'],
  ], got);
  const compare = {
    draw(dt) {
      C.forEach((q, i) => {
        const a = ACID[q.id], v = info(q), x = i * 500; q.b.step(dt); q.b.draw(5.5); text(a.name, x + 60, 60, 24, WHITE, 'left', 800); text(`${conc(q.c)} mol/L`, x + 60, 94, 23, GOLD, 'left', 700); if (G.on('ph')) meter(x + 300, 45, v.pH);
        if (G.on('pct')) text(`${pct(v.f)} split`, x + 250, 503, 25, AN, 'center', 800); else text(a.strong ? `${a.f} → H⁺ + ${a.a}` : `${a.f} ⇌ H⁺ + ${a.a}`, x + 250, 503, 21, DIM);
        if (G.on('bar')) { const h = 10 ** -v.pH, L = Math.max(0, Math.min(1, (M.lg(h) + 6) / 5.4)); box(x + 60, 530, 380, 20, 6, '#1b3045'); box(x + 60, 530, Math.max(4, 380 * L), 20, 6, GOLD); text(`[H₃O⁺] = ${h >= 0.01 ? h.toFixed(3) : h.toExponential(1).replace(/e-(\d+)/, (m, d) => ' × 10⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} mol/L`, x + 250, 570, 20, WHITE); }
      });
      key([['whole molecule', 'ha'], ['negative ion', AN], ['H₃O⁺', GOLD]], 612);
    },
    side() {
      const w = C.find(q => !st(q) && q.c * 1000 * info(q).f < 0.9);
      return `<h2>Compare two acids</h2>${C.map((q, i) => `<h3>${i ? 'Right' : 'Left'} beaker</h3>${chips('acid' + i, q.id, Object.keys(ACID).map(k => [k, ACID[k].f]))}${chips('conc' + i, q.c, CS.map(c => [c, conc(c)]))}<p class="small muted">${ACID[q.id].name}: ${ACID[q.id].strong ? 'a strong acid' : `a weak acid, K<sub>a</sub> = ${ACID[q.id].Ka}`}</p>`).join('')}
        <p class="small">Each molecule in the picture stands for 0.001 mol/L.${w ? ` In this ${ACID[w.id].name}, <b>less than one</b> of the molecules drawn is split on average, so watch for one that splits now and then.` : ''}</p>${G1.html('you can tell strength and concentration apart', 'Next, make some predictions.')}${Object.keys(got).length === 5 ? row(btn('data-mode="predict"', 'Predict and test')) : ''}`;
    },
    click(d) { [0, 1].forEach(i => { if (d['acid' + i]) C[i].id = d['acid' + i]; if (d['conc' + i]) C[i].c = +d['conc' + i]; }); if (d.again) G1.reset(); else { sync(); G1.check(); } },
  };

  // ---- 2. predict and test --------------------------------------------------------------------------------
  const p1 = beaker(60, 130, 380, 330, 0.86), p2 = beaker(560, 130, 380, 330, 0.86);
  const names = (a, b) => { text(a, 250, 85, 24, WHITE, 'center', 800); text(b, 750, 85, 24, WHITE, 'center', 800); };
  let pc = 0; const pd = s => { const d = Math.min(0.05, Math.max(0, s.clock - pc)); pc = s.clock; return d; };
  const both = (s, r) => { const d = pd(s); [p1, p2].forEach(b => { b.step(d); b.draw(r); }); };
  const mm = (x, s, p, q) => meter(x, 480, s.over ? q : s.on && s.p > 0.35 ? p + (q - p) * Math.min(1, (s.p - 0.35) / 0.5) : p), note = (t, s) => { if (s.over) text(t, 500, 600, 25, GOLD, 'center', 700); };
  const eth = c => M.acid('ethanoic', c).pH, set2 = (a, b, c, d) => () => { p1.level = p2.level = 0.86; p1.set(a, b); p2.set(c, d); };
  const ease = (s, a, b) => { const t = s.over ? 1 : s.on ? s.p : 0; return a + (b - a) * t; };
  function bubbles(x, w, rate, s, seed) { const t = s.on ? s.p : 0; if (!s.on) return; for (let i = 0; i < 26 * rate; i++) { const f = (t * 9 + i * 0.137 + seed) % 1; dot(x + 40 + (i * 61.7) % (w - 80), 450 - f * 270, 4 + (i % 3), 'rgba(230,245,255,.55)'); } }
  const gasBar = (x, v) => { box(x, 500, 380, 26, 8, '#1b3045'); box(x, 500, Math.max(4, 340 * v), 26, 8, '#cfe8f5'); text(`${(31 * v).toFixed(0)} mL of hydrogen`, x + 190, 550, 23, WHITE); };
  const STRONG2 = 'hydrochloric acid', WEAK2 = 'ethanoic acid';
  const predict = P.predict({
    title: 'Predict and test', done: ['you have tested six ideas about acids', 'Next, build a buffer and try to break it.'], next: ['Try the buffer', 'buffer'],
    rounds: [
      { title: 'Same concentration', setup: set2(100, 1, 100, 0.0134), secs: 4, go: 'Dip in the pH probes', intro: 'Hydrochloric acid is strong and ethanoic acid is weak. Both beakers are 0.10 mol/L.', ask: 'which one has the lower pH?', options: [['hcl', STRONG2], ['same', 'the same, they’re both 0.10 mol/L'], ['eth', WEAK2]], right: 'hcl', draw(g, s) { both(s, 5.5); names(STRONG2, WEAK2); const r = s.over || s.p > 0.4; meter(175, 480, r ? 1 : null); meter(675, 480, r ? eth(0.1) : null); note('0.10 mol/L of H₃O⁺ against 0.0013', s); }, saw: 'HCl read 1.00 and ethanoic acid read 2.88.',
        why: [['m', 'HCl has more acid molecules in it', 'Both have the same number of acid molecules in each litre. Count them if you like.'], ['s', 'all of the HCl has split, but only about 1 in 75 of the ethanoic acid', ''], ['h', 'ethanoic acid has no H⁺ to give', 'It does, but it holds on to it more tightly.']], whyRight: 's', because: 'Same concentration, different strength. pH only measures the H₃O⁺ that’s there right now.' },
      { title: 'Ten times more dilute', setup: set2(100, 1, 100, 0.0134), secs: 7, go: 'Dilute both', intro: 'You dilute both acids from 0.10 to 0.010 mol/L. The pH of hydrochloric acid goes up by <b>1.00</b>.', ask: 'the pH of ethanoic acid goes up by…', options: [['less', 'less than 1'], ['same', 'exactly 1'], ['more', 'more than 1']], right: 'less', draw(g, s) { const k = s.over || s.p > 0.5; if (s.on || s.over) { p1.set(k ? 10 : 100, 1); p2.set(k ? 10 : 100, k ? 0.0415 : 0.0134); } both(s, 5.5); names(STRONG2, WEAK2); mm(175, s, 1, 2); mm(675, s, eth(0.1), eth(0.01)); note('up by 1.00 on the left, but only 0.49 on the right', s); }, saw: 'Hydrochloric acid went from 1.00 to 2.00. Ethanoic acid only went from 2.88 to 3.38.',
        why: [['b', 'a bigger share of the ethanoic acid split', ''], ['c', 'ethanoic acid doesn’t mix with water', 'It mixes very well. Vinegar is ethanoic acid in water.'], ['d', 'the ethanoic acid wasn’t diluted as much', 'Both were diluted 10 times.']], whyRight: 'b', because: 'Adding water shifts the equilibrium towards the ions (Le Chatelier), so the share that splits goes from 1.3% to 4.2%. That makes up for some of the dilution. HCl has no whole molecules left to split.' },
      { title: 'How much base to neutralise them?', setup: set2(100, 1, 100, 0.0134), secs: 8, go: 'Add the NaOH', intro: 'You have 25 mL of each acid, both 0.10 mol/L. You add sodium hydroxide (NaOH) until each one is just neutralised.', ask: 'which one needs more NaOH?', options: [['hcl', STRONG2 + ', because it’s stronger'], ['same', 'they need the same amount'], ['eth', WEAK2]], right: 'same', draw(g, s) { const v = ease(s, 0, 25), n = Math.round(v * 4); if (s.on && s.p < 0.02) { p1.set(100, 1); p2.set(100, 0.0134); } p1.spend(n); p2.spend(n); both(s, 5.5); names(STRONG2, WEAK2); [60, 560].forEach(x => { box(x, 490, 380, 26, 8, '#1b3045'); box(x, 490, Math.max(3, 380 * v / 25), 26, 8, OHC); text(`${v.toFixed(1)} mL of NaOH added`, x + 190, 540, 22, WHITE); }); note('every molecule gives up its H⁺ in the end, leaving A⁻', s); }, saw: 'Both needed 25 mL.',
        why: [['a', 'NaOH takes the H⁺ away, so more molecules keep splitting until none are left', ''], ['p', 'they had the same pH', 'They didn’t: 1.00 and 2.88.'], ['w', 'NaOH only reacts with the ones already split', 'Then the ethanoic acid would need about 75 times less. It needed the same.']], whyRight: 'a', because: 'OH⁻ removes H₃O⁺, so the weak acid’s equilibrium keeps shifting to make more. All 100 molecules get used. The amount of base depends on <b>moles</b> of acid, not on strength.' },
      { title: 'Magnesium in acid', setup: set2(100, 1, 100, 0.0134), secs: 10, go: 'Drop in the magnesium', intro: 'You drop the same large piece of magnesium into 25 mL of each acid, both 0.10 mol/L, and collect the hydrogen. There is more than enough magnesium. HCl fizzes much <b>faster</b>.', ask: 'when all the fizzing has stopped, which made more hydrogen?', options: [['hcl', STRONG2], ['same', 'they made the same amount'], ['eth', WEAK2]], right: 'same', draw(g, s) { const t = s.over ? 1 : s.on ? s.p : 0, a = Math.min(1, 1 - Math.exp(-t * 14)), b = t >= 1 ? 1 : (1 - Math.exp(-t * 3.2)) / (1 - Math.exp(-3.2)); if (s.on && s.p < 0.02) { p1.set(100, 1); p2.set(100, 0.0134); } p1.spend(Math.round(100 * a)); p2.spend(Math.round(100 * b)); both(s, 5.5); [240, 740].forEach(x => box(x - 60, 440, 140, 12, 3, '#c9ccd2')); bubbles(60, 380, 1 - a, s, 0.1); bubbles(560, 380, (1 - b) * 0.45, s, 0.4); names(STRONG2, WEAK2); gasBar(60, a); gasBar(560, b); note('fast or slow, the same total', s); }, saw: 'HCl finished first, but both ended with the same volume of gas.',
        why: [['f', 'the magnesium was the same size', 'There was plenty left over in both. The acid ran out.'], ['m', 'both had the same moles of acid, and it all reacted in the end', ''], ['h', 'they had the same amount of H₃O⁺ at the start', 'HCl had 75 times more at the start. That’s why it was faster.']], whyRight: 'm', because: 'The H₃O⁺ there right now sets the <b>speed</b>. The total moles of acid set how much is made <b>in the end</b>.' },
      { title: 'Add some A⁻', setup: set2(100, 0.0134, 100, 0.0134), secs: 7, go: 'Stir in the solids', intro: 'Two beakers of ethanoic acid, 0.10 mol/L. Into the left one you stir <b>sodium chloride</b>. Into the right one you stir <b>sodium ethanoate</b>, which is full of CH₃COO⁻ ions.', ask: 'what happens to the pH on the right?', options: [['up', 'it goes up'], ['same', 'it stays the same'], ['down', 'it goes down']], right: 'up', draw(g, s) { const k = s.over || (s.on && s.p > 0.45); if (k) p2.set(100, 0.0002); both(s, 5.5); if (k) for (let i = 0; i < 100; i++) [80, 580].forEach((x, j) => dot(x + (i * 97.3 + G.clock * 9 * (i % 3 ? 1 : -1) + 9000) % 340, 200 + (i * 61.7 + G.clock * 7) % 245, 5.5, j ? AN : '#9be8a0')); names('+ sodium chloride', '+ sodium ethanoate'); mm(175, s, eth(0.1), eth(0.1)); mm(675, s, eth(0.1), 4.74); note('the extra A⁻ mopped up H₃O⁺', s); }, saw: 'The left stayed at 2.88. The right went up to 4.74.',
        why: [['b', 'sodium ions are basic', 'There was the same amount of sodium on the left, and nothing changed there.'], ['c', 'the extra CH₃COO⁻ joined up with H₃O⁺, making whole molecules', ''], ['w', 'it was diluted', 'You added solid, so the volume hardly changed.']], whyRight: 'c', because: 'Extra A⁻ pushes the equilibrium back towards whole molecules. You now have plenty of HA <b>and</b> plenty of A⁻. You’ve just made a buffer.' },
      { title: 'Would HCl and NaCl work too?', setup: () => { p1.level = p2.level = 0.86; p1.set(0, 0); p2.set(0, 0); }, secs: 7, go: 'Add 2 mL of acid to both', intro: 'The left beaker is a buffer of ethanoic acid and ethanoate ions, pH 4.74. The right one has the same amount of <b>sodium chloride</b>, with a trace of HCl to make it pH 4.74 too. You add 2 mL of 1.0 mol/L HCl to 100 mL of each.', ask: 'does the sodium chloride solution hold its pH?', options: [['yes', 'yes, both hold'], ['no', 'no, its pH drops a lot']], right: 'no', draw(g, s) { both(s); const m = (i, x) => [x + 40 + (i * 0.7549 % 1) * 300 + 8 * Math.sin(G.clock * 0.9 + i), 205 + (i * 0.5698 % 1) * 230 + 8 * Math.cos(G.clock * 0.7 + i * 2)], k = s.over || s.p > 0.45, f = s.on ? Math.min(1, s.p / 0.45) : 0; for (let i = 1; i <= 20; i++) { const q = m(i, 60), r = m(i, 560); if (i % 2 || (k && i <= 4)) whole(...q, 11); else dot(...q, 11, AN); if (i % 2) dot(...r, 11, '#9be8a0'); } if (f && !k) [0, 40].forEach(o => { dot(230 + o, 60 + f * 190, 9, GOLD); dot(730 + o, 60 + f * 190, 9, GOLD); }); if (k) [31, 32].forEach(i => dot(...m(i, 560), 10, GOLD)); names('ethanoic acid + ethanoate', 'sodium chloride'); mm(175, s, 4.74, M.buffer('ethanoic', 0.1, 2).pH); mm(675, s, 4.74, 1.71); note('Cl⁻ lets the H₃O⁺ swim free', s); }, saw: 'The buffer went to 4.57. The sodium chloride solution crashed to 1.71.',
        why: [['n', 'Cl⁻ won’t catch H⁺, because HCl is a strong acid', ''], ['s', 'salt water is neutral', 'It started at 4.74, just like the other one. Think about what could catch the added H⁺.'], ['l', 'there wasn’t enough NaCl', 'Try it with 100 times more and it would still crash.']], whyRight: 'n', because: 'HCl gives up its H⁺ and never takes it back, so Cl⁻ can’t catch any. A buffer needs a <b>weak</b> acid and its A⁻.' },
    ],
  });

  // ---- 3. buffer bench ------------------------------------------------------------------------------------
  const BC = [[0.05, '0.050'], [0.1, '0.10'], [0.2, '0.20']], S = { id: BUFFER[url.get('pair')] ? url.get('pair') : 'ethanoic', c: 0.1, add: 0, ps: [], ws: [], fly: [], log: [[0, 7, 0]], seen: {} }, gotB = {};
  const bufN = () => Math.round(S.c * 100), now = () => M.buffer(S.id, S.c, S.add), base = () => M.buffer(S.id, S.c, 0).pH;
  const spot = (x, w) => ({ x: rnd(x + 24, x + w - 24), y: rnd(250, 442), a: rnd(0, 6.28), v: rnd(12, 26) }), BX = [30, 230], WX = BX;
  function resetB() { S.add = 0; S.ps = []; S.ws = []; S.fly = []; const n = bufN(); for (let i = 0; i < 2 * n; i++) S.ps.push({ ...spot(330, 260), k: i < n ? 'ha' : 'a' }); }
  resetB();
  // one dot is 1 mmol: added H3O+ is caught by A−, added OH− takes H+ from HA, and any left over swims free
  const target = () => { const b = now(); return b; };
  function settleB() {                                       // make the dots agree with the sums once the drops have landed
    const b = target(), a = Math.round(b.a), f = Math.round(b.free) * Math.sign(S.add); let k = S.ps.filter(p => p.k === 'a').length;
    S.ps.forEach(p => { if (k > a && p.k === 'a') { p.k = 'ha'; p.glow = 1; k--; } else if (k < a && p.k === 'ha') { p.k = 'a'; p.glow = 1; k++; } });
    const free = (list, n, x, w) => { const t = n > 0 ? 'h' : 'o'; let l = list.filter(p => p.k === 'ha' || p.k === 'a' || p.k === t); let m = l.filter(p => p.k === t).length; while (m < Math.abs(n)) { l.push({ ...spot(x, w), y: rnd(255, 330), v: rnd(36, 58), k: t }); m++; } while (m > Math.abs(n)) { l.splice(l.findIndex(p => p.k === t), 1); m--; } return l; };
    S.ps = free(S.ps, f, 330, 260); S.ws = free(S.ws, S.add, 30, 230);
  }
  const drift = (p, x, w, dt) => { p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt; if (p.x < x + 22) { p.x = x + 22; p.a = 0; } if (p.x > x + w - 22) { p.x = x + w - 22; p.a = 3.14; } if (p.y < 246) { p.y = 246; p.a = 1.57; } if (p.y > 444) { p.y = 444; p.a = -1.57; } if (Math.random() < dt) p.a += rnd(-0.8, 0.8); p.glow = Math.max(0, (p.glow || 0) - dt); };
  const crash = () => Math.abs(now().pH - base());
  const G3 = B.goals([
    ['hold', 'Add <b>2 mL of acid</b>, and watch how differently the two beakers respond.', () => S.add === 2, 'Water fell from pH 7 to under 2. The buffer moved by less than 0.2.'],
    ['base', 'Now show that it can handle <b>2 mL of base</b> too.', () => S.add === -2, 'This time HA gave its H⁺ to the OH⁻.'],
    ['break', '<b>Break</b> the buffer: push its pH more than 2 away from where it started.', () => crash() > 2, 'One of the two parts ran out. After that it’s no better than water.'],
    ['seven', 'Choose a buffer that holds its pH near <b>7</b>, like blood does, and add some acid to it.', () => S.id === 'phosphate' && S.add > 0 && crash() < 1, 'Each pair holds near its own pKₐ. For H₂PO₄⁻ that’s 7.21.'],
    ['cap', 'Find a buffer that can take <b>10 mL of acid</b> and move by less than 0.5.', () => S.add >= 10 && crash() < 0.5, 'More concentrated means more of both parts: a bigger sponge.'],
  ], gotB);
  const bufferMode = {
    draw(dt) {
      const u = BUFFER[S.id], b = now();
      S.fly = S.fly.filter(f => { f.t += dt; if (f.t >= 0.75) { if (!f.done) { settleB(); f.done = 1; } return false; } return true; });
      glass(30, 180, 230, 280, 0.78); glass(330, 180, 260, 280, 0.78); text('water', 145, 60, 24, WHITE, 'center', 800); text('buffer', 460, 60, 24, WHITE, 'center', 800);
      if (G.on('ph')) { const wait = S.fly.length && S.prev; meter(70, 84, wait ? S.prev[0] : M.water(S.add), { col: '#9fd8ff' }); meter(385, 84, wait ? S.prev[1] : b.pH); }
      const part = p => { if (p.glow) dot(p.x, p.y, 17, `rgba(255,209,102,${0.5 * p.glow})`); if (p.k === 'ha') whole(p.x, p.y, 9); else dot(p.x, p.y, p.k === 'a' ? 9 : 8, p.k === 'a' ? AN : p.k === 'h' ? GOLD : OHC); };
      S.ps.forEach(p => { drift(p, 330, 260, dt); part(p); }); S.ws.forEach(p => { drift(p, 30, 230, dt); part(p); });
      S.fly.forEach(f => { for (let i = 0; i < Math.min(3, f.n); i++) [145, 460].forEach(x => { const y = 160 + Math.max(0, f.t - i * 0.08) * 170; dot(x + (i - 1) * 16, y, 8, f.s > 0 ? GOLD : OHC); }); });
      if (G.on('bar')) { const m = 2 * bufN(), X = 330, w = 260; [['HA', b.ha, HA], ['A⁻', b.a, AN]].forEach(([t, v, c], i) => { const y = 480 + i * 34; text(t, X - 12, y + 12, 21, WHITE, 'right', 800); box(X, y, w, 24, 6, '#1b3045'); box(X, y, Math.max(2, w * v / m), 24, 6, c); text(v.toFixed(0) + ' mmol', X + w - 8, y + 13, 17, WHITE, 'right', 700); }); } else text(`${u.ha}  and  ${u.a}`, 460, 495, 20, DIM);
      if (G.on('graph')) {
        const pts = []; for (let v = -20; v <= 20; v += 0.5) pts.push([v, M.buffer(S.id, S.c, v).pH]); const wt = []; for (let v = -20; v <= 20; v += 0.25) wt.push([v, M.water(v)]);
        const lo = Math.min(S.lo || 0, S.add), hi = Math.max(S.hi || 0, S.add), cut = l => l.filter(p => p[0] >= lo && p[0] <= hi);
        const g = B.graph({ x: 625, y: 60, w: 360, h: 440, title: '        pH as you add acid or base', xmin: -20, xmax: 20, ymin: 0, ymax: 14, ticks: false, xlabel: '← mL of base        mL of acid →', series: [{ pts: cut(wt), colour: '#9fd8ff', width: 3, dash: [7, 6] }, { pts: cut(pts), colour: UP, width: 5 }] });
        [0, 7, 14].forEach(v => text(v, g.X(-20) - 9, g.Y(v), 15, DIM, 'right')); [-10, 0, 10].forEach(v => text(Math.abs(v), g.X(v), g.Y(0) + 13, 14, DIM)); dot(g.X(S.add), g.Y(M.water(S.add)), 6, '#9fd8ff'); dot(g.X(S.add), g.Y(b.pH), 8, UP); text('buffer', 720, 525, 18, UP, 'center', 700); text('water', 880, 525, 18, '#9fd8ff', 'center', 700);
      }
      key([['HA', 'ha'], ['A⁻', AN], ['spare H₃O⁺', GOLD], ['spare OH⁻', OHC]], 612); text(S.add ? `${Math.abs(S.add)} mL of ${S.add > 0 ? 'acid' : 'base'} added to each` : 'nothing added yet', 500, 578, 21, GOLD, 'center', 700);
    },
    side() {
      const u = BUFFER[S.id], b = now(), over = b.free > 0.5, off = Math.abs(S.add) >= 20;
      let t = !S.add ? 'Add some acid or base. The same amount goes into both beakers.' : over ? `All the ${S.add > 0 ? u.a : u.ha} has been used up. There’s nothing left to ${S.add > 0 ? 'catch the H₃O⁺' : 'react with the OH⁻'}, so the buffer is <b>broken</b>.` : S.add > 0 ? `${u.a} caught the added H⁺ and became ${u.ha}. There’s still ${b.a.toFixed(0)} mmol of it left.` : `${u.ha} gave its H⁺ to the added OH⁻ and became ${u.a}. There’s still ${b.ha.toFixed(0)} mmol of it left.`;
      return `<h2>Buffer against water</h2><p class="small">Each beaker holds 100 mL. The drops are 1.0 mol/L HCl or NaOH.</p>${row(btn('data-drop="1"', '+1 mL acid', false, off && S.add > 0), btn('data-drop="5"', '+5 mL acid', false, S.add > 15))}${row(btn('data-drop="-1"', '+1 mL base', true, off && S.add < 0), btn('data-drop="-5"', '+5 mL base', true, S.add < -15), btn('data-fresh="1"', 'Fresh beakers', true))}${fb('info', t)}
        <h3>Which pair?</h3>${chips('pair', S.id, Object.keys(BUFFER).map(k => [k, `${BUFFER[k].ha} / ${BUFFER[k].a}`]), { stack: true })}<h3>How concentrated? (mol/L of each part)</h3>${chips('bc', S.c, BC)}
        ${G3.html('you know what a buffer can do, and where it stops', 'Next, take some readings in the virtual prac.')}${Object.keys(gotB).length === 5 ? row(btn('data-mode="prac"', 'Virtual prac')) : ''}`;
    },
    click(d) {
      if (d.pair) { S.id = d.pair; resetB(); S.lo = S.hi = 0; } if (d.bc) { S.c = +d.bc; resetB(); S.lo = S.hi = 0; } if (d.fresh) { resetB(); S.lo = S.hi = 0; }
      if (d.drop) { S.fly.forEach(() => settleB()); S.fly = []; S.prev = [M.water(S.add), now().pH]; const n = +d.drop; S.add = Math.max(-20, Math.min(20, S.add + n)); S.lo = Math.min(S.lo || 0, S.add); S.hi = Math.max(S.hi || 0, S.add); S.fly.push({ t: 0, s: n, n: Math.abs(n) }); G3.check(); }
      if (d.again) G3.reset();
    },
  };

  // ---- 4. virtual prac ------------------------------------------------------------------------------------
  // a real probe wobbles a little, so repeat readings differ in the second decimal place
  const Pr = { part: ['A', 'B', 'C'].includes((url.get('part') || '').toUpperCase()) ? url.get('part').toUpperCase() : 'A', a: { id: null, got: {} }, b: { v: 0, got: {}, ka: ['', ''], msg: '', ok: false }, c: { which: 'water', add: 0, got: {} }, t: 9 };
  const wob = () => rnd(-0.02, 0.02), TINT = '#8fb7d6';
  const Cs = [['water', 'distilled water'], ['buffer', 'buffer']], cpH = (w, v) => (w === 'water' ? M.water(v * 0.1, 50) : M.buffer('ethanoic', 0.05, v * 0.1, 50).pH);
  const reading = () => (Pr.part === 'A' ? Pr.a.got[Pr.a.id] : Pr.part === 'B' ? Pr.b.got[Pr.b.v] : Pr.c.got[Pr.c.which + Pr.c.add]);
  function kaCheck() {
    const b = Pr.b, r0 = b.got[0], r1 = b.got[12.5], v = b.ka.map(t => { const s = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).replace(/[−–⁻]/g, '-').replace(/\s/g, '').replace(/[x×*]?10\^?\(?(-\d+)\)?$/i, 'e$1').replace(/^e/, '1e'); return s && Number.isFinite(+s) ? +s : null; });
    if (v[0] === null || v[1] === null) return 'Type both values. You can write them like 1.8e-5 or 1.8 x 10^-5.';
    const h = 10 ** -r0, w = [h * h / 0.1, 10 ** -r1], ok = (x, y) => Math.abs(x / y - 1) < 0.08; if (ok(v[0], h)) return 'Method 1: that’s [H₃O⁺]. For Kₐ, square it and divide by 0.10.'; if (!ok(v[0], w[0])) return `Method 1: [H₃O⁺] = 10 to the power of −${r0.toFixed(2)}. Then Kₐ = [H₃O⁺]² ÷ 0.10.`; if (!ok(v[1], w[1])) return `Method 2: when it’s half neutralised, pH = pKₐ. So Kₐ = 10 to the power of −${r1.toFixed(2)}.`; return '';
  }
  const prac = {
    draw(dt) {
      Pr.t += dt; const r = reading(), dip = Math.min(1, Pr.t / 0.7), show = r !== undefined && Pr.t > 0.9, id = Pr.part === 'A' ? Pr.a.id : 1, nm = Pr.part === 'A' ? (M.SOLN.find(s => s.id === Pr.a.id) || { name: 'choose a solution' }).name : Pr.part === 'B' ? 'ethanoic acid' : Cs.find(x => x[0] === Pr.c.which)[1];
      head({ A: 'Part A: the same concentration, 0.10 mol/L', B: 'Part B: finding Ka for ethanoic acid', C: 'Part C: testing a buffer' }[Pr.part]);
      const vol = Pr.part === 'B' ? Pr.b.v : 0, lev = Pr.part === 'B' ? 0.36 + vol * 0.011 : 0.6; glass(330, 230, 340, 300, lev); if (id) box(334, 230 + 300 * (1 - lev), 332, 300 * lev - 4, 10, TINT + '22');
      if (id) text(nm, 500, 565, 27, WHITE, 'center', 800); else text(nm, 500, 565, 24, DIM);
      if (Pr.part === 'B') text(`25.0 mL of 0.10 mol/L acid + ${vol.toFixed(1)} mL of 0.10 mol/L NaOH`, 500, 603, 22, DIM); if (Pr.part === 'C') text(Pr.c.add ? `50 mL + ${Math.abs(Pr.c.add).toFixed(1)} mL of 0.10 mol/L ${Pr.c.add > 0 ? 'HCl' : 'NaOH'}` : '50 mL, nothing added', 500, 603, 22, DIM);
      const y = r !== undefined ? 90 + 190 * (dip * (2 - dip)) : 90; line([[560, y], [620, 60], [780, 130]], '#3d5266', 5); box(546, y, 28, 170, 12, '#d7dee6'); box(551, y + 140, 18, 42, 9, '#7fc4e8'); box(760, 100, 210, 130, 16, '#22384d'); meter(790, 134, show ? r : null);
    },
    side() {
      let h = `<h2>Virtual prac</h2>${chips('part', Pr.part, [['A', 'A: ten solutions'], ['B', 'B: find Kₐ'], ['C', 'C: test a buffer']])}`; const f = v => (v === undefined ? '' : v.toFixed(2));
      if (Pr.part === 'A') {
        h += `<p class="small">Dip the pH probe in each one and copy the readings into your table. Before each reading, guess: well below 7, near 7, or well above?</p>${chips('soln', Pr.a.id, M.SOLN.map(s => [s.id, s.name]))}<div class="scroll"><table class="t"><tr><th>Solution (0.10 mol/L)</th><th>pH</th></tr>${M.SOLN.map(s => `<tr><td>${s.name}</td><td>${f(Pr.a.got[s.id])}</td></tr>`).join('')}</table></div>`;
        if (Object.keys(Pr.a.got).length === 10) h += `<div class="done"><h3>All ten measured</h3><p>Now sort them: strong acids, weak acids, salts, weak bases, strong bases. Why do four salts have four different pHs?</p></div>`;
      } else if (Pr.part === 'B') {
        const b = Pr.b, ready = b.got[0] !== undefined && b.got[12.5] !== undefined;
        h += `<p class="small"><b>Method 1:</b> measure the acid by itself.<br><b>Method 2:</b> add NaOH until exactly <b>half</b> of the acid is neutralised, then measure again. 25.0 mL of NaOH would neutralise all of it, so how much is half?</p>${B.slide('naoh', 'NaOH added', b.v, 0, 25, 0.5, ' mL', b.v.toFixed(1) + ' mL')}${row(btn('data-read="1"', 'Take a reading'))}<div class="scroll"><table class="t"><tr><th>NaOH added (mL)</th><th>pH</th></tr>${Object.keys(b.got).map(Number).sort((x, y) => x - y).map(v => `<tr><td>${v.toFixed(1)}</td><td>${f(b.got[v])}</td></tr>`).join('') || '<tr><td colspan="2">no readings yet</td></tr>'}</table></div>`;
        if (ready) h += `<h3>Work out K<sub>a</sub> both ways</h3>${[0, 1].map(i => `<div class="field"><label for="ka${i}">Method ${i + 1}: K<sub>a</sub> =</label> <input id="ka${i}" autocomplete="off" spellcheck="false" value="${b.ka[i].replace(/"/g, '')}"></div>`).join('')}${b.msg ? fb('bad', b.msg) : ''}${b.ok ? fb('good', 'Both are close to the data-book value, 1.8 × 10⁻⁵. They won’t match exactly, because each pH reading could be out by 0.02. Which method would still work if you didn’t know the acid’s concentration?') : row(btn('data-ka="1"', 'Check'))}`;
        else if (Object.keys(b.got).length) h += `<p class="small muted">${b.got[0] === undefined ? 'You still need the acid by itself (0.0 mL).' : 'You still need the reading at the half-way point.'}</p>`;
      } else {
        const c = Pr.c, V = [0, 1, 2, -1, -2];
        h += `<p class="small">The buffer is 50 mL of 0.10 mol/L ethanoic acid mixed with 50 mL of 0.10 mol/L sodium ethanoate. You test 50 mL of it, and 50 mL of water. Each test starts with a fresh sample.</p>${chips('which', c.which, Cs)}${chips('cadd', c.add, [[0, 'nothing'], [1, '1.0 mL HCl'], [2, '2.0 mL HCl'], [-1, '1.0 mL NaOH'], [-2, '2.0 mL NaOH']])}${row(btn('data-read="1"', 'Take a reading'))}<div class="scroll"><table class="t"><tr><th>Added</th><th>water</th><th>buffer</th></tr>${V.map(v => `<tr><td>${v ? `${Math.abs(v).toFixed(1)} mL ${v > 0 ? 'HCl' : 'NaOH'}` : 'nothing'}</td><td>${f(c.got['water' + v])}</td><td>${f(c.got['buffer' + v])}</td></tr>`).join('')}</table></div>`;
        if (Object.keys(c.got).length === 10) h += `<div class="done"><h3>All ten readings taken</h3><p>How far did each one move from where it started? Write an equation for what the ethanoate ions did, and another for the ethanoic acid.</p></div>${row(btn('data-mode="buffer"', 'See it happen with particles', true))}`;
      }
      return h + '<p class="small muted">These readings come from a model, not from a real experiment, so don’t report them as your own prac results. Real distilled water usually reads a bit below 7, because carbon dioxide from the air dissolves in it.</p>';
    },
    input(el) { if (el.id === 'naoh') { Pr.b.v = +el.value; B.label('naoh', Pr.b.v.toFixed(1) + ' mL'); Pr.t = 9; } if (/^ka\d$/.test(el.id)) Pr.b.ka[+el.id[2]] = el.value; },
    click(d) {
      if (d.part) { Pr.part = d.part; Pr.t = 9; } if (d.soln) { Pr.a.id = d.soln; Pr.a.got[d.soln] = M.SOLN.find(s => s.id === d.soln).pH + wob(); Pr.t = 0; } if (d.which) Pr.c.which = d.which; if (d.cadd !== undefined) Pr.c.add = +d.cadd;
      if (d.read) { if (Pr.part === 'B') { Pr.b.got[Pr.b.v] = +(M.partB(Pr.b.v) + wob()).toFixed(2); Pr.b.ok = false; Pr.b.msg = ''; } else Pr.c.got[Pr.c.which + Pr.c.add] = cpH(Pr.c.which, Pr.c.add) + wob(); Pr.t = 0; } if (d.ka) { Pr.b.msg = kaCheck(); Pr.b.ok = !Pr.b.msg; }
    },
  };

  G.start({ modes: { start, compare, predict, buffer: bufferMode, prac } });
  G.started = true;
})();
