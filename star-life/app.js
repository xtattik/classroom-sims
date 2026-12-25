// Star Life Lab. The page: walkthrough, make a star, one photo many ages, predict and test, black holes, star detective.
(function () {
  'use strict';
  const M = window.StarModel, D = window.StarDraw, S = window.Stage, K = window.Kit, { chips, fb, btn, row } = window.Poe;
  const { ease, clamp, quiz, goal, GOLD } = K, on = S.on;
  const title = t => { S.box(0, 0, 1000, 56, 0, 'rgba(8,16,30,.82)'); K.title(t); };
  const night = () => { S.box(0, 0, 1000, 640, 0, '#070b18'); K.stars(110); };
  const scaleNote = () => S.text('not to scale', 930, 622, 15, 'rgba(255,255,255,.65)');

  // ---- Start here --------------------------------------------------------------------------------------------------------
  const intro = [
    { t: 'What is a star?', p: '<p>A star is a giant ball of very hot gas. Our <b>Sun</b> is a star. The others look tiny only because they are so far away.</p><p>In the middle of a star, small atoms (hydrogen) join together to make bigger ones (helium). This is called <b>nuclear fusion</b>. It gives out the light and heat.</p>', fig: (g, t) => { night(); D.star(500, 345, 165, D.COL.yellow, t); K.glow(500, 345, 62 + 6 * Math.sin(t * 2), 'rgba(255,255,255,.95)'); if (on('labels')) { S.line([[545, 320], [720, 215]], 'rgba(255,255,255,.8)', 2); K.chip('fusion happens in the middle', 800, 200); } title('A star makes its own light'); }, ask: ['Hydrogen is the star’s fuel. What will happen one day?', ['The star will make more hydrogen', 'Nothing. Stars last forever', 'The fuel will run out'], 2, 'Every star has a limited amount of fuel. When the fuel in the middle runs out, the star starts to die.'] },
    { t: 'A tug of war', p: '<p>Two things are always fighting inside a star:</p><ul><li><b>Gravity</b> pulls the gas <b>in</b> (blue arrows)</li><li><b>Hot gas</b> pushes <b>out</b> (yellow arrows)</li></ul><p>While the star has fuel, they are balanced. The star stays the same size for a very long time.</p>', fig: (g, t) => { night(); D.star(500, 345, 120, D.COL.yellow, t); D.forces(500, 345, 120, 1); if (on('labels')) { K.chip('gravity pulls in', 170, 170, { col: '#174a6b' }); K.chip('hot gas pushes out', 830, 170, { col: '#6b5210' }); } title('A steady star is balanced'); }, ask: ['The fuel runs out, so the push gets weaker. What happens to the middle of the star?', ['Gravity wins and squashes it', 'It floats away', 'It stays the same'], 0, 'Gravity never runs out. With less push from the hot gas, the middle of the star gets squashed.'] },
    { t: 'Big numbers', p: '<p>Stars live for a <b>very</b> long time.</p><ul><li>1 <b>million</b> years = 1 000 000 years</li><li>1 <b>billion</b> years = 1 000 000 000 years, or a thousand million</li></ul><p>The pyramids in Egypt are only about 4500 years old. The Sun is about 5 billion years old, and it is only halfway through its life.</p>', fig: (g, t) => { night(); D.star(500, 210, 70, D.COL.yellow, t); S.box(120, 400, 760, 34, 17, 'rgba(255,255,255,.16)'); S.box(120, 400, 380, 34, 17, GOLD); S.dot(500, 417, 13, '#fff'); if (on('labels')) { S.text('the Sun is born', 120, 460, 18, '#fff', 'left'); S.text('fuel runs out', 880, 460, 18, '#fff', 'right'); K.chip('now: about 5 billion years old', 500, 370); } title('The Sun is halfway through its life'); } },
    { t: 'What you will do', p: '<ol><li><b>Make</b> three stars and watch each one live and die</li><li>Put a <b>photo</b> of the sky in order</li><li><b>Predict</b> some surprising things, and test them</li><li>Get close to a <b>black hole</b></li><li>Be a <b>detective</b> with real objects in the sky</li></ol><p>It is fine to get a prediction wrong. That is how you find out something new.</p>', fig: (g, t) => { night(); D.mini('cloud', 170, 330, 1.3, t); D.mini('blue', 390, 330, 1.5, t); D.mini('supergiant', 610, 330, 1.2, t); D.mini('hole', 840, 330, 1.5, t); title('How will your star end?'); } },
  ];

  // ---- 1. Make a star ------------------------------------------------------------------------------------------------------
  const q0 = new URLSearchParams(location.search).get('star');
  const A = { who: M.STARS[q0] ? q0 : 'sun', guess: null, i: -1, t: 0, got: {} };
  const SECS = { cloud: 7, steady: 9, giant: 6, supergiant: 6, shell: 6, supernova: 8, dwarf: 6, neutron: 6, hole: 6 };
  const SAY = {
    cloud: () => '<p>A star begins as a <b>nebula</b>, a huge cloud of gas and dust. Gravity slowly pulls the gas together. The middle gets hotter and hotter until fusion starts. <b>A star is born.</b></p>',
    steady: k => `<p>Now the star shines steadily and uses its hydrogen fuel. The push and the pull are balanced.</p><p>This star shines for about <b>${M.STARS[k].life}</b>.</p>${k === 'sun' ? '' : '<p>It is <b>blue</b>, because its surface is much hotter than the Sun’s. It is very bright, so it uses its fuel very fast.</p>'}`,
    giant: () => '<p>The fuel in the middle has run out. Gravity squashes the middle, and that makes it even hotter. The extra heat makes the outside puff up. The outside cools as it spreads, so it glows <b>red</b>.</p><p>The star is now a <b>red giant</b>.</p>',
    supergiant: () => '<p>The fuel in the middle has run out. The middle gets squashed and very hot, and the outside swells and cools to <b>red</b>.</p><p>This star is so big that it is called a <b>red supergiant</b>.</p>',
    shell: () => '<p>The star gently puffs its outer gas into space. The glowing gas is called a <b>planetary nebula</b>.</p><p class="small muted">The name is a mistake from long ago. It has nothing to do with planets. It just looked round, like a planet, in early telescopes.</p>',
    dwarf: () => '<p>Only the small, hot middle is left. It is a <b>white dwarf</b>, about as big as the Earth. It has no fuel, so it slowly cools down over billions of years.</p><p><b>No explosion. This is how our Sun will end.</b></p>',
    supernova: () => '<p>The middle of the star can’t hold itself up any longer. It <b>collapses in less than a second</b>. Then the rest of the star is blasted into space.</p><p>This is a <b>supernova</b>. For a few weeks, one star can shine brighter than a whole galaxy.</p>',
    neutron: () => '<p>The middle has been crushed into a <b>neutron star</b>. It has more mass than the Sun, but it is only about 20 km wide. Many of them spin and send out beams of radio waves.</p>',
    hole: () => '<p>This star was so big that nothing could stop the middle from collapsing. Gravity crushed it into a <b>black hole</b>. Not even light can get out.</p><p class="small muted">You can’t see a black hole itself. The glowing ring is hot gas swirling around it.</p>',
  };
  const ENDS = { dwarf: 'White dwarf', neutron: 'Supernova, then neutron star', hole: 'Supernova, then black hole' };
  const restart = k => { A.who = k; A.guess = null; A.i = -1; A.t = 0; };
  const stageX = i => 140 + i * 180;
  const make = {
    draw(dt) {
      A.t += dt; night(); const s = M.STARS[A.who];
      if (A.i < 0) {
        const n = { sun: 1, big: 1.7, huge: 2.2 }[A.who]; D.cloud(500, 300, 115 * n, 0, S.clock); if (on('labels')) K.chip(s.mass === 1 ? 'the same amount of gas as our Sun' : `${s.mass} times as much gas as our Sun`, 500, 535); title('A cloud of gas, ready to become a star'); return scaleNote();
      }
      const k = s.stages[A.i], p = clamp(A.t / SECS[k]); D.life(A.who, k, p, S.clock, 500, 295);
      if (on('forces') && (k === 'steady' || k === 'giant' || k === 'supergiant')) { const r0 = D.SIZE[A.who]; if (k === 'steady' && p > 0.2) D.forces(500, 295, r0, 1); else if (k !== 'steady') { S.dot(500, 295, 34 - 14 * ease(p), 'rgba(255,255,255,.9)'); for (let i = 0; i < 4; i++) { const a = i * K.TAU / 4 + K.TAU / 8; K.arrow(500 + Math.cos(a) * 88, 295 + Math.sin(a) * 88, 500 + Math.cos(a) * 40, 295 + Math.sin(a) * 40, '#1d6fa5', 8); } } }
      if (k === 'steady') { const f = 1 - p; S.box(40, 90, 200, 22, 11, 'rgba(255,255,255,.18)'); if (f > 0.02) S.box(40, 90, Math.max(22, 200 * f), 22, 11, GOLD); S.text('fuel left in the middle', 140, 132, 16, '#fff'); }
      if (on('labels')) K.chip(M.STAGES[k], 500, 545, { size: 21 });
      s.stages.forEach((q, i) => { const x = stageX(i), seen = i <= A.i; if (i) S.line([[stageX(i - 1) + 14, 590], [x - 14, 590]], seen ? GOLD : 'rgba(255,255,255,.25)', 3); S.dot(x, 590, i === A.i ? 12 : 8, seen ? GOLD : '#4a5870'); S.text(seen ? M.STAGES[q] : '?', x, 618, 16, seen ? '#fff' : '#9fb4c6'); });
      title(`${s.name}: ${M.STAGES[k].toLowerCase()}`);
    },
    press(x, y) { if (A.i >= 0 && y > 570) { const i = clamp(Math.round((x - 140) / 180), 0, 4); if (i <= A.i || A.got[A.who]) { A.i = i; A.t = 0; } } },
    side() {
      const s = M.STARS[A.who], keys = Object.keys(M.STARS), n = keys.filter(k => A.got[k]).length;
      let h = `<h2>Make a star</h2><p>Choose how much gas your star starts with.</p>${chips('star', A.who, keys.map(k => [k, `${A.got[k] ? '✓ ' : ''}${M.STARS[k].mass === 1 ? 'Same as the Sun' : M.STARS[k].mass + ' times the Sun'}`]))}`;
      if (A.i < 0) h += `<h3>Predict: how will this star end?</h3>${chips('guess', A.guess, [['quiet', 'It will fade away quietly'], ['boom', 'It will explode']], { stack: true })}${row(btn('data-life="1"', 'Start its life', false, !A.guess))}${A.guess ? '' : '<p class="small muted">Choose a prediction first. A guess is fine.</p>'}`;
      else {
        const k = s.stages[A.i], last = A.i === 4; h += `<p class="small muted">Stage ${A.i + 1} of 5</p><h3>${M.STAGES[k]}</h3>${SAY[k](A.who)}`;
        if (last) { const ok = (A.guess === 'boom') === M.explodes(A.who); h += fb(ok || !A.guess ? 'good' : 'info', `${!A.guess ? '' : ok ? 'You predicted it. ' : 'Not what you predicted, and that is useful. '}This star ${M.explodes(A.who) ? '<b>exploded</b>' : '<b>faded away quietly</b>'}.`); }
        h += row(btn('data-back="1"', 'Back', true, !A.i), btn('data-replay="1"', 'Watch again', true), last ? '' : btn('data-next="1"', 'Next stage'));
        if (last && n < 3) { const nx = keys.find(q => !A.got[q]); h += row(btn(`data-star="${nx}"`, `Next: a star with ${M.STARS[nx].mass === 1 ? 'the same gas as' : M.STARS[nx].mass + ' times the gas of'} the Sun`)); }
      }
      if (n) h += `<h3>Your results</h3><table class="t"><tr><th>Gas (Sun = 1)</th><th>Shines steadily for</th><th>What is left</th></tr>${keys.map(k => `<tr><td>${M.STARS[k].mass}</td><td>${A.got[k] ? M.STARS[k].life : '?'}</td><td>${A.got[k] ? ENDS[M.STARS[k].end] : '?'}</td></tr>`).join('')}</table>`;
      if (n === 3) {
        h += quiz('decide', '1. Look at your table. What decides how a star ends?', [['How much gas (mass) it starts with', ''], ['Its colour', 'Your two biggest stars were both blue, but they left different things behind.'], ['Luck', 'There is a clear pattern in your table.']], 0, 'It is the star’s <b>mass</b>. Stars with more than about <b>8 times</b> the Sun’s mass explode. The very biggest leave a black hole.');
        if (quiz.ok('decide')) h += quiz('short', '2. Which star had the shortest life?', [['The one with the least gas', 'Look at the middle column again.'], ['They all lived for the same time', 'Look at the middle column again.'], ['The one with the most gas', '']], 2, 'It had the most fuel, but it used it up <b>much</b> faster. Think of a road train and a small hybrid car. The road train has a far bigger tank, but it burns through its fuel much faster.');
        if (quiz.ok('short')) h += `<h3>How different are those lives?</h3><p>Imagine that the Sun lived for as long as a person:</p><table class="t">${keys.map(k => `<tr><td>${M.STARS[k].short} (${M.STARS[k].mass})</td><td><b>${M.STARS[k].human}</b></td></tr>`).join('')}</table>` + S.finished('you made three stars', 'Mass decides how long a star lives and how it ends.') + row(btn('data-mode="photo"', 'Next: one photo, many ages'));
      }
      return h;
    },
    click(d) {
      quiz.on(d); if (d.star) restart(d.star); if (d.guess) A.guess = d.guess; if (d.life && A.guess) { A.i = 0; A.t = 0; }
      if (d.next && A.i < 4) { A.i++; A.t = 0; if (A.i === 4) A.got[A.who] = true; } if (d.back && A.i > 0) { A.i--; A.t = 0; } if (d.replay) A.t = 0;
      if (d.again) { A.got = {}; ['decide', 'short'].forEach(quiz.forget); restart('sun'); }
    },
  };

  // ---- 2. One photo, many ages ----------------------------------------------------------------------------------------------
  const PLACE = { cloud: [150, 200], sunlike: [335, 150], giant: [520, 250], shell: [850, 155], dwarf: [690, 130], blue: [330, 390], supergiant: [130, 420], supernova: [610, 425], neutron: [850, 400] };
  const NAME = Object.assign({}, M.STAGES, { sunlike: 'Star like the Sun', blue: 'Massive blue star' });
  const HINT = {
    cloud: 'The nebula is where a star <b>begins</b>.', sunlike: 'This star is small and yellow. Which story does it belong to, and is it early or late in its life?', blue: 'This star is massive and blue. Which story does it belong to, and is it early or late in its life?',
    giant: 'A red giant is a <b>Sun-like</b> star that has run out of fuel in the middle.', supergiant: 'A red supergiant is a <b>massive</b> star that has run out of fuel in the middle.', shell: 'This is gas that was gently puffed off a dying <b>Sun-like</b> star.',
    supernova: 'This is a <b>massive</b> star exploding.', dwarf: 'A white dwarf is what is <b>left at the very end</b> of a Sun-like star.', neutron: 'A neutron star is what is <b>left after</b> a supernova.',
  };
  function photoPart(n) {
    const want = M.STORY[n], st = { done: [], msg: '' };
    const pick = k => { if (st.done.length === 5 || st.done.includes(k)) return; if (k === want[st.done.length]) { st.done.push(k); st.msg = ''; } else st.msg = HINT[k]; };
    return {
      draw() {
        night(); M.PHOTO.forEach(k => { const [x, y] = PLACE[k], i = st.done.indexOf(k); D.mini(k, x, y, 0.95, S.clock); if (on('labels')) K.chip(NAME[k], x, y + 84, { size: 15 }); if (i >= 0) { S.dot(x + 50, y - 46, 17, GOLD); S.text(String(i + 1), x + 50, y - 45, 19, '#2b2005', 'center', 800); } });
        for (let i = 0; i < 5; i++) { const x = 116 + i * 192; S.box(x - 88, 544, 176, 84, 10, 'rgba(255,255,255,.08)'); if (i) S.text('›', x - 96, 586, 28, GOLD); if (st.done[i]) { D.mini(st.done[i], x, 572, 0.36, S.clock); S.text(NAME[st.done[i]], x, 614, 15, '#fff'); } else S.text(String(i + 1), x, 586, 26, '#7f93a8'); }
        title(n ? 'The life of a massive star' : 'The life of a star like the Sun');
      },
      press(x, y) { if (y > 530) return; const k = M.PHOTO.map(q => [q, Math.hypot(PLACE[q][0] - x, PLACE[q][1] + 12 - y)]).sort((a, b) => a[1] - b[1])[0]; if (k[1] < 100) pick(k[0]); },
      side() {
        const full = st.done.length === 5;
        let h = n ? '<h2>The life of a massive star</h2><p>Some of the objects didn’t fit the first story. Use them, and the nebula again, to build the life of a <b>massive</b> star.</p>'
          : '<h2>One photo, many ages</h2><p>Nobody has ever watched a whole star’s life. It takes far too long. So how do we know what happens?</p><p>Think of one photo of a busy shopping centre. You can see babies, teenagers, parents and grandparents. From that one photo, you could work out how people grow up.</p><p>Astronomers do the same with the sky. Build the life of a star <b>like the Sun</b>.</p>';
        h += `<h3>${full ? 'Your story is complete' : `Click what comes ${['first', 'second', 'third', 'fourth', 'last'][st.done.length]}`}</h3>${chips('obj', null, M.PHOTO.map(k => [k, (st.done.includes(k) ? '✓ ' : '') + NAME[k]]), { off: full })}${st.msg ? fb('bad', st.msg + ' Try another one.') : ''}`;
        if (!full) return h;
        if (!n) return h + fb('good', 'Correct. But look at the photo: four objects are <b>left over</b>. They don’t fit this story, so there must be a second kind of star life.') + row(btn('data-part="1"', 'Next: the other story'));
        return h + fb('good', 'Correct. If the star is one of the very biggest, the last step is a <b>black hole</b>.') + quiz('why', 'Both stories start with a nebula. Why do they end differently?', [['One star started with much more gas', ''], ['One star was closer to the Earth', 'Distance from us doesn’t change what a star does.'], ['One star was older', 'Both stories follow a star from start to finish. What was different at the start?']], 0, 'A star with more <b>mass</b> has stronger gravity crushing its middle, so its ending is far more violent.') + (quiz.ok('why') ? S.finished('you worked out two life stories from one photo', 'This is how scientists use observations to make inferences.') + row(btn('data-mode="predict"', 'Next: predict and test')) : '');
      },
      click(d) { if (d.obj) pick(d.obj); if (d.again) { st.done = []; st.msg = ''; quiz.forget('why'); } },
    };
  }

  // ---- 3. Predict and test ---------------------------------------------------------------------------------------------------
  const orbit = (a, x, y, rx, ry) => [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  const predict = window.Poe.predict({
    title: 'Predict and test', next: ['Next: black holes', 'hole'], done: ['you tested five ideas about stars', 'Many adults get some of these wrong.'],
    rounds: [
      { title: 'The end of the Sun', intro: 'In about 5 billion years, the Sun will run out of hydrogen in its middle.', ask: 'what will the Sun do?', options: [['boom', 'Explode in a supernova'], ['swell', 'Swell up, then fade away'], ['off', 'Switch off like a light']], right: 'swell', secs: 11, go: 'Jump ahead 5 billion years',
        draw(g, s) { night(); const p = s.over ? 1 : s.p, i = Math.min(2, Math.floor(p * 3)), k = ['giant', 'shell', 'dwarf'][i]; D.life('sun', p ? k : 'giant', p ? clamp(p * 3 - i) : 0, s.clock, 500, 330); if (on('labels')) K.chip(p ? M.STAGES[k] : 'The Sun', 500, 585); },
        saw: 'It swelled into a red giant, puffed off its gas and left a white dwarf.', whyAsk: 'why didn’t it explode?', why: [['small', 'It doesn’t have enough mass'], ['cold', 'It is too cold', 'The middle of the Sun is about 15 million °C. That isn’t the reason.'], ['old', 'It is too old', 'Stars much younger than the Sun have exploded.']], whyRight: 'small', because: 'Only stars with more than about 8 times the Sun’s mass end this way. When the Sun swells, it will swallow Mercury and Venus, and maybe the Earth. That is billions of years away.' },
      { title: 'The big tank', intro: 'Two stars are born together. The blue one has 15 times as much gas as the yellow one.', ask: 'which star runs out of fuel first?', options: [['small', 'The small yellow star'], ['big', 'The massive blue star'], ['same', 'Both at the same time']], right: 'big', secs: 7, go: 'Start the clock',
        draw(g, s) { night(); const f = 1 - (s.over ? 1 : s.p); if (f > 0.01) D.star(690, 280, 100, D.COL.blue, s.clock); else D.mini('supernova', 690, 280, 1.7, s.clock); D.star(270, 280, 52, D.COL.yellow, s.clock); [[270, 60, 0.999], [690, 460, f]].forEach(([x, w, q]) => { S.box(x - w / 2, 480, w, 34, 8, 'rgba(255,255,255,.16)'); if (q > 0.02) S.box(x - w / 2, 480, w * q, 34, 8, GOLD); }); S.text('fuel', 270, 540, 18, '#fff'); S.text(f > 0.01 ? 'fuel' : 'all gone', 690, 540, 18, '#fff'); K.chip(`${Math.round((1 - f) * 10)} million years`, 500, 600, { size: 21 }); },
        saw: 'After about 10 million years, the massive star was out of fuel. The yellow star had used almost none.', why: [['fast', 'The massive star uses its fuel much faster'], ['less', 'The massive star had less fuel', 'Look at the size of its tank. It had 15 times as much.'], ['leak', 'Its gas leaked away into space', 'Most of its gas was still there. Look at how bright it was.']], whyRight: 'fast', because: 'Stronger gravity makes its middle hotter, so fusion goes much faster. It is thousands of times brighter, and it pays for that with a short life.' },
      { title: 'Red and hot?', intro: 'The surface of the Sun is about 5500 °C. One day the Sun will be a red giant.', ask: 'how hot will its surface be then?', options: [['hot', 'Hotter, because red means hot'], ['same', 'The same'], ['cool', 'Cooler']], right: 'cool', secs: 6, go: 'Let it swell',
        draw(g, s) { night(); const p = s.over ? 1 : s.p; D.life('sun', 'giant', p, s.clock, 440, 330); const T = 5500 - 2500 * ease(p), h = 330 * T / 6000; S.box(840, 150, 34, 350, 17, 'rgba(255,255,255,.18)'); S.box(846, 494 - h, 22, h, 11, '#ff8a5c'); S.dot(857, 512, 28, '#ff8a5c'); K.chip(`${Math.round(T / 100) * 100} °C`, 857, 570); if (on('labels')) S.text('surface', 857, 125, 18, '#fff'); },
        saw: 'The surface cooled to about 3000 °C, and the colour changed from yellow to red.', why: [['spread', 'The heat is spread over a much bigger surface'], ['out', 'The star has gone out', 'It is still shining. A red giant is much <b>brighter</b> than the Sun is now.'], ['space', 'Space is cold', 'Space was just as cold before the Sun swelled.']], whyRight: 'spread', because: 'For stars, <b>red is the coolest</b> colour and <b>blue is the hottest</b>. It is the opposite of the colours on a tap. A gas stove works like a star: its blue flame is the hottest.' },
      { title: 'Swap the Sun', intro: 'Imagine that the Sun is swapped for a black hole with <b>exactly the same mass</b>. (This can’t really happen.)', ask: 'what happens to the Earth?', options: [['suck', 'It gets sucked in'], ['same', 'It keeps going around as before'], ['fly', 'It flies off into space']], right: 'same', secs: 9, go: 'Swap the Sun',
        draw(g, s) { night(); const p = s.over ? 1 : s.p, c = S.ctx, k = ease(p * 4), a = s.clock * 0.9; c.beginPath(); c.ellipse(500, 340, 330, 200, 0, 0, K.TAU); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.stroke(); if (k < 1) { c.globalAlpha = 1 - k; D.star(500, 340, 60, D.COL.yellow, s.clock); c.globalAlpha = 1; } if (k > 0) { c.globalAlpha = k; S.dot(500, 340, 7, '#000'); c.beginPath(); c.arc(500, 340, 8, 0, K.TAU); c.strokeStyle = '#ffd9a0'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; } const [x, y] = orbit(a, 500, 340, 330, 200); D.earth(x, y, 22); if (k > 0.5) S.dot(x, y, 22.5, 'rgba(4,8,20,.6)'); if (on('labels')) { K.chip(k > 0.5 ? 'black hole (same mass as the Sun)' : 'the Sun', 500, 440, { size: 16 }); } scaleNote(); },
        saw: 'The Earth went dark and very cold, but its orbit didn’t change.', why: [['mass', 'The same mass has the same gravity from this far away'], ['weak', 'Black holes have no gravity', 'They have very strong gravity up close.'], ['quick', 'The Earth moves too fast to be caught', 'Its speed didn’t change, but neither did something else. Compare the two masses.']], whyRight: 'mass', because: 'A black hole is not a vacuum cleaner. It doesn’t suck things in from far away. It is only dangerous if you get <b>very close</b>.' },
      { title: 'The iron in your blood', intro: 'Your blood is red because it has iron in it. That iron is older than the Earth.', ask: 'where was most of it made?', options: [['earth', 'Deep inside the Earth'], ['sun', 'Inside the Sun'], ['stars', 'In stars that exploded long ago']], right: 'stars', secs: 12, go: 'Follow the iron',
        draw(g, s) { night(); const p = s.over ? 1 : s.p, i = Math.min(3, Math.floor(p * 4)), q = clamp(p * 4 - i); if (!p) { D.mini('blue', 500, 320, 3, s.clock); return; } const cap = ['Iron is made as a star dies', 'The supernova throws it into space', 'It mixes into a new cloud of gas and dust', 'The Sun, the Earth and you are made from that cloud'][i]; if (i === 0) { D.life('big', 'supergiant', q, s.clock, 500, 320); } else if (i === 1) D.life('big', 'supernova', q, s.clock, 500, 320); else if (i === 2) D.cloud(500, 320, 230, q * 0.6, s.clock); else { D.star(330, 320, 80, D.COL.yellow, s.clock); D.earth(690, 320, 64); } for (let n = 0; n < 12; n++) { const a = n * K.TAU / 12 + K.rnd(n), r = [14 + 6 * K.rnd(n), 20 + 210 * ease(q) * (0.5 + K.rnd(n + 3) / 2), 220 - 130 * ease(q) * K.rnd(n + 5), 0][i]; const [x, y] = i === 3 ? [690 + Math.cos(a) * 40 * K.rnd(n + 2), 320 + Math.sin(a) * 40 * K.rnd(n + 2)] : orbit(a, 500, 320, r, r * 0.85); S.dot(x, y, 6, '#ffb38a'); S.dot(x - 1.5, y - 1.5, 2, '#fff'); } if (on('labels')) K.chip(cap, 500, 590); },
        saw: 'The iron was made in stars, thrown into space by explosions, and ended up in the cloud that made the Sun and the Earth.', whyAsk: 'why couldn’t the Sun have made it?', why: [['small', 'The Sun isn’t massive enough to make iron'], ['far', 'The Sun is too far away', 'Distance isn’t the problem. Can the Sun make iron at all?'], ['rust', 'The iron would rust', 'Rusting needs oxygen and water. That isn’t the reason.']], whyRight: 'small', because: 'The Sun is only making helium now, and it will never get hot enough to make iron. You really are made of star stuff.' },
    ],
  });

  // ---- 4. Black holes ----------------------------------------------------------------------------------------------------------
  const Z = { i: 0, seen: { 0: true } };
  const LEFT = [
    { t: 'The Sun', w: 'about 1 400 000 km wide', p: 'You could line up about 110 Earths across the Sun.', draw: () => { D.star(420, 325, 215, D.COL.yellow, S.clock); D.earth(760, 325, 2.2); if (on('labels')) { K.chip('the Sun', 420, 325); K.chip('Earth (this tiny dot)', 800, 290, { size: 16 }); } } },
    { t: 'White dwarf', w: 'about 13 000 km wide', p: 'This is what the Sun will leave behind. About half of the Sun’s mass is squeezed into a ball the size of the <b>Earth</b>.', draw: () => { D.star(330, 325, 125, D.COL.white, S.clock); D.earth(690, 325, 125); if (on('labels')) { K.chip('white dwarf', 330, 505); K.chip('Earth', 690, 505); } } },
    { t: 'Neutron star', w: 'about 20 km wide', p: 'It has more mass than the Sun, but it would fit between the Sydney Opera House and Parramatta. One teaspoon of it would have a mass of about a billion tonnes.', draw: () => { D.star(500, 285, 160, [150, 205, 255], S.clock); S.line([[340, 520], [660, 520]], '#fff', 4); [340, 660].forEach(x => S.dot(x, 520, 9, GOLD)); S.text('Sydney Opera House', 690, 520, 18, '#fff', 'left'); S.text('Parramatta', 310, 520, 18, '#fff', 'right'); S.text('20 km', 500, 550, 20, GOLD); if (on('labels')) K.chip('neutron star', 500, 285); } },
    { t: 'Black hole', w: 'about 6 km wide, for the mass of the Sun', p: 'If you could squash the <b>whole Sun</b> into a ball 6 km wide, it would become a black hole. The edge is called the <b>event horizon</b>. Real black holes made by stars have more mass than this, so they are wider. (The Sun can’t become one.)', draw: () => { D.star(300, 325, 160, [150, 205, 255], S.clock); S.dot(730, 325, 48, '#000'); const c = S.ctx; c.beginPath(); c.arc(730, 325, 50, 0, K.TAU); c.strokeStyle = '#ffd9a0'; c.lineWidth = 3; c.stroke(); if (on('labels')) { K.chip('neutron star, 20 km', 300, 530); K.chip('black hole, 6 km', 730, 530); } } },
  ];
  const squash = {
    draw() { night(); LEFT[Z.i].draw(); title(`${LEFT[Z.i].t}: ${LEFT[Z.i].w}`); },
    side() {
      const L = LEFT[Z.i], all = Object.keys(Z.seen).length === 4;
      return `<h2>How small is the leftover?</h2><p>When a star dies, gravity crushes what is left. Look at how small it gets.</p>${chips('left', Z.i, LEFT.map((q, i) => [i, `${Z.seen[i] ? '✓ ' : ''}${q.t}`]))}<h3>${L.t}: ${L.w}</h3><p>${L.p}</p>${Z.i < 3 ? row(btn(`data-left="${Z.i + 1}"`, 'Squash it more')) : ''}${goal(all, 'Look at all four')}`
        + (all ? quiz('dense', 'What makes a black hole special?', [['It is a hole with nothing in it', 'It has a lot of matter in it. The name is confusing.'], ['It has a lot of mass squashed into a tiny space', ''], ['It is the biggest thing in space', 'It is <b>smaller</b> than the star that it came from.']], 1, 'It isn’t an empty hole. So much mass is packed into such a small space that, close to it, gravity is too strong for anything to escape.') + (quiz.ok('dense') ? row(btn('data-part="1"', 'Next: shine a torch')) : '') : '');
    },
    click(d) { if (d.left !== undefined) { Z.i = +d.left; Z.seen[Z.i] = true; } },
  };
  const T = { k: 'far', t: 0, seen: {}, on: false }, RAYS = {}; Object.keys(M.SPOTS).forEach(k => { RAYS[k] = M.torch(M.SPOTS[k].r); });
  const count = k => RAYS[k].filter(r => r.escapes).length;
  const light = {
    draw(dt) {
      if (T.on) { T.t += dt; if (T.t > 3.2 && !T.seen[T.k]) { T.seen[T.k] = true; S.render(); } }
      night(); const sp = M.SPOTS[T.k], u = T.k === 'far' ? 40 : T.k === 'near' ? 75 : 130, X = T.k === 'far' ? 300 : 430, Y = 345, c = S.ctx, at = ([r, a]) => [X + Math.cos(a) * r * u, Y - Math.sin(a) * r * u];
      K.glow(X, Y, u * 2.6, 'rgba(255,140,60,.22)'); S.dot(X, Y, u, '#000'); c.beginPath(); c.arc(X, Y, u, 0, K.TAU); c.strokeStyle = '#ffd9a0'; c.lineWidth = 3; c.stroke();
      if (T.on) RAYS[T.k].forEach(r => { const n = Math.max(2, Math.ceil(r.pts.length * clamp(T.t / 3))); S.line(r.pts.slice(0, n).map(at), r.escapes ? 'rgba(255,225,120,.95)' : 'rgba(255,105,95,.9)', 2.5); });
      const [x, y] = at([sp.r, 0]); S.dot(x, y, 10, '#fff'); if (on('labels')) { K.chip('you, with the torch', x + 20, y + 40, { size: 16 }); K.chip('edge (event horizon)', X, Y + u + 28, { size: 16 }); S.box(690, 74, 292, 62, 10, 'rgba(8,16,30,.85)'); S.line([[706, 93], [742, 93]], 'rgb(255,225,120)', 4); S.text('light that escapes', 752, 94, 16, '#fff', 'left'); S.line([[706, 118], [742, 118]], 'rgb(255,105,95)', 4); S.text('light that falls in', 752, 119, 16, '#fff', 'left'); }
      title('Shine a torch in every direction');
    },
    side() {
      const keys = Object.keys(M.SPOTS), n = keys.filter(k => T.seen[k]).length;
      let h = `<h2>Shine a torch near a black hole</h2><p>You hold a lamp that sends ${M.RAYS} rays of light in all directions. Move closer to the black hole. How much of the light gets away?</p>${chips('spot', T.k, keys.map(k => [k, `${T.seen[k] ? '✓ ' : ''}${M.SPOTS[k].name}`]))}${row(btn('data-shine="1"', T.t > 0 ? 'Shine it again' : 'Turn on the lamp'))}`;
      if (n) h += `<table class="t"><tr><th>Where you are</th><th>Rays that escape</th></tr>${keys.map(k => `<tr><td>${M.SPOTS[k].name}</td><td>${T.seen[k] ? `<b>${count(k)}</b> of ${M.RAYS}` : '?'}</td></tr>`).join('')}</table>`;
      h += goal(n === 5, `Try all five places (${n} so far)`);
      if (n === 5) {
        h += quiz('black', '1. Why is a black hole black?', [['Light can’t get out from inside the edge', ''], ['It is made of black rock', 'Nobody can see what is inside.'], ['It is too far away to see', 'It would still be black up close.']], 0, 'Light is the fastest thing there is. If light can’t escape from inside the edge, then nothing can.');
        if (quiz.ok('black')) h += quiz('safe', '2. When is it safe to be near a black hole?', [['Never. It sucks in everything in space', 'Look at your table. Far away, almost all of the light escaped.'], ['Only when you have a torch', 'The torch only showed you where the light went.'], ['When you are far away', '']], 2, 'Far away, it pulls like any other object with the same mass. You could orbit it, just as the Earth orbits the Sun.');
        if (quiz.ok('safe')) h += S.finished('you explored a black hole', 'And you got out again.') + row(btn('data-mode="detective"', 'Next: star detective'));
      }
      return h;
    },
    click(d) { if (d.spot) { T.k = d.spot; T.t = 0; T.on = false; } if (d.shine) { T.t = 0; T.on = true; } if (d.again) { T.k = 'far'; T.t = 0; T.on = false; T.seen = {}; Z.i = 0; Z.seen = { 0: true }; ['black', 'safe', 'dense'].forEach(quiz.forget); } },
  };

  // ---- 5. Star detective ---------------------------------------------------------------------------------------------------------
  const detective = window.Poe.cases({
    title: 'Star detective', word: 'Case', next: ['Back to the start', 'start'], done: ['you solved six real cases', 'You can see Orion and Betelgeuse without a telescope on a clear summer night in Australia.'],
    list: [
      { title: 'The Orion Nebula', story: 'This is a glowing cloud of gas and dust. Telescopes show hundreds of very young stars inside it. On a dark night, you can see it as a fuzzy patch in the “Saucepan”.', ask: 'What is happening here?', options: [['A star has just exploded', 'An explosion would push the gas apart. Here, gravity is pulling gas together.', false], ['Stars are being born', 'Gravity is pulling the gas into clumps, and the clumps become stars. A nebula like this is called a star nursery.', true], ['A black hole is eating stars', 'There are many new stars here, and they are safe.', false]],
        draw(g, s) { night(); D.cloud(500, 340, 270, s.ok ? 0.2 * ease(s.t) : 0, s.clock); for (let i = 0; i < 9; i++) D.star(500 + (K.rnd(i + 4) - 0.5) * 300, 340 + (K.rnd(i + 60) - 0.5) * 190, 4 + 4 * K.rnd(i) * (s.ok ? 1 + ease(s.t) : 1), D.COL.blue, s.clock + i); } },
      { title: 'Betelgeuse', story: 'Betelgeuse (say “beetle-juice”) is a red star with about 15 times the mass of the Sun. It is about 700 times as wide as the Sun.', ask: 'What will happen to it next?', options: [['It will become a white dwarf', 'That is the ending for a star like the Sun. This one is far more massive.', false], ['It will explode in a supernova', 'It is a red supergiant, so a supernova comes next. NASA scientists expect this in about 100 000 years. That is soon for a star, but not for us.', true], ['It will turn back into a nebula and start again', 'Its gas may join a new nebula one day, but something has to happen first.', false]],
        draw(g, s) { night(); if (s.ok) D.life('big', 'supernova', clamp(s.t / 8), s.clock, 500, 335); else D.star(500, 335, 208, D.COL.red, s.clock); } },
      { title: 'The Crab Nebula', story: 'In the year 1054, people in China saw a new star that was bright enough to see in the daytime. Today there is a tangled cloud in that place. It is still spreading out, and something tiny is spinning in the middle.', ask: 'What is the tiny thing in the middle?', options: [['A neutron star', 'The bright “new star” was a supernova. The neutron star is the crushed middle of the star that exploded. It spins about 30 times every second!', true], ['A planet', 'Nothing as small as a planet would survive that explosion so close to the star.', false], ['A baby star', 'This cloud was made by a star <b>dying</b>, not by one being born.', false]],
        draw(g, s) { night(); D.gas(500, 340, 265, 0.02, [[255, 170, 100], [110, 160, 245], [225, 95, 95]], 0.6, true, 0.3 + s.clock * 0.01); if (s.ok) D.pulsar(500, 340, 8, s.clock, 1); else S.dot(500, 340, 4, '#fff'); } },
      { title: 'The Ring Nebula', story: 'This is a smooth ring of glowing gas. It is spreading out gently. In the middle is a tiny, very hot, white star.', ask: 'What kind of star made this?', options: [['A star like the Sun', 'It puffed off its outer gas gently. The tiny star in the middle is becoming a white dwarf. Our Sun could look a bit like this one day.', true], ['A massive star that exploded', 'An explosion leaves a tangled mess. This ring is smooth.', false], ['A black hole', 'A black hole doesn’t puff out a smooth ring and leave a white star behind.', false]],
        draw(g, s) { night(); D.gas(500, 340, 235, 0.3, [[80, 205, 205], [236, 96, 110]], 0.85, false); D.star(500, 340, s.ok ? 11 : 6, D.COL.white, s.clock); } },
      { title: 'The invisible partner', story: 'A blue star called HDE 226868 goes around something every 5.6 days. But nobody can see what it is going around. It has about 21 times the mass of the Sun, and hot gas is swirling into it.', ask: 'What is the invisible thing?', options: [['A white dwarf', 'A white dwarf is never that heavy. It has less than 1.5 times the mass of the Sun.', false], ['A black hole', 'So much mass, and no light from it. This is <b>Cygnus X-1</b>, the first object that most astronomers agreed was a black hole.', true], ['A planet', 'Planets have far less mass than the Sun.', false]],
        draw(g, s) { night(); const a = s.clock * 0.6, x = 500 + Math.cos(a) * 190, y = 340 + Math.sin(a) * 60, hx = 500 - Math.cos(a) * 190, hy = 340 - Math.sin(a) * 60, h = () => { if (s.ok) D.hole(hx, hy, 34, s.clock); else { K.chip('?', hx, hy, { size: 34 }); } }, b = () => D.star(x, y, 74, D.COL.blue, s.clock); if (Math.sin(a) > 0) { h(); b(); } else { b(); h(); } S.text('not to scale', 920, 615, 15, 'rgba(255,255,255,.6)'); } },
      { title: 'Our own star', story: 'The Sun is about 5 billion years old. It is yellow, steady, and about halfway through its fuel.', ask: 'What is the next big change for the Sun?', options: [['It will become a red giant', 'This will happen in about 5 billion years. After that it will leave a white dwarf. No supernova, and no black hole.', true], ['It will become a black hole', 'The Sun doesn’t have nearly enough mass.', false], ['It will explode next century', 'It has billions of years of fuel left, and it will never explode.', false]],
        draw(g, s) { night(); D.life('sun', 'giant', s.ok ? clamp(s.t / 6) : 0, s.clock, 500, 335); } },
    ],
  });

  S.start({ modes: { start: window.Lesson.tab(intro, ['Start: make a star', 'data-mode="make"']), make, photo: K.tabs('photo', ['Star like the Sun', 'Massive star'], [photoPart(0), photoPart(1)]), predict, hole: K.tabs('hole', ['Squash a star', 'Shine a torch'], [squash, light]), detective } });
})();
