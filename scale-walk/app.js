// Solar System Scale Walk. The page: walkthrough, place your guess, walk it, race the light, predict and test, fit it on a page, plan a real walk, go further.
(function () {
  'use strict';
  const M = window.ScaleModel, D = window.ScaleDraw, R = window.ScaleRounds, S = window.Stage, K = window.Kit, { chips, fb, btn, row } = window.Poe;
  const { clamp, ease, title, quiz, goal, chip, stars, GOLD } = K, P = M.PLANETS, INK = '#eef6fb';
  const n = R.num, $ = id => document.getElementById(id);
  const bar = t => { S.box(0, 0, 1000, 56, 0, 'rgba(8,16,30,.86)'); title(t); };
  // Metres and millimetres that a student could measure.
  const dist = m => (m < 1 ? `${n(m * 100, 1)} cm` : m < 20 ? `${n(m, 1)} m` : m < 2000 ? `${n(m)} m` : `${n(m / 1000, 1)} km`), size = w => (w >= 10 ? `${n(w / 10, 1)} cm` : `${n(w, w < 0.1 ? 3 : w < 1 ? 2 : 1)} mm`);

  // ---- Start here ------------------------------------------------------------------------------------------------------------
  const line9 = (y, sunR, list) => { D.sun(sunR > 60 ? 40 : 90, y, sunR); list.forEach(([k, x, r]) => D.planet(k, x, y, r)); };
  const intro = [
    { t: 'A drawing you have seen before', p: '<p>Here is a normal drawing of the Solar System. It shows the <b>order</b> of the planets well.</p><p>But something about it is <b>very wrong</b>. You are going to find out what, and why nearly every book does it.</p>',
      fig: () => { stars(); line9(330, 120, P.map((p, i) => [p.k, [205, 262, 326, 388, 492, 640, 775, 888][i], [9, 15, 16, 11, 58, 46, 28, 27][i]])); if (S.on('labels')) P.forEach((p, i) => S.text(p.name, [205, 262, 326, 388, 492, 640, 775, 888][i], i < 4 && i % 2 ? 380 : 435, 16, INK)); title('The Solar System, as most books draw it'); } },
    { t: 'What “to scale” means', p: '<p>A toy car is <b>to scale</b> when every part has shrunk by the <b>same amount</b>. If the car is 20 times shorter, then the wheels and doors are 20 times smaller too.</p><p>A map works in the same way. Every distance shrinks by the same amount.</p>',
      fig: () => { stars(); const car = (x, y, s, wheel) => K.put(x, y, 0, () => { S.ctx.scale(s, s); K.path([[-150, 0], [-150, -46], [-96, -54], [-56, -100], [52, -100], [92, -52], [150, -42], [150, 0]], '#d9534f'); K.path([[-80, -56], [-48, -90], [-6, -90], [-6, -56]], '#a7cbdc'); K.path([[4, -56], [4, -90], [46, -90], [76, -56]], '#a7cbdc'); [-90, 90].forEach(q => { S.dot(q, 0, 28 * wheel, '#20262c'); S.dot(q, 0, 12 * wheel, '#c3ced8'); }); }); car(250, 330, 1.25, 1); car(640, 330, 0.42, 1); car(860, 330, 0.42, 2.1); if (S.on('labels')) { chip('real car', 250, 420); chip('to scale', 640, 420, { col: '#1f6b3a' }); chip('not to scale', 860, 420, { col: '#8c3b2a' }); } title('Everything shrinks by the same amount'); },
      ask: ['On a map, 1 cm stands for 2 km. Two towns are 5 cm apart on the map. How far apart are they really?', ['2.5 km', '7 km', '10 km'], 2, 'Each centimetre stands for 2 km, so 5 cm stands for 5 × 2 = <b>10 km</b>.'] },
    { t: 'Shrink the Sun', p: '<p>The real Sun is about <b>1 400 000 km</b> wide. We will shrink it to a <b>basketball</b>, 24 cm wide.</p><p>1 400 000 ÷ 24 is about 58 000. So in this model, <b>1 cm stands for 58 000 km</b>.</p>',
      fig: (g, t) => { stars(); const f = ease((t - 0.8) / 2.2), r = 250 - 155 * f; if (f < 1) D.sun(500, 330, r); if (f > 0.6) { S.ctx.globalAlpha = clamp((f - 0.6) / 0.4); D.basketball(500, 330, 95); S.ctx.globalAlpha = 1; } if (S.on('labels')) chip(f < 0.7 ? '1 400 000 km' : '24 cm', 500, 560, { size: 24 }); title('The Sun becomes a basketball'); } },
    { t: 'Shrink Earth by the same amount', p: '<p>Earth is about <b>12 800 km</b> wide. Use the same scale:</p><p class="big">12 800 ÷ 58 000 = 0.22 cm</p><p>That is about <b>2 mm</b>, the size of the head of a pin. It takes 109 Earths to reach across the Sun.</p>',
      fig: () => { stars(); D.basketball(330, 330, 200); S.dot(700, 330, 200 * M.by.earth.d / M.SUN, '#6db3e8'); S.ctx.beginPath(); S.ctx.arc(700, 330, 16, 0, 7); S.ctx.strokeStyle = '#fff'; S.ctx.lineWidth = 2; S.ctx.stroke(); if (S.on('labels')) { chip('the Sun', 330, 565, { size: 20 }); chip('Earth, inside the ring', 700, 380, { size: 20 }); } title('Both drawn to the same scale'); },
      ask: ['Jupiter is about 143 000 km wide. How big is it in this model?', ['About 2.5 cm, like a large grape', 'About 10 cm, like an orange', 'About 24 cm, like the basketball'], 0, '143 000 ÷ 58 000 is about 2.5. The biggest planet is only <b>a grape</b> beside a basketball.'] },
    { t: 'Now for the distances', p: '<p>The sizes are done. Next, how far away should each planet be? The distances have to shrink by the <b>same amount</b> as the sizes.</p><ol><li><b>Guess</b> where the planets go</li><li><b>Walk</b> there and see how close you were</li><li><b>Race</b> a flash of light</li><li><b>Predict</b> and test seven surprises</li><li>Try to <b>fit it all on one page</b></li><li><b>Plan</b> a real walk for your school</li></ol><p>A wrong guess is useful here. Almost everybody is surprised.</p>',
      fig: (g, t) => { D.street(3 + Math.min(6, t * 0.8), 80, 500); const X = m => 500 + (m - 3 - Math.min(6, t * 0.8)) * 80; ball(X(0), 500); D.walker(500, 514, t < 7.5 ? t * 0.9 : 0, false); title('The walk starts at the school gate'); } },
  ];
  function ball(x, G) { if (x < -40 || x > 1040) return; S.box(x - 5, G - 44, 10, 48, 2, '#7d8b98'); S.box(x - 12, G - 48, 24, 6, 2, '#59697a'); D.basketball(x, G - 58, 9.6); if (S.on('labels')) chip('the Sun: a basketball', x, G - 88, { size: 15 }); }

  // ---- 1. Place your guess ---------------------------------------------------------------------------------------------------
  const Y = { seq: [], slip: '', pos: { earth: 500, jupiter: 500, neptune: 500 }, set: {}, pick: 'earth', moon: 15, moonSet: false }, SPOTS = ['earth', 'jupiter', 'neptune'], COL = { earth: '#7cc4ff', jupiter: '#ffbd80', neptune: '#a9b8ff' };
  const allSet = () => SPOTS.every(k => Y.set[k]), END = 1000;
  const TRICK = 'My Very Excellent Mother Just Served Us Nachos'.split(' ');
  const pool = S.shuffle(P.map(p => p.k));
  const order = {
    draw() { stars(); D.sun(-60, 330, 120); P.forEach((p, i) => { const x = 128 + i * 112; S.ctx.beginPath(); S.ctx.arc(x, 330, 42, 0, 7); S.ctx.strokeStyle = 'rgba(255,255,255,.35)'; S.ctx.lineWidth = 2; S.ctx.setLineDash([6, 6]); S.ctx.stroke(); S.ctx.setLineDash([]); if (Y.seq[i]) { D.planet(Y.seq[i], x, 330, p.k === 'saturn' ? 23 : 30); S.text(p.name, x, 396, 18, INK, 'center', 700); } else S.text(i + 1, x, 330, 24, '#9fb4c6'); S.text(TRICK[i], x, 270, 17, '#9fb4c6'); }); S.text('Not to scale. This part is only about the order.', 500, 600, 16, '#9fb4c6'); title('Put the planets in order'); },
    side() {
      let h = `<h2>Put the planets in order</h2><p>Click the planets in order, starting with the one <b>closest to the Sun</b>. The words above the circles are a memory trick: each word starts with the same letter as its planet.</p>${chips('order', null, pool.filter(k => !Y.seq.includes(k)).map(k => [k, M.by[k].name]))}`;
      if (Y.slip) h += fb('bad', Y.slip);
      return Y.seq.length === 8 ? h + fb('good', 'That is the right order. The first four are small and rocky. The last four are giants.') + row(btn('data-part="1"', 'Next: guess the distances')) : h;
    },
    click(d) { if (!d.order) return; const i = Y.seq.length; if (P[i].k === d.order) { Y.seq.push(d.order); Y.slip = ''; } else Y.slip = `${M.by[d.order].name} isn’t number ${i + 1}. The next planet starts with the same letter as “${TRICK[i]}”.`; },
  };
  const marks = (k, up) => [Y.pos[k], COL[k], M.by[k].name, up];
  const place = {
    draw() { ball(D.street(4, 80, 330)(0), 330); S.box(0, 330, 1000, 310, 0, '#142739'); D.map(480, END, SPOTS.filter(k => Y.set[k] || k === Y.pick).map((k, i) => marks(k, 26 + 22 * SPOTS.indexOf(k))), { up: 110, down: 60 }); chip(`Your guess for ${M.by[Y.pick].name}: ${n(Y.pos[Y.pick])} m`, 500, 590, { size: 22 }); bar('A 1 km street, starting at the school gate'); },
    press(x, y) { if (y > 340) { Y.pos[Y.pick] = Math.round(clamp((x - 50) / 900) * END); Y.set[Y.pick] = true; } },
    input(el) { if (el.id === 'spot') { Y.pos[Y.pick] = +el.value; Y.set[Y.pick] = true; } },
    side() {
      const k = Y.pick, m = Y.pos[k]; let h = `<h2>Where do the planets go?</h2><p>The Sun is a <b>basketball</b> at the school gate. Earth is the head of a <b>pin</b>, Jupiter is a <b>grape</b> and Neptune is a <b>pea</b>.</p><p>Choose a planet. Then click the map, or use the slider.</p>${chips('spot', k, SPOTS.map(q => [q, `${Y.set[q] ? '✓ ' : ''}${M.by[q].name}`]))}
        <label class="slide" for="spot">Distance from the basketball: ${n(m)} m, about ${n(M.steps(m))} steps</label><input type="range" id="spot" min="1" max="${END}" value="${m}">`;
      if (!allSet()) return h + `<p class="small muted">Place all three planets. Nothing is marked yet.</p>`;
      if (!(Y.pos.earth < Y.pos.jupiter && Y.pos.jupiter < Y.pos.neptune)) return h + fb('bad', 'Check the order. Earth is closest to the Sun, then Jupiter, then Neptune.');
      return h + fb('info', 'Your guesses are saved. You will find out how close they are when you walk past each planet.') + row(btn('data-part="2"', 'Next: guess the Moon'));
    },
    click(d) { if (d.spot) Y.pick = d.spot; },
  };
  const moon = {
    draw() { stars(); const w = 15, x = 60; D.planet('earth', x, 330, w / 2); D.planet('moon', x + Y.moon * w, 330, w * 0.136); S.ctx.beginPath(); S.ctx.arc(x + Y.moon * w, 330, 9, 0, 7); S.ctx.strokeStyle = '#fff'; S.ctx.lineWidth = 1.5; S.ctx.stroke(); if (S.on('labels')) { chip('Earth', x, 380, { size: 16 }); chip('Moon', x + Y.moon * w, 380, { size: 16 }); } chip(`${Y.moon} Earths away`, 500, 500, { size: 24 }); title('How far away is the Moon?'); },
    input(el) { if (el.id === 'moonSpot') { Y.moon = +el.value; Y.moonSet = true; } },
    side() {
      return `<h2>Where does the Moon go?</h2><p>The Moon is about a quarter as wide as Earth. How many Earths would fit in the gap between them?</p><label class="slide" for="moonSpot">The gap: ${Y.moon} Earths</label><input type="range" id="moonSpot" min="1" max="60" value="${Y.moon}">`
        + (Y.moonSet ? fb('info', 'Saved. You will find the answer when you reach Earth on the walk.') + row('<button type="button" class="btn" data-mode="walk">Now walk it</button>') : '<p class="small muted">Move the slider to make your guess.</p>');
    },
    click() {},
  };

  // ---- 2. Walk it --------------------------------------------------------------------------------------------------------------
  const ask = new URLSearchParams(location.search).get('from'), from = M.by[ask] ? M.by[ask].i : -1, BIKE_FROM = 4;
  const V = { m: from < 0 ? 0 : M.metres(P[from].r), next: from + 1, go: false, here: from, val: '', msg: '', guess: {}, done: from === 7, seen: from >= 0 };
  const PPM = 80, GR = 500, bike = () => V.next >= BIKE_FROM && V.next < 8, target = () => M.metres(P[V.next].r), stepNow = () => M.steps(V.m), gapSteps = i => M.steps(M.metres(P[i].r)) - (i ? M.steps(M.metres(P[i - 1].r)) : 0);
  const LINES = {
    mercury: 'Mercury is the smallest planet. In this model it is about as big as a poppy seed.', venus: 'Venus is almost the same size as Earth.', earth: 'This is everyone you know, on the head of a pin.', mars: 'Mars is about half as wide as Earth. You have now walked past all four rocky planets.',
    jupiter: 'Jupiter is the biggest planet, but it is only a grape. You walked through the whole Asteroid Belt on the way here.', saturn: 'Saturn’s rings are more than twice as wide as the planet.', uranus: 'Uranus is so far out that it was only discovered in 1781, with a telescope.', neptune: 'Neptune is the last planet. The basketball is almost 800 m behind you.',
  };
  function arrive() { V.go = false; V.here = V.next; V.m = target(); V.next++; V.val = ''; if (V.next === 8) { V.done = true; V.seen = true; } S.render(); }
  const walk = {
    draw(dt) {
      if (V.go) { V.m += (bike() ? M.BIKE : M.WALK) * dt; if (V.m >= target()) arrive(); }
      const X = D.street(V.m, PPM, GR), lead = 60; ball(X(0), GR); const h = V.here, stopped = !V.go && h >= 0 && Math.abs(V.m - M.metres(P[h].r)) < 0.01;
      const inBelt = V.m > M.metres(M.BELT[0]) && V.m < M.metres(M.BELT[1]);
      D.walker(500 + (stopped ? -lead : V.m ? 0 : 140), GR + 14, V.m * (V.go && bike() ? 1 : 1.4), V.go ? bike() : h >= 3, 1);
      if (h >= 0) { const x = X(M.metres(P[h].r)); if (x > -30 && x < 1030) { S.box(x - 2, GR - 30, 4, 34, 1, '#59697a'); if (stopped) D.lens(P[h].k, x, GR - 33, 790, 212, M.mm(P[h].d), PPM, P[h].name); } }
      if (V.go && inBelt && S.on('labels')) chip('You are in the Asteroid Belt. Can you see it?', 640, 120, { size: 22 });
      S.box(30, 74, 250, 92, 12, 'rgba(8,16,30,.86)'); S.text('Steps from the Sun', 155, 96, 17, '#b8c8d6'); S.text(n(stepNow()), 155, 134, 40, '#8ff0b8', 'center', 800); let y = 190; if (S.on('km')) { chip(`${n(V.m * M.KM_PER_M / 1e6)} million km`, 155, y, { size: 18 }); y += 36; } if (S.on('light')) chip(`light: ${M.lightText(V.m * M.KM_PER_M / 1e6)}`, 155, y, { size: 18 });
      if (S.on('map')) D.map(592, 850, [...P.slice(0, h + 1).map(p => [M.metres(p.r), '#fff', '', 0, 4]), [V.m, GOLD, 'you', 20], ...(V.done ? SPOTS.filter(k => Y.set[k] && Y.pos[k] <= 850).map(k => marks(k, 36)) : [])], { up: 52, down: 42 });
      bar(V.go ? `Looking for ${P[V.next].name}` : stopped ? `You are at ${P[h].name}` : 'Walk to the planets');
    },
    side() {
      const h = V.here; let t = '';
      if (V.go) return `<h2>${bike() ? 'Riding' : 'Walking'} to ${P[V.next].name}</h2><p>${V.guess[V.next] !== undefined ? `You guessed <b>${n(V.guess[V.next])}</b> more steps.` : ''} Watch the step counter.</p>${bike() ? '<p class="small muted">You are riding at a real cycling speed, 18 km/h, and the counter still counts walking steps. The empty street isn’t a mistake. This is what most of the Solar System is like.</p>' : '<p class="small muted">You are walking at a real walking speed, 5 km/h.</p>'}${V.seen ? row(btn('data-skip="1"', 'Jump there', true)) : ''}`;
      if (h >= 0) {
        const p = P[h], g = V.guess[h], real = gapSteps(h); t += `<h2>${p.name}: ${n(M.steps(M.metres(p.r)))} steps from the Sun</h2>`;
        if (g !== undefined) t += fb(Math.abs(g - real) <= Math.max(3, real * 0.15) ? 'good' : 'info', `You guessed ${n(g)} more steps. It took <b>${n(real)}</b>.${Math.abs(g - real) <= Math.max(3, real * 0.15) ? ' That is very close.' : g < real ? ' It was further than you thought.' : ' It was closer than you thought.'}`);
        t += `<p>${LINES[p.k]}</p>`;
        if (p.k === 'earth') t += fb('info', `The Moon is a tiny speck about ${size(M.mm(M.MOON.d))} wide, only ${dist(M.metres(M.MOON.r))} away. That gap is <b>30 Earths</b>.${Y.moonSet ? ` You guessed ${Y.moon}.` : ''} No person has ever travelled much further than that.`);
        if (Y.set[p.k]) t += `<p class="small">On the map, you put ${p.name} at ${n(Y.pos[p.k])} m. It is really at <b>${n(M.metres(p.r))} m</b>.</p>`;
      } else t += '<h2>Walk away from the Sun</h2><p>You are standing beside the basketball. Each step is 75 cm. Before you set off, guess how many steps it is to each planet.</p>';
      if (V.done) return t + end();
      const p = P[V.next]; if (V.next === BIKE_FROM) t += '<p>The next gap is a long one, so you can take your <b>bike</b>.</p>';
      t += `<h3>How many ${h < 0 ? '' : 'more '}steps to ${p.name}?</h3><div class="field"><input id="gap" inputmode="numeric" aria-label="Your guess in steps" value="${V.val}"> steps ${btn('data-set="1"', V.next >= BIKE_FROM ? 'Ride' : 'Walk')}</div>${V.msg ? fb('bad', V.msg) : ''}`;
      return t + (h > 0 ? `<p class="small muted">So far, the gaps were ${P.slice(0, h + 1).map((q, i) => n(gapSteps(i))).join(', ')} steps.</p>` : '');
    },
    input(el) { if (el.id === 'gap') V.val = el.value; },
    click(d) {
      quiz.on(d);
      if (d.set) { const v = parseFloat(V.val.replace(/[\s,]/g, '')); if (!(v > 0)) { V.msg = 'Type a number of steps first. Any guess is fine.'; return; } V.guess[V.next] = Math.round(v); V.msg = ''; V.go = true; }
      if (d.skip) { V.val = ''; arrive(); }
      if (d.jump !== undefined) { V.here = +d.jump; V.m = M.metres(P[V.here].r); }
      if (d.again) { Object.assign(V, { m: 0, next: 0, go: false, here: -1, val: '', msg: '', guess: {}, done: false }); ['gaps', 'room'].forEach(quiz.forget); }
      if (!V.go && d.set === undefined) V.val = '';
    },
  };
  function end() {
    let t = `<h3>Your whole walk</h3><table class="t"><tr><th>Planet</th><th>Steps from the Sun</th><th>Gap</th><th>You guessed</th></tr>${P.map((p, i) => `<tr><td>${p.name}</td><td>${n(M.steps(M.metres(p.r)))}</td><td><b>${n(gapSteps(i))}</b></td><td>${V.guess[i] === undefined ? '' : n(V.guess[i])}</td></tr>`).join('')}</table>`;
    if (allSet()) t += `<h3>Your three guesses on the map</h3><table class="t"><tr><th></th><th>You put it at</th><th>It is really at</th></tr>${SPOTS.map(k => `<tr><td>${M.by[k].name}</td><td>${n(Y.pos[k])} m</td><td><b>${n(M.at(k))} m</b></td></tr>`).join('')}</table>`;
    t += quiz('gaps', '1. Look at the gaps. What is the pattern?', [['They are all about the same', 'Compare the gap to Earth with the gap to Neptune.'], ['They are small near the Sun, and get much bigger after Mars', ''], ['They get smaller as you go out', 'Compare the first gap with the last one.']], 1, 'The four rocky planets are close together near the Sun. The four giant planets are spread far apart.');
    if (quiz.ok('gaps')) t += quiz('room', '2. What is most of the Solar System made of?', [['Planets', 'Put together, all eight planets would fit in your hand. The walk was almost 800 m long.'], ['Asteroids', 'You walked through the whole Asteroid Belt. How much did you see?'], ['Empty space', '']], 2, 'Most of it is <b>empty space</b>. That is what drawings can’t show.');
    if (quiz.ok('room')) t += S.finished('you walked the whole Solar System', 'You went almost 800 m to see eight planets that would all fit in one hand.') + `<p class="small">Go back to look at a planet again:</p>${chips('jump', V.here, P.map((p, i) => [i, p.name]))}${row('<button type="button" class="btn" data-mode="race">Next: race the light</button>')}`;
    return t;
  }

  // ---- 3. Race the light ---------------------------------------------------------------------------------------------------------
  const L = { guess: null, on: false, t: 0, fast: false, won: false, end: false }, DE = M.at('earth'), T_WALK = DE / M.WALK, T_LIGHT = DE / M.LIGHT_M;
  const clock = s => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
  const toEarth = {
    draw(dt) {
      if (L.on && !L.end) { L.t += dt * (L.fast ? 20 : 1); if (!L.won && L.t >= T_WALK) { L.won = true; L.on = false; L.t = T_WALK; S.render(); } if (L.t >= T_LIGHT) { L.t = T_LIGHT; L.end = true; L.on = false; S.render(); } }
      stars(60); const x0 = 90, w = 800, X = m => x0 + w * m / DE, m = Math.min(DE, L.t * M.WALK), q = L.t * M.LIGHT_M; [[190, 90, '#24384c'], [390, 90, '#2b3a2c']].forEach(([y, h, col]) => S.box(40, y, 920, h, 10, col)); for (let j = 0; j <= 25; j += 5) { S.line([[X(j), 480], [X(j), 492]], '#9fb4c6', 2); S.text(`${j} m`, X(j), 508, 15, '#9fb4c6'); }
      D.basketball(X(0) - 18, 235, 10); D.walker(X(m), 476, L.t && !L.won ? m * 1.6 : 0, false, 0.52); if (L.t) { S.line([[X(0), 235], [X(q), 235]], 'rgba(255,225,130,.5)', 5); K.glow(X(q), 235, 34, 'rgba(255,225,130,.9)'); S.dot(X(q), 235, 5, '#fff'); } [235, 435].forEach(y => { S.dot(X(DE), y, 2, '#6db3e8'); S.ctx.beginPath(); S.ctx.arc(X(DE), y, 13, 0, 7); S.ctx.strokeStyle = '#fff'; S.ctx.lineWidth = 2; S.ctx.stroke(); });
      if (S.on('labels')) { chip('light', 90, 166, { size: 17 }); chip('you, walking', 120, 366, { size: 17 }); chip('Earth', X(DE), 166, { size: 17 }); } chip(clock(L.t), 500, 560, { size: 28 }); if (L.on && L.fast) chip('20 times faster', 500, 606, { size: 16, col: '#2f6f8f' }); if (L.t) S.text(`light has gone ${dist(q)}`, 500, 312, 19, GOLD, 'center', 700); title('From the Sun to Earth, in the model');
    },
    side() {
      let h = `<h2>You against light</h2><p>Nothing in the universe is faster than light. It travels <b>300 000 km every second</b>.</p><p>Everything in this model has shrunk, so the light has to shrink too. You are still your normal size, and you walk at normal speed.</p><h3>1. Predict: a flash leaves the Sun as you start walking. Who gets to Earth first?</h3>${chips('who', L.guess, [['light', 'The light'], ['me', 'Me'], ['tie', 'It is a tie']], { stack: true, off: L.t > 0 })}`;
      if (!L.t) return h + row(btn('data-race="1"', 'Start the race', false, !L.guess));
      if (!L.won) return h + '<p class="small muted">The race is in real time.</p>';
      h += `<h3>2. Observe</h3>${fb(L.guess === 'me' ? 'good' : 'info', `${L.guess === 'me' ? 'You predicted it.' : 'Not what you predicted, and that is useful.'} <b>You won easily.</b> It took you ${n(T_WALK)} seconds. By then, the light had only gone ${dist(T_WALK * M.LIGHT_M)}.`)}`;
      if (!L.end) return h + (L.on ? '<p class="small muted">Time is running 20 times faster now. Watch the clock.</p>' : `<p>Now wait for the light to arrive.</p>${row(btn('data-wait="1"', 'Wait for the light'))}`);
      h += fb('info', `The light took <b>${clock(T_LIGHT)}</b>. Real sunlight takes the same time to reach the real Earth.`);
      h += quiz('slowlight', '3. Explain: why could you beat the light?', [['Light is slower than people think', 'Light hasn’t changed. It still goes 300 000 km every second. What did we shrink?'], ['We shrank the distance and the light, but we didn’t shrink you', ''], ['Light slows down as it gets further from the Sun', 'Light keeps the same speed through empty space.']], 1, 'In this model, each of your steps is like more than 4 million real kilometres. No real person or spacecraft can beat light.');
      if (quiz.ok('slowlight')) h += quiz('sunset', '4. You look at a sunset. When did that light leave the Sun?', [['Just now', 'Look at the time on the clock.'], ['About 8 minutes ago', ''], ['Yesterday', 'Look at the time on the clock.']], 1, 'You always see the Sun as it was about <b>8 minutes ago</b>. We say that Earth is about 8 <b>light-minutes</b> from the Sun. (Never look straight at the Sun. It can damage your eyes.)');
      if (quiz.ok('sunset')) h += row(btn('data-part="1"', 'Next: all the way to Neptune'), btn('data-rerun="1"', 'Race again', true));
      return h;
    },
    click(d) { if (d.who) L.guess = d.who; if (d.race && L.guess) L.on = true; if (d.race && L.guess) L.t = 0.001; if (d.wait) { L.on = true; L.fast = true; } if (d.rerun) { Object.assign(L, { guess: null, on: false, t: 0, fast: false, won: false, end: false }); ['slowlight', 'sunset'].forEach(quiz.forget); } },
  };
  const F = { guess: null, on: false, p: 0, done: false }, SECS = 26;
  const toAll = {
    draw(dt) {
      if (F.on) { F.p += dt / SECS; if (F.p >= 1) { F.p = 1; F.on = false; F.done = true; S.render(); } } stars(60); const X = r => 60 + 870 * r / 4515, r = F.p * 4515, y = 250; S.line([[60, y], [940, y]], '#5d7488', 3); D.sun(60, y, 16);
      P.forEach((p, i) => { const hit = F.p > 0 && r >= p.r; D.planet(p.k, X(p.r), y, p.d > 40000 ? 11 : 6); if (hit) { S.ctx.beginPath(); S.ctx.arc(X(p.r), y, 17, 0, 7); S.ctx.strokeStyle = GOLD; S.ctx.lineWidth = 3; S.ctx.stroke(); } const bx = 40 + (i % 4) * 236, by = 390 + Math.floor(i / 4) * 96; S.box(bx, by, 212, 78, 10, hit ? '#2f5670' : '#1c2f42'); S.text(p.name, bx + 106, by + 24, 18, INK); S.text(hit ? M.lightText(p.r) : '?', bx + 106, by + 54, 24, hit ? '#8ff0b8' : '#9fb4c6', 'center', 800); });
      if (F.p > 0 && F.p < 1) { K.glow(X(r), y, 40, 'rgba(255,225,130,.9)'); S.dot(X(r), y, 6, '#fff'); } chip(F.p ? M.lightText(Math.max(3, r)) : 'ready', 500, 130, { size: 28 }); S.text('Spacing to scale. Dots drawn far too big.', 500, 330, 15, '#9fb4c6'); title('A flash of light leaves the Sun');
    },
    side() {
      let h = `<h2>All the way to Neptune</h2><p>Light takes about 8 minutes to reach Earth. Now follow a flash to every planet, with time sped up.</p><h3>Predict: how long does light take to reach Neptune?</h3>${chips('nep', F.guess, [['20', 'About 20 minutes'], ['1', 'About 1 hour'], ['4', 'About 4 hours'], ['3', 'About 3 days']], { stack: true, off: F.p > 0 })}`;
      if (!F.p) return h + row(btn('data-flash="1"', 'Send the flash', false, !F.guess)); if (!F.done) return h + '<p class="small muted">Watch each planet’s time appear.</p>';
      h += fb(F.guess === '4' ? 'good' : 'info', `${F.guess === '4' ? 'You predicted it. ' : ''}Light takes about <b>4 hours</b> to reach Neptune.`) + quiz('lm', '1. Jupiter is 43 light-minutes from the Sun, and Earth is about 8. How many times as far away is Jupiter?', [['About 5 times', ''], ['About 35 times', 'That is 43 − 8. “How many times” means that you divide.'], ['About 340 times', 'That is 43 × 8. “How many times” means that you divide.']], 0, '43 ÷ 8 is about <b>5</b>. A time for light works like a distance.');
      if (quiz.ok('lm')) h += quiz('ly', '2. So what does a light-minute measure?', [['Time', 'It has “minute” in its name, but look at how you just used it.'], ['Distance', ''], ['Brightness', 'Light-minutes don’t tell you how bright something is.']], 1, 'A <b>light-minute</b> is the <b>distance</b> that light travels in one minute. A <b>light-year</b> is the distance that it travels in one year.');
      if (quiz.ok('ly')) h += S.finished('you can measure space with light', 'Light-minutes work well inside the Solar System. For stars, astronomers use light-years.') + row('<button type="button" class="btn" data-mode="predict">Next: predict and test</button>');
      return h;
    },
    click(d) { if (d.nep) F.guess = d.nep; if (d.flash && F.guess) { F.on = true; F.p = 0.0001; } if (d.again) { Object.assign(F, { guess: null, on: false, p: 0, done: false }); ['lm', 'ly'].forEach(quiz.forget); } },
  };

  // ---- 5. Fit it on a page ----------------------------------------------------------------------------------------------------------
  const Q = { stage: 0, both: 6, size: 5, dist: 8.2, small: false, got: [false, false, false] }, PX = 860 / M.PAGE, PY = 330;
  const now = () => (Q.stage < 3 ? M.page(Q.both, Q.both) : M.page(Q.size, Q.dist, Q.small));
  const note = s => { const v = 10 ** s; return v >= 1e6 ? `${n(v / 1e6, 1)} million km` : `${n(Number(v.toPrecision(2)))} km`; };
  const paper = {
    draw() {
      const p = now(), c = S.ctx, x0 = 70, X = v => x0 + v * PX; S.box(x0 + 8, 88, 860, 480, 4, 'rgba(0,0,0,.45)'); S.box(x0, 80, 860, 480, 4, '#fdfcf6'); c.save(); c.beginPath(); c.rect(x0, 80, 860, 480); c.clip(); for (let y = 120; y < 560; y += 30) S.line([[x0, y], [930, y]], '#e2eaf1', 1); S.line([[x0, PY], [930, PY]], '#c4ced8', 1.5);
      p.rows.filter(q => q.on).slice().reverse().forEach(q => { const r = q.mm / 20 * PX; if (r > 0.6) D.planet(q.k, X(q.x), PY, r); }); const sr = p.sun / 2 * PX; if (sr > 0.5) { S.dot(x0, PY, sr, '#ffc53d'); S.ctx.beginPath(); S.ctx.arc(x0, PY, sr, 0, 7); S.ctx.strokeStyle = '#ef9a26'; S.ctx.lineWidth = 2; S.ctx.stroke(); }
      if (S.on('labels')) { let last = -99, lift = 0; p.rows.filter(q => q.on).forEach(q => { const x = X(q.x); lift = x - last < 74 ? (lift + 1) % 4 : 0; last = x; const y = PY + Math.max(26, q.mm / 20 * PX + 14) + lift * 34 + 16; if (!q.seen || q.hidden) { S.ctx.beginPath(); S.ctx.arc(x, PY, 7, 0, 7); S.ctx.strokeStyle = '#8a3b2c'; S.ctx.lineWidth = 1.5; S.ctx.stroke(); } S.line([[x, PY + 9], [x, y - 11]], '#9aa7b3', 1); S.text(q.name, clamp(x, x0 + 34, 895), y, 15, q.hidden ? '#a5541f' : '#26343f', 'center', 700); }); } c.restore();
      const off = p.rows.filter(q => !q.on); if (off.length) { const f = off[0], far = off[off.length - 1], show = v => dist(v / 100); S.text(`Off the page: ${f.name} at ${show(f.x)}${off.length > 1 ? ` … ${far.name} at ${show(far.x)}` : ''} ›`, 915, 110, 17, '#a5541f', 'right', 700); }
      chip(`${p.on} of 8 on the page`, 200, 604, { size: 17, col: p.on === 8 ? '#1f6b3a' : '#5a4030' }); chip(`${p.seen} of 8 big enough to see`, 500, 604, { size: 17, col: p.seen === 8 ? '#1f6b3a' : '#5a4030' }); chip(p.toScale ? 'to scale' : 'NOT TO SCALE', 800, 604, { size: 17, col: p.toScale ? '#2f6f8f' : '#a32b22' }); title('One page, 30 cm wide');
    },
    side() {
      const p = now(), sl = (id, label, v, lo, hi) => `<label class="slide" for="${id}">${label}: 1 cm stands for ${note(v)}</label><input type="range" id="${id}" min="${lo}" max="${hi}" step="0.05" value="${v}">`; let h = '<h2>Fit it on a page</h2>';
      if (Q.stage === 0) return h + `<p>You are drawing the Solar System for a book. The Sun is at the left edge. Use <b>one scale</b> for everything, so the drawing is honest.</p>${sl('both', 'Scale', Q.both, 4, 8.5)}<h3>Job 1</h3>${goal(p.on === 8, 'Get all eight planets on the page')}${p.on === 8 ? fb('info', `They all fit. But how many can you see? Earth is only ${size(p.rows[2].mm)} wide, far too small to see. Even the Sun is only ${size(p.sun * 10)} wide.`) + row(btn('data-stage="1"', 'Next job')) : ''}`;
      if (Q.stage === 1) return h + `<p>Now make a drawing where people can <b>see</b> the planets. Keep one scale. A dot has to be at least half a millimetre wide.</p>${sl('both', 'Scale', Q.both, 4, 8.5)}<h3>Job 2</h3>${goal(p.seen === 8, 'Make all eight planets big enough to see')}${p.seen === 8 ? fb('info', `They are big enough, but they aren’t on the page. Even Mercury would be ${dist(p.rows[0].x / 100)} away, and Neptune would be ${dist(p.rows[7].x / 100)} away.`) + row(btn('data-stage="2"', 'Next')) : ''}`;
      if (Q.stage === 2) { h += `<p>One scale put every planet on the page. Another scale made every planet big enough to see.</p>${sl('both', 'Scale', Q.both, 4, 8.5)}${quiz('one', 'Can one scale do both jobs?', [['Yes, if you find exactly the right place on the slider', 'Try it. Watch both counters under the page.'], ['Yes, if you turn the page sideways', 'The page is already sideways. You would need one hundreds of metres long.'], ['No. You have to choose', '']], 2, 'It is <b>impossible</b> on one page. The gaps are thousands of times bigger than the planets.')}`; return h + (quiz.ok('one') ? row(btn('data-stage="3"', 'So how do books do it?')) : ''); }
      h += `<p>Books <b>cheat</b>. They use one scale for sizes and a different scale for distances. Now you can too.</p>${sl('size', 'Sizes', Q.size, 4, 8.5)}${sl('dist', 'Distances', Q.dist, 4, 8.5)}${row(btn('data-small="1"', Q.small ? '✓ Sun drawn too small' : 'Cheat again: shrink only the Sun', true))}<h3>Job 3</h3>${goal(p.on === 8, 'All eight planets on the page')}${goal(p.seen === 8, 'All eight big enough to see')}${goal(p.on === 8 && !p.hidden, 'No planet hidden behind the Sun')}`;
      if (p.on === 8 && p.seen === 8 && p.hidden) h += fb('info', `The Sun is so big that it covers ${p.hidden === 1 ? 'one planet' : `${p.hidden} planets`}. Most books cut the Sun off at the edge of the page, or draw it too small.`);
      if (p.clear) h += quiz('cheat', 'You made a normal book drawing. What does it get wrong?', [['The order of the planets', 'The order is right. Look at the red label under the page.'], ['How big the planets are compared with the distances between them', ''], ['Nothing. It is a good drawing', 'It is a useful drawing. But look at the red label under the page.']], 1, 'The planets look thousands of times too big for the gaps. A good drawing says <b>“not to scale”</b>, so that readers know.');
      if (p.clear && quiz.ok('cheat')) h += quiz('job', 'You want to show a friend how <b>empty</b> space is. Which model is best?', [['A drawing in a book', 'A page can’t show the real gaps.'], ['A walk down the street, with one scale for everything', ''], ['A poster with bigger planets', 'Bigger planets make the gaps look even smaller.']], 1, 'Every model shows some things well and other things badly. You choose the model that suits the job.');
      if (p.clear && quiz.ok('cheat') && quiz.ok('job')) h += S.finished('you know what drawings leave out', 'No drawing of the whole Solar System on one page can show the sizes and the distances with the same scale.') + row('<button type="button" class="btn" data-mode="plan">Next: plan a real walk</button>');
      return h;
    },
    input(el) { const v = +el.value; if (el.id === 'both') Q.both = v; if (el.id === 'size') Q.size = v; if (el.id === 'dist') Q.dist = v; },
    click(d) { quiz.on(d); if (d.stage) { Q.stage = +d.stage; if (Q.stage === 3) Object.assign(Q, { size: 6, dist: 6, small: false }); } if (d.small) Q.small = !Q.small; if (d.again) { Object.assign(Q, { stage: 0, both: 6, small: false }); ['one', 'cheat', 'job'].forEach(quiz.forget); } },
  };

  // ---- 6. Plan a real walk --------------------------------------------------------------------------------------------------------------
  const BALLS = [['24', 'Basketball (24 cm)'], ['22', 'Soccer ball (22 cm)'], ['6.7', 'Tennis ball (6.7 cm)'], ['4', 'Ping-pong ball (4 cm)'], ['1.6', 'Marble (1.6 cm)']], T = { how: 'space', ball: '6.7', len: '100', last: 'neptune', step: '75', got: {} };
  const num = (v, lo, hi, d) => { const x = parseFloat(v); return x >= lo && x <= hi ? x : d; };
  const current = () => { const len = num(T.len, 5, 5000, 100); return M.plan(T.how === 'ball' ? M.fromBall(+T.ball) : M.fromSpace(T.last, len), T.last); };
  const stepOf = m => { const v = m / (num(T.step, 30, 150, 75) / 100); return v < 10 ? n(v, 1) : n(v); };
  function mark() { if (T.how !== 'space') return; const p = current(), i = M.by[T.last].i, len = num(T.len, 5, 5000, 0); if (i === 7) T.got.nep = true; if (len === 100 && p.rows[2] && p.rows[2].mm >= 1 && i >= 4) T.got.hundred = true; }
  const planner = {
    draw() {
      const p = current(), last = p.rows[p.rows.length - 1], X = m => 90 + 820 * m / last.m; K.stars(40, 100); S.ctx.fillStyle = K.grad(0, 90, 0, 400, '#4f8f45', '#3a7436'); S.ctx.fillRect(0, 90, 1000, 260); for (let i = 0; i < 10; i += 2) S.box(i * 100, 90, 100, 260, 0, 'rgba(255,255,255,.05)'); S.ctx.beginPath(); S.ctx.ellipse(500, 220, 470, 112, 0, 0, 7); S.ctx.strokeStyle = 'rgba(255,255,255,.75)'; S.ctx.lineWidth = 3; S.ctx.stroke();
      S.line([[90, 220], [910, 220]], 'rgba(255,255,255,.5)', 2, [8, 6]); D.sun(90, 220, 12); let lastX = 0, k = 0; p.rows.forEach(q => { const x = X(q.m); k = x - lastX < 72 ? k + 1 : 0; lastX = x; S.dot(x, 220, 5, '#fff'); if (S.on('labels')) { const y = k % 2 ? 220 + 26 + 20 * Math.floor(k / 2) : 220 - 26 - 20 * Math.floor(k / 2); S.text(q.name, x, y, 15, '#fff', 'center', 750); } }); chip(`${dist(last.m)} from the Sun to ${last.name}`, 500, 372, { size: 18 });
      S.box(0, 400, 1000, 240, 0, '#fdfcf6'); S.text('Bead sizes compared with each other', 20, 420, 15, '#52677a', 'left', 650); const most = Math.max(...p.rows.map(q => q.mm)), sc = 46 / (most / 2) ; p.rows.forEach((q, i) => { const x = 74 + i * 122, r = Math.max(0.8, q.mm / 2 * sc); D.planet(q.k, x, 500, q.k === 'saturn' ? r * 0.98 : r); S.text(q.name, x, 566, 16, '#26343f', 'center', 750); S.text(size(q.mm), x, 588, 16, q.mm < 0.5 ? '#a32b22' : '#26343f'); S.text(M.like(q.mm).replace(/^an? /, '').replace(/^the /, ''), x, 610, 12.5, '#52677a'); }); bar('Your plan');
    },
    input(el) { if (el.id in { len: 1, step: 1, ball: 1, last: 1 }) T[el.id] = el.value; if (el.tagName === 'SELECT') setTimeout(() => { mark(); S.render(); }, 0); },
    side() {
      const p = current(), last = p.rows[p.rows.length - 1], sel = (id, list) => `<select id="${id}">${list.map(([v, t]) => `<option value="${v}" ${v === T[id] ? 'selected' : ''}>${t}</option>`).join('')}</select>`, tiny = p.rows.filter(q => q.mm < 0.5).map(q => q.name);
      let h = `<h2>Plan a walk for your school</h2><p>Choose what you know first. The plan works out the rest with one scale.</p>${chips('how', T.how, [['space', 'I know how much space we have'], ['ball', 'I have a ball for the Sun']])}`;
      h += T.how === 'ball' ? `<div class="field"><label for="ball">The Sun is a</label> ${sel('ball', BALLS)}</div>` : `<div class="field"><label for="len">We have</label> <input id="len" inputmode="decimal" value="${T.len}"> m of space ${btn('data-calc="1"', 'Work it out')}</div>`;
      if (T.how === 'space' && num(T.len, 5, 5000, 0) === 0) h += fb('bad', 'Type a length from 5 m to 5000 m. Until then, the plan uses 100 m.');
      h += `<div class="field"><label for="last">Last planet</label> ${sel('last', P.slice(2).map(q => [q.k, q.name]))}</div><div class="field"><label for="step">One of my steps is</label> <input id="step" inputmode="decimal" value="${T.step}"> cm ${btn('data-calc="1"', 'Update', true)}</div>`;
      h += `<p class="big">Sun: ${size(p.sun)} wide, like ${M.like(p.sun)}</p><table class="t"><tr><th>Planet</th><th>Bead</th><th>From the Sun</th><th>Steps</th></tr>${p.rows.map(q => `<tr><td>${q.name}</td><td>${size(q.mm)}</td><td>${dist(q.m)}</td><td>${stepOf(q.m)}</td></tr>`).join('')}</table>`;
      if (tiny.length) h += fb('bad', `${tiny.length > 3 ? `${tiny.length} of the beads` : tiny.join(' and ')} would be smaller than half a millimetre. Use a dot on a sticky note, and write on it that the dot is too big. ${T.how === 'ball' ? 'Or choose a bigger ball.' : 'Or leave out the furthest planets.'}`);
      if (last.m > 1500) h += fb('info', `This walk is ${dist(last.m)} long. That may be too far for one lesson.`);
      h += `${row(btn('data-print="1"', 'Print this plan'))}<h3>Two challenges</h3>${goal(T.got.nep, 'Plan a walk that goes all the way to <b>Neptune</b> on your oval')}${goal(T.got.hundred, 'You have <b>100 m</b>. Make Earth at least <b>1 mm</b> wide, and keep <b>Jupiter</b> in the walk')}`;
      if (T.got.hundred) h += quiz('trade', 'What did you have to give up in the second challenge?', [['Nothing', 'Count the planets in that plan.'], ['The furthest planets', ''], ['Using one scale for everything', 'The plan always uses one scale.']], 1, 'To make Earth bigger, <b>everything</b> has to get bigger, so the outer planets go past the end of the oval. That is the same problem you had with the page.') + (quiz.ok('trade') ? row(btn('data-part="1"', 'Next: scale sums')) : '');
      return h;
    },
    click(d) { if (d.how) { T.how = d.how; } if (d.calc || d.how) mark(); if (d.print) print(); },
  };
  function print() {
    const p = current(), last = p.rows[p.rows.length - 1]; $('sheet').innerHTML = `<h1>Solar System scale walk</h1><p>Name: ______________________ &nbsp; Class: ____________</p><p><b>One scale for everything:</b> 1 metre stands for ${n(Number((p.kmPerM / 1e6).toPrecision(3)), 2)} million km. One step is ${n(num(T.step, 30, 150, 75))} cm.</p><p><b>Sun:</b> ${size(p.sun)} wide, like ${M.like(p.sun)}. Put it at the start. The whole walk is ${dist(last.m)}.</p>
      <table><tr><th>Planet</th><th>Bead size</th><th>Looks like</th><th>Distance from the Sun</th><th>Steps from the Sun</th><th>My guess (steps)</th></tr>${p.rows.map(q => `<tr><td>${q.name}</td><td>${size(q.mm)}</td><td>${M.like(q.mm)}</td><td>${dist(q.m)}</td><td>${stepOf(q.m)}</td><td></td></tr>`).join('')}</table>
      <p>Beads under half a millimetre are too small to see. Use a dot on a sticky note, and write “too big” on it.</p><p>1. What surprised you on the walk?</p><div class="write"></div><div class="write"></div><p>2. What does this model show well?</p><div class="write"></div><div class="write"></div><p>3. What does this model show badly? How could you improve it?</p><div class="write"></div><div class="write"></div><p>The planets never line up like this. They are spread all around the Sun, and they keep moving. Never look straight at the Sun.</p>`;
    document.body.classList.add('has-sheet'); window.print();
  }
  window.addEventListener('afterprint', () => document.body.classList.remove('has-sheet'));

  const pickOne = (r, a) => a[Math.floor(r() * a.length)];
  const beads = (list, foot) => () => { stars(60); list.forEach(([k, x, r, t]) => { if (k === 'ball') D.basketball(x, 320, r); else D.planet(k, x, 320, r); chip(t, x, 320 + r + 40, { size: 20 }); }); if (foot) S.text(foot, 500, 590, 17, '#9fb4c6'); };
  const sums = window.Poe.numbers({
    title: 'Scale sums', done: ['you can use a scale', 'The rule is always the same: divide the real size or distance by what one unit stands for.'], next: null,
    make: [
      r => { const [k, d] = pickOne(r, [['venus', 12000], ['mars', 7000], ['uranus', 51000]]); return { title: 'A bead for a planet', story: `In a model, <b>1 mm stands for 1000 km</b>. ${M.by[k].name} is about ${n(d)} km wide.`, ask: 'How wide should its bead be?', answer: d / 1000, unit: 'mm', tol: 0.05, tip: 'How many lots of 1000 km are there in the real width? Divide.', work: `${n(d)} ÷ 1000 = <b>${d / 1000} mm</b>`, draw: beads([[k, 500, 110, `${M.by[k].name}: ${n(d)} km wide`]]) }; },
      r => { const [k, v] = pickOne(r, [['jupiter', 780], ['mars', 230], ['earth', 150]]); return { title: 'How far away?', story: `In another model, <b>1 m stands for 10 million km</b>. ${M.by[k].name} is about ${v} million km from the Sun.`, ask: 'How far from the Sun should you put it?', answer: v / 10, unit: 'm', tol: 0.05, tip: 'How many lots of 10 million km are there in the real distance? Divide.', work: `${v} ÷ 10 = <b>${v / 10} m</b>`, draw: beads([['ball', 200, 60, 'the Sun'], [k, 800, 30, `${M.by[k].name}: ${v} million km`]], 'Not to scale') }; },
      r => { const w = pickOne(r, [2, 3, 5, 10]); return { title: 'Where does the Moon go?', story: `Your Earth bead is <b>${w} mm</b> wide. The Moon is <b>30 Earths</b> away.`, ask: 'How far from Earth should you put the Moon?', answer: w * 30 / 10, unit: 'cm', tol: 0.05, tip: 'Find 30 lots of the bead in millimetres. Then change it to centimetres: 10 mm is 1 cm.', work: `30 × ${w} = ${30 * w} mm, and ${30 * w} ÷ 10 = <b>${w * 3} cm</b>`, draw: beads([['earth', 200, 70, `Earth: ${w} mm wide`], ['moon', 800, 19, 'the Moon']], 'Not to scale') }; },
      () => ({ title: 'How long is the walk?', story: 'You want an Earth that is <b>1 mm</b> wide, so <b>1 mm stands for about 13 000 km</b>. That means 1 m stands for 13 million km. Neptune is 4500 million km from the Sun.', ask: 'How long does the walk have to be?', answer: 4500 / 13, unit: 'm', tol: 2.5, tip: 'How many lots of 13 million km are there in 4500 million km? A calculator is fine. Round your answer to the nearest metre.', work: '4500 ÷ 13 = <b>346 m</b>. That is more than three football fields, for an Earth as big as a poppy seed.', draw: beads([['ball', 170, 70, 'the Sun'], ['earth', 420, 14, 'Earth: 1 mm'], ['neptune', 850, 40, 'Neptune: ? m away']], 'Not to scale') }),
    ],
  });
  const sumsTab = Object.assign({}, sums, { side: () => sums.side() + (sums.side().includes('class="done"') ? row(btn('data-part="2"', 'Next: judge the model')) : '') });

  const CLAIMS = [['How big the planets are compared with each other', 'well', 'Every bead uses the same scale.'], ['How empty space is', 'well', 'Long stretches of the walk have nothing in them.'], ['That the planets move around the Sun', 'badly', 'The beads stay still. Real planets never stop.'], ['Which side of the Sun each planet is on', 'badly', 'The beads are all in one line. Real planets are spread all around the Sun.'], ['How the gaps change as you go further out', 'well', 'You can count the steps in each gap.'], ['What the planets are made of', 'badly', 'A bead doesn’t tell you about rock, gas or ice.']], J = { a: {}, text: '', show: false };
  const right = () => CLAIMS.filter((c, i) => J.a[i] === c[1]).length;
  const judge = {
    draw() { D.street(26, 80, GR); ball(500 - 26 * 80, GR); [[330, 'mercury'], [500, 'earth'], [670, 'mars']].forEach(([x, k], i) => { D.walker(x, GR + 14, i * 1.1, false, 0.95); }); chip('What does a scale walk show well?', 500, 120, { size: 24 }); bar('Judge the model'); },
    side() {
      let h = `<h2>Judge the model</h2><p>Every model shows some things well and other things badly. Decide for each one.</p>${CLAIMS.map((c, i) => { const v = J.a[i]; return `<div class="goal ${v === c[1] ? 'done' : ''}"><b>${c[0]}</b>${chips('claim', v && `${i}:${v}`, [[`${i}:well`, 'Shows it well'], [`${i}:badly`, 'Shows it badly']])}${v ? `<span class="small">${v === c[1] ? `✓ ${c[2]}` : 'Think about the walk again. What did you see?'}</span>` : ''}</div>`; }).join('')}`;
      if (right() < CLAIMS.length) return h;
      h += `<h3>Last question</h3><p>A friend says: “The scale walk is useless, because real planets aren’t in a line.” Do you agree? Use one thing the model shows <b>well</b> and one thing it shows <b>badly</b>.</p><label class="think">Your answer<textarea id="reply" rows="4">${J.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea></label>${row(btn('data-reply="1"', 'Compare with a sample answer', true))}`;
      if (J.show) h += (J.text.trim().length < 15 ? fb('bad', 'Write your own answer first. One or two sentences is enough.') : fb('info', '<b>Sample answer:</b> I don’t agree. The walk is wrong about where the planets are, because they are spread around the Sun and keep moving. But it uses one scale for sizes and distances, so it shows how small the planets are and how empty space is. A drawing in a book can’t do that. It is a good model for distances, but not for how planets move.') + S.finished('you judged a model like a scientist', 'All models leave something out. Good scientists say what their model can and can’t show.') + row('<button type="button" class="btn" data-mode="further">Go further: past Neptune</button>'));
      return h;
    },
    input(el) { if (el.id === 'reply') J.text = el.value; },
    click(d) { if (d.claim) { const [i, v] = d.claim.split(':'); J.a[i] = v; } if (d.reply) J.show = true; if (d.again) Object.assign(J, { a: {}, text: '', show: false }); },
  };

  S.start({ modes: {
    start: window.Lesson.tab(intro, ['Start: place your guess', 'data-mode="guess"']),
    guess: K.tabs('guess', ['Order', 'Distances', 'The Moon'], [order, place, moon]), walk, race: K.tabs('race', ['You against light', 'All the way to Neptune'], [toEarth, toAll]),
    predict: window.Poe.predict({ title: 'Predict and test', rounds: R.main, done: ['you tested seven surprises', 'You used one scale to answer questions about moons, planets, spacecraft and stars.'], next: ['Next: fit it on a page', 'page'] }),
    page: paper, plan: K.tabs('plan', ['Make a plan', 'Scale sums', 'Judge the model'], [planner, sumsTab, judge]),
    further: window.Poe.predict({ title: 'Go further', rounds: R.further, done: ['you went past the planets', 'You can also drive through a real model. On the <a href="https://www.visitnsw.com/destinations/country-nsw/warrumbungle-area/coonabarabran/attractions/worlds-largest-virtual-solar-system-drive" target="_blank" rel="noopener">Solar System Drive near Coonabarabran</a>, the Sun is the big telescope dome at Siding Spring, and Neptune is about 120 km away by its scale.'] }),
  } });
  window.ScaleApp = { Y, V, L, F, Q, T, J };
})();
