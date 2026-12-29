// Flame Tests and Emission Lab: flame tests and unknowns, electron jumps, line spectra.
(function () {
  'use strict';
  const M = window.FlameModel, S = window.Stage;
  const { text, line, box, dot, shuffle, on } = S;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function lightColour(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    return `rgb(${[r, g, b].map(v => Math.round(40 + 215 * Math.max(0, Math.min(1, v)))).join(',')})`;
  }
  const list = metals => metals.map(m => M.METALS[m].name).join(' and ');

  // ---- 1. flame tests ---------------------------------------------------------------------
  const fl = { quiz: false, sample: null, clean: true, glass: false, in: false, finished: false, n: 0, order: shuffle(M.UNKNOWNS.map((_, i) => i)), picks: {}, msg: '', good: false };
  const present = () => !fl.in ? [] : fl.quiz ? M.UNKNOWNS[fl.order[fl.n]] : fl.sample ? [fl.sample] : [];
  function flame(x, base, colour, scale) {
    const c = S.ctx;
    [[1, 0.28], [0.72, 0.5], [0.42, 0.85]].forEach(([k, a], i) => {
      const h = (260 * k + 8 * Math.sin(S.clock * 2 + i * 2)) * scale, w = 75 * k * scale;
      c.fillStyle = rgba(colour, a); c.beginPath(); c.moveTo(x - w, base);
      c.bezierCurveTo(x - w * 1.1, base - h * 0.45, x - w * 0.2, base - h * 0.6, x, base - h);
      c.bezierCurveTo(x + w * 0.2, base - h * 0.6, x + w * 1.1, base - h * 0.45, x + w, base); c.fill();
    });
  }
  const flameMode = {
    draw() {
      const metals = present(), col = M.flameColour(metals, fl.glass);
      if (S.started) flame(500, 500, col, metals.length ? 1 : 0.7);
      box(462, 500, 76, 100, 8, '#4a5d70'); box(420, 596, 160, 22, 8, '#33495f');
      const tip = fl.in ? 500 : 720;
      line([[tip + 200, 330], [tip + 20, 400], [tip, 400]], '#aebccb', 5);
      const c = S.ctx; c.beginPath(); c.arc(tip - 6, 400, 9, 0, 7); c.strokeStyle = '#aebccb'; c.lineWidth = 4; c.stroke();
      if (fl.glass) box(300, 130, 400, 390, 16, 'rgba(30,50,190,.30)');
      text(fl.quiz ? 'Unknown ' + String.fromCharCode(65 + fl.n) : fl.sample ? `${M.METALS[fl.sample].name[0].toUpperCase() + M.METALS[fl.sample].name.slice(1)} chloride` : 'Choose a sample', 30, 40, 26, '#fff', 'left', 750);
      if (on('labels')) { text('nichrome wire', tip + 120, 300, 14, '#cfe3ef'); if (fl.glass) text('cobalt blue glass', 500, 110, 15, '#aebfff'); }
    },
    side() {
      let body = `<div class="seg">${[['', 'Known salts'], ['1', 'Unknowns']].map(([k, t]) => `<button type="button" data-quiz="${k}" aria-pressed="${fl.quiz === !!k}">${t}</button>`).join('')}</div>`;
      if (!fl.quiz) body += `<div class="chips">${Object.entries(M.METALS).map(([k, v]) => `<button type="button" class="chip" data-salt="${k}" aria-pressed="${fl.sample === k}">${v.name}</button>`).join('')}</div>`;
      else body += '<p class="small">Which metal ions are in this salt? There may be more than one.</p>';
      body += `<div class="row"><button type="button" class="btn" data-dip="1" ${fl.quiz || fl.sample ? '' : 'disabled'}>${fl.in ? 'Take the wire out' : 'Put the wire in the flame'}</button><button type="button" class="btn ghost" data-glass="1">${fl.glass ? 'Remove blue glass' : 'Look through blue glass'}</button></div>`;
      if (!fl.quiz && fl.in && fl.sample) body += `<div class="fb info">${M.METALS[fl.sample].name[0].toUpperCase() + M.METALS[fl.sample].name.slice(1)}: <b>${M.METALS[fl.sample].flame}</b>.</div>`;
      if (fl.quiz) body += `<div class="chips">${Object.entries(M.METALS).map(([k, v]) => `<button type="button" class="chip" data-pick="${k}" aria-pressed="${!!fl.picks[k]}">${v.name}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-check="1" ${Object.values(fl.picks).some(Boolean) ? '' : 'disabled'}>Check</button><button type="button" class="btn ghost" data-next="1">${fl.n === fl.order.length - 1 ? 'Finish' : 'Next unknown'}</button></div>`;
      if (fl.msg) body += `<div class="fb ${fl.good ? 'good' : 'bad'}">${fl.msg}</div>`;
      if (fl.quiz && fl.finished) return `<h2>Flame tests</h2>` + S.finished('you have identified every unknown', 'Next, find out why the colours happen.');
      return `<h2>Flame tests</h2>${body}`;
    },
    click(d) {
      if (d.quiz !== undefined) Object.assign(fl, { quiz: !!d.quiz, in: false, picks: {}, msg: '', glass: false });
      if (d.salt) Object.assign(fl, { sample: d.salt, in: false });
      if (d.dip) fl.in = !fl.in;
      if (d.glass) fl.glass = !fl.glass;
      if (d.pick) { fl.picks[d.pick] = !fl.picks[d.pick]; fl.msg = ''; }
      if (d.next && fl.n === fl.order.length - 1) fl.finished = true;
      else if (d.next) Object.assign(fl, { n: fl.n + 1, in: false, picks: {}, msg: '', glass: false });
      if (d.again) Object.assign(fl, { n: 0, finished: false, in: false, picks: {}, msg: '', glass: false });
      if (d.check) {
        const want = M.UNKNOWNS[fl.order[fl.n]], got = Object.keys(fl.picks).filter(k => fl.picks[k]);
        fl.good = want.length === got.length && want.every(m => got.includes(m));
        fl.msg = fl.good ? `Correct: ${list(want)}.${want.length > 1 ? ' Sodium’s yellow hid the lilac until the blue glass removed it.' : ''}`
          : want.includes('Na') && got.includes('Na') ? 'Sodium is there, but a strong yellow can hide other colours. Try the blue glass.' : 'Not yet. Compare with the known salts.';
      }
    },
  };

  // ---- 2. why the colour? -----------------------------------------------------------------
  const ju = { from: 3, to: 2, t: 2, seen: {} };
  const yFor = n => 560 - (M.energy(n) + 13.6) / 13.6 * 480;
  const LEVEL_Y = { 1: 580, 2: 420, 3: 280, 4: 190, 5: 130, 6: 90 }; // spread out so the levels can be read
  const jumps = {
    draw(dt) {
      text('A hydrogen atom’s energy levels (not to scale)', 30, 30, 20, '#fff', 'left', 750);
      for (let n = 1; n <= 6; n++) { line([[120, LEVEL_Y[n]], [520, LEVEL_Y[n]]], '#6f8aa8', 2); text('n = ' + n, 80, LEVEL_Y[n], 15, '#cfe3ef'); if (on('numbers')) text(M.energy(n).toFixed(2) + ' eV', 575, LEVEL_Y[n], 14, '#b9cbd8'); }
      ju.t += dt;
      const nm = M.wavelength(ju.from, ju.to), col = M.visible(nm) ? lightColour(nm) : '#8b97a5';
      const k = Math.min(1, ju.t / 1.2), y = LEVEL_Y[ju.from] + (LEVEL_Y[ju.to] - LEVEL_Y[ju.from]) * k;
      line([[300, LEVEL_Y[ju.from]], [300, LEVEL_Y[ju.to]]], 'rgba(255,255,255,.25)', 2, [5, 5]);
      dot(300, y, 13, '#6fc3ff'); text('e⁻', 300, y, 13, '#10202c', 'center', 800);
      if (k >= 1) {
        const pts = [], reach = Math.min(300, (ju.t - 1.2) * 260);
        for (let x = 0; x <= reach; x += 4) pts.push([330 + x * 1.9, LEVEL_Y[ju.to] - 40 + 16 * Math.sin(x / (nm / 60))]);
        if (pts.length > 1) line(pts, col, 4);
        if (reach >= 300) {
          text(M.visible(nm) ? 'visible photon' : nm < 380 ? 'ultraviolet (invisible)' : 'infrared (invisible)', 780, LEVEL_Y[ju.to] - 78, 18, col, 'center', 750);
          if (on('numbers')) text(`${M.gap(ju.from, ju.to).toFixed(2)} eV, ${Math.round(nm)} nm`, 780, LEVEL_Y[ju.to] - 100, 15, '#fff');
        }
      }
      // the lines seen so far
      box(640, 560, 320, 50, 6, '#000');
      Object.keys(ju.seen).forEach(w => { if (M.visible(+w)) box(640 + (w - 380) / 370 * 320, 560, 4, 50, 0, lightColour(+w)); });
      if (on('labels')) text('visible lines you have made', 800, 545, 13, '#cfe3ef');
    },
    side() {
      const down = [2, 3, 4, 5, 6];
      const vis = Object.keys(ju.seen).filter(w => M.visible(+w)).length;
      return `<h2>Why the colour?</h2><p class="small">The flame’s heat lifts an electron to a higher level. It soon falls back and gives out the difference as <b>one photon</b>. A bigger drop means more energy and a shorter wavelength (bluer).</p>
        <div class="field"><label>From level</label>${down.map(n => `<button type="button" class="chip" data-from="${n}" aria-pressed="${ju.from === n}" ${n > ju.to ? '' : 'disabled'}>${n}</button>`).join('')}</div>
        <div class="field"><label>Down to</label>${[1, 2, 3].map(n => `<button type="button" class="chip" data-to="${n}" aria-pressed="${ju.to === n}">${n}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-jump="1">Let it fall</button></div>
        <div class="fb info">Challenge: find all the <b>visible</b> lines of hydrogen. You have ${vis} of 4.</div>
        ${vis === 4 ? '<div class="fb good">All four: every one is a fall to level 2. Each element has its own levels, so its own set of lines.</div>' : ''}
        <p class="small muted">Which level is an atom’s outer electron in? See the <a href="../electron-config-lab/" target="_blank" rel="noopener">Electron Configuration Lab</a>.</p>`;
    },
    click(d) {
      if (d.from) ju.from = +d.from;
      if (d.to) { ju.to = +d.to; if (ju.from <= ju.to) ju.from = ju.to + 1; }
      if (d.jump) { ju.t = 0; const w = Math.round(M.wavelength(ju.from, ju.to)); setTimeout(() => { ju.seen[w] = 1; S.render(); }, 2400); }
    },
  };

  // ---- 3. line spectra --------------------------------------------------------------------
  const ls = { n: 0, picks: {}, ref: 'Na', msg: '', good: false, finished: false };
  const X = nm => 90 + (nm - 380) / 410 * 850;
  function strip(y, h, metals, label) {
    box(90, y, 850, h, 6, '#000');
    M.linesFor(metals).forEach(nm => box(X(nm) - 1.5, y, 3.5, h, 0, nm > 750 ? '#7a2030' : lightColour(nm)));
    text(label, 90, y - 16, 16, '#fff', 'left', 750);
  }
  const lines = {
    draw() {
      strip(100, 150, M.MIXTURES[ls.n], `Unknown sample ${ls.n + 1}`);
      strip(350, 150, [ls.ref], `Reference: ${M.METALS[ls.ref].name}`);
      M.METALS[ls.ref].lines.forEach(nm => line([[X(nm), 250], [X(nm), 350]], 'rgba(255,255,255,.35)', 1, [4, 5]));
      for (let nm = 400; nm <= 750; nm += 50) text(String(nm), X(nm), 530, 14, '#cfe3ef');
      text('wavelength (nm)', 515, 558, 14, '#cfe3ef');
      if (on('numbers')) M.linesFor(M.MIXTURES[ls.n]).forEach((nm, i) => text(String(Math.round(nm)), X(nm), 265 + (i % 3) * 15, 12, '#fff'));
    },
    side() {
      if (ls.finished) return S.finished('every sample is untangled', 'You can identify elements in a mixture from their lines.');
      return `<h2>Line spectra</h2><p class="small">A spectroscope splits the flame’s light into separate lines, so even a mixture can be untangled. An element is present only if <b>all</b> of its lines are there.</p>
        <h3>Compare with</h3><div class="chips">${Object.entries(M.METALS).map(([k, v]) => `<button type="button" class="chip" data-ref="${k}" aria-pressed="${ls.ref === k}">${v.name}</button>`).join('')}</div>
        <h3>Which are in the sample?</h3><div class="chips">${Object.entries(M.METALS).map(([k, v]) => `<button type="button" class="chip" data-pick="${k}" aria-pressed="${!!ls.picks[k]}">${v.name}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-check="1" ${Object.values(ls.picks).some(Boolean) ? '' : 'disabled'}>Check</button><button type="button" class="btn ghost" data-next="1">${ls.n === M.MIXTURES.length - 1 ? 'Finish' : 'Next sample'}</button></div>
        ${ls.msg ? `<div class="fb ${ls.good ? 'good' : 'bad'}">${ls.msg}</div>` : ''}`;
    },
    click(d) {
      if (d.ref) ls.ref = d.ref;
      if (d.pick) { ls.picks[d.pick] = !ls.picks[d.pick]; ls.msg = ''; }
      if (d.next && ls.n === M.MIXTURES.length - 1) ls.finished = true;
      else if (d.next) Object.assign(ls, { n: ls.n + 1, picks: {}, msg: '' });
      if (d.again) Object.assign(ls, { n: 0, picks: {}, msg: '', finished: false });
      if (d.check) {
        const want = M.MIXTURES[ls.n], got = Object.keys(ls.picks).filter(k => ls.picks[k]);
        ls.good = want.length === got.length && want.every(m => got.includes(m));
        const wrong = got.filter(m => !want.includes(m));
        ls.msg = ls.good ? `Correct: ${list(want)}. Every line is accounted for.` : wrong.length ? `Check ${list(wrong)}: are all its lines in the sample?` : 'Some lines in the sample are still unexplained.';
      }
    },
  };

  const L = window.FlameLessons, H = window.Lesson.withHelp;
  S.start({ modes: { start: window.Lesson.tab(L.intro, ['Try flame tests', 'data-mode="flame"']), flame: H(flameMode, L.flame), jumps: H(jumps, L.jumps), lines: H(lines, L.lines) } });
})();
