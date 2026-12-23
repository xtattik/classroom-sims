// Polymer Lab: the page. Build a chain, heat and pull plastics with different cross-links, predict and test, choose a plastic.
(function () {
  'use strict';
  const M = window.PolymerModel, D = window.MassDraw, G = window.Stage, P = window.Poe, { chips, fb, btn, row } = P, { text, line, box, dot } = G, c01 = D.clamp;
  const GOLD = '#ffd166', PALE = '#cfe3ef', GOOD = '#7dffb0', RED = '#ff9b8f', HUES = ['#6fb7ff', '#7fe3d0', '#ffb86b', '#c9a4ff', '#9fe08a', '#ff9db0', '#f3e27a'];
  const ease = u => u * u * (3 - 2 * u);
  const bench = () => box(0, 566, 1000, 74, 0, '#22384b');

  // ---- a block of plastic, zoomed in to its chains -----------------------------------------
  // o: { x, y (floor), w, links, T, melt 0-1, char 0-1, pull 0-1, slid 0-1, snap 0-1, chains, beads, clock }
  function plastic(o) {
    const n = o.chains || 7, m = o.beads || 26, w = o.w, gap = (o.h || 210) / n, wob = 1 + ((o.T || 20) - 20) / 55, melt = ease(c01(o.melt || 0)), pull = o.pull || 0, slid = o.slid || 0, snap = o.snap || 0, amp = gap * 0.3 * (1 - 0.75 * pull);
    const pos = (c, i) => {
      const f = i / (m - 1) - 0.5, t = o.clock * (0.7 + 0.16 * wob), ph = c * 1.9;
      let x = o.x + f * w * (1 + 0.55 * pull), y = o.y - gap * (n - c - 0.5) + Math.sin(i * 0.95 + ph) * amp;
      x += slid * (D.rand(c + 3) - 0.5) * w * 0.7; if (snap) x += (i < m * 0.52 + Math.sin(c * 2.3) * 1.5 ? -1 : 1) * snap * 38;
      if (melt) { const px = o.x + f * w * 1.28 + (D.rand(c + 11) - 0.5) * w * 0.32, py = o.y - 9 - (n - c - 1) * gap * 0.36 * (1 - 1.8 * f * f) + Math.sin(i * 0.8 + ph + t * 0.5) * 6; x += (px - x) * melt; y += (py - y) * melt; }
      const j = Math.min(4.2, 0.7 * wob); return [x + Math.sin(t * 3.1 + i * 1.7 + ph) * j, y + Math.cos(t * 2.7 + i * 2.3 + ph) * j];
    };
    const all = Array.from({ length: n }, (_, c) => Array.from({ length: m }, (_, i) => pos(c, i))), soot = c01(o.char || 0), brk = m * 0.52;
    M.joins(o.links, n, m).forEach(([c, i]) => { const a = all[c][i], b = all[c + 1][i]; if (!snap || Math.abs(a[0] - b[0]) < 40) { line([a, b], '#ffffff', 5); dot(a[0], a[1], 4, '#fff'); dot(b[0], b[1], 4, '#fff'); } });
    all.forEach((pts, c) => { G.ctx.lineJoin = 'round'; G.ctx.lineCap = 'round'; const cut = Math.ceil(brk + Math.sin(c * 2.3) * 1.5); if (snap) { line(pts.slice(0, cut), HUES[c % 7], 9); line(pts.slice(cut), HUES[c % 7], 9); } else line(pts, HUES[c % 7], 9); G.ctx.lineCap = 'butt'; pts.forEach(p => dot(p[0], p[1], 3, 'rgba(0,0,0,.28)')); });
    if (soot) { all.forEach((pts, c) => { G.ctx.globalAlpha = soot * 0.8; line(pts, '#565c61', 10); G.ctx.globalAlpha = 1; }); D.puffs(G, [o.x, o.y - (melt ? 60 : 200)], [o.x + 30, o.y - 380], o.clock, '#5b6066', soot * 1.6); }
    return all;
  }
  function hotplate(x, w, y, T) { box(x - w / 2, y, w, 22, 5, '#58656f'); const k = c01((T - 20) / 200); if (k > 0) { D.glow(G, x, y + 4, w * 0.55, '#ff6a2c', 0.45 * k); line([[x - w / 2 + 14, y + 7], [x + w / 2 - 14, y + 7]], '#ff7a3c', 5); } }

  // ---- monomers and chains, atom by atom ---------------------------------------------------
  function atom(e, x, y, k) { const big = e === 'C' ? 20 : e === 'Cl' ? 19 : e === 'CH₃' ? 21 : 13, r = big * k; dot(x, y, r, e === 'C' ? '#4a5664' : e === 'Cl' ? '#7ed07a' : e === 'CH₃' ? '#c9a27a' : '#f2f6f9'); text(e, x, y + 1, (e.length > 2 ? 0.62 : 0.95) * r, e === 'C' ? '#fff' : '#23323e', 'center', 800); }
  // One unit: two carbons. open: 0 = double bond, 1 = single bond with a free arm on each side.
  function unit(x, y, side, open, k) {
    const a = 34 * k, h = 44 * k; line([[x - a, y - 5 * k * (1 - open)], [x + a, y - 5 * k * (1 - open)]], '#dfe8ee', 5 * k); if (open < 1) { G.ctx.globalAlpha = 1 - open; line([[x - a, y + 6 * k], [x + a, y + 6 * k]], GOLD, 5 * k); G.ctx.globalAlpha = 1; }
    if (open > 0) { line([[x - a, y], [x - a - 34 * k * open, y]], GOLD, 5 * k); line([[x + a, y], [x + a + 34 * k * open, y]], GOLD, 5 * k); }
    [[-a, -h, 'H'], [-a, h, 'H'], [a, -h, 'H'], [a, h, side]].forEach(([dx, dy, e]) => { line([[x + dx, y], [x + dx, y + dy]], '#9fb0bc', 4 * k); });
    [[-a, -h, 'H'], [-a, h, 'H'], [a, -h, 'H'], [a, h, side]].forEach(([dx, dy, e]) => atom(e, x + dx, y + dy, k)); atom('C', x - a, y, k); atom('C', x + a, y, k);
  }

  // ---- Start here --------------------------------------------------------------------------
  const intro = [
    { t: 'Small parts', p: '<p>Plastics start as small molecules called <b>monomers</b>. “Mono” means one and “mer” means part.</p><p>This one is <b>ethene</b>, made from crude oil or natural gas. Look at the two carbon atoms. They are joined by a <b>double bond</b> (two lines).</p>',
      fig(g) { unit(500, 290, 'H', 0, 2.2); text('ethene: one monomer', 500, 450, 26); text('double bond', 500, 150, 22, GOLD); D.arrow(g, 500, 166, 500, 268, GOLD, 4); } },
    { t: 'Join them up', p: '<p>Think of someone holding their own two hands together. If they let go, they can hold hands with the people on either side.</p><p>The double bond does the same. It <b>opens up</b>, and each carbon grabs a neighbour. Thousands join to make one very long chain: a <b>polymer</b>. “Poly” means many.</p>',
      fig(g, t) { const u = ease(c01(((t % 8) - 1.5) / 2.5)); for (let i = 0; i < 5; i++) unit(500 + (i - 2) * (190 - 54 * u), 290 + (i % 2 ? 60 : -60) * (1 - u), 'H', u, 1); text(u < 0.5 ? 'five monomers' : 'part of one polymer chain', 500, 480, 26, GOLD, 'center', 800); },
      ask: ['What happens to the double bond when monomers join?', ['It opens, and links to the neighbours', 'It disappears with its atoms', 'It gets stronger'], 0, 'No atoms are lost. The bond just moves.'] },
    { t: 'Zoom out', p: '<p>From now on, each chain is drawn as a <b>coloured string</b>. Every string is a huge molecule.</p><p>A piece of plastic is a big tangle of them, like a bowl of spaghetti. The atoms along a chain are held by strong bonds. But <b>between</b> one chain and the next there is only a weak attraction.</p>',
      fig(g, t) { plastic({ x: 500, y: 430, w: 640, links: 'none', T: 20, clock: t }); text('7 polymer chains, side by side', 500, 500, 24); },
      ask: ['Which is easier to pull apart?', ['The atoms along one chain', 'One chain from the chain next to it'], 1, 'The bonds along a chain are strong. The attraction between chains is weak.'] },
    { t: 'When it gets hot', p: '<p>Heat makes the chains wriggle. When they wriggle hard enough, they <b>slide</b> past each other and the plastic melts.</p><p>Let it cool, and it sets in its new shape. You can do this again and again. This is a <b>thermoplastic</b>: think of chocolate, which melts and sets.</p>',
      fig(g, t) { const u = (t % 10) / 10, T = 20 + 130 * c01(u * 3); hotplate(500, 760, 470, T); plastic({ x: 500, y: 470, w: 520, links: 'none', T, melt: c01((u - 0.3) * 3), clock: t }); text(`${Math.round(T)} °C`, 860, 80, 28, GOLD, 'center', 800); } },
    { t: 'Lock the chains together', p: '<p>Now add strong bonds <b>between</b> the chains. They are called <b>cross-links</b> (white here), and they work like the rungs of a ladder.</p><p>The chains can wriggle, but they can’t slide away. This plastic <b>never melts</b>. It is a <b>thermosetting plastic</b>: think of a cooked egg. You can’t un-cook it.</p>',
      fig(g, t) { const u = (t % 10) / 10, T = 20 + 130 * c01(u * 3); hotplate(500, 760, 470, T); plastic({ x: 500, y: 470, w: 520, links: 'many', T, clock: t }); text(`${Math.round(T)} °C`, 860, 80, 28, GOLD, 'center', 800); text('white = cross-links', 500, 540, 22, PALE); },
      ask: ['Why doesn’t this one melt?', ['Its chains are shorter', 'Cross-links stop the chains sliding', 'It doesn’t get hot'], 1, 'Melting needs chains that can slide past each other.'] },
  ];

  // ---- 1. Build a chain --------------------------------------------------------------------
  const KEYS = Object.keys(M.MONOMERS), GOAL = 6;
  const bd = { i: 0, n: 0, t: 1, ready: false, msg: '', q1: null, name: null, done: false };
  const NAMES = { ethene: [['a', 'Polyethene'], ['b', 'Ethenepoly'], ['c', 'Monoethene']], propene: [['b', 'Polyethene'], ['a', 'Polypropene'], ['c', 'Tripropene']], chloroethene: [['b', 'Polychlorine'], ['c', 'Chloropoly'], ['a', 'Polychloroethene']] };
  const buildMode = {
    draw(dt) {
      bd.t = Math.min(1, bd.t + dt / 0.9); const m = M.MONOMERS[KEYS[bd.i]], k = 1, step = 136 * k, u = ease(bd.t);
      for (let j = bd.n; j < GOAL; j++) { const q = j - bd.n, x = 200 + (q % 3) * 300 + Math.sin(G.clock * 0.6 + j) * 9, y = 130 + Math.floor(q / 3) * 128 + Math.cos(G.clock * 0.5 + j * 2) * 9; unit(x, y, m.side, 0, 0.82); }
      box(30, 372, 940, 190, 14, bd.ready ? '#33304a' : '#1a2f43'); if (bd.ready) D.glow(G, 500, 470, 330, '#ff8a4a', 0.12);
      for (let j = 0; j < bd.n; j++) { const last = j === bd.n - 1, tx = 500 + (j - (GOAL - 1) / 2) * step, e = last ? u : 1; unit(tx, 466 - (1 - e) * 200, m.side, last ? e : 1, k); }
      text(m.name[0].toUpperCase() + m.name.slice(1), 500, 32, 26, GOLD, 'center', 800); if (G.on('labels')) { text(bd.ready ? 'heat + pressure + catalyst: on' : 'reaction chamber: cold', 500, 392, 18, bd.ready ? '#ffb38a' : PALE); if (!bd.n) text('the chain will grow here', 500, 470, 22, PALE); if (bd.n > 1) text('gold = bonds that opened up to join the neighbours', 500, 596, 19, GOLD); }
      if (G.on('numbers')) text(`${bd.n} joined`, 900, 596, 22, '#fff', 'center', 800);
    },
    side() {
      if (bd.done) return '<h2>Build a chain</h2><table class="t"><tr><th>Monomer</th><th>Polymer</th><th>Used for</th></tr>' + Object.values(M.MONOMERS).map(m => `<tr><td>${m.name}</td><td><b>${m.polymer}</b><br><span class="small muted">${m.also}</span></td><td>${m.use}</td></tr>`).join('') + '</table>' + G.finished('three polymers made', 'The backbone was the same each time. Changing one side group gave a plastic with different properties.') + row(btn('data-mode="heat"', 'Next: heat it and pull it'));
      const key = KEYS[bd.i], m = M.MONOMERS[key], full = bd.n === GOAL;
      let h = `<p class="small muted">Polymer ${bd.i + 1} of 3</p><h2>Build a chain from ${m.name}</h2><p>${['This is the simplest monomer. Join 6 of them.', 'Propene is like ethene, but one hydrogen has been swapped for a <b>CH₃</b> group.', 'Here one hydrogen has been swapped for a <b>chlorine</b> atom.'][bd.i]}</p>`;
      if (!full) h += row(btn('data-ready="1"', bd.ready ? 'Heat, pressure, catalyst: on' : 'Turn on heat, pressure and catalyst', true, bd.ready), btn('data-join="1"', 'Join a monomer')) + (bd.msg ? fb('info', bd.msg) : '') + `<p class="small muted">${bd.n} of ${GOAL} joined.</p>`;
      else {
        const q1ok = bd.i > 0 || bd.q1 === 'open';
        if (!bd.i) { h += `<h3>Count the hydrogens on each carbon in the chain. What changed when they joined?</h3>${chips('qa', bd.q1, [['lost', 'Each carbon lost a hydrogen'], ['open', 'Only the double bonds changed. They opened up'], ['none', 'Nothing. They are just sitting close together']], { stack: true })}`; if (bd.q1) h += bd.q1 === 'open' ? fb('good', 'Yes. Every carbon still has its 2 hydrogens. The double bonds became single bonds, and the spare arms joined the neighbours.') : fb('bad', bd.q1 === 'lost' ? 'Count again. There were 2 H on each carbon before.' : 'Look for the gold lines. They are real bonds between the units.'); }
        if (q1ok) { h += `<h3>What is this polymer called?</h3><p class="small">Rule: “poly” + the name of the monomer.</p>${chips('name', bd.name, NAMES[key], { stack: true })}`; if (bd.name) h += bd.name === 'a' ? fb('good', `<b>${m.polymer[0].toUpperCase() + m.polymer.slice(1)}</b>, ${m.also}. Used for ${m.use}. A real chain has thousands of units, not 6.`) + row(btn('data-nextpoly="1"', bd.i < 2 ? 'Next monomer' : 'See all three')) : fb('bad', 'Start with “poly”, then add the whole name of the monomer.'); }
      }
      return h;
    },
    click(d) {
      if (d.ready) { bd.ready = true; bd.msg = 'Ready. The double bonds can open now.'; }
      if (d.join) { if (!bd.ready) bd.msg = 'Nothing happens. The monomers bump into each other, but the double bonds stay shut. They need energy and a catalyst to open.'; else if (bd.n < GOAL) { bd.n++; bd.t = 0; bd.msg = bd.n === 1 ? 'The first double bond opens. It has a free arm on each side, ready for a neighbour.' : 'Another one joins the end of the chain.'; } }
      if (d.qa) bd.q1 = d.qa;
      if (d.name) bd.name = d.name;
      if (d.nextpoly) { if (bd.i < 2) Object.assign(bd, { i: bd.i + 1, n: 0, t: 1, msg: '', name: null }); else bd.done = true; }
      if (d.again) Object.assign(bd, { i: 0, n: 0, t: 1, ready: false, msg: '', q1: null, name: null, done: false });
    },
  };

  // ---- 2. Heat it and pull it --------------------------------------------------------------
  const ht = { links: 'none', T: 20, Ts: 20, melt: 0, char: 0, was: false, burnt: false, pull: 0, pt: -1, log: {}, q: null, say: '' };
  const fresh = l => Object.assign(ht, { links: l, T: 20, Ts: 20, melt: 0, char: 0, was: false, burnt: false, pt: -1, slid: 0, snap: 0, say: '' });
  fresh('none');
  const heatMode = {
    draw(dt) {
      ht.Ts += (ht.T - ht.Ts) * Math.min(1, dt * 1.6); const r = M.heat(ht.links, ht.Ts); if (r.melt) ht.was = true;
      ht.melt = c01(ht.melt + (r.melt ? dt / 2.5 : 0)); ht.char = c01(ht.char + (r.char ? dt / 2.5 : 0));
      let pull = 0; if (ht.pt >= 0) { ht.pt += dt; const k = M.PULL[ht.links].stretch, u = c01(ht.pt / 1.6), back = c01((ht.pt - 2.2) / 0.7);
        if (k === 'springs') pull = ease(u) * (1 - ease(back)); else if (k === 'slides') { pull = ease(u) * 0.55; ht.slid = ease(u); } else { pull = Math.min(0.06, u * 0.12); ht.snap = u > 0.6 ? c01((u - 0.6) * 4) : 0; } }
      bench(); hotplate(500, 860, 500, ht.Ts); const lw = 460; plastic({ x: 500, y: 498, w: lw, links: ht.links, T: ht.Ts, melt: ht.melt, char: ht.char, pull, slid: ht.slid, snap: ht.snap, clock: G.clock });
      if (ht.pt >= 0 && ht.pt < 2.2) { const e = lw / 2 * (1 + 0.55 * pull) + 30 + (ht.snap || 0) * 38 + (ht.slid || 0) * 60; D.arrow(G, 500 - e, 390, 500 - e - 70, 390, GOLD, 8); D.arrow(G, 500 + e, 390, 500 + e + 70, 390, GOLD, 8); }
      text(M.LINKS[ht.links].name, 500, 40, 28, GOLD, 'center', 800); if (G.on('labels')) text(ht.links === 'none' ? 'separate chains' : 'white = strong bonds between the chains', 500, 78, 19, PALE); if (G.on('numbers')) text(`${Math.round(ht.Ts)} °C`, 880, 44, 30, '#fff', 'center', 800);
    },
    side() {
      const l = ht.log, all = Object.keys(M.LINKS).every(k => (l[k] || {}).heat && (l[k] || {}).pull), used = ht.was || ht.burnt || (ht.pt >= 0 && ht.links !== 'few');
      let h = `<h2>Heat it and pull it</h2><p>Test each kind of plastic. Watch what the <b>chains</b> do.</p><h3>Links between the chains</h3>${chips('links', ht.links, Object.entries(M.LINKS).map(([k, v]) => [k, v.name + ((l[k] || {}).heat && (l[k] || {}).pull ? ' ✓' : '')]))}<h3>Temperature</h3>${chips('temp', ht.T, M.TEMPS.map(t => [t, `${t} °C`]))}${row(btn('data-pull="1"', 'Pull the ends', false, ht.T !== 20 || !!used), btn(`data-links="${ht.links}"`, 'New sample'))}`;
      if (used && ht.T === 20) h += '<p class="small muted">This sample has changed. Take a new sample to pull again.</p>';
      if (ht.say) h += fb('info', ht.say);
      h += `<h3>Your results</h3><table class="t"><tr><th></th><th>Heated to 150 °C</th><th>Pulled at 20 °C</th></tr>${Object.entries(M.LINKS).map(([k, v]) => `<tr><td>${v.name}</td><td>${(l[k] || {}).heat ? (k === 'none' ? 'melts' : 'doesn’t melt') : '…'}</td><td>${(l[k] || {}).pull ? { slides: 'stays stretched', springs: 'springs back', snaps: 'snaps' }[M.PULL[k].stretch] : '…'}</td></tr>`).join('')}</table>`;
      if (all) { h += `<h3>Which one could you melt down and make into something new?</h3>${chips('q', ht.q, Object.entries(M.LINKS).map(([k, v]) => [k, v.name]), { stack: true })}`;
        if (ht.q) h += ht.q === 'none' ? fb('good', 'Yes. That is why most plastics in the recycling bin are thermoplastics.') + G.finished('you have tested all three', 'It isn’t the chains that decide whether a plastic melts. It is what is <b>between</b> them. No cross-links: thermoplastic. Many: thermosetting plastic. A few: stretchy, like rubber.') + row(btn('data-mode="predict"', 'Next: predict and test')) : fb('bad', 'Look at your table. Did that one melt at 150 °C?'); }
      return h;
    },
    click(d) {
      if (d.links) fresh(d.links);
      if (d.temp) {
        const T = +d.temp, was = ht.was; ht.T = T; ht.pt = ht.pt >= 0 ? 99 : -1; ht.say = M.heat(ht.links, T).text;
        if (T >= 130 && T < 300) (ht.log[ht.links] = ht.log[ht.links] || {}).heat = true;
        if (T >= 300) ht.burnt = true; if (T >= 130 && ht.links === 'none') ht.was = true;
        if (T < 130 && was) ht.say = ht.burnt ? 'It has cooled, but it is ruined. The broken chains can’t be mended.' : 'It has set again, in its new shape. You could heat it and reshape it once more.'; else if (T < 300 && ht.burnt) ht.say = 'It is ruined. The broken chains can’t be mended.';
      }
      if (d.pull && ht.T === 20) { ht.pt = 0; ht.say = M.PULL[ht.links].text; (ht.log[ht.links] = ht.log[ht.links] || {}).pull = true; }
      if (d.q) ht.q = d.q;
      if (d.again) { ht.log = {}; ht.q = null; fresh('none'); }
    },
  };

  // ---- 3. Predict and test -----------------------------------------------------------------
  const deg = (T, x) => { if (G.on('numbers')) text(`${Math.round(T)} °C`, x || 880, 90, 28, '#fff', 'center', 800); };
  const rounds = [
    { title: 'Melt it, then cool it', intro: 'This plastic has no cross-links. It will be heated until it melts, then left to cool back to 20 °C.', ask: 'what will it be like at the end?', go: 'Heat, then cool', secs: 9,
      options: [['liquid', 'Still runny'], ['solid', 'Solid again, in a new shape'], ['back', 'Solid, and back in its old shape']], right: 'solid',
      draw(g, s) { const p = s.p, T = p < 0.5 ? 20 + 130 * c01(p * 2.6) : 150 - 130 * c01((p - 0.55) * 2.6); bench(); hotplate(500, 860, 500, p < 0.5 && s.on ? T : 20); plastic({ x: 500, y: 498, w: 470, links: 'none', T, melt: c01((p - 0.22) * 4), clock: s.clock }); deg(T); },
      saw: 'It melted into a puddle, then set as a solid puddle.',
      why: [['new', 'Cooling made new cross-links', 'No white links appeared. Look again.'], ['slow', 'The cool chains wriggle less and hold on to their new neighbours'], ['short', 'The chains broke into short pieces', 'They are the same length as before. Melting only separates chains from each other.']], whyRight: 'slow',
      because: 'The chains slid to new places, then stopped moving. Nothing was broken and nothing new was joined, so you can do it again. This is how <b>thermoplastics</b> are moulded and recycled.' },
    { title: 'Two plastics on a hotplate', intro: 'Two blocks of plastic are heated to 150 °C. The left one is a thermoplastic. The right one is a thermosetting plastic.', ask: 'which will keep its shape?', go: 'Heat both', secs: 7,
      options: [['left', 'The thermoplastic (left)'], ['right', 'The thermosetting plastic (right)'], ['none', 'Neither. All plastic melts']], right: 'right',
      draw(g, s) { const T = 20 + 130 * c01(s.p * 1.8); bench(); [[260, 'none', 'thermoplastic'], [740, 'many', 'thermosetting plastic']].forEach(([x, l, n]) => { hotplate(x, 440, 500, T); plastic({ x, y: 498, w: 300, beads: 18, links: l, T, melt: l === 'none' ? c01((s.p - 0.4) * 2.2) : 0, clock: s.clock }); if (G.on('labels')) text(n, x, 604, 22, PALE); }); deg(T, 500); },
      saw: 'The thermoplastic slumped and flowed. The thermosetting plastic kept its shape.',
      why: [['long', 'Its chains are longer', 'The chains are the same length in both.'], ['cool', 'It stayed cooler', 'Both were at 150 °C. Watch the chains: both are wriggling.'], ['cross', 'Cross-links stop its chains sliding past each other']], whyRight: 'cross',
      because: 'Its chains wriggle too, but each one is tied to its neighbours. If you keep heating, it won’t melt. In the end the chains themselves break and it chars.' },
    { title: 'Stretch and let go', intro: 'Both strips are pulled to one and a half times their length, then let go. The top one has no cross-links. The bottom one has a few.', ask: 'which will spring back?', go: 'Pull and let go', secs: 8,
      options: [['few', 'The one with a few cross-links'], ['none', 'The one with no cross-links'], ['both', 'Both of them']], right: 'few',
      draw(g, s) { const p = s.p, u = ease(c01(p * 2.4)), b = ease(c01((p - 0.6) * 4)); bench(); plastic({ x: 500, y: 290, w: 430, h: 150, links: 'none', T: 20, pull: 0.55 * u, slid: u, clock: s.clock }); plastic({ x: 500, y: 530, w: 430, h: 150, links: 'few', T: 20, pull: u * (1 - b), clock: s.clock }); if (s.on && p < 0.58) [220, 460].forEach(y => { D.arrow(G, 130, y, 60, y, GOLD, 8); D.arrow(G, 870, y, 940, y, GOLD, 8); }); if (G.on('labels')) { text('no cross-links', 500, 106, 20, PALE); text('a few cross-links', 500, 346, 20, PALE); } },
      saw: 'The one with a few cross-links sprang back. The other stayed stretched, with its chains pulled out of line.',
      why: [['weight', 'It is lighter', 'Mass doesn’t pull it back. Look at what joins the chains.'], ['pull', 'The cross-links hold the chains together, so they return to where they were'], ['strong', 'Its chains can’t move at all', 'They did move. They straightened out, then coiled up again.']], whyRight: 'pull',
      because: 'The chains can uncoil but they can’t slide away from each other. That is how <b>rubber</b> works. Natural rubber has almost no cross-links and goes sticky in the heat. Heating it with sulfur adds a few, which makes it good for tyres. The process is called vulcanising.' },
    { title: 'Long chains, short chains', intro: 'Here are two thermoplastics made from the same monomer. The left one has short chains, like candle wax. The right one has long chains, like a milk bottle.', ask: 'which will be harder to pull apart?', go: 'Pull both', secs: 6,
      options: [['short', 'Short chains'], ['long', 'Long chains'], ['same', 'The same. They are made of the same stuff']], right: 'long',
      draw(g, s) { bench(); const u = ease(c01(s.p * 1.6)); for (let c = 0; c < 8; c++) for (let k = 0; k < 4; k++) { const sideR = k > 1.5 + Math.sin(c * 2) * 0.4 ? 1 : -1, x0 = 90 + k * 92 + (c % 2) * 34 + sideR * u * 34, y0 = 270 + c * 28, pts = []; for (let i = 0; i < 6; i++) pts.push([x0 + i * 13, y0 + Math.sin(i + c + k + s.clock * 1.4) * 5]); G.ctx.lineCap = 'round'; line(pts, HUES[(c + k * 3) % 7], 8); G.ctx.lineCap = 'butt'; } plastic({ x: 740, y: 490, w: 370, h: 225, chains: 8, beads: 22, links: 'none', T: 20, pull: 0.16 * u, clock: s.clock });
        [270, 740].forEach(x => { if (s.on || s.over) { D.arrow(G, x - 60, 170, x - 150, 170, GOLD, 7); D.arrow(G, x + 60, 170, x + 150, 170, GOLD, 7); } }); if (G.on('labels')) { text(s.over ? 'crumbles' : 'short chains', 270, 604, 22, PALE); text(s.over ? 'holds together' : 'long chains', 740, 604, 22, PALE); } },
      saw: 'The short chains came apart easily. The long chains stretched a little and held on.',
      why: [['touch', 'Long chains touch and tangle with each other in many more places'], ['atoms', 'Long chains have stronger atoms', 'The atoms are exactly the same: carbon and hydrogen.'], ['cross', 'Long chains have cross-links', 'There are no white links in either one.']], whyRight: 'touch',
      because: 'Each contact is weak, but thousands of them add up. It is easy to pull apart short pasta and hard to pull apart a tangle of long spaghetti.' },
  ];

  // ---- 4. Choose the plastic ---------------------------------------------------------------
  const K = { none: 'Thermoplastic: no cross-links', few: 'Rubber: a few cross-links', many: 'Thermosetting plastic: many cross-links' };
  const use = (what, how) => (g, s) => {
    const l = s.pick || null, p = c01(s.t / 2.5), T = how === 'hot' && l ? 20 + 130 * c01(p * 1.5) : how === 'mould' && l ? 150 : 20; bench(); if (how !== 'stretch') hotplate(500, 860, 500, T);
    if (l) plastic({ x: 500, y: 498, w: 470, links: l, T, melt: how !== 'stretch' && l === 'none' ? c01(p * 1.6 - 0.4) : 0, pull: how === 'stretch' ? (l === 'few' ? Math.abs(Math.sin(s.t * 1.2)) * 0.8 : l === 'none' ? 0.55 * p : 0.05) : 0, slid: how === 'stretch' && l === 'none' ? p : 0, snap: how === 'stretch' && l === 'many' ? c01(p * 2 - 0.8) : 0, clock: s.clock });
    else text('Choose a plastic to test it', 500, 330, 24, PALE); text(what, 500, 80, 24, '#fff', 'center', 700); if (l && G.on('labels')) text(s.ok ? 'suits the job' : 'not right for this job', 500, 600, 24, s.ok ? GOOD : RED, 'center', 800);
  };
  const opts = (none, few, many, right) => [[K.none, none, right === 'none', 'none'], [K.few, few, right === 'few', 'few'], [K.many, many, right === 'many', 'many']];
  const jobs = [
    { title: 'A saucepan handle', story: 'It sits next to a hot stove, holds a heavy pan, and must never go soft.', ask: 'Which plastic would you use?', options: opts('Its chains slide when they get hot. The handle would sag and drop the pan.', 'It wouldn’t melt, but it would be floppy. You need something stiff.', '<b>Structure:</b> many cross-links. <b>Property:</b> hard, and doesn’t melt. <b>Use:</b> a safe handle.', 'many'), draw: use('Test: put it near a hot stove', 'hot') },
    { title: 'A drink bottle', story: 'The factory needs to melt pellets and blow them into a bottle shape. After use, the bottles should be melted and made into something new.', ask: 'Which plastic would you use?', options: opts('<b>Structure:</b> separate chains. <b>Property:</b> melts when heated and sets when cooled. <b>Use:</b> easy to mould and recycle. Most bottles are PET, code 1.', 'It won’t melt, so you can’t blow it into shape.', 'Once it is set, it can never be melted again. You couldn’t remould or recycle it.', 'none'), draw: use('Test: melt it and shape it', 'mould') },
    { title: 'A car tyre', story: 'It must squash and stretch hundreds of times a minute and always spring back.', ask: 'Which plastic would you use?', options: opts('It would stay stretched. After one bump the tyre would be out of shape.', '<b>Structure:</b> a few cross-links. <b>Property:</b> stretches and springs back. <b>Use:</b> a tyre that grips and bounces. This is vulcanised rubber.', 'It is too stiff. It would crack at the first pothole.', 'few'), draw: use('Test: stretch it again and again', 'stretch') },
    { title: 'A power point', story: 'The cover on the wall has wires behind it. If a wire overheats, the cover must not melt and leave the wires bare.', ask: 'Which plastic would you use?', options: opts('If a wire overheated, the cover would melt away from it.', 'It wouldn’t melt, but a rubbery cover wouldn’t hold the plug firmly.', '<b>Structure:</b> many cross-links. <b>Property:</b> stays solid when hot, and no plastic conducts electricity. <b>Use:</b> a safe cover.', 'many'), draw: use('Test: overheat the wire behind it', 'hot') },
  ];

  G.start({ modes: {
    start: window.Lesson.tab(intro, ['Build a chain', 'data-mode="build"']), build: buildMode, heat: heatMode,
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested four ideas about plastics', 'Ask two questions about any plastic. How long are the chains? What is holding them to each other?'], next: ['Next: choose the plastic', 'choose'] }),
    choose: P.cases({ title: 'Choose the plastic', word: 'Job', list: jobs, done: ['four jobs matched', 'You used the same chain of reasoning each time: structure, then property, then use.'] }),
  } });
})();
