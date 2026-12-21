// Sun, Earth and Moon Lab: explore the orrery, then predict-observe-explain challenges on
// Moon phases, seasons (and day and night), tides and eclipses.
(function () {
  const M = window.SkyModel, D = window.SkyDraw;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = M.SYDNEY;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = $('stage'), ctx = canvas.getContext('2d');
  const isOn = n => window.Layers && window.Layers.isOn ? window.Layers.isOn(n) : false;
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ── Canvas sizing (sharp on high-DPI screens) ─────────────────────────────────────────
  let dpr = 1;
  function sizeCanvas() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = D.W * dpr; canvas.height = D.H * dpr;
  }
  sizeCanvas();
  function base() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function camera(z, ax, ay, sx, sy) { ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (sx - z * ax), dpr * (sy - z * ay)); }

  // ── Small helpers ────────────────────────────────────────────────────────────────
  function findMoment(E, hour, y, m) {
    let best = null;
    for (let k = 0; k < 35; k++) {
      const dt = new Date(Date.UTC(y, m - 1, 1 + k));
      const d = M.dAt(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), hour, S);
      const diff = Math.abs(((M.elongation(d) - E + 540) % 360) - 180);
      if (!best || diff < best.diff) best = { d, diff };
    }
    return best.d;
  }
  const obsAngle = d => M.placeAngle(d, S);
  const when = d => M.timeText(M.solarHours(d, S)) + ', ' + M.dateText(d);
  function noonAltTilt(d, tilt) {
    const dec = Math.asin(Math.sin(tilt * M.RAD) * Math.sin(M.sun(d).lon * M.RAD)) / M.RAD;
    return 90 - Math.abs(S.lat - dec);
  }
  function moonInset(E, x, y) {
    // A small "From Sydney" window in the corner of top-down pictures.
    ctx.save();
    ctx.fillStyle = 'rgba(10,16,36,.88)'; ctx.strokeStyle = 'rgba(160,180,230,.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, 150, 150, 12) : ctx.rect(x, y, 150, 150); ctx.fill(); ctx.stroke();
    D.moonDisc(ctx, x + 75, y + 70, 38, E, M.norm(E) < 180 ? Math.PI : 0, {});
    D.label(ctx, 'From Sydney', x + 75, y + 18, { size: 13, color: '#c9d5f2' });
    D.label(ctx, M.phaseName(E), x + 75, y + 130, { size: 13.5 });
    ctx.restore();
  }
  function tideStrip(d0, span, now, x, y, w, h, o) {
    // A small tide graph drawn on the stage.
    o = o || {};
    ctx.save();
    ctx.fillStyle = 'rgba(10,16,36,.9)'; ctx.strokeStyle = 'rgba(160,180,230,.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 10) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
    const px = t => x + 14 + (t - d0) / span * (w - 28), py = v => y + h - 22 - (v - 0.1) / 1.8 * (h - 44);
    ctx.strokeStyle = 'rgba(160,180,230,.25)'; ctx.lineWidth = 1;
    [0.5, 1, 1.5].forEach(v => { ctx.beginPath(); ctx.moveTo(x + 14, py(v)); ctx.lineTo(x + w - 14, py(v)); ctx.stroke(); });
    ctx.strokeStyle = '#7cc4ff'; ctx.lineWidth = 2.2; ctx.beginPath();
    const end = o.full ? d0 + span : Math.min(now, d0 + span);
    for (let i = 0; i <= 300; i++) { const t = d0 + span * i / 300; if (t > end) break; const v = M.tide(t, S); i ? ctx.lineTo(px(t), py(v)) : ctx.moveTo(px(t), py(v)); }
    ctx.stroke();
    if (now >= d0 && now <= d0 + span) { ctx.fillStyle = '#ff5d73'; ctx.beginPath(); ctx.arc(px(now), py(M.tide(now, S)), 4.5, 0, 7); ctx.fill(); }
    D.label(ctx, o.title || 'Water height at the beach', x + w / 2, y + 13, { size: 12.5, color: '#c9d5f2' });
    if (o.foot) D.label(ctx, o.foot, x + w / 2, y + h - 9, { size: 11.5, color: '#9fb0d0', weight: 500 });
    ctx.restore();
  }

  // ════════════════════════════════════════════════════════════════════════════════
  //  EXPLORE
  // ════════════════════════════════════════════════════════════════════════════════
  const ex = { d: null, playing: false, speed: 1 / 24, view: 'earthmoon', started: false, last: 0, uiAt: 0 };
  const SPEEDS = [['1 hour', 1 / 24], ['6 hours', 0.25], ['1 day', 1], ['1 week', 7]];
  const VIEWS = [['sky', 'From Sydney'], ['earthmoon', 'Earth and Moon'], ['orbit', 'Around the Sun'], ['globe', 'Day and night']];
  function nowD() { return M.dFromMs(Date.now()); }

  function drawExplore() {
    base();
    const d = ex.d, E = M.elongation(d), labels = isOn('labels');
    if (ex.view === 'sky') {
      D.drawSky(ctx, M.sky(d, S), { labels, time: labels ? when(d) : null });
    } else if (ex.view === 'earthmoon') {
      D.drawEarthMoon(ctx, { d, E, obs: obsAngle(d) }, { labels, tides: isOn('tides'), shadows: isOn('shadows'), eight: true, eightLabels: labels, sight: true, youLabel: 'You (Sydney)' });
      moonInset(E, 14, 14);
      if (isOn('tides')) tideStrip(d - 0.5, 1.5, d, 700, 456, 286, 150, { foot: 'Last 12 hours and the next 24', full: true });
    } else if (ex.view === 'orbit') {
      D.drawOrbit(ctx, { d }, { labels, sites: [S], siteLabels: labels, earthR: 46, poleLabels: labels });
      moonInset(E, 14, 14);
    } else {
      D.drawBigEarth(ctx, { d }, { labels, latCircle: S.lat });
      if (labels) {
        D.label(ctx, "Yellow: Sydney's daylight part of the day. Blue: its night.", 18, D.H - 40, { size: 13, color: '#c9d5f2', align: 'left', weight: 500 });
        D.label(ctx, 'The circle shows the path Sydney travels as Earth spins once.', 18, D.H - 18, { size: 13, color: '#c9d5f2', align: 'left', weight: 500 });
      }
    }
    if (labels && ex.view !== 'sky') D.label(ctx, when(d), 500, 22, { size: 16 });
  }
  function exploreNumbers() {
    const d = ex.d, E = M.elongation(d), nE = M.nextEclipse(d - 1);
    let age = M.norm(E) / 360 * M.SYNODIC; if (age > M.SYNODIC - 0.25) age = 0;
    const tideNow = M.tide(d, S), hi = M.nextHighTide(d, S);
    $('numbers').innerHTML = `
      <div><small>Moon phase</small><b>${M.phaseName(E)}</b><small>${Math.round(M.litFraction(E) * 100)}% of the face lit; ${age.toFixed(1)} days since new Moon</small></div>
      <div><small>Season in Sydney</small><b>${M.season(d, S)}</b><small>Noon Sun ${Math.round(M.noonAltitude(d, S))}° above the horizon</small></div>
      <div><small>Daylight in Sydney</small><b>${M.hoursText(M.dayLength(d, S))}</b><small>London: ${M.hoursText(M.dayLength(d, M.LONDON))}</small></div>
      <div><small>Distance to the Sun</small><b>${(M.sun(d).distKm / 1e6).toFixed(1)} million km</b><small>Moon: ${Math.round(M.moon(d).distKm / 1000).toLocaleString()} thousand km away</small></div>
      <div><small>Tide at the beach</small><b>${tideNow.toFixed(2)} m</b><small>${M.tideKind(E)}; next high tide ${hi ? M.timeText(M.solarHours(hi, S)) : ''}</small></div>
      <div><small>Next eclipse</small><b>${nE ? (nE.type === 'solar' ? 'Solar' : 'Lunar') : 'None soon'}</b><small>${nE ? M.dateText(nE.d) + (nE.type === 'solar' ? ' (seen from part of Earth)' : '') : ''}</small></div>`;
  }
  function exploreSide() {
    $('side').innerHTML = `
      <h2>Explore the Sun, Earth and Moon</h2>
      <p class="small">Run time forwards and watch what changes. Switch views to see the same moment from Sydney, from above the Earth and Moon, from out beside Earth's orbit, or side-on to day and night.</p>
      <div class="seg" id="viewSeg" role="group" aria-label="View">${VIEWS.map(([id, n]) => `<button type="button" data-v="${id}" aria-pressed="${ex.view === id}">${n}</button>`).join('')}</div>
      <h3>Time</h3>
      <div class="timebox"><b id="whenText"></b><span class="small muted">Sun time: noon is when the Sun is highest.</span></div>
      <div class="row">
        <button class="btn" type="button" id="playBtn">${ex.playing ? 'Pause' : 'Play'}</button>
        <div class="seg" id="speedSeg" role="group" aria-label="Speed">${SPEEDS.map(([n, v]) => `<button type="button" data-s="${v}" aria-pressed="${ex.speed === v}">${n}/s</button>`).join('')}</div>
      </div>
      <label class="slider">Time of day <input type="range" id="hourRange" min="0" max="23.75" step="0.25"> <span id="hourText"></span></label>
      <label class="slider">Date <input type="date" id="dateInput"></label>
      <h3>Jump to</h3>
      <div class="jumps">
        <button type="button" data-j="now">Right now</button>
        <button type="button" data-j="new">Next new Moon</button>
        <button type="button" data-j="first">Next first quarter</button>
        <button type="button" data-j="full">Next full Moon</button>
        <button type="button" data-j="dec">21 December</button>
        <button type="button" data-j="jun">21 June</button>
        <button type="button" data-j="ecl">Next eclipse</button>
        <button type="button" data-j="syd">Sydney eclipse 2028</button>
      </div>
      <p class="small muted" style="margin-top:12px">Try: jump to the next full Moon, then switch to <b>From Sydney</b> and drag the time of day. When does it rise? Then turn on <b>Tides</b> and <b>Shadows</b> in the Earth and Moon view.</p>
      <div class="row"><button class="btn ghost" type="button" data-mode-go="phases">Moon phase challenges →</button></div>`;
    $('viewSeg').querySelectorAll('button').forEach(b => b.onclick = () => { ex.view = b.dataset.v; setParam('view', ex.view); exploreSide(); drawExplore(); });
    $('speedSeg').querySelectorAll('button').forEach(b => b.onclick = () => { ex.speed = +b.dataset.s; exploreSide(); });
    $('playBtn').onclick = () => { ex.playing = !ex.playing; $('playBtn').textContent = ex.playing ? 'Pause' : 'Play'; ex.last = 0; if (ex.playing) loop(); };
    $('hourRange').oninput = e => { const h = +e.target.value; ex.d = ex.d - M.solarHours(ex.d, S) / 24 + h / 24; refreshExplore(); };
    $('dateInput').onchange = e => { const v = e.target.value; if (!v) return; const [y, m, dd] = v.split('-').map(Number); ex.d = M.dAt(y, m, dd, M.solarHours(ex.d, S), S); refreshExplore(); };
    $('side').querySelectorAll('[data-j]').forEach(b => b.onclick = () => jump(b.dataset.j));
    $('side').querySelectorAll('[data-mode-go]').forEach(b => b.onclick = () => setMode(b.dataset.modeGo));
    refreshExplore();
  }
  function jump(j) {
    const d = ex.d, y = new Date(M.msFromD(d)).getUTCFullYear();
    if (j === 'now') ex.d = nowD();
    else if (j === 'new') ex.d = M.nextNewMoon(d + 0.1);
    else if (j === 'first') ex.d = M.nextElongation(d + 0.1, 90);
    else if (j === 'full') ex.d = M.nextFullMoon(d + 0.1);
    else if (j === 'dec') { let t = M.dAt(y, 12, 21, 12, S); if (t < d) t = M.dAt(y + 1, 12, 21, 12, S); ex.d = t; }
    else if (j === 'jun') { let t = M.dAt(y, 6, 21, 12, S); if (t < d) t = M.dAt(y + 1, 6, 21, 12, S); ex.d = t; }
    else if (j === 'ecl') { const e = M.nextEclipse(d + 0.5); if (e) { ex.d = e.d; if (ex.view === 'sky' || ex.view === 'globe') ex.view = 'earthmoon'; } }
    else if (j === 'syd') { ex.d = M.dFromMs(Date.UTC(2028, 6, 22, 2, 55)); }
    if (j === 'ecl' || j === 'syd') { if (window.Layers && Layers.set) Layers.set('shadows', true); }
    exploreSide();
  }
  function refreshExplore() {
    const h = M.solarHours(ex.d, S);
    if ($('whenText')) $('whenText').textContent = when(ex.d);
    if ($('hourRange')) { $('hourRange').value = Math.round(h * 4) / 4; $('hourText').textContent = M.timeText(Math.round(h * 4) / 4); }
    if ($('dateInput')) { const dt = new Date(M.msFromD(ex.d) + S.lon / 15 * 3600000); $('dateInput').value = dt.toISOString().slice(0, 10); }
    exploreNumbers();
    drawExplore();
  }
  function loop(ts) {
    if (mode !== 'explore' || !ex.playing) return;
    if (ts) {
      const dt = ex.last ? Math.min(0.1, Math.max(0, (ts - ex.last) / 1000)) : 0;
      ex.last = ts;
      ex.d += dt * ex.speed;
      drawExplore();
      if (ts - ex.uiAt > 200) { ex.uiAt = ts; const h = M.solarHours(ex.d, S); if ($('whenText')) { $('whenText').textContent = when(ex.d); $('hourRange').value = Math.round(h * 4) / 4; $('hourText').textContent = M.timeText(Math.round(h * 4) / 4); } exploreNumbers(); }
    }
    requestAnimationFrame(loop);
  }

  // ════════════════════════════════════════════════════════════════════════════════
  //  PREDICT, OBSERVE, EXPLAIN
  // ════════════════════════════════════════════════════════════════════════════════
  // Each challenge: a scene to look at, a question with choices (some are pictures), then a rapid
  // zoom out (or a time-lapse) to the picture that shows what is really going on, then an explanation.
  const posChoice = (E, obs, extra) => Object.assign({ pic: cv => D.miniPositions(cv, E, obs) }, extra);
  function phaseOptions(Etrue, obs) {
    const snap = a => Math.round(M.norm(a) / 45) * 45 % 360;
    const c = snap(Etrue);
    const set = [c, snap(360 - c === c ? c + 90 : 360 - c), snap(c + 180), snap(c + 90)];
    const uniq = [...new Set(set)];
    while (uniq.length < 4) uniq.push(snap(uniq[uniq.length - 1] + 135));
    return uniq.slice(0, 4).map((E, i) => posChoice(E, obs, { correct: i === 0, alt: `Moon at the ${M.PHASES[M.phaseIndex(E)].name.toLowerCase()} position` }));
  }
  const em = (d, o) => () => D.drawEarthMoon(ctx, { d: d, E: M.elongation(d), obs: obsAngle(d) }, Object.assign({ labels: isOn('labels'), sight: true, horizon: true, youLabel: 'You (Sydney)' }, o || {}));
  const skyAt = (d, o) => () => D.drawSky(ctx, M.sky(d, S), Object.assign({ labels: isOn('labels'), time: isOn('labels') ? when(d) : null }, o || {}));
  const youFromSky = () => ({ x: 500, y: 600 });

  const TOPICS = {
    phases: { name: 'Moon phases', blurb: 'Look up at the Moon, then work out where the Sun, Earth and Moon must be.' },
    seasons: { name: 'Day, night and seasons', blurb: 'Why the Sun rises, why summer is hot, and why winter days are short.' },
    tides: { name: 'Tides', blurb: 'Two high tides a day, spring and neap tides, and why the tide is later each day.' },
    eclipses: { name: 'Eclipses', blurb: 'Solar and lunar eclipses, and why we do not get one every month.' }
  };

  function buildItems() {
    const I = { phases: [], seasons: [], tides: [], eclipses: [] };
    // ── Moon phases ──
    const p1 = findMoment(42, 18.75, 2027, 3), p2 = findMoment(92, 18.5, 2027, 4), p3 = findMoment(180, 20.5, 2027, 1), p4 = findMoment(270, 6.25, 2027, 5), p5 = findMoment(100, 15, 2027, 5), p6 = findMoment(135, 21, 2027, 6), p8 = findMoment(180, 12, 2027, 6);
    const lookItem = (d, intro, extraExplain) => ({
      scene: skyAt(d),
      q: 'Where must the Moon be in its orbit? Pick the picture that matches what you see.',
      legend: 'In each picture: Earth in the middle, sunlight coming from the right, and <b class="you">the red dot is you</b> in Sydney. We are looking down from far above the South Pole, so Australia is facing you.',
      intro,
      options: phaseOptions(M.elongation(d), obsAngle(d)),
      to: () => { const r = em(d)(); moonInset(M.elongation(d), 14, 14); return r; }, zoom: true,
      fromAnchor: youFromSky, toAnchor: r => r.you,
      obs: `Zooming out: the red dot is you in Sydney at ${M.timeText(M.solarHours(d, S))}. The dashed red line is your view of the Moon; the solid line through you is your horizon. You can only see things on the outer side of that line.`,
      explain: extraExplain
    });
    I.phases.push(lookItem(p1, `It is ${when(p1)}. The Sun has just set in the west. You look up and see a thin crescent Moon low in the west, lit on its <b>left</b>-hand side.`,
      `<p>The Sun always lights the half of the Moon that faces it. Here the Moon is only a little way round its orbit from the Sun, so from Earth we see mostly its <b>dark</b> half and just a thin sliver of the lit half: a <b>waxing crescent</b>.</p><p>It is close to the Sun in the sky, so it sets soon after the Sun. You only see a young crescent in the evening, low in the west.</p><p>From Australia, a waxing Moon is lit on the <b>left</b>. (In England they face south to see the Moon, the opposite way to us, so for them the lit side is on their right.)</p>`));
    I.phases.push(lookItem(p2, `It is ${when(p2)}, just after sunset. The Moon is high in the northern sky, and exactly half of it is lit: the <b>left</b> half.`,
      `<p>This is a <b>first quarter</b> Moon. It is a quarter of the way round its orbit, so it makes a right angle with the Sun and Earth. We see half of its lit half: half the face.</p><p>Because it is 90° from the Sun, it is highest in the sky at about sunset. It is called first <b>quarter</b> because of the orbit, even though we see a half-Moon.</p>`));
    I.phases.push(lookItem(p3, `It is ${when(p3)}. A bright, completely round Moon is rising in the north-east, opposite where the Sun just set.`,
      `<p>A <b>full Moon</b> is on the opposite side of Earth from the Sun, so the whole sunlit half faces us.</p><p>That also means it rises as the Sun sets, is highest at about midnight, and sets at sunrise. A full Moon is up all night.</p><p>It is not in Earth's shadow: the Moon's orbit is tilted a little, so it usually passes just above or below the shadow. When it does go through the shadow, we get a lunar eclipse.</p>`));
    I.phases.push(lookItem(p4, `It is ${when(p4)}, before school. The sky is getting light in the east. High in the north you can see half a Moon, lit on the <b>right</b>.`,
      `<p>This is a <b>last quarter</b> Moon: three quarters of the way round its orbit, at a right angle to the Sun again, but on the other side. It is highest at about sunrise.</p><p>The lit half now faces the other way, so from Australia we see the <b>right</b> half lit. After this, the lit part shrinks (wanes) to a crescent and then a new Moon.</p>`));
    I.phases.push(lookItem(p5, `It is ${when(p5)}, a sunny afternoon. The Sun is in the west, and you can see a pale Moon in the blue sky in the east, a bit more than half lit, on the side facing the Sun.`,
      `<p>Yes, you can see the Moon in the daytime! The Moon is up for about 12 hours each day, and for much of the month some of those hours are in daylight.</p><p>This Moon is a bit past first quarter, so it is just over a quarter of the way round its orbit. It rose around midday and will be highest after sunset.</p><p>Notice the lit side points towards the Sun in the sky. It always does.</p>`));
    I.phases.push({
      scene: em(p6, { sight: true }),
      q: 'From Sydney, what shape will this Moon look like?',
      intro: `Here is a view from far above the Earth and Moon at ${when(p6)}. The Sun is far away to the right. You are the red dot.`,
      options: [
        { pic: cv => D.miniMoon(cv, 135), correct: true, alt: 'Mostly lit, lit on the left' },
        { pic: cv => D.miniMoon(cv, 135, { flip: true }), alt: 'Mostly lit, lit on the right' },
        { pic: cv => D.miniMoon(cv, 45), alt: 'A thin crescent lit on the left' },
        { pic: cv => D.miniMoon(cv, 180), alt: 'A full Moon' }
      ],
      to: skyAt(p6), zoom: 'in', fromAnchor: r => r.you, toAnchor: () => ({ x: 500, y: 600 }),
      obs: 'Zooming in to Sydney: a waxing gibbous Moon, high in the north. More than half of the face is lit, on the left.',
      explain: `<p>Look at the top view: the Moon is more than a quarter of the way round, so from Earth you can see most of its lit half. That is a <b>gibbous</b> Moon ("gibbous" means humped).</p><p>It is <b>waxing</b> (growing) because it is on its way to full Moon. From Australia, a waxing Moon is lit on the <b>left</b>: the side facing the Sun, which has set in the west.</p>`
    });
    I.phases.push({
      scene: skyAt(p3),
      q: 'In about a week, what will the Moon look like?',
      intro: `It is a full Moon tonight (${M.dateText(p3)}). The Moon takes about 29.5 days to go through all its phases.`,
      options: [
        { pic: cv => D.miniMoon(cv, 270), correct: true, alt: 'Half lit, on the right' },
        { pic: cv => D.miniMoon(cv, 90), alt: 'Half lit, on the left' },
        { pic: cv => D.miniMoon(cv, 2), alt: 'A new Moon' },
        { pic: cv => D.miniMoon(cv, 180), alt: 'Still full' }
      ],
      to: em(p3), zoom: true, fromAnchor: youFromSky, toAnchor: r => r.you,
      after: { dur: 4.5, draw: p => { const d = p3 + 7.4 * ease(p); D.drawEarthMoon(ctx, { d: d, E: M.elongation(d), obs: obsAngle(d) }, { labels: isOn('labels'), youLabel: 'You (Sydney)' }); moonInset(M.elongation(d), 14, 14); D.label(ctx, 'Day ' + (7.4 * ease(p)).toFixed(1), 500, 34, { size: 22 }); } },
      obs: 'In 7 or 8 days the Moon travels a quarter of the way round its orbit. It ends up at a right angle to the Sun again: a last quarter Moon, lit on the right.',
      explain: `<p>Full Moon to last quarter is a quarter of the 29.5-day cycle, so about <b>7 days</b>. On the way, the lit part shrinks (<b>wanes</b>): full, waning gibbous, last quarter.</p><p>From Australia, a waning Moon is lit on the <b>right</b>. A last quarter Moon rises around midnight, so you see it best in the early morning.</p>`
    });
    I.phases.push({
      scene: skyAt(p8, { moonHint: false }),
      q: 'It is a full Moon today. Can you see it at midday?',
      intro: `It is ${when(p8)}, and today is a full Moon. You look all around the sky at lunchtime.`,
      options: [
        { text: 'Yes: it is high in the north, just hard to see because the sky is bright.' },
        { text: 'No: at midday a full Moon is on the far side of Earth, below the horizon.', correct: true },
        { text: 'Yes, but only in winter.' },
        { text: 'No: the full Moon is hidden in Earth\'s shadow during the day.' }
      ],
      to: em(p8), zoom: true, fromAnchor: youFromSky, toAnchor: r => r.you,
      obs: 'Zooming out: at midday you are on the side of Earth facing the Sun. The full Moon is on the opposite side, below your horizon. It is daytime for you and the Moon is in the night sky of people on the other side of the world.',
      explain: `<p>A full Moon is opposite the Sun. When the Sun is up, the full Moon is down: it rises at sunset and sets at sunrise. So you never see a full Moon at midday.</p><p>Other phases <b>can</b> be seen in daylight. A first quarter Moon is in the afternoon sky, and a last quarter Moon is in the morning sky.</p><p>The full Moon is not in Earth's shadow. If it were, that would be a lunar eclipse.</p>`
    });

    // ── Day, night and seasons ──
    const sunrise = M.dAt(2027, 3, 20, 6.5, S), dec21 = M.dAt(2026, 12, 21, 12, S), jun21 = M.dAt(2027, 6, 21, 12, S), jan3 = M.dAt(2027, 1, 3, 12, S);
    const groundAt = (d, title) => () => D.drawGround(ctx, { alt: M.noonAltitude(d, S) }, { labels: isOn('labels'), numbers: isOn('numbers'), title });
    I.seasons.push({
      scene: skyAt(sunrise, { moonHint: false }),
      q: 'Why does the Sun rise in the east every morning?',
      intro: `It is ${when(sunrise)}. The Sun has just come up over the horizon in the east.`,
      options: [
        { text: 'Earth spins towards the east, which turns us round to face the Sun.', correct: true },
        { text: 'The Sun travels around Earth once a day.' },
        { text: 'Earth travels around the Sun once a day.' },
        { text: 'The Moon moves out of the way at sunrise.' }
      ],
      to: em(sunrise, { sight: false }), zoom: true, fromAnchor: () => ({ x: 950, y: 520 }), toAnchor: r => r.you,
      after: { dur: 5, draw: p => { const d = sunrise + ease(p); D.drawEarthMoon(ctx, { d: d, E: M.elongation(d), obs: obsAngle(d) }, { labels: isOn('labels'), horizon: true, youLabel: 'You (Sydney)' }); D.label(ctx, M.timeText(M.solarHours(d, S)), 500, 34, { size: 22 }); } },
      obs: 'Zooming out, then running one day: Earth spins once every 24 hours. You are carried from the night side into sunlight (sunrise), across the day side, and back into the night side (sunset).',
      explain: `<p><b>Day and night</b> happen because Earth <b>spins</b> (rotates) on its axis once every 24 hours. The half facing the Sun has day; the other half has night.</p><p>Earth spins towards the <b>east</b>, so the Sun first appears over the eastern horizon and seems to move across the sky to the west. The Sun is not moving around us: we are turning.</p><p>A <b>year</b> is different: that is one trip <b>around</b> the Sun (365¼ days).</p>`
    });
    I.seasons.push({
      scene: groundAt(dec21, 'Sydney beach at noon, ' + M.dateText(dec21)),
      q: "Which picture shows Earth's position and tilt today?",
      intro: `It is noon on ${M.dateText(dec21)}, the first day of summer in Sydney. The Sun is very high and your shadow is tiny.`,
      options: [
        { pic: cv => D.miniOrbit(cv, { side: 'right', lean: 'right' }), correct: true, alt: 'Earth on the right of the Sun, North Pole leaning away from the Sun' },
        { pic: cv => D.miniOrbit(cv, { side: 'left', lean: 'right' }), alt: 'Earth on the left of the Sun, North Pole leaning towards the Sun' },
        { pic: cv => D.miniOrbit(cv, { side: 'right', close: true, tilt: 0 }), alt: 'Earth close to the Sun with no tilt' },
        { pic: cv => D.miniOrbit(cv, { side: 'right', lean: 'left' }), alt: 'Earth on the right, North Pole leaning towards the Sun' }
      ],
      to: () => D.drawOrbit(ctx, { d: dec21 + 2.5 / 24 }, { labels: isOn('labels'), sites: [S], siteLabels: isOn('labels'), earthR: 64, poleLabels: true }),
      zoom: true, fromAnchor: r => r.post, toAnchor: r => (r.sites && r.sites.Sydney) || r.earth,
      obs: "Zooming out from the beach: in December the Southern Hemisphere (where Sydney is) leans towards the Sun. Earth's axis always points the same way in space, so as Earth goes round, which half leans towards the Sun swaps.",
      explain: `<p>Earth is tilted about <b>23.5°</b>, and the tilt always points the same way in space. In <b>December</b> the bottom half of Earth (the Southern Hemisphere) leans <b>towards</b> the Sun, so Australia has summer. In <b>June</b> it leans away: winter.</p><p>Leaning towards the Sun means the Sun climbs higher in the sky and stays up longer each day. Higher Sun plus longer days = more heating = summer.</p>`
    });
    I.seasons.push({
      scene: () => { D.drawGround(ctx, { alt: M.noonAltitude(jan3, S) }, { x0: 0, w: 500, clip: true, labels: isOn('labels'), numbers: isOn('numbers'), title: 'Sydney, noon' }); D.drawGround(ctx, { alt: M.noonAltitude(jan3, M.LONDON) }, { x0: 500, w: 500, clip: true, labels: isOn('labels'), numbers: isOn('numbers'), title: 'London, noon', beam: true }); ctx.fillStyle = '#04060f'; ctx.fillRect(498, 0, 4, 640); return { post: { x: 250, y: 420 } }; },
      q: 'Earth is closest to the Sun on about 3 January. Is that why it is summer in Sydney then?',
      intro: `It is noon on ${M.dateText(jan3)}. Earth is about 147 million km from the Sun today, its closest all year. In July it is about 152 million km away.`,
      options: [
        { text: 'Yes: being 5 million km closer makes Earth hotter.' },
        { text: 'No: London is the same distance from the Sun today, and it is winter there.', correct: true },
        { text: 'Yes: the Sun gives out more heat in January.' },
        { text: "No: Earth's distance from the Sun never changes." }
      ],
      to: () => D.drawOrbit(ctx, { d: jan3 + 2.5 / 24 }, { labels: isOn('labels'), sites: [S, Object.assign({ color: '#ffd25e', showHidden: true }, M.LONDON)], siteLabels: true, earthR: 64, poleLabels: true }),
      zoom: true, fromAnchor: r => r.post, toAnchor: r => (r.sites && r.sites.Sydney) || r.earth,
      obs: 'Zooming out: Sydney and London are on the same planet, the same distance from the Sun, on the same day. Sydney is leaning towards the Sun (summer) and London is leaning away (winter).',
      explain: `<p>The distance changes only about 3% through the year. That is far too small to cause seasons. If distance caused seasons, the whole world would have summer at the same time, but the Northern and Southern Hemispheres have <b>opposite</b> seasons.</p><p>Seasons are caused by the <b>tilt</b>. It is a coincidence that Earth is closest to the Sun during the Southern Hemisphere's summer.</p>`
    });
    I.seasons.push({
      scene: groundAt(dec21, 'Noon in Sydney, 21 December'),
      q: 'At noon on 21 June, how high will the Sun be in Sydney?',
      intro: `At noon on 21 December, the Sun is about ${Math.round(M.noonAltitude(dec21, S))}° above the horizon: almost overhead. The 1 m post has a very short shadow.`,
      options: [
        { text: `About the same, ${Math.round(M.noonAltitude(dec21, S))}°: it is still noon.` },
        { text: `Much lower: about ${Math.round(M.noonAltitude(jun21, S))}°.`, correct: true },
        { text: 'Higher: straight overhead, 90°.' },
        { text: 'It will not rise at all.' }
      ],
      to: null,
      after: { dur: 5, draw: p => { const d = dec21 + 182 * ease(p); D.drawGround(ctx, { alt: M.noonAltitude(d, S) }, { labels: isOn('labels'), numbers: true, title: 'Noon in Sydney, ' + M.dateText(d) }); } },
      final: () => { D.drawGround(ctx, { alt: M.noonAltitude(dec21, S) }, { x0: 0, w: 500, clip: true, labels: isOn('labels'), numbers: true, title: '21 December' }); D.drawGround(ctx, { alt: M.noonAltitude(jun21, S) }, { x0: 500, w: 500, clip: true, labels: isOn('labels'), numbers: true, title: '21 June' }); ctx.fillStyle = '#04060f'; ctx.fillRect(498, 0, 4, 640); },
      obs: `Over six months the noon Sun sinks from ${Math.round(M.noonAltitude(dec21, S))}° to ${Math.round(M.noonAltitude(jun21, S))}°. The post's shadow grows from about ${(1 / Math.tan(M.noonAltitude(dec21, S) * M.RAD)).toFixed(1)} m to ${(1 / Math.tan(M.noonAltitude(jun21, S) * M.RAD)).toFixed(1)} m, and the same beam of sunlight spreads over almost twice the area of sand.`,
      explain: `<p>In winter the Southern Hemisphere leans away from the Sun, so the Sun stays <b>low</b> in the northern sky, even at noon.</p><p>Low sunlight comes in at a slant and <b>spreads out</b> over more ground (like tilting a torch), so each square metre gets less energy. That, plus shorter days, makes winter cold.</p><p>Bonus: you can see the difference in shadows. Winter shadows at noon are much longer than summer ones.</p>`
    });
    I.seasons.push({
      scene: () => D.drawBigEarth(ctx, { d: dec21 }, { labels: isOn('labels'), latCircle: S.lat }),
      q: 'How much daylight will Sydney get on 21 June?',
      intro: `On ${M.dateText(dec21)}, Sydney gets about ${M.hoursText(M.dayLength(dec21, S))} of daylight. The circle shows Sydney's path as Earth spins: yellow is the part in daylight, blue is night.`,
      options: [
        { text: 'About 10 hours', correct: true },
        { text: 'About 12 hours' },
        { text: 'About 14 and a half hours, the same as December' },
        { text: '24 hours: the Sun never sets' }
      ],
      to: null,
      after: { dur: 5, draw: p => { const d = dec21 + 182 * ease(p); D.drawBigEarth(ctx, { d }, { labels: isOn('labels'), latCircle: S.lat }); D.label(ctx, M.dateText(d) + ': ' + M.hoursText(M.dayLength(d, S)) + ' of daylight', 500, 34, { size: 19 }); } },
      obs: `As the year goes on, the South Pole turns from leaning towards the Sun to leaning away. Less of Sydney's circle is in sunlight, so the days get shorter: ${M.hoursText(M.dayLength(jun21, S))} on 21 June. (Look at Antarctica: in June it gets no sunlight at all.)`,
      explain: `<p>When your half of Earth leans towards the Sun, more than half of your daily circle is in sunlight: <b>long days</b>, short nights. When it leans away, less than half is: <b>short days</b>.</p><p>Short days and a low Sun together make winter. Near the poles the effect is extreme: months of darkness in winter and the "midnight Sun" in summer.</p>`
    });
    I.seasons.push({
      scene: () => D.drawOrbit(ctx, { d: dec21 }, { labels: isOn('labels'), sites: [S], earthR: 46 }),
      q: "What would happen if Earth's axis were not tilted at all?",
      intro: "Here is Earth's orbit with its real 23.5° tilt. Imagine straightening Earth up so the axis is at right angles to the orbit.",
      options: [
        { text: 'There would be no seasons: the same weather pattern all year.', correct: true },
        { text: 'It would be summer all year everywhere.' },
        { text: 'The seasons would be twice as strong.' },
        { text: 'There would be no day and night.' }
      ],
      to: null,
      after: { dur: 6, draw: p => { const d = dec21 + 365 * p; const tilt = 23.44 * (1 - clamp(p * 4, 0, 1)); D.drawOrbit(ctx, { d, tilt }, { labels: isOn('labels'), sites: [S], earthR: 46 }); D.label(ctx, `Tilt ${tilt.toFixed(0)}°   ${M.dateText(d)}   Sydney noon Sun ${Math.round(noonAltTilt(d, tilt))}°`, 500, 34, { size: 17 }); } },
      final: () => { D.drawOrbit(ctx, { d: jun21, tilt: 0.0001 }, { labels: isOn('labels'), sites: [S], earthR: 46 }); D.label(ctx, `No tilt: Sydney's noon Sun is ${Math.round(noonAltTilt(jun21, 0))}° every day`, 500, 34, { size: 17 }); },
      obs: `With no tilt, Sydney's noon Sun would sit at about ${Math.round(noonAltTilt(jun21, 0))}° every day of the year, and every day would be 12 hours long. No summer, no winter.`,
      explain: `<p>Seasons exist <b>only because of the tilt</b>. With no tilt, every place would get the same angle of sunlight and the same day length all year round. The equator would still be hot and the poles cold, but nothing would change through the year.</p><p>Day and night would still happen, because Earth would still spin.</p>`
    });

    // ── Tides ──
    let t1 = null; { const d0 = M.dAt(2027, 3, 1, 6, S); for (let i = 0; i < 40 && !t1; i++) { const h = M.nextHighTide(d0 + i, S); if (Math.abs(M.solarHours(h, S) - 9) < 0.2) t1 = h; } }
    const t1b = M.nextHighTide(t1 + 0.3, S), t1c = M.nextHighTide(t1b + 0.3, S);
    const lateMin = Math.round((t1c - t1 - 1) * 1440 / 5) * 5;
    const pierAt = d => () => D.drawPier(ctx, { h: M.tide(d, S), hours: M.solarHours(d, S) }, { labels: isOn('labels'), time: when(d) });
    const tidesEM = d => D.drawEarthMoon(ctx, { d: d, E: M.elongation(d), obs: obsAngle(d) }, { labels: isOn('labels'), tides: true, youLabel: 'You (Sydney)' });
    I.tides.push({
      scene: pierAt(t1),
      q: 'How many high tides does this beach get each day?',
      intro: `It is ${when(t1)}. The tide is high: the water is right up the pier posts and the boat is floating.`,
      options: [{ text: 'One' }, { text: 'Two', correct: true }, { text: 'Four' }, { text: 'It changes randomly with the weather' }],
      to: () => tidesEM(t1), zoom: true, fromAnchor: r => r.board, toAnchor: r => r.you,
      after: { dur: 7, draw: p => { const d = t1 + 1.05 * p; tidesEM(d); tideStrip(t1, 1.05, d, 690, 470, 296, 150, { foot: 'Next 25 hours' }); D.label(ctx, M.timeText(M.solarHours(d, S)), 500, 34, { size: 22 }); } },
      obs: `Zooming out, then running 25 hours: the ocean has two bulges, one facing the Moon and one on the far side. As Earth spins, Sydney passes through both, so the water rises twice: high tides at about ${M.timeText(M.solarHours(t1, S))} and ${M.timeText(M.solarHours(t1b, S))}.`,
      explain: `<p>The Moon's gravity pulls hardest on the side of Earth closest to it, so water piles up in a <b>bulge</b> facing the Moon. On the far side, the Moon pulls the water <b>least</b>, so it gets "left behind" in a second bulge.</p><p>Earth spins through both bulges each day, so most beaches get <b>two high tides and two low tides</b> about every 24 hours and 50 minutes.</p>`
    });
    const t2 = M.dAt(2027, 4, 9, 13, S);
    I.tides.push({
      scene: () => D.drawEarthMoon(ctx, { d: t2, E: M.elongation(t2), obs: null }, { labels: isOn('labels') }),
      q: 'Where are the high tides? Pick the picture with the water bulges in the right place.',
      intro: 'Here are Earth and the Moon from far above. Imagine the oceans can move freely. Where does the water pile up?',
      options: (() => { const E = M.elongation(t2); return [
        { pic: cv => D.miniPositions(cv, E, null, { tides: E }), correct: true, alt: 'Two bulges in line with the Moon' },
        { pic: cv => D.miniPositions(cv, E, null, { tides: E + 90 }), alt: 'Two bulges at right angles to the Moon' },
        { pic: cv => D.miniPositions(cv, E, null, { tides: 0 }), alt: 'Two bulges in line with the Sun' },
        { pic: cv => D.miniPositions(cv, E, null, { tideOne: E }), alt: 'One bulge, facing the Moon only' }]; })(),
      to: null,
      after: { dur: 3, draw: p => { const s = ease(p); D.drawEarthMoon(ctx, { d: t2, E: M.elongation(t2), obs: null }, { labels: isOn('labels'), tides: true, tideSizes: { mean: 1, moon: 0.6 * s, sun: 0.25 * s } }); } },
      obs: 'The water bulges out in line with the Moon: one bulge on the side facing the Moon and another on the opposite side. (The Sun makes smaller bulges too, which add a little stretch.)',
      explain: `<p>Gravity gets weaker with distance. The near side of Earth is pulled towards the Moon <b>more</b> than Earth's centre, and the far side <b>less</b>. That difference stretches the oceans into two bulges along the Earth-Moon line.</p><p>That is why there are two high tides, not one.</p>`
    });
    const t3 = findMoment(180, 20.5, 2027, 1);
    I.tides.push({
      scene: skyAt(t3),
      q: 'Tonight is a full Moon. How will the tides this week compare with next week?',
      intro: `It is ${when(t3)} and there is a full Moon rising. Think about where the Sun and Moon are.`,
      options: [
        { text: 'Bigger range this week: higher high tides and lower low tides.', correct: true },
        { text: 'Smaller range this week.' },
        { text: 'The same: only the Moon matters.' },
        { text: 'No tides at all during a full Moon.' }
      ],
      to: () => tidesEM(t3), zoom: true, fromAnchor: youFromSky, toAnchor: r => r.you,
      after: { dur: 7, draw: p => { const d = t3 + 15 * p; tidesEM(d); moonInset(M.elongation(d), 14, 14); tideStrip(t3, 15, d, 640, 470, 346, 150, { title: 'Water height, next 15 days', foot: M.tideKind(M.elongation(d)) }); } },
      obs: 'At full Moon the Sun, Earth and Moon are in a line, so the Sun\'s bulges add to the Moon\'s: big <b>spring tides</b>. A week later, at the last quarter, the Sun pulls at right angles and partly cancels them: small <b>neap tides</b>. Then the range grows again towards new Moon.',
      explain: `<p>The <b>Sun</b> also makes tidal bulges, a bit less than half the size of the Moon's (it is much bigger, but much further away).</p><p>At <b>new and full Moon</b> the bulges line up and add together: <b>spring tides</b>, the biggest range. ("Spring" means the water springs up, nothing to do with the season.)</p><p>At the <b>quarter Moons</b> they are at right angles: <b>neap tides</b>, the smallest range. Spring and neap tides each come round twice a month.</p>`
    });
    I.tides.push({
      scene: pierAt(t1),
      q: 'When will the morning high tide be tomorrow?',
      intro: `High tide this morning was at about ${M.timeText(M.solarHours(t1, S))}.`,
      options: [
        { text: 'At the same time tomorrow' },
        { text: `About ${lateMin} minutes later`, correct: true },
        { text: `About ${lateMin} minutes earlier` },
        { text: 'At the same time, but in the evening' }
      ],
      to: () => tidesEM(t1), zoom: true, fromAnchor: r => r.board, toAnchor: r => r.you,
      after: { dur: 6, draw: p => { const d = t1 + (t1c - t1) * ease(p); tidesEM(d); tideStrip(t1, 1.1, d, 690, 470, 296, 150, { foot: 'Today and tomorrow morning' }); D.label(ctx, M.timeText(M.solarHours(d, S)), 500, 34, { size: 22 }); } },
      obs: `After one spin (24 hours), Sydney is back where it started, but the Moon has moved about 12° along its orbit, and the bulges moved with it. Earth has to turn a little further to catch up: the next morning high tide is at about ${M.timeText(M.solarHours(t1c, S))}.`,
      explain: `<p>The Moon orbits Earth in the same direction Earth spins, about 12° a day. So the tidal bulges creep forward each day, and the tides arrive about <b>50 minutes later</b> each day (the same reason the Moon rises about 50 minutes later each night).</p><p>Real tide tables show this: the tide times slide later every day through the month.</p>`
    });

    // ── Eclipses ──
    const sol = M.dFromMs(Date.UTC(2028, 6, 22, 2, 55)), lun = M.dFromMs(Date.UTC(2026, 2, 3, 11, 33));
    const lineups = [
      { pic: cv => D.miniLineup(cv, 'SME'), alt: 'Sun, Moon, Earth in a line' },
      { pic: cv => D.miniLineup(cv, 'SEM'), alt: 'Sun, Earth, Moon in a line' },
      { pic: cv => D.miniLineup(cv, 'right'), alt: 'Moon at a right angle' },
      { pic: cv => D.miniLineup(cv, 'MSE'), alt: 'Moon behind the Sun' }
    ];
    const emShadow = d => () => D.drawEarthMoon(ctx, { d: d, E: M.elongation(d), obs: obsAngle(d), red: M.shadowDepth(d) }, { labels: isOn('labels'), shadows: true, sight: true, youLabel: 'You (Sydney)' });
    I.eclipses.push({
      scene: skyAt(sol, { eclipse: { type: 'solar', amount: 1 } }),
      q: 'Which picture shows where the Sun, Moon and Earth are right now?',
      intro: `It is ${when(sol)}. The sky has gone dark in the middle of the day, and there is a black disc with a glowing ring where the Sun should be. (This total eclipse really will happen over Sydney.)`,
      options: lineups.map((o, i) => Object.assign({ correct: i === 0 }, o)),
      to: emShadow(sol), zoom: true, fromAnchor: youFromSky, toAnchor: r => r.you,
      obs: "Zooming out: the Moon is exactly between the Sun and Earth. Its shadow falls on Earth, and Sydney is right inside it.",
      explain: `<p>A <b>solar eclipse</b> happens when the <b>Moon</b> passes between the Sun and Earth and blocks the Sun. The order is Sun, Moon, Earth, so it can only happen at a <b>new Moon</b>.</p><p>The Moon's shadow is small, so only people in a narrow path on Earth see a total eclipse.</p><p>⚠️ Never look at the Sun, even during an eclipse, without proper eclipse glasses.</p>`
    });
    I.eclipses.push({
      scene: skyAt(lun, { eclipse: { type: 'lunar', depth: 1 } }),
      q: 'The full Moon has turned a deep red. What is lined up?',
      intro: `It is ${when(lun)}. The full Moon, high in the north-east, has slowly turned a coppery red.`,
      options: lineups.map((o, i) => Object.assign({ correct: i === 1 }, o)),
      to: emShadow(lun), zoom: true, fromAnchor: youFromSky, toAnchor: r => r.you,
      obs: "Zooming out: Earth is between the Sun and the Moon, and the Moon is inside Earth's shadow.",
      explain: `<p>A <b>lunar eclipse</b> happens when <b>Earth</b> is between the Sun and Moon, and Earth's shadow falls on the Moon. The order is Sun, Earth, Moon, so it can only happen at a <b>full Moon</b>.</p><p>Why red? Earth's atmosphere bends a little sunlight into the shadow. On the way through, the blue light is scattered away (that is why our sky is blue) and the red light gets through, like the light of every sunrise and sunset on Earth at once.</p>`
    });
    const n0 = M.nextNewMoon(M.dAt(2027, 3, 1, 0, S));
    const newMoons = []; { let t = n0; for (let i = 0; i < 6; i++) { newMoons.push(t); t = M.nextNewMoon(t + 2); } }
    I.eclipses.push({
      scene: () => D.drawEarthMoon(ctx, { d: n0, E: M.elongation(n0), obs: null }, { labels: isOn('labels'), shadows: true }),
      q: "The Sun, Moon and Earth line up like this at every new Moon. So why isn't there a solar eclipse every month?",
      intro: `This is the new Moon of ${M.dateText(n0)}, seen from above. It looks lined up, but there was no eclipse.`,
      options: [
        { text: "The Moon's orbit is tilted, so it usually passes above or below the Sun.", correct: true },
        { text: 'The Moon is usually too small to block the Sun.' },
        { text: 'Clouds usually get in the way.' },
        { text: 'The Moon moves too fast to block the Sun.' }
      ],
      to: null,
      after: { dur: 7.5, draw: p => { const i = Math.min(5, Math.floor(p * 6)); const d = newMoons[i]; D.drawSide(ctx, { d, E: M.elongation(d), lat: M.moon(d).lat }, { labels: isOn('labels') }); const e = M.eclipseAt(d); D.label(ctx, 'New Moon, ' + M.dateText(d) + (e ? ': SOLAR ECLIPSE' : ': no eclipse'), 500, 34, { size: 19, color: e ? '#ffd25e' : '#e9eefb' }); } },
      obs: "Turning to a side view and stepping through six new Moons: most months the Moon passes above or below the line from the Sun to Earth, so its shadow misses us. Only when a new Moon happens right where the orbits cross do we get a solar eclipse.",
      explain: `<p>The Moon's orbit is tilted about <b>5°</b> compared with Earth's orbit around the Sun. From above it looks lined up, but from the side the Moon is usually a little <b>above or below</b> the line.</p><p>The two orbits cross at two points. Eclipses can only happen when a new or full Moon happens near a crossing point, which works out to a few times a year (the "eclipse seasons").</p>`
    });
    I.eclipses.push({
      scene: () => D.drawEarthMoon(ctx, { d: lun, E: M.elongation(lun), obs: null, red: M.shadowDepth(lun) }, { labels: isOn('labels'), shadows: true }),
      q: 'During a lunar eclipse, who on Earth can see it?',
      intro: "Here is a lunar eclipse from above: the Moon is in Earth's shadow.",
      options: [
        { text: 'Everyone on the night side of Earth (if it is not cloudy).', correct: true },
        { text: 'Only people in a narrow strip of Earth.' },
        { text: 'Only people near the equator.' },
        { text: 'Everyone on Earth, day or night.' }
      ],
      to: null,
      after: { dur: 2.5, draw: p => { D.drawEarthMoon(ctx, { d: lun, E: M.elongation(lun), obs: null, red: M.shadowDepth(lun) }, { labels: isOn('labels'), shadows: true }); ctx.save(); ctx.globalAlpha = 0.45 * ease(p); ctx.fillStyle = '#ff9fb0'; ctx.beginPath(); ctx.arc(D.EM.x, D.EM.y, D.EM.R + 1, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill(); ctx.restore(); D.label(ctx, 'Everyone on this half can see the eclipsed Moon', D.EM.x - 80, D.EM.y + D.EM.R + 48, { size: 15, color: '#ffc2cb' }); } },
      obs: 'Everyone on the night side of Earth can see the Moon, so everyone there sees it go red. A lunar eclipse lasts a few hours, and it is safe to watch.',
      explain: `<p>In a <b>lunar</b> eclipse, the Moon itself goes dark, so anyone who can see the Moon (the whole night side) sees the eclipse. That is why lunar eclipses are much easier to catch.</p><p>In a <b>solar</b> eclipse, the Moon's small shadow only covers a narrow path on Earth, so you have to be in the right place.</p>`
    });
    const before = M.dFromMs(Date.UTC(2028, 6, 22, 1, 25));
    I.eclipses.push({
      scene: skyAt(before),
      q: 'What phase is the Moon on the day of a total solar eclipse?',
      intro: `It is ${when(before)}. In about 90 minutes, Sydney will have its first total solar eclipse in well over a century. Where is the Moon? You cannot see it.`,
      options: [
        { text: 'New Moon', correct: true }, { text: 'Full Moon' }, { text: 'First quarter' }, { text: 'Any phase' }
      ],
      to: () => { const d = M.dFromMs(Date.UTC(2028, 6, 22, 2, 55)); return D.drawSide(ctx, { d, E: M.elongation(d), lat: M.moon(d).lat }, { labels: isOn('labels') }); },
      zoom: true, fromAnchor: youFromSky, toAnchor: r => r.earth,
      pre: { dur: 5, draw: p => { const d = before + (sol - before) * ease(p); D.drawSky(ctx, M.sky(d, S), { labels: isOn('labels'), time: when(d), eclipse: { type: 'solar', amount: ease(p) } }); } },
      obs: 'The Moon slides across the Sun and the sky goes dark. Zooming out to a side view: the Moon is right on the line between the Sun and Earth, at new Moon, so its shadow hits Earth.',
      explain: `<p>A solar eclipse needs the Moon between the Sun and Earth, which is the <b>new Moon</b> position. At new Moon the Moon's dark side faces us, so you cannot see it until it covers the Sun.</p><p>Total eclipses of the Sun are rare in any one place: on average a spot on Earth gets one every few hundred years. <b>Mark your calendar: 22 July 2028.</b></p>`
    });
    return I;
  }

  let ITEMS = null, poe = null;
  function startTopic(topic, q) {
    ITEMS = ITEMS || buildItems();
    poe = { topic, i: clamp((q || 1) - 1, 0, ITEMS[topic].length - 1), right: 0, done: 0, state: 'predict', pick: null, anim: null };
    showItem();
  }
  function item() { return ITEMS[poe.topic][poe.i]; }
  let lastScene = null;
  function drawStatic() {
    base();
    const it = item();
    if (poe.state === 'predict') lastScene = it.scene() || {};
    else if (it.final) it.final();
    else if (it.after) it.after.draw(1);
    else if (it.to) it.to();
  }
  function choicesHtml(it) {
    const pics = it.options.some(o => o.pic);
    return `<div class="${pics ? 'picgrid' : 'choices'}">${it.options.map((o, k) => `<button type="button" class="choice${pics ? ' pic' : ''}" data-k="${k}" aria-pressed="false" ${o.alt ? `aria-label="${esc(o.alt)}"` : ''}>${o.pic ? `<canvas width="300" height="200"></canvas><span class="letter">${'ABCD'[k]}</span>` : esc(o.text)}</button>`).join('')}</div>`;
  }
  function showItem() {
    const it = item(), list = ITEMS[poe.topic];
    poe.state = 'predict'; poe.pick = null;
    $('side').innerHTML = `
      <div class="step">${esc(TOPICS[poe.topic].name)}: ${poe.i + 1} of ${list.length}</div>
      <div class="poe"><span class="on">1 Predict</span><span>2 Observe</span><span>3 Explain</span></div>
      <p>${it.intro}</p>
      <p class="q">${esc(it.q)}</p>
      ${it.legend ? `<p class="legend small">${it.legend}</p>` : ''}
      ${choicesHtml(it)}
      <div class="row"><button class="btn" type="button" id="lockBtn" disabled>Lock in my prediction</button></div>`;
    $('side').querySelectorAll('.choice').forEach(b => {
      const o = it.options[+b.dataset.k];
      if (o.pic) o.pic(b.querySelector('canvas'));
      b.onclick = () => { if (poe.state !== 'predict') return; poe.pick = +b.dataset.k; $('side').querySelectorAll('.choice').forEach(c => { c.classList.toggle('sel', c === b); c.setAttribute('aria-pressed', c === b); }); $('lockBtn').disabled = false; };
    });
    $('lockBtn').onclick = observe;
    stopAnim();
    drawStatic();
  }
  function stopAnim() { if (poe && poe.anim) { cancelAnimationFrame(poe.anim); poe.anim = null; } }
  function runAnim(dur, frame, done) {
    if (reduced || dur <= 0) { frame(1); done(); return; }
    const t0 = performance.now();
    const step = now => {
      const p = clamp((now - t0) / (dur * 1000), 0, 1);
      frame(p);
      if (p < 1) poe.anim = requestAnimationFrame(step); else { poe.anim = null; done(); }
    };
    poe.anim = requestAnimationFrame(step);
  }
  // The rapid zoom: the new picture starts hugely magnified around "you" and pulls back,
  // while the old picture shrinks and fades into that point.
  function zoomFrame(it, from, p, dirIn) {
    const e = ease(p), Z = 16;
    base();
    // Work out anchors by drawing once (the draw functions return positions).
    const a = zoomFrame.toAnchor, f = zoomFrame.fromAnchor;
    if (!dirIn) {
      const z = Math.pow(Z, 1 - e);
      const sx = f.x + (a.x - f.x) * e, sy = f.y + (a.y - f.y) * e;
      camera(z, a.x, a.y, sx, sy);
      D.setZoom(z); it.to(); D.setZoom(1);
      const fade = clamp(1 - p / 0.4, 0, 1);
      if (fade > 0) {
        const s = 1 / (1 + 14 * e);
        ctx.save(); ctx.globalAlpha = fade;
        camera(s, f.x, f.y, sx, sy);
        from();
        ctx.restore();
      }
    } else {
      // zoom in: the old picture grows around "you" and the new picture fades in
      const z = Math.pow(Z, e);
      camera(z, f.x, f.y, f.x + (a.x - f.x) * e, f.y + (a.y - f.y) * e);
      D.setZoom(z); from(); D.setZoom(1);
      const fade = clamp((p - 0.55) / 0.45, 0, 1);
      if (fade > 0) { base(); ctx.save(); ctx.globalAlpha = fade; it.to(); ctx.restore(); }
    }
    base();
  }
  function observe() {
    const it = item();
    poe.state = 'observing';
    $('lockBtn').hidden = true;
    $('side').querySelectorAll('.choice').forEach(b => b.disabled = true);
    $('side').querySelector('.poe').innerHTML = '<span class="done">1 Predict</span><span class="on">2 Observe</span><span>3 Explain</span>';
    const then = () => {
      if (it.zoom && it.to) {
        // find anchors
        base(); const fr = it.scene() || {}; base(); const tr = it.to() || {};
        zoomFrame.fromAnchor = it.fromAnchor ? it.fromAnchor(fr) : { x: 500, y: 320 };
        zoomFrame.toAnchor = it.toAnchor ? it.toAnchor(tr) : { x: 500, y: 320 };
        runAnim(2.4, p => zoomFrame(it, it.scene, p, it.zoom === 'in'), afterZoom);
      } else afterZoom();
    };
    if (it.pre) runAnim(it.pre.dur, p => { base(); it.pre.draw(p); }, () => { setTimeout(then, reduced ? 0 : 600); });
    else then();
  }
  function afterZoom() {
    const it = item();
    const finish = () => { poe.state = 'observed'; drawStatic(); showObservation(); };
    if (it.after) setTimeout(() => runAnim(it.after.dur, p => { base(); it.after.draw(p); }, finish), reduced ? 0 : 350);
    else finish();
  }
  function showObservation() {
    const it = item(), k = poe.pick, right = !!it.options[k].correct;
    poe.done++; if (right) poe.right++;
    $('side').querySelectorAll('.choice').forEach(b => { const o = it.options[+b.dataset.k]; if (o.correct) b.classList.add('right'); else if (+b.dataset.k === k) b.classList.add('wrong'); });
    const box = document.createElement('div');
    box.innerHTML = `
      <div class="fb ${right ? 'good' : 'bad'}"><b>${right ? 'Your prediction was right.' : 'Not what you predicted.'}</b> ${right ? '' : 'That is fine: surprises are where the learning happens.'}</div>
      <div class="obs"><b>Observe.</b> ${it.obs}</div>
      <div id="explainBox">
        <label class="small" for="ownWords"><b>Explain.</b> Before you read our explanation, try it in your own words: why did that happen?</label>
        <textarea id="ownWords" rows="3" placeholder="Because..."></textarea>
        <div class="row"><button class="btn" type="button" id="explainBtn">Show the explanation</button> <button class="btn ghost" type="button" id="replayBtn">Watch again</button></div>
      </div>`;
    $('side').appendChild(box);
    $('side').querySelector('.poe').innerHTML = '<span class="done">1 Predict</span><span class="done">2 Observe</span><span class="on">3 Explain</span>';
    $('replayBtn').onclick = () => { stopAnim(); poe.done--; if (right) poe.right--; box.remove(); $('side').querySelectorAll('.choice').forEach(b => b.classList.remove('right', 'wrong')); poe.state = 'predict'; base(); it.scene(); observe(); };
    $('explainBtn').onclick = () => {
      const mine = $('ownWords').value.trim();
      $('explainBox').innerHTML = `${mine ? `<div class="mine"><small>You wrote:</small> ${esc(mine)}</div>` : ''}<div class="explain"><b>Explanation</b>${it.explain}</div>
        <div class="row">${poe.i + 1 < ITEMS[poe.topic].length ? '<button class="btn" type="button" id="nextBtn">Next challenge →</button>' : '<button class="btn" type="button" id="nextBtn">Finish</button>'} <button class="btn ghost" type="button" id="replay2">Watch again</button></div>`;
      $('nextBtn').onclick = () => { if (poe.i + 1 < ITEMS[poe.topic].length) { poe.i++; setParam('q', poe.i + 1); showItem(); } else endTopic(); };
      $('replay2').onclick = () => { stopAnim(); base(); item().scene(); runAgain(); };
    };
  }
  function runAgain() {
    const it = item();
    const done = () => { drawStatic(); };
    const then = () => {
      if (it.zoom && it.to) runAnim(2.4, p => zoomFrame(it, it.scene, p, it.zoom === 'in'), () => { if (it.after) runAnim(it.after.dur, p => { base(); it.after.draw(p); }, done); else done(); });
      else if (it.after) runAnim(it.after.dur, p => { base(); it.after.draw(p); }, done);
      else done();
    };
    if (it.pre) runAnim(it.pre.dur, p => { base(); it.pre.draw(p); }, then); else then();
  }
  function endTopic() {
    const n = ITEMS[poe.topic].length;
    progress[poe.topic] = Math.max(progress[poe.topic] || 0, poe.right); save();
    const keys = Object.keys(TOPICS), next = keys[keys.indexOf(poe.topic) + 1];
    $('side').innerHTML = `<h2>${esc(TOPICS[poe.topic].name)}: finished</h2>
      <p>You predicted <b>${poe.right} of ${n}</b> correctly.</p>
      <p class="small">In predict, observe, explain, wrong predictions are useful: they show you which idea needed changing. Look back at any you missed and try explaining them to someone else.</p>
      <div class="row"><button class="btn ghost" type="button" id="againBtn">Try these again</button>${next ? `<button class="btn" type="button" id="nextTopic">Next: ${esc(TOPICS[next].name)} →</button>` : '<button class="btn" type="button" id="toExplore">Explore freely →</button>'}</div>`;
    $('againBtn').onclick = () => startTopic(poe.topic, 1);
    if (next) $('nextTopic').onclick = () => setMode(next); else $('toExplore').onclick = () => setMode('explore');
  }

  // ════════════════════════════════════════════════════════════════════════════════
  //  MODES AND START
  // ════════════════════════════════════════════════════════════════════════════════
  let mode = 'explore';
  const progress = (() => { try { return JSON.parse(localStorage.getItem('sun-earth-moon-v1')) || {}; } catch (e) { return {}; } })();
  function save() { try { localStorage.setItem('sun-earth-moon-v1', JSON.stringify(progress)); } catch (e) { /* private mode */ } }
  function setParam(k, v) { const p = new URLSearchParams(location.search); if (v == null) p.delete(k); else p.set(k, v); history.replaceState(null, '', location.pathname + '?' + p.toString().replace(/%2C/g, ',')); }
  function setMode(m, q) {
    if (poe) stopAnim();
    mode = m in TOPICS || m === 'explore' ? m : 'explore';
    ex.playing = false;
    const p = new URLSearchParams(location.search);
    p.set('mode', mode); if (mode !== 'explore') { p.delete('view'); if (q) p.set('q', q); else p.delete('q'); } else p.delete('q');
    history.replaceState(null, '', location.pathname + '?' + p.toString().replace(/%2C/g, ','));
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === mode ? 'page' : 'false'));
    $('numbersCard').hidden = mode !== 'explore';
    document.body.dataset.mode = mode;
    if (!ex.started) { showStart(); return; }
    if (mode === 'explore') { exploreSide(); }
    else startTopic(mode, q);
  }
  function showStart() {
    $('startOverlay').hidden = false;
    const t = mode === 'explore' ? null : TOPICS[mode];
    $('startTitle').textContent = t ? t.name + ': predict, observe, explain' : 'The Sun, Earth and Moon';
    $('startText').textContent = t ? t.blurb + ' For each one: make a prediction, watch what really happens, then explain it.' : 'Watch the Moon go through its phases, Earth tilt through the seasons, and the tides rise and fall. Then try the predict, observe, explain challenges.';
    $('side').innerHTML = `<h2>${t ? esc(t.name) : 'Explore'}</h2><p class="small">Press <b>Start simulation</b> to begin.</p>`;
    base();
    if (mode === 'explore') drawExplore(); else D.space(ctx);
  }
  $('startBtn').onclick = () => { ex.started = true; $('startOverlay').hidden = true; setMode(mode, +(new URLSearchParams(location.search).get('q')) || null); };
  document.querySelectorAll('nav.tabs button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  window.addEventListener('layerchange', () => {
    if (mode === 'explore') { if (ex.started) drawExplore(); else showStart(); }
    else if (poe && !poe.anim) drawStatic();
  });

  const params = new URLSearchParams(location.search);
  ex.d = nowD();
  if (params.get('date')) { const [y, m, dd] = params.get('date').split('-').map(Number); if (y && m && dd) ex.d = M.dAt(y, m, dd, 20, S); }
  if (['sky', 'earthmoon', 'orbit', 'globe'].includes(params.get('view'))) ex.view = params.get('view');
  mode = params.get('mode') in TOPICS ? params.get('mode') : 'explore';
  document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === mode ? 'page' : 'false'));
  $('numbersCard').hidden = mode !== 'explore';
  showStart();
  window.SunEarthMoon = { setMode, ex, get poe() { return poe; }, get items() { return ITEMS || (ITEMS = buildItems()); } };
})();
