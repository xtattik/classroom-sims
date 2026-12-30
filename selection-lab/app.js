// Selection Pressure Lab: the page.
(function () {
  'use strict';
  const M = window.SelModel, G = window.Stage, P = window.Poe, Les = window.Lesson, graph = window.Bench.graph;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff';
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v)), smooth = v => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  // Low values are blue, high values are orange.
  const tint = u => { u = clamp(u); const a = [90, 165, 235], b = [255, 150, 60], m = [205, 205, 190], f = u < 0.5 ? [a, m, u * 2] : [m, b, u * 2 - 1]; return `rgb(${f[0].map((v, i) => Math.round(v + (f[1][i] - v) * f[2])).join()})`; };
  const legTint = l => tint((l - 35) / 14);

  // A toad from above. leg: % of body length.
  function toad(x, y, s, leg, col, a) {
    const c = G.ctx, k = (leg - 30) / 10; c.save(); c.translate(x, y); c.rotate(a || 0); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = s * 0.16;
    [-1, 1].forEach(d => { c.beginPath(); c.moveTo(-s * 0.3, d * s * 0.25); c.lineTo(-s * (0.15 - 0.1 * k), d * s * (0.45 + 0.16 * k)); c.lineTo(-s * (0.5 + 0.28 * k), d * s * (0.42 + 0.1 * k)); c.stroke(); c.beginPath(); c.moveTo(s * 0.25, d * s * 0.25); c.lineTo(s * 0.42, d * s * 0.52); c.stroke(); });
    c.beginPath(); c.ellipse(0, 0, s * 0.52, s * 0.36, 0, 0, 7); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(s * 0.4, 0, s * 0.24, s * 0.25, 0, 0, 7); c.fill();
    [-1, 1].forEach(d => dot(s * 0.5, d * s * 0.15, s * 0.07, '#101820')); c.restore();
  }

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const crowd = (fn) => { for (let i = 0; i < 24; i++) { const x = 130 + (i % 8) * 105, y = 170 + Math.floor(i / 8) * 130, leg = 36 + rnd(i) * 11; fn(x, y, leg, i); } };
  const intro = [
    { t: 'Everyone is different', p: '<p>Look closely at any population and you find <b>variation</b>. These cane toads differ in leg length.</p><p>Some variation comes from <b>genes</b>, so it can be <b>inherited</b>: long-legged parents tend to have long-legged young.</p>',
      fig: () => { head('one population, many leg lengths'); crowd((x, y, l, i) => toad(x, y, 62, l, legTint(l), -0.3 + rnd(i + 9) * 0.6)); if (G.on('labels')) { text('blue: shorter legs', 330, 560, 20, legTint(36), 'center', 700); text('orange: longer legs', 670, 560, 20, legTint(48), 'center', 700); } },
      ask: ['Which variation matters for evolution?', ['Variation that can be inherited', 'Any injury an animal picks up', 'Variation caused by what it ate today'], 0, 'A scar is not passed on. A gene is.'] },
    { t: 'A selection pressure', p: '<p>A <b>selection pressure</b> is anything in the environment that makes some individuals more likely to survive and breed than others.</p><ul><li><b>Biotic:</b> living things, such as predators, prey and disease</li><li><b>Abiotic:</b> non-living, such as heat, drought and salt</li><li><b>Caused by people:</b> such as pesticides, antibiotics and land clearing</li></ul>',
      fig: () => { head('three kinds of pressure'); [['Biotic', 'a poisonous toad|to eat', '#3c6e58'], ['Abiotic', 'hotter summers', '#7a4a3a'], ['Caused by people', 'insecticide|on sheep', '#54527e']].forEach(([a, b, k], i) => { box(70 + i * 295, 170, 270, 280, 18, k); text(a, 205 + i * 295, 230, 26, WHITE, 'center', 800); b.split('|').forEach((t, j) => text(t, 205 + i * 295, 320 + j * 32, 22, '#dfe8ee', 'center', 700)); }); },
      ask: ['A long drought is…', ['a biotic pressure', 'an abiotic pressure'], 1, 'Water supply is a non-living part of the environment.'] },
    { t: 'The pressure sorts them', p: '<p>Suppose only the toads with longer legs survive. Watch what happens: the others don’t stretch. They <b>die or leave fewer young</b>.</p><p>The survivors pass on their genes, so the <b>next generation</b> has longer legs on average. This is <b>natural selection</b>.</p>',
      fig: (g, t) => { const u = (t % 8) / 8, next = u > 0.6; head(next ? 'the next generation' : u > 0.25 ? 'only some survive to breed' : 'before the pressure'); crowd((x, y, l, i) => { const live = l > 41.5; if (next) { const k = Math.min(48, 42.5 + rnd(i + 70) * 6); toad(x, y, 62, k, legTint(k)); } else { G.ctx.globalAlpha = live || u < 0.25 ? 1 : Math.max(0.12, 1 - (u - 0.25) * 6); toad(x, y, 62, l, legTint(l)); G.ctx.globalAlpha = 1; } }); },
      ask: ['During natural selection, what changes?', ['Each animal changes to suit its environment', 'The population, from one generation to the next', 'Nothing, it is only chance'], 1, 'Individuals don’t evolve. Populations do.'] },
    { t: 'Three things are needed', p: '<p>Natural selection only works when there is:</p><ol><li><b>variation</b> in a trait</li><li><b>inheritance</b> of that trait</li><li>a <b>selection pressure</b> that makes the trait matter for survival or breeding</li></ol><p>Take any one away and the population stops adapting. You will test this next.</p>',
      fig: () => { head('all three, or no adaptation'); [['variation', '#2f6f8f'], ['inheritance', '#3c6e58'], ['selection pressure', '#7a4a3a']].forEach(([t, k], i) => { const x = 230 + i * 270; dot(x, 270, 105, k); text(t, x, 270, 22, WHITE, 'center', 800); if (i) text('+', x - 135, 270, 44, GOLD, 'center', 800); }); text('↓', 500, 430, 44, GOLD); text('a population that adapts', 500, 505, 28, GOOD, 'center', 800); },
      ask: ['If every animal had exactly the same genes for a trait, selection could…', ['still improve the trait', 'not change the trait'], 1, 'With no differences, there is nothing to select.'] },
  ];
  const start = Les.tab(intro, ['Next: the toad front', 'data-mode="front"']);

  // ---- 1. the toad front --------------------------------------------------------------------------
  const RUNS = [
    { key: 'real', name: 'Real toads', rules: { vary: true, inherit: true }, intro: 'Release 30 toads on the left. Every generation they hop, breed with a <b>neighbour</b>, and leave young nearby. Leg length varies and is inherited.', ask: 'After 25 generations, where will the longest-legged toads be?', opts: [['front', 'At the front of the spread'], ['back', 'Back near the release point'], ['even', 'Spread evenly']], right: 'front',
      saw: d => `Legs at the front averaged <b>${d.f}</b>. Near the release point they averaged <b>${d.b}</b>.`, why: [['a', 'Toads at the front stretched their legs by hopping more', 'Exercise doesn’t change the genes they pass on.'], ['b', 'Fast toads reach the front first, meet other fast toads there, and breed with them'], ['c', 'Short-legged toads are eaten at the front', 'Nothing in this model eats toads.']], wr: 'b', because: 'This is sometimes called <b>spatial sorting</b>: the race itself picks the parents. Each generation’s front runners start from a longer-legged group, so the front speeds up.' },
    { key: 'noinherit', name: 'Legs not inherited', rules: { vary: true, inherit: false }, intro: 'Same toads, but now leg length is <b>not inherited</b>: every young toad gets a random leg length, whatever its parents had.', ask: 'Will the front still end up with longer legs over the generations?', opts: [['yes', 'Yes, just like before'], ['no', 'No, hardly any difference']], right: 'no',
      saw: d => `Front: <b>${d.f}</b>. Release point: <b>${d.b}</b>. The spread did not keep speeding up.`, why: [['a', 'Fast toads still get there first, but their young start again at random'], ['b', 'The toads stopped moving', 'They still spread. Look at the map.'], ['c', 'There was no variation', 'There was. Look at the mix of colours.']], wr: 'a', because: 'Without inheritance, an advantage lasts one lifetime and is lost.' },
    { key: 'novary', name: 'No variation', rules: { vary: false, inherit: true }, intro: 'Now every toad has <b>exactly the same</b> leg length and passes it on.', ask: 'What happens to leg length at the front?', opts: [['longer', 'It gets longer'], ['same', 'It stays the same']], right: 'same',
      saw: d => `Front: <b>${d.f}</b>. Release point: <b>${d.b}</b>. The spread went on at the same slow pace.`, why: [['a', 'The toads didn’t need longer legs', 'Needing something doesn’t make it appear.'], ['b', 'It needed more generations', 'With no differences, more generations would give the same answer.'], ['c', 'There was no longer-legged toad to get ahead']], wr: 'c', because: 'Selection chooses between differences. It can’t create them. New variation comes from mutation.' },
  ];
  const GENS = 25, pc = v => `${v.toFixed(1)}%`;
  const T = { i: 0, w: null, guess: {}, why: {}, res: {}, t: 0, on: false, legs: [], done: false };
  function freshToads() { T.w = M.toads(RUNS[T.i].rules); T.legs = [[0, M.legsAt(T.w, 'front'), M.legsAt(T.w, 'back')]]; T.on = false; T.t = 0; }
  freshToads();
  const front = {
    draw(dt) {
      if (T.on) { T.t += dt; if (T.t > 0.22) { T.t = 0; M.step(T.w); T.legs.push([T.w.gen, M.legsAt(T.w, 'front'), M.legsAt(T.w, 'back')]); if (T.w.gen >= GENS) { T.on = false; const n = T.legs.length, avg = k => M.mean(T.legs.slice(-3).map(l => l[k])); T.res[RUNS[T.i].key] = { f: pc(avg(1)), b: pc(avg(2)), km: Math.round(T.w.front[n - 1]) }; } G.render(); } }
      const w = T.w, far = Math.max(150, ...w.list.map(t => t.x)) * 1.06, X = x => 50 + x / far * 900;
      head(`${RUNS[T.i].name}: generation ${w.gen}`); box(30, 60, 940, 250, 14, '#29422f'); for (let i = 0; i < 26; i++) dot(50 + rnd(i) * 900, 80 + rnd(i + 40) * 210, 10 + rnd(i + 5) * 14, 'rgba(70,110,70,.35)');
      const show = [...w.list].sort((a, b) => a.x - b.x), skip = Math.max(1, Math.floor(show.length / 150));
      show.forEach((t, i) => { if (i % skip && i < show.length - 20) return; toad(X(t.x), 84 + rnd(i * 3.7 + 1) * 190, 24, t.leg, legTint(t.leg), 0); });
      const e = M.edge(w); if (w.gen) line([[X(e), 62], [X(e), 306]], GOLD, 2, [6, 6]);
      for (let i = 0; i <= 4; i++) text(`${Math.round(far * i / 4)} km`, 50 + i * 225, 328, 14, DIM, i === 0 ? 'left' : i === 4 ? 'right' : 'center', 700);
      if (G.on('labels')) { text('released here', 60, 74, 15, WHITE, 'left', 700); if (w.gen) text('the front', Math.max(95, X(e) - 8), 296, 15, GOLD, 'right', 700); }
      graph({ x: 30, y: 350, w: 460, h: 270, title: 'Average leg length (% of body length)', xmin: 0, xmax: GENS, xdiv: 5, ymin: 36, ymax: 52, xlabel: 'generation', series: [{ pts: T.legs.map(l => [l[0], l[1]]), colour: GOLD, width: 4 }, { pts: T.legs.map(l => [l[0], l[2]]), colour: BLUE, width: 4 }] });
      text('front', 380, 392, 16, GOLD, 'center', 800); text('release point', 370, 576 - 30, 16, BLUE, 'center', 800);
      graph({ x: 510, y: 350, w: 460, h: 270, title: 'How far the front has reached (km)', xmin: 0, xmax: GENS, xdiv: 5, ymin: 0, ymax: Math.max(400, Math.ceil(w.front[w.front.length - 1] / 100) * 100), xlabel: 'generation', series: [{ pts: w.front.map((v, i) => [i, v]), colour: GOLD, width: 4 }].concat(T.i && T.realFront && G.on('first') ? [{ pts: T.realFront.map((v, i) => [i, v]), colour: '#6d849a', width: 2, dash: [6, 6] }] : []) });
      if (T.i && T.realFront && G.on('first')) text('dashed: real toads', 830, 372 + 14, 14, DIM, 'center', 700);
    },
    side() {
      const R = RUNS[T.i], g = T.guess[R.key], d = T.res[R.key], why = T.why[R.key];
      if (T.done) return `<h2>The toad front</h2><table class="t"><tr><th>Run</th><th>Legs at front</th><th>Legs at release point</th><th>Reached</th></tr>${RUNS.map(r => `<tr><td>${r.name}</td><td>${T.res[r.key].f}</td><td>${T.res[r.key].b}</td><td>${T.res[r.key].km} km</td></tr>`).join('')}</table>
        <p><b>What really happened:</b> cane toads were released in Queensland in 1935. They spread about 10 km a year at first, and now more than 50 km a year. Toads at the front have longer legs, and their young have them too, even when they are raised in the same conditions as other toads.</p>${G.finished('you found what the toad front needs', 'Variation, inheritance, and something that decides who breeds.')}${row(btn('data-mode="press"', 'Next: put on the pressure'))}`;
      let h = `<p class="small muted">Run ${T.i + 1} of ${RUNS.length}</p><h2>${R.name}</h2><p>${R.intro}</p><h3>1. Predict: ${R.ask}</h3>${chips('guess', g, R.opts, { stack: true, off: T.on || !!d })}`;
      if (!d) return h + row(btn('data-go="1"', T.on ? `Generation ${T.w.gen} of ${GENS}…` : `Run ${GENS} generations`, false, !g || T.on)) + (g ? '' : '<p class="small muted">Choose a prediction first. It doesn’t matter if it is wrong.</p>');
      h += `<h3>2. Observe</h3>${fb(g === R.right ? 'good' : 'bad', (g === R.right ? 'Your prediction was right. ' : 'That prediction was not right. ') + R.saw(d))}${row(btn('data-rerun="1"', 'Run it again', true))}<h3>3. Explain: why?</h3>${chips('why', why, R.why, { stack: true })}`;
      if (why && why !== R.wr) h += fb('bad', 'Not that one. ' + R.why.find(x => x[0] === why)[2]);
      if (why === R.wr) h += fb('good', R.because) + row(btn('data-next="1"', T.i < RUNS.length - 1 ? 'Next run: change one rule' : 'See what you found'));
      return h;
    },
    click(d) {
      const R = RUNS[T.i];
      if (d.guess && !T.res[R.key]) T.guess[R.key] = d.guess; if (d.go) T.on = true; if (d.rerun) { freshToads(); T.on = true; } if (d.why) T.why[R.key] = d.why;
      if (d.next) { if (T.i === 0) T.realFront = T.w.front; if (T.i < RUNS.length - 1) { T.i++; freshToads(); } else T.done = true; }
      if (d.again) { Object.assign(T, { i: 0, guess: {}, why: {}, res: {}, done: false }); freshToads(); }
    },
  };

  // ---- 2. put on the pressure ---------------------------------------------------------------------
  const PRESS = {
    snakes: { name: 'Black snakes and toads', kind: 'biotic', trait: 'Resistance to toad poison', low: 'low', high: 'high', on: 'toads have arrived', off: 'no toads', intro: 'Red-bellied black snakes eat frogs. When cane toads arrive, a snake that eats one can be poisoned.',
      real: 'Snakes from places that have had toads for longer resist the poison better, and in a test none of 12 would eat a toad. Half of the snakes from toad-free places did. It took fewer than 23 snake generations.',
      steps: ['Snakes in the population vary in how well they resist toad poison.', 'Toads arrive, and snakes with low resistance are more likely to die after eating one.', 'Snakes with higher resistance survive and breed, passing on their genes.', 'Over generations, high resistance becomes more common in the population.'] },
    parrots: { name: 'Parrots and hotter summers', kind: 'abiotic', trait: 'Bill size', low: 'small', high: 'large', on: 'hot summers', off: 'mild summers', intro: 'A parrot can’t sweat. It loses heat through its bare bill, so a bigger bill cools it faster.',
      real: 'Bills of some Australian parrots, including gang-gang cockatoos and red-rumped parrots, are 4 to 10% bigger than in 1871. Warming is the likely cause, but scientists are still testing how much of the change is inherited.',
      steps: ['Parrots in the population vary in bill size.', 'Summers get hotter, and parrots with small bills are more likely to overheat.', 'Parrots with larger bills survive and breed, passing on their genes.', 'Over generations, larger bills become more common in the population.'] },
    flies: { name: 'Blowflies and insecticide', kind: 'human', trait: 'Insecticide resistance', low: 'low', high: 'high', on: 'sheep are sprayed', off: 'no spraying', intro: 'Sheep blowflies lay eggs in the wool of living sheep. Farmers spray insecticide to protect them.',
      real: 'The spray dieldrin worked on Australian blowflies for only about two years before resistance made it useless. Its replacement, diazinon, met the same fate within years.',
      steps: ['A few blowflies already carry a gene that lets them survive the spray.', 'Sheep are sprayed, and most blowflies without the gene die.', 'The survivors breed, passing on the resistance gene.', 'Over generations, resistance becomes common and the spray stops working.'] },
  };
  const KIND = { biotic: 'Biotic', abiotic: 'Abiotic', human: 'Caused by people' };
  const Q = { key: 'snakes', st: {} };
  const newCase = (key, same) => ({ pop: M.population(key, null, same), kind: null, guess: null, on: true, left: 0, ph: 0, last: null, means: [], ran: false, off: false, order: [], miss: '', mixed: null, same });
  const cs = () => { if (!Q.st[Q.key]) { const s = Q.st[Q.key] = newCase(Q.key); s.start = [...s.pop.list]; s.means = [M.mean(s.start)]; } return Q.st[Q.key]; };
  const ROUND = 8, bins = l => { const b = Array.from({ length: 20 }, () => []); l.forEach((t, i) => b[Math.min(19, Math.floor(t / 5))].push(i)); return b; };
  const press = {
    draw(dt) {
      const s = cs(), K = PRESS[Q.key];
      if (s.left > 0) {
        s.ph += dt / 0.95; if (!s.last) s.last = M.select(s.pop, s.on);
        if (s.ph >= 1) { s.ph = 0; s.last = null; s.left--; s.means.push(M.mean(s.pop.list)); if (!s.left) { if (s.on) s.ran = true; else s.off = true; } G.render(); }
      }
      head(K.name); const list = s.last ? s.last.before : s.pop.list, b = bins(list), X = v => 70 + v / 100 * 560, base = 520, tall = Math.max(...b.map(q => q.length), ...bins(s.start).map(q => q.length)), H = Math.min(19, 375 / tall);
      box(30, 60, 640, 560, 14, '#16283a'); text(`Generation ${s.pop.gen - (s.last ? 1 : 0)}: ${M.N} animals`, 350, 86, 18, WHITE, 'center', 700); text(s.on ? K.on : K.off, 350, 114, 19, s.on ? BAD : GOOD, 'center', 800);
      if (G.on('first') && s.start) bins(s.start).forEach((q, i) => { if (q.length) box(X(i * 5) + 2, base - q.length * H, 24, q.length * H, 4, 'rgba(255,255,255,.09)'); });
      b.forEach((q, i) => q.forEach((id, k) => { const live = !s.last || s.last.fate[id], fade = live ? 1 : Math.max(0.1, 1 - s.ph * 1.8); G.ctx.globalAlpha = fade; dot(X(i * 5) + 14, base - 10 - k * H, 8.5, tint(list[id] / 100)); G.ctx.globalAlpha = 1; if (!live && s.ph > 0.2) { const x = X(i * 5) + 14, y = base - 10 - k * H; line([[x - 5, y - 5], [x + 5, y + 5]], BAD, 2); line([[x + 5, y - 5], [x - 5, y + 5]], BAD, 2); } }));
      line([[70, base], [630, base]], DIM, 2); text(K.low, 80, 544, 17, tint(0), 'left', 800); text(K.high, 620, 544, 17, tint(1), 'right', 800); text(K.trait, 350, 544, 18, WHITE, 'center', 800);
      const m = M.mean(list); text('▲', X(m), 566, 22, GOLD); text('average', X(m), 588, 16, GOLD, 'center', 700); if (G.on('labels')) text('each dot is one animal; a cross means it died before breeding', 350, 609, 14, DIM, 'center', 600);
      graph({ x: 685, y: 60, w: 295, h: 300, title: 'Average over time', xmin: 0, xmax: Math.max(ROUND, s.means.length - 1), ymin: 0, ymax: 100, xlabel: 'generation', series: [{ pts: s.means.map((v, i) => [i, v]), colour: GOLD, width: 4 }] });
      box(685, 375, 295, 245, 14, '#16283a'); text(KIND[K.kind] === 'Caused by people' ? 'Pressure from people' : s.kind === K.kind ? `${KIND[K.kind]} pressure` : 'The pressure', 832, 400, 17, DIM, 'center', 700); picture(832, 505, s);
    },
    side() {
      const s = cs(), K = PRESS[Q.key], busy = s.left > 0, done = Object.keys(PRESS).filter(k => Q.st[k] && Q.st[k].fin);
      let h = `<h2>Put on the pressure</h2>${chips('case', Q.key, Object.keys(PRESS).map(k => [k, `${Q.st[k] && Q.st[k].fin ? '✓ ' : ''}${PRESS[k].name}`]), { off: busy })}<p>${K.intro}</p><h3>1. What kind of pressure is this?</h3>${chips('kind', s.kind, Object.keys(KIND).map(k => [k, KIND[k]]), { off: s.kind === K.kind })}`;
      if (s.kind && s.kind !== K.kind) h += fb('bad', 'Not that one. Is the cause a living thing, a non-living part of the environment, or something people do?');
      if (s.kind !== K.kind) return h;
      h += `<h3>2. Predict: after ${ROUND} generations, the average ${K.trait.toLowerCase()} will…</h3>${chips('shape', s.guess, [['up', 'go up'], ['same', 'stay the same'], ['down', 'go down']], { off: busy || s.ran })}`;
      if (!s.ran) return h + row(btn('data-run="on"', busy ? 'Watch the dots…' : `Run ${ROUND} generations`, false, !s.guess || busy));
      h += fb(s.guess === 'up' ? 'good' : 'bad', `${s.guess === 'up' ? 'Your prediction was right.' : 'That prediction was not right.'} The average rose from ${Math.round(s.means[0])} to ${Math.round(s.means[ROUND])}. No single animal changed. The ones on the left mostly died before breeding.`);
      h += `<h3>3. Explain it: tap the steps in order</h3>`;
      s.mixed = s.mixed || G.shuffle(K.steps.map((_, i) => i));
      if (s.order.length) h += `<ol class="small">${s.order.map(i => `<li>${K.steps[i]}</li>`).join('')}</ol>`;
      if (s.order.length < 4) { h += chips('step', null, s.mixed.filter(i => !s.order.includes(i)).map(i => [i, K.steps[i]]), { stack: true }); if (s.miss) h += fb('bad', s.miss); return h; }
      h += fb('good', `That is a full explanation: variation, pressure, inheritance, change over generations. <b>What really happened:</b> ${K.real}`);
      h += `<h3>Try more</h3>${row(btn('data-run="off"', busy ? 'Watch the dots…' : `Take the pressure away for ${ROUND} generations`, true, busy), btn('data-clones="1"', s.same ? 'Put the variation back' : 'Start again with no variation', true, busy))}`;
      if (s.off && !busy) h += `<p class="small">${Q.key === 'flies' ? 'Without the spray, resistance slowly becomes less common, because carrying it has a cost. It doesn’t vanish.' : 'With the pressure gone, the average drifts a little but doesn’t snap back. Evolution has no “undo”.'}</p>`;
      if (s.same && s.pop.gen >= ROUND && !busy) h += '<p class="small">With no variation, the average never moved. Animals still died, but the survivors were no different.</p>';
      const next = Object.keys(PRESS).find(k => !done.includes(k));
      return h + (next ? row(btn(`data-case="${next}"`, 'Next case', false, busy)) : G.finished('you explained all three cases', 'Different pressures, same four steps.') + row(btn('data-mode="flies"', 'Next: beat the blowflies')));
    },
    click(d) {
      const s = cs(), K = PRESS[Q.key];
      if (d.case && !s.left) { Q.key = d.case; cs(); } if (d.kind) s.kind = d.kind; if (d.shape && !s.ran) s.guess = d.shape;
      if (d.run && !s.left) { s.on = d.run === 'on'; s.left = ROUND; s.ph = 0; }
      if (d.step !== undefined) { const want = s.order.length; if (+d.step === want) { s.order.push(want); s.miss = ''; if (s.order.length === 4) s.fin = true; } else s.miss = ['Not yet. Start with what the population was like before the pressure.', 'Not yet. What does the pressure do to some of them?', 'Not yet. What do the survivors do next?', 'Not yet.'][want]; }
      if (d.clones && !s.left) { const same = !s.same, keep = { kind: s.kind, guess: s.guess, ran: true, order: s.order, mixed: s.mixed, fin: true }; const n = Q.st[Q.key] = Object.assign(newCase(Q.key, same), keep); n.start = [...n.pop.list]; n.means = [M.mean(n.start)]; n.on = true; n.left = ROUND; }
      if (d.again) { Q.st = {}; Q.key = 'snakes'; }
    },
  };
  // Small picture of what is doing the selecting.
  function picture(x, y, s) {
    const c = G.ctx, m = M.mean(s.pop.list);
    if (Q.key === 'snakes') {
      c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(x - 120 + i * 4, y + 30 + Math.sin(i / 4 + G.clock) * 16); c.strokeStyle = '#1b1d24'; c.lineWidth = 20; c.stroke(); c.strokeStyle = '#c0392b'; c.lineWidth = 5; c.setLineDash([3, 9]); c.stroke(); c.setLineDash([]);
      dot(x + 44, y + 30 + Math.sin(10 + G.clock) * 16, 13, '#1b1d24'); if (s.on) toad(x + 98, y - 24, 60, 42, '#a08a55', Math.PI * 0.8); text(s.on ? 'poisonous toad' : 'no toads', x, y + 92, 16, WHITE, 'center', 700);
    } else if (Q.key === 'parrots') {
      if (s.on) { const g = c.createRadialGradient(x + 90, y - 65, 0, x + 90, y - 65, 60); g.addColorStop(0, '#ffb347'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(x + 30, y - 125, 120, 120); } dot(x + 90, y - 65, 20, '#ffd76a');
      c.beginPath(); c.ellipse(x - 50, y + 22, 36, 56, 0.35, 0, 7); c.fillStyle = '#4b9a5a'; c.fill(); dot(x - 26, y - 26, 34, '#5cb06c'); const k = 14 + m * 0.34; c.beginPath(); c.moveTo(x + 2, y - 44); c.quadraticCurveTo(x + 8 + k, y - 40, x + 4 + k * 0.6, y - 26 + k * 0.9); c.quadraticCurveTo(x + 6, y - 16, x + 4, y - 14); c.fillStyle = '#d8d2c4'; c.fill(); dot(x - 14, y - 34, 5, '#10181f'); text(s.on ? 'hot: big bills lose heat faster' : 'mild summer', x, y + 102, 15, WHITE, 'center', 700);
    } else {
      dot(x - 30, y + 10, 50, '#e9e4d8'); for (let i = 0; i < 9; i++) dot(x - 30 + Math.cos(i * 0.7) * 48, y + 10 + Math.sin(i * 0.7) * 42, 20, '#f3efe6'); dot(x + 34, y - 10, 20, '#5a4a42'); [-55, -15].forEach(q => line([[x + q, y + 55], [x + q, y + 82]], '#5a4a42', 7));
      if (s.on) for (let i = 0; i < 26; i++) { const u = (G.clock * 0.5 + rnd(i)) % 1; dot(x + 110 - u * 130, y - 80 + u * 60 + (rnd(i + 8) - 0.5) * 80 * u, 3, `rgba(170,230,255,${1 - u})`); } for (let i = 0; i < 5; i++) dot(x - 60 + i * 34 + Math.sin(G.clock * 3 + i * 2) * 14, y - 70 + Math.cos(G.clock * 4 + i) * 12, 4, '#7dd6b0'); text(s.on ? 'insecticide' : 'no spray', x, y + 100, 16, WHITE, 'center', 700);
    }
  }

  // ---- 3. beat the blowflies ----------------------------------------------------------------------
  const ACT = { a: ['Spray A', '#6fc3ff'], b: ['Spray B', '#c79bff'], hand: ['Shear early', '#7dffb0'], none: ['Do nothing', '#8a97a5'] };
  const Z = { g: M.fresh(), best: 0, wins: 0, tries: 0 };
  const flies = {
    draw() {
      const s = Z.g; head('keep the sheep safe for 12 seasons'); box(30, 60, 600, 560, 14, '#16283a'); text('Flystrike each season', 330, 84, 17, WHITE, 'center', 700);
      const X = i => 80 + i * 44, Y = v => 540 - Math.min(100, v) / 100 * 410; [0, 25, 50, 75, 100].forEach(v => { line([[62, Y(v)], [610, Y(v)]], '#2b4158', 1); text(String(v), 46, Y(v), 13, DIM, 'center', 700); });
      line([[62, Y(M.LIMIT)], [610, Y(M.LIMIT)]], BAD, 3, [8, 6]); text('too many sheep struck', 440, Y(M.LIMIT) - 14, 15, BAD, 'center', 700);
      s.log.forEach((l, i) => { box(X(i) - 2, Y(l.flies), 32, 540 - Y(l.flies), 4, ACT[l.act][1]); text(String(Math.round(l.flies)), X(i) + 14, Y(l.flies) - 10, 13, WHITE, 'center', 700); }); for (let i = 0; i < M.SEASONS; i++) text(String(i + 1), X(i) + 14, 558, 14, DIM, 'center', 700); text('season', 330, 580, 14, DIM, 'center', 700);
      if (G.on('labels')) Object.keys(ACT).forEach((k, i) => { dot(82 + i * 136, 602, 7, ACT[k][1]); text(ACT[k][0], 94 + i * 136, 602, 14, WHITE, 'left', 700); });
      [['a', 0], ['b', 1]].forEach(([k, i]) => { const y = 60 + i * 285, w = M.works(s[k]); box(650, y, 320, 272, 14, '#16283a'); text(ACT[k][0], 810, y + 26, 20, ACT[k][1], 'center', 800);
        for (let j = 0; j < 40; j++) { const res = j < Math.round((1 - w) * 40); const x = 682 + (j % 10) * 28.5, yy = y + 62 + Math.floor(j / 10) * 30; dot(x, yy, 8, res ? '#ff9a3c' : '#5a86a8'); }
        text(`kills ${Math.round(w * 88)}% of flies`, 810, y + 200, 21, w > 0.6 ? GOOD : w > 0.3 ? GOLD : BAD, 'center', 800); if (G.on('labels')) text('orange flies are resistant', 810, y + 236, 15, '#ffb36b', 'center', 700); });
    },
    side() {
      const s = Z.g, first = !Z.tries && !s.n;
      let h = `<h2>Beat the blowflies</h2><p class="small">You run a sheep farm. Each season, choose one way to control the flies. Keep flystrike under ${M.LIMIT} for ${M.SEASONS} seasons.</p><ul class="small"><li><b>Sprays A and B</b> kill most flies, except resistant ones. The two sprays work in different ways, so resistance to one doesn’t help against the other.</li><li><b>Shear early</b> makes the wool less attractive. It works less well, but it doesn’t select for resistance. You only have workers for this ${M.HANDS} times.</li></ul>`;
      if (first) h += '<p class="small muted">There is no single right plan. Have a go, watch the orange dots, then try again.</p>';
      if (!s.over) return h + `<h3>Season ${s.n + 1} of ${M.SEASONS}</h3><div class="row">${Object.keys(ACT).map(k => btn(`data-act="${k}"`, k === 'hand' ? `${ACT[k][0]} (${s.hands} left)` : ACT[k][0], k !== 'a' && k !== 'b', k === 'hand' && !s.hands)).join('')}</div>${s.n ? row(btn('data-restart="1"', 'Start again', true)) : ''}`;
      const same = s.log.length > 2 && s.log.every(l => l.act === s.log[0].act), kinds = new Set(s.log.map(l => l.act)).size;
      if (s.win) h += fb('good', 'Twelve seasons and the sprays still work. You changed the pressure before resistant flies could take over.');
      else h += fb('bad', `Too many sheep were struck in season ${s.n}. ${s.log[s.n - 1].act === 'none' ? 'With no control, flies build up very fast.' : same ? 'You used one method every time, so its resistant flies took over.' : kinds < 3 ? 'Mixing helped, but resistance still caught up. Could another method fill some seasons?' : 'Close. Watch the orange dots: rest a spray <b>before</b> they spread, not after.'}`);
      h += row(btn('data-restart="1"', 'Try another plan', s.win));
      if (s.win) h += `<h3>Why does swapping help?</h3><p>Each spray is a selection pressure. While it rests, resistant flies lose their advantage, and here they breed a little less well, so resistance fades. Farmers and doctors use the same idea with insecticides and antibiotics.</p>${G.finished('you managed resistance', 'You can’t stop evolution, but you can change the pressure.')}${row(btn('data-mode="learn"', 'Next: learned or inherited?'))}`;
      return h;
    },
    click(d) { if (d.act) { M.season(Z.g, d.act); if (Z.g.over) Z.tries++; } if (d.restart || d.again) Z.g = M.fresh(); },
  };

  // ---- 4. learned or inherited? -------------------------------------------------------------------
  // Shows the test: young raised apart from adults that have the behaviour or trait.
  const apart = (has, name) => (g, st) => {
    const show = st.ok ? smooth(st.t / 1.5) : 0; box(70, 80, 400, 470, 18, '#16283a'); box(530, 80, 400, 470, 18, '#16283a'); text('Adults', 270, 112, 22, WHITE, 'center', 800); text('Young raised away from adults', 730, 112, 20, WHITE, 'center', 800);
    for (let i = 0; i < 6; i++) { const y = 215 + Math.floor(i / 3) * 170; dot(160 + (i % 3) * 110, y, 42, '#ff9a3c'); const x = 620 + (i % 3) * 110; dot(x, y, 34, '#4b6178'); if (show) { G.ctx.globalAlpha = show; dot(x, y, 34, has ? '#ff9a3c' : '#5a86a8'); G.ctx.globalAlpha = 1; } else text('?', x, y, 30, WHITE, 'center', 800); }
    text(`orange: ${name}`, 270, 520, 18, '#ffb36b', 'center', 700); if (st.ok) text(has ? 'we expect they still have it' : 'we expect they don’t have it', 730, 520, 20, has ? '#ffb36b' : BLUE, 'center', 800); text('a good test: raise the young apart, then look', 500, 590, 18, DIM, 'center', 700);
  };
  const INH = 'Inherited: natural selection can act on it', LEA = 'Learned: it is not in the genes';
  const learn = P.cases({
    title: 'Learned or inherited?', done: ['you can tell learning from evolution', 'Ask: would the young still have it if they were raised apart?'], next: ['Next: same shape, different family', 'paths'],
    list: [
      { title: 'Toad-smart quolls', story: 'Northern quolls die when they eat cane toads. Scientists fed captive quolls dead toads laced with something that made them feel sick. Afterwards those quolls refused to attack live toads.', ask: 'What happened to these quolls?', fixed: true, options: [[INH, 'Their genes didn’t change. Each quoll changed its own behaviour after one bad meal.', false], [LEA, 'Each quoll learned from a bad experience. That saves the quoll, but its young are not born knowing it.', true]], draw: apart(false, 'avoids toads') },
      { title: 'Toad-proof snakes', story: 'Black snakes from areas with toads avoid eating them. In the lab, scientists let snakes from toad-free areas have a bad experience with toad poison. Those snakes did <b>not</b> learn to avoid toads.', ask: 'So why do snakes from toad areas avoid them?', fixed: true, options: [[INH, 'Snakes don’t seem to learn this, so the best explanation is inherited: toad-eaters died and left fewer young.', true], [LEA, 'The scientists tested that. The snakes didn’t learn.', false]], draw: apart(true, 'avoids toads') },
      { title: 'Bin-opening cockatoos', story: 'In 2018, cockatoos in a few Sydney suburbs could flip open wheelie bins. By the end of 2019 it had spread to 44 suburbs, and it reached neighbouring suburbs first.', ask: 'How did it spread so fast?', fixed: true, options: [[INH, 'Two years is far too short for a new gene to spread through birds that live for decades.', false], [LEA, 'The birds copied each other. Learned behaviour can spread within one lifetime.', true]], draw: apart(false, 'opens bins') },
      { title: 'Resistant bacteria', story: 'A patient stops taking antibiotics too early. The infection returns, and this time the antibiotic doesn’t work.', ask: 'What happened?', options: [['The bacteria got used to the antibiotic', 'Single bacteria don’t build up a tolerance and pass it on.', false], ['A few already had resistance genes, survived and multiplied', 'The antibiotic was the selection pressure. It didn’t create the resistance.', true], ['The patient became resistant', 'The bacteria are resistant, not the person.', false]], draw: apart(true, 'survives antibiotic') },
      { title: 'Long-legged toads', story: 'Toads from the invasion front have longer legs. Scientists raised their young in the same conditions as young toads from the release area.', ask: 'What result shows that the difference is inherited?', options: [['The front toads’ young still have longer legs', 'Same conditions, different legs: the difference must be in the genes. This is what was found.', true], ['Both groups grow the same legs', 'That would mean the environment caused the difference.', false], ['The young copy how their parents hop', 'They were raised apart, so there was nobody to copy.', false]], draw: apart(true, 'long legs') },
    ],
  });

  // ---- 5. convergent or divergent -----------------------------------------------------------------
  // Two family lines over time. Height = body form.
  const lines = (a, b, kind, trait) => (g, st) => {
    const show = st.ok ? smooth(st.t / 2) : 0, L = 130, R = 800; box(50, 60, 900, 560, 16, '#16283a'); text('time →', 465, 595, 17, DIM, 'center', 700); G.ctx.save(); G.ctx.translate(82, 330); G.ctx.rotate(-Math.PI / 2); text('body form', 0, 0, 17, DIM, 'center', 700); G.ctx.restore();
    const conv = kind === 'c', ya = u => (conv ? 130 + 155 * smooth(u) : 330 - 200 * smooth((u - 0.15) / 0.85)), yb = u => (conv ? 530 - 155 * smooth(u) : 330 + 200 * smooth((u - 0.15) / 0.85));
    if (!st.ok) { text(a, 840, 190, 24, '#ff9a3c', 'center', 800); text(b, 840, 470, 24, BLUE, 'center', 800); text('?', 450, 330, 120, '#3b5670', 'center', 800); return; }
    const pts = f => Array.from({ length: 61 }, (_, i) => i / 60).filter(u => u <= show).map(u => [L + u * (R - L), f(u)]); [[ya, '#ff9a3c', a], [yb, BLUE, b]].forEach(([f, col, n]) => { const q = pts(f); if (q.length > 1) line(q, col, 7); dot(q[q.length - 1][0], q[q.length - 1][1], 11, col); if (show > 0.95) text(n, R - 10, f(1) + (f === ya ? -34 : 34), 22, col, 'center', 800); });
    if (conv) { text('distant relatives', 200, 330, 18, DIM, 'center', 700); } else dot(L, 330, 13, GOLD); if (!conv) text('shared ancestor', 220, 296, 18, GOLD, 'center', 700); text(conv ? `CONVERGENT: ${trait}` : `DIVERGENT: ${trait}`, 465, 95, 21, GOLD, 'center', 800);
  };
  const CON = ['Convergent evolution', 0], DIV = ['Divergent evolution', 0];
  const two = (right, yes, no) => [[CON[0], right === 'c' ? yes : no, right === 'c'], [DIV[0], right === 'd' ? yes : no, right === 'd']];
  const paths = P.cases({
    title: 'Same shape, different family', word: 'Pair', done: ['you can tell convergent from divergent evolution', 'Convergent: similar pressures make distant relatives alike. Divergent: different pressures make close relatives different.'], next: ['Back to the start', 'start'],
    list: [
      { title: 'Two gliders', story: '<b>Convergent</b>: distant relatives become more alike under similar pressures. <b>Divergent</b>: close relatives become more different under different pressures.<br><br>The sugar glider is a marsupial from Australia. The flying squirrel is a placental mammal from North America. Both glide between trees on flaps of skin.', ask: 'Which is it?', fixed: true, options: two('c', 'Gliding evolved separately in each group. Tall trees far apart were the shared pressure.', 'Divergent needs close relatives becoming different. These are distant relatives that became alike.'), draw: lines('sugar glider', 'flying squirrel', 'c', 'gliding skin') },
      { title: 'Kangaroos up trees', story: 'Tree-kangaroos live in rainforest trees, with strong front legs and curved claws. Red kangaroos race across open plains on long back legs. They share an ancestor not very long ago.', ask: 'Which is it?', fixed: true, options: two('d', 'One ancestor, two habitats, two very different sets of legs.', 'Convergent means becoming alike. These two became different.'), draw: lines('tree-kangaroo', 'red kangaroo', 'd', 'different legs') },
      { title: 'Two spiky animals', story: 'Echidnas lay eggs. Hedgehogs don’t: they are placental mammals. Both are covered in spines and both roll up or dig in when attacked.', ask: 'Which is it?', fixed: true, options: two('c', 'Spines evolved twice. Being hunted was the shared pressure.', 'They are very distant relatives. Their shared ancestor had no spines.'), draw: lines('echidna', 'hedgehog', 'c', 'spines') },
      { title: 'Honeyeater bills', story: 'Australia has many species of honeyeater from one ancestor. The eastern spinebill has a long curved bill for deep flowers. The noisy miner has a shorter bill and eats many insects as well.', ask: 'Which is it?', fixed: true, options: two('d', 'Different foods selected for different bills.', 'They started out alike and became different.'), draw: lines('spinebill', 'noisy miner', 'd', 'different bills') },
      { title: 'Shark and dolphin', story: 'A shark is a fish. A dolphin is a mammal whose ancestors walked on land. Both have a smooth, streamlined body, a back fin and flippers.', ask: 'Which is it?', fixed: true, options: two('c', 'Moving fast through water was the shared pressure.', 'Their ancestors looked very different, and their descendants look alike.'), draw: lines('shark', 'dolphin', 'c', 'streamlined body') },
      { title: 'Why so many marsupials?', story: 'Australia broke away from Antarctica and stayed isolated for tens of millions of years. Today most of its native land mammals are marsupials, plus two kinds of egg-laying monotreme: the platypus and echidnas.', ask: 'How did isolation help?', options: [['With few other mammals arriving, marsupials adapted to many different habitats', 'Isolation meant little competition from placental mammals. One group diverged into gliders, diggers, grazers and hunters.', true], ['Marsupials moved here because the climate suited them', 'They were already on board when the continent drifted.', false], ['Isolation makes animals mutate faster', 'Mutation doesn’t speed up. The pressures and the competition were different.', false]], draw: lines('koala', 'kangaroo', 'd', 'many habitats') },
    ],
  });

  G.start({ modes: { start, front, press, flies, learn, paths } });
})();
