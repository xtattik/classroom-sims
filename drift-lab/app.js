// Allele Drift Lab: the page.
(function () {
  'use strict';
  const M = window.DriftModel, G = window.Stage, P = window.Poe, Les = window.Lesson, graph = window.Bench.graph;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff', ORANGE = '#ff9a5c';
  const LINES = ['#ff9a5c', '#6fc3ff', '#7fd48a', '#c79bff', '#ffd166', '#ff9ac1'];
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t;
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  function ask(store, id, q, opts, right, because) {
    const v = store[id]; return `<h3>${q}</h3>${chips('q', v === undefined ? null : `${id}:${v}`, opts.map((o, i) => [`${id}:${i}`, o[0]]), { stack: true, off: v === right })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', 'Not that one. ' + opts[v][1])}`;
  }
  const took = (store, d) => { if (d.q) { const [id, v] = d.q.split(':'); store[id] = +v; } };

  // ---- pictures -----------------------------------------------------------------------------------
  // A beetle carrying two gene copies, shown as two dots on its back.
  function beetle(x, y, s, a, b) { const g = G.ctx; g.lineCap = 'round'; [-0.5, 0, 0.5].forEach(k => line([[x - s, y + k * s * 1.1], [x + s, y + k * s * 1.1]], '#51606e', s * 0.12)); dot(x, y - s * 0.9, s * 0.4, '#51606e'); g.beginPath(); g.ellipse(x, y, s * 0.78, s, 0, 0, 7); g.fillStyle = '#2c4256'; g.fill(); line([[x, y - s * 0.9], [x, y + s * 0.95]], '#51606e', 2); dot(x - s * 0.36, y, s * 0.26, a); dot(x + s * 0.36, y, s * 0.26, b); }
  const spot = (i, x, y, w, h) => { const c = 10, k = i % 80; return [x + (k % c + 0.5 + (rnd(k) - 0.5) * 0.3) * w / c, y + (Math.floor(k / c) + 0.5 + (rnd(k + 90) - 0.5) * 0.3) * h / 8]; };

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const herd = [[1, 1], [1, 0], [0, 0], [1, 0], [0, 0], [1, 1], [1, 0], [0, 0], [1, 0], [0, 0]], C2 = v => (v ? ORANGE : BLUE);
  const intro = [
    { t: 'Count the copies', p: '<p>Every beetle here has <b>two copies</b> of a gene. The gene comes in two versions, or <b>alleles</b>: orange and blue.</p><p>The <b>allele frequency</b> is the share of all the copies that are one version. Count dots, not beetles.</p>',
      fig: () => { head('10 beetles, 20 gene copies'); herd.forEach(([a, b], i) => beetle(180 + (i % 5) * 160, 220 + Math.floor(i / 5) * 190, 55, C2(a), C2(b))); if (G.on('labels')) text('each dot is one copy of the gene', 500, 540, 20, DIM, 'center', 700); },
      ask: ['There are 8 orange dots out of 20. What is the frequency of the orange allele?', ['8', '0.4', '0.2'], 1, '8 ÷ 20 = 0.4, which is 40%.'] },
    { t: 'Evolution is a change in the mix', p: '<p>If the allele frequency changes from one generation to the next, the population is <b>evolving</b>. Four things can change it:</p><ul><li><b>Mutation:</b> makes new alleles</li><li><b>Natural selection:</b> one allele helps survival or breeding</li><li><b>Gene flow:</b> individuals arrive or leave</li><li><b>Genetic drift:</b> pure chance</li></ul>',
      fig: () => { head('four ways to change allele frequency'); [['mutation', 'a new allele appears', '#54527e'], ['natural selection', 'one allele helps', '#3c6e58'], ['gene flow', 'newcomers bring alleles', '#2f6f8f'], ['genetic drift', 'chance', '#7a4a3a']].forEach(([a, b, c], i) => { const x = 270 + (i % 2) * 460, y = 210 + Math.floor(i / 2) * 200; box(x - 200, y - 75, 400, 150, 18, c); text(a, x, y - 18, 26, WHITE, 'center', 800); text(b, x, y + 24, 19, '#dfe8ee', 'center', 600); }); },
      ask: ['A cyclone kills beetles at random, whatever genes they have. Which one is this?', ['Natural selection', 'Genetic drift', 'Mutation'], 1, 'The survivors were lucky, not better suited.'] },
    { t: 'Chance is stronger in small groups', p: '<p>Toss a coin 10 times and you might easily get 7 heads. Toss it 1000 times and you will almost never get 700.</p><p>Parents pass on one of their two copies <b>at random</b>, like a coin toss. So chance can swing the mix a long way in a small population, but hardly at all in a big one.</p>',
      fig: () => { head('share of heads in 6 tries'); [[10, 'toss 10 times'], [1000, 'toss 1000 times']].forEach(([n, t], j) => { const x = 270 + j * 460; text(t, x, 110, 22, WHITE, 'center', 700); line([[x - 190, 320], [x + 190, 320]], GOLD, 2, [6, 6]); text('half', x + 200, 320, 15, GOLD, 'left', 700); (n === 10 ? [0.7, 0.4, 0.5, 0.2, 0.6, 0.8] : [0.51, 0.49, 0.5, 0.52, 0.49, 0.5]).forEach((v, i) => { box(x - 180 + i * 62, 500 - v * 360, 46, v * 360, 6, j ? '#6fc3ff' : '#ff9a5c'); text(v.toFixed(2), x - 157 + i * 62, 520, 15, DIM, 'center', 700); }); }); },
      ask: ['Where will allele frequency jump around more?', ['In a population of 10', 'In a population of 10,000'], 0, 'Fewer parents means fewer “coin tosses”, so chance matters more.'] },
  ];
  const start = Les.tab(intro, ['Next: draw the beads', 'data-mode="beads"']);

  // ---- 1. bead model ------------------------------------------------------------------------------
  const N = 10, startBeads = () => [1, 1, 1, 1, 1, 0, 0, 0, 0, 0];
  const Bd = { cup: startBeads(), next: [], from: null, t: 1, hist: [0.5], runs: [], q: {}, auto: false };
  const share = l => l.filter(Boolean).length / l.length, fixed = () => { const p = share(Bd.cup); return Bd.next.length === 0 && (p === 0 || p === 1); };
  function takeOne() { const i = Math.floor(Math.random() * N); Bd.from = i; Bd.t = 0; Bd.next.push(Bd.cup[i]); }
  function settle() { Bd.cup = Bd.next.slice().sort((a, b) => b - a); Bd.next = []; Bd.from = null; Bd.hist.push(share(Bd.cup)); if (fixed()) Bd.runs.push([Bd.hist.length - 1, Bd.cup[0]]); }
  const cupAt = i => [165 + (i % 5) * 42 - (Math.floor(i / 5) % 2) * 6, 330 - Math.floor(i / 5) * 46], nextAt = i => [620 + (i % 5) * 48, 330 - Math.floor(i / 5) * 48];
  const beads = {
    draw(dt) {
      const slow = Bd.auto ? 0.09 : 0.45; if (Bd.t < 1) { Bd.t = Math.min(1, Bd.t + dt / slow); if (Bd.t >= 1) { if (Bd.auto && Bd.next.length < N) takeOne(); else if (Bd.auto || Bd.next.length < N) { if (Bd.auto) Bd.auto = false; G.render(); } else G.render(); } }
      head(`generation ${Bd.hist.length - 1}`); const cup = (x, t) => { line([[x - 30, 170], [x, 380], [x + 200, 380], [x + 230, 170]], '#8aa0b4', 6); text(t, x + 100, 410, 19, WHITE, 'center', 700); }; cup(150, 'this generation'); cup(605, 'next generation');
      Bd.cup.forEach((b, i) => { const [x, y] = cupAt(i); dot(x, y, 19, C2(b)); if (i === Bd.from && Bd.next.length) { G.ctx.beginPath(); G.ctx.arc(x, y, 23, 0, 7); G.ctx.strokeStyle = '#fff'; G.ctx.lineWidth = 3; G.ctx.stroke(); } });
      Bd.next.forEach((b, i) => { let [x, y] = nextAt(i); if (i === Bd.next.length - 1 && Bd.t < 1) { const [a, c] = cupAt(Bd.from), u = ease(Bd.t); x = lerp(a, x, u); y = lerp(c, y, u) - Math.sin(u * Math.PI) * 130; } dot(x, y, 19, C2(b)); }); text('copy one, put it back', 490, 250, 17, DIM, 'center', 700); text('→', 490, 290, 44, GOLD);
      const g = graph({ x: 40, y: 430, w: 920, h: 200, title: 'Frequency of the orange allele', xmin: 0, xmax: Math.max(10, Math.ceil(Bd.hist.length / 10) * 10), xdiv: 10, ymin: 0, ymax: 1, xlabel: 'generation', series: [{ pts: Bd.hist.map((v, i) => [i, v]), colour: ORANGE, width: 4 }] }); dot(g.X(Bd.hist.length - 1), g.Y(Bd.hist[Bd.hist.length - 1]), 7, ORANGE);
    },
    side() {
      const busy = Bd.t < 1 || Bd.auto, end = fixed(), g = Bd.hist.length - 1; let h = '<h2>Draw the beads</h2><p>You can do this one with real beads. The cup holds 10 gene copies. To make the next generation, <b>pick one without looking, copy its colour, and put it back</b>. Do that 10 times.</p>';
      if (!end) h += Bd.next.length === N && !busy ? fb('good', `Next generation: ${Bd.next.filter(Boolean).length} orange and ${N - Bd.next.filter(Boolean).length} blue.`) + row(btn('data-settle="1"', 'Make this the new cup')) : g === 0 ? row(btn('data-one="1"', `Pick a bead (${Bd.next.length} of ${N})`, false, busy), btn('data-all="1"', 'Pick the rest', true, busy)) : row(btn('data-gen="1"', 'Next generation', false, busy), btn('data-end="1"', 'Keep going until one colour is left', true, busy));
      if (!end && g > 0 && !Bd.next.length) h += `<p class="small">Orange is now <b>${share(Bd.cup).toFixed(1)}</b>. Nobody chose that. It was chance.</p>`;
      if (end) { h += fb('good', `After <b>${g}</b> generations, only <b>${Bd.cup[0] ? 'orange' : 'blue'}</b> is left. We say it is <b>fixed</b>, and the other allele is <b>lost</b>.`) + row(btn('data-fresh="1"', 'Run it again', true)); }
      if (Bd.runs.length) h += `<table class="t"><tr><th>Run</th><th>Generations</th><th>Left at the end</th></tr>${Bd.runs.slice(-6).map(([n, c], i) => `<tr><td>${i + 1 + Math.max(0, Bd.runs.length - 6)}</td><td>${n}</td><td>${c ? 'Orange' : 'Blue'}</td></tr>`).join('')}</table>`;
      if (Bd.runs.length && Bd.runs.length < 3) h += '<p class="small muted">Do at least 3 runs, then compare them.</p>';
      if (Bd.runs.length >= 3) {
        h += ask(Bd.q, 'why', 'Was the colour that won better than the other?', [['Yes, it survived', 'Nothing in the rules helped either colour. Run it again and the other may win.'], ['No, it was luck', '']], 1, 'This is <b>genetic drift</b>: a random change in allele frequency.');
        if (Bd.q.why === 1) h += ask(Bd.q, 'back', 'Once blue is lost, how could it come back?', [['Keep breeding for longer', 'Every bead in the cup is orange, so every copy will be orange.'], ['By a new mutation, or a newcomer that carries it', '']], 1, 'Breeding only copies what is there. That is why losing alleles matters.');
        if (Bd.q.back === 1) h += G.finished('you modelled genetic drift', 'Chance alone can remove an allele from a small population.') + row(btn('data-mode="size"', 'Next: does size matter?'));
      }
      return h;
    },
    click(d) {
      took(Bd.q, d); const reset = () => Object.assign(Bd, { cup: startBeads(), next: [], from: null, t: 1, hist: [0.5], auto: false }); const oneGen = () => { for (let i = 0; i < N; i++) Bd.next.push(Bd.cup[Math.floor(Math.random() * N)]); settle(); };
      if (d.one) takeOne(); if (d.all) { Bd.auto = true; if (Bd.next.length < N) takeOne(); } if (d.settle) settle(); if (d.gen) oneGen(); if (d.end) { let k = 0; while (!fixed() && k++ < 400) oneGen(); } if (d.fresh) reset(); if (d.again) { reset(); Bd.runs = []; Bd.q = {}; }
    },
  };

  // ---- 2. population size -------------------------------------------------------------------------
  const SIZES = [[5, 'most', 'Most or all lines hit 0 or 1'], [50, 'some', 'They wander, but few or none hit 0 or 1'], [500, 'none', 'They hardly move']], GENS = 40, Sz = { i: 0, runs: null, t: GENS, guess: {}, res: {}, q: {} };
  const size = {
    draw(dt) {
      if (Sz.runs && Sz.t < GENS) { Sz.t = Math.min(GENS, Sz.t + dt * 9); if (Sz.t >= GENS) { Sz.res[SIZES[Sz.i][0]] = Sz.runs.filter(M.lost).length; G.render(); } }
      const n = SIZES[Sz.i][0], k = Math.floor(Sz.t); head(`${n} animals in each population`); graph({ x: 40, y: 60, w: 920, h: 470, title: 'Frequency of the orange allele in 6 populations', xmin: 0, xmax: GENS, ymin: 0, ymax: 1, xlabel: 'generation', series: (Sz.runs || []).map((l, i) => ({ pts: l.slice(0, k + 1).map((v, j) => [j, v]), colour: LINES[i], width: 4 })) });
      if (G.on('labels')) { text('fixed: every copy is orange', 780, 108, 15, DIM, 'center', 700); text('lost: no orange left', 780, 480, 15, DIM, 'center', 700); }
      SIZES.forEach(([m], i) => { const x = 210 + i * 290; box(x - 130, 548, 260, 76, 12, i === Sz.i ? '#24506a' : '#16283a'); text(`${m} animals`, x, 570, 18, WHITE, 'center', 800); text(Sz.res[m] === undefined ? 'not tested' : `${Sz.res[m]} of 6 lost an allele`, x, 600, 17, Sz.res[m] === undefined ? DIM : GOLD, 'center', 700); });
    },
    side() {
      const [n, right] = SIZES[Sz.i], done = Sz.res[n] !== undefined, busy = Sz.runs && Sz.t < GENS, gs = Sz.guess[n], all = SIZES.every(s => Sz.res[s[0]] !== undefined) && !busy;
      let h = `<h2>Does size matter?</h2><p>Six populations each start with half orange and half blue. There is <b>no selection</b>. Watch them for ${GENS} generations.</p>${chips('size', Sz.i, SIZES.map((s, i) => [i, `${Sz.res[s[0]] !== undefined ? '✓ ' : ''}${s[0]} animals`]), { off: busy })}<h3>Predict: with ${n} animals, what will the lines do?</h3>${chips('guess', gs, SIZES.map(s => [s[1], s[2]]), { stack: true, off: busy || done })}${row(btn('data-go="1"', busy ? 'Watch…' : done ? 'Run six more' : 'Run it', done, !gs || busy))}`;
      if (done && !busy) h += fb(gs === right ? 'good' : 'bad', `${gs === right ? 'Your prediction was right.' : 'That prediction was not right.'} This time, ${Sz.res[n]} of 6 populations lost an allele. ${['With 5 animals there are only 10 gene copies. A few unlucky families can remove an allele.', 'With 50 animals, chance pushes the lines around, but it needs longer to remove an allele.', 'With 500 animals, lucky and unlucky families nearly balance out.'][Sz.i]}`);
      if (all) {
        h += ask(Sz.q, 'rule', 'Finish the rule: the smaller the population…', [['the faster chance removes alleles', ''], ['the better it adapts', 'With fewer alleles, there is less variation to select from.'], ['the slower it changes', 'Compare the 5 graph with the 500 graph.']], 0, 'Small populations lose genetic diversity fastest. That is a problem for endangered species.');
        if (Sz.q.rule === 0) h += G.finished('you tested population size', 'Same starting mix and same rules. Only the size was different.') + row(btn('data-mode="neck"', 'Next: a bottleneck'));
      }
      return h;
    },
    click(d) { took(Sz.q, d); if (d.size) { Sz.i = +d.size; Sz.runs = null; Sz.t = GENS; } if (d.guess) Sz.guess[SIZES[Sz.i][0]] = d.guess; if (d.go) { Sz.runs = Array.from({ length: 6 }, () => M.run(0.5, GENS, { n: SIZES[Sz.i][0] })); Sz.t = 0; } if (d.again) Object.assign(Sz, { i: 0, runs: null, t: GENS, guess: {}, res: {}, q: {} }); },
  };

  // ---- 3. bottleneck, founders, rescue ------------------------------------------------------------
  const PLACES = { neck: ['Bottleneck', 'A disease sweeps through. Only 4 animals survive, by luck.', 'Disease strikes'], found: ['Founders', '4 animals float on a log to an empty island and start a new population.', 'Set off for the island'] };
  const Nk = { kind: 'neck', st: 0, list: M.FRESH(), surv: [], t: 1, guess: {}, done: {}, before: 6, q: {}, resc: 0 };
  const nkReset = k => Object.assign(Nk, { kind: k, st: 0, list: M.FRESH(), surv: [], t: 1, resc: 0 });
  const neck = {
    draw(dt) {
      if (Nk.t < 1) { Nk.t = Math.min(1, Nk.t + dt / 1.6); if (Nk.t >= 1) G.render(); }
      head(['the starting population: 40 animals, 80 gene copies', Nk.kind === 'neck' ? '4 animals survive' : '4 animals start again', 'numbers are back to 40'][Nk.st]); const isl = Nk.kind === 'found' && Nk.st > 0;
      box(40, 60, 620, 480, 18, '#20402f'); if (isl) { G.ctx.fillStyle = '#17415c'; box(40, 60, 620, 480, 18, '#17415c'); G.ctx.beginPath(); G.ctx.ellipse(350, 300, 295, 220, 0, 0, 7); G.ctx.fillStyle = '#2f6b46'; G.ctx.fill(); }
      const w = isl ? 430 : 570, hh = isl ? 330 : 430, x0 = 350 - w / 2, y0 = 300 - hh / 2;
      if (Nk.st === 1 && Nk.t < 1 && !isl) M.FRESH().forEach((c, i) => { if (Nk.keep.includes(i)) return; G.ctx.globalAlpha = 1 - ease(Nk.t); dot(...spot(i, 65, 85, 570, 430), 15, LINES[c]); G.ctx.globalAlpha = 1; });
      Nk.list.forEach((c, i) => { const p = spot(Nk.st === 1 && !isl ? Nk.keep[i] : Nk.st === 1 ? [22, 27, 34, 36, 43, 45, 52, 57][i] : i, x0, y0, w, hh); const grow = Nk.st === 2 ? ease(Nk.t * 1.8 - i / 100) : 1; dot(p[0], p[1], 15 * grow, LINES[c]); });
      box(680, 60, 290, 480, 18, '#16283a'); text('Kinds of allele', 825, 88, 18, WHITE, 'center', 800); const k = M.kinds(Nk.list); text(String(k), 825, 145, 64, k < 6 ? BAD : GOOD, 'center', 800);
      LINES.forEach((c, i) => { const n = Nk.list.filter(x => x === i).length, y = 215 + i * 52; dot(710, y, 13, n ? c : '#2b4158'); box(735, y - 11, Math.max(2, n / Nk.list.length * 190), 22, 5, n ? c : '#2b4158'); text(n ? `${Math.round(n / Nk.list.length * 100)}%` : 'lost', 955, y, 16, n ? WHITE : BAD, 'right', 700); }); if (G.on('labels')) text('each dot is one gene copy; each colour is one allele', 350, 575, 17, DIM, 'center', 600);
    },
    side() {
      const [, story, go] = PLACES[Nk.kind], busy = Nk.t < 1, g = Nk.guess[Nk.kind]; let h = `<h2>Bottleneck and founders</h2>${chips('kind', Nk.kind, Object.keys(PLACES).map(k => [k, `${Nk.done[k] ? '✓ ' : ''}${PLACES[k][0]}`]), { off: busy })}<p>${story}</p><h3>Predict: when numbers are back to 40, the kinds of allele will be…</h3>${chips('guess', g, [['more', 'More than 6'], ['six', 'Back to 6'], ['less', 'Fewer than 6']], { off: Nk.st > 0 || Nk.done[Nk.kind] })}`;
      if (Nk.st === 0) return h + row(btn('data-hit="1"', go, false, !g));
      if (Nk.st === 1) return h + `<p>Only <b>${M.kinds(Nk.list)}</b> of 6 kinds made it. Now let them breed for 8 generations.</p>${row(btn('data-grow="1"', 'Breed back to 40 animals', false, busy))}`;
      const k = M.kinds(Nk.list); if (!busy) h += fb(g === 'less' ? 'good' : 'bad', `${g === 'less' ? 'Your prediction was right.' : 'That prediction was not right.'} There are 40 animals again but only <b>${k}</b> kinds of allele. Numbers can recover in years. Diversity can’t, because breeding only copies what is left.`);
      h += row(btn('data-redo="1"', 'Run it again', true, busy)); const other = Nk.kind === 'neck' ? 'found' : 'neck'; if (!busy && !Nk.done[other]) return h + row(btn(`data-kind="${other}"`, `Next: ${PLACES[other][0].toLowerCase()}`));
      if (!busy) {
        h += ask(Nk.q, 'cure', 'How could you bring diversity back quickly?', [['Protect them and wait', 'Protection helps numbers. New alleles from mutation take a very long time.'], ['Bring in animals from another population', ''], ['Breed the survivors faster', 'That makes more copies of the same few alleles.']], 1, 'This is called <b>genetic rescue</b>.');
        if (Nk.q.cure === 1) h += Nk.resc ? fb('good', `The newcomers brought alleles back: <b>${k}</b> kinds now.`) + `<p><b>It has been done.</b> By 2010, only a handful of <b>mountain pygmy-possums</b> were left at Mt Buller in Victoria. From 2011, males from Mt Hotham were brought in. Females from the program were bigger and had more young, and there are now over 200 possums.</p>` : row(btn('data-rescue="1"', 'Bring in 6 newcomers and breed'));
        if (Nk.resc) h += ask(Nk.q, 'devil', '<b>Tasmanian devils</b> already had low genetic diversity from old bottlenecks. Then a contagious cancer cut their numbers by about 80%. Why does low diversity make a disease more dangerous?', [['Fewer animals are likely to have alleles that resist it', ''], ['It makes the cancer stronger', 'The cancer is the same. The population has fewer different ways to resist.'], ['It stops devils breeding', 'They still breed. Think about variation and selection.']], 0, 'Selection needs variation. Some devil populations do show signs of evolving resistance, and an insurance population was set up in 2006 to protect the diversity that is left.');
        if (Nk.q.devil === 0) h += G.finished('you explained bottlenecks, founders and rescue', 'Save the numbers <b>and</b> the variety.') + row(btn('data-mode="force"', 'Next: which force?'));
      }
      return h;
    },
    click(d) {
      took(Nk.q, d); if (Nk.t < 1) return; if (d.kind) nkReset(d.kind); if (d.guess && !Nk.st) Nk.guess[Nk.kind] = d.guess;
      if (d.hit) { const all = M.FRESH(); let keep; do keep = M.pick(all.map((_, i) => i), 8); while (new Set(keep.map(i => all[i])).size > 5); Nk.keep = keep; Nk.list = keep.map(i => all[i]); Nk.surv = Nk.list; Nk.st = 1; Nk.t = 0; }
      if (d.grow) { let l = Nk.surv; for (let i = 1; i <= 8; i++) l = M.breed(l, Math.min(80, 16 * i)); Nk.list = G.shuffle(l); Nk.st = 2; Nk.t = 0; Nk.done[Nk.kind] = true; } if (d.redo) nkReset(Nk.kind);
      if (d.rescue) { const add = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]; let l = [...Nk.list.slice(0, 40), ...add, ...add]; const all = l; let tries = 0; do l = M.breed(all, 80); while (M.kinds(l) < 6 && tries++ < 60); Nk.list = l; Nk.resc = 1; Nk.t = 0; } if (d.again) { Nk.guess = {}; Nk.done = {}; Nk.q = {}; nkReset('neck'); }
    },
  };

  // ---- 4. which force? ----------------------------------------------------------------------------
  const curve = (f, col) => Array.from({ length: 41 }, (_, i) => [i, f(i)]);
  const FO = [['Genetic drift', 'drift'], ['Natural selection', 'sel'], ['Gene flow', 'flow'], ['Mutation', 'mut']];
  const FC = (title, story, right, tells, series) => ({ title, story, ask: 'Which force best explains it?', fixed: true, options: FO.map(([n, k]) => [n, tells[k], k === right]), draw: () => { graph({ x: 60, y: 70, w: 880, h: 500, title: 'Allele frequency', xmin: 0, xmax: 40, ymin: 0, ymax: 1, xlabel: 'generation', series }); } });
  const wig = [0.5, 0.55, 0.45, 0.6, 0.65, 0.55, 0.7, 0.6, 0.45, 0.5, 0.35, 0.4, 0.25, 0.35, 0.45, 0.3, 0.2, 0.25, 0.15, 0.2, 0.1, 0.15, 0.05, 0.1, 0.05, 0, ...Array(15).fill(0)];
  const force = P.cases({ title: 'Which force?', word: 'Graph', list: [
    FC('Ten frogs in a pond', 'A pond holds 10 frogs. The allele has no effect on survival. It wanders up and down, then disappears.', 'drift', { drift: 'Small population, no advantage, no direction. That is drift.', sel: 'Selection pushes one way. This allele has no effect on survival and the line wanders.', flow: 'No frogs arrived or left.', mut: 'Mutation is rare and could not cause swings this big.' }, [{ pts: wig.map((v, i) => [i, v]), colour: ORANGE, width: 4 }]),
    FC('Blowflies and spray', 'Farmers spray a huge population of blowflies. A rare resistance allele rises in a smooth S-shape, on five farms in the same way.', 'sel', { drift: 'Chance would not give the same smooth rise on five farms.', sel: 'Smooth, one direction, and repeated in different places. The allele helps flies survive.', flow: 'It could spread by flow, but here every farm shows the same rise under the same spray.', mut: 'Mutation made the allele in the first place, but it can’t make it common this fast.' }, [0, 1, 2, 3, 4].map(k => ({ pts: curve(i => 1 / (1 + Math.exp(-(i - 17 - k * 0.9) / 3.4))), colour: LINES[k], width: 3 }))),
    FC('A new wildlife bridge', 'Two groups of gliders are split by a highway. In one, the allele is common (0.9). In the other it is rare (0.1). At generation 10, a crossing is built, and both groups move towards the middle.', 'flow', { drift: 'Drift makes separate groups more different, not more alike.', sel: 'Selection would push both groups in the same direction, but one went up and one went down.', flow: 'Animals cross, breed and carry alleles with them. Gene flow makes populations more alike.', mut: 'Far too fast for mutation, and it began when the crossing opened.' }, [{ pts: curve(i => (i < 10 ? 0.9 : 0.5 + 0.4 * Math.exp(-(i - 10) / 9))), colour: ORANGE, width: 4 }, { pts: curve(i => (i < 10 ? 0.1 : 0.5 - 0.4 * Math.exp(-(i - 10) / 9))), colour: BLUE, width: 4 }]),
    FC('From zero', 'In a sealed lab population of a million bacteria, an allele that was <b>not there at all</b> appears. It stays extremely rare, about 1 in 100,000.', 'mut', { drift: 'Drift can remove alleles or change how common they are. It can’t create one.', sel: 'Selection can only act on alleles that already exist.', flow: 'The lab population is sealed, so nothing came in.', mut: 'Only mutation makes a brand new allele. At first it is so rare that the line looks flat.' }, [{ pts: curve(i => (i < 15 ? 0 : 0.004)), colour: GOLD, width: 4 }]),
  ], done: ['you can tell the four forces apart', 'Drift wanders. Selection pushes one way. Gene flow makes groups more alike. Mutation makes something new.'], next: ['Next: work it out', 'sums'] });

  // ---- 5. sums ------------------------------------------------------------------------------------
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), two = v => +v.toFixed(3);
  const panel = (rows) => rows.forEach(([t, v], i) => { box(180, 120 + i * 95, 640, 74, 12, '#1b3147'); text(t, 210, 157 + i * 95, 21, WHITE, 'left', 700); text(v, 790, 157 + i * 95, 25, GOLD, 'right', 800); });
  const sums = P.numbers({ title: 'Work it out', make: [
    r => { const n = int(r, 4, 9) * 5, k = int(r, 3, 2 * n / 5 - 1) * 5, a = two(k / (2 * n)); return { title: 'From copies', story: `A population has <b>${n}</b> beetles. Among all their gene copies, <b>${k}</b> are orange.`, ask: 'What is the frequency of the orange allele?', answer: a, unit: '(from 0 to 1)', tol: 0.006, tip: `Each beetle has 2 copies, so there are 2 × ${n} copies in total.`, work: `Total copies = 2 × ${n} = ${2 * n}. ${k} ÷ ${2 * n} = <b>${a}</b>.`, draw: () => panel([['Beetles', n], ['Gene copies in total', '?'], ['Orange copies', k]]) }; },
    r => { const A = int(r, 1, 5) * 5, H = int(r, 2, 8) * 5, a = 100 - A - H, f = two(M.freq(A, H, a)); return { title: 'From genotypes', story: `In a sample of 100 devils, <b>${A}</b> are RR, <b>${H}</b> are Rr and <b>${a}</b> are rr.`, ask: 'What is the frequency of allele R?', answer: f, unit: '(from 0 to 1)', tol: 0.006, tip: 'RR animals carry 2 copies of R. Rr animals carry 1. Then divide by all the copies, 200.', work: `R copies = 2 × ${A} + ${H} = ${2 * A + H}. Total copies = 200. ${2 * A + H} ÷ 200 = <b>${f}</b>.`, draw: (g, s) => panel([['RR', `${A}${s.hint ? '  → 2 R each' : ''}`], ['Rr', `${H}${s.hint ? '  → 1 R each' : ''}`], ['rr', `${a}${s.hint ? '  → 0 R each' : ''}`]]) }; },
    r => { const p = int(r, 2, 8) / 10, q = two(1 - p); return { title: 'The other allele', story: `A gene has only two alleles, B and b. The frequency of B is <b>${p}</b>.`, ask: 'What is the frequency of b?', answer: q, unit: '(from 0 to 1)', tol: 0.001, tip: 'All the copies are either B or b, so the two frequencies add up to 1.', work: `1 − ${p} = <b>${q}</b>.`, draw: () => { box(150, 280, 700, 80, 10, BLUE); box(150, 280, 700 * p, 80, 10, ORANGE); text(`B: ${p}`, 150 + 350 * p, 320, 24, '#10202e', 'center', 800); text('b: ?', 850 - 350 * (1 - p), 320, 24, '#10202e', 'center', 800); } }; },
    r => { const k = int(r, 3, 9), l = k - int(r, 1, 2), a = two((l - k) / k * 100); return { title: 'How much was lost?', story: `Before a fire, a wallaby population had <b>${k * 4}</b> kinds of allele at the genes tested. Afterwards it had <b>${l * 4}</b>.`, ask: 'What percentage of the kinds were lost?', answer: -a, unit: '%', tol: 0.6, tip: `Find how many were lost, then divide by the number before (${k * 4}).`, work: `Lost ${k * 4} − ${l * 4} = ${(k - l) * 4}. ${(k - l) * 4} ÷ ${k * 4} × 100 = <b>${(-a).toFixed(1)}%</b>.`, draw: () => panel([['Kinds before', k * 4], ['Kinds after', l * 4]]) }; },
  ], done: ['you can work with allele frequencies', 'Count the copies, not the animals.'] });

  G.start({ modes: { start, beads, size, neck, force, sums } });
})();
