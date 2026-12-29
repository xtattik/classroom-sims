// Search and Rescue: the screen. Bearings, missions and clues are in rules.js, the land in maps.js, pictures in draw.js.
(function () {
  'use strict';
  const R = window.SarRules, M = window.SarMaps, D = window.SarDraw, $ = id => document.getElementById(id), url = new URLSearchParams(location.search);
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const whole = (k, lo, hi, other) => { const v = Math.floor(+url.get(k)); return v >= lo && v <= hi ? v : other; };
  let mode = ['start', 'rescue', 'treasure'].includes(url.get('mode')) ? url.get('mode') : 'start', set = whole('set', 1, 9999, 1), S = null, job = 0, step = 0, wild = whole('level', 1, 4, 2);
  const passed = {}, LAYER = { tools: 'Map tools', readings: 'Show readings', grid: 'Grid', contours: 'Contour lines' }, list = k => (url.get(k) || '').split(',').filter(x => LAYER[x]);
  const wish = {}; list('hide').forEach(k => { wish[k] = false; }); list('show').forEach(k => { wish[k] = true; });

  let best = {}; try { best = JSON.parse(localStorage.getItem('search-rescue')) || {}; } catch (e) { best = {}; }
  const keep = (id, n) => { if (n > (best[id] || 0)) { best[id] = n; try { localStorage.setItem('search-rescue', JSON.stringify(best)); } catch (e) { /* no storage: lasts until the page closes */ } } };

  // ---- small builders ----
  const btn = (act, label, ghost, v) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" ${v !== undefined ? `data-v="${v}"` : ''}>${label}</button>`;
  const starRow = (n, of = 3) => `<div class="stars" role="img" aria-label="${n} out of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></div>`;
  const fbBox = f => (f ? `<div class="fb ${f[0]}" role="status">${f[1]}</div>` : '');
  const capital = s => s[0].toUpperCase() + s.slice(1);

  // ---- Start here ----
  const B = R.BASE, go = (b, d) => R.go(B, b, d);
  const WALK = [
    { t: 'A bearing is a turn from north', m: { scale: 1, walker: go(90, 4), beacon: true, show: [] }, ring: true, flight: '090° and 4 km', b: '090', d: '4',
      p: '<p>A <b>bearing</b> tells you which way to go. Imagine you’re standing at the base, facing north. Turn <b>clockwise</b> until you face the right way. The angle you turned through is the bearing.</p><p>We write bearings with three digits: north is 000°, east is 090°, south is 180° and west is 270°.</p><p><b>Example:</b> the walker is due east, 4 km away. That’s a quarter turn clockwise, so the bearing is 090°.</p>', say: 'The numbers are already filled in. Press <b>Fly</b>.', right: 'You found them! You flew 4 km on a bearing of 090°.' },
    { t: 'Always clockwise', m: { scale: 1, walker: go(240, 5), beacon: true, show: [] }, ring: true,
      p: '<p>For anything on the west side, keep turning clockwise past south (180°). You don’t turn back the short way.</p><p>Each small tick on the ring is 5°. The longer ticks mark every 10°, and every 30° has a number.</p>', say: 'The walker is 5 km away. Read the bearing from the ring, type it in and fly.', right: 'Yes, 240°. You turned past east, past south, and on towards the south-west.' },
    { t: 'Compass bearings', m: { scale: 1, walker: go(210, 4), show: [] }, ring: true, ask: 'What is N40°W as a three-figure bearing?', opts: [['040°', 'That’s N40°E. W means the turn is towards the west.'], ['320°', ''], ['140°', 'That points south-east. Start at north, then turn 40° towards the west.'], ['400°', 'You added. North is also 360°, so take 40° away from it.']], ans: 1,
      p: '<p>Some people give a <b>compass bearing</b> instead. <b>S30°W</b> means: face south, then turn 30° towards the west.</p><p><b>Example:</b> S30°E. South is 180°. East is back towards 090°, so 180° − 30° = <b>150°</b>.</p>', say: 'Right! 360° − 40° = 320°. Now the walker says: “I’m 4 km from base, S30°W.” Change it to a true bearing and fly.', right: 'S30°W is 180° + 30° = 210°.' },
    { t: 'Measure on the map', m: { scale: 2, walker: go(130, 4.5), beacon: true, show: [] }, tools: true, readings: true,
      p: '<p>Real crews use a protractor and a ruler on the map.</p><ol><li>Pick up the <b>protractor</b>. Drag its centre onto the base.</li><li>Drag the red arm until it points at the beacon. Read the bearing.</li><li>Pick up the <b>ruler</b>. Drag one end to the base and the other to the beacon. Read the length in centimetres.</li><li>Use the <b>scale</b>. Here 1 cm stands for 2 km, so 3 cm would be 6 km.</li></ol><p>Red dots jump onto a landmark when they’re close. The buttons move them in tiny steps.</p>', say: 'Measure the bearing and the distance. Change the distance to kilometres, then fly.', right: '130°, and 4.5 cm × 2 = 9 km.' },
    { t: 'Calculate when you can’t see them', m: { scale: 1, walker: [15, 3], show: [R.line(B, [15, 3], '6.4 km')], known: [R.line(B, [10, 3], '4 km', { dash: 1 }), R.line([10, 3], [15, 3], '5 km', { dash: 1 })], right: [[10, 3], B, [15, 3]], wrong: [{ p: R.go(B, 51, Math.sqrt(41)), say: 'You found the angle in the triangle, 51°. It’s measured from south, so take it away from 180°.' }] }, draw: true,
      p: '<p>If you know how far east and north, you have a right-angled triangle.</p><p><b>Example:</b> 3 km east and 4 km <b>north</b>.</p><ul><li>Distance = √(3² + 4²) = 5 km</li><li>tan θ = opposite ÷ adjacent = 3 ÷ 4</li><li>θ = tan⁻¹(3 ÷ 4) = 37°, measured from north</li><li>Bearing = 037°</li></ul><p>If the walker is <b>south</b>, the triangle gives the angle from south. Use 180° to turn it into a bearing.</p>', say: 'Your turn. The walker is <b>5 km east and 4 km south</b>. Round the bearing to the nearest degree and the distance to 1 decimal place.', right: '√(5² + 4²) = 6.4 km. tan θ = 5 ÷ 4 gives 51° from south. 180° − 51° = 129°.' },
    { t: 'Turn the bearing around', m: { scale: 1, walker: go(320, 4.5), show: [], wrong: [{ b: 140, say: 'That’s the walker’s bearing to you. You need the opposite direction.' }] }, ask: 'A walker sees your base on a bearing of 070°. What is the bearing from your base to the walker?', opts: [['070°', 'That’s the way the walker is looking. You’re looking back at them.'], ['250°', ''], ['290°', 'That’s 360° − 70°. You need to turn half way round, which is 180°.'], ['110°', 'That’s 180° − 70°. Add 180° instead.']], ans: 1,
      p: '<p>If you look at a friend and they look back at you, you face opposite ways. Opposite bearings are always <b>180°</b> apart.</p><p><b>Example:</b> the bearing from A to B is 200°. From B to A it’s 200° − 180° = <b>020°</b>. If the bearing is under 180°, add 180° instead.</p>', say: 'Right! 70° + 180° = 250°. Now try this: “I can see your base on 140°. I’m 4.5 km away.”', right: '140° + 180° = 320°.' },
    { t: 'Where two lines cross', m: { scale: 1, marks: [{ name: 'Fire Tower', p: [5, 11] }, { name: 'Lookout', p: [16.5, 11.5] }], walker: R.cross([5, 11], 60 + 40, [16.5, 11.5], 220), show: [], hint: '' }, tools: true, readings: true, pre: [{ t: 'line', p: [5, 11], b: 100 }],
      p: '<p>One bearing gives you a line. The walker could be anywhere along it. A second bearing from another place gives a second line. The walker is where they <b>cross</b>. This is called <b>triangulation</b>.</p><ol><li>The Fire Tower saw a flare on 100°. That line is drawn for you.</li><li>The Lookout saw it on <b>220°</b>. Put the protractor there, turn the arm to 220° and press <b>Draw this line</b>.</li><li>Measure from the base to the crossing.</li></ol>', say: 'Draw the second line, measure from the base, then fly.', right: 'Two bearings were enough to find one point.' },
  ];

  // ---- the state of one map ----
  const fresh = (o, layers) => { job++; S = Object.assign({ flights: [], digs: [], marks: [], prot: null, rule: null, X: null, fb: null, phase: 'play', hint: 0, b: '', d: '' }, o); S.on = Object.assign({ tools: true, readings: false, grid: false, contours: true }, layers, o.kind === 'walk' ? {} : wish); };
  function walk(i) { step = Math.max(0, Math.min(WALK.length, i)); const L = WALK[step]; if (!L) { S = null; return; } const m = R.finish(Object.assign({ steps: [] }, L.m), 'Priya', 0); fresh({ kind: 'walk', L, m, land: M.COUNTRY[0], phase: L.ask && !passed['a' + step] ? 'ask' : 'play', b: L.b || '', d: L.d || '', marks: (L.pre || []).slice() }, { tools: !!L.tools, readings: true }); }
  const landOk = L => p => L.height(p[0], p[1]) > 6 && !(p[0] > 14.6 && p[1] < 1.9) && !(p[0] > 18 && p[1] > 12.2);
  function rescue(level, i, score) { const L = M.countryFor(level), m = R.mission(level, set, i, landOk(L)); fresh({ kind: 'rescue', level, i, m, land: L, score: score || [] }, { tools: !!R.LEVELS[m.kind].tools, readings: !!R.LEVELS[m.kind].readings }); }
  function treasure(T, id) { const land = M.ISLANDS[T.island]; fresh({ kind: 'dig', T, id, land, sol: R.solveMap(T, land) }, { readings: T.level === 1, grid: true }); }
  const chart = id => (id === 'surprise' ? treasure(R.surprise(wild, set, M.ISLANDS), 'surprise') : treasure(M.TREASURE[id - 1], id));

  // ---- places the tools snap to ----
  const spots = () => { const l = S.kind === 'dig' ? Object.values(S.land.places) : [B, S.m.from, ...S.m.marks.map(k => k.p)]; if (S.kind !== 'dig' && (S.m.beacon || over())) l.push(S.m.walker); return l; };
  const over = () => S.phase === 'won' || S.phase === 'lost';
  function crossings() {
    const l = [], k = S.marks.filter(m => m.t !== 'pt');
    k.forEach((a, i) => k.slice(i + 1).forEach(b => { const u = a.t === 'line' ? a : b, v = u === a ? b : a; if (a.t === 'line' && b.t === 'line') { const c = R.cross(a.p, a.b, b.p, b.b); if (c) l.push(c); } else if (u.t === 'line') l.push(...R.rayCircle(u.p, u.b, v.p, v.r)); else l.push(...R.circles(a.p, a.r, b.p, b.r)); }));
    return l.filter(p => R.inside(p));
  }
  // Snaps to a place, a crossing or a pencil line. The far end of the ruler also settles on whole millimetres along a line.
  function snap(p, from) {
    const near = [...spots(), ...S.marks.filter(m => m.t === 'pt').map(m => m.p), ...crossings()].filter(q => !from || R.dist(q, from) > 0.05).map(q => [R.dist(p, q), q]).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 0.26) return near[1].slice();
    for (const m of S.marks) if (m.t === 'line') { const a = R.bearing(m.p, p), d = R.dist(m.p, p), t = d * Math.cos((a - m.b) * Math.PI / 180), q = R.go(m.p, m.b, t); if (t > 0.1 && R.dist(p, q) < 0.24) { const d0 = from ? R.dist(m.p, from) : 0, onLine = from && (d0 < 0.02 || R.gap(R.bearing(m.p, from), m.b) < 0.2); if (!onLine) return q; const s = Math.round((t - d0) * 10) / 10; return Math.abs(s) < 0.1 ? q : R.go(m.p, m.b, d0 + s); } }
    return p;
  }
  const clamp = p => [Math.max(0, Math.min(R.W, p[0])), Math.max(0, Math.min(R.H, p[1]))];

  // ---- the map ----
  const toolArt = () => (S.on.tools ? (S.prot ? D.protractor(S.prot) : '') + (S.rule ? D.ruler(S.rule) : '') : '');
  const HAND = { pc: 'Protractor centre', pa: 'Protractor arm', ra: 'Ruler zero end', rz: 'Ruler far end' };
  const handAt = h => (h === 'pc' ? S.prot.c : h === 'pa' ? D.armHandle(S.prot) : h === 'ra' ? S.rule.a : S.rule.z);
  const hands = () => (S.on.tools ? [...(S.prot ? ['pc', 'pa'] : []), ...(S.rule ? ['ra', 'rz'] : [])] : []);
  function solution() { // the lines that explain a treasure map, up to step n
    const T = S.T, P = S.land.places, n = S.phase === 'won' || S.phase === 'lost' ? T.clues.length : S.hint, l = []; let o = '';
    T.clues.slice(0, n).forEach((c, i) => {
      const q = S.sol.pts[i], p = i && S.sol.pts[i - 1], two = c.from || c.seen || c.rings, u = c.until, L = (a, z, tag) => l.push(R.line(a, z, tag, { dash: 1 })), cm = (a, z) => R.len(R.dist(a, z), T.scale);
      if (two) [0, 2].forEach(k => L(P[two[k]], q, c.rings ? R.len(two[k + 1], T.scale) : '')); if (c.mid) c.mid.forEach(k => L(P[k], q, ''));
      if (R.dirOf(c) !== undefined) { l.push(R.line(p, q, cm(p, q))); if (c.b !== undefined) o += D.turn(p, R.wrap(c.b), 0.7, '#7b2cbf'); }
      if (u) (u.equal || (u.ratio && u.ratio.slice(0, 2)) || (u.due ? [u.due[1]] : u.see ? [u.see[0]] : [])).forEach(k => { if (R.dist(P[k], p) > 0.1) L(P[k], q, u.equal || u.ratio ? cm(P[k], q) : ''); });
    });
    const pts = S.sol.pts.slice(0, n).map((p, i) => (i === T.clues.length - 1 ? '' : `<g transform="translate(${D.at(p)})"><circle r="12" fill="#7b2cbf" stroke="#fff" stroke-width="2.4"/><text y="5" text-anchor="middle" fill="#fff" style="font-size:15px;font-weight:800">${i + 1}</text></g>`)).join('');
    return D.sketch(l, null, '#7b2cbf') + o + pts;
  }
  function mapSvg() {
    const dig = S.kind === 'dig', m = S.m, done = over(); let o;
    const places = dig ? Object.entries(S.land.places) : m.marks.map(k => [k.name, k.p]), clear = dig ? places.map(k => k[1]) : [B, m.from, m.walker, ...places.map(k => k[1])];
    o = D.ground(S.land, { clear, contours: S.on.contours, grid: S.on.grid }) + (S.L && S.L.ring ? `<g transform="translate(${D.at(B)})">${D.ringArt()}</g>` : '');
    if (!dig) S.flights.forEach((f, i) => { o += D.track(f, m.from, i + 1, i === S.flights.length - 1); });
    if (dig) o += solution(); else { const all = S.hint > 1 || done || (S.L && S.L.draw); if (all) o += D.sketch([...m.known, ...(done ? m.show.map(l => Object.assign({ col: '#c8372d' }, l)) : [])], m.right, '#7b2cbf'); if (done) o += D.turn(m.from, m.b, 0.9, '#c8372d'); }
    o += places.map(k => D.place(k[0], k[1])).join('') + (dig ? '' : D.base(B)) + D.scaleBar(dig ? S.T.scale : m.scale) + D.north + D.pencil(S.marks);
    if (dig) {
      S.digs.forEach(d => { if (!d.found) o += `<g transform="translate(${D.at(d.p)})">${D.hole}</g>`; });
      if (done) o += `<g transform="translate(${D.at(S.sol.X)}) scale(1.35)">${D.chest}</g>`; else if (S.X) o += `<g transform="translate(${D.at(S.X)})" id="ex">${D.cross}</g>`;
    } else { if (m.beacon && !done) o += `<g transform="translate(${D.at(m.walker)})">${D.beacon}</g>`; if (done) o += `<g transform="translate(${D.at(m.walker)})">${D.walker}</g>`; const f = S.flights[S.flights.length - 1], at = S.phase === 'won' ? R.go(m.walker, 60, 0.75) : m.from; o += `<g id="heli" transform="translate(${D.at(at)}) rotate(${S.phase === 'won' ? f.b : 0})">${D.heli}</g>`; }
    const h = done ? '' : hands().map(k => `<g class="h" data-h="${k}" tabindex="0" role="button" aria-label="${HAND[k]}. Use the arrow keys to move it." transform="translate(${D.at(handAt(k))})"><circle class="fat" r="30"/><circle r="9"/></g>`).join('');
    return `<svg class="map ${dig && !done ? 'dig' : ''}" id="map" viewBox="0 0 ${D.W} ${D.H}" role="group" aria-label="Map of ${S.land.name}">${o}<g id="tool-art" style="pointer-events:none">${done ? '' : toolArt()}</g>${h}</svg>`;
  }
  const layerBar = () => `<div class="layerbar" role="group" aria-label="Show or hide">${Object.keys(LAYER).filter(k => k !== 'readings' || S.on.tools).map(k => `<label><input type="checkbox" data-layer="${k}" ${S.on[k] ? 'checked' : ''}>${LAYER[k]}</label>`).join('')}</div>`;

  // ---- the tools card ----
  const zooms = { prot: () => D.closeup(S.prot.b, 'deg') + (S.on.readings ? `<p class="read">Reading: ${R.three(S.prot.b)}</p>` : ''), rule: () => { const d = R.dist(S.rule.a, S.rule.z); return D.closeup(d, 'cm') + (S.on.readings ? `<p class="read">Reading: ${d.toFixed(1)} cm</p>` : ''); } };
  function toolsCard() {
    if (!S.on.tools || over() || S.phase === 'ask') return ''; const scale = S.kind === 'dig' ? S.T.scale : S.m.scale;
    return `<div class="card"><p class="small" style="margin:0 0 8px"><b>Map tools.</b> Scale: <b>${R.scaleWords(scale)}</b>. Drag the red dots, or select one and use the arrow keys.</p><div class="tools"><div class="tool"><button type="button" class="chip" data-act="prot" aria-pressed="${!!S.prot}">Protractor</button>${S.prot ? `<div id="z-prot">${zooms.prot()}</div><div class="row">${btn('turn', '−10°', 1, -10)}${btn('turn', '−1°', 1, -1)}${btn('turn', '+1°', 1, 1)}${btn('turn', '+10°', 1, 10)}${btn('drawline', 'Draw this line')}</div>` : ''}</div><div class="tool"><button type="button" class="chip" data-act="rule" aria-pressed="${!!S.rule}">Ruler</button>${S.rule ? `<div id="z-rule">${zooms.rule()}</div><div class="row">${btn('slide', '−1 mm', 1, -0.1)}${btn('slide', '+1 mm', 1, 0.1)}${btn('drawpt', 'Mark the far end')}${btn('drawring', 'Draw a circle', 1)}</div>` : ''}</div></div>${S.marks.length ? `<div class="row">${btn('undo', 'Undo last mark', 1)}${btn('rub', 'Rub out all marks', 1)}</div>` : ''}</div>`;
  }

  // ---- cards beside the map ----
  const flyForm = () => `<div class="fly"><label>Bearing (°)<input data-key="b" inputmode="numeric" autocomplete="off" maxlength="5" value="${S.b}" ${S.phase === 'fly' ? 'disabled' : ''}></label><label>Distance (km)<input data-key="d" inputmode="decimal" autocomplete="off" maxlength="6" value="${S.d}" ${S.phase === 'fly' ? 'disabled' : ''}></label><button type="button" class="btn" data-act="fly" ${S.phase === 'fly' ? 'disabled' : ''}>Fly</button></div>`;
  const working = m => `<h3>Working</h3><ol class="work">${m.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
  const FLIGHTS = 4;
  function rescueSide() {
    const m = S.m, L = S.L, done = over();
    if (L) {
      const n = WALK.length + 1, dots = `<div class="steps">${[...WALK, 0].map((x, i) => `<button type="button" data-act="step" data-v="${i}" ${i === step ? 'aria-current="step"' : ''} aria-label="Step ${i + 1}"></button>`).join('')}</div>`;
      const task = S.phase === 'ask' ? `<p><b>${L.ask}</b></p>${fbBox(S.fb)}<div class="chips">${L.opts.map((q, i) => btn('answer', q[0], 1, i)).join('')}</div>` : `<p>${L.say}</p>${done ? '' : flyForm()}${fbBox(S.fb)}`;
      return `<div class="card">${dots}<p class="small muted" style="margin:0">Step ${step + 1} of ${n}</p><h2>${L.t}</h2>${L.p}${task}<div class="row">${step ? btn('back', 'Back', 1) : ''}${done ? btn('step', 'Do it again', 1, step) + btn('next', 'Next') : btn('next', 'Skip', 1)}</div></div>`;
    }
    const hint = done ? '' : `${S.hint ? `<div class="fb info"><b>Hint:</b> ${m.hint}</div>` : ''}<div class="row">${S.hint < 1 ? btn('hint', 'Give me a hint', 1) : S.hint < 2 && m.known.length ? btn('hint', 'Draw it on the map', 1) : ''}</div>`;
    const end = done ? `${S.phase === 'won' ? starRow(R.stars(S.flights.length)) : ''}${working(m)}<div class="row">${btn('nextm', S.i + 1 < R.ALL ? 'Next mission' : 'See how you went')}</div>` : '';
    return `<div class="card"><h2>Mission ${S.i + 1} of ${R.ALL}</h2><div class="radio"><small>Radio call from ${m.who}</small>“${m.say}”</div>${m.data ? `<p>${m.data}</p>` : ''}${done ? '' : `<p class="small muted">Give your flight from ${m.kind === 7 ? 'where the helicopter is now' : 'the base'}. Calculate to the nearest degree and 1 decimal place.</p>` + flyForm()}${fbBox(S.fb)}${end}${hint}</div>`;
  }
  const HOW = c => {
    const u = c.until;
    if (c.grid) return `The first ${c.grid[0] % 1 ? 'three' : 'two'} digits go across the bottom, and the last ${c.grid[0] % 1 ? 'three' : 'two'} go up the side.${c.grid[0] % 1 ? ` The third digit is tenths of a square. ${Math.round(c.grid[0] * 10)} means line ${Math.floor(c.grid[0])}, then ${Math.round(c.grid[0] * 10) % 10} tenths of the way to line ${Math.floor(c.grid[0]) + 1}.` : ' The spot is where the two grid lines cross.'}`;
    if (c.mid) return 'Lay the ruler between the two places. Halve the length, slide the far end back to there and mark it.';
    if (c.from) return 'Put the protractor on the first landmark, turn the arm to the bearing and draw the line. Do the same at the second. Mark where they cross.';
    if (c.seen) return 'These bearings go from the spot to the landmarks. From a landmark back to the spot is 180° different. Turn both around, then draw the lines from the landmarks.';
    if (c.rings) return 'Set the ruler to the first distance, with zero on the first landmark. Press “Draw a circle”. Every place on that circle is the right distance away. Do the same for the second landmark and see where the circles cross.';
    if (u) return `Draw the bearing line first. ${u.equal ? 'Pick a spot on it and measure to both landmarks. Move along the line until the two lengths match.' : u.ratio ? `Pick a spot on it and measure to both landmarks. Is the first length ${u.ratio[2]} times the second? Move along the line and try again. Making a small table helps.` : u.height !== undefined ? 'Follow it across the brown contour lines. The numbers give the height. Every line is 50 m higher or lower than the next.' : u.due ? `Now put the protractor on ${R.the(u.due[1])}. If it is due ${{ N: 'north', E: 'east', S: 'south', W: 'west' }[u.due[0]]} of you, you are due ${{ N: 'south', E: 'west', S: 'north', W: 'east' }[u.due[0]]} of it. Draw that line.` : `From ${R.the(u.see[0])}, you are the opposite way: 180° different. Draw that line from ${R.the(u.see[0])} and see where the two cross.`}`;
    if (c.point && c.d) return c.point.length === 1 ? 'North is up the page. Change the distance to centimetres on the map, then use the ruler.' : `${capital({ NE: 'north-east', SE: 'south-east', SW: 'south-west', NW: 'north-west' }[c.point])} is a bearing of ${R.three(R.dirOf(c))}, exactly between two main directions. Use the protractor to draw the line, then measure along it.`;
    return c.b !== undefined ? 'Put the protractor on the last spot. Turn the arm to the bearing and draw the line. Change the distance to centimetres on the map, then measure along the line and mark it.' : '';
  };
  const LOOT = ['Forty gold coins and a very old sandwich.', 'A crown, slightly too small.', 'Six silver spoons. Somebody was fancy.', 'A bag of pearls and an unpaid parking fine.', 'A golden parrot. It doesn’t talk.', 'Rubies! And a note that says “IOU one ship”.', 'A jewelled compass that points to lunch.', 'A chest of doubloons, minus one.', 'An emerald the size of an egg.', 'Two ropes made of gold thread. Not much use, but shiny.', 'Twice as much gold as last time.', 'The captain’s own treasure, and a card: “Well navigated.”'];
  function digSide() {
    const T = S.T, done = over(), n = T.clues.length, X = T.id === 'surprise';
    const clues = `<ol class="clues">${T.clues.map((c, i) => { const how = HOW(c); return `<li>${R.words(c, T.scale)}${how && !done ? `<details data-k="${i}" ${S.open && S.open[i] ? 'open' : ''}><summary>How do I do this?</summary>${how}</details>` : ''}</li>`; }).join('')}</ol>`;
    const show = !done && S.hint < n - 1 ? btn('reveal', `Show me step ${S.hint + 1} (costs a star)`, 1) : '', give = !done && S.digs.length > 2 ? btn('give', 'Show me the answer', 1) : '';
    const again = S.id === 'surprise' ? btn('another', 'Another surprise map') : S.id < M.TREASURE.length ? btn('nextmap', 'Next map') : '';
    const end = done ? `<div class="row">${again}${btn('maps', 'All maps', 1)}${btn('redo', 'Do it again', 1)}</div>` : `<p>${S.X ? 'Drag the X or tap again to move it.' : 'Mark your steps with the map tools. Then tap the map to put your <b>X</b> where the treasure is.'}</p><div class="row"><button type="button" class="btn" data-act="dig" ${S.X ? '' : 'disabled'}>Dig here</button>${show}${give}</div>`;
    return `<div class="card"><h2>${T.name}</h2><p class="small muted"><i>${T.tale}</i></p><p class="small">Scale: <b>${R.scaleWords(T.scale)}</b>. The ruler reads centimetres.</p>${clues}${fbBox(S.fb)}${S.phase === 'won' ? starRow(R.digStars(S.digs.length, S.hint)) : ''}${end}</div>`;
  }

  // ---- whole screens ----
  const total = l => l.reduce((a, b) => a + b, 0);
  function drawPlay() {
    let head = '';
    if (S.kind === 'rescue') head = `<div class="bar"><span><b>Level ${S.level}: ${R.LEVELS[S.level].name}</b> · ${S.land.name} · set ${set}</span><span class="dots">${Array.from({ length: R.ALL }, (x, i) => { const v = S.score[i]; return `<i class="${i === S.i ? 'on' : ''} ${v === undefined ? '' : v ? 'ok' : 'no'}" title="Mission ${i + 1}">${v === undefined ? i + 1 : v ? '★'.repeat(v) : '–'}</i>`; }).join('')}</span>${over() ? '' : `<span>Flights left: <b>${FLIGHTS - S.flights.length}</b></span>`}</div>`;
    if (S.kind === 'dig') head = `<div class="bar"><span><b>${S.id === 'surprise' ? '' : `Map ${S.id}: `}${S.T.name}</b> · ${S.land.name}</span><span>Holes dug: <b>${S.digs.length}</b></span></div>`;
    const quit = S.kind === 'walk' ? '' : `<div class="acts">${btn(S.kind === 'dig' ? 'maps' : 'levels', S.kind === 'dig' ? 'All maps' : 'All levels', 1)}</div>`;
    $('pit').innerHTML = `${head}${mapSvg()}<div style="display:flex;flex-wrap:wrap;gap:4px 20px;justify-content:space-between;align-items:center">${layerBar()}${quit}</div>`;
    $('side').innerHTML = S.kind === 'dig' ? digSide() : rescueSide(); $('under').innerHTML = toolsCard();
  }
  const setBox = '<label>Set number <input type="number" min="1" max="9999" data-key="set"></label>';
  function drawSetup() {
    if (mode === 'start') { $('pit').innerHTML = `<h2>You’re ready to fly</h2><p>You can read, measure, calculate and turn around a bearing, and find a place where two lines cross.</p><div class="acts">${btn('levels', 'Rescue missions')}${btn('maps', 'Treasure maps')}${btn('back', 'Back', 1)}</div>`; $('side').innerHTML = `<div class="card"><h2>Remember</h2><ul><li>Start at north, turn clockwise, write three digits.</li><li>Bearings are measured <b>from</b> somewhere. Check where.</li><li>Opposite bearings are 180° apart.</li><li>Change map centimetres to real distances with the scale.</li><li>Sketch the triangle before you calculate.</li></ul></div>`; return; }
    if (mode === 'rescue') {
      $('pit').innerHTML = `<h2>Choose a level</h2><div class="picks">${R.LEVELS.slice(1).map((l, i) => `<button type="button" class="pick" data-act="level" data-v="${i + 1}"><span class="lv">Level ${i + 1} · ${l.tools ? 'measure' : i === 7 ? 'mixed' : 'calculate'}</span><b>${l.name}</b><small>${l.about}</small>${best['r' + (i + 1)] ? `<small>Best: ${best['r' + (i + 1)]} of 15 stars</small>` : ''}</button>`).join('')}</div><div class="acts" style="align-items:center">${setBox}${btn('newset', 'New missions', 1)}</div>`;
      $('side').innerHTML = `<div class="card"><h2>How it works</h2><ul><li>A lost bushwalker calls in on the radio. Work out the bearing and distance to them, then fly.</li><li>The crew can only see a small circle around the place where the helicopter stops.</li><li>A miss stays on the map, so you can learn from it. You have enough fuel for ${FLIGHTS} flights.</li><li>One flight earns 3 stars, two earns 2, and three or four earns 1. Hints are free.</li></ul><p>You’ll need a calculator in degrees mode, and some paper to sketch on.</p><p class="small muted">Everyone with the same set number gets the same five missions.</p></div>`;
      const s = document.querySelector('[data-key=set]'); s.value = set; return;
    }
    $('pit').innerHTML = `<h2>Choose a treasure map</h2>${[1, 2, 3, 4].map(g => `<h3>${M.GROUPS[g]}</h3><div class="picks three">${M.TREASURE.map((t, i) => (t.level === g ? `<button type="button" class="pick" data-act="map" data-v="${i + 1}"><span class="lv">Map ${i + 1} · ${M.ISLANDS[t.island].name}</span><b>${t.name}</b><small>${t.skill}</small>${best['m' + (i + 1)] ? starRow(best['m' + (i + 1)]) : ''}</button>` : '')).join('')}</div>`).join('')}<h3>Surprise maps</h3><p style="margin:0 0 6px">A new map every time. Pick how hard.</p><div class="chips">${[1, 2, 3, 4].map(g => `<button type="button" class="chip" data-act="wild" data-v="${g}" aria-pressed="${g === wild}">${M.GROUPS[g]}</button>`).join('')}</div><div class="acts" style="align-items:center">${setBox}${btn('map', 'Open the map', 0, 'surprise')}${btn('newset', 'New number', 1)}</div>`;
    $('side').innerHTML = `<div class="card"><h2>How it works</h2><ul><li>Each map has clues. Follow them in order, starting at step 1.</li><li>Use the protractor, ruler and pencil marks to track where you are.</li><li>Tap the map to place your X, then dig.</li><li>A hole in the wrong place stays on the map and costs a star. So does asking to see a step.</li></ul><p>Early maps show the tool readings for you. On later maps, you read the scales yourself. You can switch the readings on under the map.</p></div>`;
    document.querySelector('[data-key=set]').value = set;
  }
  function drawEnd() {
    const n = total(S.score), found = S.score.filter(Boolean).length; keep('r' + S.level, n);
    $('pit').innerHTML = `<h2>${found === R.ALL ? 'Everyone is home safe' : `You found ${found} of ${R.ALL} walkers`}</h2>${starRow(n, 15)}<p>${n} of 15 stars on level ${S.level}, ${R.LEVELS[S.level].name}. ${found < R.ALL ? 'Another crew picked up the rest.' : ''}</p><div class="acts">${S.level < 8 ? btn('level', `Level ${S.level + 1}: ${R.LEVELS[S.level + 1].name}`, 0, S.level + 1) : ''}${btn('more', 'Five more like these', 1)}${btn('levels', 'All levels', 1)}${btn('maps', 'Treasure maps', 1)}</div>`;
    $('side').innerHTML = `<div class="card"><h2>Talk about it</h2><ul><li>Which misses came from the bearing, and which from the distance?</li><li>If your bearing is wrong by 5°, does it matter more on a short flight or a long one? Why?</li><li>How could you check a bearing with a quick sketch before you fly?</li></ul></div>`;
  }
  function render() {
    const f = document.activeElement, d = f && f.dataset, inMain = d && f.closest('main'), back = !inMain ? null : d.key ? `[data-key="${d.key}"]` : d.h ? `[data-h="${d.h}"]` : d.layer ? `[data-layer="${d.layer}"]` : d.act ? `[data-act="${d.act}"]${d.v !== undefined ? `[data-v="${d.v}"]` : ''}` : null;
    document.querySelectorAll('nav [data-mode]').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('under').innerHTML = ''; if (!S) drawSetup(); else if (S.phase === 'end') drawEnd(); else drawPlay();
    if (back) { const el = document.querySelector('main').querySelector(back); if (el && !el.disabled) el.focus({ preventScroll: true }); }
  }
  function address() { try { const p = new URLSearchParams(); p.set('mode', mode); if (S && S.kind === 'rescue') { p.set('level', S.level); p.set('set', set); } if (S && S.kind === 'dig') { p.set('map', S.id); if (S.id === 'surprise') { p.set('level', wild); p.set('set', set); } } ['hide', 'show'].forEach(k => { if (url.get(k)) p.set(k, url.get(k)); }); history.replaceState(null, '', '?' + p); } catch (e) { /* a preview without an address */ } }

  // ---- flying ----
  const number = t => { const s = String(t).trim().replace(/\s*(°|km|T)\s*$/i, '').replace(',', '.'); return /^\d+(\.\d+)?$|^\.\d+$/.test(s) ? +s : NaN; };
  function fly() {
    if (S.phase !== 'play') return; const b = number(S.b), d = number(S.d);
    if (!(b >= 0 && b <= 360)) { S.fb = ['info', 'Type a bearing from 000 to 360 first. No fuel used.']; return render(); }
    if (!(d > 0 && d <= 99)) { S.fb = ['info', 'Type a distance in kilometres first. No fuel used.']; return render(); }
    const f = R.fly(S.m, b, d), my = ++job, el0 = S.m.from; S.phase = 'fly'; S.fb = null; if (S.prot || S.rule) { S.stow = [S.prot, S.rule]; S.prot = S.rule = null; } render();
    const h = $('heli'), ms = calm() ? 0 : 700 + Math.min(1500, f.d * 160), t0 = performance.now();
    $('map').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    const end = () => { if (my !== job) return; S.flights.push(f); if (S.stow) { [S.prot, S.rule] = S.stow; S.stow = null; } land(f); render(); };
    const tick = now => { if (my !== job) return; const t = ms ? Math.min(1, Math.max(0, now - t0) / ms) : 1, e = t * t * (3 - 2 * t), p = [el0[0] + (f.end[0] - el0[0]) * e, el0[1] + (f.end[1] - el0[1]) * e]; h.setAttribute('transform', `translate(${D.at(p)}) rotate(${f.b})`); if (t < 1) requestAnimationFrame(tick); else setTimeout(end, calm() ? 100 : 350); };
    requestAnimationFrame(tick);
  }
  function land(f) {
    const n = S.flights.length;
    if (f.found) { S.phase = 'won'; if (S.L) { passed[step] = true; S.fb = ['good', S.L.right]; } else { S.fb = ['good', `<b>Found!</b> ${S.m.who} is safe. ${n === 1 ? 'You did it in one flight.' : `It took ${n} flights.`}`]; S.score[S.i] = R.stars(n); } return; }
    S.phase = 'play'; const miss = `<b>${f.off ? 'You flew off the map.' : 'No one here.'}</b> ${R.why(S.m, f)}`;
    if (S.L || n < FLIGHTS) { S.fb = ['bad', miss]; return; }
    S.phase = 'lost'; S.score[S.i] = 0; S.fb = ['bad', `${miss}<br>You’re out of fuel, so another crew picked up ${S.m.who}. Compare your sketch with the working below.`];
  }
  function dig() {
    if (!S.X || S.phase !== 'play') return; const d = R.dig(S.T, S.sol, S.X); S.digs.push(d);
    if (!d.found) { S.fb = ['bad', d.say]; S.X = null; return; }
    S.phase = 'won'; const id = S.id === 'surprise' ? null : S.id; if (id) keep('m' + id, R.digStars(S.digs.length, S.hint)); S.fb = ['good', `<b>You found it!</b> ${LOOT[(id ? id - 1 : set) % LOOT.length]} The purple lines show the way.`];
  }

  const tab = m => { job++; mode = m; S = null; if (m === 'start') walk(step); };
  const newSet = () => { set = 2 + Math.floor(Math.random() * 998); };
  const ACT = {
    fly, dig, next: () => walk(step + 1), back: () => walk(step - 1), step: v => walk(+v),
    answer: v => { const L = S.L; if (+v === L.ans) { passed['a' + step] = true; S.phase = 'play'; S.fb = null; } else S.fb = ['bad', L.opts[+v][1]]; },
    levels: () => tab('rescue'), maps: () => tab('treasure'), level: v => { mode = 'rescue'; rescue(+v, 0); }, more: () => { const l = S.level; newSet(); rescue(l, 0); }, newset: newSet, hint: () => { S.hint++; },
    nextm: () => { if (S.i + 1 < R.ALL) rescue(S.level, S.i + 1, S.score); else S.phase = 'end'; },
    map: v => chart(v === 'surprise' ? v : +v), nextmap: () => chart(S.id + 1), another: () => { newSet(); chart('surprise'); }, wild: v => { wild = +v; }, redo: () => treasure(S.T, S.id), reveal: () => { S.hint++; S.fb = null; }, give: () => { S.phase = 'lost'; S.fb = ['info', 'The purple lines show the way. Follow each step, then try it again from the start.']; },
    prot: () => { S.prot = S.prot ? null : { c: [10, 3.6], b: 45 }; }, rule: () => { S.rule = S.rule ? null : { a: [3, 1.6], z: [7, 1.6] }; },
    turn: v => { S.prot.b = R.wrap(Math.round(S.prot.b) + +v); }, slide: v => { const { a, z } = S.rule, d = Math.max(0.1, (Math.round(R.dist(a, z) * 10) + Math.round(v * 10)) / 10); S.rule.z = R.go(a, R.bearing(a, z), d); },
    drawline: () => S.marks.push({ t: 'line', p: S.prot.c.slice(), b: S.prot.b }), drawpt: () => S.marks.push({ t: 'pt', p: S.rule.z.slice() }), drawring: () => S.marks.push({ t: 'ring', p: S.rule.a.slice(), r: R.dist(S.rule.a, S.rule.z) }), undo: () => S.marks.pop(), rub: () => { S.marks = []; },
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.act === 'fly') return fly();
    if (d.mode) tab(d.mode); else if (d.act) { const was = S; ACT[d.act](d.v); if (S !== was || d.act === 'nextm') { render(); address(); if (S) $('pit').scrollIntoView({ block: 'nearest' }); return; } } else return;
    render(); address();
  });
  document.addEventListener('toggle', ev => { const k = ev.target.dataset && ev.target.dataset.k; if (k !== undefined && S) { S.open = S.open || {}; S.open[k] = ev.target.open; } }, true);
  document.addEventListener('input', ev => { const k = ev.target.dataset.key; if (k === 'set') { const v = Math.floor(+ev.target.value); if (v >= 1 && v <= 9999) set = v; } else if (k && S) S[k] = ev.target.value.replace(/[<>"&]/g, ''); });
  document.addEventListener('change', ev => { const l = ev.target.dataset.layer; if (l && S) { S.on[l] = ev.target.checked; if (l === 'grid' || l === 'contours') wish[l] = S.on[l]; if (S.phase !== 'fly') render(); } });

  // ---- dragging ----
  let drag = null;
  const place = ev => { const m = $('map'), p = m.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(m.getScreenCTM().inverse()); return [q.x / D.U, R.H - q.y / D.U]; };
  function refresh() { // redraws only the tools, so a drag isn't interrupted
    $('tool-art').innerHTML = toolArt(); hands().forEach(h => { const el = document.querySelector(`[data-h="${h}"]`); if (el) el.setAttribute('transform', `translate(${D.at(handAt(h))})`); });
    ['prot', 'rule'].forEach(k => { const el = $('z-' + k); if (el && S[k]) el.innerHTML = zooms[k](); }); if (S.X && $('ex')) $('ex').setAttribute('transform', `translate(${D.at(S.X)})`);
  }
  function move(h, p) {
    p = clamp(p); if (h === 'pc') S.prot.c = snap(p); else if (h === 'pa') { if (R.dist(S.prot.c, p) > 0.2) S.prot.b = Math.round(R.bearing(S.prot.c, p)) % 360; } else if (h === 'ra') S.rule.a = snap(p, S.rule.z); else if (h === 'rz') S.rule.z = snap(p, S.rule.a); else S.X = snap(p); refresh();
  }
  document.addEventListener('pointerdown', ev => {
    const m = ev.target.closest('#map'); if (!m || !S || S.phase !== 'play' || ev.button > 0) return; const p = place(ev), grab = Math.max(0.62, 24 / ($('map').getScreenCTM().a * D.U)), l = hands().map(k => [R.dist(handAt(k), p), k]).filter(k => k[0] < grab).sort((a, b) => a[0] - b[0]), h = l.length ? document.querySelector(`[data-h="${(l.filter(k => k[0] < l[0][0] + 0.01).pop())[1]}"]`) : null;
    if (h) { const o = handAt(h.dataset.h); drag = { h: h.dataset.h, at: [ev.clientX, ev.clientY], end: h.dataset.h === 'pa' ? null : o, off: h.dataset.h === 'pa' ? [0, 0] : [o[0] - p[0], o[1] - p[1]] }; } else if (S.kind === 'dig' && S.X && R.dist(p, S.X) < grab) drag = { h: 'x', off: [S.X[0] - p[0], S.X[1] - p[1]] }; else { drag = { tap: [ev.clientX, ev.clientY], p }; return; }
    try { m.setPointerCapture(ev.pointerId); } catch (e) { /* older browsers */ } if (h) h.focus({ preventScroll: true }); ev.preventDefault();
  });
  document.addEventListener('pointermove', ev => { if (!drag || drag.tap || !S || !$('map')) return; if (drag.at) { if (Math.hypot(ev.clientX - drag.at[0], ev.clientY - drag.at[1]) < 4) return; drag.at = null; } const p = place(ev); move(drag.h, [p[0] + drag.off[0], p[1] + drag.off[1]]); });
  document.addEventListener('pointerup', ev => { const d = drag; drag = null; if (d && d.at && d.end) { d.tap = d.at; d.p = d.end; } /* a tap on a tool's dot marks that place */ if (d && d.tap && S && S.kind === 'dig' && S.phase === 'play' && Math.hypot(ev.clientX - d.tap[0], ev.clientY - d.tap[1]) < 8) { S.X = snap(clamp(d.p)); S.fb = null; render(); } });
  document.addEventListener('touchstart', ev => { if (drag && !drag.tap && ev.cancelable) ev.preventDefault(); }, { passive: false }); // stops the page scrolling while a tool is dragged
  document.addEventListener('pointercancel', () => { drag = null; });
  document.addEventListener('keydown', ev => {
    const h = ev.target.closest && ev.target.closest('.h'), by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (ev.key === 'Enter' && ev.target.dataset && (ev.target.dataset.key === 'b' || ev.target.dataset.key === 'd')) return fly();
    if (!h || !by || !S) return; ev.preventDefault(); const k = h.dataset.h, s = ev.shiftKey ? 1 : 0.1;
    if (k === 'pa') S.prot.b = R.wrap(S.prot.b + (by[0] - by[1]) * (ev.shiftKey ? 10 : 1)); else { const o = handAt(k), p = clamp([o[0] + by[0] * s, o[1] + by[1] * s]); if (k === 'pc') S.prot.c = p; else if (k === 'ra') S.rule.a = p; else S.rule.z = p; } refresh();
  });

  if (mode === 'start') walk(0); else if (mode === 'rescue' && whole('level', 1, 8, 0)) rescue(whole('level', 1, 8, 1), 0); else if (mode === 'treasure' && (url.get('map') === 'surprise' || whole('map', 1, 12, 0))) chart(url.get('map') === 'surprise' ? 'surprise' : whole('map', 1, 12, 1));
  render();
})();
