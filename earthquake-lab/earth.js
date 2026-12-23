// Activity 3: speed tests in materials, finding an epicentre from three stations, and seeing inside the Earth.
(function () {
  'use strict';
  const M = window.QuakeModel, L = window.Lab, ctx = L.ctx;
  const BLUE = '#6cc4ff', GOLD = '#ffd166';

  // ---- 3a. speed tests -------------------------------------------------------------------
  const sp = { mat: 'water', wave: 'P', t: null, shown: false, ans: '', mark: null, rows: [], quiz: null };
  const key = () => sp.mat + sp.wave;
  function drawSpeed(dt) {
    const m = M.MATERIALS[sp.mat], ms = M.travelMs(sp.mat, sp.wave);
    // the slowest pulse (air, 88 ms) takes about 6 s on screen
    if (sp.t !== null && !sp.shown) {
      sp.t += dt * 15;
      if (sp.t >= (ms === null ? 15 : ms)) { sp.shown = true; L.render(); }
    }
    L.text(`${m.name} (${m.state})`, 40, 40, 26, '#fff', 'left', 750);
    if (L.on('numbers')) L.text(`density ${m.density} g/cm³`, 960, 40, 18, '#cfe3ef', 'right');
    const x0 = 80, x1 = 920, y = 220;
    ctx.fillStyle = m.colour; ctx.globalAlpha = sp.mat === 'air' ? 0.25 : 0.85; L.rr(x0 - 30, y - 60, x1 - x0 + 60, 120, 16); ctx.fill(); ctx.globalAlpha = 1;
    const front = sp.t === null ? -1 : ms === null ? Math.min(0.06, sp.t / 150) : Math.min(1.08, sp.t / ms);
    for (let i = 0; i <= 84; i++) for (let j = 0; j < 5; j++) {
      const f = i / 84, gap = front - f;
      const wiggle = gap > 0 && gap < 0.12 ? Math.sin(gap / 0.12 * Math.PI * 2) * 9 : 0;
      ctx.beginPath(); ctx.arc(x0 + f * (x1 - x0) + (sp.wave === 'P' ? wiggle : 0), y - 40 + j * 20 + (sp.wave === 'S' ? wiggle * 1.6 : 0), 3.4, 0, 7);
      ctx.fillStyle = 'rgba(10,20,30,.75)'; ctx.fill();
    }
    L.poly([[x0 - 56, y - 50], [x0 - 30, y - 30], [x0 - 30, y + 30], [x0 - 56, y + 50]], '#ff8c69');
    [x0, x1].forEach((x, i) => { L.line([[x, y - 100], [x, y - 60]], '#fff', 4); L.text(`Sensor ${i + 1}`, x, y - 116, 16, '#fff'); });
    L.line([[x0, y + 90], [x1, y + 90]], '#cfe3ef', 2); L.line([[x0, y + 80], [x0, y + 100]], '#cfe3ef', 2); L.line([[x1, y + 80], [x1, y + 100]], '#cfe3ef', 2);
    L.text(`${M.BAR_M} m between the sensors`, 500, y + 112, 18, '#cfe3ef');
    ctx.fillStyle = '#0c1f18'; L.rr(330, 400, 340, 130, 14); ctx.fill();
    L.text('Time from sensor 1 to sensor 2', 500, 422, 16, '#9fe8bb');
    const reading = sp.t === null ? '0.0' : ms === null ? '--.-' : Math.min(sp.t, ms).toFixed(1);
    L.digits(reading, 590, 446, 56); L.text('ms', 628, 486, 24, '#7df2a2');
    if (L.on('labels')) L.text(sp.wave === 'P' ? 'P pulse: particles push along the bar' : 'S pulse: particles shake across the bar', 500, 610, 16, '#cfe3ef');
  }
  function speedSide() {
    const m = M.MATERIALS[sp.mat], ms = M.travelMs(sp.mat, sp.wave);
    let work = '';
    if (sp.shown && ms !== null) {
      work = `<div class="field"><label for="v">Speed (km/s)</label><input id="v" type="number" step="0.01" value="${sp.ans}" class="${sp.mark === null ? '' : sp.mark ? 'ok' : 'no'}"><button type="button" class="btn" data-checkv="1">Check</button></div>
        <p class="small muted">speed = distance ÷ time. ${M.BAR_M} m in 1 ms is the same as ${M.BAR_M} km/s, so divide ${M.BAR_M} by the time in ms.</p>`;
      if (sp.mark === true) work += '<div class="fb good">Correct. It is in your results table.</div>';
      if (sp.mark === false) work += '<div class="fb bad">Not quite. Read the timer again and divide the distance by the time.</div>';
    }
    if (sp.shown && ms === null) work = `<div class="fb info">Recorded: no S wave through ${m.name.toLowerCase()}, because it is a ${m.state}. S waves cannot travel through liquids or gases. Remember this for the inside of the Earth.</div>`;
    const rows = [...sp.rows].sort((a, b) => a.density - b.density);
    const solidsP = sp.rows.filter(r => r.wave === 'P').length;
    let quiz = '';
    if (solidsP >= 4) {
      quiz = `<h3>Look at your P wave results. Which is true?</h3><div class="chips">${['The denser the material, the faster the wave', 'The less dense the material, the faster the wave', 'Density alone does not decide: stiffness matters too'].map((t, i) => `<button type="button" class="chip" data-quiz="${i}" aria-pressed="${sp.quiz === i}">${t}</button>`).join('')}</div>`;
      if (sp.quiz !== null) quiz += sp.quiz === 2
        ? '<div class="fb good">Yes. Waves are faster in stiffer materials (hard to squash or bend) and slower when there is more mass to move. Lead is very dense but soft, so it is slow. In the Earth, rock gets much stiffer with depth, so waves speed up.</div>'
        : '<div class="fb bad">Check that idea against lead and aluminium. Test them both if you have not.</div>';
    }
    return `<h2>How fast do waves travel?</h2><p class="small">Send a pulse along a long bar (or pipe) of material and time it. Predict first: will it be faster or slower than your last one?</p>
      <div class="chips">${Object.entries(M.MATERIALS).map(([k, v]) => `<button type="button" class="chip" data-mat="${k}" aria-pressed="${sp.mat === k}"><span class="dot" style="background:${v.colour}"></span>${v.name}</button>`).join('')}</div>
      <div class="seg"><button type="button" data-kind="P" aria-pressed="${sp.wave === 'P'}">P wave (push)</button><button type="button" data-kind="S" aria-pressed="${sp.wave === 'S'}">S wave (sideways)</button></div>
      <div class="row"><button type="button" class="btn" data-fire="1">Send the pulse</button></div>${work}
      ${rows.length ? `<h3>Your results (least to most dense)</h3><table class="t"><tr><th>Material</th><th>Density</th><th>Wave</th><th>km/s</th></tr>${rows.map(r => `<tr><td>${r.name}</td><td>${r.density}</td><td>${r.wave}</td><td>${r.v}</td></tr>`).join('')}</table>` : ''}${quiz}`;
  }
  function record(v) {
    const m = M.MATERIALS[sp.mat];
    sp.rows = sp.rows.filter(r => r.id !== key());
    sp.rows.push({ id: key(), name: m.name, density: m.density, wave: sp.wave, v });
  }
  L.register('speed', {
    draw: drawSpeed, side: speedSide,
    // pop-up over the picture when an S pulse dies in a liquid or gas
    note() {
      const m = M.MATERIALS[sp.mat];
      if (!sp.shown || M.travelMs(sp.mat, sp.wave) !== null) return '';
      return `<b>This is not an error: S waves cannot travel through ${m.state === 'gas' ? 'gases' : 'liquids'}.</b>
        <span>${m.name} is a <b>${m.state}</b>. Liquids and gases are both called <b>fluids</b>.</span>
        <span>An S wave shakes sideways, so each particle must drag its neighbour sideways too. Particles in a solid are held together and can do that. Particles in a liquid or gas just slide past each other, so the shake dies out.</span>`;
    },
    act(b) {
      const d = b.dataset;
      if (d.mat || d.kind) { sp.mat = d.mat || sp.mat; sp.wave = d.kind || sp.wave; sp.t = null; sp.shown = false; sp.ans = ''; sp.mark = null; }
      if (d.fire) { sp.t = 0; sp.shown = false; sp.mark = null; if (M.travelMs(sp.mat, sp.wave) === null) record('none'); }
      if (d.checkv) {
        const v = M.MATERIALS[sp.mat][sp.wave === 'S' ? 'vs' : 'vp'];
        sp.ans = L.$('v').value; sp.mark = Math.abs(parseFloat(sp.ans) - v) <= Math.max(0.02, v * 0.02);
        if (sp.mark) record(v.toFixed(2));
      }
      if (d.quiz) sp.quiz = +d.quiz;
    },
  });

  // ---- 3b. find the quake -----------------------------------------------------------------
  const lo = {};
  const MAPX = 200, MAPY = 14, K = 1.5;            // map pixels per km
  const TRACE = { x: 120, w: 850, secs: 110 };
  const rowY = i => 500 + i * 50;
  function newQuake() {
    lo.e = M.newEpicentre(); lo.i = 0; lo.pick = M.STATIONS.map(() => ({ P: null, S: null, done: false, ans: '', note: '' })); lo.guess = null;
  }
  newQuake();
  const times = i => { const d = M.stationDistance(M.STATIONS[i], lo.e); return { d, P: 5 + d / M.LOCAL.vp, S: 5 + d / M.LOCAL.vs }; };
  function signal(i, s) {
    const t = times(i);
    let y = Math.sin(s * 37 + i) * 0.8 + Math.sin(s * 91) * 0.5;
    if (s > t.P) y += 8 * Math.exp(-(s - t.P) / 7) * Math.sin((s - t.P) * 9);
    if (s > t.S) y += 19 * Math.exp(-(s - t.S) / 9) * Math.sin((s - t.S) * 6);
    return y;
  }
  function drawLocate() {
    ctx.fillStyle = '#1d3b33'; L.rr(MAPX, MAPY, M.MAP.w * K, M.MAP.h * K, 8); ctx.fill();
    ctx.save(); L.rr(MAPX, MAPY, M.MAP.w * K, M.MAP.h * K, 8); ctx.clip();
    for (let x = 0; x <= M.MAP.w; x += 50) L.line([[MAPX + x * K, MAPY], [MAPX + x * K, MAPY + M.MAP.h * K]], 'rgba(255,255,255,.09)', 1);
    for (let y = 0; y <= M.MAP.h; y += 50) L.line([[MAPX, MAPY + y * K], [MAPX + M.MAP.w * K, MAPY + y * K]], 'rgba(255,255,255,.09)', 1);
    M.STATIONS.forEach((st, i) => {
      const x = MAPX + st.x * K, y = MAPY + st.y * K;
      if (lo.pick[i].done) { ctx.beginPath(); ctx.arc(x, y, times(i).d * K, 0, 7); ctx.strokeStyle = st.colour; ctx.lineWidth = 2.5; ctx.stroke(); }
      L.poly([[x, y - 11], [x + 11, y + 8], [x - 11, y + 8]], st.colour, '#000');
      L.text(st.name, x, y + 24, 15, st.colour);
    });
    if (lo.guess) {
      const gx = MAPX + lo.guess.x * K, gy = MAPY + lo.guess.y * K;
      L.line([[gx - 9, gy - 9], [gx + 9, gy + 9]], '#fff', 4); L.line([[gx - 9, gy + 9], [gx + 9, gy - 9]], '#fff', 4);
      const ex = MAPX + lo.e.x * K, ey = MAPY + lo.e.y * K;
      ctx.beginPath(); ctx.arc(ex, ey, 9, 0, 7); ctx.fillStyle = '#ff5d73'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
    L.line([[MAPX + 14, MAPY + 432], [MAPX + 14 + 100 * K, MAPY + 432]], '#fff', 4); L.text('100 km', MAPX + 14 + 50 * K, MAPY + 416, 14, '#fff');
    M.STATIONS.forEach((st, i) => {
      const y = rowY(i), active = i === lo.i;
      ctx.fillStyle = active ? '#f4efe2' : '#b9b5aa'; L.rr(8, y - 23, 984, 46, 8); ctx.fill();
      L.text(st.name, 18, y, 16, '#1f2a33', 'left', 750);
      const pts = [];
      for (let px = 0; px <= TRACE.w; px++) pts.push([TRACE.x + px, y + signal(i, px / TRACE.w * TRACE.secs)]);
      L.line(pts, '#1f2a33', 1.2);
      ['P', 'S'].forEach(w => {
        const s = lo.pick[i][w]; if (s === null) return;
        const x = TRACE.x + s / TRACE.secs * TRACE.w;
        L.line([[x, y - 22], [x, y + 22]], w === 'P' ? '#1565c0' : '#c0392b', 2.5);
        L.text(w, x + 9, y - 13, 15, w === 'P' ? '#1565c0' : '#c0392b', 'left', 800);
      });
    });
    for (let s = 0; s <= TRACE.secs; s += 10) L.text(s + ' s', TRACE.x + s / TRACE.secs * TRACE.w, 632, 12, '#cfe3ef');
  }
  function locateSide() {
    const p = lo.pick[lo.i], done = lo.pick.filter(x => x.done).length;
    const lag = p.P !== null && p.S !== null ? p.S - p.P : null;
    let body = `<p class="small">A quake has happened somewhere on the map. Three seismometers recorded it. The S wave is slower than the P wave, so <b>the longer the gap, the further away</b> the quake was.</p>
      <div class="chips">${M.STATIONS.map((st, i) => `<button type="button" class="chip" data-station="${i}" aria-pressed="${i === lo.i}"><span class="dot" style="background:${st.colour}"></span>${st.name}${lo.pick[i].done ? ' ✓' : ''}</button>`).join('')}</div>`;
    if (!p.done) {
      body += `<p><b>${p.P === null ? 'Step 1: click the seismogram where the first wiggle starts (P).' : p.S === null ? 'Step 2: click where the bigger wiggle starts (S).' : 'Step 3: turn the time gap into a distance.'}</b></p>`;
      if (lag !== null) body += `<p>P at ${p.P.toFixed(1)} s, S at ${p.S.toFixed(1)} s. <b>Gap = ${lag.toFixed(1)} s</b></p>
        <p class="small muted">Rule for this region: each second of gap means ${M.KM_PER_SECOND_OF_LAG.toFixed(1)} km. ${L.on('numbers') ? '(From P = 6 km/s and S = 3.5 km/s: distance = gap ÷ (1/3.5 − 1/6).)' : ''}</p>
        <div class="field"><label for="d">Distance (km)</label><input id="d" type="number" value="${p.ans}"><button type="button" class="btn" data-checkd="1">Draw circle</button></div>`;
      if (p.P !== null) body += '<div class="row"><button type="button" class="btn ghost" data-repick="1">Pick the times again</button></div>';
    }
    if (p.note) body += `<div class="fb ${p.done ? 'good' : 'bad'}">${p.note}</div>`;
    if (done === 1) body += '<div class="fb info">One circle: the quake could be anywhere on it. Do another station.</div>';
    if (done === 2) body += '<div class="fb info">Two circles cross in two places. A third station settles it.</div>';
    if (done === 3 && !lo.guess) body += '<div class="fb info"><b>Now click the map where the quake happened.</b></div>';
    if (lo.guess) {
      const off = Math.hypot(lo.guess.x - lo.e.x, lo.guess.y - lo.e.y);
      body += `<div class="fb ${off < 15 ? 'good' : 'bad'}">Your epicentre is ${off.toFixed(0)} km from the real one (red dot). ${off < 15 ? 'Excellent.' : 'Small errors in picking the times move the circles.'}</div>
        <p class="small">This is usually called <b>triangulation</b>. Strictly it is <b>trilateration</b>: it uses three distances, not angles. Real earthquakes also start underground; the point on the surface above is the epicentre.</p>`;
    }
    return `<h2>Find the quake</h2>${body}<div class="row"><button type="button" class="btn ghost" data-newq="1">New earthquake</button></div>`;
  }
  L.register('locate', {
    draw: drawLocate, side: locateSide,
    act(b) {
      const d = b.dataset, p = lo.pick[lo.i];
      if (d.station) lo.i = +d.station;
      if (d.newq) newQuake();
      if (d.repick) { p.P = p.S = null; p.note = ''; }
      if (d.checkd) {
        p.ans = L.$('d').value;
        const mine = parseFloat(p.ans), fromLag = M.distanceFromLag(p.S - p.P), t = times(lo.i);
        if (!(Math.abs(mine - fromLag) <= 4)) p.note = 'Multiply your time gap by the number of kilometres per second of gap.';
        else if (Math.abs(fromLag - t.d) > 14) p.note = 'Your arithmetic is right, but the times you picked are off. Pick them again, at the very start of each set of wiggles.';
        else { p.done = true; p.note = `Circle drawn: the quake is about ${mine.toFixed(0)} km from ${M.STATIONS[lo.i].name}.`; }
      }
    },
    click(x, y) {
      if (!L.started) return;
      const row = [0, 1, 2].find(i => Math.abs(y - rowY(i)) <= 24);
      if (row !== undefined && x >= TRACE.x) {
        lo.i = row;
        const p = lo.pick[row]; if (p.done) return;
        const s = (x - TRACE.x) / TRACE.w * TRACE.secs;
        if (p.P === null) p.P = s; else if (p.S === null && s > p.P) p.S = s; else { p.P = s; p.S = null; }
        p.note = '';
      } else if (lo.pick.every(p => p.done) && x >= MAPX && x <= MAPX + M.MAP.w * K && y >= MAPY && y <= MAPY + M.MAP.h * K) {
        lo.guess = { x: (x - MAPX) / K, y: (y - MAPY) / K };
      }
    },
  });

  // ---- 3c. what is inside? ----------------------------------------------------------------
  const ins = { fired: false, t: 0, model: null, show: 'both', predict: null };
  const CX = 330, CY = 325, RP = 270;
  const at = (r, rad) => [CX + r / M.R_EARTH * RP * Math.sin(rad), CY - r / M.R_EARTH * RP * Math.cos(rad)];
  const real = M.observe('inner');
  const mins = a => (a ? (a.time / 60).toFixed(1) : '–');
  function drawInside(dt) {
    if (ins.fired && ins.t < 40) { ins.t = Math.min(40, ins.t + dt * 8); if (ins.t >= 40) L.render(); } // 40 "minutes"
    const earth = ins.model ? M.EARTHS[ins.model] : null;
    if (earth) earth.layers.forEach(([r, c]) => { ctx.beginPath(); ctx.arc(CX, CY, r / M.R_EARTH * RP, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    else {
      ctx.beginPath(); ctx.arc(CX, CY, RP, 0, 7); ctx.fillStyle = '#2b3d52'; ctx.fill();
      L.text('?', CX, CY, 110, 'rgba(255,255,255,.3)', 'center', 800);
    }
    ctx.beginPath(); ctx.arc(CX, CY, RP, 0, 7); ctx.strokeStyle = '#8fd19e'; ctx.lineWidth = 3; ctx.stroke();
    if (earth && ins.fired) {
      const draw = (wave, colour, sign) => {
        for (let deg = 7; deg <= 172; deg += 11) {
          const a = M.arrivalAt(ins.model, wave, deg); if (!a) continue;
          const r = M.rayPath(ins.model, wave, a.angle); if (!r || !r.path) continue;
          L.line(r.path.map(([rad, th]) => at(rad, sign * th)), colour, 1.7);
        }
      };
      // P on the right half, S on the left half, so they are easy to tell apart
      if (ins.show !== 'S') draw('P', BLUE, 1);
      if (ins.show !== 'P') draw('S', GOLD, -1);
    }
    const q = at(M.R_EARTH, 0);
    ctx.beginPath(); ctx.arc(q[0], q[1], 10, 0, 7); ctx.fillStyle = '#ff5d73'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    L.text('Earthquake', q[0], q[1] - 24, 16, '#ff9aa8');
    const bad = ins.model && ins.fired ? M.mismatches(ins.model) : [];
    real.forEach(o => {
      const rad = o.deg * Math.PI / 180;
      [1, -1].forEach(sign => {
        if (o.deg === 180 && sign < 0) return;
        const got = sign > 0 ? o.P : o.S, done = ins.fired && (got ? ins.t >= got.time / 60 : ins.t >= 40);
        const [x, y] = at(M.R_EARTH * 1.035, sign * rad);
        ctx.beginPath(); ctx.arc(x, y, got && got.faint ? 6 : 8, 0, 7);
        ctx.fillStyle = !done ? '#7b8794' : got ? (sign > 0 ? BLUE : GOLD) : '#10202f';
        ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        if (bad.some(b => b.deg === o.deg && b.wave === (sign > 0 ? 'P' : 'S'))) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.strokeStyle = '#ff5d73'; ctx.lineWidth = 3; ctx.stroke(); }
        if (L.on('numbers') && o.deg !== 180) { const [tx, ty] = at(M.R_EARTH * 1.13, sign * rad); L.text(o.deg + '°', tx, ty, 12, '#cfe3ef'); }
      });
    });
    if (L.on('labels')) { L.text('P wave detectors →', CX + 180, 622, 15, BLUE); L.text('← S wave detectors', CX - 180, 622, 15, GOLD); }
    // the data table
    ctx.fillStyle = '#0c1a28'; L.rr(690, 20, 295, 600, 12); ctx.fill();
    L.text('Arrival times (minutes)', 837, 44, 17, '#fff');
    L.text('Angle', 730, 72, 14, '#cfe3ef'); L.text('P', 810, 72, 15, BLUE); L.text('S', 885, 72, 15, GOLD);
    real.forEach((o, i) => {
      const y = 102 + i * 36;
      L.text(o.deg + '°', 730, y, 15, '#cfe3ef');
      [['P', 810, BLUE], ['S', 885, GOLD]].forEach(([w, x, c]) => {
        const a = o[w], done = ins.fired && (a ? ins.t >= a.time / 60 : ins.t >= 40);
        L.text(!done ? '…' : a ? mins(a) + (a.faint ? ' weak' : '') : 'nothing', x, y, 15, !done ? '#6d7f8f' : a ? '#fff' : '#ff9aa8');
      });
      if (bad.some(b => b.deg === o.deg)) L.text('✗', 955, y, 18, '#ff5d73', 'center', 800);
    });
    if (ins.fired) L.text(`Time since the quake: ${ins.t.toFixed(0)} min`, 20, 24, 16, '#cfe3ef', 'left');
  }
  function insideSide() {
    const ready = ins.fired && ins.t >= 40;
    let body = `<p class="small">We cannot drill more than about 12 km, and the centre is 6371 km down. But a big quake is recorded all around the world. What can the arrivals tell us?</p>`;
    if (!ins.fired) body += `<h3>Predict first: what will detectors on the far side record?</h3><div class="chips">${['Both P and S waves', 'Only P waves', 'Only S waves', 'Nothing'].map((t, i) => `<button type="button" class="chip" data-guess="${i}" aria-pressed="${ins.predict === i}">${t}</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn" data-quake="1" ${ins.predict === null ? 'disabled' : ''}>Set off the earthquake</button></div>`;
    else if (!ready) body += '<p><b>Waves are travelling. Watch the detectors.</b></p>';
    else {
      body += `<div class="fb ${ins.predict === 1 ? 'good' : 'info'}">${ins.predict === 1 ? 'Your prediction was right.' : 'Compare your prediction.'} Far-side detectors get P waves but no S waves. Look for the gaps too: these are <b>shadow zones</b>.</div>
        <h3>Which inside would give this data?</h3><p class="small muted">Pick a model to see its waves. Red rings and ✗ show where it disagrees with the real data.</p>
        <div class="chips">${Object.entries(M.EARTHS).map(([k, e]) => `<button type="button" class="chip" data-model="${k}" aria-pressed="${ins.model === k}">${e.name}</button>`).join('')}</div>`;
      if (ins.model) {
        const bad = M.mismatches(ins.model).length;
        const why = {
          uniform: 'Straight paths and one speed cannot match the times, and there are no shadow zones.',
          gradual: 'Bending paths match the near detectors (the waves do speed up with depth), but a solid centre lets S waves through everywhere.',
          liquid: 'Very close. The liquid stops S waves and bends P waves, making the shadows. But the real data has weak P waves inside the P shadow.',
          inner: 'Everything matches. A solid inner core bounces and bends some P waves into the shadow. Inge Lehmann used those weak arrivals to discover it in 1936.',
        }[ins.model];
        body += `<div class="fb ${bad ? 'bad' : 'good'}"><b>${bad ? bad + ' readings disagree.' : 'All readings agree.'}</b> ${why}</div>
          <div class="seg">${[['both', 'P and S'], ['P', 'P only'], ['S', 'S only']].map(([k, t]) => `<button type="button" data-show="${k}" aria-pressed="${ins.show === k}">${t}</button>`).join('')}</div>`;
        if (!bad) body += `<h3>Put it together</h3><ol class="small"><li>S waves cannot cross liquids or gases (you tested this), so part of the core must be liquid.</li><li>P waves slow and bend sharply at the boundary, leaving a shadow.</li><li>Where the shadow starts tells us how big the core is: about 3480 km in radius.</li></ol>`;
      }
      body += '<div class="row"><button type="button" class="btn ghost" data-again="1">Start this again</button></div>';
    }
    return `<h2>What is inside the Earth?</h2>${body}`;
  }
  L.register('inside', {
    draw: drawInside, side: insideSide,
    act(b) {
      const d = b.dataset;
      if (d.guess) ins.predict = +d.guess;
      if (d.quake) { ins.fired = true; ins.t = 0; }
      if (d.model) ins.model = d.model;
      if (d.show) ins.show = d.show;
      if (d.again) Object.assign(ins, { fired: false, t: 0, model: null, show: 'both', predict: null });
    },
  });
})();
