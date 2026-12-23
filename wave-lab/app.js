// Wave Lab: the page. Walkthrough, wave machine, predict and test, match the wave, questions, sorting real waves.
(function () {
  'use strict';
  const M = window.WaveModel, G = window.Stage, D = window.WaveDraw, { chips, fb, btn, row } = window.Poe, { text, line, box, dot } = G;
  const { C, X, PX, arrow, bead, rope, slinky, scale, span, peak } = D;
  const TAU = 2 * Math.PI, V = 3;
  // A steady wave that starts at t = 0 and spreads along the rope from the left.
  const wave = (a, f, v, t) => m => { const u = t - m / v; return u <= 0 ? 0 : a * Math.min(1, u * 4) * Math.sin(TAU * f * u); };
  const pulseAt = (a, v, t) => m => a * M.pulseShape(t - m / v);
  const travel = (y, label) => { arrow(610, y, 800, y, C.gold, 4); text(label || 'the wave moves this way', 596, y, 19, C.gold, 'right', 700); };

  // ---- Start here --------------------------------------------------------------------------
  function person(x, y, up, colour) { const h = up * 46; dot(x, y - 58 - h, 17, '#e9b58c'); box(x - 17, y - 40 - h, 34, 62 + h, 10, colour); const c = G.ctx; c.strokeStyle = '#e9b58c'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 15, y - 30 - h); c.lineTo(x - 26, y - 12 - h - up * 78); c.moveTo(x + 15, y - 30 - h); c.lineTo(x + 26, y - 12 - h - up * 78); c.stroke(); c.lineCap = 'butt'; }
  function crowd(t, y) { for (let i = 0; i < 13; i++) { const u = (t * 5 - i + 26) % 26, up = u > 0 && u < 5 ? Math.sin(Math.PI * u / 5) ** 2 : 0; person(74 + i * 71, y, up, i === 6 ? C.red : i % 2 ? '#3b6f9c' : '#467f74'); } box(30, y + 14, 940, 40, 8, '#24384c'); }
  const loop = (t, s) => t % s;
  const intro = [
    { t: 'A wave in a crowd', p: '<p>In a Mexican wave, each person stands up and sits down again. The wave goes right around the stadium, but nobody leaves their seat.</p><p>Watch the person in <b>red</b>.</p>',
      fig(g, t) { crowd(t, 380); text('Mexican wave', 500, 110, 28, C.gold, 'center', 800); travel(530); },
      ask: ['Which way does the person in red move?', ['Along with the wave', 'Up and down', 'They don’t move'], 1, 'The wave moves along the row, but each person only moves up and down.'] },
    { t: 'A wave on a rope', p: '<p>A rope works the same way. Flick one end and a bump runs along it. Each bit of rope pulls on the next bit, so the <b>energy</b> is passed along.</p><p>The rope itself stays where it is. The red bead is tied on. Watch where it ends up.</p>',
      fig(g, t) { const u = loop(t, 5), fn = pulseAt(0.9, V, u - 0.4); rope(300, fn); bead(X(5), 300 - fn(5) * PX); line([[X(5), 180], [X(5), 420]], 'rgba(255,255,255,.3)', 2, [6, 6]); text('energy moves along, the rope only moves up and down', 500, 500, 24, C.pale); },
      ask: ['What is carried from one end to the other?', ['Bits of rope', 'Energy', 'The red bead'], 1, 'A wave carries energy without carrying the stuff it moves through.'] },
    { t: 'Two ways to shake', p: '<p>There are two kinds of wave.</p><p><b>Transverse:</b> the bits move <b>across</b> the direction of the wave. Here they move up and down.</p><p><b>Longitudinal:</b> the bits move back and forth <b>along</b> the direction of the wave. You make one by pushing and pulling a slinky.</p>',
      fig(g, t) { const fn = wave(0.5, 1, V, t + 6), s = m => fn(m) * 0.32; text('transverse', X(0), 70, 26, C.rope, 'left', 800); rope(180, fn); bead(X(5), 180 - fn(5) * PX); arrow(X(5) + 34, 130, X(5) + 34, 230, C.red, 4, true); text('longitudinal', X(0), 320, 26, C.squash, 'left', 800); slinky(410, s, { mark: 5 }); arrow(X(5) - 55, 484, X(5) + 55, 484, C.red, 4, true); travel(560, 'both waves move this way'); },
      ask: ['Which way does the red coil on the slinky move?', ['Up and down', 'Back and forth along the slinky', 'It moves to the far end'], 1, 'It moves along the same line as the wave, so this is a longitudinal wave.'] },
    { t: 'Names for the parts', p: '<ul><li><b>Crest:</b> a high point. <b>Trough:</b> a low point.</li><li><b>Compression:</b> coils squashed together (orange here).</li><li><b>Rarefaction:</b> coils spread apart.</li></ul><p>A slinky has no crests. Its compressions do the same job.</p>',
      fig(g) { const fn = m => 0.55 * Math.sin(TAU * (m / 4 - 0.1)), s = m => 0.2 * Math.sin(TAU * (m / 4 - 0.1)); rope(190, fn); text('crest', X(1.4), 116, 24, C.gold, 'center', 800); text('crest', X(5.4), 116, 24, C.gold, 'center', 800); text('trough', X(3.4), 268, 24, C.gold, 'center', 800); text('trough', X(7.4), 268, 24, C.gold, 'center', 800);
        slinky(430, s); [2.4, 6.4].forEach(m => text('compression', X(m), 505, 22, C.squash, 'center', 800)); [4.4, 8.4].forEach(m => text('rarefaction', X(m), 505, 22, C.pale, 'center', 800)); } },
    { t: 'Measuring a wave', p: '<ul><li><b>Amplitude (A):</b> from the <b>middle line</b> to a crest. A bigger shake carries more energy.</li><li><b>Wavelength (λ):</b> from one crest to the next crest. The symbol λ is said “lambda”.</li></ul><p>Both are measured in metres.</p>',
      fig(g) { const fn = m => 0.9 * Math.sin(TAU * (m / 4 - 0.1)); line([[X(0), 300], [X(10), 300]], 'rgba(255,255,255,.5)', 2, [8, 6]); rope(300, fn); text('middle line', X(10), 325, 17, C.pale, 'right'); arrow(X(5.4), 300, X(5.4), 222, C.green, 4, true); text('amplitude', X(5.4), 322, 21, C.green, 'center', 800); span(X(1.4), X(5.4), 180, 'wavelength'); },
      ask: ['Trough to crest is 6 cm. What is the amplitude?', ['12 cm', '6 cm', '3 cm'], 2, 'Amplitude starts at the middle, so it is half of the trough-to-crest height.'] },
    { t: 'Counting waves', p: '<p><b>Frequency (f)</b> is how many waves pass a point each second. It is measured in <b>hertz (Hz)</b>.</p><p>2 Hz means 2 waves every second.</p><p>Shake the end faster and you send out more waves each second.</p>',
      fig(g, t) { const f1 = wave(0.4, 0.5, V, t + 9), f2 = wave(0.4, 2, V, t + 9); text('0.5 Hz: one wave every 2 seconds', X(0), 80, 24, C.gold, 'left', 700); rope(180, f1); bead(X(5), 180 - f1(5) * PX); text('2 Hz: two waves every second', X(0), 340, 24, C.gold, 'left', 700); rope(440, f2); bead(X(5), 440 - f2(5) * PX); },
      ask: ['Which red bead has the higher frequency?', ['The top one', 'The bottom one', 'They are the same'], 1, 'It goes up and down more times each second.'] },
    { t: 'You are ready', p: '<p>On the <b>wave machine</b> you will shake a rope and a slinky together. Then you will measure some waves and look for a hidden rule.</p>',
      fig(g, t) { const fn = wave(0.45, 1, V, t + 6); rope(210, fn); slinky(430, m => fn(m) * 0.3); } },
  ];

  // ---- 1. Wave machine -----------------------------------------------------------------------
  const sk = M.shaker(), mc = {};
  const mcReset = () => Object.assign(mc, { f: 1, size: 'medium', rope: 'medium', run: true, slow: false, changed: sk.t, meas: false, a: 1, b: 2, rows: [], msg: null, q: null });
  mcReset();
  const slider = (id, label, val, min, max, step, extra) => `<label class="slide">${label}<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" ${extra || ''}></label>`;
  const ROPES = [['loose', 'Loose'], ['medium', 'Medium'], ['tight', 'Tight']], SIZES = [['small', 'Small'], ['medium', 'Medium'], ['big', 'Big']];
  const cm = s => Math.round(M.SIZES[s] * 100);
  const full = () => sk.t - mc.changed >= M.LENGTH / M.SPEEDS[mc.rope] + 0.3;
  const ruled = () => new Set(mc.rows.map(r => r.f)).size;
  const machine = {
    draw(dt) {
      const v = M.SPEEDS[mc.rope]; sk.f = mc.f; sk.a = M.SIZES[mc.size];
      if (mc.run) sk.step(dt * (mc.slow ? 0.3 : 1));
      const g = G.on('graph'), Y = g ? { r: 118, s: 208, k: 300, g: 392 } : { r: 180, s: 300, k: 420 }, fn = m => sk.at(m, v), ks = m => fn(m) * M.SLINKY;
      if (G.on('labels')) { text('rope: transverse', X(0), Y.r - 80, 19, C.rope, 'left', 800); text('slinky: longitudinal', X(0), Y.k + 72, 19, C.squash, 'left', 800); }
      if (G.on('numbers')) text(`${mc.f} Hz    ${cm(mc.size)} cm    wave speed ${v} m/s`, X(10), Y.r - 80, 19, C.pale, 'right', 700);
      line([[X(0), Y.r], [X(10), Y.r]], 'rgba(255,255,255,.25)', 1.5, [7, 7]);
      rope(Y.r, fn); slinky(Y.k, ks, { mark: 6 }); bead(X(6), Y.r - fn(6) * PX); scale(Y.s);
      if (G.on('labels') && !mc.meas) {
        const p = peak(fn, 1.5, 9), q = peak(m => -(ks(m + 0.02) - ks(m - 0.02)) * 25, 1.5, 9);
        if (p) text('crest', X(p), Y.r - fn(p) * PX - 18, 18, C.gold, 'center', 800);
        if (q) text('compression', X(q + ks(q)), Y.k + 56, 18, C.squash, 'center', 800);
      }
      if (mc.meas) {
        [mc.a, mc.b].forEach(m => line([[X(m), Y.r - 62], [X(m), Y.k + 50]], C.gold, 2.5));
        const lo = Math.min(mc.a, mc.b), hi = Math.max(mc.a, mc.b); if (hi - lo > 0.3) arrow(X(lo), Y.s - 14, X(hi), Y.s - 14, C.gold, 3, true); text(`${(hi - lo).toFixed(2)} m`, X((lo + hi) / 2), Y.s - 32, 20, C.gold, 'center', 800);
      }
      if (g) {
        box(X(0), Y.g, 880, 236, 12, '#1a2f43'); text('Height of the red bead on the rope', X(0) + 16, Y.g + 20, 17, C.gold, 'left', 700); text('time (s). Now is on the right', X(5), Y.g + 221, 16, C.pale);
        const mid = Y.g + 118, l = X(0) + 60, r = X(10) - 24, k = (r - l) / 4; [0.6, 0, -0.6].forEach(h => { line([[l, mid - h * 110], [r, mid - h * 110]], 'rgba(255,255,255,.2)', 1); text(`${Math.round(h * 100)} cm`.replace('-', '−'), l - 8, mid - h * 110, 14, C.pale, 'right'); });
        for (let i = 0; i <= 4; i++) { line([[r - i * k, mid - 70], [r - i * k, mid + 70]], 'rgba(255,255,255,.12)', 1); text(i ? `${i} s ago` : 'now', r - i * k, mid + 84, 14, C.pale); }
        const pts = []; for (let s = 0; s <= 4; s += 0.02) pts.push([r - s * k, mid - sk.back(6 / v + s) * 110]); line(pts, C.red, 3); dot(r, pts[0][1], 6, C.red);
      }
    },
    side() {
      let h = `<h2>Wave machine</h2>${slider('mcF', `Frequency: <b id="mcFv">${mc.f} Hz</b> (how often you shake)`, mc.f, 0.5, 2, 0.25)}
        <h3>Amplitude (how far you shake)</h3>${chips('size', mc.size, SIZES)}<h3>Rope and slinky</h3>${chips('rope', mc.rope, ROPES)}
        ${row(btn('data-run="1"', mc.run ? 'Freeze' : 'Unfreeze'), btn('data-slow="1"', mc.slow ? 'Normal speed' : 'Slow motion', true), btn('data-stop="1"', sk.on ? 'Stop shaking' : 'Start shaking', true), btn('data-flick="1"', 'Send one flick', true, sk.on))}
        <h3>Find the hidden rule</h3>`;
      if (mc.rows.length < 1) h += '<ol class="small"><li>Pick a frequency. Let the wave fill the rope.</li><li>Press <b>Measure</b>. The picture freezes.</li><li>Put one gold line on a crest and the other on the <b>next</b> crest. Use the sliders, or click the picture.</li><li>Press <b>Record</b>. Do this for three frequencies, all on the same rope.</li></ol>';
      if (!mc.meas) h += row(btn('data-meas="1"', 'Measure a wavelength', false, !sk.on));
      else h += slider('mcA', 'First gold line', mc.a, 0, 10, 0.05) + slider('mcB', 'Second gold line', mc.b, 0, 10, 0.05) + row(btn('data-rec="1"', 'Record'), btn('data-meas="0"', 'Put the ruler away', true));
      if (mc.msg) h += fb(mc.msg[0], mc.msg[1]);
      if (mc.rows.length) h += `<table class="t"><tr><th>Frequency</th><th>Wavelength</th><th>f × λ</th></tr>${mc.rows.map(r => `<tr><td>${r.f} Hz</td><td>${r.l.toFixed(2)} m</td><td><b>${(r.f * r.l).toFixed(1)}</b></td></tr>`).join('')}</table>`;
      if (ruled() >= 3) {
        const v = M.SPEEDS[mc.rope];
        h += `<h3>What do you notice about f × λ?</h3>${chips('rule', mc.q, [['up', 'It goes up when the frequency goes up'], ['same', 'It is about the same every time'], ['none', 'There is no pattern']], { stack: true })}`;
        if (mc.q === 'same') h += `${fb('good', `Yes. It is always close to ${v}, and the wave speed on this rope is ${v} m/s.`)}${G.finished('you found the wave equation', 'wave speed = frequency × wavelength, or <b>v = f × λ</b>. The rope sets the speed. So if you shake faster, each wave has to be shorter. Start again with a different rope to see if the rule still works.')}${row(btn('data-mode="predict"', 'Next: predict and test'))}`;
        else if (mc.q) h += fb('bad', mc.q === 'up' ? 'Look down the last column. The frequency changed a lot. Did the last column change as much?' : 'Your measurements won’t be perfect. Round the last column to whole numbers and look again.');
      } else if (mc.rows.length) h += `<p class="small muted">${3 - ruled()} more ${ruled() === 2 ? 'frequency' : 'frequencies'} to go on this rope.</p>`;
      return h;
    },
    input(el) {
      const v = +el.value;
      if (el.id === 'mcF' && v !== mc.f) { mc.f = v; mc.changed = sk.t; mc.meas = false; mc.run = true; mc.msg = null; const o = document.getElementById('mcFv'); if (o) o.textContent = `${v} Hz`; }
      if (el.id === 'mcA') { mc.a = v; mc.msg = null; } if (el.id === 'mcB') { mc.b = v; mc.msg = null; }
    },
    press(x) { if (!mc.meas) return; const m = Math.round(Math.max(0, Math.min(10, (x - X(0)) / PX)) * 20) / 20; if (Math.abs(m - mc.a) < Math.abs(m - mc.b)) mc.a = m; else mc.b = m; mc.msg = null; },
    click(d) {
      if (d.size && d.size !== mc.size) { mc.size = d.size; mc.msg = null; mc.run = true; mc.meas = false; }
      if (d.rope && d.rope !== mc.rope) { const had = mc.rows.length; mc.rope = d.rope; mc.changed = sk.t; mc.rows = []; mc.q = null; mc.meas = false; mc.run = true; mc.msg = had ? ['info', 'New rope, so your table starts again. The rule compares waves on the same rope.'] : null; }
      if (d.run) { mc.run = !mc.run; if (mc.run) { mc.meas = false; mc.msg = null; } }
      if (d.slow) mc.slow = !mc.slow;
      if (d.stop) { sk.on = !sk.on; mc.run = true; mc.meas = false; mc.changed = sk.t; mc.msg = null; }
      if (d.flick) { sk.flick(); mc.run = true; }
      if (d.meas === '1') { if (!full()) mc.msg = ['info', 'Wait for the new wave to reach the far end, then press Measure.']; else { mc.meas = true; mc.run = false; mc.msg = null; } }
      if (d.meas === '0') { mc.meas = false; mc.run = true; mc.msg = null; }
      if (d.rec) {
        const l = Math.abs(mc.a - mc.b), w = M.judge(l, M.wavelength(M.SPEEDS[mc.rope], mc.f));
        if (w !== 'ok') mc.msg = ['bad', { half: 'That is about half a wave. Did you go from a crest to a trough? Go on to the next <b>crest</b>.', many: 'That is more than one wave. Stop at the very next crest.', short: 'The lines are too close. Put one on the top of a crest and the other on the top of the next crest.', long: 'The lines are too far apart. Put one on the top of a crest and the other on the top of the next crest.' }[w]];
        else { mc.rows = mc.rows.filter(r => r.f !== mc.f).concat({ f: mc.f, l }).sort((p, q) => p.f - q.f); mc.meas = false; mc.run = true; mc.msg = ['good', ruled() < 3 ? 'Recorded. Now change the frequency and measure again.' : 'Recorded.']; }
      }
      if (d.rule) { mc.q = d.rule; mc.msg = null; }
      if (d.again) { sk.on = true; mcReset(); }
    },
  };

  // ---- 2. Predict and test -------------------------------------------------------------------
  const secs = (t, y) => { if (G.on('numbers')) text(`${t.toFixed(1)} s`, 500, y || 608, 24, '#fff', 'center', 800); };
  const lane = (y, name) => text(name, X(0), y - 92, 22, C.pale, 'left', 700);
  const finish = (y, t, v) => { line([[X(10), y - 70], [X(10), y + 70]], C.green, 3, [8, 6]); if (t >= 10 / v) text(`${(10 / v).toFixed(1)} s`, X(10) - 10, y - 92, 22, C.green, 'right', 800); };
  const rounds = [
    { title: 'Where does the bead go?', intro: 'A red bead is tied to the middle of a rope. You are about to send one big flick along the rope.', ask: 'where will the bead be after the wave has passed?', go: 'Send the flick', secs: 6,
      options: [['far', 'Further along the rope'], ['same', 'Back where it started'], ['back', 'Closer to your hand']], right: 'same',
      draw(g, s) { const t = s.p * 4.6, fn = pulseAt(1.1, V, t); line([[X(5), 150], [X(5), 470]], 'rgba(255,255,255,.35)', 2, [7, 7]); rope(330, fn); bead(X(5), 330 - fn(5) * PX, 14); if (G.on('labels')) text('start position', X(5), 495, 19, C.pale); secs(t); },
      saw: 'The bead went up, came down, and stopped where it started. The bump kept going.',
      why: [['en', 'The wave carries energy, and each bit of rope only moves up and down'], ['heavy', 'The bead was too heavy to be carried', 'Try to picture it with no bead. Would a bit of the rope itself move to the far end?'], ['stop', 'The wave ran out when it reached the bead', 'Look again. The bump carried on past the bead to the far end.']], whyRight: 'en',
      because: 'The wave passes <b>energy</b> along the rope. The rope and the bead stay in the same place. This is true for every wave.' },
    { title: 'Push the slinky', intro: 'Now you push and pull the end of a slinky. One coil is painted red.', ask: 'how will the red coil move?', go: 'Push and pull', secs: 8,
      options: [['ud', 'Up and down'], ['lr', 'Left and right, around the same spot'], ['go', 'All the way to the far end']], right: 'lr',
      draw(g, s) { const t = s.p * 8, w = wave(0.2, 0.75, V, t); line([[X(5), 200], [X(5), 420]], 'rgba(255,255,255,.35)', 2, [7, 7]); slinky(310, w, { mark: 5, r: 62 }); if (G.on('labels') && t > 2) travel(470); secs(t); },
      saw: 'The red coil moved left and right around the dashed line. The squashed parts (orange) travelled to the far end.',
      why: [['along', 'Each coil pushes the next one, along the same line as the wave'], ['grav', 'Gravity stops it from moving up', 'The slinky could move up if you shook it up. Which way did your hand move this time?'], ['loose', 'The red coil is not joined to the others', 'All the coils are joined. That is how the push gets passed on.']], whyRight: 'along',
      because: 'Your hand moves along the slinky, so every coil copies that movement. The coils move <b>along</b> the direction of the wave, so it is a <b>longitudinal</b> wave. Sound works like this.' },
    { title: 'Shake faster', intro: 'Here are two ropes that are exactly the same. You will shake the top one at 1 Hz and the bottom one at 2 Hz.', ask: 'what will be different about the bottom rope?', go: 'Shake both ropes', secs: 8,
      options: [['close', 'Its waves will be closer together'], ['fast', 'Its waves will reach the end first'], ['apart', 'Its waves will be further apart']], right: 'close',
      draw(g, s) { const t = s.p * 6; [[200, 1, '1 Hz'], [450, 2, '2 Hz']].forEach(([y, f, n]) => { lane(y, n); rope(y, wave(0.42, f, V, t)); finish(y, t, V); }); secs(t); },
      saw: 'The waves on the bottom rope were closer together: half the wavelength. Both waves reached the far end at the same time.',
      why: [['v', 'The ropes are the same, so the waves move at the same speed. More waves have to fit in the same space'], ['e', 'The bottom rope has more energy, so its waves are faster', 'Look at the green times. Did one wave get there sooner?'], ['s', 'The bottom rope shrank', 'Both ropes stayed 10 m long.']], whyRight: 'v',
      because: 'Shaking faster doesn’t speed the wave up. It sends out more waves each second, so each one is <b>shorter</b>. Double the frequency means half the wavelength.' },
    { title: 'Shake harder', intro: 'The ropes are the same again. You give the top one a small flick and the bottom one a big flick, at the same time.', ask: 'which flick will reach the far end first?', go: 'Send both flicks', secs: 6,
      options: [['big', 'The big one'], ['small', 'The small one'], ['same', 'They will arrive together']], right: 'same',
      draw(g, s) { const t = s.p * 4.4; [[200, 0.25, 'small flick'], [460, 0.95, 'big flick']].forEach(([y, a, n]) => { lane(y, n); rope(y, pulseAt(a, V, t)); finish(y, t, V); }); secs(t); },
      saw: 'Both flicks took 3.3 seconds. Size made no difference to the time.',
      why: [['more', 'The big flick had further to go', 'Both ropes are 10 m long. The bump moves along the rope, not up and over it.'], ['rope', 'The rope sets the speed, not how hard you shake it'], ['en', 'Both flicks had the same energy', 'The big one moved the rope much further, so it carried more energy. But that didn’t make it faster.']], whyRight: 'rope',
      because: 'A bigger <b>amplitude</b> carries more energy, but it doesn’t go any faster. It is the same with sound: a shout and a whisper take the same time to reach you.' },
    { title: 'Tighten the rope', intro: 'This time the flicks are the same, but the bottom rope is pulled much tighter.', ask: 'which flick will reach the far end first?', go: 'Send both flicks', secs: 7,
      options: [['loose', 'The one on the loose rope'], ['tight', 'The one on the tight rope'], ['same', 'They will arrive together']], right: 'tight',
      draw(g, s) { const t = s.p * 5.8; [[200, 2, 'loose rope'], [460, 4, 'tight rope']].forEach(([y, v, n]) => { lane(y, n); rope(y, pulseAt(0.55, v, t)); finish(y, t, v); }); secs(t); },
      saw: 'The flick on the tight rope arrived in 2.5 seconds. On the loose rope it took 5 seconds.',
      why: [['pull', 'In a tight rope, each bit pulls harder on the next bit'], ['short', 'The tight rope is shorter', 'Both ropes are 10 m long here. Think about how one bit of rope moves the next.'], ['hard', 'The tight rope was shaken harder', 'The two flicks were exactly the same.']], whyRight: 'pull',
      because: 'To change the speed of a wave, you have to change the <b>medium</b> (what it moves through). That is also why sound is faster in water than in air.' },
  ];

  // ---- 3. Match the wave ----------------------------------------------------------------------
  const mt = { i: 0, first: 0, done: false }, mine = M.shaker(), goal = M.shaker();
  const mtLoad = i => { const c = M.CHALLENGES[i]; Object.assign(mt, { i, f: c.lock === 'f' ? c.f : 1, size: 'medium', rope: c.lock === 'rope' ? c.rope : 'medium', res: null, tries: 0 }); if (c.f === 1 && c.lock !== 'f') mt.f = 0.75; };
  mtLoad(0);
  const FIX = {
    closer: c => `Your waves are too close together. ${c.lock === 'f' ? 'You can’t change the shaking. Which rope carries waves faster?' : 'Should you shake faster or slower?'}`,
    apart: c => `Your waves are too far apart. ${c.lock === 'f' ? 'Which rope carries waves slower?' : 'Should you shake faster or slower?'}`,
    rope: c => (c.i === 3 ? 'Start with the speed. Switch on <b>Numbers</b> to see the speed on each rope, and find the one with 4 m/s.' : 'First work out the speed you need: v = f × λ. Then find the rope with that speed. Switch on <b>Numbers</b> to see each rope’s speed.'),
    f: c => (c.i === 3 ? 'The rope is right. Now work out the frequency: f = v ÷ λ.' : 'The rope is right. Now read the frequency in the question again.'),
    short: () => 'The wavelength is right, but your waves are not tall enough.', tall: () => 'The wavelength is right, but your waves are too tall.',
  };
  const match = {
    draw(dt) {
      const c = M.CHALLENGES[mt.i], v = M.SPEEDS[mt.rope], y = c.show ? 450 : 270; mine.f = mt.f; mine.a = M.SIZES[mt.size]; mine.step(dt); goal.f = c.f; goal.a = M.SIZES[c.size]; goal.step(dt);
      text(c.title, 500, 30, 26, C.gold, 'center', 800);
      if (c.show) { text('target', X(0), 84, 22, C.green, 'left', 800); rope(180, m => goal.at(m, M.SPEEDS[c.rope]), { colour: C.green }); }
      scale(c.show ? 285 : 400); text('your rope', X(0), y - 96, 22, C.rope, 'left', 800); rope(y, m => mine.at(m, v));
      if (G.on('numbers')) text(`${mt.f} Hz    ${cm(mt.size)} cm    wave speed ${v} m/s`, X(10), y - 96, 19, C.pale, 'right', 700);
      if (mt.res === 'ok') text('✓ matched', 500, c.show ? 580 : 520, 30, C.green, 'center', 800);
    },
    side() {
      if (mt.done) return `<h2>Match the wave</h2>${G.finished('five waves matched', `You got ${mt.first} of ${M.CHALLENGES.length} on your first check. To change a wavelength, you can change how fast you shake, or change the rope.`)}${row(btn('data-mode="numbers"', 'Next: wave questions'))}`;
      const c = M.CHALLENGES[mt.i], ok = mt.res === 'ok', lock = '<span class="muted">(stuck)</span>';
      return `<p class="small muted">Challenge ${mt.i + 1} of ${M.CHALLENGES.length}</p><h2>${c.title}</h2><p>${c.story}</p>
        ${slider('mtF', `Frequency: <b id="mtFv">${mt.f} Hz</b> ${c.lock === 'f' ? lock : ''}`, mt.f, 0.5, 2, 0.25, ok || c.lock === 'f' ? 'disabled' : '')}
        <h3>Amplitude</h3>${chips('size', mt.size, SIZES, { off: ok })}<h3>Rope ${c.lock === 'rope' ? lock : ''}</h3>${chips('rope', mt.rope, ROPES, { off: ok || c.lock === 'rope' })}`
        + (mt.res && !ok ? fb('bad', FIX[mt.res](Object.assign({ i: mt.i }, c))) : '')
        + (ok ? fb('good', `Matched. ${mt.f} Hz × ${+M.wavelength(M.SPEEDS[mt.rope], mt.f).toFixed(2)} m = ${M.SPEEDS[mt.rope]} m/s.`) + row(btn('data-nextm="1"', mt.i < M.CHALLENGES.length - 1 ? 'Next challenge' : 'Finish')) : row(btn('data-checkm="1"', 'Check my wave')));
    },
    input(el) { if (el.id === 'mtF') { mt.f = +el.value; mt.res = null; const o = document.getElementById('mtFv'); if (o) o.textContent = `${mt.f} Hz`; } },
    click(d) {
      if (d.size) { mt.size = d.size; mt.res = null; } if (d.rope) { mt.rope = d.rope; mt.res = null; }
      if (d.checkm) { mt.res = M.check(M.CHALLENGES[mt.i], mt); mt.tries++; if (mt.res === 'ok' && mt.tries === 1) mt.first++; }
      if (d.nextm) { if (mt.i < M.CHALLENGES.length - 1) mtLoad(mt.i + 1); else mt.done = true; }
      if (d.again) { mt.done = false; mt.first = 0; mtLoad(0); }
    },
  };

  // ---- 4. Questions ---------------------------------------------------------------------------
  // One second of wave: f waves, each λ long, side by side, adding up to the distance v.
  function second(q, s) {
    const hide = !s.solved && q.find, big = q.f > 6, n = big ? 5 : q.f, l = 100, r = 900, w = (r - l) / n, unit = (v, u) => `${v} ${u}`;
    text('What happens in one second', 500, 120, 26, C.pale); const pts = [];
    for (let x = l; x <= r; x += 3) pts.push([x, 290 - 50 * Math.sin(TAU * (x - l) / w)]); line(pts, C.rope, 6);
    span(l + w / 4, l + w * 1.25, 212, `λ = ${hide === 'L' ? '?' : unit(q.L, 'm')}`); arrow(l, 390, r, 390, C.green, 4, true);
    text(`the wave moves ${hide === 'v' ? '?' : q.v} m, so v = ${hide === 'v' ? '?' : unit(q.v, 'm/s')}`, 500, 424, 24, C.green, 'center', 800);
    text((hide === 'f' ? 'f = ?   How many waves go past?' : `f = ${unit(q.f, 'Hz')}: ${q.f} waves go past`) + (big ? ' (only a few are drawn)' : ''), 500, 490, 24, C.gold, 'center', 800);
    if (s.hint || s.solved) text('v = f × λ', 500, 560, 34, '#fff', 'center', 800);
  }
  function pond(q, s) { const t = s.clock, fn = m => 0.22 * Math.sin(TAU * (q.f / 2 * t - m / 1.6)), pts = [[0, 640]]; for (let m = -1; m <= 10.6; m += 0.05) pts.push([X(m), 340 - fn(m) * PX]); pts.push([1000, 640]); const c = G.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = '#1f5f86'; c.fill(); line(pts.slice(1, -1), C.rope, 4);
    const y = 340 - fn(5) * PX; c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(500, y - 14, 44, 24, 0, 0, 7); c.fill(); dot(536, y - 46, 19, '#ffd166'); box(550, y - 48, 20, 9, 4, '#ff8c42'); dot(541, y - 50, 3, '#222'); text('The duck bobs once for every wave (shown in slow motion)', 500, 560, 22, '#fff'); }
  const drawQ = make => r => { const q = make(r); q.draw = (g, s) => (q.kind === 'space' ? D.grid(q, s.solved) : q.kind === 'bob' ? pond(q, s) : second(q, s)); return q; };
  const ex = { f: 4, L: 1.5, v: 6, find: 'L' };
  const help = [
    { t: 'The question', p: '<p>A wave on a slinky moves at <b>6 m/s</b>. You shake it at <b>4 Hz</b>.</p><p><b>What is the wavelength?</b></p>', fig(g) { second(ex, {}); } },
    { t: 'Step 1: what do you know?', p: '<p>v = 6 m/s</p><p>f = 4 Hz</p><p>λ = ?</p><p>The units tell you which is which. m/s is a speed, Hz is a frequency and m is a wavelength.</p>', fig(g) { second(ex, {}); }, ask: ['A question says “0.5 m”. What is it?', ['The speed', 'The frequency', 'The wavelength'], 2, 'Metres on their own measure a length.'] },
    { t: 'Step 2: choose the equation', p: '<p>Start with <b>v = f × λ</b>.</p><ul><li>To find speed: v = f × λ</li><li>To find frequency: f = v ÷ λ</li><li>To find wavelength: <b>λ = v ÷ f</b></li></ul>', fig(g) { second(ex, { hint: true }); }, ask: ['Which one do you need here?', ['v = f × λ', 'f = v ÷ λ', 'λ = v ÷ f'], 2, 'You want λ, so use the one that starts with λ.'] },
    { t: 'Step 3: put the numbers in', p: '<p>λ = 6 ÷ 4 = <b>1.5 m</b></p><p><b>Check:</b> 4 waves, each 1.5 m long, make 6 m of wave in a second. That matches the speed.</p>', fig(g) { second(ex, { solved: true }); } },
  ];

  // ---- 5. Sort real waves -----------------------------------------------------------------------
  const airDots = Array.from({ length: 420 }, (_, i) => [((i * 0.618034) % 1) * 9.6, ((i * 0.754878) % 1) * 230]);
  const real = [
    { title: 'A drum', story: 'You hit a drum. Its skin pushes and pulls on the air, and each bit of air bumps the next. Watch one <b>red</b> bit of air.', ask: 'What kind of wave is sound?',
      options: [['Longitudinal', 'The air moves back and forth along the same line as the sound. It makes compressions and rarefactions, like the slinky.', true], ['Transverse', 'Look at the red dot. Does it move across the wave, or along it?']],
      draw(g, s) { const fn = wave(0.16, 0.6, 1.6, s.clock + 9); box(24, 170, 40, 290, 12, '#a5483c'); box(58 + fn(0) * PX, 170, 10, 290, 4, '#f3e6c8'); airDots.forEach(([m, y], i) => dot(X(m + 0.12 + fn(m)), 200 + y, 4.5, '#8fc4e6')); bead(X(5 + fn(5)), 315, 9); if (G.on('labels')) text('air', X(9.4), 180, 20, C.pale); travel(540, 'the sound moves this way'); } },
    { title: 'A Mexican wave', story: 'Think back to the stadium. Each person stands up and sits down. The wave goes along the row.', ask: 'If this was a wave in a rope or slinky, what kind would it be?',
      options: [['Longitudinal', 'The people would have to lean along the row, into the next person. Which way do they really move?'], ['Transverse', 'People move up and down, and the wave moves along. That is across the direction of the wave.', true]], draw(g, s) { crowd(s.clock, 390); travel(530); } },
    { title: 'A phone in a jar', story: 'A phone is ringing and flashing inside a glass jar. A pump takes the air out, so there is almost nothing left inside.', ask: 'What will you notice from outside?',
      options: [['The sound fades, but you can still see the light', 'Sound is a <b>mechanical</b> wave. It needs a <b>medium</b>, such as air, to pass it on. Light is an <b>electromagnetic</b> wave, so it doesn’t.', true, 'yes'], ['Both the sound and the light fade', 'If light needed air, we couldn’t see the Sun or the stars. There is no air in space.'], ['The light fades, but you can still hear the phone', 'What does sound need to travel through? What has been taken away?']],
      draw(g, s) { const c = G.ctx, out = s.ok ? Math.min(1, s.t / 4) : 0; c.strokeStyle = '#bfe3f5'; c.lineWidth = 5; c.beginPath(); c.moveTo(320, 500); c.lineTo(320, 250); c.arc(500, 250, 180, Math.PI, 0); c.lineTo(680, 500); c.stroke(); box(280, 500, 440, 26, 8, '#5d6f80');
        airDots.slice(0, 160).forEach(([m, y], i) => { if (i / 160 > 1 - out * 0.97) return; dot(340 + (m / 9.6) * 320 + Math.sin(s.clock * 2 + i) * 4, 200 + y * 1.25, 3.5, '#8fc4e6'); });
        const on = 0.65 + 0.35 * Math.sin(s.clock * 2.4), k = c.createRadialGradient(500, 380, 10, 500, 380, 330); k.addColorStop(0, `rgba(255,236,150,${0.5 * on})`); k.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = k; c.fillRect(120, 60, 760, 440); box(462, 310, 76, 140, 12, '#111c28'); box(469, 320, 62, 116, 6, `rgba(255,240,170,${0.6 + 0.4 * on})`);
        c.strokeStyle = C.squash; for (let i = 0; i < 4; i++) { const r = 70 + ((s.clock * 60 + i * 70) % 280); c.globalAlpha = (1 - out) * Math.max(0, 1 - r / 350); c.lineWidth = 4; c.beginPath(); c.arc(500, 380, r, -0.5, 0.5); c.stroke(); c.beginPath(); c.arc(500, 380, r, Math.PI - 0.5, Math.PI + 0.5); c.stroke(); } c.globalAlpha = 1;
        text(s.ok ? (out < 1 ? 'pumping the air out…' : 'no air: light gets out, sound doesn’t') : 'air in the jar', 500, 575, 24, C.pale); } },
    { title: 'Sunlight', story: 'Light from the Sun crosses 150 million kilometres of empty space to reach us. Light waves are transverse.', ask: 'What does this tell you about light?',
      options: [['It is a mechanical wave', 'Mechanical waves need particles to pass the energy along. How many particles are there in empty space?'], ['It is an electromagnetic wave', 'It can cross empty space, because it doesn’t need a medium. Radio waves, microwaves and X-rays are the same kind of wave.', true], ['It must be a kind of sound', 'Sound can’t cross empty space. If it could, we would hear the Sun.']],
      draw(g, s) { const c = G.ctx, k = c.createRadialGradient(60, 320, 40, 60, 320, 330); k.addColorStop(0, '#fff3b0'); k.addColorStop(0.3, 'rgba(255,190,70,.75)'); k.addColorStop(1, 'rgba(255,170,50,0)'); c.fillStyle = k; c.fillRect(0, 0, 420, 640); for (let i = 0; i < 60; i++) dot((i * 617) % 1000, (i * 389) % 640, 1.4, 'rgba(255,255,255,.6)'); dot(900, 320, 42, '#3f8fd0'); dot(888, 308, 14, '#5fae6a'); dot(912, 334, 12, '#5fae6a');
        [-60, 0, 60].forEach(o => { const p = []; for (let x = 190; x <= 846; x += 3) p.push([x, 320 + o + 14 * Math.sin(x / 11 - s.clock * 5)]); line(p, C.gold, 3); }); if (G.on('labels')) { text('Sun', 90, 520, 22, C.gold); text('Earth', 900, 390, 22, C.pale); text('empty space: no particles', 520, 460, 22, C.pale); } text('sizes and distances are not to scale', 500, 610, 17, C.pale); } },
    { title: 'An earthquake', story: 'The first wave to arrive from an earthquake is the P wave. As it passes through the rock, each bit of ground is pushed and pulled in the <b>same direction</b> that the wave is moving.', ask: 'What kind of wave is a P wave?',
      options: [['Transverse and mechanical', 'It does need rock to move through, so it is mechanical. But check which way the ground moves.'], ['Longitudinal and mechanical', 'The rock is squashed and stretched along the direction of the wave, and the wave needs the rock to pass it on. It is like the slinky, but kilometres long.', true], ['Longitudinal and electromagnetic', 'The direction is right. But could a P wave cross empty space?']],
      draw(g, s) { const fn = wave(0.13, 0.6, 1.8, s.clock + 9); box(X(0) - 20, 220, 910, 270, 8, '#3a2a1f'); for (let m = 0; m <= 10; m += 0.25) line([[X(m + fn(m)), 226], [X(m + fn(m)), 484]], 'rgba(255,222,180,.6)', 2); [226, 290, 355, 420, 484].forEach(y => line([[X(0), y], [X(10), y]], 'rgba(255,222,180,.35)', 2)); bead(X(5 + fn(5)), 355, 11); const h = X(8 + fn(8)); box(h - 26, 180, 52, 40, 4, '#e8d3b0'); line([[h - 34, 182], [h, 152], [h + 34, 182]], '#b9533f', 9); if (G.on('labels')) text('rock', X(0.4), 200, 20, C.pale); travel(560); } },
  ];

  const { tab, withHelp } = window.Lesson, P = window.Poe;
  G.start({ modes: {
    start: tab(intro, ['Use the wave machine', 'data-mode="machine"']),
    machine,
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested five ideas about waves', 'Waves carry energy, not stuff. The medium sets the speed. How fast you shake sets the wavelength, and how hard you shake sets the amplitude.'], next: ['Next: match the wave', 'match'] }),
    match,
    numbers: withHelp(P.numbers({ title: 'Wave questions', make: M.QUESTIONS.map(drawQ), done: ['all seven are done', 'Start again for new numbers.'], next: ['Next: sort real waves', 'sort'] }), help),
    sort: P.cases({ title: 'Sort real waves', word: 'Wave', list: real, done: ['five real waves sorted', 'You can sort any wave with two questions. Do the bits move <b>across</b> the wave or <b>along</b> it? Could it cross <b>empty space</b>?'] }),
  } });
})();
