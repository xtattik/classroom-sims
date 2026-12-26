// Hot or Cold Lab: the page. Start here, measure reactions, a fair test, design a pack, and energy curves.
(function () {
  'use strict';
  const M = window.HotColdModel, G = window.Stage, L = window.HotColdLessons;
  const { text, line, box, dot } = G;
  const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
  const chips = (name, value, list) => `<div class="chips">${list.map(([v, label]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}">${label}</button>`).join('')}</div>`;
  const signed = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);

  // ---- shared pictures ---------------------------------------------------------------------
  function thermometer(x, temp, hi) {
    box(x - 10, 70, 20, 340, 10, '#e8eef2'); dot(x, 420, 22, '#e8eef2');
    const h = Math.max(4, Math.min(320, temp / hi * 320));
    box(x - 4.5, 400 - h, 9, h + 14, 4, '#ff6b6b'); dot(x, 420, 15, '#ff6b6b');
    for (let v = 0; v <= hi; v += 10) { const y = 400 - v / hi * 320; line([[x + 12, y], [x + 22, y]], '#9fb4c6', 2); if (G.on('numbers')) text(v, x + 36, y, 13, '#9fb4c6'); }
    if (G.on('numbers')) { box(x - 52, 24, 104, 36, 8, 'rgba(8,18,30,.85)'); text(temp.toFixed(1) + ' °C', x, 43, 19, '#fff', 'center', 800); }
  }
  function cup(o) {
    // o: liquid depth 0..1, material, bubbles, tint
    const c = G.ctx, x = 150, w = 260, top = 130, bottom = 430;
    const wall = o.material === 'metal' ? '#aab4bd' : o.material === 'glass' ? 'rgba(200,230,255,.45)' : '#f1efe8';
    const level = bottom - 60 - (o.depth === undefined ? 0.5 : o.depth) * 190;
    box(x + 8, level, w - 16, bottom - level - 8, 10, o.tint || 'rgba(110,170,220,.55)');
    for (let i = 0; i < (o.bubbles || 0); i++) { const u = (rnd(i) + G.clock * (0.25 + rnd(i + 9) * 0.3)) % 1; dot(x + 30 + rnd(i + 5) * (w - 60), bottom - 18 - u * (bottom - 24 - level), 2 + rnd(i + 2) * 4, 'rgba(255,255,255,.75)'); }
    line([[x, top], [x + 8, bottom], [x + w - 8, bottom], [x + w, top]], wall, o.material === 'foam' ? 18 : 8);
    if (G.on('labels')) { c.save(); text(o.name || '', x + w / 2, bottom + 32, 18, '#eef6fb', 'center', 700); c.restore(); }
  }
  // What gets added: it waits above the cup, falls in (f goes 0 to 1), then sits on the bottom.
  const FALL = 1.1; // seconds
  const levelOf = depth => 370 - depth * 190;
  function solid(kind, x, y, o) {
    const c = G.ctx, spread = o.spread || 0;
    if (kind === 'ribbon') {
      const w = o.length * 18 * (1 - (o.used || 0) * 0.6);
      c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
      box(-w / 2, -6, w, 12, 2, '#9aa4ad'); line([[-w / 2 + 3, -2], [w / 2 - 3, -2]], '#dfe6ec', 2);
      c.restore();
    } else if (kind === 'wool') {
      for (let k = 0; k < 7; k++) {
        const pts = [];
        for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2 + k; pts.push([x + Math.cos(a) * (14 + rnd(k * 31 + i) * 28), y + Math.sin(a * (1 + k % 2)) * (6 + rnd(k * 17 + i) * 16)]); }
        line(pts, o.colour || '#8d98a3', 2);
      }
    } else { // powder or granules: a clump that spreads into a low heap
      for (let i = 0; i < 46; i++) {
        const dx = (rnd(i + 3) - 0.5) * (44 + spread * 70), dy = (rnd(i + 71) - 0.5) * (26 - spread * 16) - (1 - Math.abs(dx) / 60) * spread * 6;
        dot(x + dx, y + dy, 2.5 + rnd(i + 8) * 2.5, o.colour || '#fbfaf4');
      }
    }
  }
  function drop(kind, f, depth, o = {}) {
    const x = 280, top = 88, level = levelOf(depth), rest = kind === 'wool' ? 398 : 410, split = 0.55;
    if (f < split) { const u = f / split; solid(kind, x, top + (level - top) * u * u, Object.assign({ tilt: -0.25 + u * 0.5 }, o)); }
    else { const u = Math.min(1, (f - split) / (1 - split)), e = 1 - (1 - u) * (1 - u); solid(kind, x, level + (rest - level) * e, Object.assign({ tilt: 0.25 * (1 - e), spread: e }, o)); }
    if (f > split && f < 1) { // a gentle ripple where it went in
      const u = (f - split) / (1 - split); G.ctx.globalAlpha = 1 - u;
      [-1, 1].forEach(d => line([[x + d * (28 + u * 50), level], [x + d * (44 + u * 60), level - 5]], '#eef6fb', 3));
      G.ctx.globalAlpha = 1;
    }
  }
  // A solution is poured from a small beaker rather than dropped.
  function pour(f, depth) {
    if (f >= 1) return; // poured: the beaker is put away
    const c = G.ctx, tilt = f > 0 ? 1.15 : 0;
    if (f > 0 && f < 1) line([[272, 92], [279, 130], [280, levelOf(depth)]], 'rgba(190,225,255,.85)', 7);
    c.save(); c.translate(238, 80); c.rotate(tilt);
    box(-18, -4 + f * 24, 36, 30 - f * 24, 3, 'rgba(170,215,255,.85)');
    line([[-22, -30], [-18, 28], [18, 28], [22, -30]], '#dfeaf2', 4);
    c.restore();
  }
  // Heat arrows point out of an exothermic cup and into an endothermic one.
  function heat(change, strength) {
    if (!change || strength < 0.05) return;
    const out = change > 0, col = out ? '#ffb36b' : '#9fd0ff';
    [[150, 230, -1], [150, 340, -1], [410, 230, 1], [410, 340, 1]].forEach(([x, y, d], i) => {
      const u = (G.clock * 0.35 + i * 0.25) % 1, k = out ? u : 1 - u, a = x + d * (16 + k * 56);
      G.ctx.globalAlpha = strength * (1 - Math.abs(u - 0.5));
      line([[a, y], [a + d * 30, y]], col, 6);
      const tip = out ? a + d * 30 : a, back = out ? -d : d;
      line([[tip + back * 11, y - 10], [tip, y], [tip + back * 11, y + 10]], col, 6);
      G.ctx.globalAlpha = 1;
    });
    if (G.on('labels')) text(out ? 'heat moving out' : 'heat moving in', 280, 100, 17, col, 'center', 750);
  }
  function graph(x, y, w, h, o) {
    box(x, y, w, h, 10, '#0f1f30');
    const X = t => x + 56 + t / o.tmax * (w - 76), Y = v => y + h - 40 - (v - o.lo) / (o.hi - o.lo) * (h - 62);
    line([[x + 56, y + 16], [x + 56, y + h - 40], [x + w - 16, y + h - 40]], '#9fb4c6', 2);
    for (let v = o.lo; v <= o.hi; v += o.step) { line([[x + 56, Y(v)], [x + w - 16, Y(v)]], 'rgba(159,180,198,.16)', 1); text(v, x + 42, Y(v), 13, '#9fb4c6'); }
    for (let t = 0; t <= o.tmax; t += o.tstep) text(t, X(t), y + h - 26, 13, '#9fb4c6');
    text(o.xlabel, x + w / 2, y + h - 9, 13, '#cfe3ef'); text('°C', x + 18, y + 20, 14, '#cfe3ef');
    (o.bands || []).forEach(([v, label, col]) => { line([[x + 56, Y(v)], [x + w - 16, Y(v)]], col, 2, [7, 6]); text(label, x + w - 22, Y(v) - 10, 12, col, 'right', 700); });
    o.lines.forEach(([pts, col, width]) => { if (pts.length > 1) line(pts.map(p => [X(p[0]), Y(Math.max(o.lo, Math.min(o.hi, p[1])))]), col, width || 4); });
  }

  // ---- 1. measure reactions ----------------------------------------------------------------
  const ms = { n: 0, guess: null, t: 0, f: 0, going: false, done: false, kind: null, results: {} };
  const rx = () => M.REACTIONS[ms.n];
  const pickReaction = n => Object.assign(ms, { n, guess: null, t: 0, f: 0, going: false, done: false, kind: null });
  const RUN = 7;
  function msDraw(dt) {
    const r = rx();
    if (ms.going && ms.f < 1) ms.f = Math.min(1, ms.f + dt / FALL);
    else if (ms.going) { ms.t += dt; if (ms.t >= RUN) { ms.t = RUN; ms.going = false; ms.done = true; G.render(); } }
    const T = M.tempAt(r, ms.t), added = ms.f > 0;
    cup({ name: r.liquid, material: 'glass', depth: 0.55, bubbles: ms.t > 0 && ms.going && r.bubbles ? 34 : 0 });
    if (r.key === 'neutral') pour(ms.f, 0.55);
    else if (r.key === 'mg') drop('ribbon', ms.f, 0.55, { length: 4, used: ms.t / RUN });
    else if (r.key === 'steel') drop('wool', ms.f, 0.55, { colour: ms.t > 4 ? '#b06a3a' : '#8d98a3' });
    else drop('powder', ms.f, 0.55, { colour: r.key === 'yeast' ? '#d9b36c' : '#fbfaf4' });
    if (ms.going && ms.f >= 1) heat(r.change, 1);
    thermometer(536, T, 50);
    if (G.on('graph')) {
      const pts = []; for (let t = 0; t <= ms.t; t += 0.1) pts.push([t, M.tempAt(r, t)]);
      graph(596, 70, 390, 380, { tmax: RUN, tstep: 1, xlabel: 'minutes after adding', lo: 0, hi: 40, step: 10, lines: [[pts, r.change > 0 && ms.done ? '#ffb36b' : ms.done ? '#9fd0ff' : '#ffd166']] });
    }
    box(20, 500, 960, 110, 12, '#0f1f30');
    text(added ? `${r.add} has been added to the ${r.liquid}` : `Ready: ${r.add} goes into ${r.liquid}`, 500, 530, 20, '#fff', 'center', 750);
    text(`before: ${M.START}.0 °C`, 330, 576, 24, '#cfe3ef', 'center', 700);
    text(ms.done ? `after: ${T.toFixed(1)} °C` : 'after: ?', 670, 576, 24, ms.done ? '#ffd166' : '#cfe3ef', 'center', 800);
  }
  const msCount = () => Object.keys(ms.results).length;
  function msSide() {
    const r = rx(), was = r.change > 0 ? 'exo' : 'endo';
    let h = `<h2>Measure reactions</h2><p class="small">Test all ${M.REACTIONS.length}. Predict first, then add the chemical and watch the thermometer.</p>
      <div class="chips">${M.REACTIONS.map((q, i) => `<button type="button" class="chip" data-rx="${i}" aria-pressed="${i === ms.n}">${ms.results[q.key] ? '✓ ' : ''}${q.name}</button>`).join('')}</div>
      <h3>1. Predict</h3>${chips('guess', ms.guess, [['up', 'Gets hotter'], ['down', 'Gets colder'], ['same', 'No change']])}
      <h3>2. Test</h3><div class="row"><button type="button" class="btn" data-add="1" ${ms.guess && !ms.going && !ms.done ? '' : 'disabled'}>${ms.going ? 'Reacting…' : ms.done ? 'Added' : ms.guess ? 'Add the ' + r.add : 'Predict first'}</button></div>`;
    if (ms.done) {
      h += `<h3>3. Which kind is it?</h3>${chips('kind', ms.kind, [['exo', 'Exothermic'], ['endo', 'Endothermic']])}`;
      if (ms.kind && ms.kind !== was) h += `<div class="fb bad">Look at the two temperatures. Did the liquid get warmer or colder, and so which way did the heat go?</div>`;
      if (ms.kind === was) {
        const guessed = (ms.guess === 'up') === (r.change > 0) && ms.guess !== 'same';
        h += `<div class="fb good">Yes. ${signed(r.change)} °C: heat moved <b>${r.change > 0 ? 'out of' : 'into'}</b> the reaction. ${guessed ? 'Your prediction was right.' : 'Your prediction was different, which is worth noticing.'}</div>`;
        const next = M.REACTIONS.findIndex(q => !ms.results[q.key]);
        if (next >= 0) h += `<div class="row"><button type="button" class="btn" data-next="1">Next reaction (${M.REACTIONS.length - msCount()} to go)</button></div>`;
      }
    }
    if (msCount()) h += `<h3>Your results: ${msCount()} of ${M.REACTIONS.length}</h3><table class="t"><tr><th>Reaction</th><th>Change</th><th>Kind</th></tr>${M.REACTIONS.filter(q => ms.results[q.key]).map(q => `<tr><td>${q.name}</td><td>${signed(q.change)} °C</td><td>${q.change > 0 ? 'exothermic' : 'endothermic'}</td></tr>`).join('')}</table>`;
    if (msCount() === M.REACTIONS.length) h += G.finished('you measured every reaction', 'Exothermic reactions warm their surroundings and endothermic reactions cool them. Which would you use to warm your hands? Next, try the <b>Fair test</b>.');
    return h;
  }
  const measure = {
    draw: msDraw, side: msSide,
    click(d) {
      if (d.rx !== undefined) pickReaction(+d.rx);
      else if (d.guess && !ms.going && !ms.done) ms.guess = d.guess;
      else if (d.add && ms.guess && !ms.done) ms.going = true;
      else if (d.kind) { ms.kind = d.kind; if (d.kind === (rx().change > 0 ? 'exo' : 'endo')) ms.results[rx().key] = true; }
      else if (d.next) pickReaction(M.REACTIONS.findIndex(q => !ms.results[q.key]));
      else if (d.again) { ms.results = {}; pickReaction(0); }
    },
  };

  // ---- 2. fair test --------------------------------------------------------------------------
  const QUESTIONS = {
    length: { q: 'Does more magnesium make a bigger temperature rise?', answers: ['More magnesium gives a bigger rise', 'More magnesium gives a smaller rise', 'It makes no difference'], right: 0 },
    volume: { q: 'Does using more acid make a bigger temperature rise?', answers: ['More liquid gives a bigger rise', 'More liquid gives a smaller rise, because the same heat is shared out', 'It makes no difference'], right: 1 },
    cup: { q: 'Which cup gives the biggest reading?', answers: ['Metal', 'Glass', 'Foam, because it lets the least heat escape'], right: 2 },
  };
  const fr = { factor: 'length', set: { length: 4, volume: 50, cup: 'foam' }, runs: [], answer: null, solved: {}, t: 0, f: 0, going: false };
  const newQuestion = f => Object.assign(fr, { factor: f, runs: [], answer: null, t: 0, f: 0, going: false, set: { length: 4, volume: 50, cup: 'foam' } });
  const value = (k, v) => v + M.FACTORS[k].unit;
  function frDraw(dt) {
    const s = fr.set;
    if (fr.going && fr.f < 1) fr.f = Math.min(1, fr.f + dt / FALL);
    else if (fr.going) {
      fr.t += dt;
      if (fr.t >= 3) { fr.t = 3; fr.going = false; fr.runs.push(Object.assign({ rise: M.rise(s) }, s)); G.render(); }
    }
    const grown = 1 - Math.exp(-fr.t / 0.8), T = M.START + M.rise(s) * (fr.t >= 3 ? 1 : grown);
    cup({ name: `${s.volume} mL of acid, ${s.length} cm of magnesium, ${s.cup} cup`, material: s.cup, depth: { 25: 0.25, 50: 0.55, 100: 0.95 }[s.volume], bubbles: fr.going && fr.f >= 1 ? 12 + s.length * 6 : 0 });
    drop('ribbon', fr.f, { 25: 0.25, 50: 0.55, 100: 0.95 }[s.volume], { length: s.length, used: fr.t / 3 });
    if (fr.going && fr.f >= 1) heat(1, 1);
    thermometer(536, T, 80);
    if (G.on('graph')) {
      box(596, 70, 390, 380, 10, '#0f1f30');
      const vals = M.FACTORS[fr.factor].values;
      text(`temperature rise (°C) for each ${M.FACTORS[fr.factor].label.toLowerCase()}`, 791, 94, 13, '#cfe3ef');
      vals.forEach((v, i) => {
        const x = 632 + i * 122, last = [...fr.runs].reverse().find(r => r[fr.factor] === v);
        box(x, 405, 76, 2, 0, '#9fb4c6'); text(value(fr.factor, v), x + 38, 428, 16, '#eef6fb', 'center', 700);
        if (last) { const h = Math.min(270, last.rise * 4.4); box(x, 405 - h, 76, h, 6, '#ffb36b'); text(last.rise, x + 38, 391 - h, 16, '#fff', 'center', 800); }
      });
    }
    box(20, 500, 960, 110, 12, '#0f1f30');
    text(QUESTIONS[fr.factor].q, 500, 535, 24, '#ffd166', 'center', 750);
    text('Change one thing. Keep the other two the same.', 500, 578, 18, '#cfe3ef');
  }
  function frSide() {
    const Q = QUESTIONS[fr.factor], have = M.fairSet(fr.runs, fr.factor), solved = Object.keys(fr.solved).length;
    let h = `<h2>Fair test</h2><p class="small">Pick a question. Get fair evidence: <b>three</b> different values of the thing you are testing, with everything else the same.</p>
      <div class="chips">${Object.keys(QUESTIONS).map(k => `<button type="button" class="chip" data-question="${k}" aria-pressed="${k === fr.factor}">${fr.solved[k] ? '✓ ' : ''}${M.FACTORS[k].label}</button>`).join('')}</div>`;
    Object.entries(M.FACTORS).forEach(([k, f]) => { h += `<h3>${f.label}</h3>${chips('set-' + k, fr.set[k], f.values.map(v => [v, value(k, v)]))}`; });
    h += `<div class="row"><button type="button" class="btn" data-run="1" ${fr.going ? 'disabled' : ''}>${fr.going ? 'Reacting…' : 'Run this test'}</button><button type="button" class="btn ghost" data-wipe="1" ${fr.runs.length && !fr.going ? '' : 'disabled'}>Clear results</button></div>`;
    if (fr.runs.length) h += `<table class="t"><tr><th>Magnesium</th><th>Acid</th><th>Cup</th><th>Rise</th></tr>${fr.runs.map(r => `<tr><td>${r.length} cm</td><td>${r.volume} mL</td><td>${r.cup}</td><td>${r.rise} °C</td></tr>`).join('')}</table>`;
    if (fr.runs.length > 1 && have < 3) h += `<div class="fb info">Fair results so far: <b>${have}</b> of 3. Only runs where the other two things match can be compared.</div>`;
    if (have >= 3) {
      h += `<h3>Conclude</h3>${chips('answer', fr.answer, Q.answers.map((a, i) => [i, a]))}`;
      if (fr.answer !== null && fr.answer !== Q.right) h += '<div class="fb bad">Look only at the runs where the other two things are the same.</div>';
      if (fr.answer === Q.right) {
        const next = Object.keys(QUESTIONS).find(k => !fr.solved[k]);
        if (next) h += `<div class="fb good">Yes, and your evidence is fair.</div><div class="row"><button type="button" class="btn" data-nextq="${next}">Next question (${3 - solved} to go)</button></div>`;
        else h += G.finished('you answered all three questions fairly', 'When you compare energy changes, say what you changed, what you measured and what you kept the same. Next, <b>Design a pack</b>.');
      }
    }
    return h;
  }
  const fair = {
    draw: frDraw, side: frSide,
    click(d) {
      const set = ['length', 'volume', 'cup'].find(k => d['set' + k[0].toUpperCase() + k.slice(1)] !== undefined);
      if (set && !fr.going) { const v = d['set' + set[0].toUpperCase() + set.slice(1)]; fr.set[set] = set === 'cup' ? v : +v; fr.t = 0; fr.f = 0; }
      else if (d.question) newQuestion(d.question);
      else if (d.run) { fr.t = 0; fr.f = 0; fr.going = true; }
      else if (d.wipe) { fr.runs = []; fr.answer = null; fr.t = 0; fr.f = 0; }
      else if (d.answer !== undefined) { fr.answer = +d.answer; if (fr.answer === QUESTIONS[fr.factor].right && M.fairSet(fr.runs, fr.factor) >= 3) fr.solved[fr.factor] = true; }
      else if (d.nextq) newQuestion(d.nextq);
      else if (d.again) { fr.solved = {}; newQuestion('length'); }
    },
  };

  // ---- 3. design a pack ---------------------------------------------------------------------
  const blank = () => ({ fill: null, grams: 20, holes: 'some', water: 100, cover: null });
  const ds = { job: 'warm', d: blank(), run: null, result: null, t: 0, past: null, made: {}, tries: 0 };
  const newJob = job => Object.assign(ds, { job, d: blank(), run: null, result: null, t: 0, past: null, tries: 0 });
  const ready = () => ds.d.fill && ds.d.cover;
  const changed = () => { if (ds.run) ds.past = ds.run; ds.run = null; ds.result = null; ds.t = 0; };
  function dsDraw(dt) {
    const job = M.PACKS[ds.job], warm = ds.job === 'warm';
    if (ds.run && ds.t < M.MINUTES) {
      ds.t = Math.min(M.MINUTES, ds.t + dt * 8);
      if (ds.t >= M.MINUTES) { ds.tries++; if (ds.result.ok) ds.made[ds.job] = true; G.render(); }
    }
    const now = ds.run ? ds.run[Math.min(ds.run.length - 1, Math.round(ds.t * 4))].T : 20;
    // the pack in a hand
    box(20, 20, 260, 270, 12, '#0f1f30');
    const cover = ds.d.cover, pad = cover === 'foam' ? 30 : cover === 'cloth' ? 14 : 3;
    box(75 - pad, 90 - pad, 150 + pad * 2, 140 + pad * 2, 24, cover === 'foam' ? '#5b6b7a' : cover === 'cloth' ? '#8a5f7a' : 'rgba(220,235,245,.35)');
    const tone = now >= 35 ? '#e8734a' : now <= 15 ? '#5aa9e6' : '#8fa3b3';
    box(75, 90, 150, 140, 18, tone);
    if (ds.d.fill) for (let i = 0; i < ds.d.grams; i++) dot(90 + rnd(i) * 120, 110 + rnd(i + 50) * 105, 3.5, ds.d.fill === 'iron' ? '#3c4650' : '#eef6fb');
    text(job.name, 150, 44, 20, '#fff', 'center', 800);
    if (G.on('numbers')) { box(100, 138, 100, 44, 10, 'rgba(8,18,30,.85)'); text(now.toFixed(0) + ' °C', 150, 161, 28, '#fff', 'center', 800); }
    text(`air ${job.air} °C`, 150, 268, 14, '#9fb4c6');
    box(300, 20, 680, 270, 12, '#0f1f30');
    text('The brief', 320, 50, 18, '#ffd166', 'left', 800);
    const words = job.goal.split(' '); let row = '', y = 86;
    G.ctx.font = '600 18px system-ui, sans-serif';
    words.forEach(w => { if (G.ctx.measureText(row + w).width > 630) { text(row, 320, y, 18, '#eef6fb', 'left'); row = ''; y += 30; G.ctx.font = '600 18px system-ui, sans-serif'; } row += w + ' '; });
    text(row, 320, y, 18, '#eef6fb', 'left');
    text(ds.run ? `minute ${Math.floor(ds.t)} of ${M.MINUTES}` : 'not tested yet', 320, 250, 16, '#9fb4c6', 'left');
    if (G.on('graph')) {
      const upto = run => run.filter(p => p.t <= ds.t).map(p => [p.t, p.T]);
      graph(20, 310, 960, 312, { tmax: M.MINUTES, tstep: 5, xlabel: 'minutes (faint line = your last design)', lo: warm ? 0 : -20, hi: warm ? 80 : 40, step: 20,
        bands: warm ? [[50, 'burns skin', '#ff8a8a'], [35, 'warm enough', '#ffd166']] : [[15, 'cold enough to help', '#9fd0ff'], [0, 'can damage skin', '#ff8a8a']],
        lines: [[ds.past ? ds.past.map(p => [p.t, p.T]) : [], 'rgba(238,246,251,.3)', 3], [ds.run ? upto(ds.run) : [], warm ? '#ffb36b' : '#9fd0ff']] });
    }
  }
  function dsSide() {
    const job = M.PACKS[ds.job], d = ds.d, fill = d.fill && M.FILLS[d.fill], testing = ds.run && ds.t < M.MINUTES;
    let h = `<h2>Design a pack</h2>${chips('job', ds.job, Object.entries(M.PACKS).map(([k, p]) => [k, (ds.made[k] ? '✓ ' : '') + p.name]))}
      <p class="small"><b>Brief:</b> ${job.goal}</p>
      <h3>1. What goes inside?</h3>${chips('fill', d.fill, job.fills.map(k => [k, M.FILLS[k].name]))}`;
    if (fill && fill.unsafe) return h + `<div class="fb bad">${fill.unsafe}</div>`;
    h += `<h3>2. How much solid?</h3>${chips('grams', d.grams, [10, 20, 30, 40, 50].map(g => [g, g + ' g']))}`;
    h += d.fill === 'iron' ? `<h3>3. Air holes (iron needs oxygen to rust)</h3>${chips('holes', d.holes, [['few', 'A few'], ['some', 'Some'], ['many', 'Many']])}`
      : `<h3>3. How much water?</h3>${chips('water', d.water, [50, 100, 150].map(v => [v, v + ' mL']))}`;
    h += `<h3>4. Wrapping</h3>${chips('cover', d.cover, Object.entries(M.COVERS).map(([k, c]) => [k, c.name]))}
      <div class="row"><button type="button" class="btn" data-test="1" ${ready() && !testing ? '' : 'disabled'}>${testing ? 'Testing…' : ready() ? 'Test the design' : 'Choose a filling and wrapping'}</button></div>`;
    if (ds.run && !testing) {
      h += `<ul class="checks small">${ds.result.checks.map(c => `<li class="${c[1] ? 'yes' : ''}">${c[0]}</li>`).join('')}</ul>`;
      if (!ds.result.ok) h += '<div class="fb bad">Not there yet. Change <b>one</b> thing and compare the new line with the faint one.</div>';
      else {
        const why = fill.type === 'dissolving' ? `Notice: ${fill.name.split(' +')[0].toLowerCase()} <b>dissolving</b> is not a chemical reaction. It takes in or gives out heat all the same.` : 'Rusting is a slow <b>exothermic reaction</b>, which is why it stays warm so long.';
        const other = ds.job === 'warm' ? 'cold' : 'warm';
        if (ds.made[other]) h += G.finished('you designed both packs', `${why} For a report, say which design you chose, the evidence from your graph, and one thing you would test next, such as cost or whether it can be used twice.`);
        else h += `<div class="fb good"><b>It meets the brief.</b> ${why}</div><div class="row"><button type="button" class="btn" data-job="${other}">Now design the ${M.PACKS[other].name.toLowerCase()}</button></div>`;
      }
    }
    return h;
  }
  const design = {
    draw: dsDraw, side: dsSide,
    click(d) {
      if (d.job) newJob(d.job);
      else if (d.fill) { changed(); ds.d.fill = d.fill; }
      else if (d.grams) { changed(); ds.d.grams = +d.grams; }
      else if (d.holes) { changed(); ds.d.holes = d.holes; }
      else if (d.water) { changed(); ds.d.water = +d.water; }
      else if (d.cover) { changed(); ds.d.cover = d.cover; }
      else if (d.test && ready()) { changed(); const all = Object.assign({ job: ds.job }, ds.d); ds.result = M.judge(all); ds.run = M.pack(all); }
      else if (d.again) { ds.made = {}; newJob('warm'); }
    },
  };

  // ---- extension: energy curves -------------------------------------------------------------
  const EXO = { reactants: 60, peak: 82, products: 22 };
  const TASKS = [
    { t: 'Read a curve', p: 'This curve shows the energy stored in the chemicals as a reaction happens. Reactants are on the left, products on the right. Is it exothermic or endothermic?', curve: EXO,
      options: ['Exothermic', 'Endothermic'], right: 0, why: 'The products hold less energy than the reactants, so the difference went out to the surroundings.' },
    { t: 'Find the activation energy', p: 'Even this reaction has to get over a hill. The <b>activation energy</b> is the energy needed to get the reaction started. Which arrow shows it?', curve: EXO, arrows: true,
      options: ['Arrow A', 'Arrow B', 'Arrow C'], right: 0, why: 'It is measured from the reactants up to the top of the hill. B is the overall energy change.' },
    { t: 'Why do some reactions just start?', p: 'Acid and magnesium start fizzing the moment they touch. Nobody heats them. Why?', curve: { reactants: 60, peak: 70, products: 22 },
      options: ['They have no activation energy at all', 'The heat energy already in the room is enough to get some particles over the hill', 'Mixing two chemicals creates new energy'], right: 1,
      why: 'At room temperature the particles are already moving and bumping into each other. <b>Collision theory</b> says a collision only causes a reaction if it has at least the activation energy. When the hill is low, some collisions already do, so the reaction starts as soon as you mix.' },
    { t: 'Build: acid and magnesium', p: 'Magnesium fizzes and warms up as soon as it touches acid. Build a curve that is <b>exothermic</b> with a <b>small</b> activation energy.', build: { kind: 'exo', ea: 'small' } },
    { t: 'Build: a reaction that takes in heat', p: 'Limestone has to be kept very hot to break down. Build a curve that is <b>endothermic</b> with a <b>large</b> activation energy.', build: { kind: 'endo', ea: 'large' } },
    { t: 'Why does a candle need a match?', p: 'Burning wax is strongly exothermic, but a candle does not light by itself. Why?', curve: { reactants: 55, peak: 94, products: 12 },
      options: ['Burning is really endothermic', 'It needs energy to get over the activation energy hill; after that its own heat keeps it going', 'The match adds the oxygen'], right: 1, why: 'At room temperature the collisions are not energetic enough. The match heats the wax, so its particles have more <b>kinetic energy</b>, and now some collisions get over the hill. The heat given out then keeps it going.<br><br>Heat is not the only way to start a reaction. Some need <b>light</b>, <b>sound</b> (such as ultrasound) or <b>electricity</b> (a spark on a gas stove). Reactions that keep taking energy in, such as splitting water with electricity, stop when you stop supplying it.' },
    { t: 'Stage 5: add a catalyst', p: 'A <b>catalyst</b> speeds up a reaction without being used up. The dashed curve has one. What has the catalyst changed?', curve: EXO, catalyst: 60 + 8,
      options: ['The energy of the products', 'The overall energy change', 'Only the activation energy: the hill is lower'], right: 2, why: 'Reactants and products are where they were. More particles now have enough energy to get over the lower hill.' },
  ];
  const cv = { n: 0, pick: null, msg: null, done: {}, c: { reactants: 50, peak: 60, products: 50 } };
  const newTask = n => Object.assign(cv, { n, pick: null, msg: null, c: { reactants: 50, peak: 60, products: 50 } });
  const EY = v => 540 - v * 4.6;
  function curvePoints(c) {
    const pts = [];
    for (let i = 0; i <= 100; i++) {
      const u = i / 100, ease = s => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, s)))) / 2;
      const v = u < 0.2 ? c.reactants : u < 0.45 ? c.reactants + (c.peak - c.reactants) * ease((u - 0.2) / 0.25) : u < 0.75 ? c.peak + (c.products - c.peak) * ease((u - 0.45) / 0.3) : c.products;
      pts.push([110 + u * 820, EY(v)]);
    }
    return pts;
  }
  function arrow(x, a, b, label) {
    line([[x, EY(a)], [x, EY(b)]], '#ffd166', 3);
    const d = b > a ? 1 : -1;
    line([[x - 8, EY(b) + d * 12], [x, EY(b)], [x + 8, EY(b) + d * 12]], '#ffd166', 3);
    box(x - 16, (EY(a) + EY(b)) / 2 - 16, 32, 32, 16, '#ffd166'); text(label, x, (EY(a) + EY(b)) / 2, 19, '#10202e', 'center', 800);
  }
  function cvDraw() {
    const task = TASKS[cv.n], c = task.build ? cv.c : task.curve;
    line([[90, 50], [90, 570], [960, 570]], '#9fb4c6', 3);
    text('energy', 90, 32, 18, '#cfe3ef'); text('progress of the reaction  →', 520, 600, 18, '#cfe3ef');
    line(curvePoints(c), '#6fdc8c', 6);
    if (task.catalyst) line(curvePoints(Object.assign({}, c, { peak: task.catalyst })), '#ffd166', 4, [10, 8]);
    if (G.on('labels')) {
      text('reactants', 190, EY(c.reactants) + 24, 18, '#eef6fb', 'center', 750); text('products', 860, EY(c.products) + 24, 18, '#eef6fb', 'center', 750);
      if (task.catalyst) text('with catalyst', 480, EY(task.catalyst) + 26, 16, '#ffd166', 'center', 750);
    }
    if (task.arrows) {
      line([[180, EY(c.reactants)], [720, EY(c.reactants)]], 'rgba(238,246,251,.35)', 2, [6, 6]); line([[480, EY(c.peak)], [620, EY(c.peak)]], 'rgba(238,246,251,.35)', 2, [6, 6]);
      arrow(590, c.reactants, c.peak, 'A'); arrow(700, c.reactants, c.products, 'B'); arrow(785, 0, c.products, 'C');
    }
    // a ball rolls along the curve: it has to climb the hill before it can roll down
    const pts = curvePoints(c), i = Math.floor((G.clock * 18) % pts.length);
    dot(pts[i][0], pts[i][1] - 13, 12, '#fff');
  }
  const doneCount = () => Object.keys(cv.done).length;
  function cvSide() {
    const task = TASKS[cv.n];
    let h = `<h2>Energy curves</h2><p class="small muted">Extension. Tasks done: <b>${doneCount()}</b> of ${TASKS.length}</p>
      <div class="chips">${TASKS.map((q, i) => `<button type="button" class="chip" data-task="${i}" aria-pressed="${i === cv.n}">${cv.done[i] ? '✓ ' : ''}${i + 1}</button>`).join('')}</div>
      <h3>${task.t}</h3><p>${task.p}</p>`;
    if (task.build) {
      h += [['reactants', 'Energy of reactants'], ['peak', 'Top of the hill'], ['products', 'Energy of products']].map(([k, label]) => `<div class="field"><label for="c-${k}">${label}</label></div><input id="c-${k}" data-k="${k}" type="range" min="5" max="100" step="1" value="${cv.c[k]}">`).join('');
      h += '<div class="row"><button type="button" class="btn" data-check="1">Check my curve</button></div>';
      if (cv.msg) h += cv.msg.length ? `<div class="fb bad">${cv.msg.join('<br>')}</div>` : `<div class="fb good">Yes. Your activation energy goes from the reactants to the top of the hill, and the products end ${task.build.kind === 'exo' ? 'lower (heat out)' : 'higher (heat in)'}.</div>`;
    } else {
      h += chips('pick', cv.pick, task.options.map((o, i) => [i, o]));
      if (cv.pick !== null) h += cv.pick === task.right ? `<div class="fb good">Yes. ${task.why}</div>` : '<div class="fb bad">Not quite. Look at the curve again.</div>';
    }
    if (cv.done[cv.n] && doneCount() < TASKS.length) h += `<div class="row"><button type="button" class="btn" data-nexttask="1">Next task</button></div>`;
    if (doneCount() === TASKS.length) h += G.finished('you finished the energy curves', 'Exothermic or endothermic depends on where the products end up. How easily a reaction starts depends on the height of the hill: if it is low, the heat in the room is enough, and if it is high, the reaction needs extra energy first.');
    return h;
  }
  const curves = {
    draw: cvDraw, side: cvSide,
    click(d) {
      const task = TASKS[cv.n];
      if (d.task !== undefined) newTask(+d.task);
      else if (d.pick !== undefined) { cv.pick = +d.pick; if (cv.pick === task.right) cv.done[cv.n] = true; }
      else if (d.check) { cv.msg = M.checkBuild(cv.c, task.build); if (!cv.msg.length) cv.done[cv.n] = true; }
      else if (d.nexttask) newTask(TASKS.findIndex((_, i) => !cv.done[i]));
      else if (d.again) { cv.done = {}; newTask(0); }
    },
    input(el) { if (!el.dataset.k) return; cv.c[el.dataset.k] = +el.value; cv.msg = null; document.querySelectorAll('#side .fb').forEach(f => f.remove()); },
  };

  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Measure reactions', 'data-mode="measure"']),
    measure, fair, design, curves,
  } });
})();
