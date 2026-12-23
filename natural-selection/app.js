// Natural Selection Lab: the page. Start here, be the bird, predict and test, split a species, real cases.
(function () {
  'use strict';
  const M = window.SelectionModel, D = window.SelectionDraw, G = window.Stage, L = window.SelectionLessons, C = window.SelectionCases;
  const { text, line, box, dot } = G;
  const pct = v => Math.round(v * 100);
  const chips = (name, value, list, stack) => `<div class="chips${stack ? ' stack' : ''}">${list.map(([v, label, off]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}" ${off ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
  const fb = (kind, t) => `<div class="fb ${kind}">${t}</div>`;

  // Scatter beetles over a rectangle without piling them up. Positions are remembered by beetle.
  function place(list, x, y, w, h) {
    const cols = Math.max(1, Math.round(Math.sqrt(list.length * w / h))), rows = Math.ceil(list.length / cols);
    const cells = G.shuffle(Array.from({ length: cols * rows }, (_, i) => i)), at = new Map();
    list.forEach((b, i) => {
      const c = cells[i] % cols, r = Math.floor(cells[i] / cols);
      at.set(b.id, { x: x + (c + 0.28 + Math.random() * 0.44) * w / cols, y: y + (r + 0.28 + Math.random() * 0.44) * h / rows, angle: Math.random() * 6.3 });
    });
    return at;
  }
  const badge = (t, x, w) => { box(x, 10, w, 32, 8, 'rgba(8,18,30,.82)'); text(t, x + w / 2, 27, 16, '#fff', 'center', 750); };

  // ---- 1. be the bird ----------------------------------------------------------------------
  const SIZE = 36, MEAL = 18, ROUNDS = 4;
  const bd = {};
  function birdNew(habitat) {
    const s = M.create({ habitat, size: SIZE });
    Object.assign(bd, { habitat, s, eaten: [], at: place(s.beetles, 20, 50, 960, 575), full: false, miss: false, why: null, done: false });
  }
  birdNew('rock');
  const birdsDone = new Set();
  const eat = b => { if (!bd.full && !bd.done && !bd.eaten.includes(b)) { bd.eaten.push(b); bd.full = bd.eaten.length >= MEAL; } };
  const WHY = ['The beetles changed colour to hide from me', 'I ate more of the ones I could see, and the rest passed on their genes', 'It was only luck'];
  const birdMode = {
    draw() {
      if (bd.done) {
        text('What your hunting did', 500, 40, 26, '#fff', 'center', 800);
        const now = M.counts(bd.s.beetles), top = Math.max(...bd.s.first, ...now);
        [[bd.s.first, 'the first beetles', 120], [now, `after ${ROUNDS} generations`, 380]].forEach(([c, n, y]) => {
          D.columns(G, c, 60, y, 400, 150, n, top);
          D.ground(G, bd.habitat, 510, y - 34, 450, 214);
          let k = 0; c.forEach((v, i) => { for (let j = 0; j < v; j++, k++) D.beetle(G, 540 + (k % 9) * 49, y - 4 + Math.floor(k / 9) * 50, 15, i / 10); });
        });
        if (G.on('numbers')) text(`average shade (0 = pale, 100 = dark): ${pct(bd.s.history[0].shade)}  →  ${pct(M.average(bd.s.beetles))}`, 500, 605, 19, '#ffd166', 'center', 700);
        return;
      }
      D.ground(G, bd.habitat, 0, 0, 1000, 640);
      bd.s.beetles.forEach(b => {
        const p = bd.at.get(b.id), gone = bd.eaten.includes(b);
        if (!gone) D.beetle(G, p.x, p.y, 21, M.shade(b), { angle: p.angle, outline: bd.full && G.on('labels') ? '#ffd166' : null });
      });
      badge(`Generation ${bd.s.gen + 1} of ${ROUNDS}`, 10, 190); badge(`Eaten: ${bd.eaten.length} of ${MEAL}`, 210, 170);
      if (G.on('numbers')) badge(`Average shade: ${pct(M.average(bd.s.beetles))}`, 390, 190);
      if (bd.full && G.on('labels')) badge('Circled: the survivors', 780, 210);
    },
    press(x, y) {
      if (bd.full || bd.done) return;
      let best = null, near = 30;
      bd.s.beetles.forEach(b => { if (bd.eaten.includes(b)) return; const p = bd.at.get(b.id), d = Math.hypot(p.x - x, p.y - y); if (d < near) { near = d; best = b; } });
      bd.miss = !best; if (best) eat(best);
    },
    side() {
      let h = `<h2>Be the bird</h2>`;
      if (bd.done) {
        const shift = pct(M.average(bd.s.beetles)) - pct(bd.s.history[0].shade), way = Math.abs(shift) < 5 ? 'hardly changed' : shift > 0 ? 'got darker' : 'got paler';
        h += `<p>Compare the first beetles with the ones living now. On average, the population <b>${way}</b>${G.on('numbers') ? ` (shade ${shift > 0 ? '+' : ''}${shift})` : ''}.</p><h3>Why did this happen?</h3>${chips('why', bd.why, WHY.map((w, i) => [i, w]), true)}`;
        if (bd.why === 1) {
          birdsDone.add(bd.habitat);
          h += fb('good', `Yes. That is <b>natural selection</b>, and you were the one selecting.${Math.abs(shift) < 5 ? ' Your population did not change much this time: small populations also change by luck.' : ''}`);
          const other = bd.habitat === 'rock' ? 'sand' : 'rock';
          h += birdsDone.size === 2 ? G.finished('you hunted on both kinds of ground', 'The same kind of beetles, hunted the same way, went in <b>different directions</b>. The ground decided which shade was best. Next, try <b>Predict and test</b>.')
            : `<div class="row"><button type="button" class="btn" data-ground="${other}">Now hunt on ${M.HABITATS[other].name}</button></div>`;
        } else if (bd.why !== null) h += fb('bad', bd.why ? 'Luck plays a part, but look at which beetles were easiest for you to find.' : 'Think about the beetles you hunted. Did you see any of them change colour?');
        return h;
      }
      h += `<p class="small"><b>Your job:</b> you are a hungry bird. Click beetles to eat them, as fast as you can. Don’t search for long: eat the first ones you see. After <b>${MEAL}</b> you are full, and the survivors have young. Hunt for ${ROUNDS} generations.</p>
        <h3>Where are you hunting?</h3>${chips('ground', bd.habitat, ['rock', 'sand'].map(k => [k, M.HABITATS[k].name + (birdsDone.has(k) ? ' ✓' : '')]))}
        <p>Generation <b>${bd.s.gen + 1}</b> of ${ROUNDS}. Eaten: <b>${bd.eaten.length}</b> of ${MEAL}.</p>`;
      if (bd.full) h += fb('good', 'You are full. The survivors are circled. They will breed and pass on their genes. The adults then die, and the young grow up.') + `<div class="row"><button type="button" class="btn" data-next="1">${bd.s.gen + 1 < ROUNDS ? 'Next generation' : 'See what your hunting did'}</button></div>`;
      else h += (bd.miss ? fb('info', 'No beetle there. Try again.') : '') + `<div class="row"><button type="button" class="btn ghost" data-auto="1">Let another bird finish the meal</button></div>`;
      return h;
    },
    click(d) {
      if (d.ground) birdNew(d.ground);
      else if (d.auto) { M.hunt(bd.s.beetles.filter(b => !bd.eaten.includes(b)), M.HABITATS[bd.habitat].shade, MEAL - bd.eaten.length, Math.random).forEach(eat); bd.miss = false; }
      else if (d.next && bd.full) {
        M.nextGeneration(bd.s, bd.eaten);
        Object.assign(bd, { eaten: [], full: false, miss: false, at: place(bd.s.beetles, 20, 50, 960, 575), done: bd.s.gen >= ROUNDS });
      } else if (d.why !== undefined) bd.why = +d.why;
      else if (d.again) { birdsDone.clear(); birdNew('rock'); }
    },
  };

  // ---- a population that plays by itself ---------------------------------------------------
  // Each generation: birds catch beetles one after another, then the young appear.
  function runner(params, gens) {
    const r = {};
    r.reset = (p, n) => Object.assign(r, { s: M.create(p), gens: n, t: 0, eaten: null, going: false, over: false, pace: n > 20 ? 0.5 : 1.3 }, { at: null });
    r.reset(params, gens);
    r.draw = dt => {
      const s = r.s, graph = G.on('graph'), h = graph ? 400 : 640;
      if (!r.at || r.h !== h) { r.at = place(s.beetles, 15, 48, 970, h - 60); r.h = h; }
      if (r.going) {
        if (!r.eaten) r.eaten = M.huntFor(s);
        r.t += dt / r.pace;
        if (r.t >= 1) {
          M.nextGeneration(s, r.eaten); r.t = 0; r.eaten = null; r.at = place(s.beetles, 15, 48, 970, h - 60);
          if (s.gen >= r.gens) { r.going = false; r.over = true; }
          G.render();
        }
      }
      D.ground(G, s.p.habitat, 0, 0, 1000, h);
      const order = new Map((r.eaten || []).map((b, i) => [b.id, i])), n = order.size;
      const birds = [];
      s.beetles.forEach(b => {
        const p = r.at.get(b.id), k = order.get(b.id), when = k === undefined ? 9 : (k + 0.5) / n * 0.85;
        const grow = r.going && s.gen ? Math.min(1, 0.4 + r.t * 5) : 1;
        if (r.t < when) D.beetle(G, p.x, p.y, 15 * grow, M.shade(b), { angle: p.angle });
        if (Math.abs(r.t - when) < 0.06) birds.push([p.x, p.y, (r.t - when) / 0.06]);
      });
      if (r.pace > 1) birds.slice(0, 5).forEach(([x, y, u]) => D.bird(G, x + u * 60, y - Math.abs(u) * 26, 26, 0.8));
      badge(`Generation ${s.gen} of ${r.gens}`, 10, 210);
      if (G.on('labels')) badge(M.HABITATS[s.p.habitat].name, 860, 130);
      if (G.on('numbers')) { badge(`Average shade: ${pct(M.average(s.beetles))}`, 230, 190); badge(`Eaten each time: ${Math.round(s.p.size * M.BIRDS[s.p.birds])} of ${s.p.size}`, 430, 230); }
      if (graph) {
        D.columns(G, M.counts(s.beetles), 25, 446, 330, 150, 'beetles of each shade now', Math.max(30, ...M.counts(s.beetles)));
        D.track(G, [{ points: s.history.map(q => q.shade), colour: '#7fd6e0' }], r.gens, 440, 446, 535, 150, 'average shade of the population', 'generations', [{ v: M.HABITATS[s.p.habitat].shade, name: 'matches the ground' }]);
      }
    };
    return r;
  }

  // ---- 2. predict and test -----------------------------------------------------------------
  const GUESS = [['up', 'It gets darker'], ['down', 'It gets paler'], ['flat', 'No clear change']];
  const TESTS = [
    { name: 'Birds on dark rock', p: {}, gens: 15, right: 'up', set: 'A mixed population lives on <b>dark rock</b>. There are <b>lots of birds</b>.', why: 'Birds ate more of the pale beetles. The darker survivors passed on their genes, so each generation was a little darker.' },
    { name: 'No birds', p: { birds: 'none' }, gens: 15, right: 'flat', set: 'The same mixed population on <b>dark rock</b>, but <b>no birds</b>.', why: 'With no birds, a pale beetle does just as well as a dark one. The average wanders a little by chance, but nothing pushes it one way. The ground alone does not change beetles.' },
    { name: 'All the same', p: { start: 'same' }, gens: 15, right: 'flat', set: '<b>Lots of birds</b> on <b>dark rock</b>, but every beetle is <b>pale, with exactly the same genes</b>.', why: 'Birds still ate beetles, but every beetle was equally easy to see. With <b>no variation</b>, there was nothing to select, however much the beetles "needed" to be dark.' },
    { name: 'Add mutations', p: { start: 'same', mutate: true }, gens: 40, right: 'up', set: 'The same pale beetles and birds, but now genes sometimes <b>mutate</b> (change by accident) when they are copied. This runs for 40 generations.', why: 'Mutations are random: some made beetles paler and some made them darker. Birds ate most of the pale ones, so only the darker mutations spread. Mutation makes new variation, and selection sorts it.' },
    { name: 'The ground changes', p: { start: 'dark', habitat: 'sand' }, gens: 15, right: 'down', set: 'These beetles are already dark and suited dark rock. Now wind has covered the rock with <b>pale sand</b>. There are still lots of birds.', why: 'Dark was best before, but now it stands out. The few paler beetles survived more often. "Best suited" depends on the environment, and it only worked because some variation was left.' },
  ];
  const ts = { i: 0, guess: null, done: new Set(), hits: 0, free: false };
  const freeP = { habitat: 'rock', birds: 'some', start: 'mixed', mutate: false };
  const run = runner(TESTS[0].p, TESTS[0].gens);
  const open = i => { ts.i = i; ts.free = false; ts.guess = null; run.reset(TESTS[i].p, TESTS[i].gens); };
  const told = () => { const c = pct(M.change(run.s)); return Math.abs(c) < 18 ? 'no clear change' : c > 0 ? 'darker' : 'paler'; };
  const testMode = {
    draw: dt => { run.draw(dt); if (run.over && !ts.free && !ts.done.has(ts.i)) { ts.done.add(ts.i); if (ts.guess === TESTS[ts.i].right) ts.hits++; G.render(); } },
    side() {
      let h = `<h2>Predict and test</h2><div class="chips">${TESTS.map((t, i) => `<button type="button" class="chip" data-test="${i}" aria-pressed="${!ts.free && i === ts.i}">${ts.done.has(i) ? '✓ ' : ''}${i + 1}. ${t.name}</button>`).join('')}<button type="button" class="chip" data-free="1" aria-pressed="${ts.free}">Free play</button></div>`;
      const runBtn = off => `<div class="row"><button type="button" class="btn" data-run="1" ${run.going || off ? 'disabled' : ''}>${run.going ? 'Running…' : run.over ? 'Run it again' : off ? 'Make your prediction first' : 'Run it'}</button></div>`;
      if (ts.free) return h + `<p class="small"><b>Your job:</b> set up your own population, predict what will happen, then run it. Change <b>one</b> thing at a time.</p>
        <h3>Ground</h3>${chips('habitat', freeP.habitat, Object.keys(M.HABITATS).map(k => [k, M.HABITATS[k].name]))}
        <h3>Birds</h3>${chips('birds', freeP.birds, [['none', 'None'], ['some', 'Some'], ['many', 'Lots']])}
        <h3>Starting beetles</h3>${chips('begin', freeP.start, [['mixed', 'Mixed'], ['dark', 'Mostly dark'], ['same', 'All the same (pale)']])}
        <h3>Mutations</h3>${chips('mutate', freeP.mutate, [[false, 'Off'], [true, 'On']])}
        ${runBtn(false)}${run.over ? fb('info', `Result: <b>${told()}</b>. Average shade went from ${pct(run.s.history[0].shade)} to ${pct(M.average(run.s.beetles))} (0 = pale, 100 = dark).`) : ''}`;
      const t = TESTS[ts.i], locked = run.going || run.over;
      h += `<p>${t.set}</p><h3>What will happen to the average shade?</h3>${chips('guess', ts.guess, GUESS.map(([v, n]) => [v, n, locked]))}${runBtn(ts.guess === null)}`;
      if (run.over) {
        const right = ts.guess === t.right;
        h += fb(right ? 'good' : 'bad', `${right ? 'Your prediction was right.' : `You predicted "${GUESS.find(g => g[0] === ts.guess)[1].toLowerCase()}".`} Result: <b>${told()}</b>${t.right === 'flat' && told() !== 'no clear change' ? ' this time, by chance. Run it again and it could go the other way' : ''}.<br>${t.why}`);
        if (ts.done.size === TESTS.length) h += G.finished('you ran all five tests', `Right first time: ${ts.hits} of ${TESTS.length}. Natural selection needs <b>variation that can be inherited</b>, and something that makes <b>some survive more than others</b>. Take either away and it stops. Next, try <b>Split a species</b>, or use Free play.`);
        else h += `<div class="row"><button type="button" class="btn" data-test="${TESTS.findIndex((_, i) => !ts.done.has(i))}">Next test</button></div>`;
      }
      return h;
    },
    click(d) {
      if (d.test !== undefined) open(+d.test);
      else if (d.free) { ts.free = true; run.reset(freeP, 25); run.pace = 0.8; }
      else if (d.guess && !run.going && !run.over) ts.guess = d.guess;
      else if (d.run) { const p = ts.free ? freeP : TESTS[ts.i].p; if (run.over) run.reset(p, run.gens); if (ts.free) run.pace = 0.8; run.going = true; }
      else if (d.again) { ts.done.clear(); ts.hits = 0; open(0); }
      else if (d.habitat || d.birds || d.begin || d.mutate) {
        if (d.habitat) freeP.habitat = d.habitat; if (d.birds) freeP.birds = d.birds; if (d.begin) freeP.start = d.begin; if (d.mutate) freeP.mutate = d.mutate === 'true';
        run.reset(freeP, 25);
      }
    },
  };

  // ---- 3. split a species ------------------------------------------------------------------
  const PLAN = [['never', 'Land bridge stays'], ['short', 'Sea up for a short time'], ['long', 'Sea up for a very long time']];
  const is = { p: { west: 'sand', east: 'rock', plan: 'never' }, guess: null, done: new Set(), going: false, sea: 0, carry: 0, answer: null };
  function isReset() { is.s = M.createIslands(is.p); is.atW = is.atE = null; is.going = false; is.carry = 0; is.sea = 0; is.guess = null; is.logged = false; }
  isReset();
  const IGUESS = [['one', 'Still one species'], ['two', 'Two separate species']];
  const isMode = {
    draw(dt) {
      const s = is.s, graph = G.on('graph'), h = graph ? 400 : 640, top = 60, bot = h - 50;
      if (!is.atW || is.h !== h) { is.h = h; is.atW = place(s.west, 60, top + 20, 330, bot - top - 40); is.atE = place(s.east, 610, top + 20, 330, bot - top - 40); }
      const up = is.going && M.seaUp(s);
      is.sea += ((up ? 1 : 0) - is.sea) * Math.min(1, dt * 1.6);
      if (is.going) {
        // wait for the sea to finish rising or falling before moving on
        if (Math.abs((up ? 1 : 0) - is.sea) < 0.06) is.carry += dt * 2.5;
        if (is.carry >= 1) {
          is.carry = 0; M.stepIslands(s);
          is.atW = place(s.west, 60, top + 20, 330, bot - top - 40); is.atE = place(s.east, 610, top + 20, 330, bot - top - 40);
          if (M.islandsDone(s)) is.going = false;
          G.render();
        }
      }
      box(0, 0, 1000, h, 0, '#1f6f9c');
      for (let i = 0; i < 26; i++) { const y = 20 + (i * 53) % h, x = (i * 197 + G.clock * 9) % 1040 - 20; line([[x, y], [x + 26, y]], 'rgba(255,255,255,.16)', 2); }
      const c = G.ctx, land = (x, w, hab) => { c.save(); c.beginPath(); c.roundRect(x, top, w, bot - top, 60); c.clip(); D.ground(G, hab, x, top, w, bot - top); c.restore(); };
      // the land between them sinks as the sea rises
      const mid = (top + bot) / 2;
      c.globalAlpha = 1 - is.sea; c.fillStyle = D.colour(0.35); c.fillRect(380, mid - 55, 240, 110); c.globalAlpha = 1;
      land(40, 370, s.p.west); land(590, 370, s.p.east);
      s.west.forEach(b => { const p = is.atW.get(b.id); if (p) D.beetle(G, p.x, p.y, 13, M.shade(b), { angle: p.angle }); });
      s.east.forEach(b => { const p = is.atE.get(b.id); if (p) D.beetle(G, p.x, p.y, 13, M.shade(b), { angle: p.angle }); });
      if (is.sea < 0.2 && is.going && !M.twoSpecies(s)) for (let i = 0; i < 4; i++) { const u = (G.clock * 0.35 + i / 4) % 1, e = i % 2; D.beetle(G, e ? 400 + u * 200 : 600 - u * 200, mid + (i - 1.5) * 24, 12, M.shade((e ? s.west : s.east)[i]), { angle: e ? 1.57 : -1.57 }); }
      if (G.on('labels')) {
        badge(`West: ${M.HABITATS[s.p.west].name}`, 130, 190); badge(`East: ${M.HABITATS[s.p.east].name}`, 680, 190);
        const note = is.sea > 0.5 ? 'sea: they can’t meet' : !s.step ? 'land bridge' : M.twoSpecies(s) ? 'they meet, but can’t breed' : 'they meet and breed';
        box(400, mid - 88, 200, 26, 7, 'rgba(8,18,30,.8)'); text(note, 500, mid - 74, 14, '#fff', 'center', 700);
      }
      // differences that affect breeding
      const bx = 300, by = bot + 14; text('breeding differences built up', bx - 10, by + 10, 14, '#fff', 'right', 700);
      box(bx, by, 400, 20, 6, 'rgba(8,18,30,.6)'); const v = Math.min(1, s.differences / 40); if (v > 0.02) box(bx, by, 400 * v, 20, 6, M.twoSpecies(s) ? '#ff8f6b' : '#7fd6e0');
      line([[bx + 400 * M.SPLIT / 40, by - 5], [bx + 400 * M.SPLIT / 40, by + 25]], '#ffd166', 3); text('past this line they can’t breed together', bx + 410, by + 10, 14, '#ffd166', 'left', 700);
      if (graph) {
        const plan = M.PLANS[s.p.plan];
        D.track(G, [{ points: s.history.map(q => q.west), colour: '#ffd9a0', name: 'west' }, { points: s.history.map(q => q.east), colour: '#8fb8ff', name: 'east' }], plan.total, 80, 446, 880, 150, 'average shade on each side', 'steps (thousands of years each)');
        if (plan.apart) { const x = 80 + plan.apart / plan.total * 880; if (s.step >= plan.apart) { line([[x, 446], [x, 596]], 'rgba(255,255,255,.5)', 2, [5, 5]); text('sea falls', x, 428, 13, '#dfeef5'); } }
      }
    },
    side() {
      const s = is.s, over = M.islandsDone(s), locked = is.going || s.step > 0, two = M.twoSpecies(s), same = s.p.west === s.p.east;
      let h = `<h2>Split a species</h2><p class="small">One species of beetle lives on both sides of a land bridge, and birds hunt on both sides. <b>Your job:</b> run all three plans and find out when one species becomes two.</p>
        <h3>1. What does the sea do?</h3>${chips('plan', is.p.plan, PLAN.map(([v, n]) => [v, (is.done.has(v) ? '✓ ' : '') + n, is.going]))}
        <details ${same ? 'open' : ''}><summary class="small">Change the ground (extra)</summary>
        <p class="small">West</p>${chips('west', is.p.west, Object.keys(M.HABITATS).map(k => [k, M.HABITATS[k].name, is.going]))}<p class="small">East</p>${chips('east', is.p.east, Object.keys(M.HABITATS).map(k => [k, M.HABITATS[k].name, is.going]))}</details>
        <h3>2. Predict: when the plan has finished, there will be…</h3>${chips('iguess', is.guess, IGUESS.map(([v, n]) => [v, n, locked]))}
        <div class="row"><button type="button" class="btn" data-run="1" ${is.going || (is.guess === null && !over) ? 'disabled' : ''}>${is.going ? 'Running…' : over ? 'Reset this plan' : is.guess === null ? 'Make your prediction first' : 'Run it'}</button></div>`;
      if (over) {
        const right = (is.guess === 'two') === two, far = M.gap(s) > 0.3;
        const why = s.p.plan === 'never' ? 'Beetles kept crossing and breeding, so genes kept mixing between the two sides. Neither side could become very different.'
          : s.p.plan === 'short' ? `${same ? '' : 'While they were apart, the two sides started to look different. '}But when the sea fell, they could <b>still breed together</b>, so their genes mixed again and the differences faded.`
            : `They were <b>isolated</b> for so long that they can no longer breed together, even when they meet. ${far ? 'Natural selection favoured different shades on each side, and different mutations built up.' : 'They still look alike, because the ground was alike. But different mutations built up on each side. Looking the same does not make them one species.'}`;
        h += fb(right ? 'good' : 'bad', `${right ? 'Your prediction was right.' : 'Not what you predicted.'} Result: <b>${two ? 'two separate species' : 'still one species'}</b>.<br>${why}`);
        if (is.done.size === 3) {
          h += `<h3>How do scientists decide that two groups are separate species?</h3>${chips('answer', is.answer, [[0, 'They look different'], [1, 'They can’t breed together and have fertile offspring'], [2, 'They live on different islands']], true)}`;
          if (is.answer === 1) h += G.finished('you know how one species becomes two', '<b>Isolation</b> stops genes mixing. Then <b>different selection</b> and <b>different mutations</b> do the rest, over a very long time. Next, try <b>Real cases</b>.');
          else if (is.answer !== null) h += fb('bad', is.answer ? 'In the short plan they lived on different islands for a while. Were they two species then?' : 'In the short plan the two sides looked different for a while. Were they two species then?');
        } else { const next = PLAN.find(q => !is.done.has(q[0])); h += `<div class="row"><button type="button" class="btn" data-plan="${next[0]}">Next plan: ${next[1].toLowerCase()}</button></div>`; }
      } else if (s.step) h += fb('info', M.seaUp(s) ? 'The sea is up. The two groups can’t meet, so they can’t share genes.' : s.p.plan === 'never' ? 'Beetles are crossing the land bridge and breeding on both sides.' : 'The sea has fallen. The two groups can meet again.');
      return h;
    },
    click(d) {
      if (d.answer !== undefined) { is.answer = +d.answer; return; }
      if (d.again) { is.done.clear(); is.answer = null; is.p = { west: 'sand', east: 'rock', plan: 'never' }; return isReset(); }
      if (is.going) return;
      if (d.plan) { is.p.plan = d.plan; isReset(); }
      else if (d.west || d.east) { if (d.west) is.p.west = d.west; else is.p.east = d.east; isReset(); }
      else if (d.iguess && !is.s.step) is.guess = d.iguess;
      else if (d.run) { if (M.islandsDone(is.s)) isReset(); else is.going = true; }
    },
  };
  const isDraw = isMode.draw;
  isMode.draw = dt => { isDraw(dt); if (M.islandsDone(is.s) && !is.logged) { is.logged = true; is.done.add(is.s.p.plan); G.render(); } };

  // ---- 4. real cases -----------------------------------------------------------------------
  const cs = { i: 0, got: C.CASES.map(() => []), wrong: null, slips: 0 };
  const caseDone = i => cs.got[i].length === C.STEPS.length;
  function chart(data, y) {
    const x0 = 120, w = 760, base = 590, lo = data.min || 0, h = base - y - 60;
    box(20, y, 960, 640 - y - 10, 10, '#0f1f30'); text(data.title, 500, y + 22, 18, '#fff', 'center', 750);
    line([[x0, base], [x0 + w, base]], '#9fb4c6', 2);
    data.bars.forEach(([n, v], i) => {
      const step = w / data.bars.length, x = x0 + step * (i + 0.5), bh = (v - lo) / (data.max - lo) * h;
      box(x - 60, base - bh, 120, bh, 6, i ? '#7fd6e0' : '#ffd9a0'); text(v + data.unit, x, base - bh - 13, 18, '#fff', 'center', 800); text(n, x, base + 18, 16, '#dfeef5');
    });
    if (lo) text(`axis starts at ${lo}${data.unit}`, 40, base + 18, 13, '#ffd166', 'left');
  }
  const caseMode = {
    draw() {
      const c = C.CASES[cs.i], got = cs.got[cs.i], full = caseDone(cs.i), graph = full && G.on('graph');
      text(c.name, 500, 34, 26, '#fff', 'center', 800);
      const gapY = graph ? 58 : 108;
      C.STEPS.forEach(([l, n], i) => {
        const y = 66 + i * gapY, lit = i < got.length, now = i === got.length;
        box(20, y, 960, gapY - 8, 10, lit ? '#1f4a5e' : now ? '#2a4056' : '#182a3b');
        dot(56, y + (gapY - 8) / 2, 20, lit ? '#ffd166' : '#3c5468'); text(l, 56, y + (gapY - 8) / 2 + 1, 22, lit ? '#10202e' : '#cfe3ef', 'center', 800);
        if (lit) { const size = graph ? 17 : 21; D.wrap(G, c.steps[i].options[c.steps[i].right], 96, y + (graph ? 26 : 38), 860, size, '#fff'); }
        else text(now ? `${n}: choose from the panel` : n, 96, y + (gapY - 8) / 2, 19, now ? '#ffd166' : '#8aa0b2', 'left', 700);
      });
      if (graph) chart(c.data, 362);
    },
    side() {
      const c = C.CASES[cs.i], got = cs.got[cs.i], n = got.length, all = C.CASES.every((_, i) => caseDone(i));
      let h = `<h2>Real cases</h2><div class="chips">${C.CASES.map((q, i) => `<button type="button" class="chip" data-case="${i}" aria-pressed="${i === cs.i}">${caseDone(i) ? '✓ ' : ''}${q.name}</button>`).join('')}</div>
        <p class="small"><b>Your job:</b> build an explanation in five steps (VOCSI). Choose the best statement for each step.</p><p>${c.story}</p>`;
      if (n < C.STEPS.length) {
        const q = c.steps[n];
        h += `<h3><span class="letter">${C.STEPS[n][0]}</span>${C.STEPS[n][1]}</h3>${chips('pick', cs.wrong, q.options.map((o, i) => [i, o]), true)}`;
        if (cs.wrong !== null) h += fb('bad', `Not that one. ${q.hint}`);
        else if (n) h += fb('good', `${C.STEPS[n - 1][1]} done. Now the next step.`);
      } else {
        h += fb('good', `<b>Explanation complete.</b> Read the five steps together: that is a full answer.`) + `<h3>What does the graph show?</h3><p>${G.on('graph') ? '' : 'Switch on <b>Graph</b> under the picture. '}${c.read}</p>`;
        if (all) h += G.finished('you explained all four real cases', `Wrong turns along the way: ${cs.slips}. Every story had the same five steps. Now close this page and write one of them out in your own words.`);
        else h += `<div class="row"><button type="button" class="btn" data-case="${C.CASES.findIndex((_, i) => !caseDone(i))}">Next case</button></div>`;
      }
      return h;
    },
    click(d) {
      if (d.case !== undefined) { cs.i = +d.case; cs.wrong = null; }
      else if (d.pick !== undefined && !caseDone(cs.i)) {
        const got = cs.got[cs.i], q = C.CASES[cs.i].steps[got.length];
        if (+d.pick === q.right) { got.push(1); cs.wrong = null; } else { if (cs.wrong !== +d.pick) cs.slips++; cs.wrong = +d.pick; }
      } else if (d.again) Object.assign(cs, { i: 0, got: C.CASES.map(() => []), wrong: null, slips: 0 });
    },
  };

  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Be the bird', 'data-mode="bird"']),
    bird: birdMode, test: testMode, islands: isMode, cases: window.Lesson.withHelp(caseMode, L.moths),
  } });
})();
