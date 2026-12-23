// Activity 1: the four wave types (ground motion, a race between them, and how strong the shaking is).
(function () {
  'use strict';
  const M = window.QuakeModel, L = window.Lab, ctx = L.ctx;

  // ---- how the ground moves -------------------------------------------------------------
  const motion = { type: 'P', t: 0, slow: false, quiz: null, answer: null, score: [0, 0] };
  const NX = 26, NY = 4, NZ = 7;
  const AIM = { x: 0.62, y: 0, z: 0 }; // the bit of ground that is followed
  function project(x, y, z) { return [60 + x * 650 + y * 125, 278 - y * 125 + z * 270]; }
  function moved(x, y, z) {
    const d = M.groundMotion(motion.type, x, z, motion.t);
    return project(x + d.dx, y + d.dy, z - d.dz);
  }
  function mesh(points, colour, width) { L.line(points, colour, width || 1.2); }
  function drawBlock() {
    const front = [], top = [];
    for (let i = 0; i <= NX; i++) front.push(moved(i / NX, 0, 0));
    for (let i = NX; i >= 0; i--) front.push(moved(i / NX, 0, 1));
    L.poly(front, '#4a3426');
    for (let i = 0; i <= NX; i++) top.push(moved(i / NX, 0, 0));
    for (let i = NX; i >= 0; i--) top.push(moved(i / NX, 1, 0));
    L.poly(top, '#3f6b3c');
    for (let k = 0; k <= NZ; k++) { const row = []; for (let i = 0; i <= NX; i++) row.push(moved(i / NX, 0, k / NZ)); mesh(row, 'rgba(255,222,180,.6)'); }
    for (let i = 0; i <= NX; i++) { const col = []; for (let k = 0; k <= NZ; k++) col.push(moved(i / NX, 0, k / NZ)); mesh(col, 'rgba(255,222,180,.6)'); }
    for (let j = 0; j <= NY; j++) { const row = []; for (let i = 0; i <= NX; i++) row.push(moved(i / NX, j / NY, 0)); mesh(row, 'rgba(200,240,170,.65)'); }
    for (let i = 0; i <= NX; i++) mesh([moved(i / NX, 0, 0), moved(i / NX, 1, 0)], 'rgba(200,240,170,.45)');
    // a small house riding on the ground
    const h = moved(0.82, 0.45, 0), lean = (moved(0.86, 0.45, 0)[1] - moved(0.78, 0.45, 0)[1]);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(Math.atan2(lean, 0.08 * 650));
    ctx.fillStyle = '#e8d3b0'; ctx.fillRect(-22, -32, 44, 32);
    L.poly([[-28, -32], [0, -54], [28, -32]], '#b9533f');
    ctx.fillStyle = '#4a3426'; ctx.fillRect(-7, -18, 14, 18);
    ctx.restore();
  }
  function drawMotion(dt) {
    motion.t += dt * (motion.slow ? 0.4 : 1);
    if (motion.t > 60) motion.t = 30;
    const w = M.WAVES[motion.type], hidden = motion.quiz !== null && motion.answer === null;
    L.text(hidden ? 'Mystery wave' : w.name + ': ' + w.long, 30, 36, 26, hidden ? '#fff' : w.colour, 'left', 750);
    drawBlock();
    // the followed bit of ground and the path it has traced
    const path = [];
    for (let i = 0; i <= 60; i++) {
      const t = motion.t - i * 0.02, d = M.groundMotion(motion.type, AIM.x, 0, t);
      path.push(project(AIM.x + d.dx, AIM.y + d.dy, -d.dz));
    }
    L.line(path, '#ffffff', 2.5);
    const dot = path[0];
    ctx.beginPath(); ctx.arc(dot[0], dot[1], 8, 0, 7); ctx.fillStyle = '#ff5d73'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    // zoomed view of that dot
    ctx.fillStyle = '#0c1a28'; L.rr(845, 40, 145, 175, 14); ctx.fill();
    L.text('Red dot, zoomed', 917, 58, 14, '#cfe3ef');
    const zoom = path.map(p => [917 + (p[0] - project(AIM.x, 0, 0)[0]) * 1.9, 135 + (p[1] - project(AIM.x, 0, 0)[1]) * 1.9]);
    L.line(zoom, '#9fd8ff', 2);
    ctx.beginPath(); ctx.arc(zoom[0][0], zoom[0][1], 7, 0, 7); ctx.fillStyle = '#ff5d73'; ctx.fill();
    L.line([[90, 594], [320, 594]], '#ffd166', 4); L.poly([[336, 594], [316, 584], [316, 604]], '#ffd166');
    L.text('Wave travels this way', 352, 594, 18, '#ffd166', 'left');
    if (L.on('labels')) { L.text('ground surface', 470, 118, 15, '#cfe3ef'); L.text('underground', 18, 430, 15, '#cfe3ef', 'left'); }
    if (L.on('numbers') && !hidden) L.text(`about ${w.v} km/s in surface rock`, 975, 594, 19, '#fff', 'right');
  }
  function motionSide() {
    const q = motion.quiz !== null, w = M.WAVES[motion.type];
    const chips = M.ORDER.map(k => `<button type="button" class="chip" data-wave="${k}" aria-pressed="${!q && motion.type === k}"><span class="dot" style="background:${M.WAVES[k].colour}"></span>${M.WAVES[k].name}</button>`).join('');
    let body;
    if (!q) {
      body = `<div class="chips">${chips}</div>
        <p><b>${w.family}.</b> ${w.motion}</p>
        <table class="t"><tr><th>Speed</th><td>${L.on('numbers') ? w.v + ' km/s' : ['', 'Fastest', 'Second', 'Third', 'Slowest'][M.ORDER.indexOf(motion.type) + 1]}</td></tr>
        <tr><th>Travels through</th><td>${w.travels}</td></tr><tr><th>Damage</th><td>${w.damage}</td></tr></table>
        <p class="small muted">Watch the red dot: its white trail shows how one bit of ground moves.</p>
        <div class="row"><button type="button" class="btn" data-quiz="start">Test yourself: name that wave</button></div>`;
    } else {
      body = `<h3>Which wave is moving the ground?</h3><div class="chips">${M.ORDER.map(k => `<button type="button" class="chip" data-guess="${k}" ${motion.answer ? 'disabled' : ''} aria-pressed="${motion.answer === k}">${M.WAVES[k].name}</button>`).join('')}</div>`;
      if (motion.answer) body += `<div class="fb ${motion.answer === motion.type ? 'good' : 'bad'}">${motion.answer === motion.type ? 'Correct.' : 'Not this time.'} It is the <b>${w.name}</b>. ${w.motion}</div><div class="row"><button type="button" class="btn" data-quiz="start">Next mystery wave</button></div>`;
      body += `<p class="small muted">Score: ${motion.score[0]} of ${motion.score[1]}</p><div class="row"><button type="button" class="btn ghost" data-quiz="stop">Back to exploring</button></div>`;
    }
    return `<h2>How the ground moves</h2>${body}<div class="row"><button type="button" class="btn ghost" data-slow="1">${motion.slow ? 'Normal speed' : 'Slow motion'}</button><button type="button" class="btn ghost" data-restart="1">Send the wave again</button></div>`;
  }
  L.register('motion', {
    draw: drawMotion, side: motionSide,
    act(b) {
      const d = b.dataset;
      if (d.wave) { motion.type = d.wave; motion.t = 0; }
      if (d.slow) motion.slow = !motion.slow;
      if (d.restart) motion.t = 0;
      if (d.quiz === 'start') {
        let next; do next = M.ORDER[Math.floor(Math.random() * 4)]; while (motion.quiz !== null && next === motion.type);
        motion.quiz = 1; motion.type = next; motion.answer = null; motion.t = 0;
      }
      if (d.quiz === 'stop') motion.quiz = null;
      if (d.guess) { motion.answer = d.guess; motion.score[1]++; if (d.guess === motion.type) motion.score[0]++; }
    },
  });

  // ---- wave race -------------------------------------------------------------------------
  const race = { km: 600, order: [], t: null, speed: 1 };
  const PEAK = { P: 8, S: 18, L: 30, R: 34 }, LASTS = { P: 14, S: 24, L: 34, R: 46 };
  function trace(k, t, at) {
    const u = t - at; if (u < 0) return 0;
    return PEAK[k] * Math.min(1, u / 4) * Math.exp(-u / LASTS[k]) * Math.sin(u * (k === 'P' ? 1.9 : k === 'S' ? 1.3 : 0.8));
  }
  function drawRace(dt) {
    const end = M.arrival(race.km, 'R') + 80;
    if (race.t !== null && race.t < end) { race.t = Math.min(end, race.t + dt * end / 14); if (race.t >= end) L.render(); }
    const t = race.t || 0;
    L.text('Earthquake', 60, 34, 18, '#ff8c69', 'center');
    L.text(`Seismometer, ${race.km} km away`, 940, 34, 18, '#9fd8ff', 'right');
    M.ORDER.forEach((k, i) => {
      const y = 80 + i * 62, w = M.WAVES[k];
      L.line([[60, y], [940, y]], 'rgba(255,255,255,.18)', 2);
      L.text(w.name, 60, y - 20, 16, w.colour, 'left');
      const x = 60 + 880 * Math.min(1, t * w.v / race.km);
      ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fillStyle = w.colour; ctx.fill();
      const at = M.arrival(race.km, k);
      if (race.t !== null && t >= at && L.on('numbers')) L.text(`arrived at ${at.toFixed(0)} s`, 930, y - 20, 16, w.colour, 'right');
    });
    ctx.fillStyle = '#f4efe2'; L.rr(40, 330, 920, 270, 12); ctx.fill();
    L.text('Seismogram: what the seismometer draws', 60, 352, 16, '#40382a', 'left');
    const points = [], span = end;
    for (let px = 0; px <= 880; px++) {
      const s = px / 880 * span; if (s > t) break;
      let y = Math.sin(px * 1.7) * 1.2;
      M.ORDER.forEach(k => { y += trace(k, s, M.arrival(race.km, k)); });
      points.push([60 + px, 475 + y * 1.5]);
    }
    if (points.length > 1) L.line(points, '#1f2a33', 1.6);
    L.line([[60, 575], [940, 575]], '#6b6150', 1);
    const step = span > 500 ? 100 : span > 200 ? 50 : 20;
    for (let s = 0; s <= span; s += step) { const x = 60 + 880 * s / span; L.line([[x, 575], [x, 581]], '#6b6150', 1); L.text(s + ' s', x, 590, 13, '#40382a'); }
    if (L.on('labels') && race.t !== null) M.ORDER.forEach((k, i) => {
      const at = M.arrival(race.km, k); if (t < at) return;
      const x = 60 + 880 * at / span;
      L.line([[x, 368 + (i % 2) * 18], [x, 560]], M.WAVES[k].colour, 2, [4, 4]);
      L.text(k, x, 376 + (i % 2) * 18 - 4, 17, '#1f2a33', 'left', 800);
    });
  }
  function raceSide() {
    const done = race.t !== null && race.t >= M.arrival(race.km, 'R') + 79;
    const ready = race.order.length === 4;
    const right = ready && race.order.every((k, i) => k === M.ORDER[i]);
    let fb = '';
    if (done) fb = `<div class="fb ${right ? 'good' : 'bad'}">${right ? 'Your order was right.' : 'The order was P, then S, then Love, then Rayleigh.'} The waves leave together but the gap between them grows the further they travel.</div>
      <p class="small">The first wiggle (P) is small. The big ones arrive later: that gap can give a few seconds of warning.</p>
      ${L.on('numbers') ? `<table class="t"><tr><th>Wave</th><th>Time = distance ÷ speed</th></tr>${M.ORDER.map(k => `<tr><td>${k}</td><td>${race.km} ÷ ${M.WAVES[k].v} = ${M.arrival(race.km, k).toFixed(0)} s</td></tr>`).join('')}</table>` : ''}`;
    return `<h2>Wave race</h2><p>Predict first: tap the waves in the order you think they will arrive.</p>
      <div class="chips">${M.ORDER.map(k => `<button type="button" class="chip" data-pick="${k}" ${race.order.includes(k) || race.t !== null ? 'disabled' : ''}><span class="dot" style="background:${M.WAVES[k].colour}"></span>${M.WAVES[k].name}${race.order.includes(k) ? ' (' + (race.order.indexOf(k) + 1) + ')' : ''}</button>`).join('')}</div>
      <div class="field"><label for="km">Distance</label><input id="km" type="range" min="100" max="2000" step="100" value="${race.km}"><b id="kmOut">${race.km} km</b></div>
      <div class="row"><button type="button" class="btn" data-go="1" ${ready ? '' : 'disabled'}>${race.t === null ? 'Start the earthquake' : 'Run it again'}</button><button type="button" class="btn ghost" data-reset="1">New prediction</button></div>${fb}`;
  }
  L.register('race', {
    draw: drawRace, side: raceSide,
    act(b) {
      if (b.dataset.pick) race.order.push(b.dataset.pick);
      if (b.dataset.go) race.t = 0;
      if (b.dataset.reset) { race.order = []; race.t = null; }
    },
    slide(el) { if (el.id === 'km') { race.km = +el.value; race.t = null; L.$('kmOut').textContent = race.km + ' km'; } },
    change() { L.render(); },
  });

  // ---- how bad is the shaking? ------------------------------------------------------------
  const sh = { mag: 6, km: 40, depth: 10, ground: 'soil', t: 0 };
  const BUILDINGS = [['Mud brick', 5.8], ['Brick', 6.6], ['Timber frame', 7.6], ['Engineered concrete', 8.8]];
  const stateOf = (i, limit) => (i < limit ? 0 : i < limit + 1.1 ? 1 : i < limit + 2.2 ? 2 : 3);
  function drawShaking(dt) {
    sh.t += dt;
    const i = M.intensity(sh.mag, sh.km, sh.depth, sh.ground), d = M.describe(i);
    const amp = Math.max(0, i - 2) * 1.1;
    L.text('Shaking intensity', 40, 40, 20, '#cfe3ef', 'left');
    L.text(d.roman, 40, 92, 56, i < 5 ? '#8fe3a0' : i < 7 ? '#ffd166' : '#ff8c69', 'left', 800);
    L.text(d.text, 200, 92, 19, '#fff', 'left', 500);
    const groundY = 420;
    ctx.fillStyle = sh.ground === 'rock' ? '#59626c' : sh.ground === 'soil' ? '#5d4632' : '#8a7350';
    ctx.fillRect(0, groundY, 1000, 220);
    BUILDINGS.forEach(([name, limit], n) => {
      const x = 70 + n * 235, state = stateOf(i, limit), dx = state === 3 ? 0 : Math.sin(sh.t * 9 + n) * amp;
      const sink = M.liquefies(i, sh.ground) ? (n % 2 ? 7 : -6) : 0;
      ctx.save(); ctx.translate(x + 70 + dx, groundY + Math.abs(sink)); ctx.rotate(sink * Math.PI / 400);
      const colour = ['#b98a5a', '#b4533f', '#c9a36b', '#9fb0bd'][n];
      if (state === 3) {
        for (let k = 0; k < 26; k++) { ctx.fillStyle = colour; ctx.fillRect(-72 + (k * 37) % 130, -8 - (k * 13) % 34, 26, 13); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.strokeRect(-72 + (k * 37) % 130, -8 - (k * 13) % 34, 26, 13); }
      } else {
        const h = n === 3 ? 170 : 110;
        ctx.fillStyle = colour; ctx.fillRect(-60, -h, 120, h);
        L.poly([[-68, -h], [0, -h - (n === 3 ? 12 : 45)], [68, -h]], n === 3 ? '#6c7d8a' : '#7c4a36');
        ctx.fillStyle = '#20303f';
        for (let r = 0; r < (n === 3 ? 4 : 2); r++) for (let c = 0; c < 3; c++) ctx.fillRect(-46 + c * 34, -h + 16 + r * 38, 20, 22);
        if (state >= 1) L.line([[-50, 0], [-30, -35], [-42, -55], [-15, -85]], '#1b1208', 2.5);
        if (state >= 2) { L.line([[58, -h + 10], [20, -h + 50], [38, -60], [8, -25]], '#1b1208', 4); L.poly([[60, -h], [28, -h], [60, -h + 38]], '#0e1b2a'); }
      }
      ctx.restore();
      if (L.on('labels')) {
        L.text(name, x + 70, 490, 17, '#fff');
        L.text(M.VERDICTS[state], x + 70, 516, 16, ['#8fe3a0', '#ffd166', '#ffb27d', '#ff8c8c'][state]);
      }
    });
    if (M.liquefies(i, sh.ground)) L.text('Liquefaction: shaken wet sand behaves like a liquid, so buildings sink and tilt', 500, 570, 18, '#ffd166');
    if (L.on('numbers')) L.text(`Magnitude ${sh.mag.toFixed(1)}  ·  ${sh.km} km away  ·  ${sh.depth} km deep`, 500, 610, 17, '#cfe3ef');
  }
  const slider = (id, label, min, max, step, value, unit) => `<div class="field"><label for="${id}" style="width:7.5em">${label}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><b id="${id}Out">${value}${unit}</b></div>`;
  L.register('shaking', {
    draw: drawShaking,
    side: () => `<h2>How bad is it?</h2><p>The waves are the same types every time. How much they damage depends on these four things.</p>
      ${slider('mag', 'Magnitude', 3, 9, 0.5, sh.mag, '')}${slider('dist', 'Distance', 5, 500, 5, sh.km, ' km')}${slider('depth', 'Depth', 5, 100, 5, sh.depth, ' km')}
      <div class="seg">${Object.entries(M.GROUND).map(([k, g]) => `<button type="button" data-ground="${k}" aria-pressed="${sh.ground === k}">${g.name}</button>`).join('')}</div>
      <h3>Investigate</h3><ol class="small"><li>Find two different earthquakes that give the same intensity.</li><li>Keep the earthquake the same and change only the ground. What happens?</li><li>Why can a shallow magnitude 6 do more damage than a deep magnitude 7?</li></ol>
      <p class="small muted"><b>Magnitude</b> measures the energy released at the source (one number per earthquake). <b>Intensity</b> (Roman numerals) measures the shaking at one place. Each magnitude step is about 32 times more energy. This is a rough estimate.</p>`,
    slide(el) {
      const key = el.id === 'dist' ? 'km' : el.id; sh[key] = +el.value;
      L.$(el.id + 'Out').textContent = el.value + (el.id === 'mag' ? '' : ' km');
    },
    act(b) { if (b.dataset.ground) sh.ground = b.dataset.ground; },
  });
})();
