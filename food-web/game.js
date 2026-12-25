// Savanna Rivals: the game screen. The rules are in savanna.js.
(function (root) {
  'use strict';
  const G = root.Savanna, SP = G.SP, PX = ['#ff8a3c', '#4da3ff'], GOLD = '#ffd166';
  const ROWS = [[560, ['grass', 'shrub', 'acacia'], 240, 260], [428, ['termite', 'hopper', 'hare', 'warthog', 'impala', 'zebra', 'wildebeest', 'giraffe', 'elephant'], 62, 109], [300, ['agama', 'mongoose', 'aardvark', 'baboon'], 110, 200], [172, ['martial', 'python', 'leopard', 'cheetah', 'hyena', 'lion'], 95, 162]];
  const POS = {}; ROWS.forEach(([y, l, x, gap]) => l.forEach((id, i) => { POS[id] = [x + i * gap, y + (l.length > 5 ? (i % 2) * 14 - 7 : 0)]; }));
  const lower = id => SP[id].name.toLowerCase();

  root.SavannaGame = function (url) {
    const S = root.Stage, D = root.WebDraw, { fb, btn, row, chips } = root.Poe;
    const st = { phase: 'setup', vs: url.get('players') === '2' ? 'two' : 'easy', rounds: [5, 8].includes(+url.get('rounds')) ? +url.get('rounds') : 8, stars: [null, null], g: null, tab: null, pick: null, hand: null, res: null, t: 0, hover: null };
    const two = () => st.vs === 'two', me = () => G.player(st.g), bot = () => !two() && me() === 1;
    const pname = i => (two() ? `Player ${i + 1}` : i ? 'The computer' : 'You'), tag = i => `<span class="p${i}">${pname(i)} (${lower(st.g.stars[i])})</span>`;
    const shown = () => { if (!st.g) return {}; if (st.phase !== 'run') return st.g.n; const { mid } = st.res, k = Math.max(0, (st.t - 0.25) / 0.75), n = {}; Object.keys(mid).forEach(i => { n[i] = mid[i] + ((st.g.n[i] || 0) - mid[i]) * k; }); return n; };
    const count = (id, v) => `${Math.max(v > 0 ? 1 : 0, Math.round(v))}`;

    function begin() { if (!two()) { const o = Object.keys(G.STARS).filter(i => i !== st.stars[0]); st.stars[1] = o[Math.floor(Math.random() * o.length)]; } st.g = G.create({ stars: [...st.stars], rounds: st.rounds }); next(); }
    function next() { st.tab = null; st.pick = null; st.hand = null; st.res = null; st.phase = G.over(st.g) ? 'end' : 'turn'; }
    function go(act) { st.res = G.play(st.g, act); st.t = 0; st.phase = 'run'; }
    const botGo = () => { const hand = G.draw2(), m = G.choose(st.g, hand, st.vs); go(m); };

    function board() {
      const n = shown(), fade = st.phase === 'run' ? st.t : 1; D.land('savanna', st.res && st.phase === 'run' && ['drought', 'fire'].includes(st.res.act.id) ? 1 - fade * 0.6 : 0);
      const focus = st.pick && st.phase === 'turn' && SP[st.pick] ? st.pick : st.hover, live = G.ids.filter(i => n[i] > 0);
      const linkTo = (f, e) => (n[f] > 0 || f === focus) && (n[e] > 0 || e === focus);
      G.ids.forEach(e => G.eats(e).forEach(f => { if (!linkTo(f, e)) return; const lit = focus && (e === focus || f === focus), q = st.res && st.res.info[e] && st.phase === 'run'; D.string(POS[f], POS[e], { ra: 30, rb: 30, width: 1.4 + 2 * SP[e].eats[f] + (lit ? 1.5 : 0), col: lit ? GOLD : '#d9c49a', alpha: focus && !lit ? 0.16 : lit ? 1 : 0.55, flow: q && !!st.res.info[e].foods[f] || lit, pluck: q && st.res.change[f] ? Math.max(0, 0.7 - st.t) : 0 }); }));
      G.ids.forEach(i => {
        const [x, y] = POS[i], star = st.g ? st.g.stars.indexOf(i) : -1, was = st.phase === 'run' && st.res.mid[i] > 0; if (!(n[i] > 0) && !was) { if (i === focus || star >= 0) { D.badge(i, x, y, 27, { alpha: 0.4, ring: star >= 0 ? PX[star] : GOLD, width: 4 }); if (S.on('labels')) D.label(SP[i].name, x, y + 41, { size: 13 }); } return; }
        const v = n[i] || 0, r = 25 + 8 * Math.min(1, v / (SP[i].room * 0.7)), c = st.res && st.phase === 'run' ? st.res.change[i] : 0;
        if (star >= 0) { S.ctx.beginPath(); S.ctx.arc(x, y, r + 7, 0, 7); S.ctx.strokeStyle = PX[star]; S.ctx.lineWidth = 5; S.ctx.stroke(); }
        D.badge(i, x, y, r, { alpha: v > 0 ? 1 : 0.3, ring: c && st.t < 0.5 ? (c >= 1 ? '#4fc46a' : '#e2503a') : '#8a7a5a', width: c && st.t < 0.5 ? 6 : 3 });
        const t = [S.on('labels') ? SP[i].name : '', S.on('numbers') ? count(i, v) : ''].filter(Boolean).join(' '); if (t) D.label(t, x, y + r + 14 + (star >= 0 ? 5 : 0), { size: 13, col: star >= 0 ? (star ? '#1d4f86' : '#9a4300') : undefined });
      });
      if (!live.length && st.phase === 'turn' && !focus) S.text('Bare ground. Nothing lives here yet.', 500, 330, 24, '#f0dcb8');
      if (st.g) { const s = st.phase === 'run' ? st.g.score.map((v, i) => Math.round(v - st.res.gain[i] * (1 - st.t))) : st.g.score; [0, 1].forEach(i => { const x = i ? 740 : 10; S.box(x, 8, 250, 56, 12, i ? 'rgba(29,79,134,.92)' : 'rgba(154,67,0,.92)'); if (st.phase !== 'end' && me() === i && st.phase === 'turn') { S.ctx.strokeStyle = GOLD; S.ctx.lineWidth = 4; S.ctx.beginPath(); S.ctx.roundRect(x, 8, 250, 56, 12); S.ctx.stroke(); } D.badge(st.g.stars[i], x + 32, 36, 22); S.text(pname(i), x + 64, 25, 16, '#fff', 'left', 700); S.text(`${s[i]} points`, x + 64, 47, 20, '#fff', 'left', 800); });
        S.text(`Round ${Math.min(st.rounds, Math.floor((st.phase === 'run' || st.phase === 'done' ? st.g.turn - 1 : st.g.turn) / 2) + 1)} of ${st.rounds}`, 500, 36, 22, GOLD, 'center', 800); if (S.on('levels')) ROWS.forEach(([y], i) => S.text(['Plants', 'Plant eaters', 'Small hunters', 'Top hunters'][i], 994, y - 54, 14, GOLD, 'right', 700)); }
    }
    function endPic() {
      D.land('savanna'); const h = st.g.history, x0 = 90, w = 850, y0 = 560, H = 410; S.text('Points after each turn', 500, 92, 22, '#fff', 'center', 800); const max = Math.max(100, ...st.g.score), X = i => x0 + w * i / h.length;
      S.box(x0 - 70, 112, w + 110, 500, 14, 'rgba(8,16,24,.7)'); [0, 0.5, 1].forEach(v => { S.line([[x0, y0 - H * v], [x0 + w, y0 - H * v]], 'rgba(255,255,255,.2)', 1); S.text(String(Math.round(max * v)), x0 - 10, y0 - H * v, 15, '#cfe3ee', 'right'); });
      h.forEach((t, i) => { const e = t.act.type === 'event'; S.dot(X(i + 1), y0 + 18, e ? 6 : 4, PX[t.who]); if (e && !G.EVENTS[t.act.id].good) S.line([[X(i + 1), y0], [X(i + 1), y0 - H]], 'rgba(226,80,58,.35)', 2, [5, 6]); }); S.text('Turns. Dashed lines are bad events.', 500, y0 + 38, 15, '#cfe3ee');
      [0, 1].forEach(p => { S.line([[X(0), y0]].concat(h.map((t, i) => [X(i + 1), y0 - H * t.score[p] / max])), PX[p], 5); });
      [0, 1].forEach(i => { const x = i ? 740 : 10; S.box(x, 8, 250, 56, 12, i ? 'rgba(29,79,134,.92)' : 'rgba(154,67,0,.92)'); D.badge(st.g.stars[i], x + 32, 36, 22); S.text(pname(i), x + 64, 25, 16, '#fff', 'left', 700); S.text(`${st.g.score[i]} points`, x + 64, 47, 20, '#fff', 'left', 800); });
    }
    function titlePic() { D.land('savanna'); S.text('Savanna Rivals', 500, 110, 58, GOLD, 'center', 800); S.text('Build a food web that keeps your animal alive', 500, 170, 24, '#fff'); const l = st.stars.filter(Boolean); if (l.length) l.forEach((id, i) => { D.badge(id, l.length > 1 ? 330 + i * 340 : 500, 370, 110, { ring: PX[i], width: 9 }); D.label(SP[id].name, l.length > 1 ? 330 + i * 340 : 500, 506, { size: 22 }); }); else ['lion', 'zebra', 'elephant', 'martial', 'baboon'].forEach((id, i) => D.badge(id, 140 + i * 180, 380 + (i % 2) * 50, 76)); }

    const starChips = i => `<div class="chips">${Object.keys(G.STARS).map(k => { const q = G.STARS[k]; return `<button type="button" class="chip star" data-star="${i}:${k}" aria-pressed="${st.stars[i] === k}" ${st.stars[1 - i] === k && two() ? 'disabled' : ''}><b>${SP[k].name}</b><small>${q.points} points each. ${'★'.repeat(q.hard)}${'☆'.repeat(4 - q.hard)}</small><small>${q.why}</small></button>`; }).join('')}</div>`;
    function setup() {
      let h = `<h2>Savanna Rivals</h2><p>Two animals share one savanna, and it starts as bare ground. Build a food web that keeps <b>your</b> animal alive.</p><ul><li>On your turn, <b>release a species</b> or <b>play an event card</b>.</li><li>Then a season passes. Plants grow, animals eat, and hungry animals starve.</li><li>At the end of every season, you score for each of your animals that is alive. Animals further from the grass are worth more.</li></ul>`;
      h += `<h3>Who is playing?</h3>${chips('vs', st.vs, [['easy', 'Me and a beginner computer'], ['hard', 'Me and an expert computer'], ['two', 'Two players, one screen']])}<h3>How long?</h3>${chips('rounds', st.rounds, [[5, '5 rounds (quick)'], [8, '8 rounds']])}`;
      h += `<h3>${two() ? '<span class="p0">Player 1</span>, c' : 'C'}hoose your animal</h3><p class="small muted">★ is easier to support, ★★★★ is harder.</p>${starChips(0)}`; if (two() && st.stars[0]) h += `<h3><span class="p1">Player 2</span>, choose your animal</h3>${starChips(1)}`;
      return h + row(btn('data-begin="1"', 'Start the game', false, !st.stars[0] || (two() && !st.stars[1])));
    }
    const tick = f => `${st.g.n[f] > 0 ? '✓' : '✗'} ${lower(f)}`;
    function speciesCard(id) {
      const p = SP[id], here = st.g.n[id] > 0, f = G.eats(id), hunters = G.eatenBy(id), num = Math.round(p.start * (here ? G.BOOST : 1));
      return `<div class="card2"><p><b>${p.name}</b>${here ? ` (${count(id, st.g.n[id])} here now)` : ''}</p><p>${f.length ? `Eats: ${f.map(tick).join(', ')}` : 'A plant. It makes its own food.'}</p><p>Eaten by: ${hunters.length ? hunters.map(tick).join(', ') : 'nothing'}</p><p class="small muted">✓ is here now. ✗ isn’t here yet.</p></div>${row(btn('data-play="1"', `${p.kind === 'plant' ? 'Plant' : 'Release'} ${num} ${here ? 'more ' : ''}${p.unit ? `${p.unit} of ${lower(id)}` : p.kind === 'plant' ? `patches of ${lower(id)}` : lower(id)}`))}`;
    }
    function turnSide() {
      const i = me(), s = st.g.stars[i]; let h = `<h2>${two() ? `Player ${i + 1}’s turn` : bot() ? 'The computer’s turn' : 'Your turn'}: ${lower(s)}</h2>`; if (bot()) return h + row(btn('data-bot="1"', 'Let the computer play'));
      if (st.g.turn === 0) h += '<p class="small"><b>You go first, so you get two turns in a row.</b> The other player gets two in a row at the end.</p>'.replace('The other player', two() ? 'Player 2' : 'The computer'); if (st.g.turn === 0 || (two() && st.g.turn === 2)) h += `<p class="small">${SP[s].name} eat ${G.eats(s).map(lower).join(', ')}. ${G.eats(s).some(f => SP[f].kind === 'plant') ? 'What has to be here before your animals arrive?' : 'What do those animals eat? Start building from the bottom.'}</p>`;
      if (!st.hand) h += chips('tab', st.tab, [['add', 'Release a species'], ['event', 'Event card']]); if (st.tab === 'event' && !st.hand) h += `<p>You will draw <b>two</b> cards and must play <b>one</b> of them. Some events help and some do damage, and they change the web for both players.</p>${row(btn('data-draw="1"', 'Draw two cards'))}`;
      if (st.hand) h += `<h3>Choose one to play</h3>${st.hand.map(k => { const e = G.EVENTS[k], hit = Object.keys(e.mul).filter(q => st.g.n[q] > 0 || (e.add && e.add[q])), up = hit.filter(q => e.mul[q] > 1), dn = hit.filter(q => e.mul[q] < 1); return `<div class="card2"><p><b>${e.name}</b></p><p>${e.text}</p><p class="small">${up.length ? `<span class="up">▲</span> ${up.map(lower).join(', ')} ` : ''}${dn.length ? `<span class="down">▼</span> ${dn.map(lower).join(', ')}` : ''}${hit.length ? '' : 'Nothing here now would be hit.'}</p>${row(btn(`data-event="${k}"`, `Play ${e.name.toLowerCase()}`))}</div>`; }).join('')}`;
      if (st.tab === 'add') { const grp = (t, l) => `<h3>${t}</h3><div class="chips">${l.map(k => `<button type="button" class="chip small" data-sp="${k}" aria-pressed="${st.pick === k}">${st.g.n[k] > 0 ? '✓ ' : ''}${SP[k].name}${k === s ? ' ★' : ''}</button>`).join('')}</div>`; h += (st.pick ? speciesCard(st.pick) : '<p class="small muted">Tap a species to see what it eats. ✓ means it is already here, and you can add more.</p>') + grp('Plants', G.ids.filter(k => SP[k].kind === 'plant')) + grp('Plant eaters', G.ids.filter(k => SP[k].kind === 'grazer')) + grp('Hunters and mixed eaters', G.ids.filter(k => SP[k].kind === 'hunter')); }
      return h;
    }
    function moveText(r) { const w = r.who, a = r.act; if (a.type === 'event') return `<b>${G.EVENTS[a.id].name}.</b> ${G.EVENTS[a.id].text}`; return `${pname(w)} ${SP[a.id].kind === 'plant' ? 'planted' : 'released'} <b>${lower(a.id)}</b>.`; }
    function report() {
      const r = st.res, stars = st.g.stars, ids = Object.keys(r.info).filter(i => { const q = r.info[i]; return stars.includes(i) || !st.g.n[i] || Math.abs(q.after / q.before - 1) > 0.12; }).sort((a, b) => (stars.includes(b) - stars.includes(a)) || (!st.g.n[b] - !st.g.n[a]) || Math.abs(Math.log((r.info[b].after + 1) / (r.info[b].before + 1))) - Math.abs(Math.log((r.info[a].after + 1) / (r.info[a].before + 1)))).slice(0, 6);
      let h = `<h2>The season is over</h2><p>${moveText(r)}</p><ul class="report">${ids.map(i => { const q = r.info[i], gone = !st.g.n[i], up = q.after > q.before, hit = r.act.type === 'event' && r.change[i] && Math.round(r.before[i] || 0) !== Math.round(q.before); return `<li>${gone ? '<span class="down">✗</span>' : up ? '<span class="up">▲</span>' : '<span class="down">▼</span>'} <b>${SP[i].name}</b> ${hit ? `${count(i, r.before[i] || 0)} → ${count(i, q.before)} (${G.EVENTS[r.act.id].name.toLowerCase()})` : count(i, q.before)} → ${gone ? 0 : count(i, q.after)}. ${hit ? 'Then they' : 'They'} ${G.why(st.g, i, r.info)}.${gone ? ' <b>They died out.</b>' : ''}</li>`; }).join('')}</ul>`;
      h += `<div class="card2">${[0, 1].map(i => `<p>${tag(i)}: ${st.g.n[stars[i]] > 0 ? `${count(stars[i], st.g.n[stars[i]])} × ${G.STARS[stars[i]].points} = <b>+${r.gain[i]}</b>` : '<b>+0</b>, none alive'}</p>`).join('')}</div>`;
      const mine = stars[0]; if (!two() && !st.g.n[mine] && st.g.seen[mine] && r.info[mine]) h += fb('info', 'Your animals are gone, but the game isn’t over. Fix their food supply, then release them again.');
      return h + row(btn('data-next="1"', G.over(st.g) ? 'See the result' : 'Next turn'));
    }
    function endSide() {
      const [a, b] = st.g.score, w = a === b ? -1 : a > b ? 0 : 1, web = G.ids.filter(i => st.g.n[i] > 0), hist = st.g.history;
      const best = p => { const s = st.g.stars[p]; let up = [0, null], dn = [0, null]; hist.forEach((t, i) => { const v = (t.n[s] || 0) - ((i ? hist[i - 1].n[s] : 0) || 0); if (v > up[0]) up = [v, i]; if (v < dn[0]) dn = [v, i]; }); const nm = i => { const t = hist[i].act; return t.type === 'event' ? `after ${G.EVENTS[t.id].name.toLowerCase()}` : `after ${lower(t.id)} ${SP[t.id].kind === 'plant' ? 'was planted' : 'were released'}`; }; return `<p>${tag(p)}${up[1] !== null ? `: best season was turn ${up[1] + 1}, ${nm(up[1])}.` : ': never got going.'}${dn[1] !== null ? ` Worst was turn ${dn[1] + 1}, ${nm(dn[1])}.` : ''}</p>`; };
      return `<h2>${w < 0 ? 'It’s a draw' : w === 0 && !two() ? 'You win' : `${pname(w)} wins`}, ${Math.max(a, b)} to ${Math.min(a, b)}</h2><div class="card2">${best(0)}${best(1)}</div><p>The savanna finished with <b>${web.length}</b> species: ${web.map(lower).join(', ')}.</p><h3>Talk about it</h3><ul><li>Which species held your web up? What would have happened without it?</li><li>Did something your rival did help you, or did your move help them?</li><li>Why is a martial eagle worth more points than a zebra? Use the word <b>energy</b>.</li></ul>${row(btn('data-new="1"', 'Play again'))}`;
    }
    return {
      draw(dt) { if (st.phase === 'run') { st.t = Math.min(1, st.t + dt / 3); if (st.t >= 1) { st.phase = 'done'; S.render(); } } if (st.phase === 'setup') titlePic(); else if (st.phase === 'end') endPic(); else board(); },
      side() { if (st.phase === 'setup') return setup(); if (st.phase === 'turn') return turnSide(); if (st.phase === 'run') return `<h2>A season passes…</h2><p>${moveText(st.res)}</p>${row(btn('data-skip="1"', 'Skip', true))}`; if (st.phase === 'end') return endSide(); return report(); },
      click(d) {
        if (d.vs) { st.vs = d.vs; st.stars[1] = null; } if (d.rounds) st.rounds = +d.rounds; if (d.star) { const [i, k] = d.star.split(':'); st.stars[+i] = k; if (+i === 0 && st.stars[1] === k) st.stars[1] = null; } if (d.begin) return begin();
        if (d.new) { st.phase = 'setup'; st.g = null; st.stars = [st.stars[0], two() ? st.stars[1] : null]; return; }
        if (st.phase === 'turn') { if (d.tab) { st.tab = d.tab; st.pick = null; } if (d.sp) st.pick = d.sp; if (d.draw && !st.hand) { st.hand = G.draw2(); st.tab = 'event'; st.pick = null; } if (d.event) return go({ type: 'event', id: d.event }); if (d.play && st.pick) return go({ type: 'add', id: st.pick }); if (d.bot && bot()) return botGo(); }
        if (d.skip && st.phase === 'run') { st.t = 1; st.phase = 'done'; } if (d.next && st.phase === 'done') next();
      },
      press(x, y) { const id = G.ids.find(i => Math.hypot(POS[i][0] - x, POS[i][1] - y) < 40); if (st.phase === 'turn' && !bot() && !st.hand && id && st.g.n[id] > 0) { st.tab = 'add'; st.pick = id; } },
      move(x, y) { st.hover = st.g ? G.ids.find(i => st.g.n[i] > 0 && Math.hypot(POS[i][0] - x, POS[i][1] - y) < 40) || null : null; },
    };
  };
})(window);
