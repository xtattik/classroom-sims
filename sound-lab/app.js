// Sound Lab: the page. Walkthrough, sound scope, match the sound, Doppler car, predict and test, questions, real sounds.
(function () {
  'use strict';
  const M = window.SoundModel, G = window.Stage, D = window.SoundDraw, T = window.Tone, { chips, fb, btn, row } = window.Poe, { text, line, box, dot } = G;
  const { C, L, R, arrow, air, squashed, screen, road, compare, near } = D;
  const listen = (f, a, label) => btn(`data-listen="${f},${a}"`, `▶ ${label}`, true);
  const wave = (f, a, colour) => ({ f, a, colour: colour || C.mine });
  const slider = (id, label, val, lim, off) => `<label class="slide">${label}<input type="range" id="${id}" min="${lim.min}" max="${lim.max}" step="${lim.step}" value="${val}" ${off ? 'disabled' : ''}></label>`;
  const squares = a => `${a} square${a === 1 ? '' : 's'}`;
  const fLabel = f => `Frequency: <b>${f} Hz</b>`, aLabel = a => `Amplitude: <b>${squares(a)}</b>`;
  const relabel = (el, html) => { const b = el.parentNode.querySelector('b'); if (b) b.textContent = html; };
  // Lets any panel have buttons that play a short note.
  const withNotes = mode => Object.assign({}, mode, { click(d) { if (d.listen) { const [f, a] = d.listen.split(',').map(Number); T.hold(f, a, 1600); } else if (mode.click) mode.click(d); } });

  // ---- Start here ---------------------------------------------------------------------------
  const intro = [
    { t: 'Sound starts with a shake', p: `<p>The speaker cone moves in and out. It pushes the air next to it, and that air pushes the next bit of air. That is a <b>sound wave</b>.</p><p>Watch the <b>red</b> bit of air in the middle.</p>${row(listen(300, 2, 'Hear this sound'))}`,
      fig(g, t) { air(170, 230, { f: 300, a: 3 }, t); arrow(400, 480, 600, 480, C.gold); text('the sound moves this way', 500, 510, 22, C.gold, 'center', 700); },
      ask: ['How does the red bit of air move?', ['Back and forth, around the same spot', 'All the way to the microphone', 'Up and down'], 0, 'The sound travels across. Each bit of air only moves a little, back and forth.'] },
    { t: 'Turning sound into a picture', p: '<p>The microphone feels the air being squashed and stretched. The <b>sound scope</b> draws this as a graph.</p><ul><li><b>Squashed air</b> (a compression) makes the line go up.</li><li><b>Stretched air</b> (a rarefaction) makes the line go down.</li></ul>',
      fig(g, t) { const s = { f: 400, a: 3 }; air(80, 130, s, t); screen(290, 280, { waves: [wave(400, 3)], label: 'sound scope' }); text('squashed air', L + 262, 320, 18, C.gold, 'center', 700); text('stretched air', L + 367, 543, 18, C.gold, 'center', 700); },
      ask: ['The line on the screen goes up and down. Does the air go up and down?', ['Yes', 'No, the screen is a graph'], 1, 'The air moves back and forth. The line shows how squashed the air is at each moment.'] },
    { t: 'Loud and soft', p: `<p>The height of the wave, from the middle line to the top, is the <b>amplitude</b>.</p><p>Bigger shakes squash the air more. That makes the wave taller.</p>${row(listen(400, 1, 'Top sound'), listen(400, 3.5, 'Bottom sound'))}`,
      fig() { screen(70, 215, { waves: [wave(400, 1, C.other)], label: 'top sound' }); screen(340, 215, { waves: [wave(400, 3.5)], label: 'bottom sound' }); },
      ask: ['Which sound is louder?', ['The top one', 'The bottom one'], 1, 'Its waves are taller. Both make the same note.'] },
    { t: 'High and low', p: `<p>The <b>frequency</b> is how many waves there are each second. It is measured in <b>hertz (Hz)</b>.</p><p><b>Pitch</b> is how high or low a sound seems. A mouse squeak has a high pitch and thunder has a low pitch.</p>${row(listen(300, 2, 'Top sound'), listen(1200, 2, 'Bottom sound'))}`,
      fig() { screen(70, 215, { waves: [wave(300, 2, C.other)], label: 'top sound' }); screen(340, 215, { waves: [wave(1200, 2)], label: 'bottom sound' }); },
      ask: ['Which sound has the higher pitch?', ['The top one', 'The bottom one'], 1, 'Its waves are closer together, so there are more of them each second.'] },
    { t: 'Counting waves', p: `<p>The screen shows 10 milliseconds. That is <b>0.01 s</b>.</p><p>Count the whole waves, then divide by the time:</p><p>f = 4 waves ÷ 0.01 s = <b>400 Hz</b></p><p>On this screen, that means each wave is worth 100 Hz.</p>${row(listen(400, 3, 'Hear 400 Hz'))}`,
      fig() { screen(150, 330, { waves: [wave(400, 3)] }); for (let i = 0; i < 4; i++) { const x = L + (i + 0.5) * 210; text(String(i + 1), x, 116, 34, C.gold, 'center', 800); line([[L + i * 210 + 8, 138], [L + (i + 1) * 210 - 8, 138]], C.gold, 3); } },
      ask: ['A screen like this one shows 7 waves. What is the frequency?', ['7 Hz', '70 Hz', '700 Hz'], 2, '7 ÷ 0.01 = 700 Hz.'] },
    { t: 'You are ready', p: '<p><b>Taller</b> waves sound <b>louder</b>. Waves that are <b>closer together</b> sound <b>higher</b>.</p><p>Next, use the sliders to make your own sounds.</p>',
      fig(g, t) { air(80, 130, { f: 600, a: 2.5 }, t); screen(290, 280, { waves: [wave(600, 2.5)] }); } },
  ];

  // ---- 1. Sound scope --------------------------------------------------------------------------
  const sc = {};
  const scReset = () => Object.assign(sc, { f: M.FIRST.f, a: M.FIRST.a, play: null, left: 0, goal: 0, msg: null, ok: false, q: null });
  scReset();
  const PLAY = 8; // seconds a sound keeps going if nothing is touched
  const start = (st, what) => { st.play = st.play === what ? null : what; st.left = PLAY; };
  const sounding = (st, dt, sounds) => { if (!st.play) return; st.left -= dt; if (st.left <= 0) { st.play = null; G.render(); return; } const s = sounds[st.play]; T.hold(s.f, s.a); };
  function goalHint() {
    const d = M.describe(sc), g = sc.goal, p = [];
    if (d.pitch === 'same' && d.loud === 'same') return 'This is still the first sound. Move a slider.';
    if (g === 0) { if (d.pitch !== 'same') p.push('The pitch has changed. Put the frequency back to 400 Hz.'); if (d.loud !== 'up') p.push('It isn’t louder yet. Do you need taller or shorter waves?'); }
    if (g === 1 || g === 3) { if (d.loud !== 'same') p.push('The loudness has changed. Put the amplitude back to 2 squares.'); if (g === 1 && d.pitch !== 'up') p.push('It isn’t higher yet. Should the waves be closer together or further apart?'); if (g === 3 && sc.f !== 800) p.push('The first sound is 400 Hz. What is double that?'); }
    if (g === 2) { if (d.pitch !== 'down') p.push('It isn’t lower yet. Lower sounds have fewer waves.'); if (d.loud !== 'down') p.push('It isn’t softer yet. Which slider changes loudness?'); }
    return p.join(' ');
  }
  const goalDone = ['The waves got taller and stayed just as far apart. So <b>amplitude</b> changes the <b>loudness</b>.', 'The waves got closer together and stayed the same height. So <b>frequency</b> changes the <b>pitch</b>.', 'Fewer waves and shorter waves. You can change pitch and loudness separately.', '800 Hz is one octave above 400 Hz. Twice as many waves fit on the screen, and it sounds like the same note, only higher.'];
  const scope = {
    draw(dt) {
      sounding(sc, dt, { mine: sc, first: M.FIRST }); const s = sc.play === 'first' ? M.FIRST : sc;
      air(64, 130, s, G.clock);
      if (G.on('labels')) text('squashed', squashed(s.f, G.clock), 52, 16, C.squash, 'center', 700);
      screen(262, 330, { label: 'your sound', waves: [wave(sc.f, sc.a), Object.assign(wave(M.FIRST.f, M.FIRST.a, C.other), { dash: [9, 7], width: 2.5 })] });
      text('first sound (dashed)', L + 130, 279, 17, C.other, 'left', 700);
      if (G.on('numbers')) text(`${sc.f} Hz    ${squares(sc.a)}`, R - 12, 279, 20, '#fff', 'right', 800);
      if (sc.play) text(`🔊 playing ${sc.play === 'first' ? 'the first sound' : 'your sound'}`, 500, 578, 18, C.gold, 'center', 700);
    },
    side() {
      let h = `<h2>Sound scope</h2>${slider('scF', fLabel(sc.f), sc.f, M.F)}${slider('scA', aLabel(sc.a), sc.a, M.A)}
        ${row(btn('data-play="mine"', sc.play === 'mine' ? '■ Stop' : '▶ Play your sound'), btn('data-play="first"', sc.play === 'first' ? '■ Stop' : '▶ Play the first sound', true))}
        <p class="small muted">Keep a sound playing while you move a slider, and listen to it change.</p>`;
      if (sc.goal < M.GOALS.length) {
        h += `<h3>Challenge ${sc.goal + 1} of ${M.GOALS.length}</h3><p>Start from the first sound (400 Hz, 2 squares). ${M.GOALS[sc.goal].ask}</p>`;
        if (sc.msg) h += fb(sc.ok ? 'good' : 'bad', sc.msg);
        return h + row(sc.ok ? btn('data-nextgoal="1"', sc.goal < M.GOALS.length - 1 ? 'Next challenge' : 'One last question') : btn('data-checkgoal="1"', 'Check'));
      }
      h += `<h3>A mosquito makes a high, soft sound. What does its wave look like?</h3>${chips('last', sc.q, [['tc', 'Tall waves, close together'], ['sc', 'Short waves, close together'], ['sf', 'Short waves, far apart']], { stack: true })}`;
      if (sc.q === 'sc') h += fb('good', 'Yes. High means close together, and soft means short.') + G.finished('you can read a sound', '<b>Frequency</b> sets the pitch. <b>Amplitude</b> sets the loudness. One can change without the other.') + row(btn('data-mode="match"', 'Next: match the sound'));
      else if (sc.q) h += fb('bad', sc.q === 'tc' ? 'Those waves are close together, so it is high. But would tall waves be soft?' : 'Those waves are short, so it is soft. But are waves that are far apart high or low?');
      return h;
    },
    input(el) { const v = +el.value; sc.left = PLAY; if (!sc.ok) sc.msg = null; if (el.id === 'scF') { sc.f = v; relabel(el, `${v} Hz`); } if (el.id === 'scA') { sc.a = v; relabel(el, squares(v)); } if (sc.play === 'first') sc.play = 'mine'; },
    click(d) {
      if (d.play) start(sc, d.play);
      if (d.checkgoal) { sc.ok = M.GOALS[sc.goal].ok(sc); sc.msg = sc.ok ? `Yes. ${goalDone[sc.goal]}` : goalHint(); }
      if (d.nextgoal) { sc.goal++; sc.ok = false; sc.msg = null; sc.f = M.FIRST.f; sc.a = M.FIRST.a; }
      if (d.last) sc.q = d.last;
      if (d.again) scReset();
    },
  };

  // ---- 2. Match the sound -------------------------------------------------------------------------
  const mt = { first: 0, done: false };
  const mtLoad = i => { const c = M.MATCH[i]; Object.assign(mt, { i, f: c.lock === 'f' ? c.f : 400, a: c.lock === 'a' ? c.a : 2.5, res: null, tries: 0, play: null, left: 0, seen: false }); };
  mtLoad(0);
  const FIX = {
    high: c => `Yours is too <b>high</b>. ${c.ear ? 'Listen to both again.' : 'Your waves are too close together, so there are too many on the screen.'}`,
    low: c => `Yours is too <b>low</b>. ${c.ear ? 'Listen to both again.' : c.show ? 'Your waves are too far apart.' : 'Count your waves. How many do you need?'}`,
    loud: () => 'The pitch is right, but yours is too <b>loud</b>. Your waves are too tall.', soft: () => 'The pitch is right, but yours is too <b>soft</b>. Your waves are too short.',
  };
  const match = {
    draw(dt) {
      const c = M.MATCH[mt.i], ok = mt.res === 'ok', see = c.show || mt.seen || ok; sounding(mt, dt, { mine: mt, target: c });
      text(c.title, 500, 30, 26, C.gold, 'center', 800);
      screen(64, 220, { hideTime: true, label: 'target', waves: see ? [wave(c.f, c.a, C.other)] : [] });
      if (!see) text(c.ear ? 'Listen to the target' : '9 waves, 3 squares tall', 510, 174, 28, C.other, 'center', 700);
      screen(330, 240, { label: 'yours', waves: [wave(mt.f, mt.a)] });
      if (G.on('numbers')) text(`${mt.f} Hz    ${squares(mt.a)}`, R - 12, 347, 19, '#fff', 'right', 800);
      if (mt.play) text(`🔊 playing ${mt.play === 'mine' ? 'yours' : 'the target'}`, 500, 618, 18, C.gold, 'center', 700); else if (ok) text('✓ matched', 500, 618, 24, C.mine, 'center', 800);
    },
    side() {
      if (mt.done) return `<h2>Match the sound</h2>${G.finished('five sounds matched', `You got ${mt.first} of ${M.MATCH.length} on your first check. You can now read pitch and loudness from a screen.`)}${row(btn('data-mode="doppler"', 'Next: the Doppler car'))}`;
      const c = M.MATCH[mt.i], ok = mt.res === 'ok', fixed = ' <span class="muted">(already right)</span>';
      return `<p class="small muted">Sound ${mt.i + 1} of ${M.MATCH.length}</p><h2>${c.title}</h2><p>${c.story}</p>
        ${slider('mtF', fLabel(mt.f) + (c.lock === 'f' ? fixed : ''), mt.f, M.F, ok || c.lock === 'f')}${slider('mtA', aLabel(mt.a) + (c.lock === 'a' ? fixed : ''), mt.a, M.A, ok || c.lock === 'a')}
        ${row(btn('data-play="target"', mt.play === 'target' ? '■ Stop' : '▶ Play the target', true), btn('data-play="mine"', mt.play === 'mine' ? '■ Stop' : '▶ Play yours', true))}`
        + (c.ear && !mt.seen && !ok ? row(btn('data-see="1"', 'Show the wave', true)) : '') + (mt.res && !ok ? fb('bad', FIX[mt.res](c)) : '')
        + (ok ? fb('good', c.ear ? `Good listening. The target is ${c.f} Hz and yours is ${mt.f} Hz.` : `Matched: ${mt.f} Hz and ${squares(mt.a)}. That is ${mt.f / 100} waves in 10 ms.`) + row(btn('data-nextm="1"', mt.i < M.MATCH.length - 1 ? 'Next sound' : 'Finish')) : row(btn('data-checkm="1"', 'Check my sound')));
    },
    input(el) { const v = +el.value; mt.res = null; mt.left = PLAY; if (el.id === 'mtF') { mt.f = v; relabel(el, `${v} Hz`); } if (el.id === 'mtA') { mt.a = v; relabel(el, squares(v)); } },
    click(d) {
      if (d.play) start(mt, d.play); if (d.see) mt.seen = true;
      if (d.checkm) { mt.res = M.check(M.MATCH[mt.i], mt); mt.tries++; if (mt.res === 'ok' && mt.tries === 1) mt.first++; }
      if (d.nextm) { if (mt.i < M.MATCH.length - 1) mtLoad(mt.i + 1); else { mt.done = true; mt.play = null; } }
      if (d.again) { mt.first = 0; mt.done = false; mtLoad(0); }
    },
  };

  // ---- 3. Doppler car ---------------------------------------------------------------------------------
  const PLACES = [['front', 'Ahead of the car'], ['behind', 'Behind the car'], ['side', 'Beside the road'], ['car', 'In the car']], SPEEDS = M.SPEEDS.map(s => [s, s ? `${s} km/h` : 'Parked']);
  const dc = {};
  const setRun = () => { dc.run = M.run(dc.place, dc.kmh); dc.t = 0; dc.on = false; dc.over = false; };
  const dcReset = () => { Object.assign(dc, { place: 'front', kmh: 0, rows: [], met: M.AIMS.map(() => false), q: null, news: '' }); setRun(); };
  dcReset();
  const heardText = r => (r.place === 'side' && r.kmh ? `${Math.round(r.start)} → ${Math.round(r.end)} Hz` : `${Math.round(r.end)} Hz`);
  const saw = r => {
    if (!r.kmh) return 'The car is parked. The waves spread out evenly, so you hear the horn’s real pitch.';
    return { front: 'You heard a <b>higher</b> pitch. The waves are squashed together ahead of the car, so more of them reach you each second.', behind: 'You heard a <b>lower</b> pitch. The waves are stretched out behind the car, so fewer of them reach you each second.',
      side: 'The pitch was <b>higher</b> as the car came towards you. It <b>dropped</b> as the car went past.', car: 'You heard <b>no change</b>. You move along with the horn, so the waves reach you at the rate that they are made.' }[r.place];
  };
  function maths(r) {
    if (!r.kmh || r.place === 'car') return; const y = 372, sign = r.place === 'behind' || (r.place === 'side' && dc.t > r.secs / 2) ? '+' : '−', v = r.v.toFixed(1), f = M.HORN * M.V / (M.V + (sign === '+' ? r.v : -r.v));
    box(180, y - 18, 640, 36, 8, 'rgba(6,14,22,.88)'); text(`f′ = f × v ÷ (v ${sign} car speed) = 600 × 340 ÷ (340 ${sign} ${v}) = ${Math.round(f)} Hz`, 500, y, 18, C.gold, 'center', 700);
  }
  const doppler = {
    draw(dt) {
      const r = dc.run;
      if (dc.on) {
        dc.t += dt; if (dc.t >= r.secs) { dc.t = r.secs; dc.on = false; dc.over = true; finishRun(); G.render(); }
      }
      const h = road(r, dc.t, dc.over ? 1 : Math.min(1, dc.t * 3)); if (dc.on) T.hold(h.f, near(h));
      compare(r, dc.t, dc.t > 0 ? h : null); if (G.on('maths')) maths(r);
      text(r.kmh ? `${M.PLACES[r.place].name}, car at ${r.kmh} km/h` : 'Car is parked', 500, 30, 26, C.gold, 'center', 800);
    },
    side() {
      const all = dc.met.every(Boolean);
      let h = `<h2>Doppler car</h2><p>The driver keeps a hand on the horn, which always makes <b>600 Hz</b>. The gold circles are the sound waves spreading out.</p>
        <h3>Where are you?</h3>${chips('place', dc.place, PLACES, { off: dc.on })}<h3>How fast is the car?</h3>${chips('kmh', dc.kmh, SPEEDS, { off: dc.on })}
        ${row(btn('data-godc="1"', dc.on ? 'Listen…' : dc.over ? 'Sound the horn again' : 'Sound the horn', false, dc.on))}`;
      if (dc.over) h += fb('info', saw(dc.run) + (dc.news ? ` <b>${dc.news}</b>` : ''));
      h += `<h3>Can you do all five?</h3><ul class="goals">${M.AIMS.map((g, i) => `<li class="${dc.met[i] ? 'met' : ''}">${g.ask}</li>`).join('')}</ul>`;
      if (dc.rows.length) h += `<table class="t"><tr><th>Where</th><th>Car</th><th>You heard</th></tr>${dc.rows.map(r => `<tr><td>${PLACES.find(p => p[0] === r.place)[1]}</td><td>${r.kmh ? r.kmh + ' km/h' : 'Parked'}</td><td>${heardText(r)}</td></tr>`).join('')}</table>`;
      if (all) {
        h += `<h3>The pitch you heard changed. Did the horn change?</h3>${chips('dq', dc.q, [['yes', 'Yes, the horn made a different note as it moved'], ['no', 'No, the waves were squashed or stretched on the way to you'], ['near', 'No, it only got louder as it came closer']], { stack: true })}`;
        if (dc.q === 'no') h += fb('good', 'Yes. The horn made 600 Hz the whole time.') + G.finished('you have explained the Doppler effect', 'When a sound source moves <b>towards</b> you, the waves are closer together, so the pitch is <b>higher</b>. When it moves <b>away</b>, they are further apart, so the pitch is <b>lower</b>. A faster source makes a bigger change.') + row(btn('data-mode="predict"', 'Next: predict and test'));
        else if (dc.q) h += fb('bad', dc.q === 'yes' ? 'What did the person in the car hear?' : 'It did get louder. But look at the table: did the frequency change too?');
      }
      return h;
    },
    click(d) {
      if (d.place) { dc.place = d.place; setRun(); } if (d.kmh !== undefined) { dc.kmh = +d.kmh; setRun(); }
      if (d.godc && !dc.on) { setRun(); dc.on = true; }
      if (d.dq) dc.q = d.dq; if (d.again) dcReset();
    },
  };
  function finishRun() {
    const r = dc.run, was = dc.met.filter(Boolean).length; M.AIMS.forEach((g, i) => { if (g.ok(r)) dc.met[i] = true; });
    const n = dc.met.filter(Boolean).length; dc.news = n > was ? `${n} of 5 done.` : '';
    dc.rows = dc.rows.filter(q => q.place !== r.place || q.kmh !== r.kmh).concat(r).slice(-6);
  }
  const still = M.run('side', 0), moving = M.run('side', 110), later = (r, t) => Math.min(r.secs, t % (r.secs + 1.5));
  const dopplerHelp = [
    { t: 'A parked car', p: '<p>The car is parked and its horn is on. Each gold circle is one squashed bit of air spreading out from the horn.</p><p>The circles are the same distance apart on every side.</p>', fig(g, t) { road(still, later(still, t)); compare(still, still.secs, { f: 600 }); } },
    { t: 'Now it moves', p: '<p>The horn makes waves at the same rate as before. But each new circle starts from a place further along the road.</p><p>Look at the gaps between the circles <b>ahead</b> of the car, then <b>behind</b> it.</p>', fig(g, t) { road(moving, later(moving, t)); text('ahead: closer together      behind: further apart', 500, 480, 24, C.gold, 'center', 700); },
      ask: ['Where are the waves closer together?', ['Ahead of the car', 'Behind the car'], 0, 'The car chases the waves that it sends forwards, so they bunch up.'] },
    { t: 'What you hear', p: `<p>Waves that are closer together reach you more often. That is a higher frequency, so you hear a <b>higher pitch</b>.</p><p>Compare the two sounds:</p>${row(listen(600, 2, 'The real horn'), listen(Math.round(M.run('front', 110).end), 2, 'Ahead of the car'))}`, fig() { screen(90, 190, { hideTime: true, label: 'the sound the horn makes', waves: [wave(600, 3, C.other)] }); screen(330, 190, { label: 'the sound you hear ahead of the car', waves: [wave(M.run('front', 110).end, 3)] }); text('Count the waves on each screen.', 500, 590, 22, C.gold); },
      ask: ['Which screen has more waves on it?', ['The horn', 'What you hear'], 1, 'There are 6 waves from the horn and about 6½ in the sound that you hear.'] },
    { t: 'Your turn', p: '<p>Choose where you are and how fast the car goes. Then press <b>Sound the horn</b> and listen for a change.</p><p>Begin with the parked car, so that you know what the horn really sounds like.</p>', fig(g, t) { road(still, later(still, t)); } },
  ];

  // ---- 4. Predict and test ------------------------------------------------------------------------------
  const passBy = M.run('side', 80), inside = M.run('car', 80);
  const swap = (s, one, two) => { const w = s.p < 0.5 ? one : two; if (s.on) T.hold(w.f, w.a); return w; };
  const pair = (s, one, two) => { const w = swap(s, one, two), show = s.p >= 0.5; screen(80, 210, { hideTime: true, label: 'before', waves: [wave(one.f, one.a, C.other)] }); screen(340, 210, { label: 'after', waves: show ? [wave(two.f, two.a)] : [] }); if (s.on) text(w === one ? '🔊 before' : '🔊 after', 500, 612, 22, C.gold, 'center', 700); };
  const rounds = [
    { title: 'Turn it up', intro: 'A speaker plays one steady note. Then someone turns the volume up.', ask: 'how will the wave on the screen change?', go: 'Play it, then turn it up', secs: 4,
      options: [['tall', 'It will get taller'], ['close', 'The waves will be closer together'], ['both', 'Both of these']], right: 'tall', draw(g, s) { pair(s, { f: 500, a: 1 }, { f: 500, a: 3.5 }); },
      saw: 'The waves got taller. There were 5 on the screen before and 5 after.',
      why: [['amp', 'Louder means bigger vibrations at the same rate'], ['fast', 'Louder means faster vibrations', 'Count the waves before and after. Did the number change?'], ['more', 'The sound reached the microphone sooner', 'The volume doesn’t change the speed of sound. What did change on the screen?']], whyRight: 'amp',
      because: 'Turning it up makes the cone move further each time, so the <b>amplitude</b> is bigger. It still shakes at the same <b>frequency</b>, so the note stays the same.' },
    { title: 'A higher note', intro: 'Now the volume stays the same, but the note changes from low to high.', ask: 'how will the wave change?', go: 'Play both notes', secs: 4,
      options: [['tall', 'It will get taller'], ['close', 'The waves will be closer together'], ['apart', 'The waves will be further apart']], right: 'close', draw(g, s) { pair(s, { f: 300, a: 2 }, { f: 900, a: 2 }); },
      saw: 'The waves got closer together: 3 on the screen before, 9 after. The height didn’t change.',
      why: [['rate', 'The speaker shakes more times each second, so more waves fit on the screen'], ['loud', 'High sounds are louder, so they take up more space', 'Look at the height of each wave. Is one taller?'], ['speed', 'High sounds travel faster', 'The next test checks this idea. For now, count how many waves are made in 10 ms.']], whyRight: 'rate',
      because: 'Pitch depends on <b>frequency</b>. More waves each second gives a higher pitch, and it doesn’t have to be any louder.' },
    { title: 'A sound race', intro: 'A whistle (high) and a horn (low) start at the same moment. You are standing 340 m away.', ask: 'which will you hear first?', go: 'Start both sounds', secs: 5,
      options: [['high', 'The whistle'], ['low', 'The horn'], ['same', 'Both at the same time']], right: 'same',
      draw(g, s) {
        const t = Math.min(1, s.p * 1.25), x1 = 130 + t * 730;
        [[190, 26, 'whistle: high', C.mine], [400, 90, 'horn: low', C.other]].forEach(([y, gap, name, col]) => { text(name, 90, y - 88, 22, col, 'left', 800); box(76, y - 30, 40, 60, 8, col); line([[130, y], [860, y]], 'rgba(255,255,255,.15)', 1); for (let x = x1; x > 130; x -= gap) line([[x, y - 56], [x, y + 56]], col, 4); if (t >= 1) text('1.0 s', 860, y - 88, 22, C.gold, 'center', 800); });
        dot(912, 262, 20, '#e9b58c'); box(890, 284, 44, 90, 14, '#8a5fc7'); text('you', 912, 400, 20, '#fff', 'center', 800); if (G.on('numbers')) text(`${t.toFixed(1)} s`, 500, 540, 30, '#fff', 'center', 800); text('340 m', 500, 580, 22, C.pale);
      },
      saw: 'Both sounds took 1.0 s. The whistle’s waves were closer together, but they moved at the same speed.',
      why: [['air', 'Both travel through the same air, and the air sets the speed'], ['tie', 'The whistle is faster, but it had further to go', 'Both sounds travelled 340 m.'], ['vol', 'They were equally loud', 'Loudness doesn’t change the speed either. What do both sounds travel through?']], whyRight: 'air',
      because: 'The speed of sound depends on the <b>medium</b>. Think of a band at the other end of an oval: if high notes were faster, the music would reach you scrambled.' },
    { title: 'A car drives past', intro: 'You are standing beside the road. A car drives past at 80 km/h with its horn on the whole time.', ask: 'what will happen to the pitch you hear?', go: 'Send the car', secs: passBy.secs,
      options: [['rise', 'It rises as the car gets closer, then falls'], ['drop', 'It stays high, then drops as the car passes'], ['same', 'It stays the same and only the loudness changes']], right: 'drop',
      draw(g, s) { const t = s.p * passBy.secs, h = road(passBy, t); if (s.on) T.hold(h.f, near(h)); D.pitchGraph(passBy, t); },
      saw: `The pitch stayed near ${Math.round(passBy.start)} Hz as the car came closer. It dropped quickly as the car went past, to about ${Math.round(passBy.end)} Hz.`,
      why: [['side', 'The waves are squashed ahead of the car and stretched behind it, and you go from one side to the other'], ['loud', 'It was louder up close, and louder sounds are higher', 'The loudness did go up and then down. Did the pitch do that?'], ['horn', 'The driver changed the horn', 'The blue dashed line shows the horn. Did it move?']], whyRight: 'side',
      because: 'The pitch depends on the car’s <b>speed</b> towards you, not on how close it is. The speed is steady, so the pitch is steady too, until the car passes you. The loudness rises and falls, and this can trick your ears.' },
    { title: 'In the car', intro: 'Now you are in the car. It drives at 80 km/h with the horn on.', ask: 'what will you hear?', go: 'Start driving', secs: inside.secs,
      options: [['high', 'A higher pitch than the real horn'], ['low', 'A lower pitch than the real horn'], ['same', 'The real pitch of the horn']], right: 'same',
      draw(g, s) { const t = s.p * inside.secs, h = road(inside, t); if (s.on) T.hold(h.f, 2); D.pitchGraph(inside, t); },
      saw: 'The pitch stayed at 600 Hz for the whole trip.',
      why: [['with', 'You and the horn move together, so you are never moving closer or further apart'], ['glass', 'The windows blocked the change', 'You would hear the same thing with the windows down. How does your distance from the horn change?'], ['slow', 'The car was too slow to make a difference', 'It was the same speed as in the last test, and that change was easy to hear.']], whyRight: 'with',
      because: 'The Doppler effect needs the source and the listener to be moving <b>closer together</b> or <b>further apart</b>. The person beside the road hears a change and the driver doesn’t, at the same moment.' },
  ];

  // ---- 5. Questions -----------------------------------------------------------------------------------------
  function drawQ(q, s) {
    const show = s.hint || s.solved;
    if (q.kind === 'screen') { screen(110, 370, { ms: q.ms, waves: [wave(q.f, 3)] }); text(`The whole screen is ${q.t} s wide`, 500, 540, 22, C.pale); if (s.solved) for (let i = 0; i < q.n; i++) text(String(i + 1), L + (i + 0.5) * (R - L) / q.n, 86, 26, C.gold, 'center', 800); }
    if (q.kind === 'count') { for (let i = 0; i < q.t; i++) { const w = 800 / q.t, x = 100 + i * w; box(x + 6, 230, w - 12, 120, 12, '#24384c'); text(`second ${i + 1}`, x + w / 2, 260, 19, C.pale); text(show ? `${q.f}` : '?', x + w / 2, 308, 32, C.mine, 'center', 800); } const y = 460, k = 26 * Math.sin(s.clock * 9); G.ctx.beginPath(); G.ctx.moveTo(120, y); G.ctx.quadraticCurveTo(500, y + k * 2, 880, y); G.ctx.strokeStyle = C.gold; G.ctx.lineWidth = 4; G.ctx.stroke(); dot(120, y, 9, C.pale); dot(880, y, 9, C.pale); text('the string, shown in slow motion', 500, 540, 18, C.pale); }
    if (q.kind === 'one') { screen(110, 370, { ms: q.ms, waves: [wave(q.f, 3)] }); text(`one wave: ${q.ms / 1000} s`, 500, 540, 26, C.gold, 'center', 800); }
    if (q.kind === 'length') { air(190, 180, { f: q.f, a: 3 }, 0); text(`${q.f} Hz`, 500, 140, 34, C.gold, 'center', 800); if (show) text('λ = v ÷ f', 500, 480, 34, '#fff', 'center', 800); }
    if (show && q.kind !== 'length' && q.kind !== 'count') text('f = number of waves ÷ time', 500, 590, 28, '#fff', 'center', 800);
  }
  const make = M.QUESTIONS.map(m => r => { const q = m(r); q.draw = (g, s) => drawQ(q, s); return q; });
  const ex = { kind: 'screen', f: 600, ms: 5, n: 3, t: 0.005 };
  const help = [
    { t: 'The question', p: '<p>This screen shows <b>0.005 s</b> of a sound.</p><p><b>What is the frequency?</b></p>', fig(g, t) { drawQ(ex, { clock: t }); } },
    { t: 'Step 1: count the waves', p: '<p>Start at the left edge. One whole wave goes up, down, and back to the middle line.</p><p>There are <b>3</b> whole waves.</p>', fig(g, t) { drawQ(ex, { solved: true, clock: t }); }, ask: ['A screen shows 4 crests and 4 troughs. How many waves is that?', ['4', '8'], 0, 'One crest and one trough make one wave.'] },
    { t: 'Step 2: divide by the time', p: '<p>f = number of waves ÷ time</p><p>f = 3 ÷ 0.005 = <b>600 Hz</b></p><p><b>Check:</b> the answer should be much bigger than the number of waves, because there are many of these short times in a second.</p>', fig(g, t) { drawQ(ex, { solved: true, clock: t }); } },
  ];

  // ---- 6. Real sounds ------------------------------------------------------------------------------------------
  const note = (s, f, a, secs) => { if (s.ok && s.t < (secs || 1.2)) T.hold(f, a); };
  const before = (one, two, s) => { screen(80, 210, { hideTime: true, label: 'before', waves: [wave(one[0], one[1], C.other)] }); screen(340, 210, { label: s.ok ? 'after' : 'after: ?', waves: s.ok ? [wave(two[0], two[1])] : [] }); };
  const real = [
    { title: 'Pluck it harder', story: 'You pluck a guitar string gently. Then you pluck the same string harder.', ask: 'What changes?',
      options: [['It is louder, with the same pitch', 'The string moves further each time, so the amplitude is bigger. It vibrates at the same rate.', true], ['It is higher, with the same loudness', 'You would need the string to vibrate faster. What does a harder pluck change?'], ['It is louder and higher', 'It is louder. But plucking harder doesn’t change how quickly the string vibrates.']], draw(g, s) { before([300, 1], [300, 3], s); note(s, 300, 3); } },
    { title: 'Shorten the string', story: 'You press a guitar string down with your finger, so that only half of it can vibrate. The shorter part vibrates twice as fast.', ask: 'What do you hear?',
      options: [['A lower note', 'It vibrates faster than before. Are there more waves each second, or fewer?'], ['A higher note', 'Twice the frequency gives a higher pitch: the same note, one octave up.', true], ['The same note, but softer', 'The rate of vibration has changed. What do we hear when frequency changes?']], draw(g, s) { before([300, 2], [600, 2], s); note(s, 600, 2); } },
    { title: 'The dog whistle', story: 'A dog whistle makes a sound at 25 000 Hz. The dog comes running, but you hear nothing.', ask: 'Why can’t you hear it?',
      options: [['It is too soft for people', 'It could be quite loud. Look at the frequency, and think about the range that people can hear.'], ['Its frequency is above the range that people can hear', 'People hear from about 20 Hz to 20 000 Hz. Anything higher is called <b>ultrasound</b>. Dogs can hear to about 45 000 Hz.', true], ['The sound only travels towards the dog', 'Sound spreads out in all directions, so it reaches you too.']],
      draw(g, s) { const X = k => 120 + k * 15.2; [[0.02, 20, 'people', C.other, 190], [0.07, 45, 'dogs', C.mine, 320]].forEach(([a, b, n, col, y]) => { box(X(a), y, X(b) - X(a), 60, 10, col); text(n, X(a) + 20, y + 30, 26, '#0b1726', 'left', 800); }); line([[X(0), 430], [X(50), 430]], C.pale, 2); [0, 10, 20, 30, 40, 50].forEach(k => { line([[X(k), 430], [X(k), 442]], C.pale, 2); text(`${k} 000`.replace(/^0 000/, '0'), X(k), 462, 18, C.pale); }); text('frequency (Hz)', 500, 500, 20, C.pale); line([[X(25), 140], [X(25), 430]], C.gold, 4); text('dog whistle', X(25), 118, 22, C.gold, 'center', 800); } },
    { title: 'At the car race', story: 'A racing car roars past you. You hear “neeeee” and then “yowwww”. The driver’s engine makes the same note all the way.', ask: 'Why does the note drop as the car passes?',
      options: [['The sound is getting further away, so it is lower', 'Being far away makes a sound softer. What makes it lower?'], ['The waves reaching you change from squashed to stretched', 'First the car chases its own waves towards you. Then it moves away from the ones that reach you.', true], ['The car slows down as it passes', 'It keeps the same speed. What is different about the waves ahead of it and behind it?']], draw(g, s) { const r = M.run('side', 110), t = s.clock % (r.secs + 1), u = Math.min(r.secs, t), h = road(r, u); if (s.ok && s.t < r.secs && t < r.secs) T.hold(h.f, near(h)); if (s.ok) D.pitchGraph(r, u); else text('the engine makes one steady note', 500, 500, 24, C.pale); } },
    { title: 'Checking blood flow', story: 'A doctor sends ultrasound at 5.000 MHz into an artery. The sound that bounces back from the blood is 5.002 MHz.', ask: 'What is the blood doing?',
      options: [['Moving towards the probe', 'The echo has a higher frequency, so its waves were squashed. The blood is moving towards the probe. The size of the change tells the doctor how fast.', true], ['Moving away from the probe', 'Then the waves would be stretched out. Is 5.002 higher or lower than 5.000?'], ['Not moving', 'If the blood was still, the echo would have the same frequency as the sound that was sent.']],
      draw(g, s) { box(80, 330, 840, 130, 40, '#7d2434'); box(80, 350, 840, 90, 30, '#b23a48'); for (let i = 0; i < 26; i++) { const x = 900 - ((i * 97 + s.clock * (s.ok ? 90 : 0)) % 800); dot(x, 366 + (i * 37) % 60, 11, '#e06a75'); } G.ctx.save(); G.ctx.translate(130, 210); G.ctx.rotate(0.5); box(-30, -90, 60, 150, 14, '#c3cfdb'); G.ctx.restore(); for (let i = 0; i < 6; i++) { const r = 90 + ((s.clock * 70 + i * 60) % 360); G.ctx.globalAlpha = 1 - r / 480; G.ctx.beginPath(); G.ctx.arc(120, 220, r, 0.15, 0.75); G.ctx.strokeStyle = C.gold; G.ctx.lineWidth = 3; G.ctx.stroke(); } G.ctx.globalAlpha = 1; if (G.on('labels')) { text('probe', 60, 120, 20, C.pale, 'left'); text('artery', 860, 490, 20, C.pale); } text('sent: 5.000 MHz      back: 5.002 MHz', 540, 110, 26, C.mine, 'center', 800); if (s.ok) arrow(720, 300, 480, 300, C.gold); } },
    { title: 'A distant galaxy', story: 'The Doppler effect happens with light too. Light from a distant galaxy has a <b>lower</b> frequency than we expect. It is shifted towards red.', ask: 'What does this tell us?',
      options: [['The galaxy is coming towards us', 'Then the waves would be squashed and the frequency would be higher.'], ['The galaxy is moving away from us', 'Its waves are stretched on the way here, like the sound behind a car. This is called <b>redshift</b>.', true], ['The galaxy is very bright', 'Brightness is about amplitude. This is a change in frequency.']],
      draw(g, s) { for (let i = 0; i < 70; i++) dot((i * 617) % 1000, 60 + (i * 389) % 560, 1.5, 'rgba(255,255,255,.6)'); const c = G.ctx, x = s.ok ? 760 + Math.min(90, s.t * 30) : 760; c.save(); c.translate(x, 290); c.rotate(-0.4); [[95, 34, .25], [62, 22, .45], [26, 13, .95]].forEach(([a, b, o]) => { c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, 7); c.fillStyle = `rgba(255,225,190,${o})`; c.fill(); }); c.restore(); dot(110, 290, 40, '#3f8fd0'); dot(98, 280, 13, '#5fae6a'); text('Earth', 110, 360, 20, C.pale); text('galaxy', x, 360, 20, C.pale); const p = []; for (let q = 170; q <= x - 110; q += 2) p.push([q, 290 + 22 * Math.sin((q + s.clock * 60) / 11)]); line(p, '#ff6b5e', 4); if (s.ok) arrow(x - 20, 210, x + 70, 210, C.gold); text('sizes and distances are not to scale', 500, 600, 17, C.pale); } },
  ];

  // ---- Page --------------------------------------------------------------------------------------------------------
  const { tab, withHelp } = window.Lesson, P = window.Poe;
  G.start({ modes: {
    start: withNotes(tab(intro, ['Use the sound scope', 'data-mode="scope"'])),
    scope, match,
    doppler: withNotes(withHelp(doppler, dopplerHelp)),
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested five ideas about sound', 'Amplitude sets loudness and frequency sets pitch. All sounds travel at the same speed in the same air. The pitch you hear also depends on whether the source is moving towards you or away.'], next: ['Next: sound questions', 'numbers'] }),
    numbers: withHelp(P.numbers({ title: 'Sound questions', make, done: ['all five are done', 'Start again for new numbers.'], next: ['Next: real sounds', 'real'] }), help),
    real: P.cases({ title: 'Real sounds', word: 'Sound', list: real, done: ['six real cases explained', 'Ask two questions about any sound. How <b>tall</b> are the waves, and how <b>close together</b> are they when they reach you?'] }),
  } });

  const sb = document.getElementById('soundBtn'), mark = () => { sb.textContent = T.isOn() ? '🔊 Sound is on' : '🔇 Sound is off'; sb.setAttribute('aria-pressed', T.isOn()); };
  sb.addEventListener('click', () => { T.set(!T.isOn()); mark(); }); mark();
  // Changing activity stops any sound straight away, including one that was left playing on the scope.
  document.addEventListener('click', e => { if (e.target.closest('[data-mode]')) { sc.play = mt.play = null; dc.on = false; T.hush(); G.render(); } });
})();
