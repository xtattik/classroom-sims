// Water Cycle Lab: the page. Walkthrough, follow a drop, predict and test, where rain goes, keep a town in water.
(function () {
  'use strict';
  const M = window.WaterModel, D = window.WaterDraw, G = window.Stage, L = window.WaterLessons, P = window.Poe;
  const { text, line, box, dot } = G;
  const { rnd } = D;

  // ---- 1. follow a drop ---------------------------------------------------------------------
  const fd = { at: 'ocean', from: null, move: null, p: 1, asked: null, named: false, got: {}, sun: 60, air: 8 };
  const fresh = () => Object.assign(fd, { at: 'ocean', from: null, move: null, p: 1, asked: null, named: false, got: {} });
  const snow = () => fd.air < 0;
  function path(u) {
    const a = D.AT[fd.from], b = D.AT[fd.at];
    let x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    if (fd.from === 'ground' && fd.at === 'river') x += Math.sin(u * Math.PI) * -40;
    if (fd.from === 'hill' && fd.at === 'river') y -= Math.sin(u * Math.PI) * 6;
    if (fd.from === 'soil' && fd.at === 'vapour') { const via = [650, 320]; x = u < 0.5 ? a[0] + (via[0] - a[0]) * u * 2 : via[0] + (b[0] - via[0]) * (u - 0.5) * 2; y = u < 0.5 ? a[1] + (via[1] - a[1]) * u * 2 : via[1] + (b[1] - via[1]) * (u - 0.5) * 2; }
    return [x, y];
  }
  function fdDraw(dt) {
    const speed = fd.move && fd.move[1] === 'evaporation' ? 0.2 + fd.sun / 140 : 0.45;
    if (fd.p < 1) { fd.p = Math.min(1, fd.p + dt * speed); if (fd.p >= 1) G.render(); }
    D.land({ sun: fd.sun / 100, snow: snow(), label: G.on('labels') });
    const [x, y] = fd.from ? path(fd.p) : D.AT[fd.at];
    const gas = fd.at === 'vapour' && (fd.p > 0.3);
    if (fd.move && fd.move[1] === 'precipitation' && fd.p < 1) {
      for (let i = 0; i < 26; i++) { const u = (rnd(i) + G.clock * (snow() ? 0.25 : 0.9)) % 1, px = 700 + rnd(i + 4) * 150 + (snow() ? Math.sin(G.clock + i) * 6 : 0), py = 140 + u * 140; if (snow()) dot(px, py, 3, '#f4f8fb'); else line([[px, py], [px - 3, py + 12]], '#9fd0ff', 2); }
    }
    if (gas) { G.ctx.setLineDash([4, 5]); G.ctx.beginPath(); G.ctx.arc(x, y, 15, 0, 7); G.ctx.strokeStyle = '#eef6fb'; G.ctx.lineWidth = 2; G.ctx.stroke(); G.ctx.setLineDash([]); }
    else D.drop(x, y, 13, '#7fd0ff');
    dot(x - 4, y - 1, 2.5, '#0b1726'); dot(x + 4, y - 1, 2.5, '#0b1726');
    box(x - 24, y + 20, 48, 22, 7, 'rgba(8,18,30,.85)'); text('you', x, y + 31, 14, '#ffd166', 'center', 800);
    if (G.on('labels') && fd.named && fd.move && fd.move[1]) { box(360, 20, 280, 40, 10, 'rgba(8,18,30,.85)'); text(M.PROCESSES[fd.move[1]], 500, 40, 22, '#ffd166', 'center', 800); }
  }
  const got = () => Object.keys(fd.got).length, TOTAL = Object.keys(M.PROCESSES).length;
  function slider(id, label, val, min, max, unit, lo, hi) {
    return `<label class="slide">${label} <output>${val}${unit}</output><input id="${id}" type="range" min="${min}" max="${max}" value="${val}"><span class="ends"><span>${lo}</span><span>${hi}</span></span></label>`;
  }
  function fdSide() {
    const place = M.PLACES[fd.at], moving = fd.p < 1, proc = fd.move && fd.move[1];
    let h = `<h2>Follow a drop</h2><p class="small">You are one drop of water. Choose where to go, then name what happened. Find all <b>${TOTAL}</b> processes.</p>
      <p class="small">Found: <b>${got()}</b> of ${TOTAL}. ${Object.entries(M.PROCESSES).map(([k, v]) => (fd.got[k] ? `<span class="tag">✓ ${v}</span>` : '')).join(' ')}</p>`;
    if (moving) h += '<p><b>Watch the drop…</b></p>';
    else if (proc && !fd.named) {
      h += `<h3>What is that process called?</h3>${P.chips('name', fd.asked, Object.entries(M.PROCESSES))}`;
      if (fd.asked) h += P.fb('bad', 'Not that one. Think about what changed: did you change form, or just move somewhere?');
    } else {
      if (proc) h += P.fb('good', `Yes: ${M.PROCESSES[proc].toLowerCase()}.${proc === 'precipitation' ? (snow() ? ' It is below 0 °C up there, so you fall as snow.' : ' You fall as rain.') : ''}`);
      if (got() === TOTAL) h += G.finished('you found all seven processes', 'Notice there is no start or end: you could keep going for millions of years. Next, <b>Predict and test</b>.');
      h += `<h3>You are ${place.name}. What next?</h3><div class="chips stack">${place.moves.map((m, i) => `<button type="button" class="chip" data-move="${i}">${m[0]}</button>`).join('')}</div>`;
    }
    h += `<h3>Change the weather</h3>${slider('sun', 'Sunshine', fd.sun, 10, 100, '%', 'cloudy', 'blazing')}${slider('air', 'Temperature high up', fd.air, -15, 15, ' °C', 'freezing', 'mild')}`;
    return h;
  }
  const dropMode = {
    draw: fdDraw, side: fdSide,
    click(d) {
      if (d.move !== undefined && fd.p >= 1) { const m = M.PLACES[fd.at].moves[+d.move]; Object.assign(fd, { from: fd.at, at: m[2], move: m, p: 0, asked: null, named: false }); }
      else if (d.name && fd.move) { if (d.name === fd.move[1]) { fd.named = true; fd.got[d.name] = true; } else fd.asked = d.name; }
      else if (d.again) fresh();
    },
    input(el) { if (el.id !== 'sun' && el.id !== 'air') return; fd[el.id] = +el.value; el.parentNode.querySelector('output').textContent = el.value + (el.id === 'sun' ? '%' : ' °C'); },
  };

  // ---- 2. predict and test ------------------------------------------------------------------
  const tag = (x, y, t, c) => { box(x - 110, y - 17, 220, 34, 9, 'rgba(8,18,30,.85)'); text(t, x, y, 18, c || '#eef6fb', 'center', 750); };
  function dish(x, y, level, colour) { box(x - 110, y - 70 * level, 220, 70 * level + 1, 4, colour || 'rgba(110,170,220,.75)'); line([[x - 118, y - 90], [x - 110, y + 3], [x + 110, y + 3], [x + 118, y - 90]], '#dfeaf2', 6); }
  function mist(x, y, amount, st) { for (let i = 0; i < amount; i++) { const u = (rnd(i) + st.clock * 0.2) % 1; dot(x - 100 + rnd(i + 7) * 200, y - u * 180, 3, `rgba(230,244,255,${0.7 * (1 - u)})`); } }
  const rounds = [
    { title: 'Two saucers', intro: 'The same amount of water in two saucers. One sits in the sun, one in the shade, for a day.', ask: 'which has less water at the end?', options: [['sun', 'The one in the sun'], ['shade', 'The one in the shade'], ['same', 'They lose the same']], right: 'sun',
      draw(g, s) { D.sun(270, 130, 1); box(620, 110, 220, 24, 8, '#6b7d8c'); text('shade', 730, 90, 18, '#cfe3ef'); dish(270, 470, 1 - 0.75 * s.p); dish(730, 470, 1 - 0.2 * s.p); if (s.on) { mist(270, 390, 30, s); mist(730, 390, 6, s); } tag(270, 510, 'in the sun'); tag(730, 510, 'in the shade'); },
      saw: 'The saucer in the sun lost much more water.', why: [['energy', 'The Sun gives water particles more energy, so more escape as gas'], ['soak', 'The sunny saucer soaks up the water', 'A saucer doesn’t soak up water. Where did the water go?'], ['gone', 'Sunlight destroys water', 'Water isn’t destroyed. It changes form.']], whyRight: 'energy', because: 'That is evaporation, and the Sun is what drives it in the water cycle.' },
    { title: 'Salt water', intro: 'Salty water is left to evaporate completely.', ask: 'what is left in the dish?', options: [['nothing', 'Nothing'], ['salt', 'Salt'], ['water', 'Some fresh water']], right: 'salt',
      draw(g, s) { D.sun(500, 120, 1); dish(500, 470, Math.max(0, 1 - s.p), 'rgba(110,170,220,.75)'); for (let i = 0; i < Math.floor(70 * s.p); i++) box(400 + rnd(i) * 200, 462 - rnd(i + 2) * 8, 6, 6, 1, '#fff'); if (s.on) mist(500, 400, 25, s); tag(500, 510, 'salty water'); },
      saw: 'The water went and the salt stayed behind.', whyAsk: 'so why is rain fresh water, even though it came from the sea?', why: [['left', 'Only water particles leave as gas; salt stays behind'], ['filter', 'Clouds filter out the salt', 'The salt never gets as far as the cloud. Look at the dish.'], ['sink', 'Salt sinks before the water rises into clouds', 'Think about what is left when all the water has gone.']], whyRight: 'left', because: 'Evaporation separates the water from the salt, so rain is fresh.' },
    { title: 'The cold glass', intro: 'A dry glass full of ice water stands on a table on a warm day.', ask: 'what happens to the outside of the glass?', options: [['wet', 'Drops of water form'], ['dry', 'It stays dry'], ['salt', 'It goes white and crusty']], right: 'wet',
      draw(g, s) { box(420, 220, 160, 260, 14, 'rgba(160,215,245,.55)'); [[450, 250], [505, 300], [465, 360]].forEach(([x, y]) => box(x, y, 44, 40, 8, 'rgba(255,255,255,.7)')); for (let i = 0; i < Math.floor(60 * s.p); i++) D.drop(rnd(i) > 0.5 ? 424 + rnd(i + 1) * 20 : 556 + rnd(i + 1) * 20, 260 + rnd(i + 5) * 210, 3 + rnd(i + 9) * 3, '#d4efff'); tag(500, 510, 'ice water, warm day'); },
      saw: 'Drops formed on the outside.', whyAsk: 'where did that water come from?', why: [['air', 'Water vapour in the air cooled and condensed'], ['leak', 'It leaked through the glass', 'Water can’t pass through glass.'], ['splash', 'It splashed over the top', 'The drops are low down and even, and the water never moved.']], whyRight: 'air', because: 'This is condensation. A cloud forms the same way, when vapour cools high in the sky.' },
    { title: 'Plant in a bag', intro: 'A clear bag is tied over a leafy branch. Another is tied over a bare stick. Both sit in the sun.', ask: 'which bag collects more water?', options: [['leaf', 'The leafy branch'], ['stick', 'The bare stick'], ['none', 'Neither collects any']], right: 'leaf',
      draw(g, s) { D.sun(500, 100, 0.8); [[300, true], [700, false]].forEach(([x, leafy]) => { line([[x, 500], [x, 260]], '#7a5a3a', 8); [[-60, 330], [55, 300], [-40, 260]].forEach(([dx, y]) => { line([[x, y + 30], [x + dx, y]], '#7a5a3a', 5); if (leafy) { dot(x + dx, y, 22, '#3f9b5a'); dot(x + dx * 0.6, y - 16, 18, '#49aa66'); } }); box(x - 110, 210, 220, 200, 60, 'rgba(220,240,255,.18)'); const n = Math.floor((leafy ? 50 : 3) * s.p); for (let i = 0; i < n; i++) D.drop(x - 85 + rnd(i) * 170, 225 + rnd(i + 3) * 40 + (i % 5) * 4, 4, '#d4efff'); if (leafy) box(x - 70, 410 - 18 * s.p, 140, 18 * s.p, 6, 'rgba(110,170,220,.8)'); tag(x, 540, leafy ? 'leafy branch' : 'bare stick'); }); },
      saw: 'The leafy bag had droplets and a small pool. The stick had almost nothing.', why: [['trans', 'Leaves release water vapour, which condenses on the bag'], ['rain', 'Rain got into one bag', 'The bags are sealed.'], ['cold', 'Leaves make the bag freezing cold', 'The bags are in the sun. What do leaves give out?']], whyRight: 'trans', because: 'This is transpiration. Water goes up from the roots and leaves as vapour.' },
    { title: 'Storm on two hills', intro: 'The same heavy storm falls on a bushland hill and a paved city hill.', ask: 'which creek floods first?', options: [['city', 'The city creek'], ['bush', 'The bush creek'], ['same', 'Both together']], right: 'city',
      draw(g, s) { [[260, false], [740, true]].forEach(([x, city]) => { D.poly([[x - 200, 430], [x + 40, 240], [x + 200, 430]], city ? '#77808a' : '#5c7f4a'); if (city) [[-60, 340], [10, 290], [70, 350]].forEach(([dx, y]) => box(x + dx, y - 40, 34, 50, 3, '#c7ced6')); else [[-90, 380], [-30, 330], [40, 290], [90, 360], [20, 390]].forEach(([dx, y]) => D.tree(x + dx, y, 1)); D.cloud(x + 30, 130, 1.1, '#8b98a6'); if (s.on) for (let i = 0; i < 30; i++) { const u = (rnd(i) + s.clock) % 1; line([[x - 40 + rnd(i + 2) * 140, 160 + u * 130], [x - 43 + rnd(i + 2) * 140, 172 + u * 130]], '#9fd0ff', 2); } const h = 100 * Math.min(1, city ? s.p * 2.2 : s.p * 0.55); box(x - 210, 530 - h, 120, h, 4, '#69b7e8'); line([[x - 214, 420], [x - 210, 532], [x - 90, 532], [x - 86, 420]], '#dfeaf2', 4); tag(x + 50, 500, city ? 'city' : 'bushland'); }); text('creek level', 110, 560, 15, '#cfe3ef'); },
      saw: 'The city creek rose fast and high.', why: [['paved', 'Roads and roofs stop water soaking in, so it runs off'], ['more', 'More rain falls on cities', 'It was the same storm on both hills.'], ['steep', 'The city hill is steeper', 'The two hills are the same shape.']], whyRight: 'paved', because: 'Less infiltration means more run-off. That is how humans change the water cycle.' },
  ];
  const predict = P.predict({ title: 'Predict and test', rounds, done: ['you tested five ideas', 'Evaporation, condensation, transpiration and run-off are all things you can test yourself.'], next: ['Next: where does the rain go?', 'rain'] });

  // ---- 3. where does the rain go? -----------------------------------------------------------
  const rn = { o: { cover: 'bush', rain: 'light', day: 'cool' }, p: 1, ran: false, log: [], met: {} };
  const PARTS = [['air', 'back to the air (evaporation)', '#dfe9f2'], ['plants', 'used by plants (transpiration)', '#6fdc8c'], ['runoff', 'ran off (into creeks)', '#69b7e8'], ['ground', 'soaked deep (groundwater)', '#c9965f']];
  function rnDraw(dt) {
    if (rn.p < 1) { rn.p = Math.min(1, rn.p + dt / 3); if (rn.p >= 1) { rn.ran = true; const s = M.split(rn.o); rn.log.push(Object.assign({ s }, rn.o)); if (rn.log.length > 6) rn.log.shift(); M.CHALLENGES.forEach(c => { if (c.met(rn.o, s)) rn.met[c.key] = true; }); G.render(); } }
    const o = rn.o;
    if (o.day === 'hot') D.sun(90, 80, 1); else D.cloud(100, 80, 0.8, '#9fb0bf');
    box(0, 250, 1000, 70, 0, o.cover === 'city' ? '#6d747c' : '#5c7f4a'); box(0, 320, 1000, 40, 0, '#8a6a48');
    if (o.cover === 'bush') for (let i = 0; i < 11; i++) D.tree(200 + i * 75, 262 + (i % 2) * 8, 1.1);
    if (o.cover === 'farm') { for (let i = 0; i < 40; i++) line([[20 + i * 25, 254], [24 + i * 25, 242]], '#b9c96a', 3); [300, 560, 800].forEach(x => { box(x, 222, 54, 28, 12, '#e8e2d5'); dot(x + 58, 226, 11, '#3b332b'); }); }
    if (o.cover === 'city') for (let i = 0; i < 9; i++) { const h = 60 + rnd(i) * 90; box(150 + i * 92, 252 - h, 60, h, 4, '#c7ced6'); for (let k = 0; k < 3; k++) box(160 + i * 92 + k * 15, 262 - h, 8, 10, 1, '#4c6075'); }
    D.cloud(470, 70, o.rain === 'heavy' ? 1.8 : 1.1, o.rain === 'heavy' ? '#8b98a6' : '#cfd9e2');
    if (rn.p < 1) for (let i = 0; i < (o.rain === 'heavy' ? 90 : 30); i++) { const u = (rnd(i) + G.clock * 1.1) % 1, x = 300 + rnd(i + 3) * 400; line([[x, 110 + u * 130], [x - 3, 122 + u * 130]], '#9fd0ff', 2); }
    text(`${M.COVERS[o.cover]} · ${M.RAINS[o.rain].toLowerCase()} · ${M.DAYS[o.day].toLowerCase()}`, 500, 340, 17, '#fff', 'center', 750);
    const s = rn.ran || rn.p < 1 ? M.split(o) : null;
    box(20, 380, 960, 240, 12, '#0f1f30');
    text('where 100 drops of rain went', 500, 402, 17, '#cfe3ef');
    PARTS.forEach(([k, label, col], i) => {
      const y = 432 + i * 46, v = s ? s[k] * rn.p : 0;
      text(label, 320, y + 14, 16, '#eef6fb', 'right', 700); box(340, y, 560, 28, 6, 'rgba(159,180,198,.14)'); box(340, y, Math.max(0, v * 5.6), 28, 6, col);
      if (G.on('numbers') && s) text(Math.round(v), 350 + v * 5.6, y + 14, 17, '#fff', 'left', 800);
    });
  }
  function rnSide() {
    const o = rn.o, busy = rn.p < 1, done = M.CHALLENGES.every(c => rn.met[c.key]);
    let h = `<h2>Where does the rain go?</h2><p class="small">Choose the land and the weather, then let it rain. Change <b>one</b> thing at a time to see what it does.</p>`;
    h += `<h3>Land</h3>${P.chips('cover', o.cover, Object.entries(M.COVERS))}<h3>Rain</h3>${P.chips('rain', o.rain, Object.entries(M.RAINS))}<h3>Weather after</h3>${P.chips('day', o.day, Object.entries(M.DAYS))}`;
    h += P.row(P.btn('data-run="1"', busy ? 'Raining…' : 'Let it rain', false, busy));
    h += `<h3>Challenges</h3>${M.CHALLENGES.map(c => `<div class="goal${rn.met[c.key] ? ' done' : ''}">${rn.met[c.key] ? '✓ ' : ''}${c.text}</div>`).join('')}`;
    if (rn.log.length) h += `<div class="log"><table class="t"><tr><th>Test</th><th>Air</th><th>Plants</th><th>Run-off</th><th>Deep</th></tr>${rn.log.map(r => `<tr><td>${M.COVERS[r.cover]}, ${r.rain}, ${r.day}</td>${PARTS.map(p => `<td>${r.s[p[0]]}</td>`).join('')}</tr>`).join('')}</table></div>`;
    if (done && !busy) h += G.finished('you met all three challenges', 'Across Australia, only about 9 drops in every 100 end up running off into rivers, because so much goes back to the air. Next, <b>Keep the town in water</b>.') + P.row(P.btn('data-mode="town"', 'Next: the town'));
    return h;
  }
  const rain = {
    draw: rnDraw, side: rnSide,
    click(d) {
      const k = ['cover', 'rain', 'day'].find(x => d[x] !== undefined);
      if (k && rn.p >= 1) { rn.o[k] = d[k]; rn.ran = false; }
      else if (d.run && rn.p >= 1) rn.p = 0;
      else if (d.again) Object.assign(rn, { o: { cover: 'bush', rain: 'light', day: 'cool' }, p: 1, ran: false, log: [], met: {} });
    },
  };

  // ---- 4. keep the town in water ------------------------------------------------------------
  const tw = { plan: {}, run: null, t: 0, wins: [] };
  const planName = p => Object.keys(M.MEASURES).filter(k => p[k]).map(k => M.MEASURES[k].name).join(' + ') || 'Dam only';
  const planKey = p => Object.keys(M.MEASURES).filter(k => p[k]).join('+');
  function twDraw(dt) {
    const N = M.YEARS.length;
    if (tw.run && tw.t < N) { tw.t = Math.min(N, tw.t + dt * 1.3); if (tw.t >= N) { if (M.works(tw.plan) && !tw.wins.includes(planKey(tw.plan))) tw.wins.push(planKey(tw.plan)); G.render(); } }
    const shown = tw.run ? Math.floor(tw.t) : 0, now = shown ? tw.run[shown - 1] : { dam: 70, under: 30, kind: null };
    // the dam and the groundwater
    text('Town dam', 180, 30, 20, '#fff', 'center', 800);
    box(60, 55, 240, 220, 10, '#1d3247'); const h = now.dam / 100 * 220; box(60, 275 - h, 240, h, 8, now.dam < 25 ? '#c58b3f' : '#3f8fd2');
    D.poly([[300, 55], [330, 275], [300, 275]], '#aab4bd'); if (G.on('numbers')) text(Math.round(now.dam) + '% full', 180, 165, 28, '#fff', 'center', 800);
    text('Groundwater', 500, 30, 20, '#fff', 'center', 800);
    box(420, 55, 160, 220, 10, '#4a4038'); const u = now.under / 30 * 220; box(420, 275 - u, 160, u, 8, 'rgba(110,190,235,.7)'); for (let i = 0; i < 40; i++) dot(430 + rnd(i) * 140, 65 + rnd(i + 6) * 200, 7, 'rgba(70,58,48,.8)');
    // the sky this year
    const kind = now.kind;
    if (kind === 'dry') D.sun(780, 120, 1); else if (kind) { D.cloud(780, 110, kind === 'flood' ? 1.8 : 1.2, kind === 'normal' ? '#cfd9e2' : '#8b98a6'); for (let i = 0; i < (kind === 'normal' ? 18 : kind === 'wet' ? 36 : 70); i++) { const v = (rnd(i) + G.clock) % 1; line([[710 + rnd(i + 2) * 150, 150 + v * 110], [707 + rnd(i + 2) * 150, 162 + v * 110]], '#9fd0ff', 2); } }
    text(kind ? `year ${shown}: ${kind === 'flood' ? 'flood year' : kind + ' year'}` : 'ten years ahead', 780, 280, 20, '#ffd166', 'center', 800);
    box(20, 320, 960, 300, 12, '#0f1f30'); text('dam level at the end of each year (%)', 500, 342, 16, '#cfe3ef');
    for (let i = 0; i < N; i++) {
      const x = 60 + i * 92, y = i < shown ? tw.run[i] : null;
      box(x, 570, 64, 2, 0, '#9fb4c6'); text('year ' + (i + 1), x + 32, 590, 14, '#cfe3ef');
      if (y) { const bh = Math.max(3, y.dam * 1.9); box(x, 570 - bh, 64, bh, 5, y.short ? '#ff6b6b' : y.kind === 'dry' ? '#e0a24e' : '#3f8fd2'); text(y.short ? 'RAN OUT' : Math.round(y.dam), x + 32, 558 - bh, y.short ? 13 : 15, y.short ? '#ff8a8a' : '#fff', 'center', 800); text(y.kind, x + 32, 608, 13, y.kind === 'dry' ? '#e0a24e' : '#9fd0ff'); }
    }
  }
  function twSide() {
    const busy = tw.run && tw.t < M.YEARS.length, spent = M.cost(tw.plan), over = spent > M.BUDGET;
    let h = `<h2>Keep the town in water</h2><p class="small">A town drinks from one dam. Australian rain is very <b>variable</b>: some years flood, some are drought. Choose a plan that <b>never runs out</b> in ten years. Budget: <b>${M.BUDGET} coins</b>.</p>
      <div class="chips stack">${Object.entries(M.MEASURES).map(([k, m]) => `<button type="button" class="chip" data-measure="${k}" aria-pressed="${!!tw.plan[k]}" ${busy ? 'disabled' : ''}><b>${m.name}</b> · ${m.cost ? m.cost + ' coins' : 'free'}<br><span class="small">${m.note}</span></button>`).join('')}</div>
      <p class="small">Cost of this plan: <b>${spent}</b> of ${M.BUDGET} coins.</p>`;
    if (over) h += P.fb('bad', 'Over budget. Take something out.');
    h += P.row(P.btn('data-years="1"', busy ? 'Years passing…' : 'Run ten years', false, busy || over));
    if (tw.run && !busy) {
      const dry = tw.run.findIndex(y => y.short);
      if (dry >= 0) h += P.fb('bad', `The town ran out of water in year ${dry + 1}. Look at the dry years before it, then change your plan.`);
      else {
        h += P.fb('good', `<b>${planName(tw.plan)}</b> kept the town supplied.${tw.plan.restrict ? ' People lived with restrictions every year, which is a real cost.' : ''}${tw.plan.desal ? ' The desalination plant used energy every year, even in floods.' : ''}`);
        if (tw.wins.length < 2) h += '<p class="small">There is more than one good answer. Find a <b>second</b> plan that works, then compare them.</p>';
      }
    }
    if (tw.wins.length) h += `<h3>Plans that worked</h3><ul class="small">${tw.wins.map(w => `<li>${w.split('+').map(k => M.MEASURES[k].name).join(' + ')} (${w.split('+').reduce((t, k) => t + M.MEASURES[k].cost, 0)} coins)</li>`).join('')}</ul>`;
    if (tw.wins.length >= 2 && !busy) h += G.finished('you found two ways to keep the town supplied', 'Which would you choose? Give a reason about cost, the environment and the people who live there.');
    return h;
  }
  const town = {
    draw: twDraw, side: twSide,
    click(d) {
      const busy = tw.run && tw.t < M.YEARS.length;
      if (d.measure && !busy) { tw.plan[d.measure] = !tw.plan[d.measure]; tw.run = null; tw.t = 0; }
      else if (d.years && !busy && M.cost(tw.plan) <= M.BUDGET) { tw.run = M.town(tw.plan); tw.t = 0; }
      else if (d.again) Object.assign(tw, { plan: {}, run: null, t: 0, wins: [] });
    },
  };

  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Follow a drop', 'data-mode="drop"']),
    drop: dropMode, predict, rain, town, race: window.WaterRace,
  } });
})();
