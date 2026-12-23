// Conservation of Mass Lab: the page. Opening hook, walkthrough, open or sealed, missing mass, design a test, explain it.
(function () {
  'use strict';
  const M = window.MassModel, D = window.MassDraw, P = window.MassParticles, G = window.Stage, L = window.MassLessons, CASES = window.MassCases;
  const { text, box } = G;
  const chips = (name, value, list, stack, off) => `<div class="chips${stack ? ' stack' : ''}">${list.map(([v, label]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}" ${off ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
  const fb = (kind, t) => `<div class="fb ${kind}">${t}</div>`;
  const btn = (attr, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" ${attr} ${off ? 'disabled' : ''}>${label}</button>`;
  const row = (...b) => `<div class="row">${b.join('')}</div>`;
  const signed = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + ' g';
  const bench = () => box(0, 566, 1000, 74, 0, '#22384b');
  const zoomOn = () => window.Layers.set('particles', true);

  // ---- the opening hook: a pivot balance ---------------------------------------------------
  const ROUNDS = [
    { key: 'wool', box: 'open', thing: 'steel wool', title: 'Burning steel wool', intro: 'Steel wool is a bundle of very thin iron threads. It hangs level with a lump of modelling clay. In a moment you will set the wool on fire.', go: 'Light the steel wool', reasons: 'inout',
      after: 'The steel wool side went <b>down</b>, so the wool got <b>heavier</b> as it burnt.', why: 'Oxygen from the air joined the iron and made solid iron oxide. The oxygen is now part of what is hanging on the hook, so that side is heavier.' },
    { key: 'candle', box: 'open', thing: 'candle', title: 'Now a candle', intro: 'The candle also hangs level with the clay. Will it do the same thing as the steel wool?', go: 'Light the candle', reasons: 'inout',
      after: 'The candle side went <b>up</b>, so the candle got <b>lighter</b> as it burnt.', why: 'Oxygen joins the wax too, but this time the products are <b>gases</b>: carbon dioxide and water vapour. They float away and take the wax’s atoms with them.' },
    { key: 'wool', box: 'sealed', thing: 'jar', title: 'Steel wool in a sealed jar', intro: 'Here is fresh steel wool in a sealed jar full of oxygen. A battery sets it alight, so the jar never has to be opened.', go: 'Switch on the battery', reasons: 'inout',
      after: 'The beam stayed <b>level</b>. The wool burnt, but the total mass did not change.', why: 'Oxygen still joined the iron, but that oxygen was already inside the jar and hanging on the hook. Nothing got in or out, so the mass stayed the same.' },
  ];
  const SIDES = t => [['up', `The ${t} side goes up (it gets lighter)`], ['down', `The ${t} side goes down (it gets heavier)`], ['same', 'It stays level (the mass stays the same)']];
  const HOOK_WHY = [['in', 'Gas from the air joined it'], ['out', 'Gas made in the reaction floated away'], ['shut', 'Nothing could get in or out'], ['gone', 'Some of it was destroyed by the fire']];
  const hk = { n: 0, guess: null, t: 0, on: false, over: false, why: null, zoom: false, tilt: 0, log: [], finished: false };
  const hookReset = n => Object.assign(hk, { n, guess: null, t: 0, on: false, over: false, why: null, zoom: false, tilt: 0 });
  const hookMode = {
    draw(dt) {
      const r = ROUNDS[hk.n], sealed = r.box === 'sealed', dir = M.direction(M.change(r.key, r.box));
      if (hk.on) { hk.t = Math.min(1, hk.t + dt / 9); if (hk.t >= 1) { hk.on = false; hk.over = true; G.render(); } }
      const goal = { up: 1, down: -1, same: 0 }[dir] * hk.t; hk.tilt += (goal - hk.tilt) * Math.min(1, dt * 2.5);
      bench();
      D.beam(G, hk.tilt, (x, y) => {
        if (sealed) { D.jar(G, x, y + 210, 150, 206); D.wool(G, x, y + 128, 56, hk.t, G.clock); if (hk.t < 1) D.puffs(G, [x - 50, y + 50], [x, y + 120], G.clock * 0.5, D.O2, 1 - hk.t); if (G.on('labels')) text('sealed jar of oxygen', x, y + 236, 19); }
        else if (r.key === 'wool') { const hot = D.wool(G, x, y + 52, 84, hk.t, G.clock); if (hot) { D.puffs(G, [x - 140, y + 180], [x - 20, y + 60], G.clock, D.O2, 0.8); D.puffs(G, [x + 140, y + 180], [x + 20, y + 60], G.clock + 1, D.O2, 0.8); } if (G.on('labels')) text(hk.t >= 1 ? 'iron oxide' : 'steel wool (iron)', x, y + 128, 19); }
        else { G.line([[x, y], [x - 62, y + 150]], '#cfd9e0', 2); G.line([[x, y], [x + 62, y + 150]], '#cfd9e0', 2); box(x - 68, y + 150, 136, 8, 4, '#9fb0bc'); D.candle(G, x, y + 150, 34, 70, hk.t, hk.on, G.clock); if (hk.on) D.puffs(G, [x, y + 20], [x + 14, y - 110], G.clock, D.CO2, 0.9); if (G.on('labels')) text('candle', x, y + 180, 19); }
      }, (x, y) => { D.clay(G, x, y); if (G.on('labels')) text('modelling clay', x, y + 92, 19); });
      if (hk.zoom) P.panel(G, r.key, sealed, (G.clock - hk.zoomAt) / 8 % 1.35, G.clock, 340, 218);
      if (!hk.over && !hk.on) text(hk.guess ? 'Ready when you are' : 'What will happen to the beam?', 500, 40, 26, '#ffd166', 'center', 800);
    },
    side() {
      if (hk.finished) return '<h2>What the beam showed</h2><table class="t"><tr><th>Burnt</th><th>You said</th><th>What happened</th></tr>' + ROUNDS.map((r, i) => `<tr><td>${r.title.replace('Now a candle', 'Candle')}</td><td>${{ up: 'lighter', down: 'heavier', same: 'the same' }[hk.log[i]]}</td><td>${['heavier', 'lighter', 'the same'][i]}</td></tr>`).join('') + '</table>'
        + G.finished('you have tested three fires', 'Burning made one thing heavier, one thing lighter, and one stayed the same. The next tab shows how one simple rule explains all three.') + row(btn('data-mode="learn"', 'How it works'));
      const r = ROUNDS[hk.n], right = M.reasons(r.key, r.box), truth = { up: 'down', down: 'up', same: 'same' }[M.direction(M.change(r.key, r.box))];
      let h = `<p class="small muted">Round ${hk.n + 1} of ${ROUNDS.length}</p><h2>${r.title}</h2><p>${r.intro}</p><h3>1. Predict: what will happen to the beam as it burns?</h3>${chips('guess', hk.guess, SIDES(r.thing), true, hk.on || hk.over)}`;
      if (!hk.over) return h + row(btn('data-light="1"', hk.on ? 'Burning…' : r.go, false, !hk.guess || hk.on)) + (hk.guess ? '' : '<p class="small muted">Choose a prediction first.</p>');
      h += fb(hk.guess === truth ? 'good' : 'info', (hk.guess === truth ? 'You predicted it. ' : hk.n === 0 && hk.guess === 'up' ? 'Lots of people predict that, because burning seems to use things up. ' : 'Not what you predicted. ') + r.after);
      h += `<h3>2. Why do you think that happened?</h3>${chips('why', hk.why, HOOK_WHY, true)}`;
      if (hk.why && !right.includes(hk.why)) h += fb('bad', { gone: 'Fire can’t destroy atoms. Look again at which way the beam moved, then try another reason.' }[hk.why] || 'That doesn’t fit what the beam did. Zoom in on the particles, then try another reason.');
      if (hk.why && right.includes(hk.why)) h += fb('good', r.why);
      h += row(btn('data-zoom="1"', hk.zoom ? 'Hide the particles' : 'Zoom in on the particles', true), btn('data-replay="1"', 'Watch it again', true));
      if (right.includes(hk.why)) h += row(btn('data-nextround="1"', hk.n < ROUNDS.length - 1 ? 'Next: ' + ROUNDS[hk.n + 1].title.toLowerCase() : 'See what you found'));
      return h;
    },
    click(d) {
      if (d.guess) hk.guess = d.guess;
      if (d.light && hk.guess && !hk.over) hk.on = true;
      if (d.why) hk.why = d.why;
      if (d.zoom) { hk.zoom = !hk.zoom; hk.zoomAt = G.clock; }
      if (d.replay) Object.assign(hk, { t: 0, tilt: 0, on: true, zoom: false });
      if (d.nextround) { hk.log[hk.n] = hk.guess; if (hk.n < ROUNDS.length - 1) hookReset(hk.n + 1); else hk.finished = true; }
      if (d.again) { hk.finished = false; hookReset(0); }
    },
  };

  // ---- 1. open or sealed -------------------------------------------------------------------
  const KEYS = Object.keys(M.EXPERIMENTS), RUNS = KEYS.flatMap(k => [k + '-open', k + '-sealed']);
  const NOTE = {
    bicarb: 'Tip bicarb soda into vinegar. It fizzes and makes carbon dioxide gas.', wool: 'Set fire to steel wool. The iron reacts with oxygen gas.',
    mix: 'Tip clear sodium hydroxide solution into blue copper sulfate solution. A pale blue solid forms. There is no gas in this reaction.',
    carbonate: 'Heat green copper carbonate. It turns into black copper oxide and carbon dioxide gas.', candle: 'Light a candle. The wax reacts with oxygen gas and makes carbon dioxide and water vapour.',
  };
  const VESSEL = { bicarb: ['Open flask', 'Sealed bottle'], wool: ['Open dish', 'Sealed flask of oxygen'], mix: ['Open flask', 'Sealed flask'], carbonate: ['Open dish', 'Sealed flask'], candle: ['Open dish', 'Sealed jar of air'] };
  const REASONS = [['out', 'Gas left the container'], ['in', 'Gas from the air joined in'], ['shut', 'It is sealed, so nothing got in or out'], ['nogas', 'No gas was used or made']];
  const WHY = {
    'bicarb-open': 'The carbon dioxide went out of the top of the flask. It still has mass, but it is no longer on the balance.', 'bicarb-sealed': 'The same amount of gas was made, but it is trapped in the bottle, so it is still being weighed.',
    'wool-open': 'Oxygen from the air joined the iron to make solid iron oxide. The extra mass is the mass of that oxygen.', 'wool-sealed': 'Oxygen still joined the iron, but it was inside the flask and weighed from the start.',
    'mix-open': 'The atoms in the two solutions swapped partners and one product is a solid. No gas is involved, so an open flask makes no difference.', 'mix-sealed': 'Nothing got in or out, and there was no gas in this reaction anyway. Sealing it made no difference.',
    'carbonate-open': 'Carbon dioxide left the dish. The black copper oxide left behind has less mass than the green powder.', 'carbonate-sealed': 'The carbon dioxide is still in the flask, so it is still being weighed.',
    'candle-open': 'Oxygen came in, but the carbon dioxide and water vapour that left took more mass away, including the wax’s atoms.', 'candle-sealed': 'The candle went out when the oxygen ran low. While it burnt, every atom stayed in the jar.',
  };
  const ex = { key: 'bicarb', box: 'open', guess: null, p: 0, on: false, over: false, why: null, done: {} };
  const exReset = () => Object.assign(ex, { guess: null, p: 0, on: false, over: false, why: null });
  const exId = () => `${ex.key}-${ex.box}`;
  const labMode = {
    draw(dt) {
      const sealed = ex.box === 'sealed', E = M.EXPERIMENTS[ex.key], part = G.on('particles'), gr = G.on('graph'), cx = part || gr ? 310 : 500, y = 470;
      if (ex.on) { ex.p = Math.min(1, ex.p + dt / 10); if (ex.p >= 1) { ex.on = false; ex.over = true; ex.done[exId()] = { guess: ex.guess, got: M.direction(M.change(ex.key, ex.box)) }; G.render(); } }
      bench();
      const rig = D.RIG[ex.key](G, cx, y, sealed, ex.p, ex.on, G.clock); D.balance(G, cx, y, M.reading(ex.key, ex.box, ex.p));
      text(E.name, cx, 34, 25, '#fff', 'center', 800); text(VESSEL[ex.key][+sealed], cx, 64, 19, '#ffd166');
      if (G.on('labels')) {
        const goes = !sealed && ex.on;
        if (goes && (ex.key === 'bicarb' || ex.key === 'carbonate')) { D.arrow(G, cx + 60, rig.top + 10, cx + 60, rig.top - 62, D.CO2); text('carbon dioxide', cx + 74, rig.top - 34, 18, D.CO2, 'left'); }
        if (goes && ex.key === 'wool') { D.arrow(G, cx - 165, y - 170, cx - 92, y - 100, D.O2); text('oxygen', cx - 170, y - 188, 18, D.O2); D.arrow(G, cx + 165, y - 170, cx + 92, y - 100, D.O2); text('oxygen', cx + 170, y - 188, 18, D.O2); }
        if (goes && ex.key === 'candle') { D.arrow(G, cx + 44, y - 210, cx + 44, y - 290, D.CO2); text('carbon dioxide and', cx + 60, y - 262, 17, D.CO2, 'left'); text('water vapour', cx + 60, y - 240, 17, D.CO2, 'left'); D.arrow(G, cx - 160, y - 110, cx - 56, y - 110, D.O2); text('oxygen', cx - 160, y - 134, 18, D.O2); }
        text(ex.on ? 'reacting…' : ex.over ? (ex.key === 'candle' && sealed ? 'The candle has gone out: not enough oxygen left' : 'The reaction has finished') : 'before the reaction', cx, 602, 20, '#cfe3ef');
      }
      const gx = 640; if (part) P.panel(G, ex.key, sealed, ex.p, G.clock, gx, gr ? 14 : 110);
      if (gr) { const s = E.setup[ex.box]; D.graph(G, gx, part ? 384 : 180, 320, part ? 180 : 240, u => M.reading(ex.key, ex.box, u), s - 1.2, s + 1.2, ex.p); }
    },
    side() {
      const E = M.EXPERIMENTS[ex.key], id = exId(), s = E.setup[ex.box], change = M.change(ex.key, ex.box), truth = M.direction(change), right = M.reasons(ex.key, ex.box), n = Object.keys(ex.done).length;
      let h = `<h2>Open or sealed?</h2><p class="small">Try each reaction in both containers. Which ones change the reading?</p>${chips('exp', ex.key, KEYS.map(k => [k, M.EXPERIMENTS[k].name + (ex.done[k + '-open'] && ex.done[k + '-sealed'] ? ' ✓' : '')]), false, ex.on)}
        <p>${NOTE[ex.key]}</p>${chips('box', ex.box, [['open', VESSEL[ex.key][0]], ['sealed', VESSEL[ex.key][1]]], false, ex.on)}${ex.box === 'sealed' && ex.key !== 'mix' ? '<p class="small muted">Only do this one in the simulation. Heat or gas in a sealed container can burst it.</p>' : ''}
        <h3>1. Predict: what will the balance reading do?</h3>${chips('guess', ex.guess, [['up', 'Go up'], ['down', 'Go down'], ['same', 'Stay the same']], false, ex.on || ex.over)}`;
      if (!ex.over) h += row(btn('data-run="1"', ex.on ? 'Reacting…' : 'Start the reaction', false, !ex.guess || ex.on)) + (ex.guess ? '' : '<p class="small muted">Choose a prediction first.</p>');
      else {
        h += fb(ex.guess === truth ? 'good' : 'info', `${ex.guess === truth ? 'You predicted it.' : 'Not what you predicted.'} Before: <b>${s.toFixed(2)} g</b>. After: <b>${(s + change).toFixed(2)} g</b>. Change: <b>${truth === 'same' ? '0.00 g' : signed(change)}</b>.`);
        h += `<h3>2. Why?</h3>${chips('why', ex.why, REASONS, true)}`;
        if (ex.why) h += right.includes(ex.why) ? fb('good', `${WHY[id]}<br><span class="small">${E.equation}</span>`)
          : fb('bad', ex.box === 'sealed' && ex.why !== 'nogas' ? 'Look at the container. Could anything get through it?' : ex.why === 'nogas' ? 'Read the description again. There is a gas in this reaction.' : ex.why === 'shut' ? 'Look at the container again. Is it sealed?' : 'That doesn’t fit the reading. Zoom in on the particles and watch what crosses the opening.');
        h += row(btn('data-particles="1"', 'Replay with particles', true), ex.box === 'open' ? btn('data-try="sealed"', 'Now try it sealed') : ex.done[ex.key + '-open'] ? '' : btn('data-try="open"', 'Now try it open'));
      }
      if (n) h += `<h3>Your results (${n} of ${RUNS.length})</h3><table class="t"><tr><th>Reaction</th><th>Open</th><th>Sealed</th></tr>${KEYS.map(k => `<tr><td>${M.EXPERIMENTS[k].name}</td>${['open', 'sealed'].map(b => `<td>${ex.done[`${k}-${b}`] ? { up: '▲ up', down: '▼ down', same: '= same' }[ex.done[`${k}-${b}`].got] : '…'}</td>`).join('')}</tr>`).join('')}</table>`;
      if (n === RUNS.length) h += G.finished('all ten tests are done', 'Read down the sealed column: every reading stayed the same. Open readings only changed when a gas got in or out. Mass is conserved every time, but the balance only shows it when nothing can cross the edge.') + row(btn('data-mode="missing"', 'Next: find the missing mass'));
      return h;
    },
    click(d) {
      if (d.exp) { ex.key = d.exp; ex.box = ex.done[d.exp + '-open'] && !ex.done[d.exp + '-sealed'] ? 'sealed' : 'open'; exReset(); }
      if (d.box) { ex.box = d.box; exReset(); }
      if (d.try) { ex.box = d.try; exReset(); }
      if (d.guess) ex.guess = d.guess;
      if (d.run && ex.guess && !ex.over) ex.on = true;
      if (d.why) ex.why = d.why;
      if (d.particles) { zoomOn(); ex.p = 0; ex.on = true; }
      if (d.again) { ex.done = {}; ex.key = 'bicarb'; ex.box = 'open'; exReset(); }
    },
  };

  // ---- 2. find the missing mass -------------------------------------------------------------
  const mm = {};
  function mmNew(i) { Object.assign(mm, { i, q: { tenths: true, ...M.QUESTIONS[i](Math.random) }, val: '', tries: 0, msg: '', ok: false, shown: false }); }
  Object.assign(mm, { first: 0, finished: false }); mmNew(0);
  const working = q => { if (q.work) return q.work; const other = q.ask[0] === 'before' ? 'after' : 'before', name = q[q.ask[0]][q.ask[1]][0], rest = q[q.ask[0]].filter((_, i) => i !== q.ask[1]), sums = l => l.map(x => M.f1(x[1])).join(' + ');
    return `${name} = ${q[other].length > 1 && rest.length ? `(${sums(q[other])})` : sums(q[other])}${rest.map(x => ' − ' + M.f1(x[1])).join('')} = <b>${M.f1(M.answer(q))} g</b>`; };
  const missingMode = {
    draw() { const q = mm.q; text(q.title, 500, 40, 28, '#fff', 'center', 800); D.wrap(G, q.eq, 500, 84, 900, 20, '#ffd166'); L.bars(G, q, mm.ok || mm.shown ? null : q.ask, 124); text('The bars are a guide. They are always the same height.', 500, 596, 18, '#cfe3ef'); },
    side() {
      if (mm.finished) return '<h2>Find the missing mass</h2>' + G.finished('all seven are done', `You got ${mm.first} of ${M.QUESTIONS.length} right on your first try. Start again for new numbers, or design your own test next.`) + row(btn('data-mode="design"', 'Next: design a test'));
      const q = mm.q; let h = `<p class="small muted">Question ${mm.i + 1} of ${M.QUESTIONS.length}</p><h2>${q.title}</h2><p>${q.story}</p>`;
      if (!mm.ok && !mm.shown) h += `<div class="field"><input id="mmIn" inputmode="decimal" aria-label="Your answer in grams" value="${mm.val.replace(/[^\d.\-]/g, '')}"> g ${btn('data-check="1"', 'Check')}</div>` + (mm.msg ? fb('bad', mm.msg) : '') + (mm.tries > 1 ? row(btn('data-show="1"', 'Show me the working', true)) : '');
      else h += fb(mm.ok ? 'good' : 'info', `${mm.ok ? 'Correct.' : 'Here is the working.'} Mass before = mass after, so<br>${working(q)}`) + row(btn('data-nextq="1"', mm.i < M.QUESTIONS.length - 1 ? 'Next question' : 'Finish'));
      return h;
    },
    input(el) { if (el.id === 'mmIn') mm.val = el.value; },
    click(d) {
      if (d.check) {
        const v = parseFloat(mm.val), a = M.answer(mm.q) / 10, q = mm.q, near = Math.abs(v - a);
        if (Number.isNaN(v)) { mm.msg = 'Type a number first.'; return; }
        mm.tries++;
        if (near < 0.051) { mm.ok = true; if (mm.tries === 1) mm.first++; return; }
        const sum = M.total(q.before) / 10;
        mm.msg = v >= sum && a < sum ? 'That is as big as the whole total, or bigger. The missing part must be smaller. ' + q.tip : q.tip;
      }
      if (d.show) mm.shown = true;
      if (d.nextq) { if (mm.i < M.QUESTIONS.length - 1) mmNew(mm.i + 1); else mm.finished = true; }
      if (d.again) { mm.first = 0; mm.finished = false; mmNew(0); }
    },
  };

  // ---- 3. design a test ---------------------------------------------------------------------
  const PROBLEM = {
    danger: 'Your teacher stops this one. 10 g of bicarb makes almost 3 litres of gas, and there is no room for it in a sealed bottle. The pressure could burst it.',
    burst: '10 g of bicarb makes almost 3 litres of gas. That is a big balloon, and it could slip off or pop.',
    late: 'The first weighing left out the bicarb, so “before” and “after” are not weighing the same things. All the reactants must be on the balance from the start.',
    open: 'The gas left through the top, so it was not weighed at the end.', wool: 'Cotton wool stops splashes but it is full of tiny gaps. The gas went straight through it.',
    balloon: 'No gas escaped, but the reading still fell. As the balloon swells it pushes air aside, and that air holds it up a little, the way water holds up a float. You need a container that <b>can’t change size</b>.',
    small: 'So little gas is made that this balance would hardly notice if it all escaped. The test can’t tell the difference between “sealed” and “leaking”.',
    coarse: 'This balance is too rough for this much gas. Even an open flask would only change the reading by about one step, so “no change” proves nothing.',
  };
  const ds = { box: null, weigh: null, grams: null, step: null, p: 0, on: false, res: null, log: [], best: false };
  const dsReady = () => ds.box && ds.weigh && ds.grams && ds.step;
  const designMode = {
    draw(dt) {
      if (ds.on) { ds.p = Math.min(1, ds.p + dt / 5); if (ds.p >= 1) { ds.on = false; ds.res = M.design(ds); ds.log.push({ ...ds, ...ds.res }); G.render(); } }
      bench(); const cx = 500, y = 470, b = ds.box || 'open', p = ds.p, stopped = p > 0.5 && ds.box && M.design({ ...ds, grams: ds.grams || 2, step: ds.step || 1, weigh: 'all' }).problems.some(k => k === 'danger' || k === 'burst');
      const r = D.RIG.bicarb(G, cx, y, b === 'bottle', p, ds.on, G.clock);
      if (b === 'wool') { D.ellipse(G, cx, r.top, 26, 20, '#eef2f5', '#c6d0d8', 2); D.ellipse(G, cx - 10, r.top - 8, 12, 9, '#fff'); D.ellipse(G, cx + 11, r.top - 6, 11, 9, '#fff'); }
      if (b === 'balloon') { const lit = M.design({ box: 'balloon', weigh: 'all', grams: ds.grams || 2, step: 1 }).litres, s = p ? 16 + Math.cbrt(lit * p) * 62 : 0; if (s) { D.ellipse(G, cx, r.top - s * 1.08, s, s * 1.12, 'rgba(226,85,110,.88)', '#a83350', 2); D.ellipse(G, cx - s * 0.35, r.top - s * 1.5, s * 0.16, s * 0.26, 'rgba(255,255,255,.4)'); } else D.shape(G, [[cx - 23, r.top + 6], [cx + 23, r.top + 6], [cx + 30, r.top - 6], [cx + 58, r.top + 34], [cx + 44, r.top + 44], [cx + 12, r.top - 12], [cx - 21, r.top - 12]], 'rgba(226,85,110,.9)', '#a83350', 2); D.shape(G, [[cx - 23, r.top + 14], [cx + 23, r.top + 14], [cx + 21, r.top - 8], [cx - 21, r.top - 8]], '#d44a66'); }
      if (dsReady()) { const v = M.design(ds), show = ds.res ? v.after : v.before + (v.after - v.before) * p; D.balance(G, cx, y, Math.round(show / +ds.step) * +ds.step, { 1: 0, 0.1: 1, 0.01: 2 }[ds.step]); }
      else D.balance(G, cx, y, null);
      text('Can you show that no mass is lost, even when a gas is made?', 500, 36, 24, '#ffd166', 'center', 800);
      if (stopped) text('Too much gas!', 800, 150, 30, '#ff9a8f', 'center', 800);
    },
    side() {
      const ch = (name, title, set) => `<h3>${title}</h3>${chips(name, ds[name], set, true, ds.on || ds.res)}`;
      let h = `<h2>Design a test</h2><p>Your friend says: “It fizzes, so some of the mass disappears.” Design a test with vinegar and bicarb that would change their mind.</p>`;
      if (!ds.res) h += ch('box', '1. Container', Object.entries(M.DESIGN.box)) + ch('weigh', '2. What to weigh', Object.entries(M.DESIGN.weigh)) + ch('grams', '3. How much bicarb', ['0.2', '2', '10'].map(k => [k, M.DESIGN.grams[k]])) + ch('step', '4. Balance', ['1', '0.1', '0.01'].map(k => [k, M.DESIGN.step[k]])) + row(btn('data-test="1"', ds.on ? 'Testing…' : 'Run my test', false, !dsReady() || ds.on)) + (dsReady() ? '' : '<p class="small muted">Make all four choices first.</p>');
      else {
        const r = ds.res, dp = { 1: 0, 0.1: 1, 0.01: 2 }[ds.step], stop = r.problems.includes('danger') || r.problems.includes('burst');
        h += `<table class="t"><tr><td>Container</td><td>${M.DESIGN.box[ds.box]}</td></tr><tr><td>Weighing</td><td>${M.DESIGN.weigh[ds.weigh]}</td></tr><tr><td>Bicarb</td><td>${ds.grams} g</td></tr>${stop ? '' : `<tr><td>Before</td><td>${r.before.toFixed(dp)} g</td></tr><tr><td>After</td><td>${r.after.toFixed(dp)} g</td></tr><tr><td><b>Change</b></td><td><b>${Math.abs(r.diff) < +ds.step / 2 ? '0' : (r.diff > 0 ? '+' : '−') + Math.abs(r.diff).toFixed(dp)} g</b></td></tr>`}</table>`;
        if (r.ok) h += G.finished('that is strong evidence', `The reading didn’t change, even though ${r.gas.toFixed(1)} g of gas was made inside. The same amounts in an open flask would drop by about ${r.gas.toFixed(1)} g, and your balance can easily see that. To make it even stronger, <b>do the open flask too</b> so you can compare them, and <b>repeat</b> each one.`) + row(btn('data-mode="explain"', 'Next: explain it'));
        else h += `<h3>Would this convince your friend? Not yet.</h3>${r.problems.map(k => fb('bad', PROBLEM[k])).join('')}` + row(btn('data-improve="1"', 'Improve my design'));
        if (ds.log.length > 1) h += `<p class="small muted">That was design number ${ds.log.length}. Scientists improve their methods the same way.</p>`;
      }
      return h + '<p class="small muted">Only seal a reaction that makes gas if your teacher has checked the amounts. Never use glass for it.</p>';
    },
    click(d) {
      ['box', 'weigh', 'grams', 'step'].forEach(k => { if (d[k]) ds[k] = d[k]; });
      if (d.test && dsReady()) ds.on = true;
      if (d.improve) Object.assign(ds, { res: null, p: 0 });
      if (d.again) Object.assign(ds, { box: null, weigh: null, grams: null, step: null, res: null, p: 0, log: [] });
    },
  };

  // ---- 4. explain it ------------------------------------------------------------------------
  const cs = { i: 0, picks: {}, tries: {}, finished: false, order: CASES.map(c => G.shuffle(c.options.map((_, k) => k))) };
  const PICTURE = {
    fire(x, y, clock, solved) { if (!solved) [[-70, 12], [70, 12]].forEach(([a, b]) => G.line([[x - a, y - 14 + b], [x + a, y - 14 - b]], '#7a5232', 26)); if (!solved) { D.flame(G, x - 26, y - 18, 110, clock); D.flame(G, x + 28, y - 18, 96, clock + 1); D.flame(G, x, y - 14, 150, clock + 2); } else D.heap(G, x, y, 70, 16, '#a7adb3'); },
    nail(x, y) { G.box(x - 130, y - 78, 240, 20, 3, '#a8653a'); G.box(x - 142, y - 94, 16, 52, 3, '#b8733f'); D.shape(G, [[x + 110, y - 78], [x + 150, y - 68], [x + 110, y - 58]], '#94552e'); for (let i = 0; i < 26; i++) G.dot(x - 128 + D.rand(i) * 230, y - 76 + D.rand(i + 40) * 17, 2 + D.rand(i + 80) * 3, i % 2 ? '#d98748' : '#7d4423'); },
    tree(x, y) { D.shape(G, [[x - 62, y - 62], [x + 62, y - 62], [x + 46, y], [x - 46, y]], '#b5653a'); G.box(x - 58, y - 66, 116, 12, 4, '#4a3524'); G.box(x - 9, y - 210, 18, 146, 4, '#7a5232'); [[0, -238, 58], [-46, -204, 42], [46, -204, 42], [0, -188, 44]].forEach(([a, b, r]) => G.dot(x + a, y + b, r, '#4f9a55')); },
    car(x, y) { G.box(x - 150, y - 76, 300, 52, 16, '#3f8fb8'); D.shape(G, [[x - 92, y - 74], [x - 58, y - 122], [x + 50, y - 122], [x + 92, y - 74]], '#3f8fb8'); D.shape(G, [[x - 74, y - 78], [x - 50, y - 112], [x - 8, y - 112], [x - 8, y - 78]], '#cfe6f2'); D.shape(G, [[x + 4, y - 78], [x + 4, y - 112], [x + 44, y - 112], [x + 70, y - 78]], '#cfe6f2'); [-88, 88].forEach(k => { G.dot(x + k, y - 22, 27, '#16212b'); G.dot(x + k, y - 22, 12, '#9fb0bc'); }); },
    glow(x, y, clock) { D.glow(G, x, y - 100, 170, '#5dff8f', 0.5 + 0.06 * Math.sin(clock * 1.5)); G.box(x - 17, y - 200, 34, 196, 17, '#8dffb0'); G.box(x - 17, y - 212, 34, 26, 8, '#dfe6ea'); G.box(x - 7, y - 176, 7, 150, 4, 'rgba(255,255,255,.7)'); },
    leak(x, y, clock) { D.flask(G, x, y, 'rgba(235,225,170,.45)', 46, true); D.bubbles(G, x, y - 8, y - 50, 90, clock, 0.8); },
  };
  const explainMode = {
    draw() {
      const c = CASES[cs.i], ok = cs.picks[cs.i] === 0; bench();
      text(c.name, 500, 38, 28, '#fff', 'center', 800);
      G.ctx.setLineDash([10, 8]); G.ctx.strokeStyle = '#ffd166'; G.ctx.lineWidth = 3; G.ctx.beginPath(); G.ctx.roundRect(300, 176, 400, 330, 24); G.ctx.stroke(); G.ctx.setLineDash([]);
      PICTURE[c.key](500, 480, G.clock, ok);
      box(300, 78, 180, 76, 12, '#1b3044'); text('Before', 390, 98, 16, '#ffd166'); D.wrap(G, c.before, 390, 128, 176, 18, '#fff', 'center', 700); box(520, 78, 180, 76, 12, '#1b3044'); text('After', 610, 98, 16, '#ffd166'); D.wrap(G, c.after, 610, c.after.length > 18 ? 121 : 128, 170, c.after.length > 18 ? 16 : 18, '#fff', 'center', 700, 20);
      if (!ok) { text('in?', 150, 330, 44, '#ff9b8f', 'center', 800); text('out?', 850, 330, 44, '#cfe0ea', 'center', 800); }
      else [[c.gasIn, 150, D.O2, 'In'], [c.gasOut, 850, D.CO2, 'Out']].forEach(([list, x, col, name]) => { text(name, x, 236, 26, col, 'center', 800); if (list.length) D.arrow(G, name === 'In' ? 80 : 710, 280, name === 'In' ? 290 : 920, 280, col, 8); (list.length ? list : ['nothing']).forEach((t, i) => text(t, x, 330 + i * 32, 21, '#fff', 'center', 700)); });
      text('Imagine a line around it. What crosses the line?', 500, 602, 21, '#cfe3ef');
    },
    side() {
      const firsts = CASES.filter((_, i) => cs.tries[i] === 1 && cs.picks[i] === 0).length;
      if (cs.finished) return '<h2>Explain it</h2>' + G.finished('you have explained all six', `You got ${firsts} of ${CASES.length} on your first try. Whenever mass seems to appear or disappear, look for a gas getting in or out.`);
      const c = CASES[cs.i], pick = cs.picks[cs.i];
      let h = `<p class="small muted">Puzzle ${cs.i + 1} of ${CASES.length}</p><h2>${c.name}</h2><p>“${c.claim}”</p><p class="small">Say your own explanation out loud or write it down before you choose.</p><h3>What is really going on?</h3>${chips('case', pick, cs.order[cs.i].map(k => [k, c.options[k]]), true, pick === 0)}`;
      if (pick !== undefined && pick !== 0) h += fb('bad', 'That can’t be it. Atoms can’t be made, destroyed or changed into energy in a chemical reaction. What could cross the dashed line?');
      if (pick === 0) h += fb('good', c.why) + row(btn('data-nextcase="1"', cs.i < CASES.length - 1 ? 'Next puzzle' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.case !== undefined) { cs.picks[cs.i] = +d.case; cs.tries[cs.i] = (cs.tries[cs.i] || 0) + 1; }
      if (d.nextcase) { if (cs.i < CASES.length - 1) cs.i++; else cs.finished = true; }
      if (d.again) Object.assign(cs, { i: 0, picks: {}, tries: {}, finished: false, order: CASES.map(c => G.shuffle(c.options.map((_, k) => k))) });
    },
  };

  const Q = new URLSearchParams(location.search);
  if (M.EXPERIMENTS[Q.get('exp')]) { ex.key = Q.get('exp'); if (Q.get('box') === 'sealed') ex.box = 'sealed'; }
  const modes = { hook: hookMode, learn: window.Lesson.tab(L.steps, ['Go to the experiments', 'data-mode="lab"']), lab: labMode, missing: window.Lesson.withHelp(missingMode, L.example), design: designMode, explain: explainMode };
  // The Particles and Graph chips only do something in part 1, so the page hides them elsewhere (see index.html).
  Object.values(modes).forEach(m => { const side = m.side; m.side = () => { document.body.dataset.at = G.mode; return side(); }; });
  G.start({ modes });
})();
