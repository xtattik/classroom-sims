// Mass Spec Lab: the machine, reading spectra, isotope patterns, mystery compounds, water testing.
(function () {
  'use strict';
  const M = window.MassModel;
  const $ = id => document.getElementById(id);
  const cv = $('stage'), ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 1000 * dpr; cv.height = 640 * dpr;
  const on = n => !!(window.Layers && Layers.isOn(n));
  const MODES = ['start', 'machine', 'read', 'isotopes', 'mystery', 'water'];
  const q = new URLSearchParams(location.search);
  let mode = MODES.includes(q.get('mode')) ? q.get('mode') : 'start';
  // walkthroughs: the Start here tab, plus a worked example that opens over each activity
  const LL = window.MassLessons, G = { text, line, box, dot };
  const intro = window.Lesson.lesson(LL.intro, { next: ['Go to the machine', 'data-mode="machine"'] });
  const helps = {};
  ['machine', 'read', 'isotopes', 'mystery', 'water'].forEach(k => { helps[k] = window.Lesson.lesson(LL[k], { label: 'Worked example', next: ['Now you try', 'data-help="1"'] }); });
  let helping = false;
  const lessonNow = () => mode === 'start' ? intro : helping ? helps[mode] : null;
  let started = false, clock = 0, hover = null;

  // ---- drawing helpers -------------------------------------------------------------------
  function text(t, x, y, size, colour, align, weight) {
    ctx.font = `${weight || 600} ${size || 18}px system-ui, sans-serif`; ctx.fillStyle = colour || '#eef6fb';
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y);
  }
  function line(pts, colour, width, dash) {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.strokeStyle = colour; ctx.lineWidth = width || 2; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
  }
  function box(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
  function dot(x, y, r, colour) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = colour; ctx.fill(); }
  const pretty = f => f.replace(/\d+(?=[A-Za-z()+]|$)/g, d => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('')).replace(/\+(?=$| )/g, '⁺');
  const sub = f => f.replace(/\d+/g, d => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''));

  // A spectrum drawn in a rectangle. peaks: [[mz, height, ion]]. Returns an x-for-m/z function.
  function spectrum(r, peaks, opts) {
    opts = opts || {};
    const top = Math.max(...peaks.map(p => p[0]), 20);
    const lo = opts.lo !== undefined ? opts.lo : 10, hi = opts.hi || Math.ceil((top + 8) / 10) * 10;
    const X = mz => r.x + 46 + (mz - lo) / (hi - lo) * (r.w - 62), Y = h => r.y + r.h - 40 - h / 108 * (r.h - 66);
    box(r.x, r.y, r.w, r.h, 12, '#f4efe2');
    for (let h = 0; h <= 100; h += 20) { line([[X(lo), Y(h)], [X(hi), Y(h)]], 'rgba(60,50,30,.12)', 1); text(String(h), X(lo) - 8, Y(h), 12, '#40382a', 'right'); }
    const step = hi - lo > 100 ? 20 : hi - lo > 40 ? 10 : 2;
    for (let mz = Math.ceil(lo / step) * step; mz <= hi; mz += step) { line([[X(mz), Y(0)], [X(mz), Y(0) + 5]], '#40382a', 1); text(String(mz), X(mz), Y(0) + 17, 13, '#40382a'); }
    line([[X(lo), Y(108)], [X(lo), Y(0)], [X(hi), Y(0)]], '#40382a', 1.5);
    text('m/z', r.x + r.w / 2, r.y + r.h - 8, 13, '#40382a');
    text(opts.title || 'relative abundance (%)', r.x + 12, r.y + 14, 13, '#40382a', 'left', 700);
    peaks.forEach(([mz, h, ion]) => {
      const mark = opts.marks && opts.marks[mz], isHover = hover === mz;
      line([[X(mz), Y(0)], [X(mz), Y(h)]], mark || (isHover ? '#1565c0' : '#1f2a33'), mark || isHover ? 6 : 4);
      if (on('numbers') || isHover) text(String(mz), X(mz), Y(h) - 9, 13, '#1f2a33', 'center', 750);
      if (ion && !opts.hideIons && (on('ions') || (mark && opts.showMarked))) text(pretty(ion), X(mz), Y(h) - (on('numbers') || isHover ? 24 : 10), 12, '#7a2e8a', 'center', 700);
    });
    return { X, peaks, r };
  }
  let hitMap = null; // the last clickable spectrum drawn
  const peakAt = (x, y) => {
    if (!hitMap || y < hitMap.r.y || y > hitMap.r.y + hitMap.r.h) return null;
    let best = null;
    hitMap.peaks.forEach(p => { const d = Math.abs(hitMap.X(p[0]) - x); if (d < 12 && (!best || d < best.d)) best = { mz: p[0], d }; });
    return best ? best.mz : null;
  };

  // ---- 1. the machine ---------------------------------------------------------------------
  const mc = { key: 'ethanol', B: M.fieldFor(31), scan: false, seen: {}, ions: [], next: 0, count: {}, predict: null };
  const SAMPLES = ['ethanol', 'propanone', 'propan2ol', 'butane', 'chloroethane'];
  const resetMachine = () => { mc.ions = []; mc.seen = {}; mc.count = {}; mc.scan = false; };
  const COL = mz => `hsl(${(mz * 7) % 360} 75% 65%)`;
  const ARC = { cx: 430, cy: 330, R: 190 };
  // Path: straight from the plates, then a circle turning upwards. ratio 1 follows the tube.
  function ionPosition(s, ratio) {
    const straight = ARC.cx - 170, R = ARC.R * ratio;
    if (s < straight) return [170 + s, ARC.cy];
    const a = Math.min(Math.PI / 2, (s - straight) / R), after = Math.max(0, s - straight - R * Math.PI / 2);
    return [ARC.cx + R * Math.sin(a), ARC.cy - R + R * Math.cos(a) - after];
  }
  function drawMachine(dt) {
    const c = M.get(mc.key);
    text('Sample: ' + c.name + ' (' + sub(c.formula) + ')', 24, 30, 22, '#fff', 'left', 750);
    if (mc.scan) {
      mc.B += dt * 0.75;
      if (mc.B >= M.fieldFor(c.mass + 10)) { mc.scan = false; mc.B = M.fieldFor(c.mass + 10); render(); }
      let fresh = false;
      c.peaks.forEach(p => { if (mc.seen[p[0]] === undefined && M.hits(p[0], mc.B)) { mc.seen[p[0]] = p[1]; fresh = true; } });
      if (fresh) render();
      const s = $('bfield'); if (s) { s.value = mc.B; $('bout').textContent = readout(); }
    }
    const y = ARC.cy, R = ARC.R, half = 34;
    // flight tube
    ctx.strokeStyle = '#33495f'; ctx.lineWidth = half * 2;
    ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(ARC.cx, y); ctx.arc(ARC.cx, y - R, R, Math.PI / 2, 0, true); ctx.lineTo(ARC.cx + R, 80); ctx.stroke();
    // magnet
    const glow = 0.1 + 0.3 * Math.min(1, mc.B / 9);
    ctx.fillStyle = `rgba(120,150,255,${glow})`; ctx.beginPath(); ctx.moveTo(ARC.cx, y - R); ctx.arc(ARC.cx, y - R, R + 70, 0, Math.PI / 2); ctx.closePath(); ctx.fill();
    if (on('labels')) {
      text('magnet', ARC.cx + 70, y - 110, 16, '#b9c8ff');
      text('1 Ionise', 92, y - 70, 16, '#ffd166'); text('2 Accelerate', 232, y - 70, 16, '#9fe8bb');
      text('3 Deflect', ARC.cx + 205, y + 30, 16, '#b9c8ff'); text('4 Detect', ARC.cx + R, 40, 16, '#ff9aa8');
    }
    // ionisation chamber, electron gun, plates, detector
    box(40, y - 46, 110, 92, 12, '#243a50');
    for (let i = 0; i < 4; i++) { const ex = 60 + i * 24, ey = y - 44 + ((clock * 90 + i * 23) % 88); dot(ex, ey, 3, '#ffd166'); }
    text('electron beam', 95, y + 62, 13, '#cfe3ef');
    [196, 250].forEach(px => { box(px, y - 52, 8, 34, 2, '#9fe8bb'); box(px, y + 18, 8, 34, 2, '#9fe8bb'); });
    box(ARC.cx + R - 30, 56, 60, 22, 5, '#ff9aa8');
    // ions
    if (started) {
      mc.next -= dt;
      if (mc.next <= 0) {
        mc.next = 0.11;
        const total = c.peaks.reduce((s, p) => s + p[1], 0);
        let r = Math.random() * total, pick = c.peaks[0];
        for (const p of c.peaks) { r -= p[1]; if (r <= 0) { pick = p; break; } }
        mc.ions.push({ mz: pick[0], s: 0, dead: 0 });
      }
    }
    mc.ions.forEach(ion => {
      const ratio = M.radiusRatio(ion.mz, mc.B), through = M.hits(ion.mz, mc.B);
      if (ion.dead) ion.dead += dt;
      else ion.s += dt * 300;
      const straight = ARC.cx - 170;
      const [x, iy] = ionPosition(ion.s, through ? 1 : ratio);
      // has it left the tube?
      if (!ion.dead && ion.s > straight) {
        const d = Math.hypot(x - ARC.cx, iy - (y - R));
        if (!through && Math.abs(d - R) > half - 5) ion.dead = 0.001;
        if (through && iy < 82) { ion.dead = 1; mc.count[ion.mz] = (mc.count[ion.mz] || 0) + 1; }
        if (!through && iy < y - R - 20) ion.dead = 0.001;
      }
      if (ion.dead < 0.3) {
        dot(x, iy, 6 + Math.min(4, ion.mz / 20), COL(ion.mz));
        if (on('numbers') && !ion.dead) text(String(ion.mz), x, iy - 15, 12, '#fff');
      }
    });
    mc.ions = mc.ions.filter(i => i.dead < 0.3 && i.s < 900);
    // the spectrum being built
    const peaks = c.peaks.filter(p => mc.seen[p[0]] !== undefined);
    hitMap = spectrum({ x: 40, y: 418, w: 920, h: 212 }, peaks.length ? peaks : [], { lo: 10, hi: Math.ceil((c.mass + 8) / 10) * 10, title: 'Spectrum recorded so far (scan the field to fill it)' });
    const x = hitMap.X(M.passing(mc.B));
    if (x > 80 && x < 945) line([[x, 440], [x, 590]], 'rgba(21,101,192,.5)', 2, [5, 4]);
  }
  const readout = () => on('numbers') ? `field ${mc.B.toFixed(2)} → lets m/z ${M.passing(mc.B).toFixed(0)} through` : `field strength ${mc.B.toFixed(1)}`;
  function machineSide() {
    const c = M.get(mc.key);
    const found = Object.keys(mc.seen).length;
    return `<h2>Inside a mass spectrometer</h2>
      <div class="chips">${SAMPLES.map(k => `<button type="button" class="chip" data-sample="${k}" aria-pressed="${k === mc.key}">${M.get(k).name}</button>`).join('')}</div>
      <p class="small">A fast electron knocks an electron off each molecule: <b>M + e⁻ → M⁺ + 2e⁻</b>. Many of the M⁺ ions then break into smaller pieces. Only charged pieces are steered and detected.</p>
      <h3>Predict: with the same magnet, which ion bends more sharply?</h3>
      <div class="seg">${[['light', 'A light ion'], ['heavy', 'A heavy ion'], ['same', 'Both the same']].map(([k, t]) => `<button type="button" data-predict="${k}" aria-pressed="${mc.predict === k}">${t}</button>`).join('')}</div>
      ${mc.predict ? `<div class="fb ${mc.predict === 'light' ? 'good' : 'info'}">${mc.predict === 'light' ? 'Yes.' : 'Watch the ions.'} Light ions bend more and hit the inside wall. Heavy ions bend less and hit the outside wall. Only one mass-to-charge ratio (m/z) makes it round to the detector at a time.</div>` : ''}
      <div class="field"><label for="bfield">Magnet</label><input id="bfield" type="range" min="2.5" max="9.5" step="0.01" value="${mc.B}"></div>
      <p class="small" id="bout">${readout()}</p>
      <div class="row"><button type="button" class="btn" data-scan="1">${mc.scan ? 'Scanning…' : 'Scan the field'}</button><button type="button" class="btn ghost" data-clear="1">Clear spectrum</button></div>
      <p class="small muted">${found} of ${c.peaks.length} peaks recorded. A taller peak means more of those ions reached the detector.</p>
      ${found === c.peaks.length ? `<div class="fb good">Full spectrum. The ion with the highest m/z (${c.mass}${c.halogen ? ', with its isotope partner' : ''}) is the whole molecule: the <b>molecular ion</b>.</div>` : ''}`;
  }

  // ---- 2. read a spectrum -----------------------------------------------------------------
  const rd = { i: 0, step: 0, log: [], msg: '', slips: 0, finished: false };
  const newRead = i => Object.assign(rd, { i, step: 0, log: [], msg: '' });
  function drawRead() {
    const r = M.READ[rd.i], c = M.get(r.key);
    text(c.name + ', ' + sub(c.formula), 30, 40, 26, '#fff', 'left', 750);
    const marks = {};
    if (rd.step >= 1) marks[c.mass] = '#c0392b';
    if (rd.step >= 2) { marks[M.basePeak(r.key)] = '#2b8a3e'; marks[r.lost] = '#7a2e8a'; }
    hitMap = spectrum({ x: 40, y: 80, w: 920, h: 530 }, c.peaks, { marks, showMarked: rd.step >= 3, hideIons: rd.step < 3 });
  }
  function readSide() {
    const r = M.READ[rd.i], c = M.get(r.key), same = r.lost === M.basePeak(r.key);
    if (rd.finished) return finished('You have read all six spectra', `You found the molecular ion, the base peak and the lost piece in each. Wrong tries along the way: ${rd.slips}.`, 'againread');
    const asks = ['Click the <b>molecular ion</b> peak: the whole molecule, charged.', 'Click the <b>base peak</b>.',
      `${same ? 'Look again at the base peak, now marked <b>purple</b>, at' : 'A piece is marked <b>purple</b> at'} <b>m/z ${r.lost}</b>. What was lost from the molecular ion to leave it?`];
    let body = '';
    for (let k = 0; k <= Math.min(rd.step, 2); k++) {
      body += `<div class="${k < rd.step ? 'past' : ''}"><h3>Step ${k + 1} of 3${k < rd.step ? ' ✓' : ''}</h3><p>${asks[k]}</p></div>`;
      if (k < rd.step) body += `<div class="fb good">${rd.log[k]}</div>`;
    }
    if (rd.step === 2) body += `<div class="chips">${r.choices.map(p => `<button type="button" class="chip" data-lost="${p}">${sub(p)}</button>`).join('')}</div>`;
    if (rd.msg) body += `<div class="fb bad">${rd.msg}</div>`;
    const last = rd.i === M.READ.length - 1;
    return `<h2>Read a spectrum</h2><p class="small muted">Spectrum ${rd.i + 1} of ${M.READ.length}</p>${body}
      <div class="row"><button type="button" class="btn ${rd.step === 3 ? '' : 'ghost'}" data-nextread="1">${last ? 'Finish' : rd.step === 3 ? 'Next spectrum' : 'Skip this spectrum'}</button></div>`;
  }
  const passStep = msg => { rd.log[rd.step] = msg; rd.step++; rd.msg = ''; };
  const slip = msg => { rd.msg = msg; rd.slips++; };
  function readClick(mz) {
    const r = M.READ[rd.i], c = M.get(r.key);
    if (rd.finished) return;
    if (rd.step === 0) {
      if (mz === c.mass) passStep(`M⁺ is at m/z ${mz}, so the molar mass is ${mz} g/mol.`);
      else slip('Not that one. The molecular ion is the whole molecule, so look at the far right.');
    } else if (rd.step === 1) {
      const b = M.basePeak(r.key);
      if (mz === b) passStep(`The base peak is at m/z ${b}: the tallest, set to 100.`);
      else slip('The base peak is the tallest peak.');
    }
  }
  const finished = (title, body, action) => `<div class="done"><h3>Well done: ${title.charAt(0).toLowerCase() + title.slice(1)}.</h3><p>${body}</p></div><div class="row"><button type="button" class="btn" data-${action}="1">Start again</button></div>`;

  // ---- 3. isotopes ------------------------------------------------------------------------
  const iso = { i: 0, h: [50, 50, 50], done: false, msg: '', tries: 0, finished: false };
  const isoRound = () => M.ISOTOPE_ROUNDS[iso.i];
  function drawIsotopes() {
    const r = isoRound(), real = M.pattern(r.atoms);
    text(`${sub(r.molecule)}: ${r.label}`, 30, 40, 26, '#fff', 'left', 750);
    const mine = real.map((_, k) => [r.M + 2 * k, iso.h[k], '']);
    hitMap = spectrum({ x: 40, y: 80, w: 920, h: 400 }, mine, { lo: r.M - 4, hi: r.M + 8, title: 'Your prediction (%)' });
    if (iso.done) real.forEach((h, k) => {
      const x = hitMap.X(r.M + 2 * k), y = 80 + 400 - 40 - h / 108 * (400 - 66);
      line([[x - 22, y], [x + 22, y]], '#c0392b', 4); text(`real ${h}`, x + 28, y, 13, '#c0392b', 'left', 750);
    });
    // atom balls: every combination of isotopes
    const names = r.atoms;
    text('Each atom is picked at random from nature:', 40, 520, 17, '#cfe3ef', 'left');
    names.forEach((a, n) => {
      const list = M.ISOTOPES[a], x = 60 + n * 440;
      list.forEach(([mass, f], k) => {
        const balls = Math.round(f * 20);
        text(`${a}-${mass}`, x + 40, 556 + k * 40, 15, '#fff');
        for (let b = 0; b < balls; b++) dot(x + 88 + b * 17, 556 + k * 40, 7, a === 'Cl' ? (k ? '#2f9e5b' : '#7fd8a4') : (k ? '#a8562a' : '#e59a6b'));
      });
    });
  }
  function isoSide() {
    const r = isoRound(), real = M.pattern(r.atoms);
    if (iso.finished) return finished('All five isotope patterns', 'You can now recognise chlorine and bromine from the molecular ion peaks: 3 : 1 is one Cl, 1 : 1 is one Br.', 'againiso');
    return `<h2>Isotope patterns</h2><p class="small">Chlorine is about 75% Cl-35 and 25% Cl-37. Bromine is about half Br-79 and half Br-81. So one compound gives molecular ions at more than one mass. Set each peak height, tallest at 100.</p>
      <p class="small muted">Pattern ${iso.i + 1} of ${M.ISOTOPE_ROUNDS.length}</p>
      ${real.map((_, k) => `<div class="field"><label for="h${k}" style="width:5.5em">m/z ${r.M + 2 * k}</label><input id="h${k}" data-h="${k}" type="range" min="0" max="100" step="1" value="${iso.h[k]}"><b id="hout${k}">${iso.h[k]}</b></div>`).join('')}
      <div class="row"><button type="button" class="btn" data-checkiso="1">Check</button><button type="button" class="btn ghost" data-showiso="1" ${iso.tries >= 2 ? '' : 'hidden'}>Show me</button><button type="button" class="btn ghost" data-nextiso="1">${iso.i === M.ISOTOPE_ROUNDS.length - 1 ? 'Finish' : 'Next pattern'}</button></div>
      ${iso.msg ? `<div class="fb ${iso.done ? 'good' : 'bad'}">${iso.msg}</div>` : ''}`;
  }
  const RATIO_TEXT = ['About 3 : 1. That pair, 2 units apart, is the fingerprint of one chlorine.', 'About 1 : 1. Two equal peaks 2 units apart mean one bromine.', 'About 9 : 6 : 1. Two chlorines give three peaks.', 'About 1 : 2 : 1. There are two ways to get the middle mass.', 'About 3 : 4 : 1. The middle mass can be made two ways: Cl-37 with Br-79, or Cl-35 with Br-81.'];

  // ---- 4. mystery compounds ---------------------------------------------------------------
  const my = { order: [], i: 0, opts: [], choice: null, clue: null, done: false, msg: '', score: 0, tried: 0, first: true };
  const shuffle = a => { const b = [...a]; for (let j = b.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [b[j], b[k]] = [b[k], b[j]]; } return b; };
  function newMystery(step) {
    if (!my.order.length) my.order = shuffle(M.MYSTERIES.map((_, i) => i));
    my.i = (my.i + step) % my.order.length;
    Object.assign(my, { opts: shuffle(M.MYSTERIES[my.order[my.i]].options), choice: null, clue: null, done: false, msg: '', first: true });
  }
  const mystery = () => M.MYSTERIES[my.order[my.i]];
  function drawMystery() {
    const m = mystery(), c = M.get(m.key);
    text(my.done ? c.name + ', ' + sub(c.formula) : 'Mystery compound ' + String.fromCharCode(65 + my.i), 30, 40, 26, '#fff', 'left', 750);
    const marks = {};
    if (my.clue) marks[my.clue] = '#7a2e8a';
    if (my.done) m.clue.forEach(mz => { marks[mz] = '#2b8a3e'; });
    hitMap = spectrum({ x: 40, y: 80, w: 920, h: 530 }, c.peaks, { marks, showMarked: my.done, hideIons: !my.done });
  }
  function mysterySide() {
    const m = mystery();
    if (my.finished) return finished('All six mystery compounds', `Right first time: ${my.score} of ${my.tried}.`, 'againmy');
    return `<h2>Mystery compounds</h2><p class="small">These isomers or near-twins have almost the same molar mass. The <b>fragments</b> tell them apart.</p>
      <h3>1. Click the peak that gives it away</h3><p class="small">${my.clue ? 'Your evidence: the peak at m/z ' + my.clue : 'No peak picked yet.'}</p>
      <h3>2. Name it</h3><div class="chips">${my.opts.map(k => `<button type="button" class="chip" data-name="${k}" aria-pressed="${my.choice === k}" ${my.done ? 'disabled' : ''}>${M.get(k).name}</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn" data-checkmy="1" ${my.clue && my.choice && !my.done ? '' : 'disabled'}>Check</button><button type="button" class="btn ghost" data-nextmy="1">${my.i === my.order.length - 1 ? 'Finish' : 'Next compound'}</button></div>
      ${my.msg ? `<div class="fb ${my.done ? 'good' : 'bad'}">${my.msg}</div>` : ''}
      <p class="small muted">Right first time: ${my.score} of ${my.tried}</p>`;
  }
  function checkMystery() {
    const m = mystery();
    if (my.first) my.tried++;
    if (my.choice === m.key && m.clue.includes(my.clue)) { if (my.first) my.score++; my.done = true; my.msg = `Correct: <b>${M.get(m.key).name}</b>. ${m.why}`; }
    else if (my.choice === m.key) my.msg = 'Right name, but that peak does not separate it from the others. Which fragment would the other choices not make so strongly?';
    else my.msg = `Not yet. Work out what ${sub(M.get(my.choice).name)} would break into. Would it give this spectrum?`;
    my.first = false;
  }

  // ---- 5. test the water ------------------------------------------------------------------
  const wa = { site: 0, sample: null, gc: null, peak: null, ids: {}, stds: [], ans: '', mark: null, verdict: null, msg: '' };
  const NAMES = ['benzene', 'toluene', 'ethylbenzene'];
  function newWater(site) { Object.assign(wa, { site, sample: M.newSample(site), gc: null, peak: null, ids: {}, stds: [], ans: '', mark: null, verdict: null, msg: '' }); }
  const identified = () => wa.ids.benzene !== undefined;
  const slope = () => M.fitThroughOrigin(wa.stds.map(s => [s.c, s.r]));
  const peaksInSample = () => [...Object.keys(wa.sample.conc).map(k => ({ k, rt: M.POLLUTANTS[k].rt, h: M.ratio(k, wa.sample.conc[k], () => 0.5) })), { k: 'standard', rt: M.STANDARD_RT, h: 1 }];
  function drawWater(dt) {
    text(M.SITES[wa.site].name, 24, 30, 22, '#fff', 'left', 750);
    // gas chromatogram
    box(30, 52, 500, 270, 12, '#f4efe2');
    text('1. Gas chromatogram: compounds come out one at a time', 44, 72, 14, '#40382a', 'left', 700);
    if (wa.gc !== null && wa.gc < 9) { wa.gc = Math.min(9, wa.gc + dt * 2); if (wa.gc >= 9) render(); }
    const X = t => 50 + t / 9 * 460, base = 285;
    line([[50, base], [510, base]], '#40382a', 1.5);
    for (let t = 0; t <= 9; t++) text(String(t), X(t), base + 14, 12, '#40382a');
    text('time (minutes)', 280, 314, 12, '#40382a');
    if (wa.gc !== null) {
      const peaks = peaksInSample(), max = Math.max(...peaks.map(p => p.h)), pts = [];
      for (let t = 0; t <= wa.gc; t += 0.02) pts.push([X(t), base - peaks.reduce((s, p) => s + p.h / max * 175 * Math.exp(-((t - p.rt) ** 2) / 0.012), 0)]);
      line(pts, '#1f2a33', 1.8);
      peaks.forEach((p, n) => {
        if (wa.gc < p.rt + 0.2) return;
        const y = base - p.h / max * 175 - 14, label = p.k === 'standard' ? 'internal standard' : wa.ids[p.k] !== undefined ? p.k : 'peak ' + (n + 1);
        const colour = wa.peak === p.k ? '#1565c0' : '#40382a';
        if (p.k === 'standard') { text('internal', X(p.rt), y - 14, 13, colour, 'center', 750); text('standard', X(p.rt), y, 13, colour, 'center', 750); }
        else text(label, X(p.rt), y, 13, colour, 'center', 750);
      });
    }
    // mass spectrum of the chosen peak
    if (wa.peak && wa.peak !== 'standard') { hitMap = null; const c = M.get(wa.peak); spectrum({ x: 545, y: 52, w: 430, h: 270 }, c.peaks, { lo: 30, hi: 120, title: '2. Mass spectrum of that peak', hideIons: wa.ids[wa.peak] === undefined }); }
    else { box(545, 52, 430, 270, 12, '#16283a'); text(wa.peak === 'standard' ? 'The internal standard: added by you, same amount every time' : '2. Click a chromatogram peak to see its mass spectrum', 760, 187, 14, '#cfe3ef'); }
    // calibration graph
    box(30, 338, 945, 290, 12, '#f4efe2');
    text('3. Benzene calibration: (benzene area ÷ internal standard area) against concentration', 44, 358, 14, '#40382a', 'left', 700);
    const gx = c => 110 + c / 9 * 820, gy = r => 590 - r / 1.8 * 200;
    for (let r = 0; r <= 1.81; r += 0.3) { line([[110, gy(r)], [930, gy(r)]], 'rgba(60,50,30,.12)', 1); text(r.toFixed(1), 100, gy(r), 12, '#40382a', 'right'); }
    for (let c = 0; c <= 9; c++) { text(String(c), gx(c), 605, 12, '#40382a'); line([[gx(c), 590], [gx(c), 595]], '#40382a', 1); }
    text('benzene (µg/L)', 520, 621, 12, '#40382a');
    line([[110, gy(1.8)], [110, 590], [930, 590]], '#40382a', 1.5);
    wa.stds.forEach(s => dot(gx(s.c), gy(s.r), 6, '#1565c0'));
    if (wa.stds.length >= 3) line([[gx(0), gy(0)], [gx(8.6), gy(8.6 * slope())]], '#1565c0', 2);
    if (identified()) {
      const r = M.ratio('benzene', wa.sample.conc.benzene, () => 0.5);
      line([[110, gy(r)], [930, gy(r)]], '#c0392b', 2, [6, 5]); text(`your sample: ${r.toFixed(2)}`, 925, gy(r) - 10, 13, '#c0392b', 'right', 750);
      if (wa.mark) line([[gx(wa.sample.conc.benzene), gy(r)], [gx(wa.sample.conc.benzene), 590]], '#c0392b', 2, [6, 5]);
    }
  }
  function waterSide() {
    const ran = wa.gc !== null && wa.gc >= 9;
    const todo = !ran ? 'Press <b>Inject the water sample</b> and watch the compounds come out.' : !identified() ? 'Find the <b>benzene</b> peak: click each numbered peak and name the compound from its molecular ion.' : wa.stds.length < 3 ? 'Now find out how much. Run at least <b>three standards</b> (known amounts of benzene) to draw the calibration line.' : !wa.mark ? 'On the graph, follow the red line (your sample) across to the blue line, then down. Type that concentration and check it.' : 'Last step: compare your result with the guideline.';
    let body = `<p class="small">Goal: find out how much benzene is in this water, and whether it is safe to drink.</p><div class="fb info"><b>Now:</b> ${todo}</div><div class="chips">${M.SITES.map((s, i) => `<button type="button" class="chip" data-site="${i}" aria-pressed="${i === wa.site}">${s.name}</button>`).join('')}</div>
      <p class="small">Is this water safe to drink? The GC separates the mixture, the mass spectrometer identifies each compound, and a calibration line says how much.</p>
      <div class="row"><button type="button" class="btn" data-gc="1">Inject the water sample</button></div>`;
    if (ran) {
      body += '<h3>Which compound is each peak?</h3><p class="small">Click a peak on the chromatogram, look at its spectrum, then name it.</p>';
      if (wa.peak && wa.peak !== 'standard') body += `<div class="chips">${NAMES.map(n => `<button type="button" class="chip" data-id="${n}" aria-pressed="${wa.ids[wa.peak] === n}">${n} (M = ${M.get(n).mass})</button>`).join('')}</div>`;
    }
    if (wa.msg) body += `<div class="fb ${wa.msg.startsWith('Yes') ? 'good' : 'bad'}">${wa.msg}</div>`;
    if (identified()) {
      body += `<h3>Run the standards</h3><div class="chips">${M.STANDARDS.filter(c => c).map(c => `<button type="button" class="chip" data-std="${c}" ${wa.stds.some(s => s.c === c) ? 'disabled' : ''}>${c} µg/L</button>`).join('')}</div>`;
      if (wa.stds.length >= 3) body += `<h3>Read your sample off the line</h3><div class="field"><label for="conc">Benzene (µg/L)</label><input id="conc" type="number" step="0.1" value="${wa.ans}" class="${wa.mark === null ? '' : wa.mark ? 'ok' : 'no'}"><button type="button" class="btn" data-checkconc="1">Check</button></div>`;
    }
    if (wa.mark) body += `<h3>The guideline for benzene is 0.001 mg/L. Is this water within it?</h3><div class="seg"><button type="button" data-verdict="yes" aria-pressed="${wa.verdict === 'yes'}">Within the guideline</button><button type="button" data-verdict="no" aria-pressed="${wa.verdict === 'no'}">Above the guideline</button></div>`;
    if (wa.verdict) {
      const c = wa.sample.conc.benzene, over = c > M.POLLUTANTS.benzene.guideline, right = (wa.verdict === 'no') === over;
      body += `<div class="fb ${right ? 'good' : 'bad'}">${right ? 'Correct.' : 'Check the units: 0.001 mg/L = 1 µg/L.'} ${c} µg/L is ${over ? (c / 1).toFixed(1) + ' times the guideline, so it needs action' : 'below the guideline of 1 µg/L'}.${wa.ids.toluene || wa.ids.ethylbenzene ? ' Toluene (guideline 800 µg/L) and ethylbenzene (300 µg/L) are far below theirs here: how harmful a compound is matters as much as how much there is.' : ''}</div>`;
    }
    return `<h2>Test the water (GC-MS)</h2>${body}`;
  }

  // ---- panel, events, loop ----------------------------------------------------------------
  const SIDES = { machine: machineSide, read: readSide, isotopes: isoSide, mystery: mysterySide, water: waterSide };
  const DRAWS = { machine: drawMachine, read: drawRead, isotopes: drawIsotopes, mystery: drawMystery, water: drawWater };
  function render() {
    const les = lessonNow();
    $('side').innerHTML = (mode === 'start' ? '' : window.Lesson.toggle(helping)) + (les ? les.side() : SIDES[mode]());
  }
  function setMode(m) {
    mode = m; hover = null; hitMap = null; helping = false;
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
    const u = new URL(location); u.searchParams.set('mode', m); history.replaceState(null, '', u);
    render();
  }
  function begin() { started = true; $('startOverlay').hidden = true; }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.mode) return setMode(d.mode);
    begin();
    if (d.help) { helping = !helping; mc.scan = false; return render(); }
    if (lessonNow()) { lessonNow().click(d); return render(); }
    if (d.sample) { mc.key = d.sample; resetMachine(); }
    else if (d.predict) mc.predict = d.predict;
    else if (d.scan) { if (!mc.scan) { mc.seen = {}; mc.scan = true; mc.B = M.fieldFor(11); } }
    else if (d.clear) resetMachine();
    else if (d.lost) {
      const r = M.READ[rd.i], c = M.get(r.key), piece = M.LOSSES[c.mass - r.lost];
      if (d.lost === piece) passStep(`${c.mass} − ${r.lost} = ${c.mass - r.lost}, the mass of ${sub(piece)}.`);
      else slip(`Work out ${c.mass} − ${r.lost}, then add up the atomic masses of each choice.`);
    }
    else if (d.nextread) { if (rd.i === M.READ.length - 1) rd.finished = true; else newRead(rd.i + 1); }
    else if (d.againread) { newRead(0); rd.slips = 0; rd.finished = false; }
    else if (d.checkiso) {
      const real = M.pattern(isoRound().atoms);
      iso.tries++;
      iso.done = real.every((h, k) => Math.abs(iso.h[k] - h) <= 8);
      iso.msg = iso.done ? RATIO_TEXT[iso.i] : 'Not yet. List every way of choosing the isotopes, and how likely each is. The tallest peak should be at 100.';
    }
    else if (d.showiso) { M.pattern(isoRound().atoms).forEach((h, k) => { iso.h[k] = h; }); iso.done = true; iso.msg = RATIO_TEXT[iso.i]; }
    else if (d.nextiso && iso.i === M.ISOTOPE_ROUNDS.length - 1) iso.finished = true;
    else if (d.nextiso) Object.assign(iso, { i: iso.i + 1, h: [50, 50, 50], done: false, msg: '', tries: 0 });
    else if (d.againiso) Object.assign(iso, { i: 0, h: [50, 50, 50], done: false, msg: '', tries: 0, finished: false });
    else if (d.name) { my.choice = d.name; my.msg = ''; }
    else if (d.checkmy) checkMystery();
    else if (d.nextmy) { if (my.i === my.order.length - 1) my.finished = true; else newMystery(1); }
    else if (d.againmy) { my.order = []; my.i = 0; my.score = 0; my.tried = 0; my.finished = false; newMystery(0); }
    else if (d.site !== undefined) newWater(+d.site);
    else if (d.gc) { const s = wa.site; newWater(s); wa.gc = 0; }
    else if (d.id) {
      if (d.id === wa.peak) { wa.ids[wa.peak] = d.id; wa.msg = `Yes, ${d.id}: the molecular ion is at ${M.get(d.id).mass}.`; }
      else wa.msg = 'That does not fit. Compare the highest m/z peak with each molar mass.';
    }
    else if (d.std) { wa.stds.push({ c: +d.std, r: M.ratio('benzene', +d.std) }); wa.mark = null; wa.verdict = null; }
    else if (d.checkconc) {
      wa.ans = $('conc').value;
      const want = M.ratio('benzene', wa.sample.conc.benzene, () => 0.5) / slope();
      wa.mark = Math.abs(parseFloat(wa.ans) - want) <= 0.25;
      wa.msg = wa.mark ? 'Yes: that is where your sample’s ratio meets the line.' : 'Read across from the red line to the blue line, then straight down.';
    }
    else if (d.verdict) wa.verdict = d.verdict;
    render();
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'bfield') { begin(); mc.B = +e.target.value; mc.scan = false; $('bout').textContent = readout(); M.get(mc.key).peaks.forEach(p => { if (M.hits(p[0], mc.B)) mc.seen[p[0]] = p[1]; }); }
    if (e.target.dataset.h !== undefined) { begin(); const k = +e.target.dataset.h; iso.h[k] = +e.target.value; $('hout' + k).textContent = e.target.value; iso.done = false; }
  });
  document.addEventListener('change', e => { if (e.target.id === 'bfield') render(); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'conc') document.querySelector('[data-checkconc]').click(); });
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; };
  cv.addEventListener('mousemove', e => { const [x, y] = pos(e); hover = peakAt(x, y); });
  cv.addEventListener('mouseleave', () => { hover = null; });
  cv.addEventListener('click', e => {
    if (!started || lessonNow()) return;
    const [x, y] = pos(e);
    if (mode === 'water') {
      if (wa.gc !== null && wa.gc >= 9 && x >= 30 && x <= 530 && y >= 52 && y <= 322) {
        const t = (x - 50) / 460 * 9;
        const near = peaksInSample().reduce((a, p) => (Math.abs(p.rt - t) < Math.abs(a.rt - t) ? p : a));
        if (Math.abs(near.rt - t) < 0.6) { wa.peak = near.k; wa.msg = ''; render(); }
      }
      return;
    }
    const mz = peakAt(x, y); if (mz === null) return;
    hover = mz;
    if (mode === 'read') readClick(mz);
    if (mode === 'mystery' && !my.done) { my.clue = mz; my.msg = ''; }
    render();
  });
  window.addEventListener('layerchange', () => render());

  newMystery(0); newWater(0);
  let last = 0;
  function frame(t) {
    const dt = started ? Math.min(0.05, Math.max(0, (t - last) / 1000)) : 0; last = t; clock += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#0b1726'); g.addColorStop(1, '#142739');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 640);
    if (lessonNow()) lessonNow().draw(G, dt); else DRAWS[mode](dt);
    requestAnimationFrame(frame);
  }
  setMode(mode);
  requestAnimationFrame(frame);
})();
