// Sankey Lab: the page. Walkthrough, build a diagram, spot the mistake, predict and test, calculations, cut the waste, draw your own.
(function () {
  'use strict';
  const M = window.SankeyModel, G = window.Stage, S = window.Scene, P = window.Poe, { chips, fb, btn, row } = P, { withHelp, tab } = window.Lesson, { text, line, box } = G;
  const { FORM, PALE, GOLD, GREEN, RED, CARD } = S.C, num = M.num, out = M.out, $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const LED = M.LEVELS[0], use = (n, f, J, x) => Object.assign(out(n, f, J, true), x), waste = (n, f, J, x) => Object.assign(out(n, f, J), x);
  const elec = { inName: 'Electrical energy', inForm: 'electrical' };

  // One big diagram with its device in the corner.
  function big(o) {
    const H = 240, d = Object.assign({ x: 24, y: 96, xj: 300, xe: 690, yd: 450, px: H / o.E, size: 19, gap: 165, cell: o.squares === 0 ? 0 : H / (o.squares || 10) }, o), cell = d.cell;
    if (G.on('grid') && o.squares !== 0) S.grid(24, 96, Math.floor(700 / cell) * cell, Math.floor(374 / cell) * cell, cell);
    const k = S.sankey(d); if (o.pic) { S.panel(24, 420, 240, 200, o.picName); S.pic(o.pic, 44, 454, 200); } return k;
  }
  // Two diagrams to the same scale, one above the other. o.px sets the scale for both.
  function two(a, b, o) {
    [a, b].forEach((d, i) => {
      const y = 50 + i * 296; S.panel(16, y, 968, 286); text(d.title, 34, y + 24, 20, '#fff', 'left', 800);
      if (d.empty) { S.pic(d.pic, 90, y + 90, 210); text(d.empty, 640, y + 150, 22, PALE); return; }
      S.sankey(Object.assign({ x: 34, y: y + 66, xj: 270, xe: 610, yd: y + 164, r: 10, gap: 165, size: 16, px: o.px, dots: 40, clock: G.clock, reveal: o.reveal }, d));
      if (d.pic) S.pic(d.pic, 820, y + 142, 150, o.reveal === undefined || o.reveal > 0);
    });
  }

  // ---- Start here --------------------------------------------------------------------------
  const led = { E: 100, ...elec, outs: LED.outs }, old = { E: 100, ...elec, outs: [use('Light', 'light', 10), waste('Heat', 'heat', 90)] };
  const intro = [
    { t: 'Energy goes in. Where does it go?', p: '<p>This LED globe takes in <b>100 J</b> of electrical energy. (J is short for <b>joules</b>, the unit of energy.)</p><p>The globe changes that energy into two other forms: <b>light</b> and <b>heat</b>.</p>',
      fig() { S.pic('led', 300, 110, 400); if (G.on('labels')) { S.pill('100 J of electrical energy in', 500, 480, 24, FORM.electrical); S.pill('light out', 250, 200, 24, FORM.light); S.pill('heat out', 750, 200, 24, FORM.heat); } text('The globe is a machine that changes energy from one form to others', 500, 560, 22, PALE); },
      ask: ['What is a globe for?', ['Making heat', 'Making light', 'Both'], 1, 'So the light is <b>useful energy</b>. The heat is <b>wasted energy</b>, because it doesn’t do the job.'] },
    { t: 'Draw the energy as an arrow', p: '<p>A <b>Sankey diagram</b> (say “SAN-kee”) shows where the energy goes.</p><ul><li>Energy <b>comes in</b> from the left.</li><li><b>Useful</b> energy goes <b>straight on</b>.</li><li><b>Wasted</b> energy <b>bends away</b>.</li></ul>',
      fig(g, t) { big({ ...led, pic: 'led', clock: t, reveal: Math.min(1, t / 3) }); },
      ask: ['In this diagram, which energy bends away?', ['Light', 'Heat', 'Electrical energy'], 1, 'Heat is wasted here, so its arrow bends away from the straight path.'] },
    { t: 'Wide arrow, lots of energy', p: '<p>The <b>width</b> of an arrow shows how much energy it carries. Here, <b>1 square = 10 J</b>.</p><p>The arrow coming in is 10 squares wide, because 100 ÷ 10 = 10. The length of an arrow tells you nothing.</p>',
      fig(g, t) { big({ ...led, pic: 'led', clock: t }); line([[286, 96], [286, 336]], '#0b1726', 3); line([[278, 97], [294, 97]], '#0b1726', 3); line([[278, 335], [294, 335]], '#0b1726', 3); S.pill('10 squares', 226, 216, 18, '#fff'); S.pill('4 squares', 620, 144, 18, '#fff'); },
      ask: ['Heat is 60 J. How many squares wide is its arrow?', ['4', '6', '60'], 1, '60 ÷ 10 = 6 squares.'] },
    { t: 'It always adds up', p: '<p>Energy can’t be created or destroyed. This is the <b>law of conservation of energy</b>. So everything that goes in must come out somewhere:</p><p><b>energy in = useful energy + wasted energy</b></p><p>It is like spending a $10 note. If $4 goes on what you wanted and $6 goes on fees, all $10 has gone somewhere.</p>',
      fig(g, t) { big({ ...led, pic: 'led', clock: t }); box(560, 330, 420, 96, 14, CARD); text('100 J = 40 J + 60 J', 770, 362, 30, '#fff', 'center', 800); text('10 squares = 4 squares + 6 squares', 770, 402, 19, GOLD); },
      ask: ['Another globe takes in 100 J and gives out 30 J of light. How much heat does it make?', ['30 J', '70 J', '100 J'], 1, '100 − 30 = 70 J. All 100 J has to go somewhere.'] },
    { t: 'Efficiency: how much does the job?', p: '<p><b>Efficiency</b> is the part of the energy that is useful, as a percentage.</p><p><b>efficiency = useful energy ÷ energy in × 100%</b></p><p>For the LED globe, 40 ÷ 100 × 100 = <b>40%</b>. Below it is an old-style globe with a hot wire inside.</p>',
      fig(g, t) { two({ title: 'LED globe', pic: 'led', ...led }, { title: 'Old-style globe', pic: 'old', ...old }, { px: 0.9 }); },
      ask: ['What is the efficiency of the old-style globe?', ['10%', '40%', '90%'], 0, '10 ÷ 100 × 100 = 10%. The other 90% becomes heat, which is why old globes get too hot to touch.'] },
  ];

  // ---- 1. Build a diagram ------------------------------------------------------------------
  const L0 = Math.max(1, Math.min(M.LEVELS.length, +new URLSearchParams(location.search).get('level') || 1)) - 1;
  const b = { l: L0, won: {}, all: false };
  const lev = () => M.LEVELS[b.l];
  function load(i) { Object.assign(b, { l: i, step: 0, lane: {}, sq: { in: lev0(i).findIn ? 0 : lev0(i).E / lev0(i).scale }, msg: null, tries: 0, eff: '', effMsg: '', scale: null, done: false, all: false, drag: null, order: G.shuffle(lev0(i).outs.map((_, k) => k)) }); lev0(i).outs.forEach((_, k) => { b.sq[k] = 0; }); }
  const lev0 = i => M.LEVELS[i], stepName = () => (b.done ? 'done' : lev().steps[b.step]);
  load(L0);
  const cellOf = l => (l.E / l.scale > 12 ? 14 : 24), GEO = { x: 24, y: 96, xj: 300, xe: 690, yd: 470, r: 22, gap: 165, size: 18 };
  const ZONE = { useful: [560, 84, 420, 150], waste: [300, 420, 680, 200] };
  const nSq = n => `${n} square${n === 1 ? '' : 's'}`;
  const nextStep = () => { b.msg = null; b.tries = 0; if (b.step < lev().steps.length - 1) b.step++; else { b.done = true; b.won[lev().key] = true; } };
  const sorted = () => lev().outs.every((o, i) => b.lane[i] === (o.useful ? 'useful' : 'waste'));
  function put(i, lane) { const o = lev().outs[i], ok = (lane === 'useful') === o.useful; b.lane[i] = ok ? lane : null; b.msg = [ok, (ok ? '' : 'Not that one. ') + o.why]; }
  function setSq(i, n) { const cap = cellOf(lev()) === 14 ? 22 : 14; b.sq[i] = Math.max(0, Math.min(cap, n)); b.msg = null; }

  function drawSort(l) {
    const px = cellOf(l) / l.scale, H = l.E * px, zone = (k, title, sub, col) => { const [x, y, w, h] = ZONE[k], c = G.ctx, hot = b.drag && b.drag.card !== undefined; box(x, y, w, h, 14, hot ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.05)'); c.setLineDash([9, 7]); c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, w, h, 14); c.stroke(); c.setLineDash([]); text(title, x + w / 2, y + 24, 20, col, 'center', 800); text(sub, x + w / 2, y + 48, 16, PALE); };
    S.sankey({ ...GEO, E: l.findIn ? 100 / px : l.E, px, inName: l.inName, inForm: l.inForm, unit: l.unit, outs: [], clock: G.clock, inLabel: l.findIn ? '?' : undefined });
    const y0 = 96, hh = l.findIn ? 100 : H; line([[310, y0 + 30], [545, y0 + 30]], GREEN, 3, [9, 7]); line([[310, y0 + hh - 20], [350, y0 + hh], [380, 412]], RED, 3, [9, 7]);
    zone('useful', 'Useful energy goes straight on', 'It does the job', GREEN); zone('waste', 'Wasted energy bends away', 'It doesn’t do the job', RED);
    S.panel(24, 420, 240, 200, l.device); S.pic(l.pic, 44, 454, 200);
    b.hits = []; const free = b.order.filter(i => !b.lane[i]);
    const place = (i, x, y) => { const o = l.outs[i], d = b.drag && b.drag.card === i, X = d ? b.drag.x - 115 : x, Y = d ? b.drag.y - 24 : y; if (d) S.glow(X + 115, Y + 24, 130, 'rgba(255,255,255,.25)'); box(X, Y, 230, 48, 10, '#2b4a66'); box(X, Y, 10, 48, 4, FORM[o.form]); const n = o.name.length > 22 ? 15 : 18; text(o.name, X + 120, Y + 25, n, '#fff', 'center', 800); if (!b.lane[i]) b.hits.push({ x: X, y: Y, w: 230, h: 48, card: i }); };
    ['useful', 'waste'].forEach(k => { const inn = l.outs.map((_, i) => i).filter(i => b.lane[i] === k), [x, y, w, h] = ZONE[k]; inn.forEach((i, n) => place(i, x + w / 2 - 115 + (n - (inn.length - 1) / 2) * 250, y + h - 74)); });
    if (free.length) text('Drag each card to the right place', 660, 270, 18, GOLD, 'center', 800);
    free.forEach((i, n) => place(i, 660 - 115 + (n - (free.length - 1) / 2) * (free.length > 2 ? 216 : 246), 290 + (free.length > 2 && n % 2 ? 58 : 0)));
  }
  function drawWidths(l) {
    const cell = cellOf(l), px = cell / l.scale, done = b.done || stepName() === 'eff', E = b.sq.in * l.scale;
    if (G.on('grid')) S.grid(24, 96, Math.floor(700 / cell) * cell, Math.floor(374 / cell) * cell, cell);
    S.panel(24, 420, 240, 200, l.device); S.pic(l.pic, 44, 454, 200, done);
    const outs = l.outs.map((o, i) => ({ ...o, draw: b.sq[i] * l.scale, label: done ? undefined : nSq(b.sq[i]) }));
    const o = { ...GEO, cell, E, px, inName: l.inName, inForm: l.inForm, unit: l.unit, outs, ghost: true, check: !done, clock: done ? G.clock : undefined, inLabel: done ? undefined : l.findIn ? nSq(b.sq.in) : `${num(l.E)} ${l.unit}, ${nSq(b.sq.in)}`, wrap: 14 };
    const k = S.sankey(o); b.hits = []; b.k = k;
    text(`1 square = ${num(l.scale)} ${l.unit}`, 984, 24, 17, PALE, 'right', 700);
    if (done) return;
    const gapSq = b.sq.in - l.outs.reduce((t, _, i) => t + b.sq[i], 0), y = GEO.y + Math.min(k.total, k.H) + Math.abs(k.total - k.H) / 2;
    if (gapSq && (b.sq.in || gapSq < 0)) S.pill(gapSq > 0 ? `${nSq(gapSq)} with nowhere to go` : `${nSq(-gapSq)} from nowhere!`, 262, y - (l.findIn ? 36 : 0), 16, gapSq > 0 ? '#fff' : RED, 'right');
    const handle = (x, yy, dir, i) => { const on = b.drag && b.drag.arrow === i; S.glow(x, yy, on ? 44 : 32, 'rgba(255,255,255,.35)'); G.dot(x, yy, 15, '#fff'); G.dot(x, yy, 12, '#0f6b75'); text(dir === 'v' ? '↕' : '↔', x, yy + 1, 18, '#fff', 'center', 800); b.hits.push({ x: x - 26, y: yy - 26, w: 52, h: 52, arrow: i, dir }); };
    l.outs.forEach((_, i) => { const q = k.by(i); if (q.bend) handle(q.xb + GEO.r + q.w, q.yd - 14, 'h', i); else handle(GEO.xe - 50, GEO.y + q.a + q.w, 'v', i); });
    if (l.findIn) handle(150, GEO.y + k.H, 'v', 'in');
  }
  function moveTo(x, y) {
    const d = b.drag; if (!d) return; d.x = x; d.y = y;
    if (d.arrow !== undefined) { const c = cellOf(lev()), q = d.arrow === 'in' ? null : b.k.by(d.arrow), n = Math.round((q && q.bend ? x - q.xb - GEO.r : y - GEO.y - (q ? q.a : 0)) / c); if (n !== b.sq[d.arrow]) { setSq(d.arrow, n); G.render(); } }
  }
  function drop() { const d = b.drag; b.drag = null; if (!d) return; if (d.card !== undefined) for (const k of ['useful', 'waste']) { const [x, y, w, h] = ZONE[k]; if (d.x > x && d.x < x + w && d.y > y && d.y < y + h) put(d.card, k); } G.render(); }
  const effWork = l => { const u = l.outs.find(o => o.useful).J; return `${num(u)} ÷ ${num(l.E)} × 100 = <b>${num(M.efficiency(l))}%</b>`; };
  const build = {
    draw() { const s = stepName(), l = lev(); if (s === 'sort' || s === 'scale') drawSort(l); else drawWidths(l); text(`${l.device}: ${{ sort: 'useful or wasted?', scale: 'choose a scale', width: 'set the widths', eff: 'find the efficiency', done: 'finished diagram' }[s]}`, 500, 28, 24, GOLD, 'center', 800); },
    side() {
      const l = lev(), s = stepName(); let h = `${chips('lev', b.l, M.LEVELS.map((x, i) => [i, `${i + 1}${b.won[x.key] ? ' ✓' : ''}`]))}`;
      if (b.all) return h + '<h2>Build a diagram</h2>' + G.finished('five diagrams built to scale', 'Every time, the squares coming out added up to the squares going in. That is conservation of energy.') + row(btn('data-mode="spot"', 'Next: spot the mistake'));
      h += `<h2>${b.l + 1}. ${l.device}</h2><ul class="small">${l.clue.map(c => `<li>${c}</li>`).join('')}</ul>`;
      const msg = b.msg ? fb(b.msg[0] ? 'good' : 'bad', b.msg[1]) : '', of = `<p class="small muted">Step ${Math.min(b.step + 1, l.steps.length)} of ${l.steps.length}</p>`;
      if (s === 'sort') {
        h += `${of}<h3>Which energy is useful?</h3><p class="small">Drag the cards on the screen, or use these buttons. Ask yourself: what is this machine <b>for</b>?</p>`;
        h += l.outs.map((o, i) => `<div class="pick"><b>${o.name}</b>${chips('put', b.lane[i] ? `${i}:${b.lane[i]}` : '', [[`${i}:useful`, 'Useful'], [`${i}:waste`, 'Wasted']], { off: !!b.lane[i] })}</div>`).join('');
        h += msg + (sorted() ? row(btn('data-next="1"', 'Next step')) : '');
      } else if (s === 'scale') {
        const ok = b.scale === l.scale, v = l.scales.find(x => x[0] === b.scale);
        h += `${of}<h3>How much energy should 1 square be?</h3><p class="small">A good scale makes the input about 8 to 20 squares wide, and gives whole squares.</p>${chips('scale', b.scale, l.scales.map(x => [x[0], `${x[0]} ${l.unit}`]), { off: ok })}${v ? fb(ok ? 'good' : 'bad', v[1]) : ''}${ok ? row(btn('data-next="1"', 'Next step')) : ''}`;
      } else if (s === 'width') {
        const step = (i, name) => `<div class="pick"><b>${name}</b><span class="stepper"><button type="button" class="btn ghost" data-sq="${i}:-1" aria-label="${name}: one square narrower">−</button><output>${nSq(b.sq[i])}</output><button type="button" class="btn ghost" data-sq="${i}:1" aria-label="${name}: one square wider">+</button></span></div>`;
        h += `${of}<h3>How wide is each arrow?</h3><p class="small"><b>1 square = ${num(l.scale)} ${l.unit}.</b> Drag the round handles, or use these buttons. Then check.</p>${l.findIn ? step('in', 'Energy in') : ''}${l.outs.map((o, i) => step(i, o.name)).join('')}${row(btn('data-try="1"', 'Check my diagram'), b.tries > 1 ? btn('data-hint="1"', 'Give me a hint', true) : '')}${msg}`;
      } else if (s === 'eff') {
        h += `${of}${fb('good', 'Your widths are right. They add up to the energy in.')}<h3>What is the efficiency?</h3><p class="small">efficiency = useful energy ÷ energy in × 100%</p><div class="field"><input id="bEff" inputmode="decimal" aria-label="Efficiency in per cent" value="${esc(b.eff)}"> % ${btn('data-eff="1"', 'Check')}</div>${b.effMsg ? fb('bad', b.effMsg) : ''}${b.tries > 1 ? row(btn('data-effshow="1"', 'Show me the working', true)) : ''}`;
      } else {
        const left = M.LEVELS.map((_, i) => (b.l + 1 + i) % M.LEVELS.length).find(i => !b.won[M.LEVELS[i].key]);
        h += fb('good', (l.given ? `The widths are right. ${l.help}` : `The ${l.device.charAt(0).toLowerCase() === 'l' ? 'LED globe' : l.device.toLowerCase()} is ${num(M.efficiency(l))}% efficient. ${effWork(l)}.`)) + `<p>${{ led: 'For every 10 squares that go in, 4 come out as light.', fan: 'You didn’t need to measure the heat and sound. Conservation of energy told you.', car: 'Three quarters of the energy in the petrol becomes heat. That is why a car needs a radiator.', kettle: 'Heat can be useful or wasted. It depends on where it goes.', solar: 'The energy in had to be bigger than the useful energy. Sunlight is free, so a panel can be worth having even at 20%.' }[l.key]}</p>`;
        h += row(left !== undefined ? btn(`data-lev="${left}"`, `Next: ${M.LEVELS[left].device}`) : btn('data-all="1"', 'Finish'), btn('data-redo="1"', 'Do this one again', true));
      }
      return h;
    },
    input(el) { if (el.id === 'bEff') b.eff = el.value; },
    click(d) {
      const l = lev();
      if (d.lev !== undefined) load(+d.lev);
      if (d.redo) load(b.l);
      if (d.put) { const [i, k] = d.put.split(':'); put(+i, k); }
      if (d.next) nextStep();
      if (d.scale) b.scale = +d.scale;
      if (d.sq) { const [i, k] = d.sq.split(':'), key = i === 'in' ? 'in' : +i; setSq(key, b.sq[key] + +k); }
      if (d.try) { const r = M.checkWidths(l, b.sq); b.tries++; if (r) b.msg = [false, r.msg]; else nextStep(); }
      if (d.hint) b.msg = [false, l.help || `1 square is ${l.scale} ${l.unit}, so divide each amount by ${l.scale}.`];
      if (d.eff) { const v = parseFloat(b.eff); if (Number.isNaN(v)) b.effMsg = 'Type a number first.'; else { b.tries++; if (Math.abs(v - M.efficiency(l)) < 0.05) nextStep(); else b.effMsg = Math.abs(v - (100 - M.efficiency(l))) < 0.05 ? 'That is the percentage that is wasted. Use the useful energy.' : Math.abs(v * 100 - M.efficiency(l)) < 0.05 ? 'Nearly there. Multiply by 100 to make it a percentage.' : 'Divide the useful energy by the energy in, then multiply by 100.'; } }
      if (d.effshow) b.effMsg = effWork(l);
      if (d.all) b.all = true;
      if (d.again) { b.won = {}; load(0); }
    },
  };

  // ---- 2. Spot the mistake -----------------------------------------------------------------
  const spotDraw = (bad, good) => (g, s) => { big({ ...(s.ok ? good : bad), clock: G.clock }); if (s.ok) S.pill(good === bad ? 'This diagram is right' : 'Fixed', 850, 380, 22, GREEN); };
  const T = (E, outs, pic, picName, inn) => ({ E, outs, pic, picName, ...(inn || elec) });
  const petrol = { inName: 'Chemical energy', inForm: 'chemical' };
  const goodCar = T(100, [use('Movement', 'kinetic', 25), waste('Heat', 'heat', 75)], 'car', 'Petrol car', { ...petrol, unit: 'kJ' });
  const drill = T(100, [use('Movement', 'kinetic', 60), waste('Heat and sound', 'heat', 40, { tail: 60 })], 'motor', 'Electric drill');
  const spots = [
    { title: 'Toaster', story: 'A student drew this diagram for a toaster. 1 square = 10 J.', ask: 'What is wrong with it?', options: [
      ['The energy out doesn’t add up to the energy in', '60 + 30 = 90, but 100 J went in. The missing 10 J can’t vanish. The heat to the air should be 40 J.', true], ['Heat can’t be useful energy', 'A toaster’s job is to heat bread, so that heat is useful.', false], ['The heat to the air should go straight on', 'It is wasted, so it should bend away.', false]],
      draw: spotDraw(T(100, [use('Heat in the toast', 'heat', 60), waste('Heat to the air', 'heat2', 30)], 'toaster', 'Toaster'), T(100, [use('Heat in the toast', 'heat', 60), waste('Heat to the air', 'heat2', 40)], 'toaster', 'Toaster')) },
    { title: 'Old-style globe', story: 'The numbers on this diagram are correct. The drawing isn’t. 1 square = 10 J.', ask: 'What is wrong with it?', options: [
      ['The numbers don’t add up', '10 + 90 = 100, so the numbers are fine. Count the squares.', false], ['The arrow widths don’t match the numbers', '10 J should be 1 square wide and 90 J should be 9 squares wide. Here both are 5 squares wide.', true], ['The light should bend away', 'Light is the useful energy, so it goes straight on.', false]],
      draw: spotDraw(T(100, [use('Light', 'light', 10, { draw: 50 }), waste('Heat', 'heat', 90, { draw: 50 })], 'old', 'Old-style globe'), { ...old, pic: 'old', picName: 'Old-style globe' }) },
    { title: 'Blender', story: 'A blender’s job is to spin its blades. 1 square = 10 J.', ask: 'What is wrong with this diagram?', options: [
      ['The arrows are the wrong way round', 'Movement is useful, so it should go straight on. Heat and sound are wasted, so they should bend away.', true], ['The energy out doesn’t add up', '60 + 40 = 100. That part is right.', false], ['The input should be on the right', 'Energy comes in on the left, as it does here.', false]],
      draw: spotDraw(T(100, [use('Movement', 'kinetic', 60, { bend: true }), waste('Heat and sound', 'heat', 40, { bend: false })], 'blender', 'Blender'), T(100, [use('Movement', 'kinetic', 60), waste('Heat and sound', 'heat', 40)], 'blender', 'Blender')) },
    { title: 'The “super motor”', story: 'An advertisement says, “Our motor gives you 90 J of movement from 100 J, and keeps your garage warm with 30 J of heat!”', ask: 'What is wrong with this diagram?', options: [
      ['Motors don’t make heat', 'Every real motor gets warm.', false], ['Nothing. It is just a very good motor', 'Add up the energy coming out. Is it possible?', false], ['More energy comes out than goes in', '90 + 30 = 120 J, but only 100 J went in. Energy can’t be created. If it really makes 30 J of heat, it can only give 70 J of movement.', true]],
      draw: spotDraw(T(100, [use('Movement', 'kinetic', 90), waste('Heat', 'heat', 30)], 'emotor', '“Super motor”'), T(100, [use('Movement', 'kinetic', 70), waste('Heat', 'heat', 30)], 'emotor', '“Super motor”')) },
    { title: 'Petrol car', story: 'A student says, “This must be wrong. A car can’t waste that much energy.” 1 square = 10 kJ in this diagram.', ask: 'What do you think?', options: [
      ['The movement arrow should be wider', 'It is 25 kJ, so it should be 2½ squares wide. Count them.', false], ['The diagram is right', '25 + 75 = 100, the widths match and the waste bends away. Petrol engines really do waste most of their energy as heat.', true], ['The heat should go straight on', 'A car’s job is to move, so heat is wasted.', false]],
      draw: spotDraw(goodCar, goodCar) },
    { title: 'Electric drill', story: 'A student says, “The heat arrow is the longest, so this drill wastes most of its energy.” 1 square = 10 J.', ask: 'Is the student right?', options: [
      ['Yes, the longest arrow has the most energy', 'Length tells you nothing in a Sankey diagram. What does show the amount of energy?', false], ['No, because heat isn’t energy', 'Heat is a form of energy. Look at the arrows again.', false], ['No, the width shows the energy, not the length', 'The movement arrow is 6 squares wide and the heat arrow is only 4. So 60% of the energy is useful.', true]],
      draw: spotDraw(drill, drill) },
  ];

  // ---- 3. Predict and test -----------------------------------------------------------------
  const pair = (a, c, px) => ({ secs: 5, draw(g, s) { if (s.p <= 0) { const cover = d => ({ title: d.title, pic: d.pic, empty: 'The energy diagram will appear here' }); two(cover(a), cover(c), { px }); } else two(a, c, { px, reveal: Math.min(1, s.p * 1.25) }); } });
  // Two machines in a row: the useful energy from one goes into the next.
  function chain(o) {
    const px = 200 / o.E, y = 110, common = { y, px, r: 16, yd: 400, size: 18, gap: 150, clock: o.clock, dots: 50 }, hid = (v, k) => (o.hide && o.hide.includes(k) ? '?' : `${num(v)} J`), q = o.p === undefined ? 1 : o.p;
    if (G.on('grid')) S.grid(24, y, 700, 300, 20);
    S.sankey({ ...common, x: 24, xj: 220, xe: 440, E: o.E, ...o.first, inLabel: `${num(o.E)} J`, noHead: true, reveal: Math.min(1, q * 2), outs: [use('', o.mid, o.M1), waste(o.w1, 'heat', o.E - o.M1, { label: hid(o.E - o.M1, 'w') })] });
    if (q >= 0.5) S.sankey({ ...common, x: 440, xj: 520, xe: 730, E: o.M1, inForm: o.mid, noIn: true, reveal: 0.35 + 0.65 * (q * 2 - 1), outs: [use(o.useName, 'kinetic', o.M2, { label: hid(o.M2, 'm2') }), waste(o.w2, 'heat2', o.M1 - o.M2, { label: hid(o.M1 - o.M2, 'w') })] });
    if (q >= 0.5) { const c = G.ctx; c.globalAlpha = 0.9; c.fillStyle = FORM[o.mid]; c.fillRect(439, y, 82, o.M1 * px); c.globalAlpha = 1; line([[439, y], [439, y + o.M1 * px]], 'rgba(8,16,26,.5)', 2); }
    if (q >= 0.5 && G.on('numbers')) S.pill(hid(o.M1, 'm1'), 440, y + Math.max(24, o.M1 * px / 2), 18, '#fff');
    if (G.on('labels')) { S.pill(o.n1, 170, 545, 18, GOLD); S.pill(o.n2, 700, 545, 18, GOLD); } S.pic(o.p1, 60, 420, 150); S.pic(o.p2, 800, 420, 170);
  }
  const both50 = { E: 100, M1: 50, M2: 25, first: petrol, mid: 'electrical', w1: 'Heat', w2: 'Heat and sound', useName: 'Movement', n1: 'Generator: 50% efficient', n2: 'Pump: 50% efficient', p1: 'gen', p2: 'pump' };
  const rounds = [
    { title: 'Same light, two globes', intro: 'Both globes give out <b>20 J of light</b>. The LED is 40% efficient. The old-style globe is 10% efficient.', ask: 'which globe takes in more energy?', go: 'Switch them on', options: [['led', 'The LED globe'], ['old', 'The old-style globe'], ['same', 'Both the same, because the light is the same']], right: 'old',
      ...pair({ title: 'LED globe: 40% efficient', pic: 'led', E: 50, ...elec, outs: [use('Light', 'light', 20), waste('Heat', 'heat', 30)] }, { title: 'Old-style globe: 10% efficient', pic: 'old', E: 200, ...elec, outs: [use('Light', 'light', 20), waste('Heat', 'heat', 180)] }, 0.42),
      saw: 'The old-style globe took in 200 J and the LED took in 50 J. The light arrows are the same width.', whyAsk: 'why does the old-style globe need more?', why: [['bright', 'It is brighter', 'Both give out 20 J of light.'], ['heat', 'Most of its energy becomes heat, so it needs a lot more to make the same light'], ['big', 'It is bigger', 'Size isn’t the reason. Compare the red arrows.']], whyRight: 'heat',
      because: 'Only 10 J in every 100 J becomes light. To get 20 J of light it needs 200 J, and 180 J of that is wasted. A more efficient device does the same job with less energy.' },
    { title: 'Double the energy', intro: 'A fan is 70% efficient. You run the same fan at the same speed for <b>twice as long</b>, so it takes in twice as much energy.', ask: 'what happens to its efficiency?', go: 'Run the fan', options: [['up', 'It doubles'], ['same', 'It stays the same'], ['down', 'It halves']], right: 'same',
      ...pair({ title: 'One minute', pic: 'fan', E: 100, ...elec, outs: [use('Moving air', 'kinetic', 70), waste('Heat and sound', 'heat', 30)] }, { title: 'Two minutes', pic: 'fan', E: 200, ...elec, outs: [use('Moving air', 'kinetic', 140), waste('Heat and sound', 'heat', 60)] }, 0.42),
      saw: 'Every arrow became twice as wide. 70 ÷ 100 and 140 ÷ 200 are both 70%.', whyAsk: 'why didn’t the efficiency change?', why: [['nowaste', 'The fan stopped wasting energy', 'It wasted 60 J, which is more than before.'], ['share', 'The useful and wasted energy both doubled, so the useful share stayed the same'], ['less', 'The fan took in less energy', 'It took in twice as much.']], whyRight: 'share',
      because: 'Efficiency is a <b>share</b>, not an amount. The fan still wastes 30 J in every 100 J. But the total waste did double, so turning a fan off when you leave the room still saves energy.' },
    { title: 'Two machines in a row', intro: 'A petrol generator is 50% efficient. It powers an electric pump that is also 50% efficient.', ask: 'what is the efficiency of the two together?', go: 'Start them up', secs: 6, options: [['100', '100%, because 50 + 50 = 100'], ['50', '50%, because both are 50%'], ['25', '25%, because half of a half is left']], right: '25',
      draw(g, s) { if (s.p <= 0) { S.pic('gen', 130, 200, 280); S.pic('pump', 600, 200, 280); line([[360, 330], [600, 330]], FORM.electrical, 6); S.pill('Generator: 50%', 270, 450, 22, GOLD); S.pill('Pump: 50%', 740, 450, 22, GOLD); } else chain({ ...both50, p: Math.min(1, s.p * 1.2), clock: G.clock }); },
      saw: '100 J of petrol energy became 50 J of electrical energy, and then 25 J of movement. The arrow got thinner at each step.', whyAsk: 'why is it lower than 50%?', why: [['step', 'Some energy is wasted at every step'], ['wire', 'The pump is broken', 'It is working normally at 50%.'], ['add', 'You subtract the two percentages', '50 − 50 would be 0%, but 25 J did come out.']], whyRight: 'step',
      because: 'The second machine can only use what the first one passes on. Half of 100 J is 50 J, and half of 50 J is 25 J. So the fewer steps there are, the less energy is wasted.' },
    { title: 'The sealed box', intro: 'A battery with <b>100 J</b> of chemical energy lights a globe inside a sealed box. No energy can get in or out. The globe stays on until the battery is flat.', ask: 'how much energy is in the box at the end?', go: 'Switch on the globe', secs: 8, options: [['none', 'None. The battery is flat'], ['less', 'Less than 100 J, because some was wasted'], ['same', 'Exactly 100 J']], right: 'same',
      draw(g, s) {
        const p = s.p, chem = 100 * (1 - p), light = p > 0 && p < 1 ? 4 * Math.min(1, p * 25, (1 - p) * 25) : 0, heat = 100 - chem - light, on = p > 0 && p < 1, warm = heat / 100;
        box(40, 80, 440, 480, 18, '#8fa1ad'); box(58, 98, 404, 444, 10, `rgb(${Math.round(20 + 90 * warm)},${Math.round(32 + 14 * warm)},${Math.round(46 - 6 * warm)})`);
        S.pic('led', 130, 130, 260, on); box(170, 420, 180, 66, 10, '#38424b'); box(350, 438, 12, 30, 3, '#c6d2da'); box(178, 428, 164 * (1 - p), 50, 6, '#b08cff'); text(p >= 1 ? 'flat' : 'battery', 260, 454, 20, '#fff', 'center', 800); if (warm > 0.05) [90, 420].forEach((x, i) => S.wave(x, 380, 60, G.clock + i, `rgba(255,107,74,${0.8 * warm})`)); if (G.on('labels')) S.pill('sealed box: no energy in or out', 260, 588, 18, PALE);
        text('Energy in the box', 740, 100, 22, '#fff', 'center', 800); const bar = (x, v, col, n) => { line([[x - 45, 480], [x + 45, 480]], PALE, 2); box(x - 38, 480 - v * 3.2, 76, v * 3.2, 4, col); if (G.on('numbers')) text(`${Math.round(v)} J`, x, 466 - v * 3.2, 19, '#fff', 'center', 800); if (G.on('labels')) text(n, x, 502, 17, PALE); };
        bar(570, chem, FORM.chemical, 'battery'); bar(680, light, FORM.light, 'light'); bar(790, heat, FORM.heat, 'heat'); if (s.over) bar(920, 100, GREEN, 'total'); else { line([[875, 480], [965, 480]], PALE, 2); text('?', 920, 440, 34, GOLD, 'center', 800); text('total', 920, 502, 17, PALE); }
      },
      saw: 'The battery went down to 0 J and the heat went up to 100 J. The total never changed.', whyAsk: 'what happened to the light?', why: [['gone', 'It disappeared when the globe went off', 'Energy can’t disappear. What happens to a wall when light shines on it?'], ['back', 'It went back into the battery', 'The battery is flat.'], ['absorb', 'The walls absorbed it and got warmer']], whyRight: 'absorb',
      because: 'The light became heat when it hit the walls. All 100 J is still there, but it is spread out as slightly warmer air and walls. It is very hard to use again. That is what people mean when they say energy is “used up”. (The box is a closed system.)' },
  ];

  // ---- 4. Work it out ----------------------------------------------------------------------
  const withPicture = make => r => { const q = make(r); q.draw = (g, s) => {
    const open = s.solved;
    if (q.chain) { chain({ E: q.E, M1: q.M1, M2: q.M2, first: elec, mid: 'kinetic', w1: 'Heat', w2: 'Friction', useName: 'Wheels', n1: `Motor: ${q.e1}% efficient`, n2: `Wheels: ${q.e2}% of that`, p1: 'emotor', p2: 'scooter', hide: open ? [] : ['m1', 'm2', 'w'], clock: G.clock }); return; }
    const outs = q.outs.map(o => ({ ...o, label: open || !((o.useful && (q.hide === 'use' || q.hideUse)) || (!o.useful && (q.hide === 'waste' || q.hideWaste))) ? undefined : '?' }));
    big({ E: q.E, inName: q.inName, inForm: q.inForm, outs, pic: q.pic, picName: q.device.replace(/^An? /, '').replace(/^./, c => c.toUpperCase()), squares: 0, inLabel: q.hide === 'in' && !open ? '?' : undefined, clock: G.clock });
    if (q.hide !== 'waste') { box(700, 400, 284, 100, 12, CARD); text('Efficiency', 842, 428, 19, PALE); text(q.hide === 'eff' && !open ? '?' : `${q.eff}%`, 842, 468, 34, q.hide === 'eff' && !open ? GOLD : '#fff', 'center', 800); }
  }; return q; };
  const pumpEx = { E: 500, ...elec, outs: [use('Lifted water', 'kinetic', 300), waste('Heat and sound', 'heat', 200)] };
  const help = [
    { t: 'Read the question', p: '<p>“A water pump takes in 500 J and is 60% efficient. How much energy is wasted?”</p><p>Write down what you know:</p><ul><li>energy in = 500 J</li><li>efficiency = 60%</li><li>wasted = ?</li></ul>', fig(g, t) { big({ ...pumpEx, outs: pumpEx.outs.map(o => ({ ...o, label: '?' })), squares: 0, clock: t }); S.pill('60% efficient', 800, 400, 24, GOLD); } },
    { t: 'Find the useful energy', p: '<p>60% means 60 J out of every 100 J is useful. As a decimal, that is 60 ÷ 100 = 0.60.</p><p>useful = 0.60 × 500 = <b>300 J</b></p><p>It is <b>smaller</b> than 500 J, as it should be.</p>', fig(g, t) { big({ ...pumpEx, outs: pumpEx.outs.map(o => ({ ...o, label: o.useful ? undefined : '?' })), squares: 0, clock: t }); S.pill('0.60 × 500 = 300 J', 800, 400, 24, GOLD); } },
    { t: 'Find the wasted energy', p: '<p>Everything that goes in must come out.</p><p>wasted = 500 − 300 = <b>200 J</b></p><p><b>Check:</b> 300 + 200 = 500. ✓</p>', fig(g, t) { big({ ...pumpEx, squares: 0, clock: t }); S.pill('500 − 300 = 200 J', 800, 400, 24, GOLD); } },
    { t: 'What if the energy in is missing?', p: '<p>Go backwards: <b>divide</b> by the decimal.</p><p>energy in = 300 ÷ 0.60 = <b>500 J</b></p><p>The energy in must be <b>bigger</b> than the useful energy. If your answer is smaller, you multiplied by mistake.</p>', fig(g, t) { big({ ...pumpEx, squares: 0, clock: t, inLabel: '300 ÷ 0.60 = 500 J' }); } },
  ];

  // ---- 5. Cut the waste --------------------------------------------------------------------
  const change = (o) => (g, s) => { const pickd = s.pick && o.after[s.pick]; two({ title: 'Now', pic: o.pic, ...o.base }, pickd ? { title: 'After your change', pic: pickd.pic || o.pic, ...o.base, ...pickd } : { title: 'After your change', pic: o.pic, empty: 'Choose a change to see what it does' }, { px: o.px || 0.95 }); };
  const tankOuts = (u, w) => [use('Hot water', 'heat', u), waste('Heat to the air', 'heat2', w)];
  const improve = [
    { title: 'Hot water tank', story: 'A hot water tank loses heat through its sides, even when nobody uses the water.', ask: 'Which change makes it more efficient?', options: [
      ['Use a bigger heater', 'More energy goes in, but the same share still leaks out through the sides. The efficiency hasn’t changed.', false, 'big'], ['Wrap it in insulation', 'Insulation is full of trapped air, which is a poor conductor. Less heat gets out, so more stays in the water.', true, 'wrap'], ['Paint it blue', 'Paint is very thin, so it hardly slows the heat down.', false, 'paint']],
      draw: change({ pic: 'tank', px: 0.72, base: { E: 100, ...elec, outs: tankOuts(70, 30) }, after: { big: { E: 140, outs: tankOuts(98, 42) }, wrap: { pic: 'jacket', outs: tankOuts(90, 10) }, paint: {} } }) },
    { title: 'Rusty bike', story: 'A bike has a dry, rusty chain. A lot of the rider’s energy becomes heat in the chain.', ask: 'Which change makes it more efficient?', options: [
      ['Oil the chain', 'Oil lets the parts slide past each other. Less friction means less heat, so more energy moves the bike.', true, 'oil'], ['Pedal harder', 'You go faster, but the chain still wastes the same share of your energy.', false, 'hard'], ['Pump up one tyre and leave the chain', 'It may help a little with rolling, but look at the biggest waste: the chain.', false, 'tyre']],
      draw: change({ pic: 'bike', px: 0.72, base: { E: 100, inName: 'Energy from the rider', inTag: false, inForm: 'chemical', outs: [use('Movement', 'kinetic', 80), waste('Heat in the chain', 'heat', 20)] }, after: { oil: { outs: [use('Movement', 'kinetic', 95), waste('Heat in the chain', 'heat', 5)] }, hard: { E: 140, outs: [use('Movement', 'kinetic', 112), waste('Heat in the chain', 'heat', 28)] }, tyre: {} } }) },
    { title: 'Stopping an electric car', story: 'When an electric car stops with normal brakes, all of its kinetic energy becomes heat in the brakes. This diagram shows only the <b>stop</b>.', ask: 'How could the car waste less?', options: [
      ['Fit bigger brakes', 'Bigger brakes can take more heat, but the kinetic energy still becomes heat.', false, 'brakes'], ['Brake later and harder', 'The car has the same kinetic energy to lose, so there is just as much heat.', false, 'hard'], ['Use the motor as a generator to slow down', 'This is called <b>regenerative braking</b>. The wheels turn the motor, and it puts energy back into the battery. Some is still wasted, but much less.', true, 'regen']],
      draw: change({ pic: 'ev', px: 0.75, base: { E: 100, inName: 'Kinetic energy', inForm: 'kinetic', outs: [use('Back to the battery', 'electrical', 0), waste('Heat in the brakes', 'heat', 100)] }, after: { brakes: {}, hard: {}, regen: { outs: [use('Back to the battery', 'electrical', 60), waste('Heat', 'heat', 40)] } } }) },
    { title: 'One cup of tea', story: 'You want <b>one cup</b> of tea, so 100 kJ of heat needs to go into that cup of water. Your kettle is full enough for four cups.', ask: 'What saves the most energy?', options: [
      ['Fill it to the top, because a full kettle is more efficient', 'A full kettle does lose a slightly smaller share to the air. But you heat a lot of water that you don’t need, so far more energy goes in.', false, 'full'], ['Boil only one cup', 'The extra hot water was never useful, so don’t heat it. It is often easier to use less than to build a better machine.', true, 'one'], ['Boil it twice', 'Then you pay for the waste again.', false, 'twice']],
      draw: change({ pic: 'kettle', px: 0.17, base: { E: 500, unit: 'kJ', ...elec, outs: [use('Water for your cup', 'heat', 100), waste('Water you don’t use', 'heat2', 300), waste('Heat to the kettle and air', 'heat', 100)] }, after: { full: { E: 720, outs: [use('Water for your cup', 'heat', 100), waste('Water you don’t use', 'heat2', 500), waste('Heat to the kettle and air', 'heat', 120)] }, one: { E: 130, outs: [use('Water for your cup', 'heat', 100), waste('Heat to the kettle and air', 'heat', 30)] }, twice: { E: 640, outs: [use('Water for your cup', 'heat', 100), waste('Water you don’t use', 'heat2', 400), waste('Heat to the kettle and air', 'heat', 140)] } } }) },
    { title: 'Which globe should the school buy?', story: 'A classroom needs <b>40 J of light</b> every second. The old globes take in 400 J to make it.', ask: 'What is the best way to cut the waste?', options: [
      ['Use half as many old globes', 'This halves the waste, but it also halves the light. The job isn’t done.', false, 'half'], ['Swap to LED globes', 'Same light, and the energy in drops from 400 J to 100 J. LEDs cost more to buy, but they save money because they use less energy.', true, 'led'], ['Put the old globes on the ceiling', 'Moving them doesn’t change how much heat they make.', false, 'move']],
      draw: change({ pic: 'old', px: 0.21, base: { E: 400, ...elec, outs: [use('Light', 'light', 40), waste('Heat', 'heat', 360)] }, after: { half: { E: 200, outs: [use('Light', 'light', 20), waste('Heat', 'heat', 180)] }, led: { pic: 'led', E: 100, outs: [use('Light', 'light', 40), waste('Heat', 'heat', 60)] }, move: {} } }) },
  ];

  // ---- 6. Draw your own --------------------------------------------------------------------
  const PRESET = {
    kettle: { name: 'Kettle with 500 mL of water', unit: 'J', E: '80000', inName: 'Electrical energy', u: ['Heat in the water', '63000'], w: [['Heat to the kettle and air', '17000'], ['', '']] },
    phone: { name: 'Phone', unit: 'J', E: '100', inName: 'Electrical energy', u: ['Light and sound', '35'], w: [['Heat', '65'], ['', '']] },
    blank: { name: 'My device', unit: 'J', E: '100', inName: 'Energy', u: ['Useful energy', ''], w: [['Wasted energy', ''], ['', '']] },
  };
  const own = {}, setOwn = k => Object.assign(own, JSON.parse(JSON.stringify(PRESET[k])), { preset: k }); setOwn('kettle');
  const val = t => { const v = parseFloat(String(t).replace(/[\s,]/g, '')); return v > 0 ? v : 0; };
  const ownSpec = () => ({ E: val(own.E), unit: own.unit, inName: own.inName || 'Energy', outs: [use(own.u[0] || 'Useful energy', 'kinetic', val(own.u[1])), ...own.w.filter((w, i) => w[0] || val(w[1])).map((w, i) => waste(w[0] || 'Wasted energy', i ? 'heat2' : 'heat', val(w[1])))] });
  function ownNote() {
    const d = ownSpec(), t = M.sum(d.outs), u = own.unit; if (!d.E) return fb('info', 'Type the energy in.');
    if (M.balanced(d)) return fb('good', `It adds up. Efficiency = ${num(d.outs[0].J)} ÷ ${num(d.E)} × 100 = <b>${num(+M.efficiency(d).toFixed(1))}%</b>.`);
    return t < d.E ? fb('bad', `${num(d.E - t)} ${u} has nowhere to go yet. Energy can’t vanish, so add it to an arrow.`) : fb('bad', `${num(t - d.E)} ${u} too much is coming out. Energy can’t come from nowhere.`);
  }
  function ownDraw() {
    const d = ownSpec(), top = Math.max(d.E, M.sum(d.outs)) || 1, px = 260 / top, sc = M.niceScale(top), cell = sc * px;
    if (G.on('grid')) S.grid(24, 110, Math.floor(690 / cell) * cell, Math.floor(400 / cell) * cell, cell);
    text(own.name || 'My device', 24, 34, 28, '#fff', 'left', 800); if (G.on('grid')) text(`1 square = ${num(sc)} ${own.unit}`, 984, 34, 17, PALE, 'right', 700);
    S.sankey({ x: 24, y: 110, xj: 300, xe: 680, yd: 460, px, r: 22, gap: 200, size: 18, cell, inForm: 'electrical', check: true, clock: M.balanced(d) ? G.clock : undefined, ...d });
    if (M.balanced(d) && d.E) { box(24, 500, 230, 100, 12, CARD); text('Efficiency', 139, 526, 18, PALE); text(`${num(+M.efficiency(d).toFixed(1))}%`, 139, 566, 34, '#fff', 'center', 800); }
  }
  const field = (id, label, v, w) => `<input id="${id}" aria-label="${label}" value="${esc(v)}" maxlength="${w === 'n' ? 9 : 26}" ${w === 'n' ? 'inputmode="decimal" class="amt"' : 'class="nm"'}>`;
  const ownMode = {
    draw: ownDraw,
    side() {
      return `<h2>Draw your own</h2><p class="small">Type in results from an experiment or a question. The arrows are drawn to scale as you type.</p>${chips('preset', own.preset, [['kettle', 'Kettle experiment'], ['phone', 'Phone (made-up numbers)'], ['blank', 'Blank']])}
        <h3>Device</h3>${field('o-name', 'Name of the device', own.name)}<h3>Unit</h3>${chips('unit', own.unit, [['J', 'J'], ['kJ', 'kJ'], ['MJ', 'MJ']])}
        <h3>Energy in</h3><div class="pairin">${field('o-in', 'Form of the energy in', own.inName)}${field('o-E', 'Amount of energy in', own.E, 'n')}</div>
        <h3>Useful energy out</h3><div class="pairin">${field('o-u0', 'Form of the useful energy', own.u[0])}${field('o-u1', 'Amount of useful energy', own.u[1], 'n')}</div>
        <h3>Wasted energy out</h3>${own.w.map((w, i) => `<div class="pairin">${field(`o-w${i}0`, `Form of wasted energy ${i + 1}`, w[0])}${field(`o-w${i}1`, `Amount of wasted energy ${i + 1}`, w[1], 'n')}</div>`).join('')}
        <div id="ownNote" role="status">${ownNote()}</div>${row(btn('data-save="1"', 'Save as a picture'))}
        <h3>Partner challenge</h3><p class="small">Choose a device and write three clues, such as the energy in, the efficiency and one kind of waste. Can your partner draw your diagram on grid paper? Check it against yours.</p>`;
    },
    input(el) {
      const m = el.id.replace('o-', ''), v = el.value;
      if (m === 'name') own.name = v; else if (m === 'in') own.inName = v; else if (m === 'E') own.E = v; else if (m[0] === 'u') own.u[+m[1]] = v; else if (m[0] === 'w') own.w[+m[1]][+m[2]] = v;
      $('ownNote').innerHTML = ownNote();
    },
    click(d) {
      if (d.preset) setOwn(d.preset); if (d.unit) own.unit = d.unit;
      if (d.save) { const a = document.createElement('a'); a.download = `${(own.name || 'sankey').replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-').toLowerCase() || 'sankey'}-sankey.png`; a.href = $('stage').toDataURL('image/png'); a.click(); }
    },
  };

  const style = document.createElement('style');
  style.textContent = `.pick { display: flex; justify-content: space-between; align-items: center; gap: 8px; border-top: 1px solid var(--line); padding: 4px 0; font-size: .93rem; } .pick .chips { margin: 2px 0; flex-wrap: nowrap; }
    .stepper { display: inline-flex; align-items: center; gap: 6px; flex: none; } .stepper .btn { padding: 4px 13px; } .stepper output { min-width: 5.4em; text-align: center; font-weight: 650; }
    .nm, .amt { font: inherit; padding: 6px 8px; border: 1px solid var(--line); border-radius: 8px; width: 100%; min-width: 0; } .pairin { display: grid; grid-template-columns: 1fr 7em; gap: 6px; margin-bottom: 6px; }
    canvas.grab { cursor: grab; } canvas.grabbing { cursor: grabbing; }`;
  document.head.appendChild(style);

  const joined = mode => { const side = mode.side; mode.side = () => side().replace(/(\d) (?=(?:J|kJ|MJ|squares?)(?![a-z]))/g, '$1\u00a0'); return mode; };
  const modes = {
    start: tab(intro, ['Build your first diagram', 'data-mode="build"']),
    build,
    spot: P.cases({ title: 'Spot the mistake', word: 'Diagram', list: spots, done: ['you can check a Sankey diagram', 'Check three things: the energy adds up, the widths match the numbers, and only the wasted energy bends away.'], next: ['Next: predict and test', 'predict'] }),
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested four big ideas', 'Efficient devices need less energy for the same job. Efficiency is a share. Every extra step wastes some energy. The total never changes.'], next: ['Next: work it out', 'numbers'] }),
    numbers: withHelp(P.numbers({ title: 'Work it out', make: M.QUESTIONS.map(withPicture), done: ['all six are done', 'Start again for new numbers.'], next: ['Next: cut the waste', 'improve'] }), help),
    improve: P.cases({ title: 'Cut the waste', word: 'Problem', list: improve, done: ['five machines improved', 'To improve efficiency, find the widest wasted arrow and make it thinner. Using less in the first place saves energy too.'], next: ['Next: draw your own', 'own'] }),
    own: ownMode,
  };
  Object.keys(modes).forEach(k => joined(modes[k]));
  G.start({ modes });

  // Dragging, by mouse, pen or finger. Everything here can also be done with the buttons in the panel.
  const cv = $('stage'), pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; };
  const active = () => G.started && G.mode === 'build' && !b.done && !b.all, hit = (x, y) => (active() ? (b.hits || []).slice().reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) : null);
  cv.addEventListener('pointerdown', e => { const [x, y] = pos(e), h = hit(x, y); if (!h) return; b.drag = { card: h.card, arrow: h.arrow, x, y, gx: h.x + h.w / 2 - x, gy: h.y + h.h / 2 - y }; cv.setPointerCapture(e.pointerId); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { const [x, y] = pos(e); if (b.drag) moveTo(x + b.drag.gx, y + b.drag.gy); cv.classList.toggle('grabbing', !!b.drag); cv.classList.toggle('grab', !b.drag && !!hit(x, y)); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, drop));
  cv.addEventListener('touchstart', e => { const t = e.touches[0]; if (t && hit(...pos(t))) e.preventDefault(); }, { passive: false });
  // The panel is redrawn after each click, so put the keyboard focus back on the same − or + button.
  document.addEventListener('click', e => { const q = e.target.closest('[data-sq]'); if (q) { const again = document.querySelector(`[data-sq="${q.dataset.sq}"]`); if (again) again.focus({ preventScroll: true }); } });
})();
