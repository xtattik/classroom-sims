// Meiosis Lab: the page.
(function () {
  'use strict';
  const M = window.MeioModel, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb';
  const COL = { m: '#ff9a5c', p: '#5fb8ff' }, LONG = [46, 28];
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function ask(store, id, q, opts, right, because) {
    const v = store[id]; return `<h3>${q}</h3>${chips('q', v === undefined ? null : `${id}:${v}`, opts.map((o, i) => [`${id}:${i}`, o[0]]), { stack: true, off: v === right })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', 'Not that one. ' + opts[v][1])}`;
  }
  const took = (store, d) => { if (d.q) { const [id, v] = d.q.split(':'); store[id] = +v; } };

  // ---- pictures -----------------------------------------------------------------------------------
  // One chromatid. lean -1 / 1 bends the arms outwards, as in half an X; 0 is straight.
  function chromatid(x, y, c, lean, k) {
    const g = G.ctx, L = LONG[c.pair] * (k || 1), w = 13 * (k || 1), b = lean * 15 * (k || 1);
    const pt = t => [x + b * t * t, y + t * L]; // t from -1 (top) to 1 (bottom)
    const piece = (a, z, col, wd) => { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(...pt(a + (z - a) * i / 8)); g.strokeStyle = col; g.lineWidth = wd; g.stroke(); };
    g.lineCap = 'round'; piece(-1, 1, '#0d1a28', w + 4); piece(-1, 0.1, COL[c.segs[0]], w); piece(0.4, 1, COL[c.segs[2]], w); g.lineCap = 'butt'; piece(-0.12, 0.5, COL[c.segs[1]], w); piece(0.49, 0.82, COL[c.segs[2]], w);
    dot(x, y, 4.5 * (k || 1), '#fff');
    if (G.on('letters')) { const l = M.letters(c); text(l[0], ...pt(-0.72), 13 * (k || 1), '#10202e', 'center', 800); if (l[1]) text(l[1], ...pt(0.8), 13 * (k || 1), '#10202e', 'center', 800); }
  }
  const SC = [[-100, -55], [75, -80], [-55, 85], [105, 55]];
  // Four cell outlines at every stage: [x, rx, ry]. They start on top of each other.
  const CELLS = [[0, 0, 0, 0, 185, 190], [0, 0, 0, 0, 185, 190], [0, 0, 0, 0, 185, 190], [0, 0, 0, 0, 200, 190], [-95, -95, 95, 95, 190, 170], [-220, -220, 220, 220, 165, 165], [-220, -220, 220, 220, 165, 165], [-275, -165, 165, 275, 135, 145], [-360, -122, 122, 360, 108, 130]];
  function place(c, s) {
    const i = c.pair * 2 + (c.home === 'p' ? 1 : 0), d = c.side ? 1 : -1, z = c.sis ? 1 : -1, c1 = c.cell1 ? 1 : -1, both = c.pair && c.cell1 !== c.side;
    if (s === 0) return [SC[i][0], SC[i][1]]; if (s === 1) return [SC[i][0] + z * 8, SC[i][1]];
    if (s === 2) return [(c.pair ? 85 : -65) + d * 31 + z * 8, c.pair ? 45 : -25]; if (s === 3) return [d * 36 + z * 8, c.pair ? 85 : -65];
    if (s === 4) return [c1 * 160 + z * 8 + (both ? 40 : 0), c.pair ? 65 : -55];
    const two = c.pair && c.cell1 === 0 && M_FAULT === 'I' ? (c.side ? 34 : -34) : 0;
    if (s === 5) return [c1 * 220 + z * 8 + (c.pair ? 25 : -25) + two, c.pair ? 45 : -35];
    if (s === 6) return [c1 * 220 + z * 8, (c.pair ? 78 : -62) + (two ? (c.side ? 28 : -34) : 0)];
    const half = c.cell2 % 2 ? 1 : -1, stay = half !== z; // stay = failed to separate
    const off = two ? (c.side ? 26 : -34) : 0;
    if (s === 7) return [c1 * 220 + half * 78 + (stay ? 16 : 0), (c.pair ? 65 : -50) + off];
    return [CELLS[8][c.cell2] + (stay ? 22 : 0) + (c.pair ? (stay || (M_FAULT === 'II' && c.cell2 === 0) ? 14 : 20) : -26), (c.pair ? 35 : -10) + off];
  }
  let M_FAULT = null;
  // u: 0 to 8 (whole numbers are the named stages)
  function cell(opts, u, y0) {
    M_FAULT = opts.fault || null; const g = G.ctx, a = Math.min(8, Math.floor(u)), b = Math.min(8, a + 1), t = ease(u - a), cy = y0 || 320, list = M.chromatids(opts);
    const C = [0, 1, 2, 3].map(i => [500 + lerp(CELLS[a][i], CELLS[b][i], t), lerp(CELLS[a][4], CELLS[b][4], t), lerp(CELLS[a][5], CELLS[b][5], t)]);
    [['#7fb7a6', 5], ['#1d4a50', 0]].forEach(([col, e]) => C.forEach(([x, rx, ry]) => { g.beginPath(); g.ellipse(x, cy, rx + e, ry + e, 0, 0, 7); g.fillStyle = col; g.fill(); }));
    const nuc = u < 2 ? 1 - Math.max(0, u - 1) : 0; if (nuc > 0) { g.globalAlpha = nuc; g.beginPath(); g.ellipse(500, cy, 158, 155, 0, 0, 7); g.fillStyle = '#285d64'; g.fill(); g.globalAlpha = 1; }
    const pos = list.map(c => { const p = place(c, a), q = place(c, b); return [500 + lerp(p[0], q[0], t), cy + lerp(p[1], q[1], t)]; });
    if (G.on('spindle')) {
      const one = clamp(1 - Math.abs(u - 3.5) / 1.1), two = clamp(1 - Math.abs(u - 6.5) / 1.1);
      if (one > 0) { g.globalAlpha = one * 0.7; list.forEach((c, i) => line([[500 + (c.cell1 ? 1 : -1) * (u > 3 ? lerp(185, 260, clamp(u - 3)) : 185), cy], pos[i]], '#b9e3d6', 1.5)); g.globalAlpha = 1; }
      if (two > 0) { g.globalAlpha = two * 0.7; list.forEach((c, i) => line([[500 + (c.cell1 ? 220 : -220) + (c.cell2 % 2 ? 1 : -1) * 145, cy], pos[i]], '#b9e3d6', 1.5)); g.globalAlpha = 1; }
    }
    const swapped = u >= 2.35;
    list.forEach((c, i) => { if (u < 0.5 && c.sis) return; const joined = u < 0.5 ? 0 : u < 6 ? 1 : 1 - ease(u - 6), z = c.sis ? 1 : -1; const d = swapped ? c : { ...c, segs: [c.home, c.home, c.home] }; const x = u < 0.5 ? 500 + SC[c.pair * 2 + (c.home === 'p' ? 1 : 0)][0] : pos[i][0]; chromatid(x, pos[i][1], d, joined * z); });
    if (opts.cross && u > 1.9 && u < 2.9) { const f = clamp(1 - Math.abs(u - 2.35) / 0.5); g.globalAlpha = f; g.beginPath(); g.arc(435, cy + 8, 34, 0, 7); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); g.globalAlpha = 1; }
    return { C, cy };
  }
  const key = (y) => { if (!G.on('labels')) return; dot(330, y, 9, COL.m); text('from the mother', 348, y, 16, WHITE, 'left', 700); dot(530, y, 9, COL.p); text('from the father', 548, y, 16, WHITE, 'left', 700); };
  const base = { cross: true, flip: [0, 1] };

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const show = (u, t, foot) => { head(t); cell(base, u, 310); key(560); if (foot) text(foot, 500, 600, 19, DIM, 'center', 700); };
  const intro = [
    { t: 'Chromosomes come in pairs', p: '<p>This cell has 4 chromosomes: <b>2 long and 2 short</b>. One of each pair came from the mother and one from the father.</p><p>The two in a pair are called <b>homologous</b> chromosomes. They carry the same genes in the same places, but can carry different versions (<b>alleles</b>). It’s like two editions of the same recipe book.</p>',
      fig: () => show(0, 'two pairs of chromosomes'), ask: ['What do the two chromosomes in a homologous pair share?', ['Exactly the same alleles', 'The same genes, but maybe different alleles', 'Nothing, they are unrelated'], 1, 'Same recipes, sometimes with different ingredients.'] },
    { t: 'Why halve the number?', p: '<p>A sperm and an egg join to start a new person. If each brought all its parent’s chromosomes, the number would <b>double</b> every generation: 46, 92, 184…</p><p>So sperm and egg cells, called <b>gametes</b>, carry only <b>one of each pair</b>. In people that is 23, and 23 + 23 = 46.</p>',
      fig: () => { head('half from each parent'); [[220, COL.m, 'egg: 23'], [500, COL.p, 'sperm: 23'], [780, '#7fb7a6', 'child: 46']].forEach(([x, c, t], i) => { dot(x, 290, i === 1 ? 62 : 92, c); text(t.split(': ')[1], x, 290, 40, '#10202e', 'center', 800); text(t.split(':')[0], x, 420, 22, WHITE, 'center', 700); }); text('+', 365, 290, 50, GOLD, 'center', 800); text('=', 630, 290, 50, GOLD, 'center', 800); },
      ask: ['A dog’s body cells have 78 chromosomes. How many are in its sperm?', ['78', '39', '156'], 1, 'Half of 78 is 39.'] },
    { t: 'Copy once, divide twice', p: '<p><b>Meiosis</b> makes gametes. The cell copies its DNA <b>once</b>, then divides <b>twice</b>.</p><ul><li><b>Meiosis I</b> separates the pairs.</li><li><b>Meiosis II</b> separates the two copies.</li></ul><p>One cell becomes four, each with half the chromosomes.</p>',
      fig: (g, t) => { const u = (t % 14) / 14 * 9.4; show(Math.min(8, u), M.STAGES[Math.min(8, Math.floor(u + 0.05))]); }, ask: ['After copying once and dividing twice, how many cells are there?', ['2', '4', '8'], 1, 'One becomes two, and two become four.'] },
    { t: 'Copies stay joined', p: '<p>A copied chromosome looks like an <b>X</b>. Its two halves are identical copies, called <b>sister chromatids</b>, joined at the <b>centromere</b> (white dot).</p><p>While they are joined, count it as <b>one</b> chromosome. An easy rule: <b>count the centromeres</b>.</p>',
      fig: () => show(1, 'copied: still 4 chromosomes', 'each X is one chromosome with two sister chromatids'), ask: ['This cell has 4 X shapes. How many chromosomes does it have?', ['4', '8'], 0, 'Four joined centromeres, so 4 chromosomes made of 8 chromatids.'] },
  ];
  const start = Les.tab(intro, ['Next: walk through meiosis', 'data-mode="walk"']);

  // ---- 1. walk through ----------------------------------------------------------------------------
  const TELL = [
    'The cell has 4 chromosomes, in 2 pairs. They are drawn coiled up so that you can see them. In a real cell they are long and loose at this point.',
    'The DNA has been copied. Each chromosome is now two <b>sister chromatids</b> joined at the centromere.',
    'The membrane around the nucleus breaks down. Homologous chromosomes <b>pair up</b>, side by side. Where they touch, they swap matching pieces. This is <b>crossing over</b>. Look at the tips of the long pair.',
    'The <b>pairs</b> line up across the middle. Which side each parent’s chromosome lands on is chance, and each pair does it separately. This is <b>independent assortment</b>.',
    'The <b>homologous chromosomes</b> separate. Sister chromatids stay joined.',
    'Two cells. Each has one chromosome from every pair, so the number has halved: <b>2</b> chromosomes each. Each one still has two chromatids.',
    'In both cells, the chromosomes line up again, this time in <b>single file</b>. The DNA was not copied again.',
    'The centromeres split and the <b>sister chromatids</b> separate.',
    'Four cells with 2 chromosomes each. Look closely: no two are the same.',
  ];
  const QS = { 1: ['w1', 'Before going on: what will pair up next?', [['Homologous chromosomes', ''], ['Any two chromosomes', 'Each chromosome finds the one that carries the same genes.']], 0, 'Long with long, short with short.'],
    3: ['w3', 'Predict: what gets pulled apart now?', [['Sister chromatids', 'That happens in mitosis, and in meiosis II. Look at which things are side by side.'], ['Homologous chromosomes', '']], 1, 'The pairs separate in meiosis I. Press next to watch.'],
    5: ['w5', 'How many chromosomes are in each cell now?', [['4', 'Count the centromeres (white dots) in one cell. Joined chromatids count as one.'], ['2', '']], 1, 'Half of 4. This is the step that halves the number.'],
    8: ['w8', 'Which cells could these become?', [['Skin cells', 'Skin cells need the full set, 4 in this animal. They are made by mitosis.'], ['Sperm or eggs', '']], 1, 'They are gametes: one of each chromosome, ready to join with another gamete.'] };
  const W = { s: 0, u: 0, q: {} };
  const walk = {
    draw(dt) { const was = W.u; if (W.u < W.s) W.u = Math.min(W.s, W.u + dt * 0.7); if (was !== W.u && W.u === W.s) G.render(); head(M.STAGES[W.s]); cell(base, W.u, 310); key(555);
      if (G.on('labels') && W.u === W.s) { const L = { 1: ['sister chromatids, joined', 385, 520], 2: ['crossing over here', 435, 520], 5: ['2 chromosomes', 280, 520, '2 chromosomes', 720], 8: ['each gamete: one long, one short', 500, 505] }[W.s]; if (L) { text(L[0], L[1], L[2], 18, GOLD, 'center', 700); if (L[3]) text(L[3], L[4], L[2], 18, GOLD, 'center', 700); } }
      M.STAGES.forEach((_, i) => { dot(300 + i * 50, 605, i === W.s ? 11 : 7, i <= W.s ? GOLD : '#35506a'); }); text('meiosis I', 425, 630, 13, DIM, 'center', 700); text('meiosis II', 625, 630, 13, DIM, 'center', 700); },
    side() {
      const k = QS[W.s], ok = !k || W.q[k[0]] === k[3], busy = W.u < W.s;
      return `<p class="small muted">Stage ${W.s + 1} of 9</p><h2>${M.STAGES[W.s]}</h2><p>${TELL[W.s]}</p>${k && !busy ? ask(W.q, ...k) : ''}${row(btn('data-st="-1"', 'Back', true, !W.s || busy), W.s < 8 ? btn('data-st="1"', busy ? 'Watch…' : 'Next stage', false, busy || !ok) : '', W.s && W.s < 8 ? btn('data-rep="1"', 'Watch that again', true, busy) : '')}`
        + (W.s === 8 && ok && !busy ? G.finished('one cell has become four gametes', 'One copy, two divisions, half the chromosomes, and four different mixes.') + row(btn('data-mode="mix"', 'Next: make them different')) : '');
    },
    click(d) { took(W.q, d); if (d.st) { W.s += +d.st; if (+d.st < 0) W.u = W.s; } if (d.rep) W.u = W.s - 1; if (d.again) Object.assign(W, { s: 0, u: 0, q: {} }); },
  };

  // ---- 2. make them different ---------------------------------------------------------------------
  const X = { cross: false, flip: [0, 0], found: {}, u: 0, on: false, q: {}, n: 2, runs: 0, last: [] };
  const plain = () => Object.values(X.found).filter(f => !f.cross).length, mixed = () => Object.values(X.found).filter(f => f.cross).length;
  const mix = {
    draw(dt) {
      if (X.on) { X.u = Math.min(8, X.u + dt * 2); if (X.u >= 8) { X.on = false; X.runs++; M.gametes({ cross: X.cross, flip: X.flip }).forEach(g => { X.found[M.key(g)] = X.found[M.key(g)] || { g, cross: g.some(c => new Set(c.segs).size > 1) }; }); G.render(); } }
      const shown = X.on || X.u >= 8 ? X.u : 3; head(X.on ? M.STAGES[Math.floor(shown)] : X.u >= 8 ? 'four gametes' : 'choose how they line up');
      cell({ cross: X.cross, flip: X.flip }, shown, 235); if (shown >= 8 && G.on('letters')) M.gametes({ cross: X.cross, flip: X.flip }).forEach((g, i) => text(M.label(g), 500 + CELLS[8][i], 345, 18, WHITE, 'center', 800));
      box(30, 450, 940, 175, 14, '#16283a'); text(`Kinds of gamete found: ${Object.keys(X.found).length}`, 50, 470, 17, GOLD, 'left', 800);
      const list = Object.values(X.found).sort((a, b) => a.cross - b.cross); list.forEach((f, i) => { const x = 92 + i * 117; box(x - 50, 488, 100, 126, 12, f.cross ? '#4a4320' : '#1d4a50'); [...f.g].sort((a, b) => a.pair - b.pair).forEach((c, k) => chromatid(x - 20 + k * 40, 550, c, 0, 1)); });
      if (!list.length) text('nothing yet', 500, 550, 20, DIM, 'center', 700);
    },
    side() {
      const a = plain() >= 4, b = mixed() >= 1, c = X.q.fly === 1, d = X.q.hum === 2;
      let h = `<h2>Make them different</h2><p>Choose how the pairs line up, then make four gametes. Every new kind is collected at the bottom.</p><h3>1. Which side is the mother’s chromosome on?</h3><p class="small">Long pair</p>${chips('f0', X.flip[0], [[0, 'Left'], [1, 'Right']], { off: X.on })}<p class="small">Short pair</p>${chips('f1', X.flip[1], [[0, 'Left'], [1, 'Right']], { off: X.on })}
        <h3>2. Crossing over</h3>${chips('cross', X.cross ? 1 : 0, [[0, 'Off'], [1, 'On']], { off: X.on || !a })}${a ? '' : '<p class="small muted">Unlocks when you have found all 4 kinds without it.</p>'}${row(btn('data-go="1"', X.on ? 'Dividing…' : 'Make 4 gametes', false, X.on))}`;
      if (X.u >= 8 && !X.on) { const k = new Set(M.gametes({ cross: X.cross, flip: X.flip }).map(M.key)).size; h += fb('good', `This cell made <b>${k}</b> different kinds. ${!a ? `You have found ${plain()} of 4. Try lining them up another way.` : !b ? 'You have found all 4 kinds. Now switch crossing over on.' : X.cross ? 'With crossing over, all four gametes are different, and some chromosomes are a mix of both parents.' : ''}`); }
      if (a && b) {
        h += ask(X.q, 'fly', 'With 2 pairs, there are 2 × 2 = 4 ways to mix them. A fruit fly has 4 pairs. How many ways, without crossing over?', [['8', 'Each pair doubles the number: 2 × 2 × 2 × 2.'], ['16', ''], ['4', 'That is for 2 pairs. Each extra pair doubles it.']], 1, '2 × 2 × 2 × 2 = 2<sup>4</sup> = 16.');
        if (c) h += ask(X.q, 'hum', 'You have 23 pairs. How many different gametes can you make, before crossing over is counted?', [['46', 'Each pair doubles the number, so multiply by 2, 23 times.'], ['About 500', 'Keep doubling. After 10 pairs it is already 1024.'], ['More than 8 million', '']], 2, `2<sup>23</sup> = ${M.ways(23).toLocaleString('en-AU')}. Crossing over makes the number far bigger again. That is why brothers and sisters differ.`);
        if (d) h += G.finished('you found where the differences come from', 'Independent assortment shuffles whole chromosomes. Crossing over shuffles pieces of them. Then fertilisation joins two shuffled sets.') + row(btn('data-mode="fault"', 'Next: when it goes wrong'));
      }
      return h;
    },
    click(d) { took(X.q, d); if (X.on) return; if (d.f0) { X.flip[0] = +d.f0; X.u = 0; } if (d.f1) { X.flip[1] = +d.f1; X.u = 0; } if (d.cross) { X.cross = d.cross === '1'; X.u = 0; } if (d.go) { X.u = 3; X.on = true; } if (d.again) Object.assign(X, { cross: false, flip: [0, 0], found: {}, u: 0, q: {}, runs: 0 }); },
  };

  // ---- 3. non-disjunction -------------------------------------------------------------------------
  const KARY = [
    { k: 'down', name: 'karyotype A', extra: 21, count: 47, sex: 'XX', opts: [['An extra chromosome 21', ''], ['A missing chromosome 21', 'Count the chromosomes above number 21.'], ['Nothing unusual', 'Compare number 21 with the pairs next to it.']], right: 0, why: 'Three copies is a <b>trisomy</b>. Trisomy 21 causes <b>Down syndrome</b>. The cell has 47 chromosomes.' },
    { k: 'turner', name: 'karyotype B', extra: 0, count: 45, sex: 'X', opts: [['An extra X', 'Look at the last group. How many are there?'], ['Only one X and no second sex chromosome', ''], ['A missing chromosome 1', 'There are two of chromosome 1.']], right: 1, why: 'One copy where there should be two is a <b>monosomy</b>. A single X causes <b>Turner syndrome</b>. The cell has 45 chromosomes.' },
    { k: 'kline', name: 'karyotype C', extra: 0, count: 47, sex: 'XXY', opts: [['An extra sex chromosome: XXY', ''], ['Two copies of Y', 'The X is the longer one and the Y is short.'], ['Nothing unusual', 'Count the last group.']], right: 0, why: 'XXY causes <b>Klinefelter syndrome</b>. The cell has 47 chromosomes.' },
  ];
  const F = { where: null, guess: {}, u: 3, on: false, seen: {}, q: {}, kary: -1 };
  const FR = { I: ['0', 'No gamete is normal: two have an extra chromosome and two are missing one.'], II: ['2', 'Two are normal. One has an extra chromosome and one is missing one.'] };
  function karyo(K) {
    head(`${K.name}: what is unusual?`); let n = 0; const W0 = 82, size = i => 34 - i * 0.98;
    for (let i = 1; i <= 23; i++) {
      const r = i <= 12 ? 0 : 1, c = r ? i - 13 : i - 1, x = 50 + c * W0 + (r ? 40 : 0), y = r ? 430 : 200, sex = i === 23, list = sex ? [...K.sex].map(s => (s === 'X' ? 27 : 13)) : Array(i === K.extra ? 3 : 2).fill(Math.max(13, size(i) * 1.1));
      list.forEach((h, j) => { const cx = x + (j - (list.length - 1) / 2) * 17; G.ctx.lineCap = 'round'; line([[cx, y - h], [cx, y + h]], '#c9b8e6', 11); for (let b = 0; b < 4; b++) line([[cx - 5, y - h * 0.7 + b * h * 0.45], [cx + 5, y - h * 0.7 + b * h * 0.45]], '#5c4a86', 3); n++; });
      text(sex ? 'X / Y' : String(i), x, y + 62, 16, DIM, 'center', 700);
    }
    text(`${K.count} chromosomes in this cell`, 500, 575, 22, WHITE, 'center', 800); if (G.on('labels')) text('a karyotype is a photo of all the chromosomes, sorted into pairs', 500, 608, 16, DIM, 'center', 600);
  }
  const fault = {
    draw(dt) {
      if (F.kary >= 0) return karyo(KARY[Math.min(2, F.kary)]);
      if (F.on) { F.u = Math.min(8, F.u + dt * 1.1); if (F.u >= 8) { F.on = false; F.seen[F.where] = true; G.render(); } }
      const o = { cross: false, flip: [0, 0], fault: F.where }; head(F.on ? M.STAGES[Math.floor(F.u)] : F.where ? `a mistake in meiosis ${F.where}` : 'choose where the mistake happens'); cell(o, F.u, 290); key(500);
      if (F.where && F.on && ((F.where === 'I' && F.u > 3.2 && F.u < 5.2) || (F.where === 'II' && F.u > 6.2 && F.u < 7.8))) text('the short ones did not separate!', 500, 72, 22, BAD, 'center', 800);
      if (F.u >= 8) M.gametes(o).forEach((g, i) => text(g.length === 2 ? 'normal' : g.length > 2 ? 'one extra' : 'one missing', 500 + CELLS[8][i], 450, 19, g.length === 2 ? GOOD : BAD, 'center', 800));
    },
    side() {
      if (F.kary >= 0) {
        const K = KARY[Math.min(2, F.kary)], ok = F.q[K.k] === K.right;
        return `<p class="small muted">Karyotype ${Math.min(3, F.kary + 1)} of 3</p><h2>Read the karyotype</h2><p>Each number should have <b>two</b> chromosomes. The last group should be XX or XY.</p>${ask(F.q, K.k, 'What do you notice?', K.opts, K.right, K.why)}${ok ? (F.kary < 2 ? row(btn('data-kary="1"', 'Next karyotype')) : G.finished('you can spot non-disjunction', 'One failed separation in one cell can change a whole karyotype. Having one or a few chromosomes extra or missing is called <b>aneuploidy</b>. Having whole extra sets is called <b>polyploidy</b>. It is common in plants, such as bread wheat.') + row(btn('data-mode="versus"', 'Next: meiosis or mitosis?'))) : ''}`;
      }
      let h = `<h2>When it goes wrong</h2><p>Sometimes chromosomes fail to separate. This is <b>non-disjunction</b>. Here it happens to the short chromosomes.</p><h3>1. Where does it fail?</h3>${chips('where', F.where, [['I', `${F.seen.I ? '✓ ' : ''}Meiosis I: a pair stays together`], ['II', `${F.seen.II ? '✓ ' : ''}Meiosis II: two sisters stay together`]], { stack: true, off: F.on })}`;
      if (!F.where) return h;
      const g = F.guess[F.where], done = F.seen[F.where] && !F.on, R = FR[F.where];
      h += `<h3>2. Predict: how many of the 4 gametes will be normal?</h3>${chips('guess', g, [['0', '0'], ['2', '2'], ['3', '3']], { off: F.on || F.seen[F.where] })}${row(btn('data-go="1"', F.on ? 'Watch the short ones…' : F.seen[F.where] ? 'Watch again' : 'Run meiosis', !!F.seen[F.where], !g || F.on))}`;
      if (done) h += fb(g === R[0] ? 'good' : 'bad', `${g === R[0] ? 'Your prediction was right.' : 'That prediction was not right.'} ${R[1]}`);
      if (F.seen.I && F.seen.II && !F.on) {
        h += ask(F.q, 'tri', 'A gamete with one extra short chromosome (3 in total) joins a normal one (2). What does the new cell have?', [['3 short chromosomes', ''], ['4 short chromosomes', 'Count: 2 short ones from this gamete and 1 from the normal one.'], ['2 short chromosomes', 'That would be normal. This gamete brought one too many.']], 0, 'Three copies of one chromosome is called a <b>trisomy</b>. Every cell in the body will copy it.');
        if (F.q.tri === 0) h += row(btn('data-kary="1"', 'See it in real karyotypes'));
      }
      return h;
    },
    click(d) { took(F.q, d); if (d.where && !F.on) { F.where = d.where; F.u = 3; } if (d.guess && !F.seen[F.where]) F.guess[F.where] = d.guess; if (d.go) { F.u = 3; F.on = true; } if (d.kary) F.kary++; if (d.again) Object.assign(F, { where: null, guess: {}, u: 3, seen: {}, q: {}, kary: -1 }); },
  };

  // ---- 4. meiosis or mitosis ----------------------------------------------------------------------
  // Small still pictures: a cell with single chromatids or X shapes.
  function mini(x, y, r, list, tag) { dot(x, y, r + 4, '#7fb7a6'); dot(x, y, r, '#1d4a50'); list.forEach(([dx, dy, pair, home, X2]) => { const c = { pair, home, segs: [home, home, home] }; if (X2) { chromatid(x + dx - 7, y + dy, c, -1, 0.9); chromatid(x + dx + 7, y + dy, c, 1, 0.9); } else chromatid(x + dx, y + dy, c, 0, 0.9); }); if (tag) text(tag, x, y + r + 26, 18, DIM, 'center', 700); }
  const FULL = [[-48, -20, 0, 'm'], [-16, 20, 0, 'p'], [20, -20, 1, 'm'], [50, 20, 1, 'p']];
  const MI = 'Meiosis', MT = 'Mitosis';
  const C = (title, story, right, good, bad, draw) => ({ title, story, ask: 'Which division is it?', fixed: true, options: [[MT, right === MT ? good : bad, right === MT], [MI, right === MI ? good : bad, right === MI]], draw });
  const versus = P.cases({ title: 'Meiosis or mitosis?', word: 'Cell', list: [
    C('A scraped knee', 'You scrape your knee. New skin cells fill the gap over a week.', MT, 'Skin cells need the full set of chromosomes, identical to the ones they replace.', 'Meiosis would give skin cells with half the instructions.', () => { mini(280, 300, 100, FULL, 'skin cell'); text('→', 430, 300, 60, GOLD); mini(570, 300, 90, FULL); mini(790, 300, 90, FULL, 'identical'); }),
    C('Pollen in a grevillea', 'In a grevillea flower, cells divide to make pollen. Each cell that results has half the chromosomes.', MI, 'Half the number means pairs have been separated, which only happens in meiosis.', 'Mitosis keeps the number the same. This one halves it.', () => { mini(230, 300, 95, FULL, 'before'); text('→', 370, 300, 60, GOLD); [[480, 215], [640, 215], [480, 400], [640, 400]].forEach(([x, y], i) => mini(x + 60, y, 68, [[-20, 0, 0, i % 2 ? 'm' : 'p'], [24, 0, 1, i < 2 ? 'm' : 'p']])); }),
    C('Side by side', 'You look down a microscope and see homologous chromosomes lined up <b>in pairs</b> across the middle of a cell.', MI, 'Pairing up is the sign of meiosis I. In mitosis, chromosomes line up in single file and ignore their partner.', 'In mitosis the pairs never come together. They line up in single file.', () => mini(500, 310, 190, [[-34, -70, 0, 'm', 1], [34, -70, 0, 'p', 1], [-34, 70, 1, 'p', 1], [34, 70, 1, 'm', 1]])),
    C('Single file', 'This cell has <b>all 4</b> of the animal’s chromosomes, lined up in <b>single file</b>.', MT, 'All 4 chromosomes in single file means the sisters are about to separate, so both new cells get all 4.', 'Meiosis II does line up in single file, but by then each cell has only 2 chromosomes, not 4.', () => mini(500, 310, 215, [[0, -145, 0, 'm', 1], [0, -40, 0, 'p', 1], [0, 45, 1, 'm', 1], [0, 115, 1, 'p', 1]])),
    C('A growing joey', 'A fertilised kangaroo egg divides again and again until there are billions of cells, all with the same DNA.', MT, 'Growth uses mitosis. Meiosis happened earlier, to make the egg and sperm.', 'Meiosis made the egg and sperm. After they join, growth needs identical cells.', (g, s) => { const n = Math.min(4, Math.floor(s.t % 7)); const k = 2 ** n; for (let i = 0; i < k; i++) { const cols = Math.ceil(Math.sqrt(k)), r = 150 / cols; dot(500 + (i % cols - (cols - 1) / 2) * r * 2.1, 310 + (Math.floor(i / cols) - (Math.ceil(k / cols) - 1) / 2) * r * 2.1, r, '#1d4a50'); dot(500 + (i % cols - (cols - 1) / 2) * r * 2.1, 310 + (Math.floor(i / cols) - (Math.ceil(k / cols) - 1) / 2) * r * 2.1, r * 0.4, '#7fb7a6'); } text(`${k} cell${k > 1 ? 's' : ''}`, 500, 540, 22, WHITE, 'center', 700); }),
    C('Swapped tips', 'Four cells come from one. In some of them, a chromosome is part orange and part blue.', MI, 'A mixed chromosome is evidence of crossing over, which is a normal part of meiosis.', 'Crossing over needs the pairs to come together, and that is a feature of meiosis.', () => M.gametes({ cross: true, flip: [0, 1] }).forEach((g, i) => { const x = 170 + i * 220; dot(x, 310, 94, '#7fb7a6'); dot(x, 310, 90, '#1d4a50'); g.forEach(c => chromatid(x + (c.pair ? 30 : -28), 310, c, 0, 1.1)); })),
  ], done: ['you can tell them apart', 'Mitosis: one division, two identical cells, for growth and repair. Meiosis: two divisions, four different cells with half the chromosomes, for reproduction.'] });

  G.start({ modes: { start, walk, mix, fault, versus } });
})();
