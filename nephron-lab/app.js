// Nephron Lab: the page.
(function () {
  'use strict';
  const M = window.NephronModel, G = window.Stage, P = window.Poe, Les = window.Lesson, graph = window.Bench.graph;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb';
  const COL = { water: '#6fc3ff', salt: '#ffffff', glucose: '#ffb84d', urea: '#c79bff', protein: '#ff9ac1', cell: '#d8463a' };
  const NAME = { water: 'Water', salt: 'Salt', glucose: 'Glucose', urea: 'Urea' };
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  function ask(store, id, q, opts, right, because) {
    const v = store[id]; return `<h3>${q}</h3>${chips('q', v === undefined ? null : `${id}:${v}`, opts.map((o, i) => [`${id}:${i}`, o[0]]), { stack: true, off: v === right })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', 'Not that one. ' + opts[v][1])}`;
  }
  const took = (store, d) => { if (d.q) { const [id, v] = d.q.split(':'); store[id] = +v; } };

  // ---- the nephron --------------------------------------------------------------------------------
  // The tube, as one list of points for each part from the capsule on.
  const wave = (x0, x1, y, h, n) => Array.from({ length: n * 10 + 1 }, (_, i) => [lerp(x0, x1, i / (n * 10)), y + Math.sin(i / 10 * Math.PI) * h]);
  const SEG = [[[190, 190], [262, 190]], wave(262, 440, 190, 52, 4), [[440, 190], [452, 210], [452, 500], [462, 535], [490, 550]], [[490, 550], [518, 535], [528, 500], [528, 215], [540, 190]], wave(540, 700, 190, 40, 4), [[700, 190], [770, 190], [790, 215], [790, 615]]];
  const far = SEG.map(s => { let t = 0; const l = [0]; for (let i = 1; i < s.length; i++) l.push(t += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); return l; });
  function on(k, t) { const s = SEG[k], l = far[k], d = clamp(t) * l[l.length - 1]; let i = 1; while (i < l.length - 1 && l[i] < d) i++; const u = (d - l[i - 1]) / (l[i] - l[i - 1] || 1), a = s[i - 1], b = s[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  const BLOOD = [[30, 130], [120, 150], [165, 165]], AWAY = [[165, 215], [150, 262], [230, 290], [370, 300], [385, 420], [390, 580], [490, 605], [590, 580], [595, 330], [640, 285], [860, 285], [870, 440], [870, 615]];
  // stage: which part is lit (0 = glomerulus). Particles go no further than that part. mini hides the extras.
  function nephron(stage, o) {
    o = o || {}; const g = G.ctx, T = G.clock; g.lineCap = g.lineJoin = 'round';
    box(20, 55, 960, 245, 16, '#1c2f42'); const m = g.createLinearGradient(0, 300, 0, 625); m.addColorStop(0, '#2a3246'); m.addColorStop(1, '#5a3a4c'); box(20, 300, 960, 325, 16, m);
    if (G.on('labels')) { text('outer kidney (cortex)', 965, 76, 15, DIM, 'right', 700); text('inner kidney (medulla)', 40, 325, 15, DIM, 'left', 700); text('saltier the deeper you go', 40, 600, 15, '#e8c9d2', 'left', 700); }
    line(AWAY, '#7a2f35', 17); line(AWAY, '#a8433f', 11); line(BLOOD, '#7a2f35', 34); line(BLOOD, '#c8503f', 27);
    dot(190, 190, 70, '#d9b45c'); dot(190, 190, 63, '#2c3f35');
    SEG.forEach((s, k) => { const hot = stage === k + 1; line(s, hot ? '#ffe9a8' : '#d9b45c', k === 5 ? 38 : 32); }); SEG.forEach((s, k) => line(s, stage === k + 1 ? '#4a5a34' : '#2c3f35', k === 5 ? 28 : 22));
    if (stage === 1) { g.beginPath(); g.arc(190, 190, 70, 0, 7); g.strokeStyle = '#ffe9a8'; g.lineWidth = 7; g.stroke(); }
    const knot = Array.from({ length: 80 }, (_, i) => { const a = i / 79 * 6.2832 * 3; return [186 + Math.cos(a) * (16 + 23 * Math.abs(Math.sin(a * 0.83))), 190 + Math.sin(a) * (16 + 23 * Math.abs(Math.cos(a * 0.71)))]; }); line(knot, stage === 0 ? '#ffb3a0' : '#7a2f35', 13); line(knot, '#c8503f', 8);
    for (let i = 0; i < 26; i++) { const t = (T * 0.09 + i / 26) % 1, list = i % 2 ? AWAY : BLOOD; const n = list.length - 1, u = t * n, j = Math.min(n - 1, Math.floor(u)); const x = lerp(list[j][0], list[j + 1][0], u - j), y = lerp(list[j][1], list[j + 1][1], u - j); dot(x, y, 5.5, '#ffb3a0'); dot(x, y, 2.5, '#d8463a'); }
    if (stage < 1) return;
    const kinds = [['water', 60], ['salt', 34], ['urea', 16], ['glucose', 14]], F = 6;
    kinds.forEach(([k, n], z) => { for (let i = 0; i < n; i++) {
      const share = (i + 0.5) / n * 100, L = M.LEFT[k]; let end = 7; for (let j = 2; j <= 6; j++) if (share > L[j]) { end = j; break; } // leaves in part "end"
      const p = ((T * 0.05 + rnd(i + z * 100)) % 1) * F, seg = Math.floor(p), part = seg + 1, t = p - seg; if (part > stage) continue; const cut = 0.15 + 0.7 * rnd(i + z * 50 + 7);
      if (part > end || (part === end && t > cut + 0.28)) continue; const off = (rnd(i + z * 31) - 0.5) * 13; let [x, y, a] = on(seg, part === end ? Math.min(t, cut) : t); if (seg === 0 && t < 0.5) { const b = rnd(i + 5) * 6.28; x = 190 + Math.cos(b) * 54; y = 190 + Math.sin(b) * 54; }
      x -= Math.sin(a) * off; y += Math.cos(a) * off; let al = 1; if (part === end && t > cut) { const u = (t - cut) / 0.28, side = i % 2 ? 1 : -1; x += (seg === 2 ? -1 : seg === 3 ? 1 : seg === 5 ? 1 : 0) * 62 * u; y += (seg === 1 || seg === 4 ? 1 : 0) * (62 + side * 14) * u; al = 1 - u * 0.75; }
      g.globalAlpha = al; dot(x, y, k === 'glucose' ? 5.5 : k === 'urea' ? 5 : 4.2, COL[k]); g.globalAlpha = 1;
    } });
    if (!o.quiet && G.on('labels')) Object.keys(NAME).forEach((k, i) => { dot(330 + i * 110, 92, 7, COL[k]); text(NAME[k], 344 + i * 110, 92, 15, WHITE, 'left', 700); });
  }
  const TAG = [[190, 105], [190, 105], [350, 118], [345, 395], [628, 395], [622, 122], [690, 470]];
  function tags(stage) { if (!G.on('labels')) return; const short = ['glomerulus', 'Bowman’s capsule', 'proximal tubule', 'loop, going down', 'loop, going up', 'distal tubule', 'collecting duct']; const [x, y] = TAG[stage]; const w = short[stage].length * 9.4 + 22; box(x - w / 2, y - 15, w, 30, 9, '#0d1a28'); text(short[stage], x, y, 17, GOLD, 'center', 800); }

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const kidney = (x, y, s, flip) => { const g = G.ctx; g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.beginPath(); g.moveTo(30, -90); g.bezierCurveTo(-70, -130, -100, 40, -40, 90); g.bezierCurveTo(0, 120, 50, 90, 32, 45); g.bezierCurveTo(10, 15, 10, -20, 34, -45); g.bezierCurveTo(48, -65, 45, -84, 30, -90); g.fillStyle = '#a8433f'; g.fill(); g.strokeStyle = '#6d2523'; g.lineWidth = 5; g.stroke(); g.restore(); };
  const intro = [
    { t: 'Your blood needs cleaning', p: '<p>Your cells make waste all day. One waste is <b>urea</b>, made when the liver breaks down protein. If it builds up in the blood, it makes you very sick.</p><p>Your two <b>kidneys</b> take it out. They also control how much <b>water</b> and <b>salt</b> your body keeps.</p>',
      fig: () => { head('two kidneys, one job: keep the blood right'); line([[470, 60], [470, 560]], '#c8503f', 30); line([[530, 60], [530, 560]], '#5a6fa8', 30); [[280, 0], [720, 1]].forEach(([x, f]) => { line([[f ? x - 40 : x + 40, 250], [f ? 470 : 470, 250]], '#c8503f', 14); line([[f ? x - 40 : x + 40, 275], [530, 275]], '#5a6fa8', 14); kidney(x, 260, 1.15, !!f); line([[f ? x - 38 : x + 38, 295], [f ? 600 : 400, 380], [f ? 560 : 440, 590]], '#e3c25c', 10); }); if (G.on('labels')) { text('dirty blood in', 420, 85, 17, '#ffb3a0', 'right', 700); text('clean blood out', 580, 85, 17, '#aebdf0', 'left', 700); text('kidney', 280, 420, 19, WHITE, 'center', 700); text('urine to the bladder', 620, 540, 17, '#e3c25c', 'left', 700); } },
      ask: ['Where does urea come from?', ['Drinking too much water', 'Breaking down protein'], 1, 'The liver makes it, the blood carries it, and the kidneys remove it.'] },
    { t: 'Tip it all out, then put back the good stuff', p: '<p>How do you clean a very messy drawer? You <b>tip everything out</b>, <b>put back</b> what you want, and throw out the rest.</p><p>A kidney does the same. It doesn’t hunt for waste. It pushes nearly all the small things out of the blood, then takes back the ones you need.</p>',
      fig: () => { head('clean a drawer the kidney way'); const all = ['#6fc3ff', '#6fc3ff', '#ffb84d', '#6fc3ff', '#ffffff', '#c79bff', '#6fc3ff', '#c79bff', '#ffffff']; [['1. tip it out', all], ['2. put back the good', all.filter(c => c !== '#c79bff')], ['3. throw out the rest', all.filter(c => c === '#c79bff')]].forEach(([t, l], i) => { const x = 190 + i * 310; box(x - 125, 180, 250, 250, 16, i === 2 ? '#3a2f4c' : '#24384c'); l.forEach((c, j) => dot(x - 70 + (j % 3) * 70, 240 + Math.floor(j / 3) * 65, 20, c)); text(t, x, 475, 21, WHITE, 'center', 700); }); if (G.on('labels')) text('blue: water   orange: glucose   white: salt   purple: urea', 500, 545, 18, DIM, 'center', 700); },
      ask: ['What happens to useful things like glucose?', ['They never leave the blood', 'They leave the blood, then get taken back'], 1, 'They are tipped out with everything else, then put back.'] },
    { t: 'Meet the nephron', p: '<p>Each kidney has about a million tiny filters called <b>nephrons</b>. Each nephron has three jobs:</p><ul><li><b>Filtration:</b> blood is filtered into the tube</li><li><b>Reabsorption:</b> useful things go back to the blood</li><li><b>Water balance:</b> the last part decides how much water to save</li></ul><p>The liquid inside the tube is called <b>filtrate</b>.</p>',
      fig: () => { head('one nephron'); nephron(6); }, ask: ['What does reabsorption mean?', ['Taking things from the tube back into the blood', 'Pushing things out of the blood'], 0, 'Reabsorb means “take in again”.'] },
    { t: 'A huge amount goes round', p: '<p>Your kidneys filter about <b>180 litres</b> a day. That is about a bathtub full. But you only make about <b>1 to 2 litres</b> of urine.</p><p>So about <b>99%</b> of the water goes back into your blood.</p>',
      fig: () => { head('each day'); box(130, 150, 330, 370, 20, '#24384c'); box(130, 165, 330, 355, 20, '#3f86b5'); text('180 L', 295, 330, 52, WHITE, 'center', 800); text('filtered', 295, 380, 24, WHITE, 'center', 700); box(690, 512, 40, 8, 3, '#e3c25c'); text('about 1.8 L', 710, 450, 36, '#e3c25c', 'center', 800); text('leaves as urine', 710, 490, 22, WHITE, 'center', 700); text('→', 575, 340, 60, GOLD); },
      ask: ['If the tube took back nothing, what would happen?', ['You would lose all the water in your blood within an hour', 'You would feel thirsty after a week'], 0, 'You have only about 3 litres of water in your blood, so it is filtered about 60 times a day.'] },
  ];
  const start = Les.tab(intro, ['Next: what gets through?', 'data-mode="filter"']);

  // ---- 1. the filter ------------------------------------------------------------------------------
  const Fi = { g: {}, on: false, t: 0, done: false, q: {} };
  function item(x, y, k) { if (k === 'cell') { dot(x, y, 40, COL.cell); dot(x, y, 20, '#a8322a'); } else if (k === 'protein') { [[-10, -6], [9, -9], [0, 8], [13, 6], [-13, 8]].forEach(([a, b]) => dot(x + a, y + b, 12, COL.protein)); } else dot(x, y, k === 'glucose' ? 10 : k === 'urea' ? 8 : 6.5, COL[k]); }
  const filter = {
    draw(dt) {
      if (Fi.on) { Fi.t = Math.min(1, Fi.t + dt / 6); if (Fi.t >= 1) { Fi.on = false; Fi.done = true; G.render(); } } head('the wall of the glomerulus, magnified');
      box(30, 60, 430, 560, 16, '#4a1f24'); box(540, 60, 430, 560, 16, '#2c3f35'); for (let i = 0; i < 15; i++) box(470, 64 + i * 37.4, 60, 21, 9, '#d9b45c'); text('blood', 245, 86, 20, '#ffb3a0', 'center', 800); text('inside the capsule', 755, 86, 20, '#cfe8b8', 'center', 800);
      if (G.on('labels')) { text('high pressure →', 245, 600, 18, WHITE, 'center', 700); text('tiny gaps', 500, 52, 14, DIM, 'center', 700); }
      const gap = i => 64 + (i % 14) * 37.4 + 29;
      M.ITEMS.forEach(([, k, , pass], z) => { const n = k === 'cell' ? 4 : k === 'protein' ? 5 : 9; for (let i = 0; i < n; i++) {
        const x0 = 70 + rnd(i + z * 40) * (k === 'cell' ? 290 : 330), y0 = k === 'cell' ? 160 + i * 115 : 120 + rnd(i + z * 60 + 9) * 440, u = clamp(Fi.t * 1.9 - rnd(i + z * 70) * 0.8), wob = Math.sin(G.clock * 2 + i * 3 + z) * 4; let x, y;
        if (!pass) { const stop = k === 'cell' ? 418 : 438; x = lerp(x0, stop, Math.min(1, u * 1.4)); y = y0; } else { const gy = gap(i * 3 + z * 5), out = i % 5 === 4 ? 0 : 1; if (!out) { x = x0; y = y0; } else if (u < 0.45) { x = lerp(x0, 465, u / 0.45); y = lerp(y0, gy, u / 0.45); } else if (u < 0.6) { x = lerp(465, 540, (u - 0.45) / 0.15); y = gy; } else { const v = (u - 0.6) / 0.4; x = lerp(540, 590 + rnd(i + z * 17) * 340, v); y = lerp(gy, 130 + rnd(i + z * 23) * 440, v); } }
        item(x, y + wob, k);
      } });
    },
    side() {
      const all = M.ITEMS.every(x => Fi.g[x[1]]), lock = Fi.on || Fi.done; let h = `<h2>What gets through?</h2><p>Blood is squeezed into the glomerulus under high pressure. The wall has tiny gaps, like a <b>sieve</b>.</p><h3>Predict: which can fit through the gaps?</h3><table class="t">${M.ITEMS.map(([n, k, , pass]) => `<tr><td><span class="dot" style="background:${COL[k]};border-radius:50%"></span> ${n}</td><td style="white-space:nowrap">${[['in', 'Through'], ['no', 'Stays']].map(([v, l]) => `<button type="button" class="chip" data-f="${k}:${v}" aria-pressed="${Fi.g[k] === v}" ${lock ? 'disabled' : ''}>${l}</button>`).join(' ')}</td>${Fi.done ? `<td>${(Fi.g[k] === 'in') === pass ? '✓' : pass ? 'gets through' : 'stays'}</td>` : ''}</tr>`).join('')}</table>`;
      if (!Fi.done) return h + row(btn('data-go="1"', Fi.on ? 'Filtering…' : 'Run the filter', false, !all || Fi.on)) + (all ? '' : '<p class="small muted">Predict all six first.</p>');
      const w = M.ITEMS.filter(([, k, , pass]) => (Fi.g[k] === 'in') !== pass).length; h += fb(w ? 'bad' : 'good', `${w ? `${6 - w} of 6 predictions were right.` : 'All 6 predictions were right.'} Small things get through: water, salt, glucose and urea. <b>Proteins and blood cells</b> are too big.`) + row(btn('data-go="1"', 'Watch again', true));
      h += ask(Fi.q, 'smart', 'Glucose is useful and urea is waste. Why do both get through?', [['The filter sorts by size, not by usefulness', ''], ['The body has too much glucose', 'This happens even when you are hungry. Think about how a sieve works.']], 0, 'A sieve can’t tell useful from useless. That sorting comes later, in the tubule.');
      if (Fi.q.smart === 0) h += ask(Fi.q, 'blood', 'A test finds <b>protein and blood cells</b> in someone’s urine. What is the likely problem?', [['They ate too much protein', 'Eaten protein is broken into small amino acids before it reaches the blood.'], ['The filter is damaged', ''], ['They drank too little', 'That changes the amount of water, not the size of the gaps.']], 1, 'Big things are leaking through a damaged sieve. That is why doctors test urine for protein.');
      if (Fi.q.blood === 1) h += ask(Fi.q, 'press', 'Someone loses a lot of blood, and their blood pressure drops. What happens to filtration?', [['It slows down', ''], ['It speeds up', 'Pressure is what pushes the liquid through. Less pressure means less push.'], ['Nothing changes', 'What pushes the liquid through the gaps?']], 0, 'Less push means less filtrate. The kidneys can even stop working, which is why doctors watch how much urine a badly injured patient makes.');
      return h + (Fi.q.press === 0 ? G.finished('you know how the filter works', 'Small things out, big things stay, and pressure does the pushing.') + row(btn('data-mode="walk"', 'Next: follow the tube')) : '');
    },
    click(d) { took(Fi.q, d); if (d.f) { const [k, v] = d.f.split(':'); Fi.g[k] = v; } if (d.go) { Fi.t = 0; Fi.on = true; } if (d.again) Object.assign(Fi, { g: {}, on: false, t: 0, done: false, q: {} }); },
  };

  // ---- 2. follow the filtrate ---------------------------------------------------------------------
  const TELL = [
    'Blood arrives in a wide vessel and squeezes into a knot of tiny capillaries, the <b>glomerulus</b>. The vessel leaving is narrower, so pressure builds up, like a thumb over a hose.',
    'Water, salt, glucose and urea are pushed out into the cup, called <b>Bowman’s capsule</b>. From here on, the liquid is called filtrate.',
    'Most of the work happens here. The wall cells have tiny folds that give them a huge surface area. They pump <b>all the glucose</b> and most of the salt back to the blood, using ATP. Water follows by <b>osmosis</b>.',
    'The tube dips into the inner kidney, which is very <b>salty</b>. This wall lets water through but not salt, so <b>water</b> moves out by osmosis.',
    'Now it is the other way round. This wall pumps <b>salt</b> out but doesn’t let water through. That pumped salt is what makes the inner kidney salty.',
    'Fine tuning. More salt is pumped back, controlled by a hormone called <b>aldosterone</b>, and some water follows.',
    'The last chance to save water. The duct passes back down through the salty inner kidney. A hormone called <b>ADH</b> decides how much water leaves. What is left is <b>urine</b>.',
  ];
  const QS = {
    0: ['k0', 'What makes the pressure so high here?', [['The vessel in is wider than the vessel out', ''], ['The heart is right next to the kidney', 'The heart helps, but look at the two vessels.']], 0, 'More blood tries to get in than can easily get out.'],
    2: ['k2', 'Glucose moves back into the blood even when there is already more in the blood. How?', [['Diffusion', 'Diffusion goes from high to low. This is going the other way.'], ['Active transport, which uses energy', '']], 1, 'It is moved against its concentration gradient, so it needs ATP. That is why these cells are packed with mitochondria.'],
    3: ['k3', 'Why does water leave the tube here?', [['It is pumped out', 'Cells never pump water. They move salt, and water follows.'], ['It moves by osmosis towards the saltier side', '']], 1, 'Water moves to where the solution is more concentrated.'],
    4: ['k4', 'Salt leaves but water stays. What happens to the filtrate?', [['It gets more dilute', ''], ['It gets more concentrated', 'Take salt out of soup and keep the water. Is it saltier or less salty?']], 0, 'Less salt in the same water. This lets the kidney make very watery urine if it needs to.'],
    6: ['k6', 'About half the urea is still in the tube, but only 1% of the water. How concentrated is the urea now, compared with the blood?', [['Half as concentrated', 'Half the urea is left, but it is in far less water.'], ['About 50 times more concentrated', ''], ['The same', 'The water shrank a lot more than the urea did.']], 1, '50 parts of urea in 1 part of water. The waste is squeezed into a small volume, so you lose little water.'],
  };
  const W = { s: 0, q: {} };
  const walk = {
    draw() { head(M.PARTS[W.s]); nephron(W.s); tags(W.s); if (G.on('numbers')) { box(50, 400, 172, 126, 12, '#0d1a28'); text('left, out of 100', 136, 418, 13, DIM, 'center', 700); Object.keys(NAME).forEach((k, i) => { text(NAME[k], 64, 442 + i * 22, 15, COL[k], 'left', 700); text(String(M.LEFT[k][W.s]), 208, 442 + i * 22, 16, WHITE, 'right', 800); }); } },
    side() {
      const k = QS[W.s], ok = !k || W.q[k[0]] === k[3], prev = Math.max(0, W.s - 1);
      return `<p class="small muted">Part ${W.s + 1} of 7</p><h2>${M.PARTS[W.s]}</h2><p>${TELL[W.s]}</p>${W.s ? `<table class="t"><tr><th>Out of every 100 filtered</th><th>Still in the tube</th><th>Change here</th></tr>${Object.keys(NAME).map(n => { const v = M.LEFT[n][W.s], c = v - M.LEFT[n][prev]; return `<tr><td><span class="dot" style="background:${COL[n]};border-radius:50%"></span> ${NAME[n]}</td><td><b>${v}</b></td><td>${W.s > 1 && c ? `${-c} back to the blood` : '–'}</td></tr>`; }).join('')}</table>` : ''}${k ? ask(W.q, ...k) : ''}${row(btn('data-st="-1"', 'Back', true, !W.s), W.s < 6 ? btn('data-st="1"', 'Next part', false, !ok) : '')}`
        + (W.s === 6 && ok ? G.finished('you followed the filtrate to the end', 'Filter everything small, take back what is useful, and leave the waste in a little water.') + row(btn('data-mode="water"', 'Next: save water or lose it')) : '');
    },
    click(d) { took(W.q, d); if (d.st) W.s = Math.max(0, Math.min(6, W.s + +d.st)); if (d.again) Object.assign(W, { s: 0, q: {} }); },
  };

  // ---- 3. water balance ---------------------------------------------------------------------------
  const Wa = { day: 'normal', adh: 40, t: 0, on: false, ran: false, got: {}, guess: {}, q: {}, ill: false };
  const pee = c => { const t = clamp(Math.log(c / 50) / Math.log(24)), a = [250, 246, 214], b = [201, 138, 22]; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`; };
  const l1 = v => v.toFixed(1), adhNow = () => (Wa.ill ? 0 : Wa.adh);
  const VERD = { over: ['Too much water stayed in.', 'Blood is getting <b>too dilute</b>. You need to lose more water, so use <b>less</b> ADH.'], under: ['Too much water was lost.', 'Blood is getting <b>too concentrated</b>. You need to save water, so use <b>more</b> ADH.'] };
  const water = {
    draw(dt) {
      if (Wa.on) { Wa.t = Math.min(24, Wa.t + dt * 7); if (Wa.t >= 24) { Wa.on = false; Wa.ran = true; if (!Wa.ill && M.state(M.net(Wa.day, Wa.adh)) === 'ok') Wa.got[Wa.day] = Wa.adh; G.render(); } }
      const a = adhNow(), U = M.conc(a), V = M.urine(a), n = M.net(Wa.day, a), g = G.ctx; head(Wa.ill ? 'a body that can’t make ADH' : M.DAYS[Wa.day].name);
      box(30, 60, 440, 340, 16, '#4a3444'); if (G.on('labels')) { text('salty inner kidney', 50, 382, 16, '#e8c9d2', 'left', 700); text('collecting duct', 250, 84, 16, '#d9ebc0', 'center', 700); } line([[395, 60], [395, 400]], '#a8433f', 34); if (G.on('labels')) text('blood', 395, 84, 16, WHITE, 'center', 700);
      box(200, 100, 14, 300, 4, '#d9b45c'); box(286, 100, 14, 300, 4, '#d9b45c'); box(214, 100, 72, 300, 0, '#2c3f35'); const ch = Math.round(a / 100 * 7); for (let i = 0; i < 7; i++) { const y = 125 + i * 40; box(284, y - 9, 18, 18, 4, i < ch ? '#1c2f42' : '#a5873f'); if (i < ch) { dot(293, y - 11, 5, GOOD); dot(293, y + 11, 5, GOOD); } }
      for (let i = 0; i < 34; i++) { const p = (G.clock * 0.16 + rnd(i)) % 1, save = i / 34 < 0.15 + 0.82 * a / 100 && ch, gate = ch ? i % ch : 0, gy = 125 + gate * 40, t0 = (gy - 100) / 300; let x = 225 + rnd(i + 60) * 50, y = 100 + p * 300; if (save && p > t0) { const u = (p - t0) * 2.2; if (u > 1) continue; x = lerp(x, 395, u); y = gy; } dot(x, y, 5.5, COL.water); }
      const h = clamp(V / 6) * 250; box(560, 100, 130, 300, 10, '#24384c'); box(560, 400 - Math.max(6, h), 130, Math.max(6, h), 8, pee(U)); text('urine in a day', 625, 84, 16, WHITE, 'center', 700); text(`${l1(V)} L`, 625, 400 - Math.max(6, h) - 18, 24, WHITE, 'center', 800); if (V > 6) text('and more!', 625, 250, 18, '#5a4a10', 'center', 800);
      box(720, 100, 250, 300, 14, '#16283a'); [['Water in', `+${l1(M.DAYS[Wa.day].gain)} L`, GOOD], ['Sweat, breath, faeces', `−${l1(M.DAYS[Wa.day].lost)} L`, BAD], ['Urine', `−${l1(V)} L`, BAD], ['Balance', Wa.ran ? `${n >= 0.05 ? '+' : n <= -0.05 ? '−' : ''}${l1(Math.abs(n))} L` : '?', GOLD]].forEach(([t, v, c], i) => { const y = 135 + i * 70; text(t, 738, y, 16, DIM, 'left', 700); text(v, 952, y + 26, 24, c, 'right', 800); });
      const gr = graph({ x: 30, y: 415, w: 940, h: 215, title: 'Change in body water (L)', xmin: 0, xmax: 24, xdiv: 8, ymin: -4, ymax: 4, xlabel: 'hours', series: [{ pts: [[0, 0], [Wa.t, Math.max(-4, Math.min(4, n * Wa.t / 24))]], colour: Wa.t ? COL.water : '#0000', width: 5 }] }); g.globalAlpha = 0.18; g.fillStyle = GOOD; g.fillRect(gr.X(0), gr.Y(0.2), gr.X(24) - gr.X(0), gr.Y(-0.2) - gr.Y(0.2)); g.globalAlpha = 1; if (G.on('labels')) text('healthy range', gr.X(23.7), gr.Y(0.95), 14, GOOD, 'right', 700);
    },
    side() {
      const D = Object.keys(M.DAYS), done = D.every(k => Wa.got[k] !== undefined), st = M.state(M.net(Wa.day, adhNow())), g = Wa.guess[Wa.day];
      if (Wa.ill) return `<h2>What if there is no ADH?</h2><p>A few people can’t make ADH, or their kidneys don’t respond to it. On a normal day, this happens:</p>${Wa.ran ? fb('bad', `About <b>${l1(M.urine(0))} L</b> of pale urine in a day. They would have to drink about that much just to keep up.`) : '<p class="small muted">Watch the graph…</p>'}${Wa.ran ? ask(Wa.q, 'fix', 'How could a doctor treat someone who can’t make ADH?', [['Tell them to drink less', 'They would dry out quickly. The water is lost whether they drink or not.'], ['Give them a medicine that acts like ADH', '']], 1, 'It is given as a tablet or nasal spray. The condition is called arginine vasopressin deficiency. Its old name is diabetes insipidus, but it has nothing to do with blood sugar.') : ''}${Wa.q.fix === 1 ? G.finished('you ran the body’s water balance', 'Too concentrated: more ADH, save water. Too dilute: less ADH, lose water. This is <b>negative feedback</b>.') + row(btn('data-mode="cases"', 'Next: read the urine')) : ''}`;
      let h = `<h2>Save water or lose it</h2><p>You are the brain. The <b>hypothalamus</b> checks how concentrated the blood is, and the <b>pituitary gland</b> releases <b>ADH</b>. ADH opens water channels in the collecting duct, so <b>more ADH saves more water</b>.</p>${chips('day', Wa.day, D.map(k => [k, `${Wa.got[k] !== undefined ? '✓ ' : ''}${M.DAYS[k].name}`]), { off: Wa.on })}`;
      if (Wa.day !== 'normal') h += `<h3>Predict: compared with a normal day, this needs…</h3>${chips('guess', g, [['more', 'More ADH'], ['less', 'Less ADH']], { off: Wa.on || Wa.got[Wa.day] !== undefined })}`;
      h += `<label class="slide">ADH level: <b id="adhv">${Wa.adh}%</b><input type="range" id="adh" min="0" max="100" step="2" value="${Wa.adh}" ${Wa.on ? 'disabled' : ''}></label><p class="small">Aim: finish the day with a balance close to 0.</p>${row(btn('data-go="1"', Wa.on ? 'Running…' : 'Run 24 hours', false, Wa.on || (Wa.day !== 'normal' && !g)))}`;
      if (Wa.ran && !Wa.on) h += st === 'ok' ? fb('good', `Balanced, with ${l1(M.urine(Wa.adh))} L of ${Wa.adh > 80 ? 'dark, concentrated' : Wa.adh < 45 ? 'pale, dilute' : 'yellow'} urine.`) : fb('bad', `${VERD[st][0]} ${VERD[st][1]}`);
      if (g && Wa.got[Wa.day] !== undefined && !Wa.on) { const r = Wa.day === 'hot' ? 'more' : 'less'; h += fb(g === r ? 'good' : 'bad', `${g === r ? 'Your prediction was right.' : 'That prediction was not right.'} ${Wa.day === 'hot' ? 'Sweating leaves the blood more concentrated, so the brain releases <b>more</b> ADH.' : 'All that water dilutes the blood, so the brain releases <b>less</b> ADH.'}`); }
      if (done && !Wa.on) {
        h += `<table class="t"><tr><th>Day</th><th>ADH</th><th>Urine</th></tr>${D.map(k => `<tr><td>${M.DAYS[k].name}</td><td>${Wa.got[k]}%</td><td>${l1(M.urine(Wa.got[k]))} L</td></tr>`).join('')}</table>`;
        h += ask(Wa.q, 'alc', 'Alcohol stops the brain releasing ADH. What does that do?', [['More urine, and dehydration', ''], ['Less urine', 'Less ADH closes the water channels, so less water is saved.']], 0, 'That is part of the reason for a hangover headache.'); if (Wa.q.alc === 0) h += row(btn('data-ill="1"', 'What if there is no ADH at all?'));
      }
      return h;
    },
    input(el) { if (el.id === 'adh' && !Wa.on) { Wa.adh = +el.value; Wa.t = 0; Wa.ran = false; window.Bench.label('adh', Wa.adh + '%'); } },
    click(d) { took(Wa.q, d); if (d.day) Object.assign(Wa, { day: d.day, t: 0, ran: false }); if (d.guess) Wa.guess[Wa.day] = d.guess; if (d.go) Object.assign(Wa, { t: 0, on: true, ran: false }); if (d.ill) Object.assign(Wa, { ill: true, day: 'normal', t: 0, on: true, ran: false }); if (d.again) Object.assign(Wa, { day: 'normal', adh: 40, t: 0, on: false, ran: false, got: {}, guess: {}, q: {}, ill: false }); },
  };

  // ---- 4. read the urine --------------------------------------------------------------------------
  const OPTS = [['Healthy', 'well'], ['Dehydrated', 'dry'], ['High blood glucose (diabetes)', 'sugar'], ['Damaged filter', 'leak'], ['Not making ADH', 'noadh'], ['Kidneys failing', 'fail']];
  const T = { well: 'Something in this report is outside the healthy range.', dry: 'Dehydration gives a small amount of dark urine, with no glucose or protein.', sugar: 'There would be glucose in the urine.', leak: 'There would be protein in the urine.', noadh: 'There would be litres and litres of pale urine, with no glucose.', fail: 'Urea would be high in the blood, because it isn’t being removed.' };
  const UC = (title, story, right, good, V, c, glu, pro, urea) => ({ title, story, ask: 'What is the best explanation?', fixed: true, options: OPTS.map(([n, k]) => [n, k === right ? good : T[k], k === right]), draw: () => {
    const h = clamp(V / 8) * 380; G.ctx.lineJoin = 'round'; box(90, 110, 220, 440, 14, '#24384c'); box(90, 550 - Math.max(8, h), 220, Math.max(8, h), 12, pee(c)); text(`${V} L a day`, 200, 580, 24, WHITE, 'center', 800); if (G.on('labels')) text('healthy: 1 to 2 L', 200, 607, 16, DIM, 'center', 700);
    [['Glucose in urine', glu ? 'yes' : 'none', !glu, 'healthy: none'], ['Protein in urine', pro ? 'yes' : 'none', !pro, 'healthy: none'], ['Urea in the blood', `${urea} mmol/L`, urea <= 8, 'healthy: about 3 to 8 mmol/L']].forEach(([t, v, ok, n], i) => { const y = 120 + i * 145; box(400, y, 540, 125, 14, '#1b3147'); text(t, 425, y + 34, 21, WHITE, 'left', 700); if (G.on('labels')) text(n, 425, y + 88, 16, DIM, 'left', 600); text(v, 915, y + 62, 30, ok ? GOOD : BAD, 'right', 800); });
  } });
  const cases = P.cases({ title: 'Read the urine', word: 'Patient', list: [
    UC('After the fun run', 'Mia ran 14 km in the heat and forgot her water bottle. Her urine is dark.', 'dry', 'More ADH was released, so her kidneys saved water. The kidneys are working well. She needs a drink.', 0.5, 1200, false, false, 7),
    UC('Always thirsty', 'Jack, 16, is thirsty all the time and gets up at night to pass urine.', 'sugar', 'So much glucose is filtered that the pumps in the proximal tubule can’t take it all back. The pumps are full, like a bus with no seats left. The extra glucose keeps water in the tube too, so he makes more urine.', 4, 300, true, false, 6),
    UC('Swollen ankles', 'Sam’s ankles are puffy and Sam’s urine is foamy.', 'leak', 'Blood protein is leaking through the glomerulus. Protein makes urine foam, and with less protein in the blood, water stays in the tissues.', 1.5, 460, false, true, 6),
    UC('A very full bladder', 'Priya had a head injury near the pituitary gland. Now she drinks and passes huge amounts of water.', 'noadh', 'The pituitary gland releases ADH. Without it, the collecting duct can’t save water. There is no glucose, so it isn’t the usual kind of diabetes.', 8, 75, false, false, 5),
    UC('Tired and sick', 'Con has had high blood pressure for 20 years. He is tired, sick and itchy.', 'fail', 'Few nephrons are left, so urea stays in the blood. Damage to the filter lets protein through too. He may need dialysis or a transplant.', 0.4, 290, false, true, 32),
  ], done: ['you can read a urine test', 'Glucose points to the pumps, protein points to the filter, and volume points to ADH.'], next: ['Next: kidney or machine?', 'dialysis'] });

  // ---- 5. dialysis --------------------------------------------------------------------------------
  const Di = { f: {}, h: 0, on: false, ran: false, won: false, q: {}, m: {}, chk: false }, KS = ['urea', 'glucose', 'salt'], LV = [['none', 'None'], ['same', 'Same as the patient’s blood'], ['high', 'Double']];
  const COMP = [['Removes urea', 'both'], ['Keeps blood cells and proteins in the blood', 'both'], ['Uses active transport to take back glucose', 'kidney'], ['Works 24 hours a day', 'kidney'], ['Makes the hormone that tells the body to make red blood cells', 'kidney'], ['Relies on diffusion into a fluid that someone has mixed', 'machine']];
  const TIPS = { urea: { same: 'the fluid here holds as much urea as the blood, so none diffuses out', high: 'urea is diffusing <b>into</b> the patient' }, glucose: { none: 'glucose is diffusing out, so the patient will feel weak and faint', high: 'glucose is diffusing in' }, salt: { none: 'sodium is pouring out, which is very dangerous', high: 'sodium is diffusing in, which is very dangerous' } };
  const dialysis = {
    draw(dt) {
      if (Di.on) { Di.h = Math.min(4, Di.h + dt * 0.7); if (Di.h >= 4) { Di.on = false; Di.ran = true; Di.won = KS.every(k => M.fine(k, M.dial(k, Di.f[k], 4))); G.render(); } } head(Di.h ? `dialysis: ${Di.h.toFixed(1)} hours` : 'inside a dialysis machine');
      box(30, 65, 940, 145, 14, '#4a1f24'); box(30, 235, 940, 145, 14, '#24425a'); for (let i = 0; i < 47; i++) box(32 + i * 20, 213, 13, 19, 4, '#d9b45c'); text('blood →', 46, 85, 18, '#ffb3a0', 'left', 800); text('← fresh dialysis fluid', 954, 362, 18, '#bfe0f5', 'right', 800); if (G.on('labels')) text('thin membrane with tiny holes', 954, 85, 15, DIM, 'right', 700);
      for (let i = 0; i < 6; i++) { dot((G.clock * 45 + i * 160) % 940 + 30, 125 + (i % 2) * 45, 19, COL.cell); }
      KS.forEach((k, z) => { const n0 = 14, b = Di.f[k] ? M.dial(k, Di.f[k], Di.h) / M.SOL[k].start : 1, f = Di.f[k] ? M.FLUID[Di.f[k]] : 0; for (let i = 0; i < Math.min(28, Math.round(n0 * b)); i++) dot((G.clock * 45 + rnd(i + z * 40) * 940) % 930 + 35, 100 + rnd(i + z * 80) * 98, 6.5, COL[k]); for (let i = 0; i < n0 * f; i++) dot(965 - (G.clock * 45 + rnd(i + z * 44 + 3) * 940) % 930, 250 + rnd(i + z * 84 + 3) * 98, 6.5, COL[k]); });
      KS.forEach((k, i) => { const S = M.SOL[k], x = 180 + i * 320, v = Di.f[k] ? M.dial(k, Di.f[k], Di.h) : S.start, ok = M.fine(k, v), top = S.high * (k === 'salt' ? 2 : 2.8), W0 = 250; box(x - 145, 398, 290, 226, 14, '#16283a'); dot(x - 120, 424, 8, COL[k]); text(`${S.name} in blood`, x - 104, 424, 17, WHITE, 'left', 700); text(k === 'salt' ? v.toFixed(0) : v.toFixed(1), x, 482, 44, ok ? GOOD : BAD, 'center', 800); text('mmol/L', x, 518, 15, DIM, 'center', 700); box(x - 125, 545, W0, 18, 6, '#2b4158'); box(x - 125 + S.low / top * W0, 545, Math.max(6, (S.high - S.low) / top * W0), 18, 4, '#3f9a68'); const px = x - 125 + clamp(v / top) * W0; line([[px, 537], [px, 571]], WHITE, 5); if (G.on('labels')) text(`healthy: ${S.low} to ${S.high}`, x, 596, 15, DIM, 'center', 700); });
    },
    side() {
      const all = KS.every(k => Di.f[k]), lock = Di.on || Di.won;
      let h = `<h2>Kidney or machine?</h2><p>When kidneys fail, a <b>dialysis</b> machine can clean the blood. Blood flows past a thin membrane with dialysis fluid on the other side. Small things move by <b>diffusion</b>, from high concentration to low.</p><h3>Mix the dialysis fluid</h3>${KS.map(k => `<p class="small" style="margin-bottom:0"><b>${M.SOL[k].name}</b></p>${chips(k, Di.f[k], LV, { off: lock })}`).join('')}${row(btn('data-go="1"', Di.on ? 'Cleaning…' : 'Run for 4 hours', false, !all || lock))}`;
      if (Di.ran && !Di.won) h += fb('bad', 'Stop! ' + KS.filter(k => !M.fine(k, M.dial(k, Di.f[k], 4))).map(k => `<b>${M.SOL[k].name}:</b> ${TIPS[k][Di.f[k]]}.`).join(' ') + ' Change the mix and try again.');
      if (Di.won) {
        h += fb('good', 'Urea is down to a safe level, while glucose and salt stayed the same. With equal amounts on both sides, there is no overall movement.') + ask(Di.q, 'fresh', 'Why must the fluid be replaced all the time?', [['It gets too warm', 'Think about what is building up in the fluid.'], ['Urea would build up in it, and diffusion would stop', '']], 1, 'Fresh fluid keeps the concentration gradient steep.');
        if (Di.q.fresh === 1) { h += `<h3>Who can do it?</h3><table class="t">${COMP.map(([t, a], i) => `<tr><td>${t}${Di.chk && Di.m[i] !== a ? ' <b style="color:#a55a00">✗ try again</b>' : Di.chk ? ' ✓' : ''}<br>${[['kidney', 'Kidney only'], ['machine', 'Machine only'], ['both', 'Both']].map(([v, l]) => `<button type="button" class="chip" data-c="${i}:${v}" aria-pressed="${Di.m[i] === v}">${l}</button>`).join(' ')}</td></tr>`).join('')}</table>${row(btn('data-chk="1"', 'Check', false, COMP.some((_, i) => !Di.m[i])))}`;
          if (Di.chk && COMP.every(([, a], i) => Di.m[i] === a)) h += fb('good', 'A healthy kidney filters <b>everything</b> small and takes back what it needs. A machine only lets waste drift out.') + '<p>In a hospital or clinic, most people have dialysis <b>3 times a week, for 4 to 5 hours</b>. Between visits they must limit how much they drink and watch the salt and potassium in their food. Many also need medicine to replace the missing hormone, EPO. (<a href="https://kidney.org.au/wp-content/uploads/2025/10/KHA-Booklet-An-introduction-to-Haemodialysis.pdf" target="_blank" rel="noopener">Kidney Health Australia</a>)</p>' + ask(Di.q, 'tx', 'Why do many patients hope for a transplant?', [['A new kidney does all the jobs, all the time', ''], ['A transplant has no risks', 'It is an operation, and patients take medicine for years so that their immune system doesn’t attack the new kidney.']], 0, 'It brings back filtering, water balance and hormones. But there are not enough donors, and there are risks.'); }
        if (Di.q.tx === 0) h += G.finished('you compared a kidney with a machine', 'Dialysis saves lives, but it does only part of a kidney’s work.') + row(btn('data-mode="sums"', 'Next: work it out'));
      }
      return h;
    },
    click(d) { took(Di.q, d); KS.forEach(k => { if (d[k]) { Di.f[k] = d[k]; Di.h = 0; Di.ran = false; } }); if (d.go) Object.assign(Di, { h: 0, on: true, ran: false }); if (d.c) { const [i, v] = d.c.split(':'); Di.m[i] = v; Di.chk = false; } if (d.chk) Di.chk = true; if (d.again) Object.assign(Di, { f: {}, h: 0, on: false, ran: false, won: false, q: {}, m: {}, chk: false }); },
  };

  // ---- 6. sums ------------------------------------------------------------------------------------
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const panel = rows => rows.forEach(([t, v], i) => { box(150, 120 + i * 95, 700, 74, 12, '#1b3147'); text(t, 180, 157 + i * 95, 21, WHITE, 'left', 700); text(v, 820, 157 + i * 95, 25, GOLD, 'right', 800); });
  const sums = P.numbers({ title: 'Work it out', make: [
    r => { const g = int(r, 18, 26) * 5, a = +(g * 1440 / 1000).toFixed(1); return { title: 'Litres in a day', story: `A person’s kidneys filter <b>${g} mL</b> every minute.`, ask: 'How many litres is that in a day?', answer: a, unit: 'L', tol: 0.6, tip: 'There are 60 × 24 = 1440 minutes in a day. Then change mL to L by dividing by 1000.', work: `${g} × 1440 = ${(g * 1440).toLocaleString('en-AU')} mL. ÷ 1000 = <b>${a} L</b>.`, draw: (q, s) => panel([['Filtered each minute', `${g} mL`], ['Minutes in a day', s.hint ? '1440' : '?']]) }; },
    r => { const f = int(r, 15, 19) * 10, u = int(r, 8, 24) / 10, a = +((f - u) / f * 100).toFixed(1); return { title: 'How much goes back?', story: `In one day, <b>${f} L</b> is filtered and <b>${u} L</b> leaves as urine.`, ask: 'What percentage of the water was reabsorbed?', answer: a, unit: '%', tol: 0.15, tip: 'Find how much went back first: filtered minus urine. Then divide by the amount filtered. Give one decimal place.', work: `${f} − ${u} = ${(f - u).toFixed(1)} L went back. ${(f - u).toFixed(1)} ÷ ${f} × 100 = <b>${a}%</b>.`, draw: () => panel([['Filtered', `${f} L`], ['Urine', `${u} L`]]) }; },
    r => { const b = int(r, 4, 7), k = int(r, 40, 70), u = b * k; return { title: 'Concentrating the waste', story: `Urea is <b>${b} mmol/L</b> in the blood and <b>${u} mmol/L</b> in the urine.`, ask: 'How many times more concentrated is it in the urine?', answer: k, unit: 'times', tol: 0.5, tip: 'Divide the bigger concentration by the smaller one.', work: `${u} ÷ ${b} = <b>${k} times</b>. The waste leaves in very little water.`, draw: () => panel([['Urea in blood', `${b} mmol/L`], ['Urea in urine', `${u} mmol/L`]]) }; },
    r => { const inn = +(int(r, 18, 28) * 0.125).toFixed(2), back = 2, lost = +(inn - back).toFixed(2); return { title: 'Too much glucose', story: `A person with diabetes has <b>${inn} mmol</b> of glucose filtered each minute. Their pumps can take back at most <b>${back} mmol</b> each minute.`, ask: 'How much glucose is lost in the urine each minute?', answer: lost, unit: 'mmol', tol: 0.006, tip: 'The pumps are working flat out. Whatever they can’t take back stays in the tube.', work: `${inn} − ${back} = <b>${lost} mmol</b>. The pumps are full, so the rest goes out with the urine.`, draw: () => panel([['Glucose filtered each minute', `${inn} mmol`], ['Most the pumps can take back', `${back} mmol`]]) }; },
  ], done: ['you can put numbers on a nephron', 'Huge amounts are filtered, and nearly all of it goes back.'] });

  G.start({ modes: { start, filter, walk, water, cases, dialysis, sums } });
})();
