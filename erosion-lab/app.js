// Erosion Table Lab. The page: walkthrough, run a storm, predict and test, the slowing river, protect the creek, real places.
(function () {
  'use strict';
  const M = window.ErosionModel, D = window.ErosionDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', RATE = 32, grams = D.grams;
  const num = (k, lo, hi, def) => { const v = parseFloat(url.get(k)); return Number.isFinite(v) ? M.clamp(v, lo, hi) : def; };
  const title = t => S.text(t, 24, 32, 24, GOLD, 'left', 800), big = D.view(1), AT = [12, 150];
  const KEY = '<p class="key"><span><i class="dot" style="background:#a9b2bd"></i>pebbles</span><span><i class="dot" style="background:#e8c173"></i>sand</span><span><i class="dot" style="background:#8d5a36"></i>mud</span></p>';
  const BAR = { hill: '#e0793a', plain: '#e8c173', lake: '#7fb2d6', creek: '#7fb2d6' };

  // A storm that plays: steps the model in real time, then calls done.
  function runner() {
    const st = { s: null, on: false, carry: 0, done: null };
    return Object.assign(st, {
      set(setup) { st.s = M.create(setup); st.on = false; }, go(setup, done) { st.s = M.create(setup); Object.assign(st, { on: true, carry: 0, done }); },
      tick(dt) { if (!st.on) return; st.carry += dt * RATE; while (st.carry >= 1 && !st.s.over) { M.step(st.s); st.carry--; } if (st.s.over) st.end(); },
      end() { while (!st.s.over) M.step(st.s); st.on = false; if (st.done) st.done(M.results(st.s)); S.render(); },
    });
  }
  const spot = (v, at, x, y, z) => { const p = v.at(x, y, z); return [at[0] + p[0], at[1] + p[1]]; };
  function labels(s, over) {
    if (!S.on('labels')) return; const put = (t, x, tx, ty) => { const to = spot(big, AT, x, 24, s.h[24 * M.NX + x]); D.chip(t, to[0] + tx, to[1] + ty, { to }); };
    if (!over) { put('hill', 40, 60, -75); put('flat plain', 77, 20, -80); put('lake', 102, 30, -95); return; }
    const r = M.results(s); if (r.hill > 60) put('eroded: soil carried away', 46, 40, -80); if (r.plain > 40) put('deposited: soil dropped here', 76, 70, -110); if (r.creek > 60) put('muddy water', 106, 20, -80);
  }
  // Rounded so that the numbers students see always add up.
  const ten = v => Math.max(0, Math.round(v / 10) * 10);
  function budget(r, x, y, max, p) { D.bars([['Gone from the hill', ten(r.hill), BAR.hill], ['Landed on the plain', ten(r.plain), BAR.plain], ['Washed into the lake', ten(r.hill) - ten(r.plain), BAR.lake]], x, y, 300, max || Math.max(300, r.hill), { p }); }

  // ---- Start here ------------------------------------------------------------------------------------------------------------
  const demo = runner(), DEMO = { slope: 20, rain: 80 }; let demoWait = 0, demoLast = 0;
  const loop = after => (g, t) => {
    D.begin(); const dt = M.clamp(t - demoLast, 0, 0.05); demoLast = t; if (!demo.s || (demo.s.over && (demoWait += dt) > 5)) { demo.go(DEMO); demoWait = 0; }
    demo.tick(dt); big.draw(demo.s, ...AT); after(demo.s, t);
  };
  const still = (setup, fn) => { let s = null; return (g, t) => { D.begin(); if (!s) s = M.run(setup); big.draw(s, ...AT); fn(s, t); }; };
  const intro = [
    { t: 'A hill in a tray', p: '<p>Scientists can’t wait years to watch a hill wear away. So they build a small one in a tray, called an <b>erosion table</b> (or stream table), and make it rain.</p><p>Watch the storm. Look for the grooves that the water cuts, and look at the colour of the lake.</p>', fig: loop(s => { title('An erosion table'); labels(s, s.over); }) },
    { t: 'Break it, take it, drop it', p: '<ul><li><b>Weathering</b> breaks rock into small pieces. This hill is already broken up.</li><li><b>Erosion</b> carries the pieces away.</li><li><b>Deposition</b> is when the pieces are dropped somewhere else.</li></ul><p><b>Think of it like this:</b> weathering crumbles a biscuit, erosion is the wind blowing the crumbs off the table, and deposition is the crumbs landing on the floor.</p>',
      fig: still(DEMO, s => { title('Take it, then drop it'); labels(s, true); }), ask: ['Muddy water is racing down the hill. What is happening to the soil in that water?', ['Weathering', 'Erosion', 'Deposition'], 1, 'The soil is being carried away, so this is erosion. It turns into deposition when the water drops the soil.'] },
    { t: 'Three sizes of grain', p: `<p>Soil is a mixture of big and small grains. These are the colours you will see:</p>${KEY}<p>Fast water can push big, heavy grains. Slow water can’t.</p><p><b>Think of it like this:</b> a dribble from a garden hose moves a bit of dirt. Turn it up to a strong jet, and it can knock pebbles along too.</p>`,
      fig: still(DEMO, () => { title('Pebbles, sand and mud'); [['pebbles', 0, 74], ['sand', 1, 88], ['mud', 2, 108]].forEach(([t, g, x], i) => { const y = 185, X = 560 + i * 150; S.dot(X, y, [26, 14, 6][i], D.GCOL[g]); S.text(t, X, y + 46, 19, '#fff', 'center', 700); }); }), ask: ['The water is slowing down. Which grains will it drop first?', ['Mud, because it is the smallest', 'Pebbles, because they are the heaviest', 'All of them at the same time'], 1, 'Big grains need fast water to keep moving, so they are dropped first. You will test this soon.'] },
    { t: 'Soil doesn’t vanish', p: '<p>After each storm, the bars show where the soil went. The table measures it in grams.</p><p>Soil is never destroyed. Every gram that leaves the hill has to end up <b>somewhere else</b>: on the plain, or in the lake.</p>',
      fig: still(DEMO, s => { title('Where did it go?'); budget(M.results(s), 660, 70); }), ask: ['2000 g of soil leaves a hill, and 500 g lands on the plain. How much washed into the lake?', ['500 g', '1500 g', '2500 g'], 1, '2000 g − 500 g = 1500 g.'] },
  ];

  // ---- 1. Run a storm -----------------------------------------------------------------------------------------------------------
  const VARS = { slope: ['Slope', '°', 5, 30, 5, 'gentle', 'steep'], rain: ['Rain', ' mm', 10, 100, 10, 'light shower', 'huge storm'], plants: ['Plant cover', '%', 0, 100, 10, 'bare soil', 'covered'] }, KEYS = Object.keys(VARS);
  const snap = k => { const [, , lo, hi, step] = VARS[k]; return Math.round(num(k, lo, hi, { slope: 10, rain: 50, plants: 0 }[k]) / step) * step; };
  const setup = v => ({ slope: v.slope, rain: v.rain, cover: v.plants / 100 });
  const T = { v: { slope: snap('slope'), rain: snap('rain'), plants: snap('plants') }, run: runner(), log: [] };
  T.run.set(setup(T.v));
  const changed = (a, b) => KEYS.filter(k => a.v[k] !== b.v[k]);
  // The clearest fair pair so far for one variable: two storms where nothing else changed.
  const fair = k => { let best = null; T.log.forEach((a, i) => T.log.slice(i + 1).forEach(b => { const c = changed(a, b); if (c.length === 1 && c[0] === k) { const gap = Math.abs(a.v[k] - b.v[k]); if (!best || gap > best.gap) best = { gap, lo: a.v[k] < b.v[k] ? a : b, hi: a.v[k] < b.v[k] ? b : a }; } })); return best; };
  const ASKS = { slope: 'Does a steeper hill lose more soil?', rain: 'Does heavier rain move more soil?', plants: 'Do plants protect the soil?' };
  function found(k) {
    const f = fair(k); if (!f) return `<div class="goal">☐ <b>${ASKS[k]}</b><br><span class="small muted">To find out, change only the ${VARS[k][0].toLowerCase()} between two storms.</span></div>`;
    const a = f.lo.r.hill, b = f.hi.r.hill, u = VARS[k][1], up = b > a * 1.1, down = b < a * 0.9, say = up ? 'more soil was lost' : down ? 'less soil was lost' : 'there wasn’t much difference. Try a bigger change';
    return `<div class="goal done">✓ <b>${ASKS[k]}</b><br>From ${f.lo.v[k]}${u} to ${f.hi.v[k]}${u}, ${say} (${grams(a)} → ${grams(b)}).</div>`;
  }
  const table = {
    draw(dt) { D.begin(); T.run.tick(dt); big.draw(T.run.s, ...AT); title('Run a storm'); labels(T.run.s, T.run.s.over); if (T.run.s.over) budget(M.results(T.run.s), 660, 62, Math.max(1000, ...T.log.map(l => l.r.hill))); },
    side() {
      const on = T.run.on, last = T.log[T.log.length - 1], prev = T.log[T.log.length - 2], over = T.run.s.over && last;
      let h = '<h2>Run a storm</h2><p>What makes the most soil wash away? Set up your hill, run a storm, then change something and run it again.</p>';
      h += KEYS.map(k => { const [n, u, lo, hi, step, a, b] = VARS[k]; return `<label class="slide">${n}<output id="out-${k}">${T.v[k]}${u}</output><input type="range" id="in-${k}" min="${lo}" max="${hi}" step="${step}" value="${T.v[k]}" ${on ? 'disabled' : ''}><span class="ends"><span>${a}</span><span>${b}</span></span></label>`; }).join('');
      if (on) return h + row(btn('data-skip="1"', 'Skip to the end', true));
      h += row(btn('data-storm="1"', T.log.length ? 'Run another storm' : 'Run the storm'));
      if (over) {
        const share = Math.round(M.results(T.run.s).runoffShare * 100);
        h += `<h3>What happened?</h3><p>${share < 1 ? 'Almost all of the rain soaked in.' : `${share}% of the rain ran off down the hill. The rest soaked in.`} The hill lost <b>${grams(last.r.hill)}</b> of soil.</p>`;
        if (prev) { const c = changed(prev, last); h += c.length === 1 ? fb('good', `<b>Fair test.</b> You only changed the ${VARS[c[0]][0].toLowerCase()}, so that is what caused the difference.`) : c.length ? fb('bad', `You changed ${c.length} things at once: ${c.map(k => VARS[k][0].toLowerCase()).join(' and ')}. <b>Which one made the difference?</b> You can’t tell. Change just one next time.`) : fb('info', 'You ran exactly the same storm, and got the same result. Now change one thing.'); }
      }
      h += `<h3>Three things to find out</h3>${KEYS.map(found).join('')}`;
      if (KEYS.every(fair)) h += '<div class="done"><h3>Well done: you ran three fair tests.</h3><p>Steep slopes, heavy rain and bare soil all make erosion worse. Next, use what you know to predict what will happen.</p></div>' + row(btn('data-mode="predict"', 'Next: predict and test'));
      if (T.log.length) h += `<h3>Your results</h3><div class="log"><table class="t"><tr><th>Storm</th>${KEYS.map(k => `<th>${VARS[k][0]}</th>`).join('')}<th>Soil lost</th></tr>${T.log.map((l, i) => `<tr><td>${i + 1}</td>${KEYS.map(k => `<td class="${i && l.v[k] !== T.log[i - 1].v[k] ? 'ch' : ''}">${l.v[k]}${VARS[k][1]}</td>`).join('')}<td><b>${grams(l.r.hill)}</b></td></tr>`).slice(-6).join('')}</table></div><p class="small muted">Yellow shows what changed since the storm before.</p>${row(btn('data-clear="1"', 'Clear my results', true))}`;
      return h;
    },
    input(el) { const k = el.id.slice(3); if (!VARS[k] || T.run.on) return; T.v[k] = +el.value; document.getElementById('out-' + k).textContent = el.value + VARS[k][1]; T.run.set(setup(T.v)); },
    click(d) {
      if (d.skip) return T.run.on && T.run.end();
      if (d.storm && !T.run.on) { const v = Object.assign({}, T.v); T.run.go(setup(v), r => T.log.push({ v, r })); }
      if (d.clear) { T.log = []; T.run.set(setup(T.v)); }
    },
  };

  // ---- 2. Predict and test ----------------------------------------------------------------------------------------------------------
  const half = D.view(0.6), Y = [66, 352];
  // Two trays, one above the other, with the bars beside them. The storms are worked out as they play.
  function pair(a, b, na, nb) {
    let s = null;
    const setup = () => { s = [M.create(a), M.create(b)]; };
    return { setup, draw(g, st) {
      D.begin(); if (!s || (s[0].tick > Math.ceil(st.p * M.TICKS))) setup(); const due = Math.round(st.p * M.TICKS); s.forEach((q, i) => { while (q.tick < due) M.step(q); half.draw(q, 10, Y[i]); S.text(i ? nb : na, 670, Y[i] + 44, 21, '#fff', 'left', 800); });
      if (st.over) { const r = s.map(M.results), max = Math.max(r[0].hill, r[1].hill); r.forEach((x, i) => budget(x, 670, Y[i] + 90, max)); }
      S.line([[20, 338], [980, 338]], 'rgba(255,255,255,.14)', 2);
    } };
  }
  const single = (set, extra) => { let s = null; return { setup() { s = M.create(set); }, draw(g, st) { D.begin(); const due = Math.round(st.p * M.TICKS); if (!s || s.tick > due) s = M.create(set); while (s.tick < due) M.step(s); big.draw(s, ...AT); if (st.over) extra(s); } }; };
  const round = (o, pic) => Object.assign(o, { secs: 8, setup: pic.setup, draw: pic.draw });
  const predict = window.Poe.predict({
    title: 'What did you find out?', next: ['Next: where does it drop?', 'river'],
    done: ['you tested five ideas about erosion', 'Fast water carries the most soil. Anything that <b>slows the water down</b>, or lets it <b>soak in</b>, protects the hill.'],
    rounds: [
      round({ title: 'Gentle or steep?', intro: 'Both hills are bare, and both get the same rain. Hill A has a slope of 10°. Hill B has a slope of 25°.', ask: 'which hill will lose more soil?', options: [['a', 'Hill A (gentle)'], ['b', 'Hill B (steep)'], ['same', 'About the same, because the rain is the same']], right: 'b',
        saw: 'The steep hill lost about twice as much soil, even though the same amount of rain fell.', whyAsk: 'why did the steep hill lose more?', whyRight: 'fast', because: 'Water speeds up more on a steep slope. Faster water has more energy, so it can pick up and carry more soil.', why: [['wet', 'More rain fell on it', 'Both hills got exactly the same rain.'], ['fast', 'The water ran faster'], ['soft', 'The soil was softer', 'Both hills are made of the same soil.']] }, pair({ slope: 10 }, { slope: 25 }, 'Hill A: 10°', 'Hill B: 25°')),
      round({ title: 'Quick storm or slow rain?', intro: 'Both hills get 60 mm of rain in total. Hill A gets it all in <b>1 hour</b>. Hill B gets it slowly, over <b>6 hours</b>. (Both are sped up here.)', ask: 'which hill will lose more soil?', options: [['a', 'Hill A (all in 1 hour)'], ['b', 'Hill B (over 6 hours)'], ['same', 'The same, because the total is the same']], right: 'a',
        saw: 'The quick storm took about twice as much soil. Look at how much deeper its grooves are.', whyAsk: 'the total rain was the same, so why was the quick storm worse?', whyRight: 'soak', because: 'Soil is like a sponge. Drip water on slowly and it soaks in. Tip a bucket on it and most of it runs off. More water running off at once means faster water, and more erosion.', why: [['soak', 'The rain fell faster than it could soak in, so more ran off'], ['more', 'More rain fell in the quick storm', 'Both hills got 60 mm.'], ['cold', 'Rain is heavier in a storm', 'A litre of water has the same mass however fast it falls.']] }, pair({ rain: 60, hours: 1 }, { rain: 60, hours: 6 }, 'Hill A: 60 mm in 1 hour', 'Hill B: 60 mm over 6 hours')),
      round({ title: 'Half covered in plants', intro: 'Hill A is bare. On Hill B, plants cover <b>half</b> of the soil. Everything else is the same.', ask: 'how much soil will Hill B lose, compared with Hill A?', options: [['same', 'About the same'], ['half', 'About half as much'], ['less', 'Much less than half as much']], right: 'less',
        saw: 'Hill B lost less than a quarter as much soil, with only half of it covered. The plants did more than you might expect.', whyAsk: 'how can half the cover stop much more than half the erosion?', whyRight: 'slow', because: 'Plants do several jobs at once. Leaves soften the rain, roots hold soil together, stems slow the water, and more rain soaks in. Slowed water also drops soil that it picked up further up the hill.', why: [['drink', 'The plants drank the rain during the storm', 'Plants take up water slowly, over days. A storm is far too quick.'], ['slow', 'Plants slow the water, hold the soil and help rain soak in, even for the bare patches nearby'], ['rain', 'Less rain fell on Hill B', 'Both hills got the same rain.']] }, pair({ cover: 0 }, { cover: 0.5 }, 'Hill A: bare', 'Hill B: half covered')),
      round({ title: 'Top or bottom?', intro: 'You have enough grass for <b>half</b> of each hill. On Hill A you plant the top half. On Hill B you plant the bottom half.', ask: 'which hill will lose less soil?', options: [['a', 'Hill A (grass at the top)'], ['b', 'Hill B (grass at the bottom)'], ['same', 'The same, because they have the same amount of grass']], right: 'b',
        saw: 'Hill B lost far less soil. Where you put the grass matters, not only how much you have.', whyAsk: 'why does grass work better at the bottom?', whyRight: 'catch', because: 'Water joins up and speeds up as it runs down, so the bottom of a bare hill is where it does the most damage. Grass there protects the soil <b>and</b> catches soil coming from above. The grass at the top had nothing above it to catch.', why: [['catch', 'It guards the place where the water is fastest, and catches soil from above'], ['grow', 'Grass grows better at the bottom', 'The grass is the same on both hills. Look at where the grooves are.'], ['rain', 'More rain falls at the top', 'Rain falls evenly on the whole hill.']] }, pair({ slope: 20, pattern: 'top' }, { slope: 20, pattern: 'bottom' }, 'Hill A: grass at the top', 'Hill B: grass at the bottom')),
      round({ title: 'Which grain goes furthest?', intro: 'One bare hill, one storm. The soil is a mixture of pebbles, sand and mud.', ask: 'which grains will travel the furthest from the hill?', options: [['pebble', 'Pebbles'], ['sand', 'Sand'], ['mud', 'Mud']], right: 'mud',
        saw: 'The pebbles stopped at the bottom of the hill. The sand got further, to the edge of the lake. The mud went furthest, and some is still floating in the water.', whyAsk: 'why does the mud go furthest?', whyRight: 'slow', because: 'Mud grains are so tiny that even slow water keeps them moving. They only settle when the water is almost still. Next, you can control the speed of the water yourself.', why: [['push', 'It is the heaviest, so it rolls the furthest', 'Mud grains are the lightest of the three.'], ['slow', 'It is the lightest, so even slow water can carry it'], ['dissolve', 'It dissolved in the water', 'Mud doesn’t dissolve. The grains are still there, which is why the water looks cloudy.']] },
      single({ slope: 20, rain: 80 }, s => { M.results(s).mid.forEach((x, g) => { const i = Math.round(x), to = spot(big, AT, i, 20, Math.max(s.h[20 * M.NX + i], i > M.SHORE ? M.LEVEL : 0)); D.chip(`most ${['pebbles', 'sand', 'mud'][g]}`, to[0] + 20, to[1] - 100 - (g % 2) * 45, { to, col: ['#59636e', '#8a6a1f', '#6b3f22'][g] }); }); })),
    ],
  });

  // ---- 3. Where does it drop? ------------------------------------------------------------------------------------------------------------
  const R = { speed: 150, goal: 0, note: null, asked: null, on: false, t: 0, bed: [], grains: [] };
  function resetRiver() { Object.assign(R, { speed: 150, goal: 0, note: null, asked: null, on: false, t: 0, bed: [] }); R.grains = Array.from({ length: 210 }, (_, i) => ({ g: i < 34 ? 0 : i < 110 ? 1 : 2, x: D.rnd(i) * 1000, u: D.rnd(i + 400), n: i, y: null })); }
  resetRiver();
  const SIZE = [11, 5, 2.6], TOPY = 170, BED = 560;
  // Where each grain sits once it has settled: pebbles in rows, then sand, then mud. It depends on what was already there.
  const place = (g, k) => { const perRow = [17, 38, 50][g], h = [30, 18, 14][g], r = Math.floor(k / perRow); return [((k % perRow) + 0.5 + (r % 2) * 0.5) * (1000 / perRow), h * (r + 0.5)]; };
  const LAYER = [60, 36, 28];
  const depthBelow = g => R.bed.filter(x => x < g || R.bed.indexOf(x) < R.bed.indexOf(g)).filter(x => x !== g).reduce((n, x) => n + LAYER[x], 0);
  const river = {
    draw(dt) {
      D.begin(); const c = S.ctx, up = M.carried(R.speed); if (R.on) { R.t += dt; if (R.t > 3.5) { R.on = false; judge(); S.render(); } }
      const w = c.createLinearGradient(0, TOPY, 0, BED); w.addColorStop(0, up[2] ? '#7f93a0' : '#4f9fc8'); w.addColorStop(1, up[2] ? '#6d6a5c' : '#2b6f98'); c.fillStyle = w; c.fillRect(0, TOPY, 1000, BED - TOPY);
      S.box(0, BED, 1000, 80, 0, '#3b2a1e'); const rush = Math.sqrt(R.speed / M.RIVER.max);
      if (R.speed) for (let i = 0; i < 26; i++) { const x = ((D.rnd(i + 900) * 1100 + S.clock * (20 + 620 * rush)) % 1160) - 80, y = TOPY + 12 + D.rnd(i + 950) * 250; S.line([[x, y], [x + 14 + 70 * rush, y]], 'rgba(255,255,255,.22)', 2); }
      R.bed.forEach(g => { const b = depthBelow(g); S.box(0, BED - b - LAYER[g], 1000, LAYER[g], 0, ['#5f666e', '#c99c52', '#6b4226'][g]); });
      const count = [0, 0, 0];
      R.grains.forEach(q => {
        const k = count[q.g]++, high = BED - depthBelow(q.g) - SIZE[q.g], range = [40, 170, 350][q.g] * (0.45 + 0.55 * rush), target = high - q.u * range - Math.abs(Math.sin(S.clock * (3 + q.u * 3) + q.n)) * [26, 24, 14][q.g] * rush;
        if (q.y === null) q.y = target;
        if (R.bed.includes(q.g) && !up[q.g]) { const [px, py] = place(q.g, k), ty = BED - depthBelow(q.g) - py; q.x += (px - q.x) * Math.min(1, dt * 2.2); q.y += (ty - q.y) * Math.min(1, dt * [3, 2.2, 1.3][q.g]); } else { q.x += dt * (20 + 520 * rush) * [0.6, 0.85, 1][q.g]; if (q.x > 1010) q.x -= 1020; q.y += (target - q.y) * Math.min(1, dt * 4); }
        S.dot(q.x, Math.max(TOPY + 8, q.y), SIZE[q.g], D.GCOL[q.g]);
      });
      S.line([[0, TOPY], [1000, TOPY]], 'rgba(255,255,255,.5)', 3); title('A river, seen from the side'); const L = 60 + 330 * rush;
      S.text(`Speed: ${R.speed} cm each second`, 24, 78, 22, '#fff', 'left', 700); if (R.speed) { S.line([[24, 118], [24 + L, 118]], GOLD, 8); S.line([[24 + L - 14, 104], [24 + L + 4, 118], [24 + L - 14, 132]], GOLD, 8); }
      if (S.on('labels')) R.bed.forEach(g => D.chip(R.goal > 2 ? ['pebbles: conglomerate', 'sand: sandstone', 'mud: shale'][g] : ['pebbles', 'sand', 'mud'][g], 900, BED - depthBelow(g) - LAYER[g] / 2, { size: 15 }));
    },
    side() {
      if (R.goal > 2) {
        const q = [['speed', 'The river got faster and faster', 'Fast water moves pebbles, so pebbles would be the last layer on top.'], ['slow', 'The river slowed down bit by bit', ''], ['same', 'The river stayed at the same speed', 'At one speed, the same grains would keep dropping, so you wouldn’t get different layers.']];
        let h = '<h2>Read the rock</h2><p>Your layers are buried, squashed and glued together. Millions of years later, they are <b>sedimentary rock</b>:</p><ul><li>pebbles become <b>conglomerate</b></li><li>sand becomes <b>sandstone</b></li><li>mud becomes <b>shale</b></li></ul><p>A geologist finds conglomerate at the bottom, sandstone above it, and shale on top.</p><h3>What happened to the river that made them?</h3>' + chips('rock', R.asked, q.map(x => [x[0], x[1]]), { stack: true });
        if (R.asked === 'slow') h += fb('good', 'Yes. The oldest layer is at the bottom. Pebbles dropped first, while the river was fast, and mud dropped last, when it was almost still. <b>The rock is a record of the water.</b>') + S.finished('you can read a river from its rocks', 'The bigger the grains in a sedimentary rock, the faster the water that carried them.') + row(btn('data-mode="protect"', 'Next: protect the creek'));
        else if (R.asked) h += fb('bad', q.find(x => x[0] === R.asked)[2] + ' Try again.');
        return h;
      }
      const g = M.GOALS[R.goal];
      let h = `<p class="small muted">Goal ${R.goal + 1} of 3</p><h2>Where does it drop?</h2><p>This river is carrying pebbles, sand and mud. As it reaches flat land, it slows down. You control the speed.</p>${KEY}<h3>${g.ask}.</h3>`;
      h += `<label class="slide">Speed of the water<output id="out-speed">${R.speed} cm/s</output><input type="range" id="in-speed" min="0" max="8" step="1" value="${SPEEDS.indexOf(R.speed)}" ${R.on ? 'disabled' : ''}><span class="ends"><span>still</span><span>flood</span></span></label><p class="small muted">For scale: a slow walk is about 100 cm/s.</p>`;
      h += row(btn('data-flow="1"', R.on ? 'Watch the river…' : 'Let it flow', false, R.on));
      if (R.note && !R.on) h += fb(R.note[0], R.note[1]) + (R.note[2] ? row(btn('data-nextgoal="1"', R.goal < 2 ? 'Next goal' : 'Read the layers')) : '');
      return h;
    },
    input(el) { if (el.id !== 'in-speed') return; R.speed = SPEEDS[+el.value]; R.note = null; document.getElementById('out-speed').textContent = R.speed + ' cm/s'; const up = M.carried(R.speed); R.bed = R.bed.filter(g => !up[g]); },
    click(d) {
      if (d.flow && !R.on) { R.on = true; R.t = 0; R.note = null; const up = M.carried(R.speed); [0, 1, 2].forEach(g => { if (!up[g] && !R.bed.includes(g)) R.bed.push(g); }); }
      if (d.nextgoal) { R.goal++; R.note = null; } if (d.rock) R.asked = d.rock; if (d.again) resetRiver();
    },
  };
  const SPEEDS = [0, 2, 5, 15, 30, 60, 90, 150, 200];
  function judge() {
    const g = M.GOALS[R.goal], up = M.carried(R.speed), names = ['pebbles', 'sand', 'mud'], down = names.filter((_, i) => !up[i]), list = a => (a.length > 2 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join(' and '));
    if (M.meets(g, R.speed)) { R.note = ['good', ['The pebbles dropped. They are the heaviest, so they need the fastest water. This is what happens where a steep river comes out of the mountains.', 'The sand dropped on top of the pebbles, and the mud kept going. This is how sandy river beds and beaches form.', 'It took almost still water, but the mud settled at last. This is what happens in lakes and in the deep sea.'][R.goal], true]; return; }
    const tooFast = g.want.some((w, i) => w && up[i]); R.note = ['bad', `${down.length ? `The ${list(down)} dropped.` : 'Nothing dropped. The water is fast enough to carry everything.'} ${tooFast ? 'The water is still too <b>fast</b> for this goal.' : 'The water is too <b>slow</b> for this goal. Speed it up to pick some grains up again.'}`, false];
  }

  // ---- 4. Protect the creek ------------------------------------------------------------------------------------------------------------------
  const STORY = {
    farm: ['A farmer ploughs this hill, and every storm turns the creek brown. The farmer needs <b>half of the hill</b> for crops. You can plant grass on the other half.', 'Grass at the bottom, or in strips across the hill, catches soil before it reaches the creek. Strips <b>down</b> the hill leave bare paths for the water to race along. Many Australian farmers plant crops in strips across the slope for this reason.'],
    site: ['Houses are being built here. The ground will be dug up all year, so nothing can grow. You can use <b>soil banks</b> across the hill, and a <b>pond</b> at the bottom that traps dirty water.', 'Banks break one long slope into short ones, so the water never gets fast. A pond catches pebbles and sand, but a lot of the mud floats straight through. It is easier to <b>keep soil on the hill</b> than to catch it later.'],
    fire: ['A bushfire burnt all of the plants on this steep hill, and a huge storm is coming. There is only enough straw and grass seed to cover <b>half</b> of the hill, and you can add soil banks or a pond.', 'You combined ways to slow the water with ways to hold the soil. After real bushfires, crews do the same: they spread straw, lay logs across slopes, and let plants grow back.'],
  };
  const P = { i: M.clamp(Math.round(num('mission', 1, 3, 1)), 1, 3) - 1, won: {}, run: runner() };
  const mission = () => M.MISSIONS[P.i], planSetup = () => ({ slope: mission().slope, rain: mission().rain, pattern: P.plan.pattern, banks: P.plan.banks, pond: P.plan.pond });
  function loadMission(i) { Object.assign(P, { i, plan: { pattern: 'none', banks: 0, pond: false }, res: null, log: [] }); P.run.set(planSetup()); }
  loadMission(P.i);
  const edit = o => { Object.assign(P.plan, o); P.res = null; P.run.set(planSetup()); }, money = n => (n ? `$${n}000` : '$0');
  const planName = p => [p.pattern === 'none' ? '' : 'grass: ' + M.PATTERNS[p.pattern].name.toLowerCase(), p.banks ? `${p.banks} bank${p.banks > 1 ? 's' : ''}` : '', p.pond ? 'pond' : ''].filter(Boolean).join(' + ') || 'nothing';
  const protect = {
    draw(dt) {
      D.begin(); P.run.tick(dt); big.draw(P.run.s, ...AT); const m = mission(); title(m.name);
      if (S.on('labels') && !P.run.s.over) { const s = P.run.s, to = spot(big, AT, 102, 24, M.LEVEL); D.chip('creek', to[0] + 20, to[1] - 80, { to }); if (P.plan.pond) { const q = spot(big, AT, M.POND[0] + 4, 24, M.POND[2]); D.chip('pond', q[0] + 10, q[1] - 90, { to: q }); } s.banks.slice(0, 1).forEach(x => { const q = spot(big, AT, x + 1, 24, s.h[24 * M.NX + x + 1]); D.chip('soil bank', q[0] + 60, q[1] - 90, { to: q }); }); }
      if (P.res) { const max = Math.max(m.goal * 2.5, P.res.creek), x = 660, w = 300, gx = x + w * m.goal / max; D.bars([['Soil in the creek', P.res.creek, P.res.creek <= m.goal ? '#58c27d' : '#ff8a65']], x, 80, w, max); S.line([[gx, 91], [gx, 118]], '#fff', 3); S.text(`goal: under ${m.goal} g`, Math.min(gx, 880), 134, 16, '#fff', 'center', 700); }
    },
    side() {
      const m = mission(), c = M.cost(P.plan), over = c > m.budget, on = P.run.on, won = P.res && P.res.creek <= m.goal;
      let h = `<h2>Protect the creek</h2>${chips('mission', P.i, M.MISSIONS.map((z, i) => [i, `${P.won[i] ? '✓ ' : ''}${z.name}`]), { off: on })}<p>${STORY[m.key][0]}</p><p><b>Your goal:</b> less than <b>${m.goal} g</b> of soil in the creek, for <b>${money(m.budget)}</b> or less. The slope is ${m.slope}°, and the storm drops ${m.rain} mm of rain.</p>`;
      if (m.patterns.length > 1) h += `<h3>Grass on half of the hill (${money(M.COST.half)})</h3>${chips('pattern', P.plan.pattern, m.patterns.map(k => [k, k === 'none' ? 'No grass' : M.PATTERNS[k].name]), { off: on })}`;
      if (m.banks) h += `<h3>Soil banks (${money(M.COST.bank)} each)</h3>${chips('banks', P.plan.banks, [0, 1, 2, 3].map(n => [n, n]), { off: on })}`;
      if (m.pond) h += `<h3>Pond at the bottom (${money(M.COST.pond)})</h3>${chips('pond', P.plan.pond, [[false, 'No pond'], [true, 'Pond']], { off: on })}`;
      h += `<p>Cost: <b>${money(c)}</b> of ${money(m.budget)}</p>`; if (over) h += fb('bad', 'That is over your budget. Take something out.');
      if (on) return h + row(btn('data-skip="1"', 'Skip to the end', true));
      h += row(btn('data-test="1"', 'Test it in a storm', false, over));
      if (P.res) {
        h += fb(won ? 'good' : 'bad', won ? `It worked: only ${grams(P.res.creek)} reached the creek. ${STORY[m.key][1]}` : `${grams(P.res.creek)} reached the creek, and the goal is under ${m.goal} g. ${c === 0 ? 'Now you know how bad it is with no protection. What could slow the water down?' : tip()}`);
        if (won) h += M.MISSIONS.every((_, i) => P.won[i]) ? '<div class="done"><h3>Well done: you protected all three creeks.</h3><p>Slow the water, hold the soil, and act high on the hill instead of cleaning up at the bottom.</p></div>' + row(btn('data-mode="real"', 'Next: real places')) : row(btn(`data-mission="${M.MISSIONS.findIndex((_, i) => !P.won[i])}"`, 'Next mission'));
      }
      if (P.log.length) h += `<h3>What you have tried</h3><table class="t"><tr><th>Plan</th><th>Cost</th><th>In the creek</th></tr>${P.log.slice(-6).map(l => `<tr><td>${l.name}</td><td>${money(l.cost)}</td><td><b>${grams(l.creek)}</b>${l.creek <= m.goal ? ' ✓' : ''}</td></tr>`).join('')}</table>`;
      return h;
    },
    click(d) {
      if (d.skip) return P.run.on && P.run.end(); if (P.run.on) return;
      if (d.mission !== undefined) loadMission(+d.mission); if (d.pattern) edit({ pattern: d.pattern }); if (d.banks !== undefined) edit({ banks: +d.banks }); if (d.pond) edit({ pond: d.pond === 'true' });
      if (d.test && M.cost(P.plan) <= mission().budget) { const name = planName(P.plan), cost = M.cost(P.plan); P.res = null; P.run.go(planSetup(), r => { P.res = r; if (r.creek <= mission().goal) P.won[P.i] = true; P.log = P.log.filter(l => l.name !== name).concat({ name, cost, creek: r.creek }); }); }
    },
  };
  function tip() {
    const p = P.plan; if (p.pattern === 'top') return 'The grass held the soil at the top, but look at the bare half below it. Where is the water fastest?'; if (p.pattern === 'down') return 'Look at the bare paths between the strips. The water ran straight down them. How could you block its way?';
    if (p.pond && !p.banks && p.pattern === 'none') return 'The pond caught pebbles and sand, but the mud floated through. Could you stop the soil leaving the hill in the first place?'; if (p.banks === 1) return 'One bank helped, but the water still had room to speed up. What else could you add?'; return 'That helped, but not enough. What else could slow the water down?';
  }

  // ---- 5. Real places ----------------------------------------------------------------------------------------------------------------------------
  // The picture is only labelled once the question is answered. after: a different hill to show then.
  const pic = (set, fn, after) => { const made = {}; return (g, st) => { D.begin(); const k = st.ok && after ? 'after' : 'set', s = made[k] = made[k] || M.run(k === 'after' ? after : set); big.draw(s, ...AT, { noCloud: true }); if (st.ok && S.on('labels')) fn(s); }; };
  const point = (s, t, i, dx, dy) => { const to = spot(big, AT, i, 24, Math.max(s.h[24 * M.NX + i], i > M.SHORE ? M.LEVEL : 0)); D.chip(t, to[0] + dx, to[1] + dy, { to }); };
  const plots = (g, st) => {
    D.begin(); S.text('One 54 mm storm on three real plots, near Ipswich in Queensland', 500, 78, 20, '#cfe0ee', 'center', 650);
    M.MORT.plots.forEach(([cover, , lost], i) => {
      const x = 60 + i * 310; S.box(x, 120, 260, 460, 14, 'rgba(255,255,255,.05)'); S.box(x + 20, 140, 220, 150, 8, '#7b4d2d'); const r = M.random(9 + i);
      for (let k = 0; k < cover * 4; k++) { const a = x + 28 + r() * 204, b = 158 + r() * 124; S.line([[a, b], [a - 3, b - 12]], '#5fb04a', 2.4); S.line([[a, b], [a + 4, b - 11]], '#86cc5c', 2.4); }
      S.text(`${cover}% covered`, x + 130, 320, 24, '#fff', 'center', 800); const show = i < 2 || st.ok, h = Math.max(3, lost / 22 * 170);
      S.box(x + 85, 545 - (show ? h : 0), 90, show ? h : 0, 4, '#e0793a'); S.line([[x + 40, 546], [x + 220, 546]], '#9fb4c6', 2); S.text(show ? `${lost} tonnes` : '?', x + 130, show ? 545 - h - 18 : 470, show ? 21 : 70, show ? '#ffd9b8' : GOLD, 'center', 800); S.text('soil lost from each hectare', x + 130, 564, 14, '#9fb4c6');
    });
  };
  const rockface = (g, st) => {
    D.begin(); const c = S.ctx, wide = 6 + 26 * D.ease((Math.sin(S.clock * 0.8) + 1) / 2); S.box(0, 520, 1000, 120, 0, '#3f4a3a'); c.fillStyle = '#8b929b'; c.beginPath(); [[180, 530], [230, 250], [380, 150], [500 - wide, 140], [505, 420], [470, 530]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.fill(); c.fillStyle = '#7a818a'; c.beginPath(); [[470, 530], [505, 420], [500 + wide, 140], [660, 170], [790, 300], [830, 530]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.fill();
    c.fillStyle = 'rgba(205,238,255,.92)'; c.beginPath(); [[500 - wide, 142], [500 + wide, 142], [505, 420]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.fill(); for (let i = 0; i < 16; i++) S.dot(300 + D.rnd(i) * 420, 536 + D.rnd(i + 9) * 40, 5 + D.rnd(i + 5) * 10, '#9aa1a9'); if (S.on('labels')) { D.chip('ice', 620, 90, { to: [502, 170] }); D.chip('broken pieces', 820, 590, { to: [640, 555] }); }
  };
  const real = window.Poe.cases({
    title: 'Real places', word: 'Place', next: null, done: ['you explained real landscapes', 'You can see all of this outside your classroom. After the next heavy rain, look for brown water in the gutter, and little fans of sand where the water slowed down.'],
    list: [
      { title: 'A real storm in Queensland', story: 'Scientists measured the soil lost from three plots on the same hill in the same storm. The plot with 69% cover lost 0.3 tonnes from each hectare (a bit bigger than a football field). The last plot was almost bare, with 6% cover.', ask: 'How much soil do you think the almost bare plot lost?', fixed: true, draw: plots, options: [['About 0.6 tonnes, twice as much', 'It was far more than that. Remember how much worse the bare hill was in your tests.'], ['About 3 tonnes, ten times as much', 'That is a good jump, but the real answer is even bigger.'], ['About 22 tonnes, more than 70 times as much', 'It lost 22 tonnes, about as heavy as four elephants. And 70% of the rain ran off it. Keeping about 70% of the ground covered is the usual advice for farmers in NSW.', true]] },
      { title: 'Ice in a crack', story: 'High in the Snowy Mountains, water gets into a crack in a rock. It freezes, expands and splits the rock. The pieces are lying right beside it.', ask: 'Which process is this?', draw: rockface, options: [['Weathering', 'The rock broke, but the pieces haven’t gone anywhere yet. When a storm carries them away, that will be erosion.', true], ['Erosion', 'Erosion means that the pieces are carried away. These ones are still lying beside the rock.'], ['Deposition', 'Deposition means that moving water, wind or ice drops something it was carrying.']] },
      { title: 'Where a river meets the sea', story: 'Where some rivers reach the sea, they build a fan of new, flat land called a <b>delta</b>. It is made of sand and mud.', ask: 'Why does the land build up there?', draw: pic({ slope: 25, rain: 100 }, s => { point(s, 'sand builds up at the edge', 92, 20, -100); point(s, 'the water slows down', 79, -60, -170); }), options: [['The sea pushes sand up the river', 'Waves can move sand around, but most of a delta comes from the land.'], ['The river slows down, so it drops what it was carrying', 'Still water can’t carry sand, so the sand drops first and the mud drops further out. This is deposition.', true], ['The river gets faster and digs up the sea floor', 'Rivers slow down when they meet the sea.']] },
      { title: 'Mud and the reef', story: 'After big storms, rivers in Queensland carry soil from bare hills and gullies out towards the Great Barrier Reef.', ask: 'Which grains can travel far enough to reach sea grass and coral?', draw: pic({ slope: 20, rain: 100 }, s => { point(s, 'pebbles stop here', 73, -20, -170); point(s, 'sand stops here', 92, -20, -115); point(s, 'mud keeps going', 112, -10, -75); }), options: [['Pebbles', 'Pebbles drop as soon as the water slows down, long before the sea.'], ['Sand', 'Most of the sand drops where the river reaches the sea.'], ['Fine mud', 'Fine mud can float for a long time and travel a long way. It makes the water cloudy, so sea grass and coral get less light, and it can smother them. Farmers help the reef by keeping plants on the ground upstream.', true]] },
      { title: 'A small creek in a huge valley', story: 'In the Blue Mountains, small creeks run at the bottom of very deep sandstone valleys.', ask: 'How could a small creek help to carve such a big valley?', draw: pic({ slope: 30, rain: 100, seed: 9 }, s => point(s, 'one storm cut these', 45, 60, -110)), options: [['There was one enormous flood', 'Floods help, but one flood can’t cut through hundreds of metres of solid rock.'], ['It wore away a tiny bit at a time, over millions of years', 'Weathering loosens a little rock, and the creek carries it away, again and again. Small changes add up over a very long time.', true], ['The creek dissolved the sandstone in a few years', 'Sandstone is mostly quartz, which hardly dissolves at all.']] },
      { title: 'Cows by the creek', story: 'A creek bank is bare and crumbling because cows walk down it to drink. Every flood takes away more soil.', ask: 'What is the best way to fix it for the long term?', draw: pic({ slope: 20, rain: 70 }, s => point(s, 'plants beside the water', 58, 40, -130), { slope: 20, rain: 70, pattern: 'bottom' }), options: [['Dig the mud out of the creek every year', 'That cleans up after the problem, but the bank will keep washing away.'], ['Make the bank steeper, so cows can’t climb it', 'You have tested that. Steeper soil erodes faster.'], ['Fence the bank, plant it, and give the cows a water trough', 'Roots hold the bank, stems slow the water, and the cows still get a drink. It fixes the cause.', true]] },
    ],
  });

  window.addEventListener('DOMContentLoaded', () => {
    S.start({ modes: { start: window.Lesson.tab(intro, ['Run a storm', 'data-mode="table"']), table, predict, river, protect, real, soil: window.SoilTab } });
  });
})();
