// Float or Sink Lab: one tank, any stack of liquids, any objects. No density numbers are shown.
(function () {
  'use strict';
  const M = window.FloatModel;
  const $ = id => document.getElementById(id);
  const cv = $('stage'), ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 1000 * dpr; cv.height = 640 * dpr;
  const TANK = { x: 90, y: 90, w: 820, h: 500 };
  const SURFACE = 210;                    // top of the liquid
  const FLOOR = TANK.y + TANK.h - 6;
  const SLOTS = [0.5, 0.26, 0.74, 0.11, 0.89].map(f => TANK.x + f * TANK.w);
  const params = new URLSearchParams(location.search);

  let mode = ['water', 'liquids', 'order'].includes(params.get('mode')) ? params.get('mode') : 'water';
  let started = false;
  let liquids = ['water'];                // what is in the tank
  let bodies = [];                        // {id, x, y, v, t, slot}
  let guess = null, picked = null, feedback = '';
  const log = {};                         // "object|liquid" -> floats
  const order = { level: Math.max(0, Math.min(3, (parseInt(params.get('level'), 10) || 1) - 1)), list: [], marks: null, tries: 0, done: false };

  // ---- physics of a stack of liquids -------------------------------------------------
  // Layers from the top down, with their top and bottom edges.
  function stack() {
    const ids = liquids.slice().sort((a, b) => M.LIQUIDS[a].rho - M.LIQUIDS[b].rho);
    const h = (FLOOR - SURFACE) / Math.max(1, ids.length);
    return ids.map((id, i) => ({ id, top: SURFACE + i * h, bot: SURFACE + (i + 1) * h }));
  }
  // Where the centre of an object comes to rest.
  function restY(id) {
    const o = M.OBJECTS[id], layers = stack();
    let above = 0;                        // density of what is above (air = 0)
    for (const L of layers) {
      const rho = M.LIQUIDS[L.id].rho;
      if (o.rho < rho) {
        const f = (o.rho - above) / (rho - above);   // fraction under this boundary
        return Math.min(FLOOR - o.h / 2, L.top + (f - 0.5) * o.h);
      }
      above = rho;
    }
    return FLOOR - o.h / 2;
  }
  function freeSlot() {
    for (let s = 0; s < SLOTS.length; s++) if (!bodies.some(b => b.slot === s)) return s;
    const old = bodies.shift(); return old.slot;
  }
  function drop(id) {
    const at = bodies.findIndex(b => b.id === id);
    const slot = at >= 0 ? bodies.splice(at, 1)[0].slot : freeSlot();
    bodies.push({ id, slot, x: SLOTS[slot], y: 45, v: 0, t: Math.random() * 6 });
  }
  function step(dt) {
    for (const b of bodies) {
      const target = restY(b.id), o = M.OBJECTS[b.id];
      const inLiquid = b.y + o.h / 2 > SURFACE;
      if (!inLiquid) b.v += 900 * dt;
      else {
        b.v += (target - b.y) * 9 * dt;
        b.v *= Math.exp(-3.2 * dt);
        b.v = Math.max(-190, Math.min(190, b.v));
      }
      b.y += b.v * dt;
      if (b.y > FLOOR - o.h / 2) { b.y = FLOOR - o.h / 2; b.v = 0; }
      b.t += dt;
    }
  }

  // ---- drawing ------------------------------------------------------------------------
  function path(points) { ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
  function round(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function drawObject(id, x, y, k) {
    const o = M.OBJECTS[id], w = o.w * (k || 1), h = o.h * (k || 1), c = o.colour;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = c; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
    const fs = () => { ctx.fill(); ctx.stroke(); };
    const shine = (sx, sy, r) => { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.6, -0.6, 0, 7); ctx.fill(); };
    switch (o.shape) {
      case 'ball': ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); fs(); shine(-w * 0.18, -h * 0.2, w * 0.14); break;
      case 'egg': ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.bezierCurveTo(w * 0.42, -h / 2, w * 0.68, h / 2, 0, h / 2); ctx.bezierCurveTo(-w * 0.68, h / 2, -w * 0.42, -h / 2, 0, -h / 2); fs(); shine(-w * 0.15, -h * 0.18, w * 0.13); break;
      case 'cork': path([[-w / 2, -h / 2], [w / 2, -h / 2], [w * 0.4, h / 2], [-w * 0.4, h / 2]]); fs(); ctx.fillStyle = 'rgba(90,50,20,.45)'; for (let i = 0; i < 14; i++) ctx.fillRect((i * 37 % 40 - 20) * w / 54, (i * 23 % 60 - 30) * h / 70, 3, 3); break;
      case 'log': round(-w / 2, -h / 2, w, h, 16); fs(); ctx.beginPath(); ctx.ellipse(w / 2 - 14, 0, 13, h / 2 - 2, 0, 0, 7); ctx.fillStyle = '#e2bd89'; fs(); ctx.strokeStyle = 'rgba(110,70,30,.6)'; for (const r of [0.65, 0.35]) { ctx.beginPath(); ctx.ellipse(w / 2 - 14, 0, 13 * r, (h / 2 - 2) * r, 0, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-w * 0.4, -h * 0.18); ctx.lineTo(w * 0.2, -h * 0.16); ctx.moveTo(-w * 0.3, h * 0.2); ctx.lineTo(w * 0.3, h * 0.22); ctx.stroke(); break;
      case 'plank': round(-w / 2, -h / 2, w, h, 5); fs(); ctx.strokeStyle = 'rgba(200,150,110,.35)'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 8, i * h * 0.25); ctx.bezierCurveTo(-w / 6, i * h * 0.25 - 4, w / 6, i * h * 0.25 + 4, w / 2 - 8, i * h * 0.25); ctx.stroke(); } break;
      case 'rock': path([[-.5, .1], [-.34, -.36], [.04, -.5], [.38, -.3], [.5, .14], [.28, .48], [-.24, .5]].map(p => [p[0] * w, p[1] * h])); fs(); ctx.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc((i * 29 % 60 - 30) * w / 90, (i * 17 % 40 - 20) * h / 62, 1.6 + i % 3, 0, 7); ctx.fill(); } break;
      case 'apple': ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.bezierCurveTo(w * 0.7, -h * 0.65, w * 0.62, h * 0.55, 0, h / 2); ctx.bezierCurveTo(-w * 0.62, h * 0.55, -w * 0.7, -h * 0.65, 0, -h * 0.3); fs(); ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.quadraticCurveTo(2, -h * 0.46, 9, -h / 2); ctx.lineWidth = 4; ctx.strokeStyle = '#5a3b20'; ctx.stroke(); shine(-w * 0.2, -h * 0.14, w * 0.12); break;
      case 'candle': round(-w / 2, -h / 2 + 8, w, h - 8, 5); fs(); ctx.beginPath(); ctx.moveTo(0, -h / 2 + 8); ctx.lineTo(2, -h / 2); ctx.strokeStyle = '#444'; ctx.lineWidth = 3; ctx.stroke(); break;
      case 'cube': round(-w / 2, -h / 2, w, h, 12); ctx.globalAlpha = .8; fs(); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(-w * 0.32, -h * 0.1); ctx.lineTo(-w * 0.32, -h * 0.32); ctx.lineTo(-w * 0.08, -h * 0.32); ctx.stroke(); break;
      case 'bolt': ctx.fillRect(-w * 0.22, -h / 2 + 18, w * 0.44, h - 18); ctx.strokeRect(-w * 0.22, -h / 2 + 18, w * 0.44, h - 18); round(-w / 2, -h / 2, w, 20, 4); fs(); ctx.beginPath(); for (let t = -h / 2 + 30; t < h / 2 - 3; t += 8) { ctx.moveTo(-w * 0.22, t); ctx.lineTo(w * 0.22, t + 4); } ctx.stroke(); break;
      case 'sinker': ctx.beginPath(); ctx.arc(0, -h / 2 + 7, 7, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#8b93a0'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.moveTo(0, -h / 2 + 14); ctx.bezierCurveTo(w * 0.7, h * 0.15, w * 0.45, h / 2, 0, h / 2); ctx.bezierCurveTo(-w * 0.45, h / 2, -w * 0.7, h * 0.15, 0, -h / 2 + 14); fs(); break;
      case 'ring': ctx.beginPath(); ctx.arc(0, 0, w / 2, 0, 7); ctx.arc(0, 0, w * 0.3, 0, 7, true); ctx.fill('evenodd'); ctx.stroke(); shine(-w * 0.26, -h * 0.28, w * 0.09); break;
    }
    ctx.restore();
  }
  function tag(text, x, y, align) {
    ctx.font = '600 17px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 14;
    const left = align === 'left' ? x : Math.max(4, Math.min(996 - w, x - w / 2));
    ctx.fillStyle = 'rgba(5,12,22,.78)'; round(left, y - 12, w, 24, 8); ctx.fill();
    ctx.fillStyle = '#eef6fb'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, left + 7, y + 1);
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, 640); bg.addColorStop(0, '#0b1726'); bg.addColorStop(1, '#122334');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1000, 640);
    ctx.fillStyle = '#26394c'; ctx.fillRect(40, FLOOR + 6, 920, 24);
    const layers = stack(), labels = window.Layers && Layers.isOn('labels');
    ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fillRect(TANK.x, TANK.y, TANK.w, TANK.h);
    for (const L of layers) { ctx.fillStyle = M.LIQUIDS[L.id].colour; ctx.fillRect(TANK.x, L.top, TANK.w, L.bot - L.top + (L.bot === FLOOR ? 6 : 0)); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(TANK.x, L.top, TANK.w, 2); }
    bodies.forEach(b => drawObject(b.id, b.x, b.y + (b.y < SURFACE ? 0 : Math.sin(b.t * 1.6) * (Math.abs(b.v) < 8 && b.y < FLOOR - M.OBJECTS[b.id].h ? 1.5 : 0))));
    // a thin wash of each liquid over the objects so the submerged part reads clearly
    for (const L of layers) { if (L.id === 'mercury') { ctx.fillStyle = 'rgba(182,190,200,.62)'; } else { ctx.fillStyle = M.LIQUIDS[L.id].colour.replace(/[\d.]+\)$/, '.16)'); } ctx.fillRect(TANK.x, L.top, TANK.w, L.bot - L.top); }
    ctx.strokeStyle = 'rgba(200,230,255,.55)'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(TANK.x, TANK.y); ctx.lineTo(TANK.x, TANK.y + TANK.h); ctx.lineTo(TANK.x + TANK.w, TANK.y + TANK.h); ctx.lineTo(TANK.x + TANK.w, TANK.y); ctx.stroke();
    if (labels) {
      layers.forEach(L => tag(M.LIQUIDS[L.id].name, TANK.x + 10, L.top + 16, 'left'));
      bodies.forEach(b => { const o = M.OBJECTS[b.id]; tag(o.name, b.x, b.y - o.h / 2 - 16); });
    }
  }

  // ---- side panel ---------------------------------------------------------------------
  const dot = id => `<span class="dot" style="background:${M.LIQUIDS[id] ? M.LIQUIDS[id].solid : M.OBJECTS[id].colour}"></span>`;
  const chip = (attr, id, on) => `<button type="button" class="chip" data-${attr}="${id}" aria-pressed="${!!on}">${dot(id)}${M.get(id).name}</button>`;

  function renderExplore() {
    const water = mode === 'water';
    let h = `<h2>${water ? 'Float or sink in water' : 'Same objects, different liquids'}</h2>`;
    if (!water) h += `<h3>1. Choose a liquid</h3><div class="chips">${Object.keys(M.LIQUIDS).map(l => chip('liquid', l, liquids[0] === l)).join('')}</div>`;
    h += `<h3>${water ? '1' : '2'}. Choose an object</h3><div class="chips">${Object.keys(M.OBJECTS).map(o => chip('obj', o, picked === o)).join('')}</div>`;
    h += `<h3>${water ? '2' : '3'}. Predict first</h3><div class="row"><button type="button" class="btn" data-guess="float" ${picked ? '' : 'disabled'}>It will float</button><button type="button" class="btn" data-guess="sink" ${picked ? '' : 'disabled'}>It will sink</button></div>`;
    if (feedback) h += feedback;
    h += `<div class="row"><button type="button" class="btn ghost" id="clear">Empty the tank</button></div>`;
    $('side').innerHTML = h;
    renderLog();
  }
  function renderLog() {
    const objs = Object.keys(M.OBJECTS).filter(o => Object.keys(log).some(k => k.startsWith(o + '|')));
    const ls = Object.keys(M.LIQUIDS).filter(l => Object.keys(log).some(k => k.endsWith('|' + l)));
    let h = '<h2>Your results</h2>';
    if (!objs.length) h += '<p class="muted small">Every test you run is recorded here.</p>';
    else h += `<div style="overflow-x:auto"><table class="t"><tr><th>Object</th>${ls.map(l => `<th>${M.LIQUIDS[l].name}</th>`).join('')}</tr>${objs.map(o => `<tr><td>${M.OBJECTS[o].name}</td>${ls.map(l => { const k = o + '|' + l; return `<td>${k in log ? (log[k] ? 'Floats' : 'Sinks') : ''}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
    if (objs.length >= 5 && mode === 'water') h += '<p class="small"><b>Think:</b> do all the big things sink? Do all the small things float? Then what decides it?</p>';
    $('notes').innerHTML = h;
  }

  function loadLevel(i) {
    order.level = i; order.list = []; order.marks = null; order.tries = 0; order.done = false;
    liquids = []; bodies = [];
  }
  function renderOrder() {
    const L = M.LEVELS[order.level];
    const objs = L.items.filter(i => !M.isLiquid(i)), liqs = L.liquids;
    let h = `<h2>Put them in order</h2><div class="seg">${M.LEVELS.map((_, i) => `<button type="button" data-level="${i}" aria-pressed="${i === order.level}">Level ${i + 1}</button>`).join('')}</div>`;
    h += `<p><b>${L.title}.</b> Order everything from <b>most dense</b> to <b>least dense</b>. There are no numbers: test things in the tank to work it out.</p>`;
    h += `<h3>Test bench</h3><p class="small muted">Pour in one or more liquids, then add objects. ${L.hint}</p>`;
    h += `<div class="chips">${liqs.map(l => chip('pour', l, liquids.includes(l))).join('')}</div>`;
    if (objs.length) h += `<div class="chips">${objs.map(o => chip('bench', o, bodies.some(b => b.id === o))).join('')}</div>`;
    h += `<h3>Your order</h3><p class="small muted">Tap things below in order, starting with the most dense. Tap a numbered one to take it back.</p><ol style="padding-left:22px;margin:6px 0">`;
    for (let i = 0; i < L.items.length; i++) {
      const id = order.list[i];
      const mark = order.marks && id ? (order.marks[i] ? ' ✓' : ' ✗') : '';
      h += `<li style="margin:3px 0">${id ? `<button type="button" class="chip" data-unrank="${id}">${dot(id)}${M.get(id).name}${mark}</button>` : `<span class="muted small">${i === 0 ? 'most dense' : i === L.items.length - 1 ? 'least dense' : ''}</span>`}</li>`;
    }
    h += `</ol><div class="chips">${L.items.filter(i => !order.list.includes(i)).sort().map(i => chip('rank', i)).join('')}</div>`;
    h += `<div class="row"><button type="button" class="btn" id="check" ${order.list.length === L.items.length && !order.done ? '' : 'disabled'}>Check my order</button><button type="button" class="btn ghost" id="clear">Empty the tank</button>`;
    if (order.done && order.level < M.LEVELS.length - 1) h += '<button type="button" class="btn" id="next">Next level</button>';
    if (order.tries >= 2 && !order.done) h += '<button type="button" class="btn ghost" id="show">Show the answer</button>';
    h += '</div>' + feedback;
    $('side').innerHTML = h;
    $('notes').innerHTML = '<h2>How to read the tank</h2><ul class="small"><li>A liquid that sits <b>underneath</b> another is more dense.</li><li>An object that <b>sinks</b> in a liquid is more dense than it. One that <b>floats</b> on it is less dense.</li><li>Two objects floating in the same liquid: the one that sits <b>deeper</b> is more dense.</li></ul>';
  }
  function render() { if (mode === 'order') renderOrder(); else renderExplore(); }

  function showColumn() {
    const L = M.LEVELS[order.level];
    liquids = L.liquids.slice(); bodies = [];
    L.items.filter(i => !M.isLiquid(i)).forEach(drop);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.mode) return setMode(d.mode);
    if (b.id === 'startBtn') { started = true; $('startOverlay').hidden = true; return; }
    if (d.obj) { picked = d.obj; feedback = ''; }
    else if (d.liquid) { liquids = [d.liquid]; feedback = bodies.length ? '<div class="fb info">The liquid changed. Watch what happens to the objects already in the tank.</div>' : ''; bodies.forEach(x => { log[x.id + '|' + d.liquid] = M.floats(x.id, d.liquid); }); }
    else if (d.guess && picked) {
      started = true; $('startOverlay').hidden = true;
      const l = liquids[0], f = M.floats(picked, l), right = (d.guess === 'float') === f;
      drop(picked); log[picked + '|' + l] = f;
      feedback = `<div class="fb ${right ? 'good' : 'bad'}"><b>${right ? 'Yes, good prediction.' : 'Not this time.'}</b> ${M.describe(picked, l)}<br><span class="small">${f ? 'It is less dense than the liquid: the same amount of liquid would be heavier than it.' : 'It is more dense than the liquid: the same amount of liquid would be lighter than it.'}</span></div>`;
      picked = null;
    }
    else if (b.id === 'clear') { bodies = []; if (mode === 'order') liquids = []; feedback = ''; }
    else if (d.level !== undefined) { loadLevel(+d.level); feedback = ''; }
    else if (d.pour) { liquids = liquids.includes(d.pour) ? liquids.filter(x => x !== d.pour) : liquids.concat(d.pour); }
    else if (d.bench) { if (bodies.some(x => x.id === d.bench)) bodies = bodies.filter(x => x.id !== d.bench); else drop(d.bench); }
    else if (d.rank) { order.list.push(d.rank); order.marks = null; feedback = ''; }
    else if (d.unrank) { if (order.done) return; order.list = order.list.filter(x => x !== d.unrank); order.marks = null; feedback = ''; }
    else if (b.id === 'check') {
      const right = M.orderOf(M.LEVELS[order.level].items);
      order.marks = order.list.map((x, i) => x === right[i]); order.tries++;
      if (order.marks.every(Boolean)) { order.done = true; showColumn(); feedback = '<div class="fb good"><b>Correct!</b> The tank now shows everything together. The densest things have settled lowest.</div>'; }
      else feedback = `<div class="fb bad">${order.marks.filter(Boolean).length} of ${order.marks.length} are in the right place. Test the ones marked ✗ against each other.</div>`;
    }
    else if (b.id === 'show') { order.list = M.orderOf(M.LEVELS[order.level].items); order.marks = order.list.map(() => true); order.done = true; showColumn(); feedback = '<div class="fb info">Here is the order. Look at the tank and find the evidence for each step.</div>'; }
    else if (b.id === 'next') { loadLevel(order.level + 1); feedback = ''; }
    else return;
    render();
  });

  function setMode(m) {
    mode = m; bodies = []; picked = null; feedback = '';
    if (m === 'order') loadLevel(order.level); else liquids = ['water'];
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
    $('startText').textContent = m === 'order' ? 'Pour liquids and drop objects into the tank to work out which is densest.' : 'Pick an object, predict whether it will float or sink, then drop it in the tank.';
    const u = new URL(location); u.searchParams.set('mode', m); history.replaceState(null, '', u);
    render();
  }

  let last = 0;
  function frame(t) {
    const dt = Math.min(0.04, Math.max(0, (t - last) / 1000)); last = t;
    if (started) step(dt);
    draw(); requestAnimationFrame(frame);
  }
  setMode(mode);
  requestAnimationFrame(frame);
})();
