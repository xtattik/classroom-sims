// Foodweb Frenzy: the game screen and the tutorial. The rules are in rules.js, and each location's species are in its own file.
(function (root) {
  'use strict';
  const PX = ['#ff8a3c', '#4da3ff'], GOLD = '#ffd166', PLACES = Object.keys(root.Places);
  const POS = {}; // where each species in this game sits, worked out again for each web

  // teach: this copy of the game is the tutorial.
  root.FrenzyGame = function (url, teach) {
    let G, SP, ROWS; // the rules, species and rows of the location being played
    const setPlace = id => { G = root.FrenzyRules(root.Places[id]); SP = G.SP; ROWS = G.place.ROWS; };
    setPlace(!teach && PLACES.includes(url.get('place')) ? url.get('place') : 'savanna'); // the tutorial is always on the savanna
    // Puts each row in the middle, then slides rows sideways so that as few arrows as possible pass behind a species they have nothing to do with.
    const layout = pool => {
      Object.keys(POS).forEach(k => delete POS[k]);
      const rows = ROWS.map(([y, , l, zigzag]) => { const on = l.filter(i => pool.includes(i)), gap = Math.min(pool.length < 8 ? 320 : 190, 880 / Math.max(1, on.length)); on.forEach((id, i) => { POS[id] = [500 + (i - (on.length - 1) / 2) * gap, y + (on.length > 6 ? (i % 2) * 14 - 7 : zigzag ? (i % 2 ? zigzag : -zigzag) : 0)]; }); return on; });
      if (pool.length < 8) return;
      const links = pool.flatMap(e => G.eats(e).filter(f => pool.includes(f)).map(f => [f, e])), home = {}; pool.forEach(i => { home[i] = POS[i][0]; });
      const slide = (r, d) => rows[r].forEach(i => { POS[i][0] = home[i] + d; }), fits = (r, d) => rows[r].every(i => home[i] + d >= 55 && home[i] + d <= 945);
      const hidden = () => links.reduce((n, [f, e]) => { const [ax, ay] = POS[f], dx = POS[e][0] - ax, dy = POS[e][1] - ay, q = dx * dx + dy * dy; return n + pool.filter(i => { if (i === f || i === e) return false; const t = ((POS[i][0] - ax) * dx + (POS[i][1] - ay) * dy) / q; return t > 0 && t < 1 && Math.hypot(ax + dx * t - POS[i][0], ay + dy * t - POS[i][1]) < 34; }).length; }, 0);
      const by = rows.map(() => 0), cost = () => hidden() + by.reduce((a, d) => a + Math.abs(d), 0) / 1000;
      for (let pass = 0; pass < 3; pass++) rows.forEach((_, r) => { let best = [Infinity, 0]; for (let d = -140; d <= 140; d += 20) if (fits(r, d) || !d) { by[r] = d; slide(r, d); const c = cost(); if (c < best[0]) best = [c, d]; } by[r] = best[1]; slide(r, best[1]); });
    };
    const lower = id => SP[id].name.replace(/^\w/, a => a.toLowerCase()).replace(/^(port Jackson)/, 'Port Jackson');
    const S = root.Stage, D = root.WebDraw, { fb, btn, row, chips } = root.Poe;
    const st = { phase: 'setup', vs: url.get('players') === '2' ? 'two' : 'easy', rounds: [5, 8].includes(+url.get('rounds')) ? +url.get('rounds') : 8, stars: [null, null], g: null, pick: null, card: null, res: null, t: 0, hover: null, code: +url.get('web') || 0, fixed: +url.get('web') > 0, learn: null };
    const two = () => st.vs === 'two', me = () => G.player(st.g), bot = () => !st.learn && !two() && me() === 1;
    const pname = i => (two() && !st.learn ? `Player ${i + 1}` : i ? (st.learn ? 'Your rival' : 'The computer') : 'You'), tag = i => `<span class="p${i}">${pname(i)} (${lower(st.g.stars[i])})</span>`;
    const shown = () => { if (!st.g) return {}; if (st.phase !== 'run') return st.g.n; const { mid } = st.res, k = Math.max(0, (st.t - 0.25) / 0.75), n = {}; Object.keys(mid).forEach(i => { n[i] = mid[i] + ((st.g.n[i] || 0) - mid[i]) * k; }); return n; };
    const count = (id, v) => `${Math.max(v > 0 ? 1 : 0, Math.round(v))}`;

    // The web number and the animals together decide which species are in the game, so the same number can be played again, or by a whole class.
    function begin(same) {
      if (!same && !st.fixed) st.code = 1 + Math.floor(Math.random() * 999); const rnd = G.seeded(st.code);
      if (!two() && !same) { const o = Object.keys(G.STARS).filter(i => i !== st.stars[0]); st.stars[1] = o[Math.floor(G.seeded(st.code + 1000)() * o.length)]; }
      st.g = G.create({ stars: [...st.stars], rounds: st.rounds, pool: G.web(st.stars, rnd) }); G.sprout(st.g); layout(st.g.pool); next();
    }
    function next() { st.pick = null; st.res = null; st.card = null; st.phase = G.over(st.g) ? 'end' : 'turn'; if (st.phase === 'turn' && !st.learn) st.card = G.deal(st.g); }
    function go(act) { st.res = G.play(st.g, act); st.t = 0; st.phase = 'run'; st.pick = null; }
    const botGo = () => go(G.choose(st.g, st.card, st.vs));

    // ---- the tutorial: eight turns on a small web, using the real rules --------------------------------------------------------
    // Each step: say (what to do), can (species offered), no (what to say if a choice wouldn't work yet), card, note (shown with the season's report).
    const other = () => (st.g.n.zebra > 0 ? 'wildebeest' : 'zebra'), herd = () => lower(st.g.n.zebra > 0 ? 'zebra' : 'wildebeest');
    const LEARN = [
      { who: 0, title: 'Your animal', say: () => '<p>You are the <b>lions</b>. You score when lions are alive, so it seems smart to release them first. Try it on this bare ground.</p><p>Tap the lions, then release them.</p>', can: ['lion'], note: 'Every lion starved, because there was nothing to eat. <b>Food has to be there first.</b> Dying out isn’t the end of the game, though. You can release them again later.' },
      { who: 0, title: 'Work backwards', say: () => '<p>Lions eat zebras and wildebeest. What do <b>those</b> animals eat? Tap a species to see. ✓ means it is here, and ✗ means it isn’t here yet.</p><p>Which one has to come first?</p>', can: ['grass', 'zebra', 'wildebeest', 'lion'], no: { zebra: 'Zebras eat grass, and there isn’t any yet. They would starve too.', wildebeest: 'Wildebeest eat grass, and there isn’t any yet. They would starve too.', lion: 'There is still nothing here for lions to eat.' }, note: 'Plants make their own food from sunlight, so grass can live here on its own. With nothing eating it, it spread.' },
      { who: 0, title: 'Food for your food', say: () => '<p>Now there is grass. Release something that eats grass <b>and</b> that lions can eat.</p>', can: ['zebra', 'wildebeest', 'lion'], no: { lion: 'Lions don’t eat grass. They need zebras or wildebeest here first.' }, note: 'After every season you get a report like this one. ▲ means a species went up and ▼ means it went down, with the reason.' },
      { who: 0, title: 'Now release your lions', say: () => `<p>There are ${herd()} for them to eat. Release the lions again.</p>`, can: ['lion'], note: () => `Your first points! After <b>every</b> season you score ${G.STARS.lion.points} points for each lion that is alive. Animals further from the grass are worth more, because they are harder to feed.` },
      { who: 1, title: 'Your rival’s turn', say: () => `<p>The other player is the <b>hyenas</b>. You both live in the <b>same</b> web, and hyenas eat ${herd()} too.</p>`, act: { type: 'add', id: 'hyena' }, go: 'See their turn', note: () => `Your rival used the ${herd()} that you put in. You now share the same food, so anything you add can help them too.` },
      { who: 0, title: 'You can’t just add lions', say: () => (st.learn.tried ? `<p>So how do you get more lions? Grow what feeds them. Add more grass, or add ${lower(other())} as a second food.</p>` : '<p>You have some lions, and you want more. Tap the lions and try to add some.</p>'), can: () => (st.learn.tried ? ['grass', 'zebra', 'wildebeest', 'lion'] : ['lion']), note: 'Your lions went up without you adding any. That is the main idea of this game: <b>grow the web, and the web grows your animal.</b>' },
      { who: 1, title: 'Event cards', say: () => '<p>One event card is face up on every turn. A player can play it <b>instead of</b> releasing a species. The small ▲ and ▼ in the picture show who it would help or harm.</p><p>Your rival is going to play this one.</p>', card: 'fire', act: { type: 'event', id: 'fire' }, go: 'See their turn', note: 'The fire burned the grass. Then the plant eaters ran short, and they went down too. Your lions will feel it last, a few seasons later. <b>One change travels along the whole web.</b>' },
      { who: 0, title: 'Your choice', say: () => '<p>This is what every turn looks like. Choose <b>one</b>: play the card, or release a species.</p><p>What does your web need most right now?</p>', card: 'rain', can: ['grass', 'zebra', 'wildebeest', 'lion'], no: {}, note: () => (st.res.act.id === 'rain' || st.res.act.id === 'grass' ? 'Good thinking. The grass was the weak point, and everything else here depends on it.' : 'That added more mouths to a web that was short of grass. More grass, or the rain card, would have helped everyone.') },
    ];
    const step = () => LEARN[st.g.turn], can = () => { const c = step().can; return typeof c === 'function' ? c() : c || []; };
    function learn() { st.learn = { tried: false, msg: '', note: '' }; const pool = ['grass', 'zebra', 'wildebeest', 'hyena', 'lion']; st.g = G.create({ stars: ['lion', 'hyena'], pool, order: LEARN.map(q => q.who) }); layout(pool); learnNext(); }
    function learnNext() { next(); st.learn.msg = ''; if (st.phase === 'turn') st.card = step().card || null; }
    function learnGo(act) { const q = step(); go(act); st.learn.note = typeof q.note === 'function' ? q.note() : q.note; }
    function learnSide() {
      const q = step(), l = can(); let h = `<p class="small muted">Learn to play. Turn ${st.g.turn + 1} of ${LEARN.length}</p><h2>${q.title}</h2>${q.say()}`;
      if (st.card) h += cardBox(st.card, q.who === 0);
      if (q.act) return h + row(btn('data-rival="1"', q.go));
      if (st.pick) h += speciesCard(st.pick); if (st.learn.msg) h += fb('bad', st.learn.msg);
      return h + `<h3>${st.card ? 'Or release a species' : 'Release a species'}</h3><div class="chips">${l.map(chip).join('')}</div>`;
    }
    const learned = () => `<h2>You are ready to play</h2><ul><li>Food has to be there <b>before</b> the animal that eats it.</li><li>Release a species <b>or</b> play the face-up card. You get one each turn.</li><li>You release your own animal yourself, once its food is ready. While any are alive you can’t add more, so grow the web that feeds them.</li><li>You share one web with your rival.</li><li>You score after every season for each of your animals alive.</li></ul><p>The real game has <b>${G.SIZE} species</b>, and they change every time, so look at what is there before you start.</p>${row(btn('data-mode="play"', 'Choose an animal and play'), btn('data-learn="1"', 'Do the tutorial again', true))}`;

    function board() {
      const n = shown(), fade = st.phase === 'run' ? st.t : 1; D.land(G.place.land, st.res && st.phase === 'run' && G.place.dry.includes(st.res.act.id) ? 1 - fade * 0.6 : 0);
      const focus = st.phase === 'turn' && st.pick ? st.pick : st.hover, pool = st.g.pool, ev = st.phase === 'turn' && st.card && !st.pick ? G.EVENTS[st.card] : null;
      const linkTo = (f, e) => pool.includes(f) && ((n[f] > 0 && n[e] > 0) || f === focus || e === focus);
      pool.forEach(e => G.eats(e).forEach(f => { if (!linkTo(f, e)) return; const lit = focus && (e === focus || f === focus), q = st.res && st.res.info[e] && st.phase === 'run'; D.string(POS[f], POS[e], { ra: 30, rb: 30, width: 1.4 + 2 * SP[e].eats[f] + (lit ? 1.5 : 0), col: lit ? GOLD : '#d9c49a', dash: n[f] > 0 && n[e] > 0 ? undefined : [7, 7], alpha: focus && !lit ? 0.16 : lit ? 1 : 0.55, flow: q && !!st.res.info[e].foods[f] || lit, pluck: q && st.res.change[f] ? Math.max(0, 0.7 - st.t) : 0 }); }));
      pool.forEach(i => (SP[i].from || []).forEach(f => { if (pool.includes(f) && n[f] > 0 && n[i] > 0) D.string(POS[f], POS[i], { ra: 30, rb: 30, width: 2, col: '#b98a5a', dash: [3, 7], alpha: 0.7 }); }));
      pool.forEach(i => {
        const [x, y] = POS[i], star = st.g.stars.indexOf(i), was = st.phase === 'run' && st.res.mid[i] > 0; if (!(n[i] > 0) && !was) { const lit = i === focus || star >= 0; D.badge(i, x, y, 25, { alpha: lit ? 0.6 : 0.42, ring: star >= 0 ? PX[star] : i === focus ? GOLD : '#8a7a5a', width: lit ? 4 : 2 }); if (S.on('labels')) { S.ctx.save(); S.ctx.globalAlpha = lit ? 0.9 : 0.5; D.label(SP[i].name, x, y + 39, { size: 13 }); S.ctx.restore(); } return; }
        const v = n[i] || 0, r = 25 + 8 * Math.min(1, v / (SP[i].room * 0.7)), c = st.res && st.phase === 'run' ? st.res.change[i] : 0;
        if (star >= 0) { S.ctx.beginPath(); S.ctx.arc(x, y, r + 7, 0, 7); S.ctx.strokeStyle = PX[star]; S.ctx.lineWidth = 5; S.ctx.stroke(); }
        D.badge(i, x, y, r, { alpha: v > 0 ? 1 : 0.3, ring: c && st.t < 0.5 ? (c >= 1 ? '#4fc46a' : '#e2503a') : '#8a7a5a', width: c && st.t < 0.5 ? 6 : 3 });
        const t = [S.on('labels') ? SP[i].name : '', S.on('numbers') ? count(i, v) : ''].filter(Boolean).join(' '); if (t) D.label(t, x, y + r + 14 + (star >= 0 ? 5 : 0), { size: 13, col: star >= 0 ? (star ? '#1d4f86' : '#9a4300') : undefined });
        if (ev && ev.mul[i]) { const up = ev.mul[i] > 1; S.dot(x + r * 0.8, y - r * 0.8, 13, '#fff'); S.dot(x + r * 0.8, y - r * 0.8, 11, up ? '#1d7a34' : '#b3261e'); S.text(up ? '▲' : '▼', x + r * 0.8, y - r * 0.8, 13, '#fff', 'center', 800); }
      });
      { const s = st.phase === 'run' ? st.g.score.map((v, i) => Math.round(v - st.res.gain[i] * (1 - st.t))) : st.g.score; [0, 1].forEach(i => { const x = i ? 740 : 10; S.box(x, 8, 250, 56, 12, i ? 'rgba(29,79,134,.92)' : 'rgba(154,67,0,.92)'); if (st.phase !== 'end' && me() === i && st.phase === 'turn') { S.ctx.strokeStyle = GOLD; S.ctx.lineWidth = 4; S.ctx.beginPath(); S.ctx.roundRect(x, 8, 250, 56, 12); S.ctx.stroke(); } D.badge(st.g.stars[i], x + 32, 36, 22); S.text(pname(i), x + 64, 25, 16, '#fff', 'left', 700); S.text(`${s[i]} points`, x + 64, 47, 20, '#fff', 'left', 800); });
        const t = st.phase === 'run' || st.phase === 'done' ? st.g.turn - 1 : st.g.turn; S.text(st.learn ? 'Learn to play' : `Round ${Math.min(st.rounds, Math.floor(t / 2) + 1)} of ${st.rounds}`, 500, 28, 22, GOLD, 'center', 800); S.text(st.learn ? `Turn ${Math.min(LEARN.length, t + 1)} of ${LEARN.length}` : `Web ${st.code}`, 500, 54, 15, '#f0dcb8'); if (S.on('levels')) ROWS.forEach(([y, t]) => S.text(t, 994, y - 50, 14, GOLD, 'right', 700)); }
    }
    function endPic() {
      D.land(G.place.land); const h = st.g.history, x0 = 90, w = 850, y0 = 560, H = 410; S.text('Points after each turn', 500, 92, 22, '#fff', 'center', 800); const max = Math.max(100, ...st.g.score), X = i => x0 + w * i / h.length;
      S.box(x0 - 70, 112, w + 110, 500, 14, 'rgba(8,16,24,.7)'); [0, 0.5, 1].forEach(v => { S.line([[x0, y0 - H * v], [x0 + w, y0 - H * v]], 'rgba(255,255,255,.2)', 1); S.text(String(Math.round(max * v)), x0 - 10, y0 - H * v, 15, '#cfe3ee', 'right'); });
      h.forEach((t, i) => { const e = t.act.type === 'event'; S.dot(X(i + 1), y0 + 18, e ? 6 : 4, PX[t.who]); if (e && !G.EVENTS[t.act.id].good) S.line([[X(i + 1), y0], [X(i + 1), y0 - H]], 'rgba(226,80,58,.35)', 2, [5, 6]); }); S.text('Turns. Dashed lines are bad events.', 500, y0 + 38, 15, '#cfe3ee');
      [0, 1].forEach(p => { S.line([[X(0), y0]].concat(h.map((t, i) => [X(i + 1), y0 - H * t.score[p] / max])), PX[p], 5); });
      [0, 1].forEach(i => { const x = i ? 740 : 10; S.box(x, 8, 250, 56, 12, i ? 'rgba(29,79,134,.92)' : 'rgba(154,67,0,.92)'); D.badge(st.g.stars[i], x + 32, 36, 22); S.text(pname(i), x + 64, 25, 16, '#fff', 'left', 700); S.text(`${st.g.score[i]} points`, x + 64, 47, 20, '#fff', 'left', 800); });
    }
    function titlePic() { D.land(G.place.land); S.text('Foodweb Frenzy', 500, 110, 58, GOLD, 'center', 800); S.text(G.place.name, 500, 170, 24, '#fff'); const l = st.stars.filter(Boolean); if (l.length) l.forEach((id, i) => { D.badge(id, l.length > 1 ? 330 + i * 340 : 500, 370, 110, { ring: PX[i], width: 9 }); D.label(SP[id].name, l.length > 1 ? 330 + i * 340 : 500, 506, { size: 22 }); }); else G.place.cover.forEach((id, i) => D.badge(id, 140 + i * 180, 380 + (i % 2) * 50, 76)); }

    const LEVELS = [[1, 'Plant eaters: easier to feed'], [2, 'Small hunters and mixed eaters'], [3, 'Large hunters: hard'], [4, 'Top of the longest food chains: hardest']];
    const starChips = i => { const all = Object.keys(G.STARS), k = st.stars[i], q = k && G.STARS[k]; return LEVELS.map(([v, t]) => `<p class="small muted lvl">${t}</p><div class="chips">${all.filter(a => G.STARS[a].hard === v).map(a => `<button type="button" class="chip small" data-star="${i}:${a}" aria-pressed="${k === a}" ${st.stars[1 - i] === a && two() ? 'disabled' : ''}>${SP[a].name}</button>`).join('')}</div>`).join('') + row(btn(`data-any="${i}"`, 'Pick one for me', true)) + (q ? `<div class="card2"><p><b>${SP[k].name}</b>: ${q.points} points for each one alive after every season.</p><p>${q.why}</p></div>` : ''); };
    function setup() {
      let h = `<h2>Foodweb Frenzy</h2><p>Two animals share ${G.place.one}, and hardly anything lives there yet. Build a food web that keeps <b>your</b> animal alive.</p><div class="card2"><p><b>First time?</b> Learn the rules in eight short turns on the savanna.</p>${row(btn('data-mode="learn"', 'Learn to play'))}</div><ul><li>On your turn, <b>release a species</b> or <b>play the event card</b>.</li><li>Then a season passes. Plants grow, animals eat, and hungry animals starve.</li><li>You score after every season for each of your animals that is alive.</li><li>Release your own animal once its food is ready. While any are alive you can’t add more, so grow the web that feeds them. If they die out, you can release them again.</li></ul>`;
      h += `<h3>Where?</h3>${chips('place', G.place.id, PLACES.map(k => [k, root.Places[k].name]))}<h3>Who is playing?</h3>${chips('vs', st.vs, [['easy', 'Me and a beginner computer'], ['hard', 'Me and an expert computer'], ['two', 'Two players, one screen']])}<h3>How long?</h3>${chips('rounds', st.rounds, [[5, '5 rounds (quick)'], [8, '8 rounds']])}`;
      h += `<h3>${two() ? '<span class="p0">Player 1</span>, c' : 'C'}hoose your animal</h3>${starChips(0)}`; if (two() && st.stars[0]) h += `<h3><span class="p1">Player 2</span>, choose your animal</h3>${starChips(1)}`;
      return h + (st.fixed ? `<p class="small">Everyone using this link plays web ${st.code}. If you choose the same animals, you get the same species.</p>` : '') + row(btn('data-begin="1"', 'Start the game', false, !st.stars[0] || (two() && !st.stars[1])));
    }
    const tick = f => `${st.g.n[f] > 0 ? '✓' : '✗'} ${lower(f)}`, inWeb = l => l.filter(i => st.g.pool.includes(i));
    const chip = k => `<button type="button" class="chip small" data-sp="${k}" aria-pressed="${st.pick === k}">${st.g.n[k] > 0 ? '✓ ' : ''}${SP[k].name}${k === st.g.stars[me()] ? ' ★' : ''}</button>`;
    function speciesCard(id) {
      const p = SP[id], here = st.g.n[id] > 0, f = inWeb(G.eats(id)), hunters = inWeb(G.eatenBy(id)), num = Math.round(p.start * (here ? G.BOOST : 1));
      return `<div class="card2"><p><b>${p.name}</b>${here ? ` (${count(id, st.g.n[id])} here now)` : ''}</p><p>${f.length ? `Eats: ${f.map(tick).join(', ')}` : p.note || G.place.producer}</p><p>Eaten by: ${hunters.length ? hunters.map(tick).join(', ') : 'nothing in this web'}</p><p class="small muted">✓ is here now. ✗ isn’t here yet.</p></div>`
        + (G.locked(st.g, id) ? fb('info', `You have already released your ${lower(id)}. You can only release them when none are alive, so to get more, grow what they eat.`) : row(btn('data-play="1"', `${p.kind === 'plant' ? G.place.sow[0] : 'Release'} ${num} ${here ? 'more ' : ''}${p.unit ? `${p.unit} of ${lower(id)}` : p.kind === 'plant' ? `patches of ${lower(id)}` : lower(id)}`)));
    }
    function cardBox(k, play) {
      const e = G.EVENTS[k], hit = st.g.pool.filter(q => e.mul[q] && (st.g.n[q] > 0 || (e.add && e.add[q]))), up = hit.filter(q => e.mul[q] > 1), dn = hit.filter(q => e.mul[q] < 1);
      return `<div class="card2 event ${e.good ? 'good' : 'bad'}"><p class="small muted">Event card</p><p><b>${e.name}</b></p><p>${e.text}</p><p class="small">${up.length ? `<span class="up">▲</span> ${up.map(lower).join(', ')} ` : ''}${dn.length ? `<span class="down">▼</span> ${dn.map(lower).join(', ')}` : ''}${hit.length ? '' : 'It wouldn’t change anything that is here now.'}</p>${play ? row(btn(`data-event="${k}"`, 'Play this card')) : ''}</div>`;
    }
    function turnSide() {
      if (st.learn) return learnSide();
      const i = me(), s = st.g.stars[i]; let h = `<h2>${two() ? `Player ${i + 1}’s turn` : bot() ? 'The computer’s turn' : 'Your turn'}: ${lower(s)}</h2>`; if (bot()) return h + cardBox(st.card, false) + row(btn('data-bot="1"', 'Let the computer play'));
      if (st.g.turn < 2) h += `<p class="small">In this web, ${lower(s)} can eat ${inWeb(G.eats(s)).map(lower).join(', ')}. ${G.eats(s).some(f => SP[f].kind === 'plant') ? 'What has to be here before your animals arrive?' : 'What do those animals eat? Start building from the bottom.'}</p>`;
      const grp = (t, kind) => `<p class="small muted lvl">${t}</p><div class="chips">${st.g.pool.filter(k => SP[k].kind === kind).map(chip).join('')}</div>`;
      return h + cardBox(st.card, true) + `<h3>Or release a species</h3>${st.pick ? speciesCard(st.pick) : '<p class="small muted">Tap a species here or in the picture to see what it eats.</p>'}` + grp(ROWS[0][1], 'plant') + grp(G.place.grazers || 'Plant eaters', 'grazer') + grp('Hunters and mixed eaters', 'hunter');
    }
    function moveText(r) { const w = r.who, a = r.act; if (a.type === 'event') return `<b>${G.EVENTS[a.id].name}.</b> ${G.EVENTS[a.id].text}`; return `${pname(w)} ${SP[a.id].kind === 'plant' ? G.place.sow[1] : 'released'} <b>${lower(a.id)}</b>.`; }
    function report() {
      const r = st.res, stars = st.g.stars, ids = Object.keys(r.info).filter(i => { const q = r.info[i]; return stars.includes(i) || !st.g.n[i] || Math.abs(q.after / q.before - 1) > 0.12; }).sort((a, b) => (stars.includes(b) - stars.includes(a)) || (!st.g.n[b] - !st.g.n[a]) || Math.abs(Math.log((r.info[b].after + 1) / (r.info[b].before + 1))) - Math.abs(Math.log((r.info[a].after + 1) / (r.info[a].before + 1)))).slice(0, 6);
      let h = st.learn ? `<p class="small muted">Learn to play. Turn ${st.g.turn} of ${LEARN.length}</p>` : ''; h += `<h2>The season is over</h2><p>${moveText(r)}</p><ul class="report">${ids.map(i => { const q = r.info[i], gone = !st.g.n[i], up = q.after > q.before, hit = r.act.type === 'event' && r.change[i] && Math.round(r.before[i] || 0) !== Math.round(q.before); return `<li>${gone ? '<span class="down">✗</span>' : Math.round(q.after) === Math.round(q.before) ? '<span class="same">=</span>' : up ? '<span class="up">▲</span>' : '<span class="down">▼</span>'} <b>${SP[i].name}</b> ${hit ? `${count(i, r.before[i] || 0)} → ${count(i, q.before)} (${G.EVENTS[r.act.id].name.toLowerCase()})` : count(i, q.before)} → ${gone ? 0 : count(i, q.after)}. ${hit ? 'Then they' : 'They'} ${G.why(st.g, i, r.info)}.${gone ? ' <b>They died out.</b>' : ''}</li>`; }).join('')}</ul>`;
      h += `<div class="card2">${[0, 1].map(i => `<p>${tag(i)}: ${st.g.n[stars[i]] > 0 ? `${count(stars[i], st.g.n[stars[i]])} × ${G.STARS[stars[i]].points} = <b>+${r.gain[i]}</b>` : '<b>+0</b>, none alive'}</p>`).join('')}</div>`;
      if (st.learn) return h + fb('good', st.learn.note) + row(btn('data-next="1"', G.over(st.g) ? 'Finish' : 'Next turn'));
      const mine = stars[0]; if (!two() && !st.g.n[mine] && st.g.seen[mine] && r.info[mine]) h += fb('info', 'Your animals are gone, but the game isn’t over. Fix their food supply, then release them again.');
      return h + row(btn('data-next="1"', G.over(st.g) ? 'See the result' : 'Next turn'));
    }
    function endSide() {
      const [a, b] = st.g.score, w = a === b ? -1 : a > b ? 0 : 1, web = G.ids.filter(i => st.g.n[i] > 0), hist = st.g.history;
      const best = p => { const s = st.g.stars[p]; let up = [0, null], dn = [0, null]; hist.forEach((t, i) => { const v = (t.n[s] || 0) - ((i ? hist[i - 1].n[s] : 0) || 0); if (v > up[0]) up = [v, i]; if (v < dn[0]) dn = [v, i]; }); const nm = i => { const t = hist[i].act; return t.type === 'event' ? `after ${G.EVENTS[t.id].name.toLowerCase()}` : `after ${lower(t.id)} ${SP[t.id].kind === 'plant' ? G.place.sow[2] : 'were released'}`; }; return `<p>${tag(p)}${up[1] !== null ? `: best season was turn ${up[1] + 1}, ${nm(up[1])}.` : ': never got going.'}${dn[1] !== null ? ` Worst was turn ${dn[1] + 1}, ${nm(dn[1])}.` : ''}</p>`; };
      return `<h2>${w < 0 ? 'It’s a draw' : w === 0 && !two() ? 'You win' : `${pname(w)} wins`}, ${Math.max(a, b)} to ${Math.min(a, b)}</h2><div class="card2">${best(0)}${best(1)}</div><p>${G.place.the} finished with <b>${web.length}</b> species: ${web.map(lower).join(', ')}.</p><h3>Talk about it</h3><ul><li>Which species held your web up? What would have happened without it?</li><li>Did something your rival did help you, or did your move help them?</li><li>Why is ${G.place.ask}? Use the word <b>energy</b>.</li></ul><p class="small">This was web ${st.code} (${G.place.name}). Play it again to try a different plan, or start a new game for a new set of species.</p>${row(btn('data-new="1"', 'New game'), btn('data-same="1"', 'Same web again', true))}`;
    }
    const at = (x, y) => st.g.pool.find(i => Math.hypot(POS[i][0] - x, POS[i][1] - y) < 40) || null;
    const pick = id => { st.pick = id; if (st.learn) { st.learn.msg = ''; if (G.locked(st.g, id)) st.learn.tried = true; } };
    if (teach) learn();
    return {
      draw(dt) { if (st.phase === 'run') { st.t = Math.min(1, st.t + dt / 3); if (st.t >= 1) { st.phase = 'done'; S.render(); } } if (st.phase === 'setup') titlePic(); else if (st.phase === 'end' && !st.learn) endPic(); else board(); },
      side() { if (st.phase === 'setup') return setup(); if (st.phase === 'turn') return turnSide(); if (st.phase === 'run') return `<h2>A season passes…</h2><p>${moveText(st.res)}</p>${row(btn('data-skip="1"', 'Skip', true))}`; if (st.phase === 'end') return st.learn ? learned() : endSide(); return report(); },
      click(d) {
        if (d.place && st.phase === 'setup' && d.place !== G.place.id) { setPlace(d.place); st.stars = [null, null]; } if (d.vs) { st.vs = d.vs; st.stars[1] = null; } if (d.rounds) st.rounds = +d.rounds; if (d.star) { const [i, k] = d.star.split(':'); st.stars[+i] = k; if (+i === 0 && st.stars[1] === k) st.stars[1] = null; }
        if (d.any) { const o = Object.keys(G.STARS).filter(k => k !== st.stars[1 - d.any] && k !== st.stars[+d.any]); st.stars[+d.any] = o[Math.floor(Math.random() * o.length)]; }
        if (d.learn) return learn(); if (d.begin) return begin(); if (d.same) return begin(true);
        if (d.new) { st.phase = 'setup'; st.g = null; st.stars = [st.stars[0], two() ? st.stars[1] : null]; return; }
        if (st.phase === 'turn') {
          if (d.sp) pick(d.sp); if (d.event) return st.learn ? learnGo({ type: 'event', id: d.event }) : go({ type: 'event', id: d.event }); if (d.bot && bot()) return botGo(); if (d.rival && st.learn) return learnGo(step().act);
          if (d.play && st.pick && !G.locked(st.g, st.pick)) { const no = st.learn && step().no && step().no[st.pick]; if (no) { st.learn.msg = no; return; } return st.learn ? learnGo({ type: 'add', id: st.pick }) : go({ type: 'add', id: st.pick }); }
        }
        if (d.skip && st.phase === 'run') { st.t = 1; st.phase = 'done'; } if (d.next && st.phase === 'done') return st.learn ? learnNext() : next();
      },
      press(x, y) { if (st.phase !== 'turn' || bot()) return; const id = at(x, y); if (id && (!st.learn || can().includes(id))) pick(id); else if (!id) st.pick = null; },
      move(x, y) { st.hover = st.g && st.phase !== 'end' ? at(x, y) : null; },
    };
  };
})(window);
