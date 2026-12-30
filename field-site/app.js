// Virtual Field Site: the page.
(function () {
  'use strict';
  const M = window.FieldModel, G = window.Stage, P = window.Poe, Les = window.Lesson, graph = window.Bench.graph;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff', LILAC = '#c79bff', GRASS = '#33502f';
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v)), smooth = v => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const num = s => parseFloat(String(s).replace(/[\s,]/g, ''));
  const field = (id, val, unit, attr) => `<div class="field"><input id="${id}" inputmode="decimal" aria-label="Your answer" value="${String(val || '').replace(/"/g, '')}"> ${unit} ${btn(attr, 'Check')}</div>`;

  // ---- pictures -----------------------------------------------------------------------------------
  const COL = { lily: LILAC, daisy: '#ffe08a' };
  function flower(x, y, r, col) { for (let i = 0; i < 6; i++) dot(x + Math.cos(i * 1.047) * r * 0.62, y + Math.sin(i * 1.047) * r * 0.62, r * 0.45, col); dot(x, y, r * 0.34, '#8a5a1f'); }
  function frame(x, y, s, col, w) { line([[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]], col || WHITE, w || 3); }
  function skink(x, y, a, marked, s) {
    const c = G.ctx, k = s || 1; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.lineCap = 'round';
    c.strokeStyle = '#b99a6b'; c.lineWidth = 7; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, 0); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-18, 3, -26, -2); c.stroke(); c.lineWidth = 2; [[7, 1], [7, -1], [-5, 1], [-5, -1]].forEach(([p, q]) => { c.beginPath(); c.moveTo(p, 0); c.lineTo(p + 3, q * 8); c.stroke(); });
    dot(14, 0, 4.5, '#c9ab7a'); if (marked) dot(1, 0, 4, '#ff4d6d'); c.restore();
  }
  // Small questions inside an activity. Answers live in the store.
  function ask(store, id, q, opts, right, because) {
    const v = store[id]; return `<h3>${q}</h3>${chips('q', v === undefined ? null : `${id}:${v}`, opts.map((o, i) => [`${id}:${i}`, o[0]]), { stack: true, off: v === right })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', 'Not that one. ' + opts[v][1])}`;
  }
  const took = (store, d) => { if (d.q) { const [id, v] = d.q.split(':'); store[id] = +v; } };

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const intro = [
    { t: 'Take a sample', p: '<p>Counting every flower in a paddock could take days. Instead, ecologists count a small part, a <b>sample</b>, and scale it up.</p><p>It’s like tasting one spoonful of soup to judge the whole pot. It only works if the pot is well stirred, or if you taste from several places.</p>',
      fig: () => { head('a paddock seen from above'); box(180, 70, 640, 520, 14, GRASS); for (let i = 0; i < 260; i++) flower(195 + rnd(i) * 610, 85 + rnd(i + 500) * 490, 6, LILAC); [[250, 130], [600, 200], [420, 420], [690, 470]].forEach(([x, y]) => frame(x, y, 80)); },
      ask: ['Why take a sample?', ['Counting everything takes too long', 'Samples are always exact', 'It is the law'], 0, 'A good sample gives a close estimate for much less work.'] },
    { t: 'Quadrats, for things that stay put', p: '<p>A <b>quadrat</b> is a square frame. Put it down, count what’s inside, and repeat.</p><p>Positions must be <b>random</b>, for example from random numbers used as coordinates. If you choose spots yourself, your eye picks the interesting ones. That is <b>bias</b>.</p>',
      fig: (g, t) => { head('random coordinates decide where it goes'); box(180, 70, 520, 520, 14, GRASS); for (let i = 0; i < 180; i++) flower(192 + rnd(i) * 496, 82 + rnd(i + 500) * 496, 6, LILAC); const n = Math.floor(t / 2), x = Math.floor(rnd(n + 3) * 9), y = Math.floor(rnd(n + 33) * 9); frame(180 + x * 52, 590 - (y + 1) * 52, 52, GOLD, 5); text(`(${x}, ${y})`, 840, 300, 46, GOLD, 'center', 800); text('random numbers', 840, 350, 18, DIM, 'center', 700); },
      ask: ['Why use random numbers?', ['They are quicker to write down', 'So that you don’t choose the spots yourself', 'To find the most flowers'], 1, 'Every spot has the same chance of being picked.'] },
    { t: 'Transects, for change along a line', p: '<p>Near a creek the plants are different from those on the dry bank. To see that change, stretch a tape from one end to the other: a <b>transect</b>.</p><p>In a <b>belt transect</b> you place quadrats along the tape and measure the <b>abiotic</b> conditions, such as light and soil moisture, at each one.</p>',
      fig: () => { head('from creek to dry bank'); bank(() => WHITE); },
      ask: ['When is a transect better than random quadrats?', ['When conditions change from one end to the other', 'When animals move fast', 'When the site is the same everywhere'], 0, 'It shows <b>distribution</b>: where things live, not only how many.'] },
    { t: 'Mark and recapture, for things that move', p: '<p>Skinks won’t wait in a quadrat. So: catch some, <b>mark</b> them, let them go, wait, and catch again.</p><p>If <b>a quarter</b> of the second catch is marked, then you probably marked about a quarter of the <b>whole population</b> the first time.</p>',
      fig: () => { head('second catch: 3 of 12 are marked'); box(120, 90, 760, 440, 18, GRASS); for (let i = 0; i < 12; i++) skink(230 + (i % 4) * 180, 180 + Math.floor(i / 4) * 125, -0.4 + rnd(i) * 0.8, [1, 6, 11].includes(i), 2.4); text('3 ÷ 12 = one quarter', 500, 575, 28, GOLD, 'center', 800); },
      ask: ['You marked 20 skinks. A quarter of the next catch is marked. About how many skinks live here?', ['20', '40', '80'], 2, '20 is about a quarter of the population, so the whole is about 80.'] },
  ];
  // Creek bank from the side. col(i): colour of each quadrat, or null to hide it.
  const bx = d => 180 + d * 40, by = d => 420 - 190 * smooth((d + 1) / 20);
  function bank(col, now) {
    const c = G.ctx; c.beginPath(); c.moveTo(20, 440); c.lineTo(120, 440); for (let d = -1; d <= 20; d += 0.5) c.lineTo(bx(d), by(d)); c.lineTo(980, 230); c.lineTo(980, 480); c.lineTo(20, 480); c.closePath(); c.fillStyle = '#6b4f34'; c.fill();
    box(20, 428, 122, 52, 0, '#2f79ad'); if (G.on('labels')) { text('creek', 78, 455, 18, WHITE, 'center', 800); text('dry bank', 925, 458, 18, WHITE, 'center', 800); }
    [150, 215, 285, 350].forEach((x, i) => { const y = 380 - i * 12; line([[x, y + 40], [x, y - 120]], '#5b4128', 12); dot(x, y - 150, 56, '#2f6b3a'); dot(x + 26, y - 125, 40, '#377a43'); });
    M.STOPS.forEach((d, i) => { const k = col(i); if (!k) return; const y = by(d); line([[bx(d) - 15, y + 1], [bx(d) + 15, y - 5]], k, i === now ? 9 : 6); text(`${d} m`, bx(d), y + 28, 15, k, 'center', 700); });
  }
  const start = Les.tab(intro, ['Next: quadrats', 'data-mode="quads"']);

  // ---- 1. quadrats --------------------------------------------------------------------------------
  const Q = {}, SC = 27.5, PX = 25, PY = 65;
  const survey = () => { Object.assign(Q, { spots: [], how: null, first: '', firstOk: false, val: '', msg: '', shown: false, tries: 0 }); };
  const newSite = () => { Object.assign(Q, { plot: M.plot(), sp: 'lily', size: 1, log: [], ans: {} }); survey(); }; newSite();
  const place = (x, y) => { Q.spots.push({ x, y, n: M.count(Q.plot[Q.sp], x, y, Q.size) }); };
  const mean = () => M.mean(Q.spots.map(s => s.n)), est = () => M.estimate(Q.spots.map(s => s.n), Q.size);
  const TASKS = [['rand', 'Survey the chocolate lilies with 10 or more <b>random</b> quadrats', l => l.sp === 'lily' && l.how === 'random'], ['pick', 'Survey again, but <b>pick</b> 10 spots that look good', l => l.how === 'picked'], ['clump', 'Survey the paper daisies, which grow in <b>clumps</b>, with random quadrats', l => l.sp === 'daisy' && l.how === 'random'], ['more', 'Do a random survey with <b>at least 20</b> quadrats', l => l.how === 'random' && l.n >= 20]];
  const met = k => Q.log.some(TASKS.find(t => t[0] === k)[2]);
  const quads = {
    draw() {
      head(`${M.PLANTS[Q.sp].name}: how many in the whole 20 m × 20 m plot?`); box(PX, PY, 550, 550, 0, GRASS);
      if (G.on('grid')) for (let i = 0; i <= 20; i++) { const w = i % 5 ? 0.6 : 1.5; line([[PX + i * SC, PY], [PX + i * SC, PY + 550]], 'rgba(255,255,255,.16)', w); line([[PX, PY + i * SC], [PX + 550, PY + i * SC]], 'rgba(255,255,255,.16)', w); }
      Q.plot[Q.sp].forEach(p => dot(PX + p[0] * SC, PY + p[1] * SC, 3.2, COL[Q.sp]));
      Q.spots.forEach((s, i) => frame(PX + s.x * SC, PY + s.y * SC, Q.size * SC, i === Q.spots.length - 1 ? GOLD : WHITE, i === Q.spots.length - 1 ? 4 : 2));
      const s = Q.spots[Q.spots.length - 1]; box(600, 65, 375, 290, 14, '#16283a'); text(s ? `quadrat ${Q.spots.length}, close up` : 'no quadrat yet', 787, 85, 16, DIM, 'center', 700);
      if (s) { const z = 235 / Q.size, ox = 670, oy = 105; box(ox, oy, 235, 235, 0, '#3f6239'); Q.plot[Q.sp].forEach(p => { if (p[0] >= s.x && p[0] < s.x + Q.size && p[1] >= s.y && p[1] < s.y + Q.size) flower(Math.max(ox + 10, Math.min(ox + 225, ox + (p[0] - s.x) * z)), Math.max(oy + 10, Math.min(oy + 225, oy + (p[1] - s.y) * z)), Q.size > 1 ? 10 : 13, COL[Q.sp]); }); frame(ox, oy, 235, GOLD, 4); }
      const run = Q.spots.map((_, i) => [i + 1, M.estimate(Q.spots.slice(0, i + 1).map(q => q.n), Q.size)]);
      graph({ x: 600, y: 370, w: 375, h: 245, title: 'Estimate for the whole plot', xmin: 0, xmax: Math.max(10, Math.ceil(Q.spots.length / 5) * 5), xdiv: 5, ymin: 0, ymax: Math.max(1000, Math.ceil(Math.max(0, ...run.slice(2).map(r => r[1])) / 500) * 500), xlabel: 'quadrats so far', series: (Q.firstOk || Q.log.length ? [{ pts: run, colour: GOLD, width: 3 }] : []).concat(Q.shown ? [{ pts: [[0, Q.plot[Q.sp].length], [Math.max(10, Math.ceil(Q.spots.length / 5) * 5), Q.plot[Q.sp].length]], colour: GOOD, dash: [8, 6] }] : []) });
      if (Q.shown) text('green dashes: the true number', 800, 415, 14, GOOD, 'center', 700);
    },
    side() {
      const n = Q.spots.length, s = Q.spots[0], needFirst = !Q.log.length && !Q.firstOk;
      let h = `<h2>Quadrats</h2>${TASKS.map(([k, t]) => `<div class="goal ${met(k) ? 'done' : ''}">${met(k) ? '✓ ' : ''}${t}</div>`).join('')}<h3>1. Set up</h3>${chips('sp', Q.sp, Object.keys(M.PLANTS).map(k => [k, `${M.PLANTS[k].name} (${M.PLANTS[k].how})`]), { off: n > 0 })}${chips('size', Q.size, [[1, '1 m × 1 m quadrat'], [2, '2 m × 2 m quadrat']], { off: n > 0 })}
        <h3>2. Place quadrats: ${n} so far</h3>`;
      if (!Q.shown) h += row(btn('data-rand="1"', '1 random', false, Q.how === 'picked' || (needFirst && n)), btn('data-rand="5"', '5 random', false, Q.how === 'picked' || needFirst)) + row(btn('data-best="5"', 'Pick 5 where it looks thickest', true, Q.how === 'random' || needFirst)) + (needFirst ? '' : `<p class="small muted">${Q.how === 'random' ? 'Random numbers are choosing the corners.' : 'Or tap the plot to put a quadrat where you like.'}</p>`);
      if (needFirst && n) return h + `<h3>Count this one yourself</h3><p class="small">How many flowers are inside the close-up?</p>${field('first', Q.first, 'flowers', 'data-first="1"')}${Q.msg ? fb('bad', Q.msg) : ''}`;
      if (n && !Q.shown) h += `<p class="small">Counts: ${Q.spots.map(q => q.n).join(', ')}</p>`;
      if (n >= 10 && !Q.shown) h += `<h3>3. Scale it up</h3><p>Mean per quadrat: <b>${+mean().toFixed(2)}</b>. Each quadrat covers <b>${Q.size * Q.size} m²</b>. The whole plot is <b>400 m²</b>.</p><p>Estimate = mean ÷ quadrat area × plot area</p>${field('est', Q.val, 'plants', 'data-est="1"')}${Q.msg ? fb('bad', Q.msg) : ''}${Q.tries > 1 ? row(btn('data-give="1"', 'Show me the working', true)) : ''}`;
      else if (n && !Q.shown) h += '<p class="small muted">Take at least 10 before you scale up.</p>';
      if (Q.shown) {
        const l = Q.log[Q.log.length - 1], off = Math.abs(l.err);
        h += fb(off <= 15 ? 'good' : 'bad', `${+mean().toFixed(2)} ÷ ${Q.size * Q.size} × 400 = <b>${l.est}</b>. The true number is <b>${l.real}</b>, so your estimate is ${Math.round(off)}% too ${l.err > 0 ? 'high' : 'low'}. ${l.how === 'picked' ? 'You chose thick patches, so the estimate is too high. More quadrats placed this way would not fix it.' : off > 15 ? `Random is fair, but ${l.n} quadrats can still miss by chance${l.sp === 'daisy' ? ', most of all when plants grow in clumps' : ''}. More or larger quadrats help.` : 'Random and close.'}`) + row(btn('data-new="1"', 'Do another survey'));
      }
      if (Q.log.length) h += `<h3>Your surveys</h3><table class="t"><tr><th>Plant</th><th>Method</th><th>Estimate</th><th>Error</th></tr>${Q.log.map(l => `<tr><td>${l.sp === 'lily' ? 'Lily' : 'Daisy'}</td><td>${l.n} ${l.how}, ${l.size} m</td><td>${l.est}</td><td>${l.err > 0 ? '+' : '−'}${Math.abs(Math.round(l.err))}%</td></tr>`).join('')}</table>`;
      if (TASKS.every(t => met(t[0]))) h += ask(Q.ans, 'fix', 'What fixes an estimate that is too high because of hand-picked spots?', [['More hand-picked spots', 'Every new spot has the same bias, so the answer stays too high.'], ['Choosing the spots at random', ''], ['A bigger plot', 'The bias would come along too.']], 1, 'Random placement removes <b>bias</b>, which makes the method valid. More quadrats make the estimate more <b>reliable</b>. They fix different problems.') + (Q.ans.fix === 1 ? G.finished('you know how to use a quadrat', 'Random spots, plenty of them, then scale up.') + row(btn('data-mode="belt"', 'Next: a transect')) : '');
      return h;
    },
    input(el) { if (el.id === 'first') Q.first = el.value; if (el.id === 'est') Q.val = el.value; },
    press(x, y) { if (Q.shown || Q.how === 'random' || (!Q.log.length && !Q.firstOk)) return; const a = (x - PX) / SC, b = (y - PY) / SC; if (a < 0 || b < 0 || a > 20 || b > 20) return; Q.how = 'picked'; const f = v => Math.max(0, Math.min(20 - Q.size, v - Q.size / 2)); place(f(a), f(b)); },
    click(d) {
      took(Q.ans, d); const n = Q.spots.length;
      if (d.sp && !n) Q.sp = d.sp; if (d.size && !n) Q.size = +d.size;
      if (d.rand) { Q.how = 'random'; for (let i = 0; i < +d.rand; i++) place(...M.spot(Q.size)); }
      if (d.best) { Q.how = 'picked'; const all = []; for (let x = 0; x <= 20 - Q.size; x++) for (let y = 0; y <= 20 - Q.size; y++) if (!Q.spots.some(s => Math.abs(s.x - x) < Q.size && Math.abs(s.y - y) < Q.size)) all.push([x, y, M.count(Q.plot[Q.sp], x, y, Q.size)]); all.sort((p, q) => q[2] - p[2]); const got = []; all.forEach(p => { if (got.length < 5 && !got.some(q => Math.abs(q[0] - p[0]) < Q.size && Math.abs(q[1] - p[1]) < Q.size)) got.push(p); }); got.forEach(p => place(p[0], p[1])); }
      if (d.first) { const v = num(Q.first); if (Number.isNaN(v)) Q.msg = 'Type a number first.'; else if (v === Q.spots[0].n) { Q.firstOk = true; Q.msg = ''; } else Q.msg = `Not quite. Count again, and look for flowers that overlap.${Q.tries++ > 1 ? ` There ${Q.spots[0].n === 1 ? 'is' : 'are'} ${Q.spots[0].n}.` : ''}`; if (Q.firstOk) Q.tries = 0; }
      const finish = () => { const e = Math.round(est()), real = Q.plot[Q.sp].length; Q.shown = true; Q.msg = ''; Q.log.push({ sp: Q.sp, size: Q.size, how: Q.how, n, est: e, real, err: (e / real - 1) * 100 }); };
      if (d.est) { const v = num(Q.val); if (Number.isNaN(v)) Q.msg = 'Type a number first.'; else { Q.tries++; if (Math.abs(v - est()) <= Math.max(3, est() * 0.025)) finish(); else Q.msg = Q.size === 2 && Math.abs(v - est() * 4) < est() * 0.1 ? 'Each quadrat covers 4 m², so divide by 4 first.' : 'Divide the mean by the area of one quadrat, then multiply by 400.'; } }
      if (d.give) finish(); if (d.new) survey(); if (d.again) newSite();
    },
  };

  // ---- 2. belt transect ---------------------------------------------------------------------------
  const T = { data: M.transect(), seen: 0, ans: {} }, SPC = { sedge: '#7dd6b0', fern: '#5fbf5a', grass: '#e3c565', salt: '#9fb8d9' };
  const belt = {
    draw() {
      head('belt transect: one quadrat every 2 m'); bank(i => (i < T.seen ? GOLD : i === T.seen ? WHITE : 'rgba(255,255,255,.35)'), T.seen - 1);
      const c = G.ctx, X = d => 230 + d * 33; box(20, 484, 960, 140, 12, '#16283a');
      Object.keys(M.BELT).forEach((k, i) => { const y = 502 + i * 34; text(M.BELT[k].name, 210, y, 16, SPC[k], 'right', 700); line([[X(0), y], [X(18), y]], '#2b4158', 1); if (T.seen > 1) { c.beginPath(); for (let j = 0; j < T.seen; j++) c.lineTo(X(j * 2), y - T.data[j][k] * 0.62); for (let j = T.seen - 1; j >= 0; j--) c.lineTo(X(j * 2), y + T.data[j][k] * 0.62); c.closePath(); c.fillStyle = SPC[k]; c.fill(); } else if (T.seen) line([[X(0), y - T.data[0][k] * 0.62], [X(0), y + T.data[0][k] * 0.62]], SPC[k], 4); });
      if (T.seen) { const s = T.data[T.seen - 1], y = by(s.d); Object.keys(M.BELT).forEach((k, i) => { for (let j = 0; j < Math.min(9, Math.ceil(s[k] / 3)); j++) { const x = bx(s.d) - 22 + rnd(j + i * 11) * 44; line([[x, y - 2], [x + (rnd(j) - 0.5) * 12, y - 16 - rnd(j + i) * 18]], SPC[k], 3); } }); }
      if (T.seen) { box(700, 66, 270, 92, 12, '#16283a'); const s = T.data[T.seen - 1]; text(`At ${s.d} m`, 835, 86, 18, GOLD, 'center', 800); text(`soil moisture ${s.wet}%`, 835, 112, 18, BLUE, 'center', 700); text(`light at ground ${s.light}%`, 835, 138, 18, '#ffe08a', 'center', 700); }
      if (G.on('labels') && T.seen > 1) { text('wider shape', 905, 545, 15, DIM, 'center', 700); text('= more plants', 905, 565, 15, DIM, 'center', 700); }
    },
    side() {
      let h = `<h2>Transect up the creek bank</h2><p>A tape runs from the water’s edge to the dry bank. At each stop, count the plants in the quadrat and measure soil moisture and light.</p>`;
      if (T.seen < 10) h += row(btn('data-walk="1"', T.seen ? `Next stop: ${T.seen * 2} m` : 'Sample at 0 m'), btn('data-walk="10"', 'Sample the rest', true, T.seen < 3));
      if (T.seen) h += `<table class="t"><tr><th>m</th><th>Moist. %</th><th>Light %</th><th>Sedge</th><th>Fern</th><th>Grass</th><th>Blueb.</th></tr>${T.data.slice(0, T.seen).map(s => `<tr><td>${s.d}</td><td>${s.wet}</td><td>${s.light}</td><td>${s.sedge}</td><td>${s.fern}</td><td>${s.grass}</td><td>${s.salt}</td></tr>`).join('')}</table>`;
      if (T.seen < 10) return h;
      h += ask(T.ans, 'zone', '1. Where is the fern most common?', [['Right at the water’s edge', 'Look for the widest part of the fern’s kite.'], ['About 4 to 6 m from the water', ''], ['On the dry bank', 'There are no ferns there.']], 1, 'It needs damp soil and shade, but is crowded out at the edge, where sedges grow thickly.');
      if (T.ans.zone === 1) h += ask(T.ans, 'link', '2. What happens to kangaroo grass as light increases along the tape?', [['It becomes more common', ''], ['It becomes less common', 'Compare the light and grass columns.'], ['There is no pattern', 'Compare the light and grass columns.']], 0, 'More light, more grass, at least up to about 16 m.');
      if (T.ans.link === 0) h += ask(T.ans, 'cause', '3. Does this prove that light is what the grass needs?', [['Yes, the pattern is clear', 'Something else changed along the tape as well.'], ['No, soil moisture changed at the same time', '']], 1, 'Two factors changed together, so the transect shows a <b>correlation</b>. To find the cause, grow the grass in different light with the same water.');
      if (T.ans.cause === 1) h += ask(T.ans, 'valid', '4. How could you make the result more reliable?', [['Run several transects up the same bank and take averages', ''], ['Use a longer tape measure', 'A longer tape samples a different place, not this one again.'], ['Only count the stops with plenty of plants', 'That would add bias.']], 0, 'One tape could happen to cross an odd patch. Repeats show whether the pattern holds.');
      if (T.ans.valid === 0) h += G.finished('you mapped a distribution', 'Abiotic factors, and competition with other plants, decide who lives where.') + row(btn('data-mode="mark"', 'Next: mark and recapture'));
      return h;
    },
    click(d) { took(T.ans, d); if (d.walk) T.seen = Math.min(10, T.seen + +d.walk); if (d.again) Object.assign(T, { data: M.transect(), seen: 0, ans: {} }); },
  };

  // ---- 3. mark and recapture ----------------------------------------------------------------------
  const R = {};
  function newPop() { const n = 90 + Math.floor(Math.random() * 90); Object.assign(R, { n, list: Array.from({ length: n }, () => ({ x: 60 + Math.random() * 520, y: 95 + Math.random() * 490, a: Math.random() * 7, m: false })), step: 0, held: [], M: 0, C: 0, R: 0, val: '', msg: '', tries: 0, t: 0, more: [], ans: {} }); } newPop();
  const answer = () => M.lincoln(R.M, R.C, R.R);
  const BREAKS = [
    ['lost', 'Half of the marks rub off before the second catch.', 'up', 'Fewer marked skinks turn up, so R is too small, and dividing by a small R gives a big answer.'],
    ['shy', 'Being caught scares skinks, so marked ones avoid the traps.', 'up', 'Again, R is too small, so the estimate is too high.'],
    ['happy', 'The traps have food in them. Marked skinks come back for more.', 'down', 'Too many recaptures. R is too big, so the estimate is too low.'],
    ['soon', 'You set the traps in the same spot an hour later, before the marked skinks spread out.', 'down', 'The marked skinks are still nearby, so R is too big.'],
    ['arrive', 'Many new skinks move in between the two catches.', 'up', 'The newcomers are unmarked, so the estimate is higher than the number that lived there when you marked them.'],
  ];
  const mark = {
    draw(dt) {
      const quiz = R.step >= 6; head(quiz ? 'when an assumption is broken' : 'how many skinks live here?'); box(30, 65, 580, 550, 14, GRASS); for (let i = 0; i < 30; i++) dot(50 + rnd(i) * 540, 85 + rnd(i + 60) * 510, 8 + rnd(i + 9) * 14, 'rgba(120,150,90,.22)');
      if (R.step === 3) { R.t += dt; if (R.t > 3) { R.step = 4; G.render(); } }
      const speed = R.step === 3 ? 130 : 14;
      R.list.forEach((s, i) => { if (R.held.includes(i)) return; s.a += (Math.random() - 0.5) * dt * 6; s.x += Math.cos(s.a) * speed * dt; s.y += Math.sin(s.a) * speed * dt; if (s.x < 60 || s.x > 580) { s.a = Math.PI - s.a; s.x = Math.max(60, Math.min(580, s.x)); } if (s.y < 90 || s.y > 590) { s.a = -s.a; s.y = Math.max(90, Math.min(590, s.y)); } skink(s.x, s.y, s.a, s.m, 0.72); });
      box(630, 65, 345, 550, 14, '#16283a');
      if (quiz) {
        const b = BREAKS[Math.min(R.step - 6, 4)], done = R.ans[b[0]] === (b[2] === 'up' ? 0 : 1) || R.step > 10; text('true number: 120', 802, 100, 18, GOOD, 'center', 800); const Y = v => 560 - v / 260 * 400; line([[660, Y(120)], [945, Y(120)]], GOOD, 3, [8, 6]); line([[660, 560], [945, 560]], DIM, 2);
        box(690, Y(120), 80, 560 - Y(120), 4, '#5a86a8'); text('done properly', 730, 582, 15, WHITE, 'center', 700); text('120', 730, Y(120) - 14, 18, WHITE, 'center', 800); const v = M.breakEstimate(b[0]); if (done) { box(835, Y(v), 80, 560 - Y(v), 4, BAD); text(String(Math.round(v)), 875, Y(v) - 14, 20, BAD, 'center', 800); } else text('?', 875, Y(60), 60, DIM); text('this survey', 875, 582, 15, WHITE, 'center', 700); return;
      }
      text(R.held.length ? 'in the traps' : 'traps empty', 802, 90, 17, DIM, 'center', 700); R.held.forEach((id, k) => skink(665 + (k % 7) * 46, 125 + Math.floor(k / 7) * 34, 0, R.list[id].m, 0.85));
      [['M', 'marked in the first catch', R.M, '#ff7d95'], ['C', 'caught the second time', R.C, WHITE], ['R', 'of those, already marked', R.R, GOLD]].forEach(([l, t, v, col], i) => { const y = 440 + i * 56, on = i === 0 ? R.step >= 2 : R.step >= 5; text(l, 660, y, 30, col, 'center', 800); text('=', 690, y, 22, DIM); text(on ? String(v) : '?', 725, y, 28, col, 'center', 800); text(t, 755, y, 14, DIM, 'left', 700); });
    },
    side() {
      let h = '<h2>Mark and recapture</h2>'; const s = R.step;
      if (s >= 6) {
        const at = Math.min(s - 6, 4), b = BREAKS[at], right = b[2] === 'up' ? 0 : 1, wrong = 'Does this change make R, the number of marked skinks you catch again, bigger or smaller? The estimate is M × C ÷ R.';
        if (s > 10) return h + `<table class="t"><tr><th>What went wrong</th><th>Estimate (true: 120)</th></tr>${BREAKS.map(x => `<tr><td>${x[1]}</td><td>${Math.round(M.breakEstimate(x[0]))}</td></tr>`).join('')}</table>${G.finished('you can judge a mark and recapture study', 'It works if marks stay on, marked animals mix back in and behave normally, and few animals arrive or leave.')}${row(btn('data-mode="pops"', 'Next: boom and bust'))}`;
        return h + `<p class="small muted">Problem ${at + 1} of 5</p><p>The method rests on <b>assumptions</b>. 120 skinks really live here. <b>${b[1]}</b></p>${ask(R.ans, b[0], 'The estimate will be…', [['too high', wrong], ['too low', wrong], ['about right', wrong]], right, b[3])}${R.ans[b[0]] === right ? row(btn('data-to="1"', at < 4 ? 'Next problem' : 'See all five')) : ''}`;
      }
      const steps = ['Catch some skinks', 'Mark them and let them go', '', 'Wait a week for them to mix', 'Catch again'];
      h += `<ol class="small"><li>${s > 0 ? '✓ ' : ''}Catch some, <b>mark</b> them and release them (M)</li><li>${s > 3 ? '✓ ' : ''}Wait, so they mix back in</li><li>${s > 4 ? '✓ ' : ''}Catch again (C) and count how many are marked (R)</li></ol>`;
      if (s === 0) return h + row(btn('data-catch="1"', steps[0])); if (s === 1) return h + `<p>You caught <b>${R.held.length}</b>.</p>` + row(btn('data-free="1"', steps[1])); if (s === 2) return h + `<p>${R.M} skinks now carry a small pink dot of safe paint.</p>` + row(btn('data-wait="1"', steps[3])); if (s === 3) return h + '<p>Mixing…</p>'; if (s === 4) return h + row(btn('data-catch="2"', steps[4]));
      const ok = R.more.length || R.done;
      h += `<p>Second catch: <b>${R.C}</b>, and <b>${R.R}</b> of them are marked.</p><p>The marked share of your catch should match the marked share of the population: <b>R ÷ C = M ÷ N</b>. So <b>N = M × C ÷ R</b>.</p>`;
      if (!R.done) return h + `<h3>What is your estimate, N?</h3>${field('lin', R.val, 'skinks', 'data-lin="1"')}${R.msg ? fb('bad', R.msg) : ''}${R.tries > 1 ? row(btn('data-give="1"', 'Show me the working', true)) : ''}`;
      const e = Math.round(answer()); h += fb(Math.abs(e / R.n - 1) < 0.2 ? 'good' : 'bad', `N = ${R.M} × ${R.C} ÷ ${R.R} = <b>${e}</b>. The true number is <b>${R.n}</b>. ${Math.abs(e / R.n - 1) < 0.2 ? 'A close estimate.' : 'You did it correctly, but chance made this one miss by a fair way.'}`);
      if (!R.more.length) return h + row(btn('data-more="1"', 'Repeat the second catch 10 times'));
      return h + `<p class="small">Ten more second catches gave: ${R.more.join(', ')}. Average: <b>${Math.round(M.mean(R.more))}</b>. One estimate can miss. Repeats show how much to trust it.</p>` + row(btn('data-to="1"', 'What if something goes wrong?'), btn('data-again="1"', 'New population', true));
    },
    input(el) { if (el.id === 'lin') R.val = el.value; },
    click(d) {
      took(R.ans, d); const size = 34;
      if (d.catch === '1') { R.held = M.grab(R.list, size); R.step = 1; } if (d.free) { R.held.forEach(i => { R.list[i].m = true; }); R.M = R.held.length; R.held = []; R.step = 2; } if (d.wait) { R.step = 3; R.t = 0; }
      if (d.catch === '2') { do { R.held = M.grab(R.list, size); R.R = R.held.filter(i => R.list[i].m).length; } while (R.R < 4); R.C = size; R.step = 5; R.done = false; }
      if (d.lin) { const v = num(R.val); if (Number.isNaN(v)) R.msg = 'Type a number first.'; else { R.tries++; if (Math.abs(v - answer()) <= 1.01) { R.done = true; R.msg = ''; } else R.msg = 'Multiply M by C, then divide by R. Round to a whole skink.'; } } if (d.give) R.done = true;
      if (d.more) for (let k = 0; k < 10; k++) { let r = 0; while (r < 4) r = M.grab(R.list, size).filter(i => R.list[i].m).length; R.more.push(Math.round(R.M * size / r)); }
      if (d.to) { R.step++; R.held = []; } if (d.again) { newPop(); R.done = false; }
    },
  };

  // ---- 4. boom and bust ---------------------------------------------------------------------------
  // lines: [[key, name, colour]]. bands: [[from, to, words, colour]]
  const curve = (data, lines, max, bands) => (g, s) => {
    const L = 90, Rr = 950, Tp = 110, B = 540, X = t => L + t / 10 * (Rr - L), Y = v => B - v / max * (B - Tp), upto = s.on || s.over ? s.p : 0.12;
    box(25, 60, 950, 560, 14, '#16283a'); (bands || []).forEach(([a, b, w, col]) => { box(X(a), Tp, X(b) - X(a), B - Tp, 0, col); text(w, (X(a) + X(b)) / 2, Tp + 16, 16, WHITE, 'center', 700); });
    for (let i = 0; i <= 10; i++) { line([[X(i), B], [X(i), B + 6]], DIM, 1); text(String(i), X(i), B + 20, 15, DIM, 'center', 700); } line([[L, Tp], [L, B], [Rr, B]], DIM, 2); text('time (years)', (L + Rr) / 2, B + 48, 17, WHITE, 'center', 700); const c = G.ctx; c.save(); c.translate(56, (Tp + B) / 2); c.rotate(-Math.PI / 2); text('population size', 0, 0, 17, WHITE, 'center', 700); c.restore();
    const pts = data.filter(p => p.t <= upto * 10 + 1e-6); lines.forEach(([k, n, col], i) => { line(pts.map(p => [X(p.t), Y(p[k])]), col, 5); const e = pts[pts.length - 1]; dot(X(e.t), Y(e[k]), 8, col); dot(150 + i * 270, 88, 8, col); text(n, 166 + i * 270, 88, 18, col, 'left', 800); });
  };
  const KITE = [['prey', 'long-haired rats', GOLD], ['pred', 'letter-winged kites', BLUE]], rain = M.chase({ prey: 12, pred: 3, food: t => (t < 1 ? 0.35 : t < 4.5 ? 1.6 : 0.35) }), steady = M.chase({ prey: 50, pred: 6, food: () => 1 }), gone = M.chase({ prey: 30, pred: 10, food: () => 1, gone: 4 });
  const WET = [[0, 1, 'dry', 'rgba(200,140,80,.18)'], [1, 4.5, 'good rains, plenty of seed', 'rgba(80,150,220,.2)'], [4.5, 10, 'dry again', 'rgba(200,140,80,.18)']];
  const pops = P.predict({
    title: 'Boom and bust', done: ['you can predict how populations affect each other', 'Predators follow prey with a delay. Competitors squeeze each other out unless they use different resources.'], next: ['Next: plan the survey', 'pick'],
    rounds: [
      { title: 'Rain in the desert', intro: 'In the Channel Country, big rains grow masses of seed, and <b>long-haired rats</b> breed fast. <b>Letter-winged kites</b> hunt them at night.', ask: 'what will the kites do?', options: [['same', 'Rise and fall at exactly the same time as the rats'], ['late', 'Rise and fall after the rats'], ['none', 'Stay about the same']], right: 'late', secs: 8, draw: curve(rain, KITE, 160, WET), saw: 'The kites peaked after the rats did.', whyAsk: 'why the delay?', why: [['a', 'Kites are slow to notice rats', 'They notice quickly. What has to happen before there are more kites?'], ['b', 'Kites need time to breed and raise young once food is plentiful'], ['c', 'Kites eat seed first', 'Kites eat rodents, not seed.']], whyRight: 'b', because: 'More prey means more chicks survive, but that takes time. On the way down, predators starve <b>after</b> the prey have gone. Real kites really do this: they vanish for years, then appear in numbers after rain.' },
      { title: 'No change in the weather', intro: 'Now the food supply is <b>steady</b> all the time. Same hunters, same prey.', ask: 'what will the two populations do?', options: [['flat', 'Settle to steady numbers straight away'], ['cycle', 'Rise and fall over and over'], ['gone', 'The predators eat all the prey']], right: 'cycle', secs: 8, draw: curve(steady, [['prey', 'prey', GOLD], ['pred', 'predators', BLUE]], 100), saw: 'They kept rising and falling, with the predators always a step behind.', why: [['a', 'Each one changes the other’s food or danger, with a delay'], ['b', 'The seasons cause it', 'Conditions were steady in this test.'], ['c', 'It is only chance', 'Run it again. The pattern repeats.']], whyRight: 'a', because: 'Many prey, so more predators; more predators, so fewer prey; fewer prey, so fewer predators; and round again.' },
      { title: 'Remove the predators', intro: 'All the predators are removed at year 4.', ask: 'what happens to the prey?', options: [['for', 'It grows for ever'], ['limit', 'It grows, then levels off'], ['drop', 'It falls']], right: 'limit', secs: 8, draw: curve(gone, [['prey', 'prey', GOLD], ['pred', 'predators', BLUE]], 120, [[4, 10, 'no predators', 'rgba(255,143,122,.12)']]), saw: 'The prey climbed, then stopped rising.', why: [['a', 'The prey decided to stop breeding', 'Populations don’t plan ahead.'], ['b', 'The predators came back', 'The blue line stays at zero.'], ['c', 'Food and space ran short, so the prey competed with each other']], whyRight: 'c', because: 'The level it settles at is the <b>carrying capacity</b>. In a real ecosystem the crowded prey may strip the plants, which harms other species too.' },
      { title: 'Two species, one food', intro: 'Two kinds of seed-eating mouse move into the same patch. They eat <b>exactly the same seeds</b>. Species B is slightly better at finding them.', ask: 'what happens?', options: [['both', 'Both share the patch equally'], ['one', 'B stays and A slowly disappears'], ['none', 'Both die out']], right: 'one', secs: 7, draw: curve(M.compete(1), [['a', 'species A', LILAC], ['b', 'species B', GOOD]], 100), saw: 'Both grew at first. Then A dwindled.', why: [['a', 'B attacked and ate A', 'They are both seed-eaters. No fighting is needed.'], ['b', 'Every seed B takes is one A can’t have, and B is a little quicker every time'], ['c', 'A was unhealthy', 'A does well when it is alone.']], whyRight: 'b', because: 'This is <b>competitive exclusion</b>. Two species can’t rely on exactly the same limited resource for ever.' },
      { title: 'Different seeds', intro: 'Same two species, but now A eats mostly <b>small</b> seeds and B eats mostly <b>large</b> ones.', ask: 'what happens now?', options: [['both', 'Both stay'], ['one', 'A still disappears'], ['none', 'Both die out']], right: 'both', secs: 7, draw: curve(M.compete(0.3), [['a', 'species A', LILAC], ['b', 'species B', GOOD]], 100), saw: 'Both settled at steady numbers.', why: [['a', 'They stopped needing food', 'They still eat. They just eat different things.'], ['b', 'They helped each other find seeds', 'There is no cooperation in this model.'], ['c', 'They overlap only a little, so each is mostly limited by its own kind']], whyRight: 'c', because: 'Sharing out resources like this is called <b>resource partitioning</b>. Using different foods, places or times of day lets similar species live side by side.' },
    ],
  });

  // ---- 5. plan the survey -------------------------------------------------------------------------
  const TOOL = { quad: 'random quadrats', belt: 'belt transect', mark: 'mark and recapture', none: '' };
  const scene = kind => (g, st) => {
    box(100, 70, 800, 480, 18, kind === 'shore' ? '#5b6b78' : GRASS); const c = G.ctx;
    if (kind === 'shore') { const gr = c.createLinearGradient(100, 0, 900, 0); gr.addColorStop(0, '#2f79ad'); gr.addColorStop(0.35, '#4b6f80'); gr.addColorStop(1, '#8c7f6a'); c.fillStyle = gr; c.fillRect(100, 90, 800, 440); for (let i = 0; i < 110; i++) dot(120 + rnd(i) * 760, 100 + rnd(i + 70) * 420, 5, rnd(i) < 0.35 ? '#2d4a2f' : rnd(i) < 0.65 ? '#30353d' : '#d8d2c2'); }
    if (kind === 'even' || kind === 'path') for (let i = 0; i < 200; i++) { const x = rnd(i), y = rnd(i + 300); if (kind === 'path' && Math.abs(x - 0.5) < 0.05) continue; flower(115 + x * 770, 85 + y * 450, 6, GOLD); } if (kind === 'path') box(465, 70, 70, 480, 0, '#8a7450');
    if (kind === 'run') for (let i = 0; i < 26; i++) skink(140 + ((rnd(i) * 740 + G.clock * 30 * (0.4 + rnd(i + 4))) % 740), 110 + rnd(i + 90) * 400, 0, false, 1.1);
    const t = st.pick;
    if (t === 'quad') for (let i = 0; i < 7; i++) frame(130 + rnd(i + 21) * 690, 95 + rnd(i + 41) * 380, 56, GOLD, 4); if (t === 'belt') { line([[120, 310], [880, 310]], GOLD, 3); for (let i = 0; i < 9; i++) frame(130 + i * 82, 283, 54, GOLD, 4); } if (t === 'mark') for (let i = 0; i < 6; i++) box(150 + i * 125, 480, 60, 34, 6, '#c9d3dc');
    text(TOOL[t] !== undefined ? TOOL[t] : '', 500, 590, 24, st.ok ? GOOD : BAD, 'center', 800);
  };
  const O = (right, q, b, m) => [['Random quadrats', q, right === 'quad', 'quad'], ['A belt transect', b, right === 'belt', 'belt'], ['Mark and recapture', m, right === 'mark', 'mark']];
  const pick = P.cases({
    title: 'Plan the survey', word: 'Job', done: ['you can choose and judge a sampling method', 'Match the method to what you want to know: how many, where, or how many of something that moves.'], next: ['Back to the start', 'start'],
    list: [
      { title: 'Weeds on an oval', story: 'A council wants to know <b>how many</b> bindii plants are on an oval. The oval is much the same all over.', ask: 'Which method?', fixed: true, options: O('quad', 'The plants stay put and the site is even, so random quadrats give a fair estimate of abundance.', 'A transect is for showing change along a line. This site is even.', 'Plants don’t run away. No need to mark them.'), draw: scene('even') },
      { title: 'Rock platform', story: 'You want to show <b>how the species change</b> from the low-tide line up to the high-tide line.', ask: 'Which method?', fixed: true, options: O('belt', 'Random quadrats would mix up the zones. You need to know how far up the shore each one is.', 'It follows the gradient, so it shows distribution and lets you match it with time out of water.', 'Mussels and barnacles are fixed to the rock.'), draw: scene('shore') },
      { title: 'Bush rats', story: 'A ranger wants to know how many bush rats live in a patch of forest. They hide by day and move at night.', ask: 'Which method?', fixed: true, options: O('mark', 'The rats would leave long before you counted them.', 'They won’t wait beside a tape measure either.', 'Good for animals that move and can be caught safely, by trained people with a permit.'), draw: scene('run') },
      { title: 'A quick job', story: 'A group stood on the path and tossed quadrats into the grass beside it. They reported the number of plants in the whole paddock.', ask: 'What is the main problem?', options: [['They sampled only near the path', 'Trampling and extra light make path edges different, so the sample doesn’t represent the paddock. The result isn’t <b>valid</b>.', true], ['They needed a more expensive quadrat', 'The frame is fine. Look at where it went.', false], ['Quadrats don’t work for grass', 'They work well for plants.', false]], draw: scene('path') },
      { title: 'Two results', story: 'Group A took 3 random quadrats and estimated 900 plants. Group B took 40 random quadrats in the same paddock and estimated 640.', ask: 'Whose estimate would you trust more?', options: [['Group B', 'Both were random, but a larger sample is less affected by one odd quadrat. It is more <b>reliable</b>.', true], ['Group A', 'Three quadrats could easily land on thick patches by chance.', false], ['Neither, because they differ', 'Two samples will almost always differ. Sample size tells you which to lean on.', false]], draw: scene('even') },
      { title: 'After the flood', story: 'Researchers marked 50 turtles in a billabong. Then a flood joined it to the river for a month. They came back and caught 40 turtles; 2 were marked.', ask: 'What should they say about the estimate of 1000?', options: [['It isn’t valid: turtles could come and go in the flood', 'The method assumes that few animals arrive or leave between catches.', true], ['It is exactly right: 50 × 40 ÷ 2', 'The sum is right. The assumption behind it was broken.', false], ['They should have marked them twice', 'Extra marks don’t stop turtles swimming away.', false]], draw: (g, st) => { box(100, 70, 800, 480, 18, '#2f79ad'); for (let i = 0; i < 16; i++) { const x = 130 + ((rnd(i) * 740 + G.clock * 18 * (0.5 + rnd(i + 3))) % 740), y = 110 + rnd(i + 50) * 400; dot(x + 20, y, 8, '#7f9a5f'); const c = G.ctx; c.beginPath(); c.ellipse(x, y, 20, 15, 0, 0, 7); c.fillStyle = '#5c6b3a'; c.fill(); if (i === 3) dot(x, y, 6, '#ff4d6d'); } text('50 × 40 ÷ 2 = 1000', 500, 590, 24, GOLD, 'center', 800); } },
    ],
  });

  G.start({ modes: { start, quads, belt, mark, pops, pick } });
})();
