// Rock Cycle Lab. The page: walkthrough, change a rock, predict and test, rock detective, journeys.
(function () {
  'use strict';
  const M = window.RockModel, D = window.RockDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', labels = () => S.on('labels'), numbers = () => S.on('numbers');
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const low = k => M.ROCKS[k].name.toLowerCase(), a = k => (/^[aeiou]/i.test(M.ROCKS[k].name) ? 'an ' : 'a ') + low(k);
  const SECS = { weather: 2.4, beach: 2.4, sea: 2.8, bury: 2.8, squeeze: 3, melt: 2.6, slow: 3, erupt: 3, lift: 2.4 };

  // ---- a rock that can be changed, shared by Change a rock and Journeys -------------------------------------------------------
  const newRock = s => ({ s, was: null, tool: null, p: 1, on: false, msg: null, steps: [], years: 0, back: [] });
  function act(R, tool) {
    if (R.on) return null; const r = M.apply(tool, R.s);
    if (!r.ok) { R.msg = { ok: false, tool, note: r.note }; return r; }
    R.back.push({ s: R.s, steps: [...R.steps], years: R.years }); R.steps.push([tool, r.s.k]); R.years += M.YEARS[tool];
    Object.assign(R, { was: R.s, s: r.s, tool, p: 0, on: true, msg: { ok: true, tool, note: r.note } }); return r;
  }
  const tick = (R, dt, after) => { if (!R.on) return; R.p = Math.min(1, R.p + dt / (calm ? 0.4 : SECS[R.tool])); if (R.p >= 1) { R.on = false; if (after) after(); S.render(); } };
  const typeTag = k => { const t = M.type(k); return t === 'ig' || t === 'sed' || t === 'met' ? `${M.TYPES[t]} rock` : t === 'loose' ? 'Sediment' : 'Melted rock'; };
  // The whole picture: land on the left, close-up at the top right, map at the bottom right.
  function world(R, o) {
    o = o || {}; D.start(); const p = R.p, from = R.on ? R.was : R.s, to = R.s, t = R.on ? R.tool : null, hump = Math.sin(Math.PI * D.clamp(p));
    D.scene({ hot: t === 'erupt' ? D.clamp(3 * Math.min(p, 1 - p)) : 0, rain: t === 'weather' ? hump * 1.6 : 0, rx: from.at === 'vent' ? 150 : 250, labels: labels(), numbers: numbers() });
    const path = t ? D.route(t, from.at, to.at) : null, xy = path ? D.alongPath(path, D.ease(p)) : D.SPOT[to.at], key = D.keyOf(t && p < 0.5 ? from : to);
    if (t === 'bury') D.alpha(hump, () => { for (let i = 0; i < 3; i++) D.rect(xy[0] - 62, xy[1] - 52 - i * 15, 124, 11, 5, ['#d8b06a', '#b98a4e', '#97704a'][i]); });
    D.piece(xy[0], xy[1], 25, key);
    const quick = t === 'erupt', q = t ? D.clamp(quick ? (p - 0.72) / 0.12 : (p - 0.12) / 0.8) : 1;
    D.lens(782, 176, 130, t ? from : to, { to: t ? to : null, p: q, press: t === 'squeeze' ? hump * 1.4 : 0, heat: t === 'squeeze' ? hump * 0.8 : 0, load: t === 'bury' ? hump * 1.4 : 0 });
    const k = t && q < 0.6 ? from.k : to.k; S.text(M.ROCKS[k].name, 782, 334, 27, '#fff', 'center', 800); S.text(typeTag(k), 782, 362, 19, D.TCOL[M.type(k)], 'center', 750);
    if (numbers()) { D.chip('Time so far: ' + M.ago(R.years), 782, 24, 'rgba(8,18,30,.8)', 17); }
    if (o.goal) { D.lens(948, 60, 42, o.goal, { slot: 2, ring: GOLD }); S.text('Goal', 950, 120, 18, GOLD, 'center', 800); }
    D.map(o.found || [], M.type(k), t && o.fresh, p);
  }
  const tools = (R, off) => `<div class="tools">${M.TOOLS.map(([k, l]) => `<button type="button" class="tool" data-do="${k}" ${R.on || off ? 'disabled' : ''}>${l}</button>`).join('')}</div>`;
  const msg = R => (R.on ? fb('info', `<b>${M.toolName(R.tool)}…</b> This takes ${M.TIME[R.tool]}.`) : R.msg ? fb(R.msg.ok ? 'good' : 'bad', (R.msg.ok ? '' : '<b>Nothing changed.</b> ') + R.msg.note) : '');
  const rockCard = s => `<p class="now"><b>${M.ROCKS[s.k].name}</b> <span class="tag ${M.type(s)}">${typeTag(s.k)}</span><br><span class="small">${M.ROCKS[s.k].look} ${{ top: 'It is at the surface.', vent: 'It is at the surface, beside the volcano.', beach: 'It is on a beach.', sea: 'It is on the sea floor.', under: 'It is buried.', deep: 'It is deep underground.', pluton: 'It is deep underground.', chamber: 'It is deep underground.' }[s.at]}</span></p>`;

  // ---- Start here ------------------------------------------------------------------------------------------------------------
  const intro = [
    { t: 'Rocks don’t last forever', p: '<p>Rocks seem as if they never change. They do, but <b>very</b> slowly. Old rocks are broken, buried, squeezed and melted, and new rocks are made from them.</p><p>You can do the same thing with a bar of chocolate:</p><ul><li><b>Grate</b> it into bits.</li><li><b>Press</b> the bits together.</li><li><b>Warm and squash</b> it, but don’t melt it.</li><li><b>Melt</b> it, then let it set.</li></ul><p>It is still chocolate each time. It just looks different.</p>',
      fig: (g, t) => { D.start(); [['Grate it', 'like weathering', 260, 190], ['Press it together', 'like sedimentary rock', 740, 190], ['Warm and squash it', 'like metamorphic rock', 260, 470], ['Melt it, then let it set', 'like igneous rock', 740, 470]].forEach(([l, m, x, y], i) => { D.rect(x - 210, y - 130, 420, 250, 16, 'rgba(255,255,255,.07)'); D.choc(i, x, y - 24, 92, t); g.text(l, x, y + 58, 26, '#fff', 'center', 800); g.text(m, x, y + 92, 21, GOLD, 'center', 650); }); } },
    { t: 'Three families of rock', p: '<p>Rocks are sorted by <b>how they formed</b>. Look closely and you can see the clues.</p><ul><li><b>Igneous</b>: melted rock cooled and set. Look for <b>locked crystals</b>, like jigsaw pieces.</li><li><b>Sedimentary</b>: bits were squashed and glued. Look for <b>grains, layers or shells</b>.</li><li><b>Metamorphic</b>: heat and pressure changed a <b>solid</b> rock. Look for <b>stripes, sheets or sparkly crystals</b>.</li></ul>',
      fig: g => { D.start(); g.text('Up close', 500, 60, 30, GOLD, 'center', 800); [['granite', 'A', 180], ['sandstone', 'B', 500], ['gneiss', 'C', 820]].forEach(([k, l, x], i) => { D.lens(x, 270, 138, k, { slot: i }); g.text(l, x, 450, 34, '#fff', 'center', 800); }); g.text('Which one is made of bits that were glued together?', 500, 530, 25, '#cfe0ec'); },
      ask: ['Which rock is sedimentary?', ['Rock A', 'Rock B', 'Rock C'], 1, 'Rock B is sandstone. You can see rounded grains, with glue between them. A is igneous (granite) and C is metamorphic (gneiss).'] },
    { t: 'It matters where the rock is', p: '<p>This is a slice through the land, like a slice of cake. Different things happen in different places.</p><ul><li><b>At the surface</b> it is cool. Rain, ice and wind break rocks.</li><li><b>Underground</b> it gets hotter as you go down. The weight of the rock above presses hard.</li></ul>',
      fig: (g, t) => { D.start(); D.scene({ labels: true }); D.piece(...D.alongPath([D.SPOT.top, [310, 330], D.SPOT.deep], D.ease((t % 7) / 3.5 - 0.3)), 25, 'granite'); [['Surface', 'cool, with wind and rain', 150, '#9bdcff'], ['A few km down', 'warm and squashed', 340, GOLD], ['20 km down', 'hot, with huge pressure', 480, '#c9a4ff'], ['Magma', 'so hot that rock melts', 585, '#ff9a5a']].forEach(([l, m, y, col]) => { g.text(l, 780, y - 14, 27, col, 'center', 800); g.text(m, 780, y + 18, 21, '#fff', 'center', 600); }); },
      ask: ['You want rain and ice to break up a rock. Where must the rock be?', ['Deep underground', 'At the surface', 'In the magma'], 1, 'There is no rain or ice deep underground. A buried rock has to come up first.'] },
    { t: 'Your turn to be the Earth', p: '<p>You will have nine things that you can do to a rock. Some will work and some won’t, and it is fine to try them all. When one doesn’t work, find out why.</p><p>Each change that you discover adds an <b>arrow</b> to your map of the rock cycle.</p><p>In real life, most of these changes take <b>thousands to millions of years</b>. Here they take a few seconds.</p>',
      fig: (g, t) => { const seq = [['weather', { k: 'granite', at: 'top' }], ['beach'], ['bury']], n = Math.floor(t / 3.2) % 4; let s = seq[0][1], was = s; const got = []; for (let i = 0; i <= Math.min(n, 2); i++) { was = s; const r = M.apply(seq[i][0], s); s = r.s; if (r.arrow) got.push(r.arrow); } const tool = seq[Math.min(n, 2)][0]; world({ s, was, tool, p: n > 2 ? 1 : Math.min(1, (t % 3.2) / 2.6), on: n < 3 && (t % 3.2) < 2.6, years: 0 }, { found: got, fresh: M.apply(tool, was).arrow }); } },
  ];

  // ---- 1. Change a rock --------------------------------------------------------------------------------------------------------
  const STARTS = ['granite', 'basalt', 'sandstone', 'limestone', 'slate'], X = { found: [], rocks: [], big: null, hint: null, fresh: null };
  const loadX = k => { X.R = newRock({ k, at: 'top' }); X.k = k; X.hint = null; X.fresh = null; if (!X.rocks.includes(k)) X.rocks.push(k); };
  loadX(M.SOLIDS.includes(url.get('rock')) ? url.get('rock') : 'granite');
  const exploreMode = {
    draw(dt) { tick(X.R, dt); world(X.R, { found: X.found, fresh: X.fresh }); },
    side() {
      const n = X.found.length, all = M.ARROWS.length;
      let h = `<h2>Change a rock</h2>${n ? '' : '<p>What can your rock turn into? Try things and see. Can you find all 12 arrows of the rock cycle?</p>'}${rockCard(X.R.on ? X.R.was : X.R.s)}<h3>What will you do to it?</h3>${tools(X.R)}${msg(X.R)}`;
      if (X.hint && !X.R.on) h += fb('info', X.hint);
      h += `<div class="meter" role="img" aria-label="${n} of ${all} arrows found"><span style="width:${100 * n / all}%"></span></div><p class="small"><b>Arrows found: ${n} of ${all}.</b> Rocks made or used: ${X.rocks.length} of ${M.SOLIDS.length}.</p>`;
      h += row(n < all ? btn('data-hint="1"', 'Give me a hint', true, X.R.on) : '', btn('data-undo="1"', 'Undo', true, X.R.on || !X.R.back.length)) + `<h3>Start with another rock</h3>${chips('rock', X.R.steps.length ? '' : X.k, STARTS.map(k => [k, M.ROCKS[k].name]), { off: X.R.on })}`;
      if (n >= 8 && !X.R.on) {
        h += `<h3>${n === all ? 'You found every arrow!' : 'You have found most of the arrows.'} Look at your map. Where does the rock cycle start?</h3>${chips('big', X.big, [['mag', 'With magma'], ['loose', 'With sediment'], ['none', 'Nowhere. You can start anywhere, and take many paths']], { stack: true })}`;
        if (X.big && X.big !== 'none') h += fb('bad', `Look at the arrows that point <b>into</b> ${X.big === 'mag' ? 'magma' : 'sediment'}. It had to be made from something else first.`);
        if (X.big === 'none') h += S.finished('you mapped the rock cycle', `It isn’t one simple loop. Any type of rock can turn into any other type. ${n < all ? 'You can keep looking for the last arrows, or move on.' : ''}`) + row(btn('data-mode="predict"', 'Next: predict and test'));
      }
      return h;
    },
    click(d) {
      if (d.do) { X.hint = null; X.fresh = null; const r = act(X.R, d.do); if (r && r.ok) { X.fresh = r.arrow; if (r.arrow && !X.found.includes(r.arrow)) X.found.push(r.arrow); if (M.solid(r.s) && !X.rocks.includes(r.s.k)) X.rocks.push(r.s.k); } }
      if (d.rock) loadX(d.rock); if (d.big) X.big = d.big; if (d.undo) undo(X.R);
      if (d.hint) { X.R.msg = null; const p = M.findArrow(X.R.s, X.found); X.hint = p.length === 1 ? `There is a new arrow one step away. Try “${M.toolName(p[0])}”.` : `The nearest new arrow is ${p.length} steps away. First, try “${M.toolName(p[0])}”.`; }
      if (d.again) { X.found = []; X.rocks = []; X.big = null; loadX('granite'); }
    },
  };
  function undo(R) { const b = R.back.pop(); if (b) Object.assign(R, b, { msg: null, on: false, p: 1 }); }

  // ---- 2. Predict and test ---------------------------------------------------------------------------------------------------------
  const two = (g, L, R) => { D.start(); [[260, L, 3], [740, R, 4]].forEach(([x, o, slot]) => { D.lens(x, 270, 165, o.from, Object.assign({ slot }, o)); g.text(o.name, x, 74, 25, '#fff', 'center', 800); g.text(o.under, x, 490, 23, GOLD, 'center', 700); if (o.more) g.text(o.more, x, 526, 21, '#cfe0ec', 'center', 600); }); };
  // Play a list of processes from a starting rock.
  function play(s0, list, p) { let s = s0, was = s0, years = 0; const got = [], q = p * list.length, n = Math.min(list.length - 1, Math.floor(q)); for (let i = 0; i <= n; i++) { was = s; const r = M.apply(list[i], s); s = r.s; if (r.arrow) got.push(r.arrow); if (i < n || p >= 1) years += M.YEARS[list[i]]; } const f = p >= 1 ? 1 : Math.min(1, (q - n) * 1.15); if (p <= 0) return world(Object.assign(newRock(s0)), {}); world({ s, was, tool: list[n], p: f, on: f < 1, years }, { found: got, fresh: M.apply(list[n], was).arrow }); }
  const rounds = [
    { title: 'Fast or slow?', intro: 'Take two drops of the same magma. One cools slowly, deep underground. The other pours out of a volcano and cools in the air.', ask: 'which one will grow bigger crystals?', options: [['slow', 'The one that cools slowly'], ['fast', 'The one that cools quickly'], ['same', 'Both the same']], right: 'slow', go: 'Let them cool', secs: 8,
      draw: (g, s) => two(g, { from: 'dark', to: 'gabbro', p: s.p * 1.02, name: 'Deep underground', under: s.over ? 'Gabbro' : 'Cooling slowly…', more: s.p ? `${Math.round(s.p * 10) * 100 || 1} 000 years`.replace('1000 000', '1 million') : '' }, { from: 'dark', to: 'basalt', p: s.p / 0.12, name: 'In the air', under: s.p > 0.12 ? 'Basalt' : 'Cooling quickly…', more: s.p > 0.12 ? 'Solid after a few days' : '' }),
      saw: 'The slow one grew big crystals. The fast one set almost at once, and its crystals are tiny.', whyAsk: 'why does slow cooling make big crystals?', why: [['time', 'The crystals have more time to grow'], ['hot', 'It was a hotter magma', 'Both drops came from the same magma.'], ['heavy', 'The rock above squashes them bigger', 'Squashing doesn’t make these crystals grow. Think about time.']], whyRight: 'time', because: 'Crystals grow bit by bit from the edges. Ice cubes do the same: slow freezing makes bigger, clearer crystals. So crystal size tells you how fast an igneous rock cooled.' },
    { title: 'What about the shells?', intro: 'This limestone is full of shells. We will bury it 20 km down, where it is about 550 °C. It will be heated and squeezed, but it won’t melt.', ask: 'what will happen to the shells?', options: [['stay', 'They will stay, but look flatter'], ['go', 'They will disappear, and new crystals will grow'], ['fossil', 'There will be more of them']], right: 'go', go: 'Heat and squeeze it', secs: 7,
      draw: (g, s) => { D.start(); const h = Math.sin(Math.PI * s.p); D.lens(500, 300, 220, 'limestone', { to: 'marble', p: s.p, press: s.on ? 1 : 0, heat: h * 0.8, slot: 3 }); g.text(s.over ? 'Marble' : s.on ? 'Hot and squeezed, but still solid' : 'Limestone', 500, 574, 27, '#fff', 'center', 800); },
      saw: 'New white crystals grew right through the rock, and wiped out the shells. The limestone turned into marble.', whyAsk: 'is marble igneous or metamorphic?', why: [['ig', 'Igneous, because it got hot', 'Getting hot isn’t enough. Igneous rock has to melt first. Did this one melt?'], ['sed', 'Sedimentary, because it was made from shells', 'It was sedimentary before. What changed it?'], ['met', 'Metamorphic, because it changed while it was still solid']], whyRight: 'met', because: 'Heat and pressure changed it without melting it. This is why you almost never find fossils in metamorphic rock.' },
    { title: 'Squeezed or melted?', intro: 'Here are two pieces of the same granite. One is heated and squeezed, but stays solid. The other gets even hotter, so it melts. Then it cools slowly.', ask: 'which one will end up with stripes?', options: [['sq', 'The squeezed one'], ['me', 'The melted one'], ['both', 'Both of them']], right: 'sq', go: 'Heat them both', secs: 10,
      draw: (g, s) => two(g, { from: 'granite', to: 'gneiss', p: s.p, press: s.on ? 1 : 0, heat: Math.sin(Math.PI * s.p) * 0.7, name: '600 °C and squeezed', under: s.over ? 'Gneiss' : s.on ? 'Still solid' : 'Granite' }, s.p < 0.5 ? { from: 'granite', to: 'light', p: s.p * 2.4, name: '900 °C', under: s.on ? 'Melting…' : 'Granite' } : { from: 'light', to: 'granite', p: (s.p - 0.55) * 2.25, name: '900 °C, then cooling', under: s.over ? 'Granite again' : 'Cooling slowly…' }),
      saw: 'The squeezed one has stripes. The melted one went back to being granite.', whyAsk: 'why did only one get stripes?', why: [['hot', 'It was hotter than the other one', 'Check the temperatures. The melted one was hotter.'], ['line', 'In a solid rock, pressure lines the crystals up'], ['layer', 'They are layers of sand', 'There is no sand here. It started as granite.']], whyRight: 'line', because: 'In a liquid, crystals can float and point in any direction. In a squeezed solid they grow sideways, so they line up. Solid all the way means metamorphic. Melted means igneous.' },
    { title: 'Which layer first?', intro: 'A river drops sand into the sea, layer after layer, for millions of years.', ask: 'which layer will turn into solid rock first?', options: [['top', 'The top layer'], ['bottom', 'The bottom layer'], ['all', 'All of them at once']], right: 'bottom', go: 'Drop the sand', secs: 9,
      draw: (g, s) => { D.start(); D.rect(80, 70, 420, 520, 12, '#174a68'); const n = s.p * 9; let y = 588; for (let i = 0; i < 9 && i < n; i++) { const over = Math.max(0, n - i - 1), h = 62 - Math.min(24, over * 4), f = D.clamp((n - i) * 1.2), hard = over > 4.5; y -= h; D.alpha(f, () => { D.rect(82, y - (1 - f) * 90, 416, h - 2, 3, hard ? ['#a8703a', '#b57c42'][i % 2] : ['#e2b978', '#d5a862'][i % 2]); }); if (hard) g.text('solid rock', 290, y + h / 2, 18, '#fff', 'center', 750); }
        const pk = D.clamp((s.p - 0.45) * 2); D.lens(750, 320, 160, 'sand', { to: 'sandstone', p: pk, load: s.on ? 0.9 : 0, slot: 3 }); g.text('The bottom layer, up close', 750, 78, 23, '#fff', 'center', 750); g.text(pk >= 1 ? 'Sandstone' : pk > 0 ? 'Squashed, then glued' : 'Loose sand and water', 750, 526, 25, GOLD, 'center', 800); },
      saw: 'The bottom layer was squashed the most. Its gaps closed, and it became solid while the top was still loose sand.', whyAsk: 'what holds the grains together?', why: [['press', 'Only the weight of the layers above', 'Squashing helps, but sand falls apart again when you let go. Something else is needed.'], ['glue', 'Minerals in the water, which set like glue'], ['melt', 'The grains melted together', 'It is much too cool for melting here.']], whyRight: 'glue', because: 'First the layers are squashed (compaction). Then minerals from the water stick the grains together (cementation). The bottom layer is also the oldest.' },
    { title: 'Do rocks take turns?', intro: 'Here is a sandstone cliff. It is sedimentary rock.', ask: 'what must happen before it can become <b>new</b> sandstone?', options: [['melt', 'It must melt first'], ['met', 'It must become metamorphic first'], ['bits', 'It only has to be broken into bits, then buried again']], right: 'bits', go: 'Show me', secs: 9,
      draw: (g, s) => play({ k: 'sandstone', at: 'top' }, ['weather', 'beach', 'bury'], s.p), saw: 'The cliff broke into sand, and the sand became new sandstone. It never melted, and it was never metamorphic.', whyAsk: 'what does this tell you about the rock cycle?', why: [['loop', 'Rocks always go round in the same order', 'This rock skipped igneous and metamorphic. Does that look like one fixed order?'], ['stop', 'Sedimentary rock can’t change type', 'It could, if it were squeezed or melted. It just didn’t happen this time.'], ['short', 'There are many paths, with shortcuts']], whyRight: 'short', because: 'What happens next depends on where the rock is, not on what it was before. Some grains of sand have been through several sandstones.' },
    { title: 'A rock from the deep', intro: 'This granite formed deep underground. Wave Rock in Western Australia is granite too, and you can walk right up to it.', ask: 'how can deep rock get to the surface?', options: [['erupt', 'It must melt and erupt'], ['lift', 'The land is lifted, and the rock above wears away'], ['never', 'It can’t. Wave Rock must have formed at the surface']], right: 'lift', go: 'Show me', secs: 6,
      draw: (g, s) => play({ k: 'granite', at: 'pluton' }, ['lift'], s.p), saw: 'The land was pushed up, and kilometres of rock were worn off the top. The granite didn’t change. It was uncovered.', whyAsk: 'how do we know that Wave Rock cooled underground, and not in the air?', why: [['old', 'It is very old', 'Lava can be very old too. What does the rock look like up close?'], ['big', 'It has big crystals'], ['shape', 'It is shaped like a wave', 'Wind and water carved that shape much later.']], whyRight: 'big', because: 'Big crystals mean slow cooling, and that happens deep underground. The rock keeps a record of where it has been.' },
  ];
  const predictMode = window.Poe.predict({ title: 'What you found', rounds, done: ['you tested all six ideas', 'Look for the one that surprised you most, and explain it to a partner.'], next: ['Next: rock detective', 'read'] });

  // ---- 3. Rock detective -------------------------------------------------------------------------------------------------------------
  const PHOTO = { granite: 'James St. John, CC BY 2.0', basalt: 'Nessa Eull, CC0', limestone: 'Grand Canyon National Park, CC BY 2.0', gneiss: 'Mike Davis, CC0', pumice: 'ScoriaPumice, CC0', marble: 'Nessa Eull, CC0', slate: 'Dexter Perkins, CC0' };
  const photo = k => (window.ROCK_PHOTOS || {})[k] || `photos/${k}.jpg`;
  const LIC = { 'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', CC0: 'https://creativecommons.org/publicdomain/zero/1.0/' };
  const figure = k => { if (!PHOTO[k]) return ''; const [who, lic] = PHOTO[k].split(', '); return `<figure class="photo"><img src="${photo(k)}" alt="A photo of real ${low(k)}"><figcaption>Real ${low(k)}. Photo: ${who}, <a href="${LIC[lic]}" target="_blank" rel="noopener">${lic}</a>, via Wikimedia Commons (resized)</figcaption></figure>`; };
  const Q = {}; const loadQ = i => Object.assign(Q, { i, type: null, pick: null, slip: false }); Object.assign(Q, { first: 0, done: false }); loadQ(0);
  const WHYNOT = { ig: 'Igneous rock has locked crystals pointing in all directions, or gas bubbles.', sed: 'Sedimentary rock has grains, soft layers or shells.', met: 'Metamorphic rock has stripes, flat sheets, or sparkly crystals that are all one mineral.' };
  const readMode = {
    draw() {
      const q = M.MYSTERY[Q.i], ok = Q.type === M.type(q.k), end = ok && Q.pick !== null && q.opts[Q.pick][1]; D.start();
      D.lens(310, 320, 235, q.k, { slot: 5, ring: ok ? D.TCOL[M.type(q.k)] : null }); S.text(end ? M.ROCKS[q.k].name : `Mystery rock ${Q.i + 1}`, 310, 40, 28, GOLD, 'center', 800); S.text(ok ? `${M.TYPES[M.type(q.k)]} rock` : 'What can you see?', 310, 598, 24, ok ? D.TCOL[M.type(q.k)] : '#cfe0ec', 'center', 750);
      S.text('Clue card', 790, 40, 26, '#fff', 'center', 800);
      [['ig', ['gabbro', 'pumice'], 'Igneous', 'Locked crystals, or bubbles'], ['sed', ['sandstone', 'shale'], 'Sedimentary', 'Grains, layers or shells'], ['met', ['gneiss', 'marble'], 'Metamorphic', 'Stripes, sheets or sparkles']].forEach(([t, ks, l, m], i) => { const y = 150 + i * 184; D.rect(596, y - 82, 388, 170, 14, 'rgba(255,255,255,.07)'); ks.forEach((k, j) => D.lens(660 + j * 96, y - 24, 43, k, {})); S.text(l, 890, y - 24, 23, D.TCOL[t], 'center', 800); S.text(m, 790, y + 56, 20, '#e6eff6', 'center', 600); });
    },
    side() {
      const n = M.MYSTERY.length; if (Q.done) return '<h2>Rock detective</h2>' + S.finished('you read all eight rocks', `You got ${Q.first} of ${n} types right on your first try. A rock is like a diary. Its crystals and grains tell you where it has been.`) + row(btn('data-mode="missions"', 'Next: journeys'));
      const q = M.MYSTERY[Q.i], t = M.type(q.k), ok = Q.type === t;
      let h = `<p class="small muted">Rock ${Q.i + 1} of ${n}</p><h2>Rock detective</h2><p>Look at the close-up, and use the clue card.</p><h3>1. Which type of rock is it?</h3>${chips('type', Q.type, [['ig', 'Igneous'], ['sed', 'Sedimentary'], ['met', 'Metamorphic']], { off: ok })}`;
      if (!Q.type) return h; if (!ok) return h + fb('bad', WHYNOT[Q.type] + ' Can you see that here? Look again.');
      h += fb('good', `Yes. ${q.clue}`) + `<h3>2. ${q.ask}</h3>${chips('story', Q.pick, q.opts.map((o, i) => [i, o[0]]), { stack: true, off: Q.pick !== null && q.opts[Q.pick][1] })}`; if (Q.pick === null) return h;
      const o = q.opts[Q.pick]; if (!o[1]) return h + fb('bad', o[2] + ' Try another one.');
      return h + fb('good', `${o[2]} This rock is <b>${low(q.k)}</b>.`) + figure(q.k) + row(btn('data-nextrock="1"', Q.i < n - 1 ? 'Next rock' : 'Finish'));
    },
    click(d) {
      if (d.type) { Q.type = d.type; if (d.type === M.type(M.MYSTERY[Q.i].k)) { if (!Q.slip) Q.first++; } else Q.slip = true; }
      if (d.story !== undefined) Q.pick = +d.story; if (d.nextrock) { if (Q.i < M.MYSTERY.length - 1) loadQ(Q.i + 1); else Q.done = true; } if (d.again) { Q.first = 0; Q.done = false; loadQ(0); }
    },
  };

  // ---- 4. Journeys -------------------------------------------------------------------------------------------------------------------
  const LEVELS = ['', 'Level 1', 'Level 2', 'Level 3', 'Challenge'], J = { best: {} };
  const load = i => Object.assign(J, { i, R: newRock(M.MISSIONS[i].start), seen: [], seens: [], hints: 0, hint: null, done: false, fresh: null, found: [] });
  load(Math.min(M.MISSIONS.length, Math.max(1, parseInt(url.get('mission'), 10) || 1)) - 1);
  const star = n => '★'.repeat(n) + '☆'.repeat(3 - n), cur = () => M.MISSIONS[J.i];
  const arrowsOf = () => { const m = cur(); let s = m.start; const got = []; J.R.steps.forEach(([t]) => { const r = M.apply(t, s); if (r.arrow && !got.includes(r.arrow)) got.push(r.arrow); s = r.s; }); return got; };
  const flow = (k0, steps) => `<ol class="flow"><li><b>${M.ROCKS[k0].name}</b></li>${steps.map(([t, k], i) => `<li><span>${M.toolName(t)}</span> ${k !== (i ? steps[i - 1][1] : k0) ? `<b>${M.ROCKS[k].name}</b>` : `<i>still ${low(k)}</i>`}</li>`).join('')}</ol>`;
  const missionMode = {
    draw(dt) { tick(J.R, dt, () => { const m = cur(); if (M.met(m.goal, J.R.s, J.seen)) { J.done = true; J.got = M.stars(m, J.R.steps.length, J.hints); J.best[J.i] = Math.max(J.best[J.i] || 0, J.got); } }); world(J.R, { goal: cur().goal.k || null, found: arrowsOf(), fresh: J.fresh }); },
    side() {
      const m = cur(), n = J.R.steps.length;
      let h = `<div class="pickm" role="group" aria-label="Choose a journey">${M.MISSIONS.map((x, i) => `<button type="button" data-mission="${i}" aria-pressed="${i === J.i}" aria-label="Journey ${x.n}: ${x.title}${J.best[i] ? `, ${J.best[i]} stars` : ''}">${x.n}${J.best[i] ? `<small>${'★'.repeat(J.best[i])}</small>` : ''}</button>`).join('')}</div><p class="small muted">${LEVELS[m.level]}</p><h2>${m.n}. ${m.title}</h2><p>${m.story}</p><p class="yourgoal"><b>Your goal:</b> ${m.want}</p>`;
      if (J.done) {
        h += `<p class="bigstars" aria-label="${J.got} out of 3 stars">${star(J.got)}</p>${S.finished('journey complete', `You took ${n} steps${n <= m.par ? ', and that is the fewest possible' : `. It can be done in ${m.par}`}. In real life, it might take ${M.ago(J.R.years)}.${J.hints ? ' (Using a hint costs one star.)' : ''}`)}<p>${m.why}</p><h3>The path you took</h3>${flow(m.start.k, J.R.steps)}`;
        const all = Object.keys(J.best).length === M.MISSIONS.length; if (all) h += fb('good', `You have finished all 12 journeys, with ${Object.values(J.best).reduce((x, y) => x + y, 0)} of 36 stars. Now draw the rock cycle from memory, and check it against your map.`);
        return h + row(J.i < M.MISSIONS.length - 1 ? btn(`data-mission="${J.i + 1}"`, 'Next journey') : '');
      }
      if (m.goal.seen) h += `<p class="small">Made so far: ${m.goal.seen.map(t => `<span class="tag ${t}">${M.TYPES[t]} ${J.seen.includes(t) ? '✓' : '…'}</span>`).join(' ')}</p>`;
      h += `<h3>Your rock now</h3>${rockCard(J.R.on ? J.R.was : J.R.s)}${tools(J.R)}${msg(J.R)}`; if (J.hint && !J.R.on) h += fb('info', J.hint);
      return h + `<p class="small"><b>Steps: ${n}.</b> The fewest possible is ${m.par}. Tries that change nothing don’t count.</p>` + row(btn('data-undo="1"', 'Undo', true, J.R.on || !n), btn('data-restart="1"', 'Start over', true, J.R.on || !n), btn('data-hint="1"', 'Hint', true, J.R.on)) + (n ? `<h3>Your path</h3>${flow(m.start.k, J.R.on ? J.R.steps.slice(0, -1) : J.R.steps)}` : '');
    },
    click(d) {
      if (d.mission !== undefined) load(+d.mission); if (d.again || d.restart) load(J.i); if (J.done) return;
      if (d.do) { J.hint = null; J.fresh = null; const r = act(J.R, d.do); if (r && r.ok) { J.seens.push(J.seen); J.seen = M.seenBy(J.seen, r.s); J.fresh = r.arrow; } }
      if (d.undo && !J.R.on && J.R.back.length) { undo(J.R); J.seen = J.seens.pop() || []; J.hint = null; }
      if (d.hint) { J.R.msg = null; const p = M.solve(cur().goal, J.R.s, J.seen); if (!p) J.hint = 'You can’t get there from here. Undo a step or two.'; else { J.hints++; J.hint = `Try “${M.toolName(p[0])}” next. From here, you need ${p.length} more step${p.length > 1 ? 's' : ''}.`; } }
    },
  };
  const wx = (list, extra) => (g, t) => { D.start(); play({ k: 'sand', at: 'beach' }, list, Math.min(1, t / (3 * list.length))); if (extra) extra(); };
  const worked = [
    { t: 'Work backwards', p: '<p><b>Goal:</b> start with beach sand, and make quartzite at the surface.</p><p>First, think about the <b>end</b>. Quartzite is metamorphic, so some rock must be <b>heated and squeezed</b>. Which rock? Sandstone.</p><p>So the first job is to turn the sand into sandstone.</p>', fig: (g, t) => { D.start(); [['sand', 'Sand', 180], ['sandstone', 'Sandstone', 500], ['quartzite', 'Quartzite', 820]].forEach(([k, l, x], i) => { D.lens(x, 270, 120, k, {}); g.text(l, x, 430, 27, '#fff', 'center', 800); if (i) g.text(i === 1 ? 'bury' : 'squeeze', x - 160, 170, 23, GOLD, 'center', 750); if (i) g.text('→', x - 160, 270, 44, GOLD); }); } },
    { t: 'Step 1: bury it', p: '<p>Sand is loose. Layers pile on top, squash it and glue it. Now it is <b>sandstone</b>, and it is underground.</p>', fig: wx(['bury']) },
    { t: 'Step 2: heat and squeeze it', p: '<p>It is already underground, so this works. The grains grow together. Now it is <b>quartzite</b>.</p>', fig: wx(['bury', 'squeeze']) },
    { t: 'Step 3: lift it up', p: '<p>The goal says “at the surface”, so there is one more step. The rock doesn’t change. It only moves.</p><p>That is 3 steps, and 3 stars.</p>', fig: wx(['bury', 'squeeze', 'lift']), ask: ['What should you ask before each step?', ['What colour is my rock?', 'Where is my rock now, and where does it need to be?'], 1, 'Weathering only works at the surface. Squeezing and melting only work underground.'] },
  ];

  S.start({ modes: { start: window.Lesson.tab(intro, ['Next: change a rock', 'data-mode="explore"']), explore: exploreMode, predict: predictMode, read: readMode, missions: window.Lesson.withHelp(missionMode, worked), deep: window.RockDeep } });
})();
