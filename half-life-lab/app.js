// Half-life Lab: the page. Walkthrough, coin shaking, predict and test, calculations, choosing an isotope.
(function () {
  'use strict';
  const M = window.HalfLifeModel, G = window.Stage, { chips, fb, btn, row } = window.Poe, { text, line, box, dot } = G;
  const LIVE = '#ff7d6b', DEAD = '#5d6f80', GOLD = '#ffd166', PALE = '#cfe3ef';

  // ---- pictures ----------------------------------------------------------------------------
  function atom(x, y, r, dead, flash) {
    if (flash > 0) { G.ctx.globalAlpha = flash * 0.7; G.ctx.strokeStyle = GOLD; G.ctx.lineWidth = 3; G.ctx.beginPath(); G.ctx.arc(x, y, r + (1 - flash) * r * 1.6, 0, 7); G.ctx.stroke(); G.ctx.globalAlpha = 1; }
    dot(x, y, r, dead ? DEAD : LIVE); if (r > 8) dot(x - r * 0.3, y - r * 0.3, r * 0.28, 'rgba(255,255,255,.3)');
  }
  function coin(x, y, r, heads, squash) {
    const c = G.ctx; c.save(); c.translate(x, y); c.scale(1, Math.max(0.12, squash)); dot(0, 0, r, heads ? '#8493a0' : '#e8b64c'); c.beginPath(); c.arc(0, 0, r * 0.76, 0, 7); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; c.stroke();
    if (squash > 0.6) text(heads ? 'H' : 'T', 0, 1, r, heads ? '#22303c' : '#5a3d05', 'center', 800); c.restore();
  }
  // Axes plus whatever lines are given. o: { x, y, w, h, title, xname, xmax, xstep, ymax, series: [{ pts, colour, dash, dots }], guide: [x, y] }
  function graph(o) {
    box(o.x, o.y, o.w, o.h, 12, '#1a2f43');
    const l = o.x + 62, r = o.x + o.w - 20, t = o.y + 46, b = o.y + o.h - 54, X = v => l + (r - l) * v / o.xmax, Y = v => b - (b - t) * v / o.ymax;
    text(o.title, o.x + 16, o.y + 22, 17, GOLD, 'left', 700); text(o.xname, (l + r) / 2, o.y + o.h - 16, 16, PALE);
    for (let i = 0; i <= 4; i++) { const v = o.ymax * i / 4; line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.14)', 1); text(String(v), l - 8, Y(v), 15, PALE, 'right'); }
    for (let v = 0; v <= o.xmax + 1e-9; v += o.xstep) { line([[X(v), t], [X(v), b]], 'rgba(255,255,255,.10)', 1); text(String(+v.toFixed(1)), X(v), b + 16, 15, PALE); }
    line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    o.series.forEach(s => { const p = s.pts.map(([a, c]) => [X(a), Y(c)]); if (p.length > 1) line(p, s.colour, s.dots ? 2.5 : 3.5, s.dash); if (s.dots) p.forEach(q => dot(q[0], q[1], 5, s.colour)); });
    if (o.guide) line([[l, Y(o.guide[1])], [X(o.guide[0]), Y(o.guide[1])], [X(o.guide[0]), b]], GOLD, 3, [8, 6]);
  }
  const curvePts = (n0, half, max) => Array.from({ length: 61 }, (_, i) => [max * i / 60, M.left(n0, max * i / 60, half)]);
  // Boxes that halve: 80 g -> 40 g -> 20 g
  function chain(q, solved, y) {
    const n = q.steps.length, w = Math.min(190, 860 / n - 40), gap = (900 - n * w) / Math.max(1, n - 1), x0 = 50, unit = v => q.qUnit === '%' ? `${v}%` : `${v} ${q.qUnit === 'counts/s' ? '' : q.qUnit}`;
    q.steps.forEach((v, i) => { const x = x0 + i * (w + gap), last = i === n - 1, hideQ = !solved && ((q.hide === 'amount' && i > 0)), hideT = !solved && i > 0 && (q.hide !== 'amount' || !last);
      box(x, y, w, 110, 14, last ? '#2f6f8f' : '#24384c'); text(hideQ ? '?' : unit(v), x + w / 2, y + 55, 28, hideQ ? GOLD : '#fff', 'center', 800);
      text(hideT ? '?' : `${M.fmt(i * q.half)} ${q.tUnit}`, x + w / 2, y + 140, 20, hideT ? GOLD : PALE, 'center', 700);
      if (i) { const m = x - gap / 2; text('÷ 2', m, y + 34, 18, GOLD, 'center', 800); line([[x - gap + 6, y + 58], [x - 10, y + 58]], GOLD, 3); line([[x - 18, y + 50], [x - 9, y + 58], [x - 18, y + 66]], GOLD, 3); } });
  }
  const CROWD = M.sample(100, (() => { let a = 5; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })());
  function crowd(lives, t, x, y, cols, gap, r) { lives.forEach((l, i) => atom(x + (i % cols) * gap, y + Math.floor(i / cols) * gap, r, l <= t, l <= t ? Math.max(0, 1 - (t - l) * 4) : 0)); return M.remaining(lives, t); }
  
  // ---- Start here --------------------------------------------------------------------------
  const intro = [
    { t: 'Some atoms are unstable', p: '<p>The middle of an atom is its <b>nucleus</b>. In some atoms the nucleus is <b>unstable</b>. One day it gives out radiation and changes into a different kind of atom.</p><p>We say the atom has <b>decayed</b>. Each atom does this only once.</p>',
      fig(g, t) { const u = (t % 6) / 6, gone = u > 0.5; atom(500, 270, 90, gone, gone ? Math.max(0, 1 - (u - 0.5) * 4) : 0); if (gone) { const x = 590 + (u - 0.5) * 700; if (x < 960) { dot(x, 270 - (x - 590) * 0.3, 12, GOLD); if (G.on('labels')) text('radiation', x, 240 - (x - 590) * 0.3, 20, GOLD); } } text(gone ? 'decayed: now a different atom' : 'unstable (radioactive) atom', 500, 420, 26); },
      ask: ['A red atom has turned grey. What happened to it?', ['It vanished', 'It changed into a different atom', 'It cooled down'], 1, 'The atom is still there, but its nucleus has changed.'] },
    { t: 'Nobody can say when', p: '<p>These atoms are all exactly the same, but they don’t decay together. Decay is <b>random</b>.</p><p>Watch them for a while. Can you pick which one will go next?</p>',
      fig(g, t) { const T = (t * 0.16) % 3; for (let i = 0; i < 12; i++) { const l = CROWD[i + 20]; atom(185 + (i % 6) * 126, 220 + Math.floor(i / 6) * 150, 40, l <= T, l <= T ? Math.max(0, 1 - (T - l) * 3) : 0); } text('red = not decayed yet     grey = decayed', 500, 530, 22, PALE); },
      ask: ['Could you tell which atom would decay next?', ['Yes, the oldest one', 'Yes, the one on the end', 'No, there is no way to tell'], 2, 'Atoms don’t age or wear out. Any atom that is left could be next.'] },
    { t: 'But a crowd is predictable', p: '<p>Think about a full stadium. You can’t say when one person will leave, but you can say how long it takes for half of the crowd to go.</p><p>It is the same with atoms. The time for <b>half</b> of them to decay is called the <b>half-life</b>.</p>',
      fig(g, t) { const T = Math.min(1, (t % 9) / 6), n = crowd(CROWD, T, 260, 90, 10, 52, 19); text(T < 1 ? `${n} of 100 left…` : `One half-life: ${n} of 100 left`, 500, 610, 26, GOLD, 'center', 800); } },
    { t: 'Half of what is left', p: '<p>What about the next half-life? Half goes again, but it is half of <b>what is left</b>, not half of what you started with.</p><p>64 → 32 → 16 → 8 → 4</p><p>So after 2 half-lives a quarter is left, and after 3 an eighth.</p>',
      fig(g) { [64, 32, 16, 8, 4].forEach((n, i) => { const x = 30 + i * 192; box(x, 170, 176, 200, 12, '#1a2f43'); for (let k = 0; k < 64; k++) atom(x + 18 + (k % 8) * 20, 192 + Math.floor(k / 8) * 22, 7, k >= n, 0); text(String(n), x + 88, 405, 30, LIVE, 'center', 800); text(i ? `${i} half-li${i > 1 ? 'ves' : 'fe'}` : 'start', x + 88, 440, 18, PALE); }); text('Each step: divide by 2', 500, 120, 26, GOLD, 'center', 800); },
      ask: ['There are 100 atoms. How many are left after 2 half-lives?', ['0', '25', '50'], 1, '100 → 50 → 25. The second half-life takes half of the 50, not the other 50.'] },
    { t: 'The graph curves', p: '<p>Lots of atoms decay at first, because there are lots to choose from. Later there are fewer left, so fewer decay each day.</p><p>That makes a curve that gets flatter. Each half-life (dashed line) takes the <b>same time</b>.</p><p>Every isotope has its own half-life. Some are less than a second. Uranium-238’s is 4.5 billion years.</p>',
      fig(g) { graph({ x: 120, y: 80, w: 760, h: 480, title: 'Atoms left', xname: 'number of half-lives', xmax: 5, xstep: 1, ymax: 100, series: [{ pts: curvePts(100, 1, 5), colour: '#7dffb0' }] }); const X = v => 182 + 678 * v / 5, Y = v => 506 - 380 * v / 100; [1, 2, 3].forEach(n => line([[182, Y(100 / 2 ** n)], [X(n), Y(100 / 2 ** n)], [X(n), 506]], GOLD, 2, [7, 6])); } },
    { t: 'Coins can act like atoms', p: '<p>A coin has a 1 in 2 chance of landing on heads each time you shake it. So we can use coins as a model:</p><ul><li><b>one coin</b> = one radioactive atom</li><li><b>heads</b> = it has decayed, so take it out</li><li><b>one shake</b> = one half-life</li></ul><p>You are ready to try it with 100 coins.</p>',
      fig(g, t) { coin(330, 280, 90, false, 1); coin(670, 280, 90, true, 1); text('tails: still radioactive', 330, 420, 24); text('heads: decayed, take it out', 670, 420, 24); } },
  ];

  // ---- 1. Shake the coins ------------------------------------------------------------------
  const COIN = Array.from({ length: 100 }, (_, i) => ({ x: 62 + (i % 10) * 54, y: 96 + Math.floor(i / 10) * 50 }));
  const sh = {};
  const shReset = () => Object.assign(sh, { alive: Array(100).fill(true), next: null, phase: 'ready', t: 0, hist: [100], guess: '', guesses: [], msg: '', avg: null, q1: null, q2: null });
  shReset();
  const shakeMode = {
    draw(dt) {
      if (sh.phase === 'shaking') { sh.t += dt; if (sh.t > 1.5) { sh.phase = 'shown'; sh.t = 0; G.render(); } }
      const atoms = sh.look === 'atoms', shaking = sh.phase === 'shaking';
      box(24, 56, 562, 540, 16, '#1a2f43'); text(atoms ? 'Radioactive sample' : 'Tray of coins', 305, 30, 24, GOLD, 'center', 800);
      COIN.forEach((c, i) => {
        const was = sh.alive[i], out = sh.phase === 'shown' && was && !sh.next[i];
        if (!was) { G.ctx.globalAlpha = 0.35; dot(c.x, c.y, 5, DEAD); G.ctx.globalAlpha = 1; return; }
        const j = shaking ? Math.sin(sh.t * 13 + i * 2.1) * 5 : 0, k = shaking ? Math.sin(sh.t * 11 + i * 1.3) * 5 : 0;
        if (atoms) atom(c.x + j * 0.4, c.y + k * 0.4, 18, out, out ? 0.6 : 0); else coin(c.x + j, c.y + k, 20, out, shaking ? Math.abs(Math.cos(sh.t * 9 + i)) : 1);
      });
      if (G.on('labels') && sh.phase === 'shown') text(atoms ? 'Grey atoms decayed in this half-life' : 'Heads (grey) have decayed. They come out now.', 305, 618, 20, PALE);
      const N = Math.max(6, sh.hist.length - 1), series = [{ pts: sh.hist.map((v, i) => [i, v]), colour: '#7dffb0', dots: true }];
      if (G.on('curve')) series.unshift({ pts: curvePts(100, 1, N), colour: '#ffffff', dash: [6, 7] });
      if (sh.avg) series.push({ pts: sh.avg.map((v, i) => [i, v]), colour: GOLD, dots: true });
      graph({ x: 604, y: 56, w: 380, h: 420, title: atoms ? 'Atoms left' : 'Coins left', xname: atoms ? 'half-lives' : 'shakes', xmax: N, xstep: N > 8 ? 2 : 1, ymax: 100, series });
      if (G.on('labels')) { text('● your tray', 620, 506, 19, '#7dffb0', 'left'); if (G.on('curve')) text('- - exactly half each time', 620, 534, 19, '#fff', 'left'); if (sh.avg) text('● average of 30 trays', 620, 562, 19, GOLD, 'left'); }
      if (G.on('numbers')) text(`${sh.hist[sh.hist.length - 1]} left`, 970, 506, 26, '#fff', 'right', 800);
    },
    side() {
      const now = sh.hist[sh.hist.length - 1], k = sh.hist.length - 1, end = k >= 6 || now === 0, unit = sh.look === 'atoms' ? 'atoms' : 'coins';
      let h = `<h2>Shake the coins</h2><p class="small">Each coin is a radioactive atom. Heads means it has decayed.</p>${chips('look', sh.look || 'coins', [['coins', 'Show coins'], ['atoms', 'Show atoms']])}`;
      if (!end) {
        if (sh.phase === 'shown') h += fb('info', `You said ${sh.guesses[k]}. <b>${sh.next.filter(Boolean).length}</b> are still radioactive.`) + row(btn('data-take="1"', 'Take out the heads'));
        else h += `<h3>${now} ${unit} are in the tray. How many will be left after shake ${k + 1}?</h3><div class="field"><input id="shGuess" inputmode="numeric" aria-label="Your prediction" value="${sh.guess.replace(/[^\d]/g, '')}" ${sh.phase === 'shaking' ? 'disabled' : ''}> left ${btn('data-shake="1"', sh.phase === 'shaking' ? 'Shaking…' : 'Shake', false, sh.phase === 'shaking')}</div>` + (sh.msg ? fb('bad', sh.msg) : '');
      } else {
        h += `<h3>What did each shake do?</h3>${chips('qa', sh.q1, [['same', 'Took away about the same number of coins'], ['half', 'Took away about half of the coins that were left'], ['none', 'There is no pattern at all']], { stack: true })}`;
        if (sh.q1) h += sh.q1 === 'half' ? fb('good', 'Yes. That is why the drops on the graph get smaller and smaller.') : fb('bad', sh.q1 === 'same' ? 'Look at the table. Was the first drop the same size as the fourth?' : 'Single coins had no pattern, but look at the totals in the table. Compare each row with the row before it.');
        if (sh.q1 === 'half') { h += `<h3>Your results are not exactly 50, 25, 12.5. Why?</h3>${chips('qb', sh.q2, [['wrong', 'You made a mistake'], ['chance', 'Each coin lands by chance, so there is always some spread'], ['bias', 'The coins got tired']], { stack: true })}`;
          if (sh.q2) h += sh.q2 === 'chance' ? fb('good', 'Yes. Now see what happens when a whole class adds up its results.') + row(btn('data-class="1"', 'Add 29 more trays', false, !!sh.avg)) : fb('bad', sh.q2 === 'wrong' ? 'Nothing went wrong. Would 100 fair coins always give exactly 50 heads?' : 'Coins don’t remember being shaken, and neither do atoms.');
        }
        if (sh.avg) h += G.finished('you have modelled radioactive decay', 'With 3000 coins the bumps almost vanish and the points sit on a smooth curve. Even a tiny speck of a real sample has trillions of atoms, so half-life is very reliable.') + row(btn('data-mode="predict"', 'Next: predict and test'));
        else h += row(btn('data-again="1"', 'Start again', true));
      }
      if (k) h += `<h3>Your results</h3><table class="t"><tr><th>Shake</th><th>You predicted</th><th>Left</th><th>Share kept</th></tr>${sh.hist.map((v, i) => `<tr><td>${i}</td><td>${i ? sh.guesses[i - 1] : ''}</td><td><b>${v}</b></td><td>${i ? Math.round(100 * v / sh.hist[i - 1]) + '%' : ''}</td></tr>`).join('')}</table>`;
      return h;
    },
    input(el) { if (el.id === 'shGuess') sh.guess = el.value; },
    click(d) {
      if (d.look) sh.look = d.look;
      if (d.shake && sh.phase === 'ready') {
        const v = parseInt(sh.guess, 10), now = sh.hist[sh.hist.length - 1];
        if (Number.isNaN(v)) { sh.msg = 'Type your prediction first.'; return; }
        if (v > now || v < 0) { sh.msg = `There are only ${now} coins in the tray.`; return; }
        sh.msg = ''; sh.guesses.push(v); sh.next = M.shake(sh.alive, Math.random); sh.phase = 'shaking'; sh.t = 0;
      }
      if (d.take && sh.phase === 'shown') { sh.alive = sh.next; sh.hist.push(sh.alive.filter(Boolean).length); sh.phase = 'ready'; sh.guess = ''; }
      if (d.qa) sh.q1 = d.qa;
      if (d.qb) sh.q2 = d.qb;
      if (d.class) { const others = M.classAverage(29, sh.hist.length - 1, Math.random); sh.avg = others.map((v, i) => (v * 29 + sh.hist[i]) / 30); }
      if (d.again) { const l = sh.look; shReset(); sh.look = l; }
    },
  };

  // ---- 2. Predict and test -----------------------------------------------------------------
  const HALF = 8, live = {};
  // Random lifetimes with one in each slice of the curve, so that a small side-by-side sample still shows the pattern.
  const spread = n => G.shuffle(Array.from({ length: n }, (_, i) => -Math.log2(1 - (i + Math.random()) / n)));
  const day = (t, y) => { if (G.on('numbers')) text(`Day ${Math.round(t * HALF)}`, 500, y || 606, 26, '#fff', 'center', 800); };
  const panel = (lives, t, cx, name, cols, gap, r) => { const w = (cols - 1) * gap; text(name, cx, 78, 22, PALE); const n = crowd(lives, t, cx - w / 2, 116, cols, gap, r); if (G.on('numbers')) text(`${n} left`, cx, 566, 24, LIVE, 'center', 800); };
  const rounds = [
    { title: 'Five identical atoms', intro: 'Here are five atoms of iodine-131. They are exactly the same as each other.', ask: 'which one will decay first?', go: 'Start the clock', secs: 9,
      options: [['left', 'The one on the left'], ['none', 'There is no way to know'], ['mid', 'The one in the middle']], right: 'none',
      setup() { live.a = Array.from({ length: 5 }, () => 0.12 + Math.random() * 2.7); },
      draw(g, s) { const t = s.p * 3; live.a.forEach((l, i) => { const x = 140 + i * 180, gone = l <= t; atom(x, 290, 56, gone, gone ? Math.max(0, 1 - (t - l) * 3) : 0); if (gone) text(`day ${Math.max(1, Math.round(l * HALF))}`, x, 384, 24, GOLD, 'center', 800); }); day(t, 520); },
      saw: 'They went on different days, in no order. Another five atoms would give five different days.',
      why: [['age', 'Older atoms wear out first', 'Atoms don’t wear out. An atom made yesterday and one made a million years ago have the same chance.'], ['chance', 'Decay happens by chance'], ['push', 'Atoms on the outside get bumped', 'Bumping can’t reach the nucleus. It is tiny and deep inside the atom.']], whyRight: 'chance',
      because: 'Decay is <b>random</b>. Every atom has the same chance each day, and nothing about the atom tells you when it will go.' },
    { title: 'Two half-lives', intro: 'Now there are 400 atoms of iodine-131. Its half-life is 8 days, so about 200 will be left on day 8.', ask: 'how many will be left on day 16?', go: 'Run 16 days', secs: 9,
      options: [['0', 'None'], ['100', 'About 100'], ['200', 'About 200']], right: '100', setup() { live.b = M.sample(400, Math.random); },
      draw(g, s) { const t = s.p * 2, n = crowd(live.b, t, 60, 82, 20, 25, 9); graph({ x: 580, y: 70, w: 400, h: 420, title: 'Atoms left', xname: 'days', xmax: 16, xstep: 4, ymax: 400, series: [...(G.on('curve') ? [{ pts: curvePts(400, 8, 16), colour: '#fff', dash: [6, 7] }] : []), { pts: Array.from({ length: Math.round(t * 40) + 1 }, (_, i) => [i / 5, M.remaining(live.b, i / 40)]), colour: '#7dffb0' }] }); if (G.on('numbers')) text(`${n} left`, 780, 524, 28, LIVE, 'center', 800); day(t); },
      saw: 'About 200 were left on day 8, and about 100 on day 16.',
      why: [['half', 'The second 8 days took half of the 200 that were left'], ['slow', 'The atoms got slower at decaying', 'Each atom had the same chance the whole time. There were just fewer of them left.'], ['all', 'The first half went, then the other half went', 'Then none would be left. Look at the number on the screen.']], whyRight: 'half',
      because: '400 → 200 → 100. Each half-life takes half of <b>what is left</b>, so it is a quarter after two, not zero.' },
    { title: 'Big sample, small sample', intro: 'On the left are 400 atoms. On the right are 100 atoms of the same isotope.', ask: 'which sample will reach half first?', go: 'Start both clocks', secs: 8,
      options: [['big', 'The big sample'], ['small', 'The small sample'], ['same', 'They will take about the same time']], right: 'same', setup() { live.c = M.sample(400, Math.random); live.d = spread(100); },
      draw(g, s) { const t = s.p; panel(live.c, t, 265, '400 atoms', 20, 22, 8); panel(live.d, t, 735, '100 atoms', 10, 44, 15); day(t); },
      saw: 'By day 8, both samples were down to about half: about 200 of 400, and about 50 of 100.',
      why: [['more', 'Both lost the same number of atoms', 'Check the numbers. One lost about 200 and the other lost about 50.'], ['each', 'Each atom has the same chance, so the same share decays'], ['size', 'Small samples decay slowly', 'They took the same time to reach half.']], whyRight: 'each',
      because: 'The big sample has more decays each day, but it also has more atoms to get through. The <b>half-life</b> doesn’t depend on how much you start with.' },
    { title: 'Turn up the heat', intro: 'Chemical reactions go faster when you heat them. Here are two samples of the same isotope. One is kept at 20 °C and the other at 500 °C.', ask: 'what will heating do?', go: 'Start both clocks', secs: 8,
      options: [['same', 'Nothing. They will decay at the same rate'], ['fast', 'The hot sample will decay faster'], ['slow', 'The hot sample will decay slower']], right: 'same', setup() { live.e = spread(200); live.f = spread(200); },
      draw(g, s) { const t = s.p; const c = G.ctx, k = c.createRadialGradient(735, 330, 30, 735, 330, 300); k.addColorStop(0, 'rgba(255,120,40,.35)'); k.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = k; c.fillRect(440, 40, 560, 580);
        const jig = Math.sin(s.clock * 9) * 2.5; panel(live.e, t, 265, '20 °C', 14, 30, 11); c.save(); c.translate(s.on ? jig : 0, 0); panel(live.f, t, 735, '500 °C', 14, 30, 11); c.restore(); day(t); },
      saw: 'Both samples were down to about 100 of 200 on day 8.',
      why: [['nuc', 'Decay happens in the nucleus, and heat doesn’t change the nucleus'], ['more', 'It wasn’t hot enough', 'Going hotter in the lab wouldn’t help. Think about which part of the atom is changing.'], ['slowly', 'Heat takes longer than 8 days to work', 'The atoms were jiggling faster the whole time. Think about which part of the atom is changing.']], whyRight: 'nuc',
      because: 'In a chemical reaction, atoms bump into each other and swap partners, so heat helps. Decay happens inside the <b>nucleus</b>, on its own. We can’t speed it up or slow it down. That is why it makes such a good clock, and why nuclear waste has to be stored and waited out.' },
  ];

  // ---- 3. Questions ------------------------------------------------------------------------
  const withPicture = make => r => { const q = make(r); q.draw = (g, s) => { if (q.kind === 'graph') graph({ x: 90, y: 66, w: 820, h: 540, title: 'Atoms left (millions)', xname: 'time (days)', xmax: q.half * 4, xstep: q.half / 2, ymax: q.n0, series: [{ pts: curvePts(q.n0, q.half, q.half * 4), colour: '#7dffb0' }], guide: s.solved ? [q.half, q.n0 / 2] : s.hint ? [q.half * 0.999, q.n0 / 2] : null }); else { chain(q, s.solved, 230); text(q.hide === 'half' ? 'Each arrow is one half-life' : `Each arrow is one half-life: ${q.half} ${q.tUnit}`, 500, 160, 24, PALE); } }; return q; };
  const help = [
    { t: 'The question', p: '<p>Technetium-99m is used in hospital scans. Its half-life is <b>6 hours</b>.</p><p>A patient is given 80 units. <b>How much is left after 18 hours?</b></p>', fig(g) { chain({ steps: [80, 40, 20, 10], half: 6, tUnit: 'h', qUnit: 'units', hide: 'amount' }, false, 230); } },
    { t: 'Step 1: how many half-lives?', p: '<p>Divide the total time by the half-life.</p><p>18 ÷ 6 = <b>3 half-lives</b></p><p>So you need 3 arrows.</p>', fig(g) { chain({ steps: [80, 40, 20, 10], half: 6, tUnit: 'h', qUnit: 'units', hide: 'amount' }, false, 230); text('18 ÷ 6 = 3 arrows', 500, 150, 30, GOLD, 'center', 800); }, ask: ['What do you do at each arrow?', ['Subtract 6', 'Divide by 2', 'Divide by 3'], 1, 'Each half-life leaves half.'] },
    { t: 'Step 2: halve it 3 times', p: '<p>80 → 40 → 20 → <b>10 units</b></p><p><b>Check:</b> going back up, 10 × 2 × 2 × 2 = 80.</p><p>The same chain works backwards. If you know the start and end amounts, count the arrows to find the time.</p>', fig(g) { chain({ steps: [80, 40, 20, 10], half: 6, tUnit: 'h', qUnit: 'units', hide: 'amount' }, true, 230); } },
  ];

  // ---- 4. Choose the isotope ---------------------------------------------------------------
  // The graph shows how much of the chosen isotope is left over the time the job takes.
  const job = (span, xname, step, halves) => (g, s) => {
    const h = s.pick ? halves[s.pick] : null, lim = v => Math.max(v, 1e-9);
    graph({ x: 90, y: 66, w: 820, h: 500, title: 'Percentage left', xname, xmax: span, xstep: step, ymax: 100, series: h ? [{ pts: Array.from({ length: 121 }, (_, i) => [span * i / 120, M.left(100, span * i / 120, lim(h))]), colour: s.ok ? '#7dffb0' : '#ff9b8f' }] : [] });
    text(h ? s.pick : 'Choose an isotope to see how it decays during this job', 500, 594, 22, h ? '#fff' : PALE, 'center', 700);
  };
  const isotope = [
    { title: 'A bone scan', story: 'A patient needs a scan. The isotope is injected, spreads for a few hours, and is seen by a camera <b>outside</b> the body. Then the patient goes home. The graph covers 2 days.', ask: 'Which isotope is best?',
      options: [['Technetium-99m: gamma, 6 hours', 'Gamma gets out of the body to the camera. There is plenty left during the scan and almost none two days later.', true], ['Cobalt-60: gamma, 5.3 years', 'The camera would see it, but look at the line. The patient would be radioactive for years.'], ['Americium-241: alpha, 432 years', 'Alpha can’t get out of the body, so the camera sees nothing. It would also damage cells for a lifetime.']],
      draw: job(48, 'hours', 6, { 'Technetium-99m: gamma, 6 hours': 6, 'Cobalt-60: gamma, 5.3 years': 46000, 'Americium-241: alpha, 432 years': 3.8e6 }) },
    { title: 'Dating an old campfire', story: 'Archaeologists find charcoal from a campfire they think is about 10 000 years old. They measure how much of an isotope is left in it.', ask: 'Which isotope makes the best clock?',
      options: [['Iodine-131: 8 days', 'It was all gone within a few months. There is nothing left to measure.'], ['Carbon-14: 5700 years', 'After 10 000 years about 30% is left. That is easy to measure, and the amount changes enough to tell the age.', true], ['Uranium-238: 4.5 billion years', 'The line is flat. In 10 000 years almost none has decayed, so you can’t tell old from new. It is used to date rocks instead.']],
      draw: job(20000, 'years', 4000, { 'Iodine-131: 8 days': 0.02, 'Carbon-14: 5700 years': 5700, 'Uranium-238: 4.5 billion years': 4.5e9 }) },
    { title: 'A smoke detector', story: 'A smoke detector sits on the ceiling for 10 years. Its radiation must be easily blocked by smoke, and must not reach the people below.', ask: 'Which isotope suits it?',
      options: [['Polonium-210: alpha, 138 days', 'Alpha is right, but look at the line. After two years almost none is left, so the alarm would stop working.'], ['Americium-241: alpha, 432 years', 'Smoke blocks alpha easily, and so does the plastic case. After 10 years it is still about 98% as strong.', true], ['Cobalt-60: gamma, 5.3 years', 'Gamma goes straight through smoke, so the alarm would never notice a fire. It would also reach everyone in the room.']],
      draw: job(10, 'years', 1, { 'Polonium-210: alpha, 138 days': 0.378, 'Americium-241: alpha, 432 years': 432, 'Cobalt-60: gamma, 5.3 years': 5.27 }) },
    { title: 'Finding a leaking pipe', story: 'A water pipe is leaking somewhere under a road. Engineers add a little isotope to the water and look for it from above. The search takes about 2 days. The graph covers 30 days.', ask: 'Which isotope would you add?',
      options: [['Sodium-24: gamma, 15 hours', 'Gamma gets up through the soil. There is enough for the search, and it is gone within a week or so.', true], ['Caesium-137: gamma, 30 years', 'You would find the leak, but the soil and water would stay radioactive for a very long time.'], ['Polonium-210: alpha, 138 days', 'Alpha is stopped by a few centimetres of air, so it would never get up through the soil.']],
      draw: job(30, 'days', 5, { 'Sodium-24: gamma, 15 hours': 0.625, 'Caesium-137: gamma, 30 years': 10950, 'Polonium-210: alpha, 138 days': 138 }) },
  ];

  const { tab, withHelp } = window.Lesson, P = window.Poe;
  G.start({ modes: {
    start: tab(intro, ['Shake some coins', 'data-mode="shake"']),
    shake: shakeMode,
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested four ideas about decay', 'One atom is unpredictable, but a crowd halves on time. How much you have and how hot it is make no difference.'], next: ['Next: half-life questions', 'numbers'] }),
    numbers: withHelp(P.numbers({ title: 'Half-life questions', make: M.QUESTIONS.map(withPicture), done: ['all five are done', 'Start again for new numbers.'], next: ['Next: choose the isotope', 'choose'] }), help),
    choose: P.cases({ title: 'Choose the isotope', word: 'Job', list: isotope, done: ['four jobs sorted', 'You always asked the same two things: can the radiation get to where it is needed, and does the half-life suit the job?'] }),
  } });
})();
