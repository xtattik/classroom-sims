// Spectrum Detective: the page. Start here, find the elements, measure redshift, then the expansion pattern.
(function () {
  'use strict';
  const M = window.SpectrumModel, G = window.Stage, L = window.SpectrumLessons;
  const { text, line, box, dot } = G;
  const X0 = 190, W = 790, X = w => X0 + (w - M.LO) / (M.HI - M.LO) * W;

  // One spectrum: a pre-drawn rainbow, then its dark lines.
  let rainbow = null;
  function spectrum(y, h, lines) {
    if (!rainbow) {
      rainbow = document.createElement('canvas'); rainbow.width = W; rainbow.height = 1;
      const g = rainbow.getContext('2d');
      for (let i = 0; i < W; i++) { g.fillStyle = `rgb(${M.rgb(M.LO + i / W * (M.HI - M.LO)).join(',')})`; g.fillRect(i, 0, 1, 1); }
    }
    G.ctx.drawImage(rainbow, X0, y, W, h);
    lines.filter(w => w >= M.LO && w <= M.HI).forEach(w => box(X(w) - 1.8, y, 3.6, h, 0, '#05080c'));
  }
  function scale(y) {
    for (let w = 400; w <= 700; w += 50) { line([[X(w), y], [X(w), y + 5]], '#9fb4c6', 1.5); text(w + (w === 700 ? ' nm' : ''), X(w), y + 17, 13, '#9fb4c6'); }
  }

  // ---- what is in the star -----------------------------------------------------------------
  const el = { n: 0, picks: [], result: null, solved: M.STARS.map(() => false), hover: null };
  const newStar = n => Object.assign(el, { n, picks: [], result: null, hover: null });
  const rowY = i => 150 + i * 68;
  function elDraw() {
    const s = M.STARS[el.n], lines = M.starLines(s.has);
    text(s.name, 180, 70, 22, '#fff', 'right', 800); spectrum(36, 70, lines); scale(108);
    text('Lab patterns', 180, 136, 14, '#9fb4c6', 'right');
    M.KEYS.forEach((k, i) => {
      const y = rowY(i), on = el.picks.includes(k), e = M.ELEMENTS[k];
      box(14, y, 170, 52, 9, on ? '#8a6d1f' : el.hover === k ? '#2f4a63' : '#1d3247');
      text(e.name, 99, y + 18, 17, '#fff', 'center', 750); text(on ? '✓ in this star' : 'click if present', 99, y + 39, 12, on ? '#ffe9b0' : '#9fb4c6');
      spectrum(y + 6, 40, e.lines);
      if (G.on('numbers')) e.lines.forEach((w, j) => { const near = j && w - e.lines[j - 1] < 9; if (!near) text(Math.round(w), X(w), y + 58, 11, '#cfe3ef'); });
    });
    const show = el.hover || el.picks[el.picks.length - 1];
    if (show && G.on('guides')) {
      M.ELEMENTS[show].lines.forEach(w => line([[X(w), 106], [X(w), rowY(M.KEYS.indexOf(show)) + 6]], '#fff', 1.5, [5, 5]));
    }
  }
  function elSide() {
    const s = M.STARS[el.n], r = el.result;
    let h = `<h2>What is in the star?</h2>
      <div class="chips">${M.STARS.map((q, i) => `<button type="button" class="chip" data-star="${i}" aria-pressed="${i === el.n}">${q.name}${el.solved[i] ? ' ✓' : ''}</button>`).join('')}</div>
      <p class="small">${s.note}</p>
      <p class="small">Choose <b>every</b> element whose lines <b>all</b> appear in the star.</p>
      <div class="chips">${M.KEYS.map(k => `<button type="button" class="chip" data-element="${k}" aria-pressed="${el.picks.includes(k)}">${M.ELEMENTS[k].name}</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn" data-check="1" ${el.picks.length && !(r && r.ok) ? '' : 'disabled'}>Check my answer</button></div>`;
    if (r && !r.ok) {
      const why = r.extra.map(k => `<b>${M.ELEMENTS[k].name}</b> is not there: its line at ${Math.round(M.absentLine(s.has, k))} nm is missing from the star.`);
      if (r.missed.length) why.push(`There ${r.missed.length === 1 ? 'is <b>1 element</b>' : `are <b>${r.missed.length} elements</b>`} you have not found. Look for star lines you have not explained yet.`);
      h += `<div class="fb bad">${why.join('<br>')}</div>`;
    }
    if (r && r.ok) {
      const all = el.solved.every(Boolean);
      h += `<div class="fb good">Correct: ${s.has.map(k => M.ELEMENTS[k].name.toLowerCase()).join(', ')}. Every line in the star is explained.</div>`;
      h += all ? G.finished('you read all five stars', 'This is how we know what stars are made of without ever visiting one. Next, see what it means when the whole pattern moves.')
        : `<div class="row"><button type="button" class="btn" data-next="1">Next star</button></div>`;
    }
    return h;
  }
  const pick = k => { const i = el.picks.indexOf(k); if (i < 0) el.picks.push(k); else el.picks.splice(i, 1); el.result = null; };
  const rowAt = (x, y) => M.KEYS.find((k, i) => y >= rowY(i) && y <= rowY(i) + 52);
  const elements = {
    draw: elDraw,
    press(x, y) { const k = rowAt(x, y); if (k) pick(k); },
    move(x, y) { el.hover = rowAt(x, y) || null; },
    side: elSide,
    click(d) {
      if (d.element) pick(d.element);
      else if (d.star !== undefined) newStar(+d.star);
      else if (d.check) { el.result = M.check(M.STARS[el.n].has, el.picks); if (el.result.ok) el.solved[el.n] = true; }
      else if (d.next) newStar(el.solved.findIndex(v => !v));
      else if (d.again) { el.solved.fill(false); newStar(0); }
    },
  };

  // ---- redshift -----------------------------------------------------------------------------
  const rs = { n: 0, guess: 0, msg: '', lined: false, direction: null, done: {} };
  const obj = () => M.OBJECTS[rs.n];
  const newObject = n => Object.assign(rs, { n, guess: 0, msg: '', lined: false, direction: null });
  const galaxies = M.OBJECTS.filter(o => o.dist);
  const measured = () => galaxies.filter(o => rs.done[o.id]);
  function picture(o) {
    const c = G.ctx;
    if (!o.dist) { dot(100, 85, 30, '#cfe0ff'); return; }
    const r = 70 - o.dist / 17;
    c.save(); c.translate(100, 85); c.rotate(-0.4 + G.clock * 0.05);
    for (let a = 0; a < 2; a++) for (let i = 0; i < 60; i++) { const t = i / 60, th = a * Math.PI + t * 4.2; dot(Math.cos(th) * t * r * 1.3, Math.sin(th) * t * r * 0.65, 3.4 * (1 - t) + 1, `rgba(220,225,255,${1 - t * 0.6})`); }
    dot(0, 0, r * 0.2, '#ffe9b0'); c.restore();
  }
  function rsDraw() {
    const o = obj(), H = M.ELEMENTS.H.lines;
    picture(o);
    text(o.name, 220, 66, 28, '#fff', 'left', 800);
    text(o.dist ? `about ${o.dist} million light years away` : 'its shift is drawn much bigger than a real star’s', 220, 102, 17, '#9fb4c6', 'left');
    text('Light from it', 180, 220, 16, '#fff', 'right', 750); spectrum(180, 80, H.map(w => M.shifted(w, o.z))); scale(262);
    text('Hydrogen in', 180, 360, 16, '#fff', 'right', 750); text('the lab', 180, 382, 16, '#fff', 'right', 750); spectrum(330, 70, H); scale(402);
    text('Your sliding copy', 180, 500, 16, '#ffd166', 'right', 750); spectrum(470, 70, H.map(w => M.shifted(w, rs.guess)));
    box(X0, 470, W, 70, 0, 'rgba(255,209,102,.08)');
    if (G.on('guides')) H.forEach(w => { const x = X(M.shifted(w, rs.guess)); line([[x, 180], [x, 540]], '#ffd166', 1.5, [6, 6]); });
    if (G.on('numbers')) H.forEach(w => { text(w.toFixed(0), X(w), 318, 12, '#cfe3ef'); text(M.shifted(w, rs.guess).toFixed(0), X(M.shifted(w, rs.guess)), 556, 12, '#ffd166'); });
    if (rs.lined) text(`red-most line: ${H[3]} nm in the lab, ${M.shifted(H[3], o.z).toFixed(1)} nm from ${o.dist ? 'the galaxy' : 'the star'}`, 500, 604, 19, '#eef6fb', 'center', 700);
  }
  function rsSide() {
    const o = obj(), v = M.speed(o.z);
    let h = `<h2>Redshift</h2>
      <div class="chips">${M.OBJECTS.map((q, i) => `<button type="button" class="chip" data-object="${i}" aria-pressed="${i === rs.n}">${q.name}${rs.done[q.id] ? ' ✓' : ''}</button>`).join('')}</div>
      <h3>1. Slide the hydrogen pattern until it lines up</h3>
      <input id="shift" type="range" min="-0.03" max="0.09" step="0.001" value="${rs.guess}" aria-label="Slide the pattern towards blue or red" ${rs.lined ? 'disabled' : ''}>
      <p class="small muted">← towards blue &nbsp;·&nbsp; towards red →</p>
      <div class="row"><button type="button" class="btn" data-line="1" ${rs.lined ? 'disabled' : ''}>Check the match</button></div>`;
    if (rs.msg) h += `<div class="fb ${rs.lined ? 'good' : 'bad'}">${rs.msg}</div>`;
    if (rs.lined) {
      h += `<h3>2. Which way is it moving?</h3><div class="chips">${[['away', 'Away from us'], ['towards', 'Towards us']].map(([k, t]) => `<button type="button" class="chip" data-direction="${k}" aria-pressed="${rs.direction === k}">${t}</button>`).join('')}</div>`;
      if (rs.direction) {
        if (rs.direction === (o.z > 0 ? 'away' : 'towards')) {
          h += `<div class="fb good">Yes. It is moving ${o.z > 0 ? 'away (redshift)' : 'towards us (blueshift)'} at about <b>${Math.abs(v).toLocaleString('en-AU')} km every second</b>.</div>`;
          const left = M.OBJECTS.findIndex(q => !rs.done[q.id]);
          h += left >= 0 ? '<div class="row"><button type="button" class="btn" data-nextobj="1">Next one</button></div>'
            : G.finished('you measured them all', 'Now look at your galaxies together.') ;
          if (left < 0) h += '<div class="row"><button type="button" class="btn" data-mode="expand">See the big pattern</button></div>';
        } else h += `<div class="fb bad">Which end did the pattern slide towards? Red means moving away, blue means coming closer.</div>`;
      }
      h += `<details class="small"><summary>How the speed is worked out (extension)</summary><p>shift = (new wavelength − lab wavelength) ÷ lab wavelength = ${o.z.toFixed(3)}<br>speed = shift × speed of light = ${o.z.toFixed(3)} × 300 000 km/s = ${v.toLocaleString('en-AU')} km/s</p></details>`;
    }
    return h;
  }
  const redshift = {
    draw: rsDraw,
    side: rsSide,
    input(el2) { if (el2.id === 'shift') { rs.guess = +el2.value; rs.msg = ''; const f = document.querySelector('#side .fb'); if (f) f.remove(); } },
    click(d) {
      if (d.object !== undefined) newObject(+d.object);
      else if (d.line) {
        if (M.aligned(rs.guess, obj().z)) { rs.lined = true; rs.guess = obj().z; rs.msg = 'All four lines match.'; }
        else rs.msg = `Not lined up yet. Slide further towards ${obj().z > rs.guess ? 'red' : 'blue'}.`;
      } else if (d.direction) { rs.direction = d.direction; if (d.direction === (obj().z > 0 ? 'away' : 'towards')) rs.done[obj().id] = true; }
      else if (d.nextobj) newObject(M.OBJECTS.findIndex(q => !rs.done[q.id]));
      else if (d.again) { rs.done = {}; newObject(0); }
    },
  };

  // ---- the big pattern ----------------------------------------------------------------------
  const ep = { a: null, b: null, filled: false };
  const points = () => (ep.filled ? galaxies : measured());
  function epDraw() {
    const x = 110, y = 70, w = 840, h = 480, PX = d => x + d / 1000 * w, PY = v => y + h - v / 25000 * h;
    text('Your galaxies', 500, 34, 24, '#fff', 'center', 800);
    line([[x, y], [x, y + h], [x + w, y + h]], '#9fb4c6', 2);
    [0, 200, 400, 600, 800, 1000].forEach(d => { text(d, PX(d), y + h + 18, 14, '#9fb4c6'); });
    [0, 5000, 10000, 15000, 20000, 25000].forEach(v => { text(v.toLocaleString('en-AU'), x - 10, PY(v), 13, '#9fb4c6', 'right'); line([[x, PY(v)], [x + w, PY(v)]], 'rgba(159,180,198,.18)', 1); });
    text('distance (million light years)', x + w / 2, y + h + 46, 16, '#cfe3ef');
    text('speed moving away (km/s)', x, y - 14, 14, '#cfe3ef', 'left');
    if (ep.a === 0 && points().length >= 4) line([[PX(0), PY(0)], [PX(1000), PY(1000 * M.H0)]], '#ffd166', 3, [10, 7]);
    points().forEach(o => { dot(PX(o.dist), PY(M.speed(o.z)), 9, '#ff8a8a'); if (G.on('numbers')) text(o.name, PX(o.dist) + 14, PY(M.speed(o.z)) + 12, 13, '#eef6fb', 'left'); });
    if (points().length < 4) text('Measure at least four galaxies to see a pattern.', 530, 300, 20, '#ffd166', 'center', 700);
  }
  const Q1 = ['The further away a galaxy is, the faster it moves away', 'All galaxies move away at the same speed', 'Nearby galaxies move away fastest'];
  const Q2 = ['We are at the centre of an explosion', 'Space itself is expanding, so everything gets further apart', 'Galaxies are running away from our Sun’s heat'];
  function epSide() {
    let h = '<h2>The big pattern</h2>';
    if (points().length < 4) return h + `<p>You have measured <b>${measured().length}</b> of ${galaxies.length} galaxies.</p>
      <div class="row"><button type="button" class="btn" data-mode="redshift">Measure more</button><button type="button" class="btn ghost" data-fill="1">Show all the results</button></div>`;
    h += `<h3>1. What does the graph show?</h3><div class="chips">${[1, 0, 2].map(i => `<button type="button" class="chip" data-q1="${i}" aria-pressed="${ep.a === i}">${Q1[i]}</button>`).join('')}</div>`;
    if (ep.a !== null && ep.a !== 0) h += '<div class="fb bad">Follow the dots from left to right. What happens to the speed?</div>';
    if (ep.a === 0) {
      h += `<div class="fb good">Yes. This is <b>Hubble’s law</b>.</div><h3>2. What is the best explanation?</h3><div class="chips">${Q2.map((o, i) => `<button type="button" class="chip" data-q2="${i}" aria-pressed="${ep.b === i}">${o}</button>`).join('')}</div>`;
      if (ep.b !== null && ep.b !== 1) h += '<div class="fb bad">Picture dots on a balloon as it is blown up. Does any dot need to be the centre?</div>';
      if (ep.b === 1) h += G.finished('you found evidence for the Big Bang', 'The Universe is expanding. Run that backwards and everything was once much closer together, hotter and denser: the Big Bang. Scientists also use the leftover heat from that time and the amounts of hydrogen and helium as evidence.');
    }
    return h;
  }
  const expand = {
    draw: epDraw,
    side: epSide,
    click(d) {
      if (d.fill) ep.filled = true;
      else if (d.q1 !== undefined) ep.a = +d.q1;
      else if (d.q2 !== undefined) ep.b = +d.q2;
      else if (d.again) Object.assign(ep, { a: null, b: null, filled: false });
    },
  };

  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Find the elements', 'data-mode="elements"']),
    elements, redshift, expand,
  } });
})();
