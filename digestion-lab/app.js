// Digestion Lab. The page: walkthrough, find the parts, follow a meal, track one food, villi, mystery patients, classroom model.
(function () {
  'use strict';
  const M = window.GutModel, D = window.GutDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', labels = () => S.on('labels'), enz = () => S.on('enzymes');
  const title = t => S.text(t, 716, 34, 26, GOLD, 'center', 800);
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const upto = (n, of, word) => `<p class="small muted">${word} ${n} of ${of}</p>`;
  const nameOf = k => M.organ(k).name;
  const zoom = (from, scene, o) => D.zoom(from, scene, Object.assign({ t: S.clock, labels: labels(), enz: enz() }, o));
  const tag = k => { if (k && labels()) D.markers({ [k]: nameOf(k) }); };

  // ---- Start here ------------------------------------------------------------------------------------------------
  const pair = (l, r, fn) => { D.start(); S.line([[500, 110], [500, 560]], '#38526b', 3); S.text(l, 250, 90, 28, GOLD, 'center', 800); S.text(r, 750, 90, 28, GOLD, 'center', 800); fn(); };
  const intro = [
    { t: 'Your cells are hungry', p: '<p>Every cell in your body needs food, even the cells in your toes. Blood carries the food to them.</p><p>But a sandwich can’t float around in your blood! Your body has to break it into pieces that are tiny enough. That is called <b>digestion</b>.</p><p>In this lab you will follow a sandwich all the way through.</p>', fig: (g, t) => { D.body({ t }); D.meal('mouth', (t * 0.25) % 1, null, t); D.zoom(null, 'mouth', { t, labels: false }); title('In goes the sandwich'); } },
    { t: 'Think of building bricks', p: '<p>Imagine posting a big brick castle through a letterbox. It won’t fit. So you pull it apart, and post the <b>single bricks</b>. At the other end, someone can build something new.</p><p>Food is the same. Bread, meat and butter are made of <b>large molecules</b>. Your body cuts them into <b>small molecules</b>, which fit through the wall of the gut and into the blood.</p>',
      fig: (g, t) => { const p = D.ease((t % 6) / 3 - 0.4); pair('Too big', 'Small enough', () => {}); D.big('starch', 250, 220, 17, t, 8); D.big('protein', 250, 350, 17, t, 8); D.big('fat', 250, 480, 17, t); [['glucose', 220], ['protein', 350], ['fat', 480]].forEach(([k, y]) => { for (let i = 0; i < 6; i++) D.bit(k, 750 + (i - 2.5) * D.mix(36, 58, p), y + 12 * Math.sin(i * 2 + t), 16); }); [['Starch', 160, 'Glucose'], ['Protein', 290, 'Amino acids'], ['Fat', 414, 'Fatty acids']].forEach(([a, y, b]) => { S.text(a, 250, y, 22, '#fff'); S.text(b, 750, y, 22, '#fff'); }); },
      ask: ['Why does food have to be digested?', ['To make it taste better', 'To make it small enough to get into the blood', 'To make it warm'], 1, 'Only small molecules can pass through the wall of the gut and into the blood.'] },
    { t: 'Two ways to break food', p: '<ul><li><b>Mechanical digestion</b> means crushing and mixing. Your teeth and stomach do this. You get smaller pieces of the <b>same food</b>.</li><li><b>Chemical digestion</b> means cutting large molecules into small ones. <b>Enzymes</b> do this. You get <b>new substances</b>.</li></ul><p>Think of an enzyme as a pair of tiny scissors. Each kind of scissors cuts only one kind of food.</p>',
      fig: (g, t) => { const p = D.ease((t % 6) / 2.4 - 0.4); pair('Mechanical', 'Chemical', () => { for (let i = 0; i < 9; i++) { const x = 250 + ((i % 3) - 1) * D.mix(62, 104, p), y = 310 + (Math.floor(i / 3) - 1) * D.mix(50, 88, p); D.rect(x - 31, y - 25, 62, 50, D.mix(0, 12, p), '#d9a860'); D.oval(x - 8, y - 4, 7, 5, '#a87434'); } for (let i = 0; i < 8; i++) D.bit('glucose', 750 + (i - 3.5) * D.mix(32, 50, p), 330 + D.mix(6, 26, p) * Math.sin(i * 1.8 + t), 17); D.scissors(752, D.mix(216, 276, p), 1.3, 0.5 + 0.5 * Math.sin(t * 5), Math.PI / 2); }); S.text('Smaller pieces of bread', 250, 520, 22, '#fff'); S.text('Starch becomes glucose', 750, 520, 22, '#fff'); },
      ask: ['Your stomach squeezes and mixes your lunch. Which kind is that?', ['Mechanical digestion', 'Chemical digestion'], 0, 'Squeezing and mixing makes smaller pieces, but it doesn’t make new substances.'] },
    { t: 'One long tube', p: '<p>Your digestive system is really one long tube, from your <b>mouth</b> to your <b>anus</b>. Food stays inside the tube the whole way.</p><p>It isn’t truly “in” your body until it passes through the wall of the tube and into your blood. That is called <b>absorption</b>.</p><p>Watch the food move through. In real life, this takes 1 to 3 days.</p>',
      fig: (g, t) => { const seg = ['mouth', 'oeso', 'stomach', 'duo', 'small', 'large', 'rectum'], q = (t * 0.42) % 7, k = seg[Math.floor(q)]; D.body({ t }); D.meal(k, q % 1, null, t); const o = k === 'duo' ? 'small' : k; tag(o); D.zoom(D.along(k, q % 1), { mouth: 'mouth', oeso: 'oeso', stomach: 'stomach', duo: 'enzymes', small: 'villi', large: 'large', rectum: 'rectum' }[k], { t, labels: false }); title(nameOf(o)); },
      ask: ['When does food really get inside your body?', ['When you swallow it', 'When it reaches your stomach', 'When it passes through the wall of the tube into your blood'], 2, 'Until then it is still in the tube, like a train going through a tunnel.'] },
  ];

  // ---- 1. Find the parts -------------------------------------------------------------------------------------------
  const ZOOM = { mouth: 'mouth', oeso: 'oeso', stomach: 'stomach', small: 'villi', large: 'large', rectum: 'rectum', anus: 'rectum', liver: 'helper', gall: 'helper', pancreas: 'helper' };
  const P = {}, LV = [['1', '1. By name'], ['2', '2. By job'], ['3', '3. In order']];
  const loadParts = lv => Object.assign(P, { lv, i: 0, order: lv === 3 ? M.PATH : S.shuffle(M.ORGANS.map(o => o.k)), wrong: null, ok: false, tries: 0, first: 0, done: false, found: [] });
  loadParts(Math.min(3, Math.max(1, parseInt(url.get('level'), 10) || 1)));
  const tryOrgan = k => {
    if (P.done || P.ok) return;
    if (P.lv === 3 && P.found.includes(k)) return;
    if (k === P.order[P.i]) { P.ok = true; P.wrong = null; P.found.push(k); if (!P.tries) P.first++; if (P.lv === 3) nextPart(); } else { P.tries++; P.wrong = k; }
  };
  const nextPart = () => { P.last = P.order[P.i]; P.ok = false; P.tries = 0; P.wrong = null; if (P.i < P.order.length - 1) P.i++; else P.done = true; };
  const partsMode = {
    draw() {
      const k = P.done ? null : P.order[P.i], show = {}; M.ORGANS.forEach(o => { show[o.k] = o.letter; }); P.found.forEach((f, i) => { show[f] = P.lv === 3 ? `${i + 1} ${nameOf(f)}` : nameOf(f); });
      D.body({ t: S.clock, hi: P.ok ? k : undefined }); D.markers(show, { right: P.ok ? k : P.lv === 3 ? P.last : null, wrong: P.wrong });
      const see = P.ok ? k : P.lv === 3 || P.done ? P.last : null;
      if (see && P.found.length) { zoom(null, ZOOM[see], { organ: see, solved: true }); title(nameOf(see)); } else { zoom(null, 'blank'); S.text(P.wrong ? `That is the ${nameOf(P.wrong).toLowerCase()}` : P.lv === 1 ? nameOf(k) : P.lv === 2 ? 'Which part does this job?' : 'Where does food go first?', 716, 310, P.wrong ? 27 : 30, P.wrong ? '#ffb59a' : '#fff', 'center', 800); S.text(P.wrong ? 'Try another one' : 'Click on the picture', 716, 354, 21, '#b9cbdb'); }
    },
    side() {
      let h = `<h2>Find the parts</h2>${chips('lv', P.lv, LV)}`; const k = P.order[P.i], o = M.organ(k), n = P.order.length;
      if (P.done) return h + S.finished(P.lv === 3 ? 'food goes through all seven, in that order' : 'you found all 10 parts', `You got ${P.first} of ${n} on your first try. ${P.lv === 3 ? 'The liver, gall bladder and pancreas are not in the list. Food never goes through them: they are helpers that send in juices.' : ''}`) + (P.lv < 3 ? row(btn(`data-lv="${P.lv + 1}"`, `Go to level ${P.lv + 1}`)) : row(btn('data-mode="meal"', 'Next: follow a meal')));
      if (P.lv === 3) h += `${upto(P.i + 1, n, 'Step')}<p class="bigq">Click on the parts in the order that food goes through them.</p>${P.found.length ? `<p class="small">So far: ${P.found.map(nameOf).join(' → ')}</p>` : '<p class="small">Careful! Food never goes through three of these parts.</p>'}`;
      else h += `${upto(P.i + 1, n, 'Part')}<p class="bigq">${P.lv === 1 ? `Click on the <b>${o.name.toLowerCase()}</b>.` : o.job}</p>`;
      h += `<p class="small muted">Click on the picture, or choose its letter here.</p><div class="pick">${[...M.ORGANS].sort((a, b) => (a.letter < b.letter ? -1 : 1)).map(g => `<button type="button" data-organ="${g.k}" class="${P.found.includes(g.k) ? 'ok' : ''}" ${P.ok || P.found.includes(g.k) ? 'disabled' : ''} aria-label="Part ${g.letter}">${g.letter}</button>`).join('')}</div>`;
      if (P.wrong) { const w = M.organ(P.wrong); h += fb('bad', P.lv === 3 ? (w.tube ? `The ${w.name.toLowerCase()} is on the path, but not yet.` : `Food never goes through the ${w.name.toLowerCase()}. It is a helper.`) : `That is the ${w.name.toLowerCase()}. ${P.lv === 2 ? w.job : 'Try again.'}`); }
      if (P.ok) h += fb('good', `<b>${o.name}.</b> ${P.lv === 1 ? o.job + ' ' : ''}${o.more}`) + row(btn('data-nextpart="1"', P.i < n - 1 ? 'Next part' : 'Finish'));
      return h;
    },
    click(d) { if (d.lv) loadParts(+d.lv); if (d.organ) tryOrgan(d.organ); if (d.nextpart) nextPart(); if (d.again) loadParts(P.lv); },
    press(x, y) { const k = D.hit(x, y); if (k) tryOrgan(k); },
  };

  // ---- 2. Follow a meal ----------------------------------------------------------------------------------------------
  // Each step: at = [part of the route, how far along], hi = organ, scene and its options, a question, and options [label, right, feedback, scene options]
  const MEAL = [
    { at: ['mouth', 0.4], hi: 'mouth', scene: 'mouth', o: { p: 0, still: true }, time: 'Lunchtime', t: 'The first bite', p: 'You take a big bite of a chicken, butter and salad sandwich.', ask: 'What do you do with it?', opts: [['Swallow it whole', false, 'Look at the size of it! A lump like that can get stuck, and juices can only reach the outside of it.', { gulp: true, still: true }], ['Chew it well', true, 'Your teeth cut it into small pieces. That gives the juices much more surface to work on. Saliva makes it wet and easy to swallow.', {}]] },
    { at: ['mouth', 0.7], hi: 'mouth', scene: 'mouth', o: { p: 1 }, time: 'About 20 seconds', t: 'Teeth and saliva', p: 'The bread is now in small, wet pieces. An enzyme in your saliva has started to cut the starch.', ask: 'What have your <b>teeth</b> done?', opts: [['Mechanical digestion', true, 'Teeth make smaller pieces of the same food. The enzyme in saliva is different: it makes a new substance (sugar), so that is chemical digestion.'], ['Chemical digestion', false, 'Teeth crush, but they don’t make a new substance. The pieces are still bread.']] },
    { at: ['oeso', 0.45], hi: 'oeso', scene: 'oeso', o: {}, time: 'About 10 seconds after you swallow', t: 'Down the tube', p: 'You swallow. A small flap closes over your windpipe, and the ball of food goes into the oesophagus.', ask: 'Imagine that you are upside down. Would the food still get to your stomach?', opts: [['No, it would fall back', false, 'Watch the walls of the tube. What is pushing the food?', {}], ['Yes, because muscles push it', true, 'Muscles squeeze behind the food, like squeezing toothpaste along a tube. This is <b>peristalsis</b>. It works in space, too. (Don’t try it upside down. You could choke.)', { flip: true }]] },
    { at: ['stomach', 0.5], hi: 'stomach', scene: 'stomach', o: {}, time: 'The next 2 to 4 hours', t: 'The churning bag', p: 'Stomach muscles churn the food into a thick soup. Acid kills most germs. Watch the scissors.', ask: 'Which part of your sandwich does the stomach’s enzyme cut?', opts: [['The starch in the bread', false, 'Look at the blue chain. Nothing is cutting it here.'], ['The protein in the chicken', true, 'This enzyme works well in acid, and it only cuts protein. Starch and fat have to wait.'], ['The fibre in the salad', false, 'Look at the green strand. Nothing is cutting it.']] },
    { at: ['duo', 0.45], hi: 'gall', scene: 'bile', o: { add: null }, time: 'About 3 hours', t: 'A greasy problem', p: 'The soup squirts into the small intestine. The butter is floating in big blobs, and enzymes can’t reach the middle of them.', ask: 'What should the body add?', opts: [['More acid', false, 'The blobs haven’t changed. Also, acid could hurt the wall here.', { add: 'acid' }], ['Bile', true, 'Bile splits the fat into thousands of tiny drops, like dishwashing liquid on a greasy plate. The liver makes bile, and the gall bladder stores it.', { add: 'bile' }], ['Saliva', false, 'Saliva is mostly water, and fat doesn’t mix with water.', { add: 'saliva' }]] },
    { at: ['duo', 0.8], hi: 'pancreas', scene: 'enzymes', o: {}, time: 'About 3 hours', t: 'The big cut-up', p: 'The pancreas sends in enzymes. There is a different one for starch, for protein and for fat. Watch them work.', ask: 'Which one is <b>not</b> being cut up?', opts: [['Starch', false, 'Watch the blue chain at the top.'], ['Protein', false, 'Watch the pink chain in the middle.'], ['Fat', false, 'Watch the yellow drops.'], ['Fibre', true, 'Humans don’t have an enzyme for fibre. It stays whole, and keeps moving along.']] },
    { at: ['small', 0.5], hi: 'small', scene: 'villi', o: { try: 'none' }, time: 'The next few hours', t: 'Into the blood', p: 'The wall of the small intestine is covered in tiny “fingers” called <b>villi</b>. There is blood inside every one.', ask: 'What can get through the wall? Send something and see.', opts: [['A whole chain of starch', false, 'It bounced off. It is far too big.', { try: 'chain' }], ['A strand of fibre', false, 'It bounced off. It is far too big.', { try: 'fibre' }], ['Single glucose molecules', true, 'They are small enough. They pass through the wall and into the blood. This is <b>absorption</b>.', { try: 'glucose' }]] },
    { at: ['large', 0.5], hi: 'large', scene: 'large', o: { dry: 0 }, time: 'The next day or so', t: 'What is left', p: 'Now there is only fibre, bacteria, and a lot of water from all those juices.', ask: 'What should the large intestine take back?', opts: [['Nothing. Send it all out', false, 'Then you would have diarrhoea, and your body would lose too much water.', { dry: 0 }], ['The fibre', false, 'Fibre is still too big to get through the wall.', { dry: 0 }], ['The water', true, 'The water goes back into the blood, and the leftovers become firm. Helpful bacteria live here too. They feed on some of the fibre and make vitamins.', { dry: 1 }]] },
    { at: ['rectum', 0.5], hi: 'rectum', scene: 'rectum', o: {}, time: '1 to 3 days after lunch', t: 'The end of the line', p: 'The leftovers are stored in the rectum. Then they leave through the anus when you go to the toilet.', ask: 'What is faeces (poo) made of?', opts: [['Water, fibre and bacteria', true, 'Faeces are mostly water, plus bacteria and food that you couldn’t digest. Getting rid of it is called <b>egestion</b>.'], ['Waste made by your cells', false, 'Your cells make waste such as carbon dioxide and urea. That leaves by your lungs and kidneys, and it is called <b>excretion</b>. Fibre never went into a cell.'], ['All of the food that you ate', false, 'Most of your sandwich went into your blood in the small intestine.']] },
  ];
  const F = { i: 0, pick: null, tries: 0, first: 0, tt: 0, pos: 0, done: false, why: null };
  const mealGo = i => Object.assign(F, { i, pick: null, tries: 0, tt: 0, pos: 0 });
  const order = ['mouth', 'oeso', 'stomach', 'duo', 'small', 'large', 'rectum'];
  function mealAt() { // slide from the last stop to this one
    const now = MEAL[F.i].at, was = F.i ? MEAL[F.i - 1].at : ['mouth', 0], p = D.ease(F.pos), a = order.indexOf(was[0]) + was[1], b = order.indexOf(now[0]) + now[1], q = D.mix(a, b, p); return [order[Math.min(6, Math.floor(q))], q % 1];
  }
  const mealMode = {
    draw(dt) {
      F.tt += dt; F.pos = Math.min(1, F.pos + dt / 1.6);
      if (F.done) { D.body({ t: S.clock }); zoom(null, 'villi', { try: 'all' }); title('Your sandwich is now part of you'); return; }
      const s = MEAL[F.i], x = F.pick === null ? null : s.opts[F.pick], [k, p] = mealAt(), hi = s.hi === 'gall' && !(x && x[1]) ? 'small' : s.hi; D.body({ t: S.clock, hi }); D.meal(k, p, F.i > 6 ? ['fibre'] : null, S.clock); tag(hi);
      zoom(D.along(k, p), s.scene, Object.assign({}, s.o, x && x[3], { tt: F.tt, solved: !!(x && x[1]) }, s.scene === 'mouth' && x && x[1] && !F.i ? { still: false, p: D.clamp(F.tt / 5) } : null)); title(s.t); S.text(s.time, 716, 604, 20, '#b9cbdb', 'center', 650);
    },
    side() {
      if (F.done) return `<h2>Where did your sandwich go?</h2><table class="t"><tr><th>Part</th><th>Cut into</th><th>Then where?</th></tr><tr><td>Bread (starch)</td><td>glucose</td><td>blood</td></tr><tr><td>Chicken (protein)</td><td>amino acids</td><td>blood</td></tr><tr><td>Butter (fat)</td><td>fatty acids</td><td>lymph, then blood</td></tr><tr><td>Salad (fibre)</td><td>not cut up</td><td>faeces</td></tr></table>
        <h3>Your heart now pumps the glucose to all of your cells. What do they use it for?</h3>${chips('cell', F.why, [['r', 'To release energy (respiration)'], ['b', 'To make bile'], ['p', 'To push food along']], { stack: true })}${F.why === 'r' ? fb('good', 'Yes. The digestive system gets the glucose, the lungs get the oxygen, and the blood delivers both. Three systems work together so that every cell can release energy.') : F.why ? fb('bad', 'Think about what <b>every</b> cell needs, even a cell in your toe.') : ''}`
        + (F.why === 'r' ? S.finished('you followed a meal from end to end', `You chose well first time in ${F.first} of ${MEAL.length}.`) + row(btn('data-mode="track"', 'Next: where does it go?')) : '');
      const s = MEAL[F.i], x = F.pick === null ? null : s.opts[F.pick], ok = x && x[1];
      return `${upto(F.i + 1, MEAL.length, 'Stop')}<h2>${s.t}</h2><p>${s.p}</p><h3>${s.ask}</h3>${chips('eat', F.pick, s.opts.map((q, i) => [i, q[0]]), { stack: true, off: ok })}${x ? fb(ok ? 'good' : 'bad', x[2] + (ok ? '' : ' Try another one.')) : ''}<div class="row">${F.i ? btn('data-stop="-1"', 'Back', true) : ''}${ok ? btn('data-stop="1"', F.i < MEAL.length - 1 ? 'Move along' : 'See where it all went') : ''}</div>`;
    },
    click(d) {
      if (d.eat !== undefined) { F.pick = +d.eat; F.tt = 0; F.tries++; if (F.tries === 1 && MEAL[F.i].opts[F.pick][1] && !F.log[F.i]) { F.first++; } F.log[F.i] = true; }
      if (d.stop) { if (F.i + +d.stop >= MEAL.length) F.done = true; else mealGo(F.i + +d.stop); }
      if (d.cell) F.why = d.cell; if (d.again) { mealGo(0); F.done = false; F.first = 0; F.why = null; F.log = {}; }
    },
  };
  F.log = {};

  // ---- 3. Where does it go? ---------------------------------------------------------------------------------------------
  const T = { k: 'starch', done: {}, pat: null }, food = k => M.FOODS.find(f => f.k === k), ROWS = [['mouth', 'Mouth'], ['stomach', 'Stomach'], ['si1', 'Small intestine (start)'], ['si2', 'Small intestine (rest)'], ['large', 'Large intestine']];
  const track = k => Object.assign(T, { k, cut: null, soak: null, p: 0, on: false, over: false }); track(food(url.get('food')) ? url.get('food') : 'starch');
  const TRIP = [['mouth', 0.5], ['oeso', 0.6], ['stomach', 0.5], ['duo', 0.7], ['small', 0.6], ['large', 0.6]];
  const trackMode = {
    draw(dt) {
      if (T.on) { T.p = Math.min(1, T.p + dt / 9); if (T.p >= 1) { T.on = false; T.over = true; T.done[T.k] = true; S.render(); } }
      const f = food(T.k), r = M.follow(T.k), q = T.p * 6, seg = Math.min(5, Math.floor(q)), res = s => r.find(x => x.stop === s), noBig = T.k === 'water' || T.k === 'glucose';
      D.body({ t: S.clock }); if (T.on || !T.over) { const [k] = TRIP[seg]; D.meal(k, T.on ? q % 1 : 0.3, [T.k === 'fibre' ? 'starch' : T.k], S.clock); }
      title(`${f.food}: 100 parts of ${f.nut.toLowerCase()}`);
      ROWS.forEach(([s, nm], i) => {
        const y = 82 + i * 82, at = [0, 2, 3, 4, 5][i], g = T.over ? 1 : D.ease(q - at), x0 = 600, w = 370; S.text(nm, 592, y + 25, 16, '#e8f0f6', 'right', 650); D.rect(x0, y, w, 50, 6, 'rgba(255,255,255,.07)'); if (g <= 0) return;
        const v = res(s); let x = x0; [[v.big, D.DARK[T.k], '#fff'], [v.small, D.COL[T.k], '#16262b'], [v.blood, '#d8404e', '#fff']].forEach(([n, col, ink]) => { const u = w * n / 100 * g; if (u > 0.5) { D.rect(x, y, u, 50, 4, col); if (n >= 9 && g > 0.9) S.text(Math.round(n), x + u / 2, y + 26, 20, ink, 'center', 800); x += u; } });
      });
      const L = noBig ? [[D.COL[T.k], 'Small, still in the tube'], ['#d8404e', 'In the blood']] : [[D.DARK[T.k], T.k === 'fibre' ? 'Too big (never cut)' : 'Still too big'], ...(T.k === 'fibre' ? [] : [[D.COL[T.k], 'Cut, still in the tube']]), ['#d8404e', 'In the blood']]; let lx = 452; L.forEach(([col, t]) => { D.rect(lx, 510, 20, 20, 4, col); S.text(t, lx + 28, 521, 17, '#e8f0f6', 'left', 600); lx += t.length * 8.4 + 48; });
      if (T.over) { const e = r[6], left = Math.round(e.big + e.small); S.text(`${left ? left : 'Almost none'}${left ? ' of 100' : ''} left in the faeces`, 716, 580, 26, GOLD, 'center', 800); }
    },
    side() {
      const f = food(T.k), n = Object.keys(T.done).length, lock = T.on || T.over;
      let h = `<h2>Where does it go?</h2>${chips('food', T.k, M.FOODS.map(x => [x.k, x.food + (T.done[x.k] ? ' ✓' : '')]), { off: T.on })}<p>${f.what}</p><h3>1. Predict: where is it <b>first cut</b> into small molecules?</h3>${chips('cut', T.cut, M.CUT_AT, { stack: true, off: lock })}<h3>2. Predict: where does <b>most</b> of it get into the blood?</h3>${chips('soak', T.soak, M.SOAK_AT, { stack: true, off: lock })}`;
      if (!T.over) return h + row(btn('data-send="1"', T.on ? 'Watch the graph…' : 'Send it through', false, !T.cut || !T.soak || T.on)) + (T.cut && T.soak ? '' : '<p class="small muted">Make both predictions first. It doesn’t matter if they are wrong.</p>');
      const a = T.cut === M.firstCut(T.k), b = T.soak === M.mainSoak(T.k);
      h += fb(a ? 'good' : 'info', `<b>First cut: ${M.CUT_AT.find(x => x[0] === M.firstCut(T.k))[1].toLowerCase()}.</b> ${a ? 'You predicted it. ' : ''}${f.cutWhy}`) + fb(b ? 'good' : 'info', `<b>Into the blood: ${M.SOAK_AT.find(x => x[0] === M.mainSoak(T.k))[1].toLowerCase()}.</b> ${b ? 'You predicted it. ' : ''}${f.soakWhy}`) + `<p class="small">${f.try}</p>`;
      const nx = M.FOODS.find(x => !T.done[x.k]); if (nx) return h + row(btn(`data-food="${nx.k}"`, `Next: ${nx.food.toLowerCase()}`), btn('data-rerun="1"', 'Watch it again', true)) + `<p class="small muted">${n} of 6 foods tracked.</p>`;
      h += `<h3>You tracked all six. Which organ took in the most food, nearly every time?</h3>${chips('pat', T.pat, [['stomach', 'The stomach'], ['small', 'The small intestine'], ['large', 'The large intestine']])}`;
      if (T.pat && T.pat !== 'small') h += fb('bad', 'Look at the graph again. Where does the red part grow the most?');
      if (T.pat === 'small') h += S.finished('the small intestine does most of the work', 'It does most of the cutting and most of the taking in. Many people think that it is the stomach.') + row(btn('data-mode="villi"', 'Next: why is it so good at this?'));
      return h;
    },
    click(d) { if (d.food) track(d.food); if (d.cut) T.cut = d.cut; if (d.soak) T.soak = d.soak; if (d.send && T.cut && T.soak) T.on = true; if (d.rerun) { T.p = 0; T.on = true; T.over = false; } if (d.pat) T.pat = d.pat; if (d.again) { T.done = {}; T.pat = null; track('starch'); } },
  };

  // ---- 4. Why so bumpy? ----------------------------------------------------------------------------------------------------
  const V = {}; const resetV = () => Object.assign(V, { i: 0, guess: null, p: 0, on: false, ran: -1, idea: null, sum: null }); resetV();
  const area = i => (i < 2 ? M.wallArea(i).toFixed(2) : i === 2 ? M.wallArea(i).toFixed(1) : Math.round(M.wallArea(i)));
  const villiMode = {
    draw(dt) { if (V.on) { V.p = Math.min(1, V.p + dt / 6.5); if (V.p >= 1) { V.on = false; V.ran = Math.max(V.ran, V.i); S.render(); } } D.wall(V.i, V.p, S.clock); S.text(['A flat wall', 'A folded wall', 'Folds and villi', 'Folds, villi and microvilli'][V.i], 500, 36, 28, GOLD, 'center', 800); },
    side() {
      let h = '<h2>Why is the small intestine so bumpy?</h2>'; const W = M.WALLS;
      h += `<p>100 small molecules float past a wall. Each one must <b>touch the wall</b> to get into the blood. They don’t have long!</p><h3>1. How many will a flat, smooth wall catch?</h3>${chips('vg', V.guess, [['2', 'About 2'], ['50', 'About 50'], ['95', 'About 95']], { off: V.on || V.ran >= 0 })}`;
      if (V.ran < 0) return h + row(btn('data-flow="0"', V.on ? 'Watch the screen…' : 'Let them go', false, !V.guess || V.on));
      h += fb(V.guess === '2' ? 'good' : 'info', `${V.guess === '2' ? 'You predicted it. ' : ''}It caught only ${M.caught(0)}. You would starve, even with a full plate!`) + `<h3>2. How could the wall catch more?</h3>${chips('idea', V.idea, [['thick', 'Make the wall thicker'], ['fast', 'Make the food go faster'], ['area', 'Give the wall more surface']], { stack: true })}`;
      if (V.idea && V.idea !== 'area') return h + fb('bad', V.idea === 'thick' ? 'A thick wall is harder to get through. Real villi have a wall that is only one cell thick.' : 'Then the molecules would have even less time to touch the wall.');
      if (!V.idea) return h;
      h += fb('good', 'Yes. A fluffy towel dries you better than a flat sheet, because all of its little loops give it more surface.') + `<h3>3. Test it, one change at a time</h3><table class="t"><tr><th>Wall</th><th>Surface</th><th>Caught</th></tr>${W.slice(0, V.ran + 1).map((w, i) => `<tr><td>${w.name}</td><td>${area(i)} m²</td><td>${M.caught(i)} of 100</td></tr>`).join('')}</table>`;
      if (V.ran < 3) return h + `<p class="small">${W[V.ran + 1].note}</p>` + row(btn(`data-flow="${V.ran + 1}"`, V.on ? 'Watch the screen…' : W[V.ran + 1].name, false, V.on));
      h += `<p class="small">Real numbers: 30 m² is more than a third of a badminton court, all folded up inside you.</p><h3>4. The flat wall has 0.23 m² of surface. The real one has 30 m². About how many times more is that?</h3>${chips('sum', V.sum, [['7', '7 times'], ['30', '30 times'], ['130', '130 times']])}`;
      if (V.sum && V.sum !== '130') h += fb('bad', 'Divide the big number by the small one: 30 ÷ 0.23.');
      if (V.sum === '130') h += fb('good', '30 ÷ 0.23 is about 130.') + S.finished('shape helps the small intestine do its job', 'More surface means that more food gets into the blood in the same time. Your lungs use the same trick with alveoli. So what would happen to someone whose villi went flat?') + row(btn('data-mode="patients"', 'Next: mystery patients'));
      return h;
    },
    click(d) { if (d.vg) V.guess = d.vg; if (d.flow !== undefined && !V.on) Object.assign(V, { i: +d.flow, p: 0, on: true }); if (d.idea) V.idea = d.idea; if (d.sum) V.sum = d.sum; if (d.again) resetV(); },
  };

  // ---- 5. Mystery patients ---------------------------------------------------------------------------------------------------
  const TESTS = [['look', 'Look inside'], ['toilet', 'Test the faeces'], ['diary', 'Ask more questions']], WHERE = { villi: 'small', lactase: 'small', bile: 'gall', pancreas: 'pancreas', watery: 'large', slow: 'large' };
  const Q = {}; const loadP = i => { const p = M.PATIENTS[i]; Object.assign(Q, { i, seen: [], cause: null, tries: 0, ans: null, opts: S.shuffle(p.opts), causes: S.shuffle(M.CAUSES) }); }; Object.assign(Q, { first: 0, done: false }); loadP(0);
  const patientsMode = {
    draw() {
      const p = M.PATIENTS[Q.i], ok = Q.cause === p.k, look = Q.seen.includes('look'); D.body({ t: S.clock, hi: ok ? WHERE[p.k] : undefined }); if (ok) tag(WHERE[p.k]);
      zoom(null, look ? p.scene : 'blank'); title(ok ? p.name : `Patient ${Q.i + 1}: ${p.who}`); if (!look) { S.text('Nothing to see yet', 716, 310, 26, '#fff', 'center', 700); S.text('Choose “Look inside”', 716, 348, 20, '#b9cbdb'); }
      if (ok && p.show !== 'none') { const nm = { water: 'Water', starch: 'Starch', fat: 'Fat', lactose: 'Milk sugar' }[p.show]; [['Healthy', M.absorbed(p.show), '#58c36c'], [p.who, M.absorbed(p.show, p.cond), '#e8705a']].forEach(([a, v, col], i) => { const y = 584 + i * 27; S.text(a, 600, y + 11, 17, '#fff', 'right', 650); D.rect(610, y, 240, 21, 4, 'rgba(255,255,255,.1)'); D.rect(610, y, 2.4 * v, 21, 4, col); S.text(`${Math.round(v)}%`, 858, y + 11, 17, '#fff', 'left', 700); }); S.text(nm, 950, 594, 16, '#b9cbdb'); S.text('taken in', 950, 614, 16, '#b9cbdb'); }
    },
    side() {
      const n = M.PATIENTS.length; if (Q.done) return '<h2>Mystery patients</h2>' + S.finished('you solved all six cases', `You found the cause first time in ${Q.first} of ${n}. Notice the pattern: one small part stopped working, and the whole body felt it. That is why we call it a system.`) + row(btn('data-mode="model"', 'Next: build a model'));
      const p = M.PATIENTS[Q.i], ok = Q.cause === p.k;
      let h = `${upto(Q.i + 1, n, 'Patient')}<h2>${p.who}</h2><p>${p.story}</p><h3>1. Collect evidence (at least two)</h3>${chips('test', '', TESTS.map(([k, l]) => [k, l + (Q.seen.includes(k) ? ' ✓' : '')]))}${Q.seen.map(k => fb('info', `<b>${TESTS.find(t => t[0] === k)[1]}:</b> ${p.tests[k]}`)).join('')}`;
      if (Q.seen.length < 2) return h;
      h += `<h3>2. What has gone wrong?</h3>${chips('cause', Q.cause, Q.causes, { stack: true, off: ok })}`; if (!Q.cause) return h;
      if (!ok) return h + fb('bad', p.wrong[Q.cause] || p.wrong.other);
      h += fb('good', `<b>${p.name}.</b> ${p.why}`) + `<h3>3. ${p.ask}</h3>${chips('ans', Q.ans, Q.opts.map((o, i) => [i, o[0]]), { stack: true })}`;
      if (Q.ans === null) return h; const o = Q.opts[Q.ans]; h += fb(o[1] ? 'good' : 'bad', o[2]); if (o[1]) h += `<p><b>What helps?</b> ${p.help}</p>` + row(btn('data-nextp="1"', Q.i < n - 1 ? 'Next patient' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.test && !Q.seen.includes(d.test)) Q.seen.push(d.test); if (d.cause) { Q.cause = d.cause; Q.tries++; if (Q.tries === 1 && d.cause === M.PATIENTS[Q.i].k) Q.first++; } if (d.ans !== undefined) Q.ans = +d.ans;
      if (d.nextp) { if (Q.i < M.PATIENTS.length - 1) loadP(Q.i + 1); else Q.done = true; } if (d.again) { Q.first = 0; Q.done = false; loadP(0); }
    },
  };

  // ---- 6. Build a model -----------------------------------------------------------------------------------------------------------
  const B = {}; const resetB = () => Object.assign(B, { i: 0, sel: {}, pick: null, stage: 'build', p: null, j: 0, judged: null, right: 0, imp: null, mine: '', opts: M.PARTS.map(p => S.shuffle(p.opts)) }); resetB();
  const modelMode = {
    draw(dt) {
      if (B.stage === 'run') { B.p = Math.min(1, B.p + dt / 16); if (B.p >= 1) { B.stage = 'ran'; S.render(); } }
      const q = M.PARTS[B.i], sel = Object.assign({}, B.sel); if (B.stage === 'build' && B.pick) sel[q.k] = B.pick; D.bench(sel, B.stage === 'build' ? null : B.p, S.clock, B.stage === 'build' ? q.k : null);
      S.text(B.stage === 'build' ? 'Choose a part for each organ' : B.stage === 'run' ? ['Mash', 'Squeeze and mix', 'Push through the stocking', 'Soak up water', 'Out it comes'][B.p < 0.14 ? 0 : B.p < 0.45 ? 1 : B.p < 0.72 ? 2 : B.p < 0.88 ? 3 : 4] : 'Your model digestive system', 500, 38, 28, GOLD, 'center', 800);
    },
    side() {
      if (B.stage === 'build') {
        const q = M.PARTS[B.i], o = B.pick && q.opts.find(x => x[0] === B.pick);
        return `<h2>Build a model</h2>${B.i ? '' : '<p>Scientists use models to show things that are hard to see. You are going to plan one that you could really make in class, with crackers, banana and water as the food.</p>'}${upto(B.i + 1, M.PARTS.length, 'Part')}<h3>${q.part}</h3><p>${q.need}</p>${chips('mat', B.pick, B.opts[B.i].map(x => [x[0], x[1]]), { stack: true, off: o && o[3] })}${o ? fb(o[3] ? 'good' : 'bad', o[2] + (o[3] ? '' : ' Try another one.')) : ''}${o && o[3] ? row(btn('data-nextmat="1"', B.i < M.PARTS.length - 1 ? 'Next part' : 'Finish the model')) : ''}`;
      }
      if (['ready', 'run', 'ran'].includes(B.stage)) return `<h2>Run your model</h2><p>Watch the food go through. Look for what the model does <b>well</b>, and what it <b>leaves out</b>.</p>${row(btn('data-run="1"', B.stage === 'run' ? 'Watch the screen…' : B.stage === 'ran' ? 'Run it again' : 'Run the model', B.stage === 'ran', B.stage === 'run'), B.stage === 'ran' ? btn('data-tojudge="1"', 'Next: judge the model') : '')}${B.stage === 'ran' ? fb('info', 'The yellow liquid in the tray stands for <b>nutrients</b> that went into the blood. The lump under the cup stands for <b>faeces</b>.') : ''}`;
      if (B.stage === 'judge') {
        const [s, k, why] = M.JUDGE[B.j], done = B.judged !== null;
        return `<h2>Judge the model</h2><p>No model is perfect. A good scientist knows where a model works, and where it doesn’t.</p>${upto(B.j + 1, M.JUDGE.length, 'Statement')}<p class="bigq">${s}</p>${chips('judge', B.judged, [['well', 'The model shows this well'], ['poor', 'The model gets this wrong, or leaves it out']], { stack: true, off: done })}${done ? fb(B.judged === k ? 'good' : 'bad', `${B.judged === k ? 'Yes.' : k === 'well' ? 'The model does show this well.' : 'The model doesn’t do this.'} ${why}`) + row(btn('data-nextj="1"', B.j < M.JUDGE.length - 1 ? 'Next' : 'Make it better')) : ''}`;
      }
      return `<h2>Make the model better</h2><p>You judged ${B.right} of ${M.JUDGE.length} correctly. Now choose one weakness to fix.</p>${chips('imp', B.imp, M.IMPROVE.map(x => [x[0], x[1]]), { stack: true })}${B.imp ? `<label class="think">How would you change the model?<textarea id="gutMine" rows="3">${esc(B.mine)}</textarea></label>${chips('ours', B.ours ? 1 : 0, [[1, 'Compare with our idea']])}${B.ours ? fb('info', M.IMPROVE.find(x => x[0] === B.imp)[2]) : ''}` : ''}
        ${B.ours ? `<h3>Make it for real</h3><p class="small">With your teacher, you will need: 2 crackers, a third of a banana, 50 mL of water, 50 mL of vinegar, a fork, a zip-lock bag, one leg of a clean stocking, a tray, paper towels, a paper cup with a small hole in its base, scissors and safety glasses.</p><ol class="small"><li><b>Mash</b> the food with the fork.</li><li>Put it in the bag with the water and vinegar. Seal it, and <b>squeeze</b> for 2 minutes.</li><li>Cut a corner off the bag. Squeeze the mix into the stocking, over the tray.</li><li><b>Push</b> it along the stocking with your hands. Liquid drips out.</li><li>Tip the leftovers onto paper towels, and <b>press</b>.</li><li>Put them in the cup, and <b>push</b> them out through the hole.</li></ol><p class="small">Don’t eat any of it. Check for food allergies first, and wash your hands after.</p>` + S.finished('you built, tested and judged a model', 'You also found ways to improve it, which is how real models get better.') : ''}`;
    },
    input(el) { if (el.id === 'gutMine') B.mine = el.value; },
    click(d) {
      if (d.mat) B.pick = d.mat; if (d.nextmat) { B.sel[M.PARTS[B.i].k] = B.pick; B.pick = null; if (B.i < M.PARTS.length - 1) B.i++; else B.stage = 'ready'; }
      if (d.run) { B.stage = 'run'; B.p = 0; } if (d.tojudge) B.stage = 'judge';
      if (d.judge && B.judged === null) { B.judged = d.judge; if (d.judge === M.JUDGE[B.j][1]) B.right++; } if (d.nextj) { B.judged = null; if (B.j < M.JUDGE.length - 1) B.j++; else B.stage = 'improve'; }
      if (d.imp) { if (d.imp !== B.imp) B.ours = false; B.imp = d.imp; } if (d.ours) B.ours = true; if (d.again) { resetB(); B.ours = false; }
    },
  };

  S.start({ modes: { start: window.Lesson.tab(intro, ['Next: find the parts', 'data-mode="parts"']), parts: partsMode, meal: mealMode, track: trackMode, villi: villiMode, patients: patientsMode, model: modelMode } });
})();
