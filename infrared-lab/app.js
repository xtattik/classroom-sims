// Infrared Lab: bond springs, reading spectra, mystery compounds, fingerprints, following a reaction.
(function () {
  'use strict';
  const M = window.IRModel, S = window.Stage;
  const { text, line, box, dot, sub, shuffle, on } = S;
  const HI = 4000, LO = 500;

  // A transmittance spectrum in a rectangle, high wavenumber on the left.
  function plot(r, parts, opts) {
    opts = opts || {};
    const ctx = S.ctx;
    const X = w => r.x + 50 + (HI - w) / (HI - LO) * (r.w - 66), Y = t => r.y + r.h - 36 - t / 100 * (r.h - 60);
    const W = x => HI - (x - r.x - 50) / (r.w - 66) * (HI - LO);
    box(r.x, r.y, r.w, r.h, 12, '#f4efe2');
    if (on('regions')) [['O–H, N–H, C–H', 3550, 2700, '#dbe7ff'], ['C≡C, C≡N', 2300, 2100, '#eadcf8'], ['C=O, C=C', 1750, 1620, '#ffe0d1'], ['fingerprint', 1500, 500, '#e4e0d4']].forEach(([n, a, b, col]) => {
      ctx.fillStyle = col; ctx.fillRect(X(a), r.y + 22, X(b) - X(a), r.h - 58); text(n, (X(a) + X(b)) / 2, r.y + r.h - 46, 11, '#4a4234');
    });
    for (let t = 0; t <= 100; t += 25) { line([[X(HI), Y(t)], [X(LO), Y(t)]], 'rgba(60,50,30,.12)', 1); text(String(t), r.x + 42, Y(t), 12, '#40382a', 'right'); }
    for (let w = 4000; w >= 500; w -= 500) { line([[X(w), Y(0)], [X(w), Y(0) + 5]], '#40382a', 1); text(String(w), X(w), Y(0) + 15, 12, '#40382a'); }
    text(opts.title || 'transmittance (%)', r.x + 12, r.y + 13, 13, '#40382a', 'left', 700);
    text('wavenumber (cm⁻¹)', r.x + r.w - 14, r.y + 13, 12, '#40382a', 'right');
    const pts = [];
    for (let px = X(HI); px <= X(LO); px += 1.2) pts.push([px, Y(M.transmittance(parts, W(px)))]);
    line(pts, opts.colour || '#1f2a33', 2.2);
    (opts.marks || []).forEach(([w, label, colour]) => {
      const y = Y(M.transmittance(parts, w));
      line([[X(w), y + 6], [X(w), y + 24]], colour, 3);
      if (label && on('labels')) text(label, X(w), Math.min(Y(2), y + 36), 13, colour, 'center', 750);
      if (on('numbers')) text(String(w), X(w), Math.min(Y(2) + 14, y + 52), 12, colour);
    });
    return { X, Y, W, r };
  }
  let hit = null, hoverX = null;
  const inside = (x, y) => hit && x >= hit.X(HI) && x <= hit.X(LO) && y >= hit.r.y && y <= hit.r.y + hit.r.h;
  const move = (x, y) => { hoverX = inside(x, y) ? x : null; };
  function cursor() {
    if (hoverX === null || !hit) return;
    line([[hoverX, hit.r.y + 22], [hoverX, hit.Y(0)]], 'rgba(21,101,192,.55)', 1.5, [5, 4]);
    if (on('numbers')) text(Math.round(hit.W(hoverX)) + ' cm⁻¹', hoverX, hit.r.y + 30, 13, '#1565c0', 'center', 750);
  }
  const table = () => `<table class="t"><tr><th>Bond</th><th>Wavenumber (cm⁻¹)</th></tr>${Object.entries(M.TABLE).map(([b, v]) => `<tr><td>${b}</td><td>${v}</td></tr>`).join('')}</table>`;

  // ---- 1. bond springs --------------------------------------------------------------------
  const sp = { bond: 'C=O', w: 3200, found: {}, predict: null, sweep: false };
  const ATOM = { 1: ['H', '#e8eef2', 17], 12: ['C', '#59636b', 30], 14: ['N', '#3f6fd6', 31], 16: ['O', '#d6483f', 32], 35.5: ['Cl', '#3fae5a', 40] };
  const near = (bond, w) => M.SPRINGS[bond].silent ? 0 : Math.exp(-(((w - M.wavenumber(bond)) / 70) ** 2));
  const springs = {
    draw(dt) {
      const b = M.SPRINGS[sp.bond], target = M.wavenumber(sp.bond);
      if (sp.sweep) {
        sp.w -= dt * 420;
        if (sp.w <= LO) { sp.w = LO; sp.sweep = false; S.render(); }
        const el = document.getElementById('wn'); if (el) { el.value = sp.w; document.getElementById('wnout').textContent = readout(); }
      }
      if (S.started && near(sp.bond, sp.w) > 0.75 && !sp.found[sp.bond]) { sp.found[sp.bond] = target; S.render(); }
      // incoming infrared wave
      const amp = near(sp.bond, sp.w), pts = [], cycles = 4 + sp.w / 500;
      for (let x = 40; x <= 300; x += 4) pts.push([x, 190 + 34 * Math.sin((x - 40) / 260 * cycles * 6.283 - S.clock * 6)]);
      line(pts, '#ff8f6b', 3);
      if (on('labels')) text('infrared light', 170, 130, 16, '#ffb59c');
      const wave2 = pts.map(([x, y]) => [x + 660, 190 + (y - 190) * (1 - 0.85 * amp)]);
      line(wave2, '#ff8f6b', 3);
      if (on('labels')) text(amp > 0.3 ? 'much of it absorbed' : 'passes straight through', 830, 130, 16, '#ffb59c');
      // the two atoms and the bond (slow, gentle motion)
      const stretch = (5 + 34 * amp) * Math.sin(S.clock * (2 + target / 700));
      const mu = [1 / b.m[0], 1 / b.m[1]], sum = mu[0] + mu[1];
      const x1 = 420 - stretch * mu[0] / sum, x2 = 580 + stretch * mu[1] / sum, y = 190;
      for (let n = 0; n < b.order; n++) {
        const oy = y + (n - (b.order - 1) / 2) * 20, zz = [[x1, oy]];
        for (let i = 1; i < 14; i++) zz.push([x1 + (x2 - x1) * i / 14, oy + (i % 2 ? 7 : -7)]);
        zz.push([x2, oy]); line(zz, '#cfe3ef', 3);
      }
      [[x1, b.m[0]], [x2, b.m[1]]].forEach(([x, m]) => { const [n, col, rad] = ATOM[m]; dot(x, y, rad, col); text(n, x, y, 18, m === 1 ? '#22303a' : '#fff', 'center', 800); });
      text(sp.bond + ' bond', 500, 60, 24, '#fff', 'center', 750);
      if (on('numbers')) text(`masses ${b.m[0]} and ${b.m[1]}, ${['single', 'double', 'triple'][b.order - 1]} bond`, 500, 92, 15, '#b9cbd8');
      // the absorption record
      const parts = sp.found;
      const r = { x: 40, y: 330, w: 920, h: 290 };
      hit = plot(r, [], { title: 'Where the bonds you have tested absorb' });
      Object.entries(parts).forEach(([bond, w]) => {
        const px = hit.X(w); line([[px, hit.Y(97)], [px, hit.Y(35)]], bond === sp.bond ? '#c0392b' : '#1f2a33', 4);
        text(bond, px, hit.Y(Object.keys(parts).indexOf(bond) % 2 ? 24 : 12), 13, '#1f2a33', 'center', 750);
      });
      line([[hit.X(sp.w), r.y + 26], [hit.X(sp.w), hit.Y(0)]], '#e2553a', 2, [5, 4]);
    },
    side() {
      const found = sp.found[sp.bond], silent = M.SPRINGS[sp.bond].silent;
      return `<h2>Bond springs</h2>
        <div class="chips">${Object.keys(M.SPRINGS).map(k => `<button type="button" class="chip" data-bond="${k}" aria-pressed="${k === sp.bond}">${k}${sp.found[k] ? ' ✓' : ''}</button>`).join('')}</div>
        <p class="small">A bond absorbs infrared light that matches its own vibration. Tune the light, or sweep it, and watch the bond.</p>
        <h3>Predict: which vibrates faster (higher wavenumber)?</h3>
        <div class="seg">${[['strong', 'A stronger bond'], ['weak', 'A weaker bond']].map(([k, t]) => `<button type="button" data-predict="${k}" aria-pressed="${sp.predict === k}">${t}</button>`).join('')}</div>
        ${sp.predict ? `<div class="fb ${sp.predict === 'strong' ? 'good' : 'info'}">Test it: compare C–C, C=C and C≡C. Then compare C–H with C–C to see what a light atom does.</div>` : ''}
        <div class="field"><label for="wn">Light</label><input id="wn" type="range" min="${LO}" max="${HI}" step="5" value="${sp.w}"></div>
        <p class="small" id="wnout">${readout()}</p>
        <div class="row"><button type="button" class="btn" data-sweep="1">Sweep from 4000</button></div>
        ${found ? `<div class="fb good">${sp.bond} absorbs near <b>${found} cm⁻¹</b>. ${sp.bond === 'O–H' ? 'In liquids, hydrogen bonding drags O–H lower and smears it into a broad band.' : ''}</div>` : ''}
        ${silent ? `<div class="fb info">Sweep all you like: <b>N≡N absorbs nothing</b>. A vibration only absorbs infrared if it changes the molecule’s dipole, and two identical atoms have none. That is why N₂ and O₂ are not greenhouse gases.</div>` : ''}`;
    },
    click(d) {
      if (d.bond) { sp.bond = d.bond; sp.sweep = false; }
      if (d.predict) sp.predict = d.predict;
      if (d.sweep) { sp.w = HI; sp.sweep = true; }
    },
    input(el) { sp.w = +el.value; sp.sweep = false; document.getElementById('wnout').textContent = readout(); },
    move,
  };
  const readout = () => on('numbers') ? `${Math.round(sp.w)} cm⁻¹` : 'Drag to change the light’s wavenumber (higher to the left on the chart).';

  // ---- 2. read a spectrum -----------------------------------------------------------------
  const rd = { i: 0, got: {}, band: null, msg: '', good: false, finished: false };
  const readKey = () => M.READ[rd.i];
  const read = {
    draw() {
      const k = readKey(), done = Object.keys(rd.got).length === M.bonds(k).length;
      text(done ? `${M.get(k).name}, ${sub(M.get(k).formula)}` : `Spectrum ${rd.i + 1}`, 30, 40, 26, '#fff', 'left', 750);
      const marks = Object.entries(rd.got).map(([bond, w]) => [w, bond, '#2b8a3e']);
      if (rd.band) marks.push([rd.band[0], '?', '#c0392b']);
      hit = plot({ x: 40, y: 80, w: 920, h: 540 }, [[k, 1]], { marks }); cursor();
    },
    side() {
      const k = readKey(), c = M.get(k), all = M.bonds(k), done = Object.keys(rd.got).length === all.length;
      if (rd.finished) return S.finished('you have read every spectrum', 'You can now name the common bonds from their dips.');
      return `<h2>Read a spectrum</h2><p class="small">A dip is light that was absorbed. <b>Click a dip</b> on the left part of the spectrum, then use the table to name the bond. Found ${Object.keys(rd.got).length} of ${all.length} bond types.</p>
        ${rd.band && !done ? `<div class="chips">${Object.keys(M.TABLE).map(b => `<button type="button" class="chip" data-bond="${b}">${b}</button>`).join('')}</div>` : ''}
        ${rd.msg ? `<div class="fb ${rd.good ? 'good' : 'bad'}">${rd.msg}</div>` : ''}
        ${done ? `<div class="fb good">All found. This is <b>${c.name}</b>, ${/^[aeiou]/.test(c.group) ? 'an' : 'a'} ${c.group}.</div>` : ''}
        ${table()}<div class="row"><button type="button" class="btn ${done ? '' : 'ghost'}" data-next="1">${rd.i === M.READ.length - 1 ? 'Finish' : 'Next spectrum'}</button></div>`;
    },
    press(x, y) {
      if (!inside(x, y)) return;
      const b = M.bandAt(readKey(), hit.W(x));
      rd.band = null; rd.good = false;
      if (!b) rd.msg = 'Nothing is absorbed there. Click a dip.';
      else if (!b[3]) rd.msg = 'That one is not in the table. Dips like it are mostly used as a fingerprint (activity 4).';
      else { rd.band = b; rd.msg = ''; }
    },
    click(d) {
      if (d.next && rd.i === M.READ.length - 1) rd.finished = true;
      else if (d.next) Object.assign(rd, { i: rd.i + 1, got: {}, band: null, msg: '' });
      if (d.again) Object.assign(rd, { i: 0, got: {}, band: null, msg: '', finished: false });
      if (d.bond && rd.band) {
        rd.good = d.bond === rd.band[3];
        if (rd.good) { rd.got[d.bond] = rd.band[0]; rd.msg = `Yes: ${d.bond}.` + (Object.keys(rd.got).length < M.bonds(readKey()).length ? ' <b>Now click another dip.</b>' : ''); rd.band = null; }
        else rd.msg = `Check the position (about ${Math.round(rd.band[0] / 50) * 50} cm⁻¹) and the shape against the table.`;
      }
    },
    move,
  };

  // ---- 3. mystery compounds ---------------------------------------------------------------
  const my = { order: shuffle(M.MYSTERIES.map((_, i) => i)), n: 0, opts: [], clue: null, choice: null, done: false, msg: '', score: 0, tried: 0, first: true };
  const mys = () => M.MYSTERIES[my.order[my.n]];
  function newMystery(step) {
    my.n = (my.n + step) % my.order.length;
    Object.assign(my, { opts: shuffle(mys().options), clue: null, choice: null, done: false, msg: '', first: true });
  }
  newMystery(0);
  const mystery = {
    draw() {
      const m = mys(), c = M.get(m.key);
      text(my.done ? `${c.name}, ${sub(c.formula)}` : 'Mystery compound ' + String.fromCharCode(65 + my.n), 30, 40, 26, '#fff', 'left', 750);
      const marks = my.clue ? [[my.clue, 'evidence', '#7a2e8a']] : [];
      if (my.done) m.at.forEach(w => marks.push([w, M.bandAt(m.key, w)[3] || '', '#2b8a3e']));
      hit = plot({ x: 40, y: 80, w: 920, h: 540 }, [[m.key, 1]], { marks }); cursor();
    },
    side() {
      if (my.finished) return S.finished('all the mystery compounds are solved', `Right first time: ${my.score} of ${my.tried}.`);
      return `<h2>Mystery compounds</h2><h3>1. Click the dip that gives it away</h3><p class="small">${my.clue ? 'Evidence picked' + (on('numbers') ? ` at ${my.clue} cm⁻¹` : '') + '.' : 'Nothing picked yet.'}</p>
        <h3>2. Name it</h3><div class="chips">${my.opts.map(k => `<button type="button" class="chip" data-name="${k}" aria-pressed="${my.choice === k}" ${my.done ? 'disabled' : ''}>${M.get(k).name}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-check="1" ${my.clue && my.choice && !my.done ? '' : 'disabled'}>Check</button><button type="button" class="btn ghost" data-next="1">${my.n === my.order.length - 1 ? 'Finish' : 'Next compound'}</button></div>
        ${my.msg ? `<div class="fb ${my.done ? 'good' : 'bad'}">${my.msg}</div>` : ''}
        <p class="small muted">Right first time: ${my.score} of ${my.tried}</p>${table()}`;
    },
    press(x, y) {
      if (my.done || !inside(x, y)) return;
      const b = M.bandAt(mys().key, hit.W(x));
      if (b) { my.clue = b[0]; my.msg = ''; }
    },
    click(d) {
      if (d.name) { my.choice = d.name; my.msg = ''; }
      if (d.next && my.n === my.order.length - 1) my.finished = true;
      else if (d.next) newMystery(1);
      if (d.again) { Object.assign(my, { n: 0, score: 0, tried: 0, finished: false, order: shuffle(my.order) }); newMystery(0); }
      if (d.check) {
        const m = mys();
        if (my.first) my.tried++;
        if (my.choice === m.key && m.at.includes(my.clue)) { if (my.first) my.score++; my.done = true; my.msg = `Correct: <b>${M.get(m.key).name}</b>. ${m.why}`; }
        else if (my.choice === m.key) my.msg = 'Right name, but that dip does not rule out the other choices. Which band would only your answer have?';
        else my.msg = `Not yet. List the bonds ${M.get(my.choice).name.toLowerCase()} has. Does the spectrum show exactly those?`;
        my.first = false;
      }
    },
    move,
  };

  // ---- 4. fingerprints --------------------------------------------------------------------
  const pr = { i: 0, key: null, show: null, msg: '', done: false };
  const group = () => M.PRINTS[pr.i];
  function newPrint(i) { pr.i = i % M.PRINTS.length; Object.assign(pr, { key: shuffle(M.PRINTS[pr.i])[0], show: M.PRINTS[pr.i][0], msg: '', done: false }); }
  newPrint(0);
  const print = {
    draw() {
      hit = plot({ x: 40, y: 18, w: 920, h: 296 }, [[pr.key, 1]], { title: 'Unknown sample' }); cursor();
      plot({ x: 40, y: 328, w: 920, h: 296 }, [[pr.show, 1]], { title: 'Library: ' + M.get(pr.show).name, colour: '#1565c0' });
      if (hoverX !== null) line([[hoverX, 350], [hoverX, 588]], 'rgba(21,101,192,.55)', 1.5, [5, 4]);
    },
    side() {
      if (pr.finished) return S.finished('every unknown is matched', 'You used the fingerprint region the way a laboratory’s library search does.');
      return `<h2>Fingerprints</h2><p class="small">These compounds share the same kinds of bond, so the table cannot separate them. Below about 1500 cm⁻¹ each has its own pattern. Compare the unknown with each library spectrum.</p>
        <h3>Show from the library</h3><div class="chips">${group().map(k => `<button type="button" class="chip" data-show="${k}" aria-pressed="${pr.show === k}">${M.get(k).name}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-match="1" ${pr.done ? 'disabled' : ''}>The unknown matches this one</button><button type="button" class="btn ghost" data-next="1">${pr.i === M.PRINTS.length - 1 ? 'Finish' : 'Next set'}</button></div>
        ${pr.msg ? `<div class="fb ${pr.done ? 'good' : 'bad'}">${pr.msg}</div>` : ''}`;
    },
    click(d) {
      if (d.show) { pr.show = d.show; if (!pr.done) pr.msg = ''; }
      if (d.next && pr.i === M.PRINTS.length - 1) pr.finished = true;
      else if (d.next) newPrint(pr.i + 1);
      if (d.again) { pr.finished = false; newPrint(0); }
      if (d.match) {
        pr.done = pr.show === pr.key;
        pr.msg = pr.done ? `Match: the unknown is <b>${M.get(pr.key).name}</b>. Laboratories do this by computer, against libraries of thousands of spectra.` : 'Look again below 1500 cm⁻¹. Every dip should be there, in the same place.';
      }
    },
    move,
  };

  // ---- 5. follow a reaction ---------------------------------------------------------------
  const rx = { method: null, t: 8, run: null, product: null, finished: null };
  const react = {
    draw(dt) {
      text('Ethanol heated with acidified potassium dichromate', 30, 30, 21, '#fff', 'left', 750);
      // flask: colour moves from orange to green as dichromate is used up
      const p = rx.run ? M.reaction(rx.run.method, rx.run.shown) : [['ethanol', 1]];
      const used = rx.run ? (rx.run.method === 'distil' ? Math.min(1, rx.run.shown / 4) : 1 - p[0][1]) : 0;
      const col = `rgb(${Math.round(232 - 170 * used)},${Math.round(130 + 30 * used)},${Math.round(40 + 90 * used)})`;
      dot(130, 190, 62, '#2a4057'); const ctx = S.ctx; ctx.save(); ctx.beginPath(); ctx.arc(130, 190, 56, 0, 7); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(70, 180, 120, 80); ctx.restore();
      box(116, 70, 28, 70, 4, '#2a4057');
      if (rx.method === 'reflux') { box(104, 56, 52, 80, 8, 'rgba(120,180,255,.35)'); if (on('labels')) text('condenser: vapour returns', 250, 90, 14, '#cfe3ef', 'left'); }
      if (rx.method === 'distil') { line([[130, 72], [280, 120]], '#2a4057', 14); box(272, 130, 40, 60, 6, '#2a4057'); if (on('labels')) text('product distils off as it forms', 330, 120, 14, '#cfe3ef', 'left'); }
      if (rx.run && rx.run.shown < rx.run.t) { rx.run.shown = Math.min(rx.run.t, rx.run.shown + dt * Math.max(3, rx.run.t / 3)); if (rx.run.shown >= rx.run.t) S.render(); }
      if (rx.run && S.started && on('numbers')) text(`${rx.run.shown.toFixed(0)} min`, 130, 280, 18, '#fff');
      hit = plot({ x: 40, y: 310, w: 920, h: 312 }, p, { title: !rx.run ? 'Starting material: ethanol' : rx.run.method === 'distil' ? 'Spectrum of the distillate' : 'Spectrum of the flask contents' }); cursor();
    },
    side() {
      const run = rx.run, ready = run && run.shown >= run.t;
      let body = `<p class="small">A primary alcohol can be oxidised to an aldehyde, then to a carboxylic acid. Choose how to run it, then use the spectrum to work out what you made.</p>
        <div class="seg">${[['distil', 'Distil'], ['reflux', 'Reflux']].map(([k, t]) => `<button type="button" data-method="${k}" aria-pressed="${rx.method === k}">${t}</button>`).join('')}</div>
        <div class="field"><label for="mins">Heat for</label><input id="mins" type="range" min="2" max="30" step="1" value="${rx.t}"><b id="minout">${rx.t} min</b></div>
        <div class="row"><button type="button" class="btn" data-run="1" ${rx.method ? '' : 'disabled'}>Run it</button></div>`;
      if (ready) {
        body += `<h3>What is the main thing in this spectrum?</h3><div class="chips">${['ethanol', 'ethanal', 'ethanoic'].map(k => `<button type="button" class="chip" data-product="${k}" aria-pressed="${rx.product === k}">${M.get(k).name}</button>`).join('')}</div>`;
        if (rx.product) {
          const right = rx.product === M.mainPart(M.reaction(run.method, run.t));
          body += `<div class="fb ${right ? 'good' : 'bad'}">${right ? 'Yes.' : 'Check for a C=O band, then for an O–H: none, broad, or very broad?'}</div>`;
          if (right && run.method === 'reflux') {
            const left = M.reaction('reflux', run.t), done = left[0][1] + left[1][1] < 0.05;
            body += `<h3>Has the reaction gone to completion?</h3><div class="seg">${[['yes', 'Yes'], ['no', 'No']].map(([k, t]) => `<button type="button" data-finished="${k}" aria-pressed="${rx.finished === k}">${t}</button>`).join('')}</div>`;
            if (rx.finished) body += `<div class="fb ${(rx.finished === 'yes') === done ? 'good' : 'bad'}">${done ? 'Under 5% of the earlier compounds is left, so it is essentially complete. The narrow C–O band of ethanol at 1048 has gone.' : 'Look near 1048 cm⁻¹: ethanol’s C–O band is still there, so starting material remains. Heat for longer.'}</div>`;
          }
          if (right && run.method === 'distil') body += `<p class="small">Ethanal boils at 21 °C, so it leaves before it can be oxidised again. To make the acid, keep the vapour in the flask.</p>`;
        }
      }
      return `<h2>Follow a reaction</h2>${body}`;
    },
    click(d) {
      if (d.method) Object.assign(rx, { method: d.method, run: null, product: null, finished: null });
      if (d.run) Object.assign(rx, { run: { method: rx.method, t: rx.t, shown: 0 }, product: null, finished: null });
      if (d.product) rx.product = d.product;
      if (d.finished) rx.finished = d.finished;
    },
    input(el) { rx.t = +el.value; document.getElementById('minout').textContent = rx.t + ' min'; },
    move,
  };

  const L = window.IRLessons, H = window.Lesson.withHelp;
  S.start({ modes: { start: window.Lesson.tab(L.intro, ['Try the bond springs', 'data-mode="springs"']), springs: H(springs, L.springs), read: H(read, L.read), mystery: H(mystery, L.mystery), print: H(print, L.print), react: H(react, L.react) } });
})();
