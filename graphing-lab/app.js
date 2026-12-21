// Graphing Lab app: why graph, the graph types, choose the graph (levels 1-2), field reports, and build a graph.
(function () {
  'use strict';
  const M = window.GraphModel, G = window.GraphDraw;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = M.fmt;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ── saved progress ──────────────────────────────────────────────────────────
  const SAVE_KEY = 'graphing-lab-v1';
  function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { best: {} }; } catch (e) { return { best: {} }; } }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) { /* private mode */ } }
  const progress = load();
  function starsHtml(n) { return [0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">★</span>`).join(''); }
  function starsFor(points, max) { const f = points / max; return f >= 0.85 ? 3 : f >= 0.6 ? 2 : f >= 0.35 ? 1 : 0; }
  function record(id, stars) { progress.best[id] = Math.max(progress.best[id] || 0, stars); save(); }

  // ── graphs from a data set ──────────────────────────────────────────────────
  function xTickFor(ds) { return ds.x.labels ? (v => { const i = ds.x.values.indexOf(v); return i >= 0 ? ds.x.labels[i] : fmt(v); }) : null; }
  function scaleFor(vals, col) {
    const lo = Math.min(...vals), hi = Math.max(...vals);
    return M.niceScale(lo, hi, col || lo <= 0.4 * hi);
  }
  // A graph of data set ds drawn as type (right or wrong), the way a student would see it.
  function specFor(ds, type, extra) {
    const allY = [].concat(...ds.series.map(s => s.values));
    const numX = M.isNumericX(ds);
    const spec = { type, title: ds.title, xLabel: M.label(ds.x.name, ds.x.unit), yLabel: M.label(ds.y.name, ds.y.unit), key: ds.series.length > 1 };
    const catNames = ds.x.labels || ds.x.values.map(v => numX ? fmt(v) : v);
    if (type === 'pie') {
      return Object.assign(spec, { cats: catNames, key: true, series: [{ name: ds.series[0].name, pts: ds.series[0].values.map((v, i) => [i, v]) }] }, extra || {});
    }
    if (type === 'column' || !numX) {
      Object.assign(spec, { cats: catNames, yScale: scaleFor(allY, true), series: ds.series.map(s => ({ name: s.name, pts: s.values.map((v, i) => [i, v]) })) });
      if (type === 'line') spec.fit = 'join';
      if (type === 'scatter') { spec.fit = 'none'; spec.note = 'No number scale: ' + ds.x.name.toLowerCase() + ' is names, not numbers'; }
      if (type === 'column') spec.cats = catNames;
      return Object.assign(spec, extra || {});
    }
    Object.assign(spec, { xScale: ds.x.labels ? { min: ds.x.values[0], max: ds.x.values[ds.x.values.length - 1], step: ds.x.values[1] - ds.x.values[0] } : scaleFor(ds.x.values), yScale: scaleFor(allY), xTick: xTickFor(ds), series: ds.series.map(s => ({ name: s.name, pts: s.values.map((v, i) => [ds.x.values[i], v]) })) });
    spec.fit = type === 'line' ? (ds.kind === 'pairs' ? 'join' : (ds.fit === 'none' ? 'join' : ds.fit)) : (ds.fit === 'none' ? 'line' : ds.fit);
    return Object.assign(spec, extra || {});
  }
  function tableHtml(ds, opts) {
    opts = opts || {};
    const xs = ds.x.labels || ds.x.values;
    const head = `<tr><th>${esc(M.label(ds.x.name, ds.x.unit))}</th>${ds.series.map(s => `<th>${esc(ds.series.length > 1 ? s.name + ': ' + M.label(ds.y.name, ds.y.unit) : M.label(ds.y.name, ds.y.unit))}</th>`).join('')}</tr>`;
    if (opts.vertical || xs.length <= 4 || ds.series.length > 1 && xs.length <= 8) {
      return `<div class="tblwrap"><table class="res">${head}${xs.map((x, i) => `<tr data-i="${i}"><td>${esc(x)}</td>${ds.series.map(s => `<td>${fmt(s.values[i])}</td>`).join('')}</tr>`).join('')}</table></div>`;
    }
    // wide table: one row per variable
    return `<div class="tblwrap"><table class="res"><tr><th>${esc(M.label(ds.x.name, ds.x.unit))}</th>${xs.map(x => `<td>${esc(x)}</td>`).join('')}</tr>${ds.series.map(s => `<tr><th>${esc(M.label(ds.y.name, ds.y.unit))}</th>${s.values.map(v => `<td>${fmt(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function storyHtml(ds, step) {
    return `<div class="story"><div class="icon">${ds.icon}</div><div>${step ? `<div class="step">${step}</div>` : ''}<p>${esc(ds.story)}</p></div></div>`;
  }
  function gradeTag(g) { return `<span class="grade ${g}">${{ best: 'Best choice', ok: 'Works', poor: 'Not great', wrong: 'Doesn\'t work' }[g]}</span>`; }

  // ── menu and modes ──────────────────────────────────────────────────────────
  const CARDS = [
    { id: 'why', n: 'Start here', title: 'Why use graphs?', blurb: 'Find a mistake in a table, then see the same numbers as a graph. Describe a pattern, make predictions and compare two sets of results.', go: () => setMode('why') },
    { id: 'types', n: 'Explore', title: 'The four graph types', blurb: 'Column, line, scatter and pie: when to use each one, how to read it, and what happens when you pick the wrong one.', go: () => setMode('types') },
    { id: '1', n: 'Level 1', title: 'Pick the best graph', blurb: 'Eight sets of real data. Which graph shows each one best?', go: () => setMode('choose', { level: 1 }) },
    { id: '2', n: 'Level 2', title: 'Which graphs would work?', blurb: 'Sometimes more than one graph works. Choose all that do, then decide what goes on the x-axis.', go: () => setMode('choose', { level: 2 }) },
    { id: 'report', n: 'Level 3', title: 'Field reports', blurb: 'One investigation, three sets of data. Choose a graph for each to finish the report.', go: () => setMode('report') }
  ];
  function renderMenu() {
    $('levelCards').innerHTML = CARDS.map(l => `<div class="card level"><div class="n">${l.n}</div><h3>${l.title}</h3><p>${l.blurb}</p>
      <div class="row"><span class="stars" title="Best result">${['why', 'types'].includes(l.id) ? (progress.best[l.id] ? '✓ done' : '') : starsHtml(progress.best[l.id] || 0)}</span><button class="btn" type="button" data-go="${l.id}">${['why', 'types'].includes(l.id) ? 'Start' : 'Play'}</button></div></div>`).join('');
    $('levelCards').querySelectorAll('[data-go]').forEach(b => { b.onclick = () => CARDS.find(l => l.id === b.dataset.go).go(); });
    $('buildCards').innerHTML = M.BUILD.map((t, i) => { const ds = M.DATA[t.ds]; return `<div class="card level"><div class="n">Graph ${i + 1}: ${t.level}</div><h3>${ds.icon} ${esc(t.name)}</h3><p>${t.blurb}</p><div class="row"><span class="stars">${starsHtml(progress.best[t.id] || 0)}</span><button class="btn" type="button" data-task="${i + 1}">Build</button></div></div>`; }).join('');
    $('buildCards').querySelectorAll('[data-task]').forEach(b => { b.onclick = () => setMode('build', { task: +b.dataset.task }); });
  }
  function setMode(m, opts) {
    opts = opts || {};
    const p = new URLSearchParams(location.search);
    ['mode', 'level', 'task', 'type', 'show'].forEach(k => p.delete(k));
    if (m !== 'menu') p.set('mode', m);
    if (opts.level) p.set('level', opts.level);
    if (opts.task) p.set('task', opts.task);
    if (opts.type) p.set('type', opts.type);
    const q = p.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    stopAnim();
    $('endOverlay').hidden = true;
    if (m === 'menu') { renderMenu(); $('menuView').hidden = false; $('workView').hidden = true; window.scrollTo({ top: 0 }); return; }
    $('menuView').hidden = true; $('workView').hidden = false; window.scrollTo({ top: 0 });
    resetWork();
    if (m === 'why') startWhy();
    else if (m === 'types') startTypes(opts.type || 'column');
    else if (m === 'choose') startChoose(opts.level || 1);
    else if (m === 'report') startReport();
    else if (m === 'build') startBuild(opts.task || 1);
  }
  function resetWork() {
    $('graph2Box').hidden = true; $('reportPage').hidden = true; $('graph').style.display = ''; $('graphCap').textContent = '';
    $('tourLayers').hidden = true; $('topCard').hidden = false; $('graphCard').hidden = false;
    $('graph').classList.remove('click'); $('graph').onclick = null;
  }
  function backButton(label) { return `<button class="btn ghost" type="button" data-back>${label || '← Menu'}</button>`; }
  function wireBack(root) { root.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => setMode('menu'); }); }

  // multiple-choice helper
  function mcq(container, q, opts, correct, explain, then, noShuffle) {
    const box = document.createElement('div');
    box.innerHTML = `<p class="q">${q}</p><div class="choices"></div><div class="fbx"></div>`;
    container.appendChild(box);
    const list = box.querySelector('.choices'), fb = box.querySelector('.fbx');
    (noShuffle ? opts : shuffle(opts)).forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.dataset.id = o.id; b.innerHTML = o.t;
      b.onclick = () => {
        list.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.id === correct) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        const right = o.id === correct;
        fb.innerHTML = `<div class="fb ${right ? 'good' : 'bad'}">${right ? '✔ ' : '✘ Not quite. '}${explain}</div>`;
        if (then) then(right);
      };
      list.appendChild(b);
    });
    return box;
  }
  function addNext(container, label, fn) {
    const r = document.createElement('div'); r.className = 'row';
    const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = label; b.onclick = fn;
    r.appendChild(b); container.appendChild(r); b.focus({ preventScroll: true }); return b;
  }

  // ── animation (plotting points one by one) ─────────────────────────────────
  let animTimer = null;
  function stopAnim() { if (animTimer) { clearTimeout(animTimer); animTimer = null; } }
  function plotAnimated(svg, spec, done) {
    stopAnim();
    const full = spec.series.map(s => s.pts.slice());
    const n = Math.max(...full.map(p => p.length));
    if (reduced) { G.render(svg, spec); if (done) done(); return; }
    let k = 0;
    const fit = spec.fit;
    const tick = () => {
      k++;
      G.render(svg, Object.assign({}, spec, { fit: k >= n ? fit : 'none', series: spec.series.map((s, si) => Object.assign({}, s, { pts: full[si].slice(0, k) })) }));
      if (k < n) animTimer = setTimeout(tick, 260); else { animTimer = null; if (done) done(); }
    };
    tick();
  }

  // ── 1. Why use graphs? ─────────────────────────────────────────────────────
  const WHY_T = Array.from({ length: 15 }, (_, t) => Math.round(22 + 58 * Math.exp(-t / 9)));
  const OUTLIER = 9; WHY_T[OUTLIER] = 52;
  const whyDs = {
    icon: '☕', kind: 'time', story: 'Kai poured hot water into a cup and wrote down its temperature every minute for 14 minutes.',
    x: { name: 'Time', unit: 'min', values: WHY_T.map((_, t) => t) }, y: { name: 'Temperature', unit: '°C' },
    series: [{ name: 'Temperature', values: WHY_T }], title: 'How the temperature of hot water changes as it cools', fit: 'curve'
  };
  const whyClean = () => whyDs.x.values.map((t, i) => [t, i === OUTLIER ? null : WHY_T[i]]).filter(p => p[1] != null);
  function whySpec(extra) { return Object.assign(specFor(whyDs, 'line'), { fitFn: t => 22 + 58 * Math.exp(-t / 9), xScale: { min: 0, max: 14, step: 2 }, yScale: { min: 0, max: 90, step: 10 } }, extra || {}); }
  const WHY = [
    function (side, top) {
      top.innerHTML = storyHtml(whyDs, 'Step 1 of 5: a table of numbers') + `<p class="small muted" style="margin:8px 0 0">One of these readings was written down wrong. Can you find it from the table alone? Tap the row.</p>` + tableHtml(whyDs, { vertical: true });
      $('graphCard').hidden = true;
      side.innerHTML = `<h2>Why use graphs?</h2><p>Scientists collect lots of numbers. A table keeps them safe, but it is hard to see what they mean.</p><p class="q">Find the reading that doesn't fit. Tap a row in the table.</p><div id="whyFb"></div>`;
      const rows = top.querySelectorAll('tr[data-i]');
      rows.forEach(r => { r.classList.add('pick'); r.onclick = () => {
        rows.forEach(x => { x.onclick = null; x.classList.remove('pick'); });
        const i = +r.dataset.i, right = i === OUTLIER;
        r.classList.add(right ? 'right' : 'wrong'); if (!right) top.querySelector(`tr[data-i="${OUTLIER}"]`).classList.add('sel');
        $('whyFb').innerHTML = `<div class="fb ${right ? 'good' : 'info'}">${right ? 'Well spotted! It took some careful reading though.' : 'Not that one. The odd reading is at 9 minutes (highlighted). It is hard to spot in a table.'} Now let's see the same numbers as a graph.</div>`;
        const drawBtn = addNext(side, 'Draw the graph →', () => {
          drawBtn.disabled = true;
          $('graphCard').hidden = false;
          plotAnimated($('graph'), whySpec({ fit: 'none', highlight: (si, k) => k === OUTLIER }), () => {
            $('graphCap').innerHTML = 'The reading at 9 minutes sits well above the smooth pattern of the others. <b>On a graph, odd results stand out straight away.</b>';
            addNext(side, 'Next →', () => whyGo(1));
          });
        });
      }; });
    },
    function (side, top) {
      top.innerHTML = storyHtml(whyDs, 'Step 2 of 5: see the pattern') + `<p class="small muted" style="margin:8px 0 0">Kai checked the thermometer and fixed the odd reading (an outlier). Look at the shape of the graph.</p>`;
      G.render($('graph'), whySpec({ fit: 'none', series: [{ name: 'Temperature', pts: whyClean() }] }));
      side.innerHTML = '<h2>See the pattern</h2>';
      mcq(side, 'How did the water cool down?', [
        { id: 'fast', t: 'Quickly at first, then more and more slowly' },
        { id: 'steady', t: 'At a steady rate the whole time' },
        { id: 'slow', t: 'Slowly at first, then faster' }], 'fast',
        'The points drop steeply at the start and then flatten out. A smooth <b>line of best fit</b> shows that curve clearly. In a table you would have to work out every difference to see this.',
        () => { G.render($('graph'), whySpec({ series: [{ name: 'Temperature', pts: whyClean() }] })); $('graphCap').innerHTML = 'The smooth curve is a <b>line of best fit</b>. It shows the trend without the small random errors in each reading.'; addNext(side, 'Next →', () => whyGo(2)); });
    },
    function (side, top) {
      top.innerHTML = storyHtml(whyDs, 'Step 3 of 5: predict') + `<p class="small muted" style="margin:8px 0 0">Kai didn't take a reading at 6½ minutes. The graph can still tell him.</p>`;
      G.render($('graph'), whySpec({ series: [{ name: 'Temperature', pts: whyClean() }], mark: { x: 6.5, y: 22 + 58 * Math.exp(-6.5 / 9) } }));
      $('graphCap').innerHTML = 'Go up from 6.5 minutes to the line, then across to the temperature axis.';
      side.innerHTML = '<h2>Predict</h2>';
      mcq(side, 'What was the temperature at 6½ minutes?', [{ id: 'a', t: 'About 50 °C' }, { id: 'b', t: 'About 60 °C' }, { id: 'c', t: 'About 40 °C' }], 'a',
        'Reading a value <b>between</b> your readings is called <b>interpolating</b>. The line of best fit makes it easy.',
        () => {
          G.render($('graph'), whySpec({ xScale: { min: 0, max: 20, step: 2 }, series: [{ name: 'Temperature', pts: whyClean() }], extend: { to: 20 } }));
          $('graphCap').innerHTML = 'The x-axis now goes to 20 minutes. The dashed part continues the trend past the last reading.';
          mcq(side, 'Follow the dashed line. What will the temperature be at 20 minutes?', [{ id: 'a', t: 'About 28 °C' }, { id: 'b', t: 'About 0 °C' }, { id: 'c', t: 'About 40 °C' }], 'a',
            'Reading <b>beyond</b> your readings is called <b>extrapolating</b>. Be careful: it assumes the pattern keeps going. (It can\'t go below room temperature, about 22 °C.)',
            () => addNext(side, 'Next →', () => whyGo(3)));
        });
    },
    function (side, top) {
      const cups = M.DATA.cups;
      top.innerHTML = storyHtml(cups, 'Step 4 of 5: compare') + tableHtml(cups);
      G.render($('graph'), specFor(cups, 'line'));
      $('graphCap').innerHTML = 'Two sets of results on one graph. The <b>key</b> says which line is which.';
      side.innerHTML = '<h2>Compare</h2>';
      mcq(side, 'Which cup kept the water hot for longer?', [{ id: 'ins', t: 'The insulated cup: its line drops much more slowly' }, { id: 'plain', t: 'The plain cup: its line is lower' }, { id: 'same', t: 'They cooled the same' }], 'ins',
        'The insulated cup\'s line stays high and drops gently. After 14 minutes it is still 63 °C, while the plain cup is down to 38 °C. You can see the difference at a glance.',
        () => addNext(side, 'Next →', () => whyGo(4)));
    },
    function (side, top) {
      top.innerHTML = '<div class="step">Step 5 of 5: summary</div><h2 style="margin-top:4px">Why scientists use graphs</h2><div class="reasons"><div><b>See the pattern</b>The shape shows the trend at a glance.</div><div><b>Spot odd results</b>An outlier sits away from the line.</div><div><b>Compare</b>Two lines with a key show which group is bigger or faster.</div><div><b>Predict</b>Interpolate between readings, or carefully extrapolate beyond them.</div></div>';
      $('graphCard').hidden = true;
      side.innerHTML = `<h2>Next: which graph?</h2><p>There are different kinds of graph for different kinds of data. A line graph suited Kai's readings over time. Results for different types of fertiliser, or the gases that make up air, need different graphs.</p>`;
      progress.best.why = 1; save();
      addNext(side, 'Explore the graph types →', () => setMode('types'));
      const r = document.createElement('div'); r.className = 'row'; r.innerHTML = backButton(); side.appendChild(r); wireBack(side);
    }
  ];
  function whyGo(i) { stopAnim(); resetWork(); WHY[i]($('side'), $('topCard')); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }
  function startWhy() { whyGo(0); }

  // ── 2. The four graph types ─────────────────────────────────────────────────
  const TYPE_INFO = {
    column: { ds: 'fertiliser', use: 'The independent variable is <b>categories</b>: names or types, not numbers.', axes: 'Categories along the bottom, the measurement up the side. Leave gaps between columns: each one is separate.', read: 'Compare the heights of the columns. The tallest column is the biggest value.', watch: 'Two sets of results? Put their columns side by side and add a key.' },
    line: { ds: 'cooling', use: 'The independent variable is <b>numbers that change continuously</b>, especially <b>time</b>.', axes: 'Time (or the number you changed) along the bottom, the measurement up the side, both with even scales.', read: 'Follow the line: is it going up, down or levelling off? Read between points to interpolate.', watch: 'Draw a smooth line of best fit, not a zigzag dot-to-dot.' },
    scatter: { ds: 'bounce', use: 'Both variables are <b>numbers</b>, and you want to see whether they are <b>related</b>.', axes: 'Independent variable along the bottom, dependent up the side. Plot each point as a small cross.', read: 'Look at the line of best fit: going up means one increases as the other increases.', watch: 'Points from different people or objects (like height and arm span) must never be joined dot-to-dot.' },
    pie: { ds: 'waste', use: 'You are showing the <b>parts of one whole</b>, such as percentages that add up to 100%.', axes: 'No axes. Each slice\'s angle is its share of 360°: angle = percentage × 3.6.', read: 'Compare the sizes of the slices. Bigger slice = bigger share of the whole.', watch: 'Rarely used for experiment results. Never use one when the values don\'t add up to a whole.' }
  };
  const ANATOMY = ['<b>Title</b> that says what the graph shows', '<b>x-axis label</b> with the unit: the independent variable', '<b>y-axis label</b> with the unit: the dependent variable', '<b>Even scale</b> that uses most of the space', '<b>Plotted points</b> (small crosses)', '<b>Line of best fit</b>: smooth, not dot-to-dot', '<b>Key</b> when there is more than one set of data'];
  let tour = { type: 'column', ds: null };
  function startTypes(type) {
    tour = { type: M.TYPES[type] ? type : 'column', ds: null };
    $('tourLayers').hidden = false;
    if (!$('tourLayers').dataset.ready) { $('tourLayers').dataset.ready = 1; window.addEventListener('layerchange', () => { if (!$('workView').hidden && !$('tourLayers').hidden) drawTour(); }); }
    progress.best.types = 1; save();
    drawTour();
  }
  function drawTour() {
    const info = TYPE_INFO[tour.type], ds = M.DATA[tour.ds || info.ds];
    const isOn = n => window.Layers && window.Layers.isOn ? window.Layers.isOn(n) : false;
    $('topCard').innerHTML = `<p class="typesNote small"><b>Other graphs exist</b> (histograms, box plots, radar charts, bubble charts and more), but these four are the ones scientists use most. The others are mostly used for special kinds of data, or because someone likes the style.</p><div class="tabs">${M.TYPE_IDS.map(t => `<button type="button" data-t="${t}" aria-pressed="${t === tour.type}">${M.TYPES[t].icon} ${M.TYPES[t].name}</button>`).join('')}</div>` + storyHtml(ds) + (isOn('table') ? tableHtml(ds) : '');
    $('topCard').querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tour.type = b.dataset.t; tour.ds = null; const p = new URLSearchParams(location.search); p.set('type', tour.type); history.replaceState(null, '', location.pathname + '?' + p.toString().replace(/%2C/g, ',')); drawTour(); }; });
    const parts = isOn('parts') && tour.type !== 'pie';
    G.render($('graph'), specFor(ds, tour.type, { anatomy: parts }));
    const r = M.rate(ds, tour.type);
    $('graphCap').innerHTML = parts ? `<ol class="anat">${ANATOMY.map(a => `<li>${a}</li>`).join('')}</ol>` : (tour.type === 'pie' && isOn('parts') ? 'A pie chart has no axes: it needs a title, and a label or key for every slice.' : '');
    const opts = Object.keys(M.DATA).filter(k => !k.startsWith('lizard') && !k.startsWith('pond'));
    $('side').innerHTML = `<h2>${M.TYPES[tour.type].icon} ${M.TYPES[tour.type].name}</h2>
      <dl class="facts"><dt>Use it when</dt><dd>${info.use}</dd><dt>Axes</dt><dd>${info.axes}</dd><dt>How to read it</dt><dd>${info.read}</dd><dt>Watch out</dt><dd>${info.watch}</dd></dl>
      <h3>Try other data on a ${M.TYPES[tour.type].name.toLowerCase()}</h3>
      <p class="small muted" style="margin:0 0 6px">What happens if you use this graph for the wrong kind of data?</p>
      <select id="tourDs">${opts.map(k => `<option value="${k}" ${k === ds.id ? 'selected' : ''}>${M.DATA[k].icon} ${esc(M.DATA[k].title)}</option>`).join('')}</select>
      <div class="fb ${r.grade === 'best' ? 'good' : r.grade === 'ok' ? 'ok' : 'bad'}">${gradeTag(r.grade)}${esc(r.why)}</div>
      <div class="row">${backButton()}<button class="btn" type="button" id="tourGo">Pick the best graph: Level 1 →</button></div>`;
    $('tourDs').onchange = e => { tour.ds = e.target.value; drawTour(); };
    $('tourGo').onclick = () => setMode('choose', { level: 1 });
    wireBack($('side'));
  }

  // ── 3. Choose the graph (levels 1 and 2) ───────────────────────────────────
  let round = null;
  function startChoose(level) {
    level = level === 2 ? 2 : 1;
    const ids = shuffle(level === 1 ? M.LEVEL1 : M.LEVEL2);
    round = { level, ids, i: 0, points: 0, max: ids.length * (level === 1 ? 2 : 3), results: [] };
    nextChoose();
  }
  function dotsHtml() { return `<div class="dots">${round.ids.map((_, i) => `<span class="${i === round.i ? 'now' : i < round.i ? 'r' + round.results[i] : ''}"></span>`).join('')}</div>`; }
  function nextChoose() {
    resetWork();
    if (round.i >= round.ids.length) return endRound(String(round.level), round.points, round.max, round.level === 1 ? 'Pick the best graph' : 'Which graphs would work?', () => startChoose(round.level), round.level === 1 ? () => setMode('choose', { level: 2 }) : () => setMode('report'));
    const ds = M.DATA[round.ids[round.i]];
    $('topCard').innerHTML = storyHtml(ds, `Data set ${round.i + 1} of ${round.ids.length}`) + tableHtml(ds);
    G.render($('graph'), { type: 'column', title: '', noTitleHint: 'Your graph will appear here', cats: [], yScale: { min: 0, max: 10, step: 2 }, series: [] });
    const side = $('side');
    side.innerHTML = dotsHtml() + `<h2>${round.level === 1 ? 'Pick the best graph' : 'Which graphs would work?'}</h2>`;
    if (round.level === 1) chooseOne(side, ds); else chooseAll(side, ds);
  }
  function typeButtons(container, onPick, multi) {
    const grid = document.createElement('div'); grid.className = 'typegrid';
    M.TYPE_IDS.forEach(t => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.dataset.t = t;
      b.innerHTML = `<span class="ic">${M.TYPES[t].icon}</span>${M.TYPES[t].name}`;
      b.onclick = () => onPick(t, b, grid);
      grid.appendChild(b);
    });
    container.appendChild(grid); return grid;
  }
  function chooseOne(side, ds) {
    side.insertAdjacentHTML('beforeend', '<p class="q">Which graph would show this data best?</p>');
    const fb = document.createElement('div');
    const grid = typeButtons(side, (t) => {
      const best = M.bestType(ds), r = M.rate(ds, t), pts = r.grade === 'best' ? 2 : r.grade === 'ok' ? 1 : 0;
      grid.querySelectorAll('.choice').forEach(b => { b.disabled = true; const g = M.rate(ds, b.dataset.t).grade; if (b.dataset.t === best) b.classList.add('right'); else if (b.dataset.t === t) b.classList.add(g === 'ok' ? 'okish' : 'wrong'); });
      round.points += pts; round.results[round.i] = pts;
      fb.innerHTML = `<div class="fb ${pts === 2 ? 'good' : pts ? 'ok' : 'bad'}">${gradeTag(r.grade)}${esc(r.why)}${pts < 2 ? `<br><br><b>Best: ${M.TYPES[best].name}.</b> ${esc(M.rate(ds, best).why)}` : ''}</div>`;
      showGraphs(ds, t, best);
      addNext(side, round.i + 1 < round.ids.length ? 'Next data set →' : 'Finish', () => { round.i++; nextChoose(); });
    });
    side.appendChild(fb);
  }
  function showGraphs(ds, picked, best) {
    G.render($('graph'), specFor(ds, picked));
    $('graphCap').innerHTML = `Your choice: <b>${M.TYPES[picked].name}</b>.`;
    if (picked !== best) {
      $('graph2Box').hidden = false; $('graph2Title').textContent = 'Best choice: ' + M.TYPES[best].name;
      G.render($('graph2'), specFor(ds, best));
    }
  }
  function chooseAll(side, ds) {
    side.insertAdjacentHTML('beforeend', '<p class="q">Which graphs would work for this data? Choose all that work.</p>');
    const sel = new Set(); const fb = document.createElement('div');
    const grid = typeButtons(side, (t, b) => { if (b.disabled) return; sel.has(t) ? sel.delete(t) : sel.add(t); b.classList.toggle('sel'); check.disabled = !sel.size; });
    const row = document.createElement('div'); row.className = 'row';
    const check = document.createElement('button'); check.className = 'btn'; check.type = 'button'; check.textContent = 'Check'; check.disabled = true;
    row.appendChild(check); side.appendChild(row); side.appendChild(fb);
    check.onclick = () => {
      row.remove();
      const works = new Set(M.typesThatWork(ds)), best = M.bestType(ds);
      const exact = works.size === sel.size && [...sel].every(t => works.has(t));
      const pts = exact ? 2 : (sel.has(best) && [...sel].every(t => works.has(t) || M.rate(ds, t).grade === 'poor')) ? 1 : 0;
      grid.querySelectorAll('.choice').forEach(b => { b.disabled = true; const t = b.dataset.t; b.classList.remove('sel'); if (works.has(t)) b.classList.add(sel.has(t) ? 'right' : 'okish'); else if (sel.has(t)) b.classList.add('wrong'); });
      fb.innerHTML = `<div class="fb ${pts === 2 ? 'good' : pts ? 'ok' : 'bad'}">${pts === 2 ? '✔ Exactly right.' : pts ? 'Partly right.' : '✘ Not quite.'}<br>${M.TYPE_IDS.map(t => `<div style="margin-top:6px">${gradeTag(M.rate(ds, t).grade)}<b>${M.TYPES[t].short}:</b> ${esc(M.rate(ds, t).why)}</div>`).join('')}</div>`;
      round.points += pts; round.results[round.i] = pts;
      const xq = document.createElement('div'); side.appendChild(xq);
      mcq(xq, 'On this graph, which variable goes along the bottom (x-axis)?', [{ id: 'x', t: esc(ds.x.name) }, { id: 'y', t: esc(ds.y.name) }], 'x',
        best === 'pie' ? `A pie chart has no axes, but the ${ds.x.name.toLowerCase()} is still the independent variable: each one becomes a slice.` : `DRY MIX: the <b>${esc(ds.x.name.toLowerCase())}</b> is the independent variable (what was changed or chosen), so it goes on the x-axis. The ${esc(ds.y.name.toLowerCase())} was measured, so it goes up the side.`,
        right => { if (right) round.points++; showGraphs(ds, best, best); $('graphCap').innerHTML = `The best choice: <b>${M.TYPES[best].name}</b>.`; addNext(side, round.i + 1 < round.ids.length ? 'Next data set →' : 'Finish', () => { round.i++; nextChoose(); }); });
    };
  }

  // ── 4. Field reports (level 3) ──────────────────────────────────────────────
  let rep = null;
  function startReport() { rep = { r: 0, part: 0, points: 0, max: M.REPORTS.length * 3 * 2, picks: [] }; nextReport(); }
  function nextReport() {
    resetWork();
    if (rep.r >= M.REPORTS.length) return endRound('report', rep.points, rep.max, 'Field reports', startReport, () => setMode('build', { task: 1 }));
    const R = M.REPORTS[rep.r];
    if (rep.part >= R.parts.length) return reportPage(R);
    const ds = M.DATA[R.parts[rep.part]];
    $('topCard').innerHTML = `<div class="step">Report ${rep.r + 1} of ${M.REPORTS.length} · data set ${rep.part + 1} of 3</div><h2 style="margin:4px 0 8px">${R.icon} ${esc(R.title)}</h2><p class="small muted" style="margin:0 0 8px">${esc(R.intro)}</p>` + storyHtml(ds) + tableHtml(ds);
    G.render($('graph'), { type: 'column', title: '', noTitleHint: 'Choose a graph for this data', cats: [], yScale: { min: 0, max: 10, step: 2 }, series: [] });
    const side = $('side');
    side.innerHTML = `<h2>Choose the graph</h2><p class="q">Which graph should go in the report for this data?</p>`;
    const fb = document.createElement('div');
    const grid = typeButtons(side, t => {
      const best = M.bestType(ds), r = M.rate(ds, t), pts = r.grade === 'best' ? 2 : r.grade === 'ok' ? 1 : 0;
      grid.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.t === best) b.classList.add('right'); else if (b.dataset.t === t) b.classList.add(r.grade === 'ok' ? 'okish' : 'wrong'); });
      rep.points += pts; rep.picks.push({ ds: ds.id, t, best });
      fb.innerHTML = `<div class="fb ${pts === 2 ? 'good' : pts ? 'ok' : 'bad'}">${gradeTag(r.grade)}${esc(r.why)}${pts < 2 ? `<br><br><b>Best: ${M.TYPES[best].name}.</b>` : ''}</div>`;
      showGraphs(ds, t, best);
      addNext(side, 'Next →', () => { rep.part++; nextReport(); });
    });
    side.appendChild(fb);
  }
  function reportPage(R) {
    $('topCard').innerHTML = `<h2>${R.icon} ${esc(R.title)}: the finished report</h2><p class="small muted" style="margin:0">Three kinds of data, three different graphs. Choosing the right graph for each set of data is what makes the report easy to read.</p>`;
    $('graph').style.display = 'none';
    const box = $('reportPage'); box.hidden = false; box.style.gridTemplateColumns = '1fr 1fr';
    box.innerHTML = R.parts.map((id, i) => `<figure><svg class="graph" id="rp${i}"></svg><figcaption>${M.TYPES[M.bestType(M.DATA[id])].name}</figcaption></figure>`).join('');
    R.parts.forEach((id, i) => G.render($('rp' + i), specFor(M.DATA[id], M.bestType(M.DATA[id]))));
    $('side').innerHTML = `<h2>Report done</h2><p>Your score so far: <b>${rep.points}</b> out of ${(rep.r + 1) * 6}.</p>`;
    addNext($('side'), rep.r + 1 < M.REPORTS.length ? 'Next report →' : 'Finish', () => { rep.r++; rep.part = 0; nextReport(); });
  }

  // ── end of a round ──────────────────────────────────────────────────────────
  function endRound(id, points, max, title, again, next) {
    const stars = starsFor(points, max); record(id, stars);
    $('endTitle').textContent = title + ': finished';
    $('endStars').innerHTML = starsHtml(stars);
    $('endSummary').innerHTML = `You scored <b>${points}</b> out of ${max}. ${stars === 3 ? 'Excellent graph choices!' : stars === 2 ? 'Good work. Try again for three stars.' : 'Have another go: check the graph types page first if you need a reminder.'}`;
    $('endOverlay').hidden = false;
    $('againBtn').onclick = () => { $('endOverlay').hidden = true; again(); };
    $('nextBtn').hidden = !next; $('nextBtn').onclick = () => { $('endOverlay').hidden = true; next(); };
    $('menuBtn').onclick = () => setMode('menu');
    $('againBtn').focus();
  }

  // ── 5. Build the graph (advanced) ───────────────────────────────────────────
  const STEPS = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100];
  let B = null;
  function startBuild(n) {
    n = Math.max(1, Math.min(M.BUILD.length, n | 0 || 1));
    const task = M.BUILD[n - 1], ds = M.DATA[task.ds];
    B = { n, task, ds, st: { type: null, xVar: 'x', xLabel: '', yLabel: '', title: '', xScale: { min: 0, max: 10, step: 1 }, yScale: { min: 0, max: 10, step: 1 }, plotted: ds.series.map(() => []), fit: 'none', key: false, angles: ds.x.values.map(() => ''), plotWhat: task.trials ? '' : 'avg' }, cur: 0, marked: null,
      xOpts: null, yOpts: null, tOpts: shuffle(M.titleOptions(ds)) };
    const lab = shuffle([...M.labelOptions(ds, 'x'), ...M.labelOptions(ds, 'y')].filter((v, i, a) => a.indexOf(v) === i));
    B.labelOpts = lab;
    drawBuildTop(); drawBuildSide(); drawBuildGraph();
    $('graph').classList.add('click');
    $('graph').onclick = buildClick;
  }
  function drawBuildTop() {
    const { ds, task } = B;
    let tbl = tableHtml(ds);
    if (task.trials) {
      const avg = B.st.plotWhat === 'avg';
      tbl = `<div class="tblwrap"><table class="res"><tr><th>${esc(M.label(ds.x.name, ds.x.unit))}</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th><th>Average</th></tr>${ds.x.values.map((x, i) => `<tr><td>${x}</td>${task.trials[i].map(v => `<td>${v}</td>`).join('')}<td>${avg ? `<b>${fmt(ds.series[0].values[i])}</b>` : '?'}</td></tr>`).join('')}</table></div><p class="small muted" style="margin:0">${esc(M.label(ds.y.name, ds.y.unit))} for each trial.</p>`;
    }
    $('topCard').innerHTML = `<div class="step">Build graph ${B.n} of ${M.BUILD.length}: ${esc(task.level)}</div>` + storyHtml(ds) + tbl;
  }
  function seg(name, items, value) {
    return `<div class="seg" data-seg="${name}">${items.map(([v, t]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${String(v) === String(value)}">${t}</button>`).join('')}</div>`;
  }
  function scaleCtl(axis, sc) {
    return `<div class="scale" data-scale="${axis}"><b>${axis}-axis</b> <input type="number" data-k="min" value="${sc.min}" step="any" aria-label="${axis}-axis start"> to <input type="number" data-k="max" value="${sc.max}" step="any" aria-label="${axis}-axis end"> step <select data-k="step" aria-label="${axis}-axis step">${STEPS.map(s => `<option ${s === sc.step ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`;
  }
  function drawBuildSide() {
    const { ds, st, task } = B;
    const pie = st.type === 'pie', axesNeeded = st.type && !pie;
    const numXAxis = axesNeeded && st.type !== 'column' && M.isNumericX(ds);
    const labelSel = (k) => `<select data-label="${k}"><option value="">Choose a label…</option>${B.labelOpts.map(o => `<option ${st[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    let h = `<h2>Build the graph</h2><div class="ctl"><span class="lbl">1. Graph type</span>${seg('type', M.TYPE_IDS.map(t => [t, M.TYPES[t].short]), st.type)}</div>`;
    if (task.trials) h += `<div class="ctl"><span class="lbl">2. What will you plot?</span>${seg('plotWhat', [['trial1', 'Trial 1'], ['avg', 'The averages']], st.plotWhat)}</div>`;
    if (st.type) {
      if (axesNeeded) {
        h += `<div class="ctl"><span class="lbl">Along the bottom (x-axis)</span>${seg('xVar', [['x', esc(ds.x.name)], ['y', esc(ds.y.name)]], st.xVar)}</div>`;
        h += `<div class="ctl"><span class="lbl">Axis labels</span><div class="scale"><b>x-axis</b>${labelSel('xLabel')}</div><div class="scale"><b>y-axis</b>${labelSel('yLabel')}</div></div>`;
        h += `<div class="ctl"><span class="lbl">Scales</span>${numXAxis ? scaleCtl('x', st.xScale) : ''}${scaleCtl('y', st.yScale)}<p class="small muted" style="margin:2px 0 0">Gridlines show the step. Each small square is a fifth of a step.</p></div>`;
      }
      h += `<div class="ctl"><span class="lbl">Title</span><select data-title><option value="">Choose a title…</option>${B.tOpts.map(o => `<option ${st.title === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
      if (pie) {
        h += `<div class="ctl"><span class="lbl">Slice angles</span><div class="angles">${ds.x.values.map((c, i) => `<span>${esc(c)} (${ds.series[0].values[i]}%)</span><span><input type="number" data-angle="${i}" value="${st.angles[i]}" min="0" max="360" step="1" aria-label="Angle for ${esc(c)}">°</span>`).join('')}</div><details class="small" style="margin-top:6px"><summary>Hint</summary>A full circle is 360°, and 100% is the whole circle. So 1% is 3.6°: angle = percentage × 3.6.</details></div>`;
      } else {
        const many = ds.series.length > 1;
        h += `<div class="ctl"><span class="lbl">Plot the data</span><p class="small" style="margin:0 0 6px">${st.type === 'column' ? 'Click above each category to set its column height. Click again to change it.' : 'Click the graph to plot a point. Click a point to remove it.'}</p>${many ? 'Plotting: ' + seg('cur', ds.series.map((s, i) => [i, `<span style="color:${G.COLORS[i]}">■</span> ${esc(s.name)}`]), B.cur) : ''}</div>`;
        if (st.type === 'line' || st.type === 'scatter') h += `<div class="ctl"><span class="lbl">Line of best fit</span>${seg('fit', [['none', 'None'], ['line', 'Straight line'], ['curve', 'Curve'], ['join', 'Dot-to-dot']], st.fit)}</div>`;
      }
      h += `<div class="ctl"><label class="small"><input type="checkbox" data-key ${st.key ? 'checked' : ''}> ${pie ? 'Add a key (labels for the slices)' : 'Add a key'}</label></div>`;
    }
    h += `<div class="row"><button class="btn" type="button" id="markBtn" ${st.type ? '' : 'disabled'}>Check my graph</button><button class="btn ghost" type="button" id="resetBtn">Start again</button>${backButton()}</div><div id="markOut"></div>`;
    const side = $('side'); side.innerHTML = h; wireBack(side);
    side.querySelectorAll('[data-seg]').forEach(sg => sg.querySelectorAll('button').forEach(b => { b.onclick = () => {
      const k = sg.dataset.seg, v = b.dataset.v;
      if (k === 'cur') B.cur = +v;
      else if (k === 'type') { if (st.type !== v) { st.plotted = ds.series.map(() => []); st.fit = 'none'; } st.type = v; }
      else st[k] = v;
      if (k === 'plotWhat') drawBuildTop();
      B.marked = null; drawBuildSide(); drawBuildGraph();
    }; }));
    side.querySelectorAll('[data-label]').forEach(s => { s.onchange = () => { st[s.dataset.label] = s.value; drawBuildGraph(); }; });
    const tsel = side.querySelector('[data-title]'); if (tsel) tsel.onchange = () => { st.title = tsel.value; drawBuildGraph(); };
    side.querySelectorAll('[data-scale]').forEach(box => box.querySelectorAll('[data-k]').forEach(inp => { inp.onchange = () => {
      const sc = st[box.dataset.scale + 'Scale'], v = parseFloat(inp.value);
      if (isFinite(v)) sc[inp.dataset.k] = v;
      if (sc.max <= sc.min) sc.max = sc.min + sc.step;
      if ((sc.max - sc.min) / sc.step > 200) sc.step = M.niceStep(sc.max - sc.min, 8);
      inp.value = sc[inp.dataset.k];
      drawBuildGraph();
    }; }));
    side.querySelectorAll('[data-angle]').forEach(inp => { inp.oninput = () => { st.angles[+inp.dataset.angle] = inp.value; drawBuildGraph(); }; });
    const key = side.querySelector('[data-key]'); if (key) key.onchange = () => { st.key = key.checked; drawBuildGraph(); };
    $('markBtn').onclick = markIt;
    $('resetBtn').onclick = () => startBuild(B.n);
    if (B.marked) showMarks();
  }
  function buildSpec(st, plotted) {
    const { ds } = B;
    if (!st.type) return { type: 'column', title: '', noTitleHint: 'Choose a graph type to start', cats: [], yScale: { min: 0, max: 10, step: 1 }, series: [] };
    const names = ds.series.map(s => s.name);
    if (st.type === 'pie') return { type: 'pie', title: st.title, noTitleHint: '(no title yet)', cats: ds.x.values, key: st.key, angles: st.angles.map(a => +a || 0), series: [{ name: '', pts: [] }], sliceText: i => (Math.round((+st.angles[i] || 0) / 3.6 * 10) / 10) + '%' };
    const spec = { type: st.type, title: st.title, noTitleHint: '(no title yet)', noLabelHint: '(no label)', xLabel: st.xLabel, yLabel: st.yLabel, yScale: st.yScale, key: st.key, fit: st.fit,
      series: plotted.map((p, i) => ({ name: names[i], pts: p.slice().sort((a, b) => a[0] - b[0]) })) };
    if (st.type === 'column' || !M.isNumericX(ds)) {
      spec.cats = st.xVar === 'y' ? [] : (ds.x.labels || ds.x.values);
      if (st.xVar === 'y') spec.note = 'Categories have to go along the bottom: swap the axes back';
      if (st.type !== 'column') spec.fit = st.fit === 'none' ? 'none' : 'join';
    } else spec.xScale = st.xScale;
    return spec;
  }
  function drawBuildGraph() { G.render($('graph'), buildSpec(B.st, B.st.plotted)); }
  function snap(v, sc) { const m = sc.step / 10; return Math.round(Math.round((v - sc.min) / m) * m * 1e6) / 1e6 + sc.min; }
  function buildClick(evt) {
    const { st } = B;
    if (!st.type || st.type === 'pie') return;
    const p = G.toData($('graph'), evt); if (!p) return;
    const list = st.plotted[B.cur];
    if (st.type === 'column' || p.cat != null) {
      if (st.xVar === 'y' || p.cat == null) return;
      const y = Math.max(st.yScale.min, snap(p.y, st.yScale));
      const ex = list.find(q => q[0] === p.cat);
      if (ex) ex[1] = y; else list.push([p.cat, y]);
    } else {
      const x = snap(p.x, st.xScale), y = snap(p.y, st.yScale);
      const near = list.findIndex(q => Math.abs(q[0] - x) <= st.xScale.step / 5 + 1e-9 && Math.abs(q[1] - y) <= st.yScale.step / 5 * 1.5 + 1e-9);
      if (near >= 0) list.splice(near, 1); else list.push([x, y]);
    }
    B.marked = null; const mo = $('markOut'); if (mo) mo.innerHTML = '';
    drawBuildGraph();
  }
  function markIt() {
    B.marked = M.markBuild(B.task, B.st);
    showMarks();
  }
  function showMarks() {
    const items = B.marked, got = items.filter(i => i.ok).length;
    const stars = starsFor(got, items.length);
    record(B.task.id, stars);
    $('markOut').innerHTML = `<h3>Graph checklist: ${got} of ${items.length}</h3><div class="stars">${starsHtml(stars)}</div><ul class="checklist">${items.map(i => `<li class="${i.ok ? 'yes' : 'no'}">${i.ok ? '✔' : '✘'} ${esc(i.text)}${i.ok ? '' : `<small>${esc(i.tip)}</small>`}</li>`).join('')}</ul>
      <div class="row"><button class="btn ghost" type="button" id="modelBtn">Show a model graph</button>${B.n < M.BUILD.length ? '<button class="btn" type="button" id="nextTask">Next graph →</button>' : ''}</div>`;
    $('modelBtn').onclick = () => {
      const ds = B.ds, best = M.bestType(ds);
      $('graph2Box').hidden = false; $('graph2Title').textContent = 'A model graph';
      G.render($('graph2'), specFor(ds, best));
      $('graph2Box').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    };
    const nt = $('nextTask'); if (nt) nt.onclick = () => setMode('build', { task: B.n + 1 });
  }

  // ── start ───────────────────────────────────────────────────────────────────
  const m0 = params.get('mode');
  if (m0 === 'why') setMode('why');
  else if (m0 === 'types') setMode('types', { type: params.get('type') });
  else if (m0 === 'choose') setMode('choose', { level: +params.get('level') || 1 });
  else if (m0 === 'report') setMode('report');
  else if (m0 === 'build') setMode('build', { task: +params.get('task') || 1 });
  else setMode('menu');
  window.GraphLab = { setMode, get B() { return B; }, get round() { return round; } };
})();
