// Colourimetry and AAS Lab: choosing a wavelength, making standards, calibration, atomic absorption.
(function () {
  'use strict';
  const M = window.LightModel, S = window.Stage;
  const { text, line, box, dot, shuffle, on } = S;
  const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a === undefined ? 1 : a})`;
  const nice = v => +v.toFixed(3);

  // calibration graph: points [[conc, A]], optional line and unknown reading
  function graph(r, points, opts) {
    const xmax = opts.xmax, ymax = opts.ymax;
    const X = c => r.x + 60 + c / xmax * (r.w - 80), Y = a => r.y + r.h - 44 - a / ymax * (r.h - 70);
    box(r.x, r.y, r.w, r.h, 12, '#f4efe2');
    for (let i = 0; i <= 4; i++) {
      line([[X(0), Y(ymax * i / 4)], [X(xmax), Y(ymax * i / 4)]], 'rgba(60,50,30,.12)', 1); text((ymax * i / 4).toFixed(2), X(0) - 8, Y(ymax * i / 4), 12, '#40382a', 'right');
      text(String(nice(xmax * i / 4)), X(xmax * i / 4), Y(0) + 16, 12, '#40382a');
    }
    line([[X(0), Y(ymax)], [X(0), Y(0)], [X(xmax), Y(0)]], '#40382a', 1.5);
    text('absorbance', r.x + 12, r.y + 14, 13, '#40382a', 'left', 700);
    text(opts.xlabel, r.x + r.w / 2, r.y + r.h - 8, 13, '#40382a');
    const m = M.slopeThroughOrigin(points.filter(p => p[1] <= 1.25));
    if (on('line') && m) line([[X(0), Y(0)], [X(Math.min(xmax, ymax / m)), Y(Math.min(ymax, m * xmax))]], '#1565c0', 2.5);
    points.forEach(([c, a]) => { dot(X(c), Y(a), 6, '#1f2a33'); if (on('numbers')) text(a.toFixed(3), X(c), Y(a) - 15, 12, '#1f2a33'); });
    if (opts.reading !== undefined) {
      line([[X(0), Y(opts.reading)], [X(xmax), Y(opts.reading)]], '#c0392b', 2, [7, 5]);
      text(`unknown ${opts.reading.toFixed(3)}`, X(xmax) - 4, Y(opts.reading) - 11, 13, '#c0392b', 'right', 750);
    }
  }
  function cuvette(x, y, colour, depth) {
    box(x, y, 70, 130, 8, 'rgba(200,230,255,.18)');
    if (colour) box(x + 6, y + 22, 58, 102, 5, rgb(colour, 0.12 + 0.85 * Math.min(1, depth)));
  }

  // ---- 1. which light? --------------------------------------------------------------------
  const cl = { dye: 'permanganate', nm: 680, seen: {}, guess: null, sweep: false };
  const colourMode = {
    draw(dt) {
      if (cl.sweep) {
        cl.nm = Math.min(700, cl.nm + dt * 60); record();
        if (cl.nm >= 700) { cl.sweep = false; S.render(); }
        const el = document.getElementById('nm'); if (el) { el.value = cl.nm; document.getElementById('nmout').textContent = nmText(); }
      }
      const c = 25, A = M.absorbance(cl.dye, c, cl.nm), T = M.transmittance(A), light = M.lightColour(cl.nm);
      box(70, 90, 110, 80, 10, '#2a4057'); if (on('labels')) { text('light source', 125, 190, 14, '#cfe3ef'); text('solution', 420, 210, 14, '#cfe3ef'); text('detector', 765, 190, 14, '#cfe3ef'); }
      line([[180, 130], [385, 130]], rgb(light), 18);
      line([[455, 130], [710, 130]], rgb(light, 0.06 + 0.94 * T), 18);
      cuvette(385, 62, M.solutionColour[cl.dye], 0.75);
      box(710, 90, 110, 80, 10, '#2a4057'); text(`${Math.round(T * 100)}%`, 765, 130, 24, '#fff', 'center', 800);
      if (on('labels')) text('gets through', 765, 72, 14, '#cfe3ef');
      // absorbance spectrum as it is recorded
      const r = { x: 40, y: 250, w: 920, h: 370 }, X = nm => r.x + 60 + (nm - 380) / 320 * (r.w - 80), Y = a => r.y + r.h - 56 - a / 1.6 * (r.h - 90);
      box(r.x, r.y, r.w, r.h, 12, '#f4efe2');
      for (let nm = 380; nm <= 700; nm++) box(X(nm), r.y + r.h - 50, 3, 14, 0, rgb(M.lightColour(nm)));
      for (let nm = 400; nm <= 700; nm += 50) text(String(nm), X(nm), r.y + r.h - 22, 12, '#40382a');
      text('wavelength (nm)', r.x + r.w / 2, r.y + r.h - 7, 12, '#40382a'); text('absorbance', r.x + 12, r.y + 14, 13, '#40382a', 'left', 700);
      line([[X(380), Y(1.6)], [X(380), Y(0)], [X(700), Y(0)]], '#40382a', 1.5);
      Object.entries(cl.seen).forEach(([nm, a]) => dot(X(+nm), Y(a), 3.2, '#1f2a33'));
      line([[X(cl.nm), Y(1.6)], [X(cl.nm), Y(0)]], '#c0392b', 1.5, [5, 4]);
    },
    side() {
      const d = M.DYES[cl.dye], best = Object.entries(cl.seen).sort((a, b) => b[1] - a[1])[0];
      const found = best && Math.abs(+best[0] - d.peak) <= 10 && Object.keys(cl.seen).length > 25;
      return `<h2>Which light?</h2><div class="chips">${Object.entries(M.DYES).map(([k, v]) => `<button type="button" class="chip" data-dye="${k}" aria-pressed="${k === cl.dye}">${v.name}</button>`).join('')}</div>
        <p class="small">A colorimeter measures how much light a solution soaks up. First choose the best colour of light.</p>
        <h3>Predict: which light will this solution absorb most?</h3>
        <div class="seg">${[['same', 'Its own colour'], ['other', 'A different colour']].map(([k, t]) => `<button type="button" data-guess="${k}" aria-pressed="${cl.guess === k}">${t}</button>`).join('')}</div>
        <div class="field"><label for="nm">Light</label><input id="nm" type="range" min="380" max="700" step="2" value="${cl.nm}"></div><p class="small" id="nmout">${nmText()}</p>
        <div class="row"><button type="button" class="btn" data-sweep="1">Scan all wavelengths</button></div>
        ${found ? `<div class="fb good">Strongest absorption near <b>${d.peak} nm</b>. A solution looks the colour it lets through, so it absorbs a different (roughly opposite) colour. Measuring at the peak gives the most sensitive results.</div>` : ''}`;
    },
    click(d) {
      if (d.dye) Object.assign(cl, { dye: d.dye, seen: {}, sweep: false, guess: null });
      if (d.guess) cl.guess = d.guess;
      if (d.sweep) Object.assign(cl, { nm: 380, seen: {}, sweep: true });
    },
    input(el) { cl.nm = +el.value; cl.sweep = false; record(); document.getElementById('nmout').textContent = nmText(); },
  };
  const nmText = () => on('numbers') ? `${Math.round(cl.nm)} nm, absorbance ${M.absorbance(cl.dye, 25, cl.nm).toFixed(2)}` : `${Math.round(cl.nm)} nm`;
  const record = () => { cl.seen[Math.round(cl.nm / 4) * 4] = M.absorbance(cl.dye, 25, Math.round(cl.nm / 4) * 4); };

  // ---- 2. make standards ------------------------------------------------------------------
  const st = { made: {}, i: 0, vol: '', msg: '', good: false };
  const standards = {
    draw() {
      text('Stock solution: tartrazine, 100 mg/L', 30, 34, 22, '#fff', 'left', 750);
      box(60, 90, 110, 190, 10, 'rgba(200,230,255,.18)'); box(68, 130, 94, 142, 7, rgb([240, 196, 20], 0.95)); if (on('labels')) text('stock', 115, 305, 15, '#cfe3ef');
      M.TARGETS.forEach((c, i) => {
        const x = 260 + i * 145, made = st.made[c];
        dot(x, 420, 58, 'rgba(200,230,255,.18)'); box(x - 13, 290, 26, 90, 4, 'rgba(200,230,255,.18)');
        if (made) { dot(x, 420, 52, rgb([240, 196, 20], 0.15 + c / 24)); box(x - 8, 325, 16, 55, 0, rgb([240, 196, 20], 0.15 + c / 24)); }
        line([[x - 18, 325], [x + 18, 325]], '#fff', 2);
        if (i === st.i && !made) { dot(x, 510, 6, '#ffd166'); }
        text(`${c} mg/L`, x, 540, 17, '#fff', 'center', 750);
        if (made && on('numbers')) text(`${M.stockVolume(c).toFixed(1)} mL`, x, 566, 14, '#b9cbd8');
      });
      if (on('labels')) text('50.0 mL volumetric flasks', 550, 600, 15, '#cfe3ef');
    },
    side() {
      const all = Object.keys(st.made).length === M.TARGETS.length, c = M.TARGETS[st.i];
      return `<h2>Make standard solutions</h2><p class="small">To measure an unknown you first need solutions whose concentration you <b>know</b>. Dilute the stock: pipette some into a 50.0 mL flask and fill to the line.</p>
        ${all ? '<div class="fb good">All five standards are ready. Each was made with the same stock and c₁V₁ = c₂V₂.</div>' : `${st.msg && st.good ? `<div class="fb good">Last flask done. ${st.msg}</div>` : ''}<h3>Next flask: how much stock for ${c} mg/L?</h3>
        <div class="field"><label for="vol">Volume (mL)</label><input id="vol" type="number" step="0.1" value="${st.vol}" class="${st.msg && !st.good ? 'no' : ''}"><button type="button" class="btn" data-make="1">Check and make it</button></div>`}
        ${st.msg && !st.good ? `<div class="fb bad">${st.msg}</div>` : ''}
        <div class="row"><button type="button" class="btn ghost" data-reset="1">Start again</button></div>`;
    },
    click(d) {
      if (d.reset) Object.assign(st, { made: {}, i: 0, vol: '', msg: '' });
      if (d.make) {
        const c = M.TARGETS[st.i]; st.vol = document.getElementById('vol').value;
        st.good = Math.abs(parseFloat(st.vol) - M.stockVolume(c)) < 0.05;
        if (st.good) { st.made[c] = true; st.msg = `Yes: ${c} × 50.0 ÷ 100 = ${M.stockVolume(c).toFixed(1)} mL of stock, made up to 50.0 mL.`; st.i = Math.min(M.TARGETS.length - 1, st.i + 1); st.vol = ''; }
        else st.msg = 'Use c₁V₁ = c₂V₂: (100 mg/L) × V₁ = (target) × (50.0 mL).';
      }
    },
  };

  // ---- 3. calibrate and measure -----------------------------------------------------------
  const ca = { s: 0, pts: [], unknown: 0, dil: 1, reading: null, ans: '', msg: '', good: false, done: false };
  const smp = () => M.SAMPLES[ca.s];
  function newSample(i) { Object.assign(ca, { s: i, pts: [], unknown: M.newUnknown(M.SAMPLES[i]), dil: 1, reading: null, ans: '', msg: '', done: false }); }
  newSample(0);
  const calibrate = {
    draw() {
      const col = M.solutionColour[smp().dye], std = M.standardsFor(smp().dye);
      text(smp().name, 30, 30, 22, '#fff', 'left', 750);
      std.forEach((c, i) => { cuvette(60 + i * 90, 60, col, c / std[4] * 0.8); text(`${c}`, 95 + i * 90, 205, 14, '#cfe3ef'); });
      if (on('labels')) text('standards (mg/L)', 275, 226, 13, '#b9cbd8');
      cuvette(700, 60, col, smp().conc[1] > 40 ? 1 / ca.dil + 0.05 : ca.unknown / std[4] * 0.8); text(ca.dil > 1 ? `unknown, 1 in ${ca.dil}` : 'unknown', 735, 205, 14, '#ffd166');
      graph({ x: 40, y: 245, w: 920, h: 378 }, ca.pts, { xmax: std[4], ymax: 1.8, xlabel: 'concentration (mg/L)', reading: ca.reading === null ? undefined : ca.reading });
    },
    side() {
      const std = M.standardsFor(smp().dye), high = ca.reading !== null && ca.reading > 1.2, ready = ca.pts.length >= 4;
      return `<h2>Calibrate and measure</h2><div class="chips">${M.SAMPLES.map((s, i) => `<button type="button" class="chip" data-sample="${i}" aria-pressed="${i === ca.s}">${s.name}</button>`).join('')}</div>
        <p class="small">The colorimeter is set to the dye's peak and zeroed with water (the blank). Measure at least four standards.</p>
        <div class="chips">${std.map(c => `<button type="button" class="chip" data-std="${c}" ${ca.pts.some(p => p[0] === c) ? 'disabled' : ''}>Measure ${c} mg/L</button>`).join('')}</div>
        ${ready ? `<div class="row"><button type="button" class="btn" data-unknown="1">Measure the unknown</button><button type="button" class="btn ghost" data-dilute="1">Dilute it 1 in 5</button></div>` : ''}
        ${ca.reading !== null ? `<h3>Concentration of the original sample</h3><div class="field"><label for="ans">mg/L</label><input id="ans" type="number" step="0.1" value="${ca.ans}" class="${ca.msg ? (ca.good ? 'ok' : 'no') : ''}"><button type="button" class="btn" data-check="1">Check</button></div><p class="small muted">Turn on <b>Line of best fit</b> if you have not ruled your own.</p>` : ''}
        ${high && !ca.msg ? '<div class="fb info">Look where that reading falls. Is it inside the range your standards cover?</div>' : ''}
        ${ca.msg ? `<div class="fb ${ca.good ? 'good' : 'bad'}">${ca.msg}</div>` : ''}`;
    },
    click(d) {
      if (d.sample !== undefined) newSample(+d.sample);
      if (d.std) { const c = +d.std; ca.pts.push([c, M.noisy(M.absorbance(smp().dye, c, M.DYES[smp().dye].peak))]); }
      if (d.dilute) { ca.dil = ca.dil >= 25 ? 1 : ca.dil * 5; ca.reading = null; ca.msg = ''; }
      if (d.unknown) { ca.reading = M.noisy(M.absorbance(smp().dye, ca.unknown / ca.dil, M.DYES[smp().dye].peak)); ca.msg = ''; }
      if (d.check) {
        ca.ans = document.getElementById('ans').value;
        const top = M.standardsFor(smp().dye)[4];
        if (ca.unknown / ca.dil > top * 1.05) { ca.good = false; ca.msg = 'That absorbance is above your highest standard, where the line bends. Dilute the sample and measure again.'; return; }
        const v = parseFloat(ca.ans);
        ca.good = Math.abs(v - ca.unknown) <= Math.max(0.4, ca.unknown * 0.05);
        ca.msg = ca.good ? `Yes: about ${ca.unknown} mg/L${ca.dil > 1 ? ` (your reading × ${ca.dil})` : ''}.` : Math.abs(v * ca.dil - ca.unknown) <= ca.unknown * 0.05 ? 'That is the diluted solution. What was the original?' : 'Read across from the red line to the calibration line, then down. Did you allow for any dilution?';
      }
    },
  };

  // ---- 4. atomic absorption ---------------------------------------------------------------
  const aa = { el: 'Pb', lamp: null, pts: [], conc: 0, reading: null, ans: '', msg: '', good: false, verdict: null };
  const elem = () => M.ELEMENTS[aa.el];
  function newElement(k) { const r = M.ELEMENTS[k].range; Object.assign(aa, { el: k, lamp: null, pts: [], conc: +(r[0] + Math.random() * (r[1] - r[0])).toFixed(k === 'Pb' ? 1 : 2), reading: null, ans: '', msg: '', verdict: null }); }
  newElement('Pb');
  const aasMode = {
    draw() {
      const e = elem(), lamp = aa.lamp && M.ELEMENTS[aa.lamp];
      box(40, 80, 130, 70, 30, '#2a4057'); if (lamp) dot(105, 115, 18, lamp.colour);
      // flame
      const ctx = S.ctx;
      for (let i = 0; i < 7; i++) {
        const x = 330 + i * 34, h = 70 + 14 * Math.sin(S.clock * 2.2 + i * 1.7);
        ctx.fillStyle = 'rgba(90,160,255,.55)'; ctx.beginPath(); ctx.moveTo(x - 18, 185); ctx.quadraticCurveTo(x - 8, 185 - h * 0.6, x, 185 - h); ctx.quadraticCurveTo(x + 8, 185 - h * 0.6, x + 18, 185); ctx.fill();
      }
      box(305, 185, 260, 22, 6, '#4a5d70');
      if (lamp && S.started) {
        const T = M.transmittance(M.aas(aa.el, aa.lamp, aa.reading === null ? 0 : aa.conc));
        line([[170, 115], [435, 115]], lamp.colour, 8); ctx.globalAlpha = 0.15 + 0.85 * T; line([[435, 115], [700, 115]], lamp.colour, 8); ctx.globalAlpha = 1;
      }
      box(700, 85, 70, 60, 8, '#2a4057'); box(800, 85, 130, 60, 8, '#2a4057');
      if (on('labels')) { text(lamp ? `${lamp.name} hollow cathode lamp` : 'no lamp fitted', 105, 170, 13, '#cfe3ef'); text('flame: turns the sample into free atoms', 435, 232, 14, '#cfe3ef'); text('monochromator', 735, 165, 13, '#cfe3ef'); text('detector', 865, 165, 13, '#cfe3ef'); }
      if (lamp) text(`${lamp.line} nm`, 735, 115, 13, '#fff');
      graph({ x: 40, y: 250, w: 920, h: 373 }, aa.pts, { xmax: e.standards[3], ymax: Math.ceil(e.k * e.standards[3] * 11) / 10, xlabel: `${e.name} concentration (${e.unit})`, reading: aa.reading === null ? undefined : aa.reading });
    },
    side() {
      const e = elem(), ready = aa.pts.length >= 3;
      let body = `<div class="chips">${Object.entries(M.ELEMENTS).map(([k, v]) => `<button type="button" class="chip" data-el="${k}" aria-pressed="${k === aa.el}">${v.sample}</button>`).join('')}</div>
        <p>Test this water for <b>${e.name}</b>.</p><h3>1. Fit a lamp</h3><div class="chips">${Object.entries(M.ELEMENTS).map(([k, v]) => `<button type="button" class="chip" data-lamp="${k}" aria-pressed="${k === aa.lamp}">${v.name} lamp</button>`).join('')}</div>`;
      if (aa.lamp) body += `<h3>2. Run standards</h3><div class="chips">${e.standards.map(c => `<button type="button" class="chip" data-std="${c}" ${aa.pts.some(p => p[0] === c) ? 'disabled' : ''}>${c} ${e.unit}</button>`).join('')}</div>`;
      if (aa.lamp && aa.lamp !== aa.el && aa.pts.length) body += `<div class="fb bad">Almost no absorption, even from a strong standard. Each element absorbs only its own wavelengths, so the lamp must be made of the element you are testing for.</div>`;
      if (ready && aa.lamp === aa.el) body += `<div class="row"><button type="button" class="btn" data-unknown="1">Run the water sample</button></div>`;
      if (aa.reading !== null) body += `<h3>3. Concentration</h3><div class="field"><label for="ans">${e.unit}</label><input id="ans" type="number" step="0.1" value="${aa.ans}" class="${aa.msg ? (aa.good ? 'ok' : 'no') : ''}"><button type="button" class="btn" data-check="1">Check</button></div>`;
      if (aa.msg) body += `<div class="fb ${aa.good ? 'good' : 'bad'}">${aa.msg}</div>`;
      if (aa.good && aa.reading !== null) body += `<h3>4. The guideline is ${e.guideline} ${e.unit}. Is this water within it?</h3><div class="seg">${[['yes', 'Within'], ['no', 'Above']].map(([k, t]) => `<button type="button" data-verdict="${k}" aria-pressed="${aa.verdict === k}">${t}</button>`).join('')}</div>`;
      if (aa.verdict) { const over = aa.conc > e.guideline, right = (aa.verdict === 'no') === over; body += `<div class="fb ${right ? 'good' : 'bad'}">${right ? 'Correct.' : 'Compare your value with the guideline.'} ${aa.conc} ${e.unit} is ${over ? 'above' : 'within'} ${e.guideline} ${e.unit}.</div>`; }
      return `<h2>Atomic absorption (AAS)</h2>${body}`;
    },
    click(d) {
      if (d.el) newElement(d.el);
      if (d.lamp) Object.assign(aa, { lamp: d.lamp, pts: [], reading: null, msg: '', verdict: null });
      if (d.std) aa.pts.push([+d.std, M.noisy(M.aas(aa.el, aa.lamp, +d.std))]);
      if (d.unknown) { aa.reading = M.noisy(M.aas(aa.el, aa.lamp, aa.conc)); aa.msg = ''; aa.verdict = null; }
      if (d.check) {
        aa.ans = document.getElementById('ans').value;
        aa.good = Math.abs(parseFloat(aa.ans) - aa.conc) <= aa.conc * 0.06 + 0.02;
        aa.msg = aa.good ? `Yes: about ${aa.conc} ${elem().unit}.` : 'Read across from the red line to the calibration line, then down.';
      }
      if (d.verdict) aa.verdict = d.verdict;
    },
  };

  const L = window.LightLessons, H = window.Lesson.withHelp;
  S.start({ modes: { start: window.Lesson.tab(L.intro, ['Start with: which light?', 'data-mode="colour"']), colour: H(colourMode, L.colour), standards: H(standards, L.standards), calibrate: H(calibrate, L.calibrate), aas: H(aasMode, L.aas) } });
})();
