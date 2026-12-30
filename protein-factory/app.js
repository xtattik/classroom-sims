// Protein Factory: the page.
(function () {
  'use strict';
  const M = window.ProtModel, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', INK = '#10202e';
  const BASE = { A: '#7fd48a', T: '#ff8f7a', U: '#ffb45c', G: '#6fc3ff', C: '#c79bff' }, NAME = { A: 'adenine', T: 'thymine', U: 'uracil', G: 'guanine', C: 'cytosine' };
  const HUE = { Met: '#ffd166', Val: '#7fd48a', His: '#c79bff', Leu: '#ffb45c', Thr: '#6fc3ff', Pro: '#ff9ac1', Glu: '#ff8f7a', Lys: '#8fe3dc' };
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t;
  function ask(store, id, q, opts, right, because) {
    const v = store[id]; return `<h3>${q}</h3>${chips('q', v === undefined ? null : `${id}:${v}`, opts.map((o, i) => [`${id}:${i}`, o[0]]), { stack: true, off: v === right })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', 'Not that one. ' + opts[v][1])}`;
  }
  const took = (store, d) => { if (d.q) { const [id, v] = d.q.split(':'); store[id] = +v; } };

  // ---- pictures -----------------------------------------------------------------------------------
  function base(x, y, b, s, up, dim) { G.ctx.globalAlpha = dim ? 0.3 : 1; box(x - s / 2 + 1, y - s * 0.6, s - 2, s * 1.2, 5, BASE[b] || '#35506a'); text(b, x, y, s * 0.72, INK, 'center', 800); G.ctx.globalAlpha = 1; }
  const strand = (y, x0, x1, col) => line([[x0, y], [x1, y]], col, 7);
  function bead(x, y, a, r, bad) { dot(x, y, r + 2, bad ? '#fff' : INK); dot(x, y, r, HUE[a] || '#cfd8e0'); text(a, x, y, r * 0.75, INK, 'center', 800); }
  // Letters of a sequence in groups of three.
  function letters(seq, x, y, s, gap, opt) { const o = opt || {}; [...seq].forEach((b, i) => { const bx = x + i * s + (o.split ? Math.floor(i / 3) * gap : 0); base(bx, y, b, s, false, o.dim && o.dim(i)); if (o.mark === i) { G.ctx.strokeStyle = '#fff'; G.ctx.lineWidth = 3; G.ctx.strokeRect(bx - s / 2, y - s * 0.7, s, s * 1.4); } }); }
  function chain(list, x, y, r, from, step) { list.forEach((a, i) => { if (i) line([[x + (i - 1) * step, y], [x + i * step, y]], '#8aa0b4', 5); }); list.forEach((a, i) => bead(x + i * step, y, a, r, from && from[i] !== undefined && from[i] !== a)); }
  function table(hi, y0) {
    const X = 130, Y = y0 || 118, w = 186, h = 27; text('second letter', X + 2 * w - 30, Y - 48, 15, DIM, 'center', 700); [...M.B].forEach((b, j) => base(X + j * w + 70, Y - 22, b, 22));
    text('first', 55, Y - 22, 14, DIM, 'center', 700); text('letter', 55, Y - 6, 14, DIM, 'center', 700);
    [...M.B].forEach((a, i) => { base(55, Y + 54 + i * (4 * h + 8), a, 26); [...M.B].forEach((b, j) => { box(X + j * w - 30, Y + i * (4 * h + 8), w - 8, 4 * h + 2, 8, '#1b3147'); [...M.B].forEach((c, k) => { const cod = a + b + c, on = hi && cod.startsWith(hi), y = Y + 15 + i * (4 * h + 8) + k * h; if (on) box(X + j * w - 27, y - 12, w - 14, 24, 5, hi.length === 3 ? '#8a6a10' : '#2f5a78'); text(cod, X + j * w + 20, y, 17, WHITE, 'center', 700); const am = M.amino(cod); text(am, X + j * w + 105, y, 17, am === 'STOP' ? BAD : am === 'Met' ? GOLD : '#cfe3f3', 'center', 700); }); }); });
  }

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const intro = [
    { t: 'The recipe stays in the office', p: '<p>Think of a restaurant. The master recipe book never leaves the office. The chef copies <b>one recipe</b> onto a card and takes the card to the kitchen.</p><ul><li>Recipe book: <b>DNA</b>, in the nucleus</li><li>Recipe card: <b>messenger RNA (mRNA)</b></li><li>Kitchen: a <b>ribosome</b>, in the cytoplasm</li><li>The meal: a <b>protein</b></li></ul>',
      fig: (g, t) => { head('from DNA to protein'); dot(250, 300, 190, '#7fb7a6'); dot(250, 300, 185, '#1d4a50'); text('nucleus', 250, 460, 20, WHITE, 'center', 700); for (let i = 0; i < 12; i++) { const y = 210 + i * 14, a = i * 0.55; line([[170 + Math.sin(a) * 22, y], [170 - Math.sin(a) * 22, y]], '#8aa0b4', 3); dot(170 + Math.sin(a) * 22, y, 6, '#ff9a5c'); dot(170 - Math.sin(a) * 22, y, 6, '#6fc3ff'); } text('DNA', 170, 185, 18, WHITE, 'center', 800); const u = (t % 6) / 6, x = 240 + ease(u * 1.4) * 420; for (let i = 0; i < 9; i++) dot(x + i * 12, 300 + Math.sin(i + t * 3) * 5, 6, '#ffb45c'); text('mRNA', x + 48, 270, 18, '#ffb45c', 'center', 800); dot(730, 340, 50, '#5f7f9a'); dot(730, 280, 34, '#7896b0'); text('ribosome', 730, 420, 18, WHITE, 'center', 700); if (u > 0.7) chain(['Met', 'Val', 'His'].slice(0, 1 + Math.floor((u - 0.7) * 10)), 800, 210, 24, null, 52); text('protein', 850, 160, 18, WHITE, 'center', 800); },
      ask: ['Why copy the gene instead of sending the DNA itself?', ['The DNA stays safe in the nucleus, and many copies can be made', 'DNA has no useful information'], 0, 'A stained recipe card can be replaced. The book can’t.'] },
    { t: 'Two steps with similar names', p: '<p><b>Transcription</b> copies a gene from DNA into mRNA. To transcribe is to write out a copy, in the same kind of code.</p><p><b>Translation</b> turns the mRNA code into a chain of amino acids. To translate is to change language: from bases to amino acids.</p>',
      fig: () => { head('two steps'); Les.Fig.flow(G, ['DNA', 'mRNA', 'polypeptide', 'folded|protein'], undefined, 270); ['transcription|in the nucleus', 'translation|at a ribosome', 'folding'].forEach((t, i) => t.split('|').forEach((q, j) => text(q, 270 + i * 230, 420 + j * 28, 20, j ? DIM : GOLD, 'center', 700))); },
      ask: ['Where does translation happen?', ['In the nucleus', 'At a ribosome'], 1, 'The mRNA leaves the nucleus and is read by a ribosome.'] },
    { t: 'RNA is not quite DNA', p: '<p>DNA has two strands and uses A, T, C and G. RNA has <b>one</b> strand, a different sugar (<b>ribose</b>, not deoxyribose), and uses <b>U (uracil)</b> where DNA has T.</p><p>So when copying DNA into RNA: C pairs with G, G pairs with C, T pairs with A, and A pairs with <b>U</b>.</p>',
      fig: () => { head('pairing rules for copying DNA into RNA'); text('DNA', 200, 230, 24, WHITE, 'center', 800); text('mRNA', 200, 390, 24, WHITE, 'center', 800); 'CGTA'.split('').forEach((b, i) => { const x = 350 + i * 140; base(x, 230, b, 70); line([[x, 280], [x, 340]], GOLD, 4, [6, 6]); base(x, 390, M.RNA[b], 70); }); },
      ask: ['The DNA base is A. Which RNA base pairs with it?', ['T', 'U', 'G'], 1, 'RNA has no T, so A pairs with U.'] },
    { t: 'Three letters, one amino acid', p: '<p>The ribosome reads mRNA in groups of three, called <b>codons</b>. Each codon stands for one <b>amino acid</b>.</p><p>AUG means “start here” and also codes for the amino acid methionine (Met). Three codons mean “stop”.</p>',
      fig: () => { head('codons'); letters('AUGGUGCAUUAA', 160, 250, 52, 24, { split: true }); ['Met', 'Val', 'His'].forEach((a, i) => { bead(212 + i * 180, 400, a, 42); line([[212 + i * 180, 295], [212 + i * 180, 350]], GOLD, 3); }); text('stop', 752, 400, 30, BAD, 'center', 800); line([[752, 295], [752, 370]], GOLD, 3); },
      ask: ['How many amino acids would 12 bases code for, if none of the codons is a stop?', ['12', '4', '3'], 1, '12 ÷ 3 = 4 codons, so 4 amino acids.'] },
  ];
  const start = Les.tab(intro, ['Next: copy the gene', 'data-mode="copy"']);

  // ---- 1. transcription ---------------------------------------------------------------------------
  const T = { n: 0, miss: '', bad: 0, x: 0, q: {} }, COPYLEN = 12, TEMP = M.template(M.CODING), MRNA = M.mrna(M.CODING);
  const copy = {
    draw(dt) {
      const auto = T.n >= COPYLEN; T.x = auto ? Math.min(30, T.x + dt * 9) : T.n; const n = Math.floor(T.x), s = 30, x0 = 65; head('transcription: copy the template strand');
      strand(150, 45, 955, '#8a6a3c'); strand(330, 45, 955, '#8a6a3c'); const at = Math.min(29, n), ex = x0 + at * s;
      if (n < 30) { G.ctx.beginPath(); G.ctx.ellipse(ex, 265, 105, 160, 0, 0, 7); G.ctx.fillStyle = 'rgba(120,150,190,.28)'; G.ctx.fill(); if (G.on('labels')) text('RNA polymerase', Math.max(130, Math.min(870, ex)), 88, 17, '#cfe3f3', 'center', 700); }
      [...M.CODING].forEach((b, i) => { const open = Math.abs(i - at) < 4 && n < 30; base(x0 + i * s, open ? 178 : 215, b, s - 2, false, true); base(x0 + i * s, open ? 305 : 285, TEMP[i], s - 2); }); if (n < 30) { G.ctx.strokeStyle = GOLD; G.ctx.lineWidth = 4; G.ctx.strokeRect(ex - s / 2 - 1, 282, s + 2, 46); }
      if (G.on('labels')) { text('coding strand (not read)', 45, 124, 15, DIM, 'left', 700); text('template strand (read by the enzyme)', 45, 356, 15, DIM, 'left', 700); text('mRNA', 45, 420, 17, '#ffb45c', 'left', 800); }
      if (n) { strand(485, 45, x0 + n * s, '#b06a2a'); letters(MRNA.slice(0, n), x0, 460, s - 0, 0); }
      if (n >= 30 && G.on('labels')) text('finished: the mRNA leaves the nucleus', 500, 560, 22, GOOD, 'center', 800); else if (G.on('labels')) text(`DNA base to copy: ${TEMP[at]} (${NAME[TEMP[at]]})`, 500, 560, 22, GOLD, 'center', 800);
    },
    side() {
      const done = T.n >= COPYLEN; let h = `<h2>Copy the gene</h2><p>You are <b>RNA polymerase</b>, the enzyme that builds mRNA. Read the gold-boxed base on the <b>template strand</b> and add the RNA base that pairs with it.</p>`;
      if (!done) return h + `<h3>Base ${T.n + 1} of ${COPYLEN}: which RNA base pairs with ${TEMP[T.n]}?</h3>${chips('base', null, ['A', 'U', 'G', 'C', 'T'].map(b => [b, b]))}${T.miss ? fb('bad', T.miss) : T.n ? fb('good', `${TEMP[T.n - 1]} pairs with ${MRNA[T.n - 1]}.`) : ''}`;
      h += fb('good', `You copied ${COPYLEN} bases${T.bad ? ` with ${T.bad} wrong ${T.bad === 1 ? 'try' : 'tries'}` : ' without a mistake'}. The enzyme does the rest at about 40 bases a second.`);
      h += ask(T.q, 'same', 'Compare the mRNA with the coding strand at the top. What do you notice?', [['They are the same, except U replaces T', ''], ['They are complete opposites', 'Look again, base by base. Find a place where they differ.'], ['There is no pattern', 'Line up the first six letters of each.']], 0, 'Both pair with the template strand, so they match. That is why it is called the coding strand.');
      if (T.q.same === 0) h += ask(T.q, 'prac', 'Try one without the picture. The template strand reads TACCGA. What is the mRNA?', [['ATGGCT', 'That has T in it. RNA uses U.'], ['AUGGCU', ''], ['UACCGA', 'That copies the letters. They must pair.']], 1, 'T→A, A→U, C→G, C→G, G→C, A→U.');
      if (T.q.prac === 1) h += G.finished('you transcribed a gene', 'The mRNA now carries the message out of the nucleus.') + row(btn('data-mode="build"', 'Next: build the protein'));
      return h;
    },
    click(d) { took(T.q, d); if (d.base && T.n < COPYLEN) { if (d.base === MRNA[T.n]) { T.n++; T.miss = ''; T.x = T.n; } else { T.bad++; const t = TEMP[T.n]; T.miss = d.base === 'T' ? 'RNA has no T. It uses U instead.' : `${d.base} doesn’t pair with ${t}. ${t === 'A' ? 'A pairs with U in RNA.' : t === 'T' ? 'T pairs with A.' : 'C and G pair with each other.'}`; } } if (d.again) Object.assign(T, { n: 0, miss: '', bad: 0, x: 0, q: {} }); },
  };

  // ---- 2. translation -----------------------------------------------------------------------------
  const CO = M.codons(M.CODING), Z = { i: 0, miss: '', q: {}, t: 1, opts: null, fin: false };
  const decoy = { AUG: ['AUG', 'UAG'], GUG: ['CUC', 'GUG'], CAU: ['CAU', 'GUU'], CUG: ['GUC', 'CAC'] };
  const HAND = 4;
  const opts = i => { const right = M.anticodon(CO[i]), all = [right, ...(decoy[CO[i]] || []).filter(x => x !== right), 'CCC'].slice(0, 3); return G.shuffle(all); };
  const building = () => Z.i < CO.length && Z.i < HAND, look = () => Math.min(3, Z.i - HAND);
  const build = {
    draw(dt) {
      Z.t = Math.min(1, Z.t + dt * 1.6); const i = Math.min(Z.i, 9);
      if (Z.i >= HAND && !Z.fin) { head(`look up the codon: ${CO[i]}`); table(Z.q[`l${look()}`] !== undefined ? CO[i] : CO[i][0]); text(`chain so far: ${CO.slice(0, i).map(M.amino).join(' – ')}`, 500, 617, 19, GOLD, 'center', 700); return; }
      head(Z.fin ? 'the finished polypeptide' : 'translation: match the tRNA to the codon'); const s = 40, gap = 14, w = 3 * s + gap, mid = Z.fin ? 9 : i, shift = 430 - (Z.fin ? 4.2 : lerp(Math.max(0, i - 1), i, ease(Z.t))) * w;
      if (!Z.fin) { dot(500, 440, 150, '#33506a'); G.ctx.beginPath(); G.ctx.ellipse(500, 330, 180, 135, 0, 0, 7); G.ctx.fillStyle = '#3e617f'; G.ctx.fill(); if (G.on('labels')) text('ribosome', 660, 560, 18, WHITE, 'left', 700); }
      G.ctx.save(); G.ctx.beginPath(); G.ctx.rect(20, 0, 960, 640); G.ctx.clip(); strand(505, 20, 980, '#b06a2a'); letters(MRNA, shift + s / 2 + 10 - 5, 470, s, gap, { split: true, dim: k => !Z.fin && Math.floor(k / 3) !== mid });
      if (G.on('numbers')) CO.forEach((_, k) => text(`${k + 1}`, shift + k * w + 65, 530, 14, DIM, 'center', 700)); G.ctx.restore();
      if (Z.fin) { chain(CO.slice(0, 9).map(M.amino), 130, 260, 38, null, 92); if (G.on('labels')) text('9 amino acids joined by peptide bonds', 500, 345, 20, DIM, 'center', 700); return; }
      const trna = (x, k, a) => { G.ctx.globalAlpha = a; line([[x, 330], [x, 385]], '#d9c9a3', 16); line([[x - 48, 390], [x + 48, 390]], '#d9c9a3', 12); letters(M.anticodon(CO[k]), x - s, 418, s - 2, 0); bead(x, 292, M.amino(CO[k]), 34); G.ctx.globalAlpha = 1; };
      const done = CO.slice(0, i).map(M.amino); chain(done, 500 - i * 78, 150, 32, null, 78); if (i && Z.t < 1) trna(500 - w * ease(Z.t), i - 1, 1 - Z.t);
      if (G.on('labels')) { text('growing chain', 500, 88, 17, DIM, 'center', 700); text('?', 500, 292, 60, GOLD, 'center', 800); text(`codon ${CO[i]}`, 500, 575, 21, GOLD, 'center', 800); }
    },
    side() {
      let h = '<h2>Build the protein</h2>';
      if (building()) {
        Z.opts = Z.opts || opts(Z.i);
        return h + `<p>A <b>transfer RNA (tRNA)</b> carries one amino acid. Its three bases, the <b>anticodon</b>, must pair with the codon.</p><h3>The codon is ${CO[Z.i]}. Which tRNA fits?</h3>${chips('trna', null, Z.opts.map(o => [o, `anticodon ${o}`]), { stack: true })}${Z.miss ? fb('bad', Z.miss) : Z.i ? fb('good', `${CO[Z.i - 1]} pairs with ${M.anticodon(CO[Z.i - 1])}, which brings ${M.amino(CO[Z.i - 1])} (${M.FULL[M.amino(CO[Z.i - 1])]}).`) : ''}`;
      }
      if (!Z.fin) {
        const k = look(), c = CO[Z.i], a = M.amino(c), pool = [['Thr', 'Ser', 'Asn'], ['Pro', 'Leu', 'His'], ['Glu', 'Asp', 'Gly'], ['STOP', 'Tyr', 'Lys']][k];
        const cur = Z.q[`l${k}`];
        h += `<p>You matched ${HAND} tRNAs. Scientists use a <b>codon table</b> to do this faster.</p><ol class="small"><li>First letter: choose the <b>row</b>.</li><li>Second letter: choose the <b>column</b>.</li><li>Third letter: find the line in that box.</li></ol>`;
        h += ask(Z.q, `l${k}`, `What does ${c} code for?`, pool.map(p => [p, `First letter ${c[0]} (row), second letter ${c[1]} (column), third letter ${c[2]}.`]), pool.indexOf(a), a === 'STOP' ? '<b>UAA</b> has no tRNA. The ribosome lets go and the chain is released.' : `${c} is ${M.FULL[a]}.${c === 'GAG' ? ' The next codon is GAG again, then AAG (Lys).' : ''}`);
        return h + (cur === pool.indexOf(a) ? row(btn('data-codon="1"', a === 'STOP' ? 'See the finished chain' : 'Next codon')) : '');
      }
      h += `<p>Met – Val – His – Leu – Thr – Pro – Glu – Glu – Lys. This is the real start of <b>beta-globin</b>, part of the haemoglobin that carries oxygen in your blood.</p>`;
      h += ask(Z.q, 'code', 'There are 64 codons but only 20 amino acids. What does that mean?', [['Most amino acids have more than one codon', ''], ['44 codons do nothing', 'Every codon means something. Three are stops and the other 61 are amino acids.'], ['Each codon can mean several amino acids', 'It is the other way around. One codon always means the same thing.']], 0, 'Leucine has six codons. This spare room protects us from some mutations, as you will see in activity 4.');
      if (Z.q.code === 0) h += ask(Z.q, 'roles', 'Which one brings the amino acids to the ribosome?', [['mRNA', 'mRNA carries the message.'], ['tRNA', ''], ['DNA', 'DNA stays in the nucleus.']], 1, 'tRNA is the adaptor: an anticodon at one end, and an amino acid at the other.');
      if (Z.q.roles === 1) h += G.finished('you translated a gene', 'The chain now folds. Its order of amino acids decides its shape, and its shape decides what it can do.') + row(btn('data-mode="splice"', 'Next: one gene, two proteins'));
      return h;
    },
    click(d) {
      took(Z.q, d);
      if (d.trna && building()) { if (d.trna === M.anticodon(CO[Z.i])) { Z.i++; Z.t = 0; Z.miss = ''; Z.opts = null; } else Z.miss = d.trna === CO[Z.i] ? 'That is the same as the codon. It has to <b>pair</b> with it.' : `Check each letter: A with U, C with G. ${d.trna} doesn’t pair with ${CO[Z.i]}.`; }
      if (d.codon) { if (CO[Z.i] === 'GAG') Z.i += 3; else Z.i++; if (Z.i >= CO.length) Z.fin = true; }
      if (d.again) Object.assign(Z, { i: 0, miss: '', q: {}, t: 1, opts: null, fin: false });
    },
  };

  // ---- 3. splicing --------------------------------------------------------------------------------
  const EX = [1, 2, 3, 4, 5, 6], EXC = ['#7fd48a', '#ffd166', '#ffb45c', '#c79bff', '#6fc3ff', '#ff9ac1'];
  const GOALS = { thyroid: ['Thyroid gland cell', 'calcitonin, a hormone that helps control calcium in the blood'], nerve: ['Nerve cell', 'CGRP, a signal that widens blood vessels'] };
  const S = { cell: 'thyroid', keep: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true }, intron: true, msg: null, got: {}, q: {}, a: 0 };
  const splice = {
    draw(dt) {
      S.a = clamp(S.a + (S.intron ? -dt : dt) * 1.6); const a = ease(S.a); head('from pre-mRNA to mRNA'); text('pre-mRNA: a copy of the whole gene', 500, 90, 18, WHITE, 'center', 700);
      const W = 86, gapI = 70, x0 = 75; line([[40, 160], [960, 160]], '#6d849a', 8); EX.forEach((e, i) => { const x = x0 + i * (W + gapI); box(x, 130, W, 60, 8, EXC[i]); text(`exon ${e}`, x + W / 2, 160, 17, INK, 'center', 800); if (i && G.on('labels')) text('intron', x - gapI / 2, 184, 14, DIM, 'center', 700); });
      const kept = EX.filter(e => S.keep[e]), step = lerp(W + gapI, W + 3, a), total = kept.length * W + (kept.length - 1) * (step - W); let x = 500 - total / 2; text('↓ cut and join ↓', 500, 235, 18, GOLD, 'center', 700);
      if (kept.length) { line([[x, 320], [x + total, 320]], '#6d849a', 8); kept.forEach((e, k) => { box(x + k * step, 290, W, 60, 8, EXC[e - 1]); text(`exon ${e}`, x + k * step + W / 2, 320, 17, INK, 'center', 800); }); } text(S.intron ? 'introns still in: a ribosome would read them as part of the message' : 'mRNA', 500, 380, 18, S.intron ? BAD : WHITE, 'center', 700);
      Object.keys(GOALS).forEach((k, i) => { const X = 60 + i * 450; box(X, 430, 430, 170, 14, S.cell === k ? '#24506a' : '#16283a'); text(GOALS[k][0], X + 215, 460, 20, GOLD, 'center', 800); const p = GOALS[k][1].split(', '); text(p[0], X + 215, 495, 20, WHITE, 'center', 800); text(p[1], X + 215, 522, 16, DIM, 'center', 600); if (S.got[k]) { M.SPLICE[k].forEach((e, j, l) => dot(X + 215 + (j - (l.length - 1) / 2) * 40, 565, 17, EXC[e - 1])); } else text('not made yet', X + 215, 565, 17, DIM, 'center', 600); });
    },
    side() {
      const both = S.got.thyroid && S.got.nerve;
      let h = `<h2>One gene, two proteins</h2><p>The first RNA copy has extra parts. <b>Introns</b> are cut out. <b>Exons</b> are joined together. (Exons are <b>ex</b>pressed. <b>Int</b>rons stay <b>in</b> the nucleus.)</p><p>Some cells join <b>different sets</b> of exons. This is <b>alternative splicing</b>. You can’t change the order.</p>
        <h3>1. Which cell are you?</h3>${chips('cell', S.cell, Object.keys(GOALS).map(k => [k, `${S.got[k] ? '✓ ' : ''}${GOALS[k][0]}`]))}<p class="small">${S.cell === 'thyroid' ? 'Recipe: exons 1, 2 and 3, then exon 4.' : 'Recipe: exons 1, 2 and 3, then skip exon 4, then exons 5 and 6.'}</p>
        <h3>2. Introns</h3>${chips('intron', S.intron ? 1 : 0, [[1, 'Leave in'], [0, 'Cut out']])}<h3>3. Exons to keep</h3><div class="chips">${EX.map(e => `<button type="button" class="chip" data-exon="${e}" aria-pressed="${!!S.keep[e]}">${S.keep[e] ? '✓ ' : ''}${e}</button>`).join('')}</div>${row(btn('data-make="1"', 'Send it to the ribosome'))}${S.msg ? fb(...S.msg) : ''}`;
      if (both) {
        h += ask(S.q, 'num', 'Humans have about 20,000 protein-coding genes, but far more kinds of protein. How?', [['Each cell has different genes', 'Nearly every cell in your body has the same genes.'], ['One gene can be spliced in several ways', ''], ['Proteins can copy themselves', 'Proteins are only made from mRNA.']], 1, 'Most human genes can be spliced in more than one way.');
        if (S.q.num === 1) h += G.finished('you made two proteins from one gene', 'This is the real human gene CALCA. Same DNA in both cells, different mRNA, different protein.') + row(btn('data-mode="mut"', 'Next: change a letter'));
      }
      return h;
    },
    click(d) {
      took(S.q, d); if (d.cell) { S.cell = d.cell; S.msg = null; } if (d.intron) { S.intron = d.intron === '1'; S.msg = null; } if (d.exon) { S.keep[d.exon] = !S.keep[d.exon]; S.msg = null; }
      if (d.make) { const want = M.SPLICE[S.cell], have = EX.filter(e => S.keep[e]), miss = want.filter(e => !have.includes(e)), extra = have.filter(e => !want.includes(e)); if (S.intron) S.msg = ['bad', 'The introns are still in. They would be read as part of the message and spoil the protein.']; else if (miss.length) S.msg = ['bad', `This cell needs exon ${miss.join(' and ')}.`]; else if (extra.length) S.msg = ['bad', `This cell leaves out exon ${extra.join(' and ')}.`]; else { S.got[S.cell] = true; S.msg = ['good', `You made ${GOALS[S.cell][1]}.${S.got.thyroid && S.got.nerve ? '' : ' Now be the other cell.'}`]; } }
      if (d.again) Object.assign(S, { cell: 'thyroid', keep: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true }, intron: true, msg: null, got: {}, q: {} });
    },
  };

  // ---- 4. mutations -------------------------------------------------------------------------------
  const KIND = { silent: ['Silent', 'The new codon means the <b>same</b> amino acid, so the protein doesn’t change.'], missense: ['Missense', 'One amino acid is <b>different</b>. That can matter a lot, a little or not at all.'], nonsense: ['Nonsense', 'The new codon is a <b>stop</b>, so the protein is cut short.'], frameshift: ['Frameshift', 'Every codon after the change is read differently, because the groups of three have <b>shifted</b>.'] };
  const OTHER = { start: 'You changed the start codon, so the ribosome doesn’t know where to begin. Try a letter further along.', stoplost: 'You removed the stop codon. The ribosome keeps reading past the end. Rare, but it happens.', same: 'That is the letter that was already there.', late: 'The groups shifted, but so close to the end that the protein is still the same. Try a letter nearer the start.' };
  const U = { i: 19, kind: 'swap', base: 'T', done: null, found: {}, guess: null, q: {}, tried: false };
  const mut = {
    draw() {
      const s = 27, gap = 6, x0 = 52, after = U.done ? U.done.after : M.CODING, X = i => x0 + i * s + Math.floor(i / 3) * gap, was = M.translate(M.CODING).chain; head(U.done ? KIND[U.done.e] ? `${KIND[U.done.e][0].toLowerCase()} mutation` : 'a change' : 'tap a letter, then change it');
      text('original DNA (coding strand)', 40, 78, 16, DIM, 'left', 700); letters(M.CODING, x0, 115, s, gap, { split: true, mark: U.i }); if (G.on('numbers')) CO.forEach((_, k) => text(k + 1, X(k * 3 + 1), 143, 13, DIM, 'center', 700));
      was.forEach((a, k) => bead(X(k * 3 + 1), 190, a, 30)); text('stop', X(28), 190, 18, BAD, 'center', 800);
      if (!U.done) { text('▲', X(U.i), 146, 18, GOLD); text(`letter ${U.i + 1} is ${M.CODING[U.i]}`, 500, 330, 26, GOLD, 'center', 800); return; }
      const n = after.length, cod = M.codons(after), tr = M.translate(after); text('changed DNA', 40, 285, 16, DIM, 'left', 700); letters(after, x0, 322, s, gap, { split: true, mark: U.done.kind === 'delete' ? -1 : U.done.i }); text('mRNA', 40, 372, 16, DIM, 'left', 700); letters(M.mrna(after), x0, 405, s, gap, { split: true });
      if (U.done.e === 'start') text('no start codon: no protein', 500, 490, 24, BAD, 'center', 800); else { tr.chain.forEach((a, k) => bead(X(k * 3 + 1), 480, a, 30, a !== was[k])); if (tr.stopped) text('stop', X(tr.chain.length * 3 + 1), 480, 18, BAD, 'center', 800); else text('no stop…', Math.min(945, X(tr.chain.length * 3 + 1) + 5), 480, 15, BAD, 'center', 800); }
      if (G.on('labels')) text('white rings mark amino acids that have changed', 500, 545, 16, DIM, 'center', 600);
      if (U.sick) { [0, 1].forEach(k => { const cx = 330 + k * 340; if (!k) { dot(cx, 595, 30, '#d9534f'); dot(cx, 595, 13, '#b83b37'); text('normal red blood cell', cx + 45, 595, 16, WHITE, 'left', 700); } else { G.ctx.beginPath(); G.ctx.moveTo(cx - 34, 612); G.ctx.quadraticCurveTo(cx, 540, cx + 34, 612); G.ctx.quadraticCurveTo(cx, 580, cx - 34, 612); G.ctx.fillStyle = '#d9534f'; G.ctx.fill(); text('sickle cell', cx + 45, 595, 16, WHITE, 'left', 700); } }); }
    },
    side() {
      const all = Object.keys(KIND).every(k => U.found[k]);
      let h = `<h2>Change a letter</h2><p>Find all four kinds of <b>point mutation</b>. Tap a letter in the picture, or use the buttons.</p>${chips('none', null, Object.keys(KIND).map(k => [k, `${U.found[k] ? '✓ ' : '○ '}${KIND[k][0]}`]), { off: true })}
        <h3>1. Choose a letter: ${U.i + 1} (${M.CODING[U.i]}), codon ${Math.floor(U.i / 3) + 1}</h3>${row(btn('data-mv="-1"', '◀ Left', true, U.i === 0), btn('data-mv="1"', 'Right ▶', true, U.i === 29))}
        <h3>2. What happens to it?</h3>${chips('kind', U.kind, [['swap', 'Substitute'], ['insert', 'Insert before it'], ['delete', 'Delete']])}${U.kind === 'delete' ? '' : chips('nb', U.base, [...'ATGC'].map(b => [b, b]))}
        <h3>3. Predict: how much will the protein change?</h3>${chips('guess', U.guess, [['none', 'Not at all'], ['one', 'One amino acid'], ['lots', 'A lot']])}${row(btn('data-mutate="1"', 'Make the change', false, !U.guess))}`;
      if (U.done) { const e = U.done.e, K = KIND[e]; if (K) { const real = e === 'silent' ? 'none' : e === 'missense' ? 'one' : 'lots', ok = U.done.guess === real; h += fb(ok ? 'good' : 'bad', `${ok ? 'Your prediction was right.' : 'That prediction was not right.'} <b>${K[0]}:</b> ${K[1]}`); } else h += fb('bad', OTHER[e]); }
      if (!all && U.tried) { const need = Object.keys(KIND).find(k => !U.found[k]); h += `<p class="small"><b>Hint:</b> ${{ silent: 'Try the third letter of a codon. For example, make letter 21 into A: GAA also means Glu.', missense: 'Try substituting the middle letter of a codon.', nonsense: 'Find a codon that is one letter away from TAA or TAG. GAG is close.', frameshift: 'Insert or delete a letter near the start.' }[need]}</p>`; }
      if (all) {
        h += ask(U.q, 'worst', 'Why do insertions and deletions usually do more damage than substitutions?', [['They change more letters', 'You only added or removed one letter.'], ['They shift every codon after them', ''], ['They always happen at the start', 'They can happen anywhere. Near the end they do less damage.']], 1, 'Substituting changes one codon. Shifting changes all the codons that follow.');
        if (U.q.worst === 1) h += `<h3>One last change: sickle cell</h3><p>In people with <b>sickle cell disease</b>, letter 20 is changed from A to T, so GAG becomes GTG.</p>${U.sick ? '' : row(btn('data-sickle="1"', 'Make that change'))}`;
        if (U.sick) h += ask(U.q, 'sick', 'What kind of mutation is it?', [['Silent', 'Look for the white ring.'], ['Missense', ''], ['Nonsense', 'The chain still has all 9 amino acids.']], 1, 'Glu becomes Val. Val avoids water, so haemoglobin sticks together when oxygen is low, and red blood cells bend into a sickle shape. One letter out of 3 billion.') + (U.q.sick === 1 ? G.finished('you made every kind of point mutation', 'What matters is what happens to the protein, not how many letters changed.') + row(btn('data-mode="trait"', 'Next: from gene to trait')) : '');
      }
      return h;
    },
    press(x, y) { if (y < 90 || y > 145) return; for (let i = 0; i < 30; i++) if (Math.abs(52 + i * 27 + Math.floor(i / 3) * 6 - x) < 14) { U.i = i; U.done = null; U.guess = null; U.sick = false; } },
    click(d) {
      took(U.q, d); const clear = () => { U.done = null; U.guess = null; U.sick = false; };
      if (d.mv) { U.i = Math.max(0, Math.min(29, U.i + +d.mv)); clear(); } if (d.kind) { U.kind = d.kind; clear(); } if (d.nb) { U.base = d.nb; clear(); } if (d.guess) { if (U.done) U.done = null; U.guess = d.guess; }
      if (d.mutate) { U.tried = true; let e = M.effect(M.CODING, U.kind, U.i, U.base); if (e === 'frameshift' && M.translate(M.change(M.CODING, U.kind, U.i, U.base)).chain.join() === M.translate(M.CODING).chain.join()) e = 'late'; U.done = { e, i: U.i, kind: U.kind, guess: U.guess, after: M.change(M.CODING, U.kind, U.i, U.base) }; if (KIND[e]) U.found[e] = true; U.guess = null; }
      if (d.sickle) { Object.assign(U, { i: 19, kind: 'swap', base: 'T', sick: true, done: { e: 'missense', i: 19, kind: 'swap', guess: 'one', after: M.change(M.CODING, 'swap', 19, 'T') } }); }
      if (d.again) Object.assign(U, { i: 19, kind: 'swap', base: 'T', done: null, found: {}, guess: null, q: {}, tried: false, sick: false });
    },
  };

  // ---- 5. gene to trait ---------------------------------------------------------------------------
  const steps = (list, hi) => list.forEach((t, i) => { const y = 120 + i * 105; box(250, y, 500, 70, 12, i === hi ? '#8a6a10' : '#24506a'); text(t, 500, y + 35, 20, WHITE, 'center', 700); if (i) text('↓', 500, y - 18, 24, GOLD, 'center', 800); });
  const trait = P.cases({ title: 'From gene to trait', word: 'Case', list: [
    { title: 'Levels of structure', story: 'A chain of amino acids is a protein’s <b>primary</b> structure. Parts of it coil or fold into sheets (<b>secondary</b>). The whole chain folds up (<b>tertiary</b>). Haemoglobin is four folded chains working together.', ask: 'What is four chains working together called?', options: [['Quaternary structure', '“Quaternary” means fourth. Not every protein has it, only those made of more than one chain.', true], ['Primary structure', 'That is the order of amino acids in one chain.'], ['Tertiary structure', 'That is how one chain folds.']],
      draw: () => { [['primary', 'order of amino acids'], ['secondary', 'coils and sheets'], ['tertiary', 'one folded chain'], ['quaternary', 'several chains']].forEach(([a, b], i) => { const x = 140 + i * 240; text(a, x, 440, 20, GOLD, 'center', 800); text(b, x, 470, 15, DIM, 'center', 600); }); for (let i = 0; i < 5; i++) dot(80 + i * 30, 280, 14, ['#ffd166', '#7fd48a', '#c79bff', '#ffb45c', '#6fc3ff'][i]); const g = G.ctx; g.lineCap = 'round'; g.strokeStyle = '#ffb45c'; g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(320 + i * 2, 280 + Math.sin(i / 5) * 28); g.stroke(); const blob = (x, y, r, c) => { g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 6.283, q = r * (1 + 0.22 * Math.sin(a * 5) + 0.12 * Math.sin(a * 8)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fillStyle = c; g.fill(); }; blob(620, 280, 50, '#7fd48a'); [[830, 245, '#ff8f7a'], [890, 245, '#6fc3ff'], [830, 310, '#6fc3ff'], [890, 310, '#ff8f7a']].forEach(q => blob(q[0], q[1], 32, q[2])); } },
    { title: 'Why shape matters', story: 'A mutation swaps one amino acid in an enzyme. The enzyme folds differently and its <b>active site</b> changes shape.', ask: 'What is the most likely result?', options: [['The substrate no longer fits, so the reaction slows or stops', 'Order decides shape, and shape decides function.', true], ['The enzyme works faster because it is new', 'A random change to a working shape rarely improves it.'], ['Nothing, because only one amino acid changed', 'It depends where. At the active site, one can be enough.']], draw: () => steps(['DNA sequence', 'amino acid sequence', 'shape of the protein', 'what the protein can do'], 2) },
    { title: 'The Siamese cat', story: 'Siamese cats have a version of a pigment enzyme that <b>only works when it is cool</b>. Their body is pale, but the ears, paws and tail are dark.', ask: 'Why are the ears dark?', options: [['The ears have different genes from the body', 'All of the cat’s cells have the same version of this gene.'], ['The ears are cooler, so the enzyme works there', 'Genes and environment work together to make a phenotype.', true], ['The ears get more sun', 'Sunlight isn’t the cause. Look for what the enzyme needs.']],
      draw: () => { const D = '#4a372c', L = '#e9dcc6'; G.ctx.lineCap = 'round'; line([[330, 400], [250, 330], [260, 240]], D, 22); G.ctx.beginPath(); G.ctx.ellipse(450, 390, 150, 85, 0, 0, 7); G.ctx.fillStyle = L; G.ctx.fill(); [360, 420, 510, 560].forEach(x => { line([[x, 440], [x, 505]], L, 28); line([[x, 505], [x, 530]], D, 28); }); [[610, 225], [690, 225]].forEach(([x, y]) => { G.ctx.beginPath(); G.ctx.moveTo(x - 32, y + 45); G.ctx.lineTo(x, y - 40); G.ctx.lineTo(x + 32, y + 45); G.ctx.fillStyle = D; G.ctx.fill(); }); dot(650, 305, 72, L); dot(650, 325, 38, D); dot(625, 295, 9, '#4aa3df'); dot(675, 295, 9, '#4aa3df'); text('cool: dark', 830, 215, 20, '#8fd0ff', 'center', 700); text('warm: pale', 450, 390, 20, INK, 'center', 700); } },
    { title: 'Identical twins', story: 'Identical twins start with the same DNA. By age 50, their cells often have different <b>chemical tags</b> on the DNA. The tags turn genes up or down without changing the letters.', ask: 'What are these changes called?', options: [['Mutations', 'A mutation changes the DNA sequence. The letters here are the same.'], ['Epigenetic changes', 'The sequence is the same, but which genes are used is different. Diet, smoking and age can all affect the tags.', true], ['Crossing over', 'That happens in meiosis, when gametes are made.']],
      draw: () => { [0, 1].forEach(k => { const y = 230 + k * 190; text(`twin ${k + 1}`, 90, y, 20, WHITE, 'center', 700); letters('ATGGTGCATCTGACT', 190, y, 44, 0); (k ? [1, 2, 7, 8, 12] : [4]).forEach(i => { line([[190 + i * 44, y - 28], [190 + i * 44, y - 48]], GOLD, 4); dot(190 + i * 44, y - 56, 11, GOLD); }); }); text('same letters, different tags', 500, 530, 20, DIM, 'center', 700); } },
    { title: 'RNA as a switch', story: 'Some small RNA molecules never become proteins. They stick to a matching mRNA, and the cell destroys that mRNA. This is called <b>RNA interference</b>.', ask: 'How could this be used as a medicine?', options: [['To stop a harmful protein from being made', 'No mRNA means no protein. Medicines that work this way are already used, for example for some inherited liver diseases.', true], ['To change a patient’s DNA letters', 'It acts on mRNA. The DNA is untouched.'], ['To make extra copies of a protein', 'It removes the message, so less protein is made.']],
      draw: (g, s) => { text('harmful mRNA', 500, 200, 20, WHITE, 'center', 700); const m = 'AUGCCUGAAUCG', cut = s.ok ? 30 * ease(s.t) : 0; [...m].forEach((b, i) => base(236 + i * 48 + (i > 5 ? cut : -cut), 290, b, 46)); const y = lerp(470, 348, ease(((G.clock % 4) / 4) * 1.6)); [...'GGACUU'].forEach((b, i) => base(236 + (i + 3) * 48 + (i > 2 ? cut : -cut), y, b, 46)); text('small RNA', 500, y + 55, 18, '#ffb45c', 'center', 700); } },
  ], done: ['you linked DNA to traits', 'DNA sequence → mRNA → amino acids → shape → function → trait, with the environment able to act along the way.'] });

  G.start({ modes: { start, copy, build, splice, mut, trait } });
})();
