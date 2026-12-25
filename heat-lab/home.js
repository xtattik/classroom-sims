// "Go further": keep a tent cool, then a house. Uses house.js for the physics.
(function (root) {
  'use strict';
  const H = root.HeatHouse, D = root.HeatDraw, S = root.Stage, K = root.Kit, P = root.Poe;
  const { chips, fb, btn, row } = P, { ease, clamp, title, quiz, chip, arrow, bench, glow, grad, path } = K, { WAY, deg } = D;
  const show = (...names) => names.forEach(n => { if (!S.on(n)) root.Layers.set(n, true); }), forget = (...ids) => ids.forEach(quiz.forget);
  const WIND = '#1769c9'; // the convection blue, darker so that it shows up against the sky
  const sky = (a, b, y) => { S.ctx.fillStyle = grad(0, 56, 0, y, a, b); S.ctx.fillRect(0, 56, 1000, y - 56); };

  // ---- 1. A hot tent ----
  const TW = [['none', 170], ['touching', 500], ['above', 830]], N = { t: 0, run: false, over: false, guess: null, shiny: false, st: 0 };
  function tentAt(x, fly, k) { // k: 0 before the sun has warmed it, 1 once it has settled
    const r = H.tent(fly), warm = v => 32 + (v - 32) * k, top = 330, base = 520, w = 118, cam = S.on('camera'), gap = fly === 'above' || fly === 'shiny', col = fly === 'shiny' ? D.shinyFill(x - 150, x + 150) : '#3f8f6b';
    path([[x, top], [x + w, base], [x - w, base]], cam ? D.heat(warm(r.air), 28, 58) : '#4a3a2a'); S.line([[x - w - 6, base], [x, top], [x + w + 6, base]], cam ? D.heat(warm(r.roof), 28, 58) : '#e0a24a', 9);
    if (fly === 'touching') S.line([[x - w - 18, base - 6], [x, top - 12], [x + w + 18, base - 6]], cam ? D.heat(warm(r.tarp), 28, 58) : col, 10);
    if (gap) { [-140, 140].forEach(q => S.line([[x + q, 312], [x + q, base]], '#8d7a5e', 6)); S.line([[x - 152, 316], [x, 258], [x + 152, 316]], cam ? D.heat(warm(r.tarp), 28, 58) : col, 11); }
    if (k > 0 && S.on('arrows')) {
      const yT = gap ? 258 : top - (fly === 'touching' ? 14 : 4); [-44, 44].forEach(q => D.wave(x + q, 152, x + q, yT + Math.abs(q) * (gap ? 0.38 : 1.6) - 12, S.clock, WAY.radiation, 4)); if (fly === 'shiny') D.wave(x + 60, 262, x + 96, 178, S.clock, WAY.radiation, 4);
      if (gap) { for (let i = 0; i < 3; i++) { const f = (S.clock * 0.35 + i / 3) % 1; S.ctx.globalAlpha = Math.sin(Math.PI * f); arrow(x - 150 + f * 230, 326, x - 100 + f * 230, 326, WIND, 7); S.ctx.globalAlpha = 1; } if (r.across > 10) D.wave(x + 66, 292, x + 66, 414, S.clock, WAY.radiation, 2.5); }
      else [-30, 30].forEach(q => arrow(x + q, 392, x + q, 392 + 34, WAY.conduction, fly === 'none' ? 9 : 8));
    }
    if (S.on('numbers')) { chip(`inside: ${deg(warm(r.air))}`, x, 474, { size: 20 }); if (r.tarp !== null) chip(`tarp: ${deg(warm(r.tarp))}`, x, gap ? 232 : 296, { size: 16 }); }
    if (S.on('labels')) S.text({ none: 'No tarp', touching: 'Tarp on the tent', above: 'Tarp above the tent', shiny: 'Shiny tarp above' }[fly], x, 558, 20, '#fff', 'center', 800);
  }
  const TI = f => deg(H.tent(f).air);
  const tent = {
    draw(dt) {
      if (N.run) { N.t += dt; if (N.t >= 6) { N.run = false; N.over = true; S.render(); } } if (N.shiny) N.st += dt;
      sky('#4d8fc4', '#b5dbf0', 530); glow(500, 108, 120, 'rgba(255,240,170,.95)'); S.dot(500, 108, 34, '#fff3b0'); bench(526, '#93a35e', '#59693a'); const k = N.over ? 1 : ease(N.t / 5);
      TW.forEach(([f, x], i) => tentAt(x, i === 2 && N.shiny ? 'shiny' : f, i === 2 && N.shiny ? Math.max(0.05, ease(N.st / 3)) : k)); if (S.on('numbers')) chip('air outside: 32 °C', 130, 90, { size: 18 }); title('Three tents in the midday sun');
    },
    side() {
      let h = `<h2>A hot tent</h2><p>You are camping in summer. It is 32 °C, and there is no shade. You have one tarp. You could lie it on the tent, or tie it up <b>half a metre above</b>.</p><h3>1. Predict: which tent will be coolest inside?</h3>${chips('tent', N.guess, [['none', 'The one with no tarp'], ['touching', 'The tarp lying on the tent'], ['above', 'The tarp above the tent'], ['same', 'Both tarps work the same']], { stack: true, off: N.run || N.over })}`;
      if (!N.over) return h + row(btn('data-go="1"', N.run ? 'Warming up…' : 'Leave them in the sun', false, !N.guess || N.run));
      h += `<h3>2. Observe</h3><table class="t"><tr><th>Tent</th><th>Air inside</th></tr>${TW.map(([f]) => `<tr><td>${H.FLIES[f]}</td><td>${TI(f)}</td></tr>`).join('')}</table>${fb(N.guess === 'above' ? 'good' : 'info', `${N.guess === 'above' ? 'You predicted it. ' : 'Not what you predicted, and that is useful. '}It was the same tarp, but the gap made a huge difference.`)}`;
      h += quiz('h1', '3. Explain: what does the gap do?', [['It keeps the cold air in', 'Look at the blue arrows. The air in the gap doesn’t stay there.'], ['Fresh air moves through it, and carries heat away', ''], ['It makes the tarp cooler, so it sends down cold', 'Cold isn’t a thing that moves. What is moving through the gap?']], 1, 'The tarp soaks up the sunlight and gets hot. When it <b>touches</b> the tent, that heat goes straight through by conduction. With a gap, moving air takes most of it away by <b>convection</b>.');
      if (quiz.ok('h1')) h += quiz('h2', '4. The hot tarp isn’t touching the tent now. Which way can heat still get straight across the gap?', [['Conduction', 'That needs things to touch. What crosses empty space?'], ['Radiation', ''], ['None. The gap stops everything', 'Turn on the heat arrows, and look under the tarp.']], 1, 'The hot tarp still <b>radiates</b> heat down to the tent. So what kind of tarp would be even better?');
      if (quiz.ok('h2')) h += row(btn('data-shiny="1"', N.shiny ? 'Use the plain tarp again' : 'Try a shiny tarp', true)) + (N.shiny ? fb('good', `The shiny tarp reflects most of the sunlight, and gives off very little heat below. Inside: ${TI('shiny')}, about the same as the air outside.`) : '') + '<p>Some houses in hot places use the same trick. They have a <b>second roof</b>, with a gap for air to move through.</p>' + row(btn('data-part="1"', 'Next: a hot house'));
      return h + row(btn('data-redo="1"', 'Run it again', true));
    },
    click(d) { if (d.tent && !N.run && !N.over) N.guess = d.tent; if (d.go && N.guess) { N.run = true; N.t = 0; show('arrows'); } if (d.shiny) { N.shiny = !N.shiny; N.st = 0; } if (d.redo || d.again) { Object.assign(N, { t: 0, run: false, over: false, guess: null, shiny: false }); forget('h1', 'h2'); } },
  };

  // ---- the house picture ----
  const memo = {}, summer = l => memo['s' + l] || (memo['s' + l] = H.summer(l)), winter = l => memo['w' + l] || (memo['w' + l] = H.winter(l));
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
  // d: the house. p: one moment from house.js. name: summer or winter
  function house(d, p, name) {
    const day = H.DAYS[name], h = p.h % 24, light = clamp(Math.min(h - day.rise + 0.8, day.set + 0.8 - h) / 1.6), cam = S.on('camera'), lo = name === 'summer' ? 18 : 2, hi = name === 'summer' ? 70 : 30, tint = v => D.heat(v, lo, hi);
    sky(mix([10, 20, 40], [77, 143, 196], light), mix([26, 40, 66], name === 'summer' ? [190, 222, 240] : [205, 216, 224], light), 540); const f = (h - day.rise) / (day.set - day.rise);
    if (f > 0 && f < 1) { const x = 40 + f * 540, y = 210 - Math.sin(Math.PI * f) * (name === 'summer' ? 130 : 70); glow(x, y, 80, 'rgba(255,240,170,.8)'); S.dot(x, y, 22, '#fff3b0'); } bench(536, mix([30, 40, 26], [120, 140, 78], light), mix([20, 28, 18], [74, 90, 48], light));
    const L = 130, R = 470, T = 350, B = 530, AX = 300, AY = 238, dark = d.colour === 'dark', wt = d.wall === 'brick' ? 30 : 13;
    path([[L - 46, T], [AX, AY], [R + 46, T]], cam ? tint(p.space) : '#3a2f28'); S.box(L, T, R - L, B - T, 0, cam ? tint(p.T) : mix([90, 74, 58], [240, 226, 200], 0.35 + 0.65 * light));
    if (d.batts) { S.box(L + 4, T - 22, R - L - 8, 20, 6, '#e9a9b8'); for (let i = 0; i < 28; i++) S.dot(L + 14 + i * 11.6, T - 12 + (i % 2 ? 4 : -4), 5, i % 3 ? '#f6cdd7' : '#d98a9d'); } S.box(L - 4, T - 3, R - L + 8, 6, 0, '#d8cdb8');
    if (d.foil) S.line([[L - 32, T - 3], [AX, AY + 12], [R + 32, T - 3]], '#eef5fa', 5); if (d.foil) S.line([[L - 32, T - 3], [AX, AY + 12], [R + 32, T - 3]], '#8fa2b0', 1.5);
    S.line([[L - 54, T + 4], [AX, AY], [R + 54, T + 4]], cam ? tint(p.sheet) : dark ? '#3d444b' : '#f4f6f7', 12); if (d.roof === 'vents') { S.box(AX - 20, AY - 26, 40, 24, 4, '#aeb9c3'); [0, 1, 2].forEach(i => S.line([[AX - 14, AY - 20 + i * 6], [AX + 14, AY - 20 + i * 6]], '#5b6774', 2)); }
    if (d.roof === 'double') { [[-140, 47], [0, 0], [140, 47]].forEach(([q, y]) => S.line([[AX + q, AY + y - 4], [AX + q, AY + y - 36]], '#8f9aa4', 5)); S.line([[L - 66, T - 34], [AX, AY - 38], [R + 66, T - 34]], cam ? tint(p.top) : dark ? '#3d444b' : '#f4f6f7', 10); }
    const wall = (x, y0, y1) => { S.box(x, y0, wt, y1 - y0, 0, d.wall === 'brick' ? '#a4553a' : '#cfc4ae'); if (d.wall === 'brick') for (let y = y0 + 10, i = 0; y < y1; y += 11, i++) { S.line([[x, y], [x + wt, y]], '#d9b9a4', 1.5); S.line([[x + (i % 2 ? 9 : 20), y - 10], [x + (i % 2 ? 9 : 20), y]], '#d9b9a4', 1.5); } if (d.wallBatts) { const o = x < AX ? x - 14 : x + wt; S.box(o, y0, 14, y1 - y0, 0, '#e9a9b8'); for (let y = y0 + 8; y < y1; y += 13) S.dot(o + 7, y, 4, '#f6cdd7'); S.box(x < AX ? o - 5 : o + 14, y0, 5, y1 - y0, 0, '#cfc4ae'); } };
    wall(L - 4, T, B); wall(R + 4 - wt, T, 392); wall(R + 4 - wt, 468, B); const gx = R - 4; if (d.night && p.night) S.line([[gx, 394], [gx + 42, 410], [gx + 42, 480]], '#bfe4f5', 4); else (d.glass === 'double' ? [-5, 5] : [0]).forEach(q => S.line([[gx + q, 392], [gx + q, 468]], '#bfe4f5', 5));
    if (d.shade) path([[R + 4, 378], [R + 70, 408], [R + 70, 418], [R + 4, 390]], '#d9784a');
    S.box(196, 486, 110, 26, 8, '#5f7f9e'); S.box(190, 462, 20, 50, 8, '#54728f'); S.box(292, 474, 20, 38, 8, '#54728f'); S.box(196, 512, 8, 18, 0, '#3c4c5c'); S.box(298, 512, 8, 18, 0, '#3c4c5c');
    if (S.on('arrows')) {
      const wd = q => 3 + Math.sqrt(Math.abs(q)) / 5, through = (q, a, b, col) => { if (Math.abs(q) > 90) (q > 0 ? arrow(...a, ...b, col, wd(q)) : arrow(...b, ...a, col, wd(q))); }, F = p.flow;
      [-70, 60].forEach(x => through(F.roof, [AX + x, T - 26], [AX + x, T + 34], WAY.conduction)); through(F.wall, [L - 64, 440], [L + 46, 440], WAY.conduction); if (F.sun > 90) D.wave(R + 96, 376 + (d.shade ? 40 : 0), R - 60, 442, S.clock, WAY.radiation, Math.min(8, wd(F.sun) * 0.6)); if (d.shade && F.sun > 40) D.wave(R + 110, 340, R + 52, 392, S.clock, WAY.radiation, 5); through(F.glass + F.air, [R + 76, 500], [R - 40, 500], WIND);
      if (f > 0.05 && f < 0.95) D.wave(AX + 130, 190 - (d.roof === 'double' ? 30 : 0), AX + 96, 262 - (d.roof === 'double' ? 38 : 0), S.clock, WAY.radiation, 5); if (d.roof === 'double' && name === 'summer') { arrow(L - 40, T - 18, L + 24, T - 54, WIND, 7); arrow(AX + 14, AY - 14, AX + 78, AY + 9, WIND, 7); }
      if (d.roof === 'vents') arrow(AX, AY - 30, AX, AY - 62, WIND, 7);
    }
    if (name === 'winter' && p.heater > 0) { S.box(396, 494, 52, 32, 5, '#e2683a'); glow(422, 508, 60, 'rgba(255,120,50,.45)'); }
    if (S.on('numbers')) { chip(`inside: ${deg(p.T)}`, 344, 418, { size: 24 }); chip(`outside: ${deg(p.out)}`, 88, 494, { size: 16 }); if (S.on('labels')) chip(`roof space: ${deg(p.space)}`, AX, T - 44, { size: 15 }); }
  }
  const hour = h => { const m = Math.floor(h * 60 + 0.01) % 1440, q = Math.floor(m / 60); return `${q % 12 || 12} ${q < 12 ? 'am' : 'pm'}`; };
  const nightOpen = (d, p, name) => ({ ...p, night: name === 'summer' && d.night && (p.h >= 19 || p.h <= 8) && p.out < p.T });
  function scene(list, res, h, name, plain) { // the house on the left and its graph on the right
    const d = H.build(list), q = Math.min(288, Math.round(h * 12)), p = nightOpen(d, res.points[q], name); house(d, p, name); chip(hour(p.h), 52, 84, { size: 20 });
    const line = (a, k, n) => a.slice(0, n + 1).filter((_, i) => i % 4 === 0 || i === n).map(o => [o.h, o[k]]), sum = name === 'summer';
    D.graph({ x: 670, y: 130, w: 300, h: 330, x1: 24, xStep: 6, y0: sum ? 15 : 0, y1: sum ? 50 : 25, yStep: 5, xLabel: 'Hours after midnight', ...(plain ? {} : sum ? { goal: H.GOAL.hot, goalText: 'your goal' } : {}) }, [...(sum && list.length ? [{ pts: line(summer([]).points, 'T', 288), col: '#a9998c', dash: [6, 6] }] : []), { pts: line(res.points, 'out', q), col: '#7fd3f0' }, { pts: line(res.points, 'T', q), col: '#ff8a5c' }]);
    [['inside', '#ff8a5c'], ['outside', '#7fd3f0'], ...(sum && list.length ? [['before any changes', '#a9998c']] : [])].forEach(([t, c], i) => { S.box(614 + i * 100, 556, 16, 16, 4, c); S.text(t, 636 + i * 100, 565, 16, '#fff', 'left'); });
    if (S.on('arrows') && S.on('labels')) [['conduction', WAY.conduction], ['convection', WIND], ['radiation', WAY.radiation]].forEach(([t, c], i) => { S.box(44 + i * 150, 594, 22, 12, 4, c); S.text(t, 74 + i * 150, 601, 16, '#fff', 'left'); });
  }

  // ---- 2. One change at a time ----
  const KEYS = Object.keys(H.CHANGES), HOT0 = summer([]).hot, O = { guess: null, pick: null, h: 0, run: false, seen: {}, first: false };
  const single = () => (O.pick && O.pick !== 'none' ? [O.pick] : []);
  const diff = k => { const v = Math.round((summer([k]).hot - HOT0) * 10) / 10; return Math.abs(v) < 0.3 ? 'about the same' : `${Math.abs(v).toFixed(1)} °C ${v < 0 ? 'cooler' : 'hotter'}`; };
  const change = {
    draw(dt) { if (O.run) { O.h = Math.min(24, O.h + dt * 4.4); if (O.h >= 24) { O.run = false; O.seen[O.pick] = true; S.render(); } } const l = single(); scene(l, summer(l), O.run || (O.pick && O.seen[O.pick]) ? O.h : 0, 'summer', true); title(l.length ? H.CHANGES[l[0]].name : 'A hot house on a 39 °C day'); },
    side() {
      const n = KEYS.filter(k => O.seen[k]).length, best = [...KEYS].sort((a, b) => summer([a]).hot - summer([b]).hot);
      let h = '<h2>One change at a time</h2><p>This house has a dark metal roof, thin plasterboard walls and no insulation. The windows stay shut. It is going to be <b>39 °C</b> outside.</p>';
      if (!O.seen.none) return h + row(btn('data-day="none"', O.run ? 'Watch the graph…' : 'Run a summer day', false, O.run));
      h += `<p>It reached <b>${deg(HOT0)}</b> inside, hotter than the air outside! You can make <b>one</b> change.</p><h3>1. Predict: which one will cool it the most?</h3>`;
      if (!O.guess) return h + chips('best', null, KEYS.map(k => [k, H.CHANGES[k].name]), { stack: true });
      h += `<p class="small">Your pick: <b>${H.CHANGES[O.guess].name}</b></p><h3>2. Test the changes</h3><p class="small">Test your pick, and at least four others.</p>${chips('day', O.pick, KEYS.map(k => [k, `${O.seen[k] ? '✓ ' : ''}${H.CHANGES[k].name}`]), { off: O.run })}`;
      if (n) h += `<table class="t"><tr><th>Change</th><th>Hottest inside</th><th>Difference</th></tr>${KEYS.filter(k => O.seen[k]).sort((a, b) => summer([a]).hot - summer([b]).hot).map(k => `<tr><td>${H.CHANGES[k].name}</td><td>${deg(summer([k]).hot)}</td><td class="${summer([k]).hot < HOT0 - 3 ? 'on' : ''}">${diff(k)}</td></tr>`).join('')}</table>`;
      if (n < 5 || !O.seen[O.guess] || O.run) return h;
      h += fb(O.guess === best[0] ? 'good' : 'info', `${O.guess === best[0] ? 'You picked the best one. ' : ''}The best single change was <b>${H.CHANGES[best[0]].name.toLowerCase()}</b>, and a second roof and white paint were close behind.`);
      h += quiz('k1', '3. Explain: what do the best changes have in common?', [['They all work on the windows', 'Look at your table again. Where on the house are the best ones?'], ['They all stop heat from the roof', ''], ['They all cost a lot', 'White paint is cheap. Where on the house are the best ones?']], 1, 'The summer sun is high, so it shines hard on the <b>roof</b>. A dark roof can get hotter than 70 °C.');
      if (quiz.ok('k1')) h += quiz('k2', '4. On its own, insulation in the walls made this house no cooler. Why?', [['Insulation makes heat', 'It never makes heat. Look at the temperatures inside and outside.'], ['The house was hotter than the air outside, so it slowed the heat getting out', ''], ['Heat can’t go through walls', 'It can. Turn on the heat arrows, and watch the left wall in the afternoon.']], 1, 'Insulation slows heat in <b>both directions</b>. The heat was pouring in through the roof, and the walls were letting some of it out. Fix the roof first, and then wall insulation helps.');
      if (quiz.ok('k2')) h += row(btn('data-part="2"', 'Next: design a house'));
      return h;
    },
    click(d) { if (d.best) O.guess = d.best; if (d.day && !O.run && (d.day === 'none' || O.guess)) { O.pick = d.day; O.h = 0; O.run = true; show('arrows'); } if (d.again) { Object.assign(O, { guess: null, pick: null, h: 0, run: false, seen: {} }); forget('k1', 'k2'); } },
  };

  // ---- 3. Design a house ----
  const Q = { list: [], h: 0, run: false, name: 'summer', res: null, log: [] }, last = () => Q.log.find(x => x.key === String(Q.list)), done = () => Q.log.some(x => x.hot && x.kWh && x.hot <= H.GOAL.hot && x.kWh <= H.GOAL.kWh);
  const design = {
    draw(dt) {
      if (Q.run) { Q.h = Math.min(24, Q.h + dt * 4.4); if (Q.h >= 24) { Q.run = false; let e = last(); if (!e) { e = { key: String(Q.list), list: [...Q.list] }; Q.log.push(e); } if (Q.name === 'summer') e.hot = Q.res.hot; else e.kWh = Q.res.kWh; S.render(); } }
      scene(Q.list, Q.res || summer(Q.list), Q.h, Q.name); title(Q.name === 'summer' ? 'Summer: 39 °C outside' : `Winter: a heater keeps it at ${H.WARM} °C`);
    },
    side() {
      const cost = H.price(Q.list), over = cost > H.TOKENS, bad = H.clash(Q.list), e = last(), cool = e && e.hot && e.hot <= H.GOAL.hot, warm = e && e.kWh && e.kWh <= H.GOAL.kWh;
      let h = `<h2>Design a house</h2><p>You have <b>${H.TOKENS} tokens</b> to spend. Keep the house at <b>${H.GOAL.hot} °C or less</b> on a 39 °C day, with no air conditioner. Then see how it goes in winter.</p>`;
      h += `<div class="choice"><b>Your changes</b><div class="chips" role="group">${KEYS.map(k => `<button type="button" class="chip" data-put="${k}" aria-pressed="${Q.list.includes(k)}"${Q.run ? ' disabled' : ''}>${H.CHANGES[k].name} (${H.CHANGES[k].cost})</button>`).join('')}</div></div>`;
      h += `<p class="order">Tokens: ${cost} of ${H.TOKENS}</p>${bad ? fb('bad', bad) : over ? fb('bad', `That is ${cost - H.TOKENS} too many. Take something off.`) : ''}` + row(btn('data-try="summer"', Q.run ? 'Testing…' : 'Test in summer', false, Q.run || over || !!bad), e && e.hot && !Q.run ? btn('data-try="winter"', 'Test in winter', !cool) : '');
      if (e && !Q.run) {
        if (e.hot && Q.name === 'summer') { const F = summer(Q.list).points[180].flow, big = [['the roof', F.roof], ['sunlight through the windows', F.sun], ['the walls', F.wall]].sort((a, b) => b[1] - a[1])[0][0]; h += fb(cool ? 'good' : 'info', `It reached <b>${e.hot.toFixed(1)} °C</b>. ${cool ? 'That is cooler than outside, and nothing had to be plugged in. Now try winter.' : `Not cool enough yet. At 3 pm, the most heat was coming in by <b>${big}</b>.`}`); }
        if (e.kWh && Q.name === 'winter') h += fb(warm ? 'good' : 'info', `The heater used <b>${Math.round(e.kWh)} kWh</b> of energy in one day. ${warm ? 'That is a good result. The house you started with needs ' + Math.round(winter([]).kWh) + ' kWh.' : `Try to get it down to ${H.GOAL.kWh} kWh. In winter, the job is to slow the heat getting <b>out</b>.`}`);
      }
      if (Q.log.length) h += `<h3>Your designs</h3><table class="t"><tr><th>Changes</th><th>Summer</th><th>Winter</th></tr>${Q.log.slice(-5).map(x => `<tr><td>${x.list.length ? x.list.map(k => H.CHANGES[k].name).join(', ') : 'No changes'}</td><td class="${x.hot <= H.GOAL.hot ? 'on' : ''}">${x.hot ? x.hot.toFixed(1) + ' °C' : ''}</td><td class="${x.kWh <= H.GOAL.kWh ? 'on' : ''}">${x.kWh ? Math.round(x.kWh) + ' kWh' : ''}</td></tr>`).join('')}</table>`;
      if (done()) {
        h += quiz('m1', 'Which change helps in summer and in winter?', [['A white roof', 'In winter, the white roof also reflects sunshine that you want.'], ['Insulation above the ceiling', ''], ['Opening the windows at night', 'You wouldn’t do that in winter.']], 1, 'Insulation slows heat in <b>both directions</b>, just like your flask. It keeps heat out in summer, and in during winter.');
        if (quiz.ok('m1')) h += quiz('m2', 'A brick house warms up slowly, and cools down slowly. When is that most useful?', [['When days are hot and nights are cool', ''], ['When it is hot all day and all night', 'Then the bricks never get to cool down.'], ['It never matters', 'Test brick walls with the windows open at night, and compare.']], 0, 'Bricks need a lot of heat to warm up. If you let in cool air at night, they stay cool for most of the next day. In places where nights stay hot, light walls and plenty of moving air work better.');
        if (quiz.ok('m2')) h += S.finished('you designed a house for summer and winter', 'You used the same three ideas as the flask: slow the conduction, control the moving air, and reflect the radiation.');
      }
      return h;
    },
    click(d) {
      if (Q.run && !d.again) return; if (d.put) { Q.list = KEYS.filter(k => (k === d.put) !== Q.list.includes(k)); Q.res = null; Q.h = 0; Q.name = 'summer'; }
      if (d.try && !H.clash(Q.list) && H.price(Q.list) <= H.TOKENS) { Q.name = d.try; Q.res = d.try === 'summer' ? summer(Q.list) : winter(Q.list); Q.h = 0; Q.run = true; show('arrows'); }
      if (d.again) { Object.assign(Q, { list: [], h: 0, run: false, name: 'summer', res: null, log: [] }); forget('m1', 'm2'); }
    },
  };
  root.HeatHome = K.tabs('house', ['A hot tent', 'One change at a time', 'Design a house'], [tent, change, design]);
})(window);
