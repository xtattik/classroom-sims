// Atom and Crystal Lab: the page. Walkthrough, build atoms, move electrons, grow lattices, crystal shapes,
// then the Stage 6 extension: sub-shell shapes and filling order.
(function () {
  'use strict';
  const M = window.AtomModel, D = window.AtomDraw, G = window.Stage, L = window.AtomLessons, P = window.Poe;
  const { text, line, box } = G;
  const tag = (x, y, t, c, w) => { box(x - (w || 260) / 2, y - 17, w || 260, 34, 9, 'rgba(8,18,30,.85)'); text(t, x, y, 18, c || '#eef6fb', 'center', 750); };
  const chips = (name, value, list) => P.chips(name, value, list);

  // ---- 1. build an atom ---------------------------------------------------------------------
  const TARGETS = [3, 8, 11, 17, 13, 20];
  const bd = { n: 0, at: [0, 0, 0, 0], msg: null, ok: false, done: false };
  const bdSet = n => Object.assign(bd, { n, at: [0, 0, 0, 0], msg: null, ok: false });
  const total = () => bd.at.reduce((a, b) => a + b, 0);
  const BIG = 1.8;
  const ordinal = ['1st', '2nd', '3rd', '4th'];
  function bdAdd(i, k) {
    if (bd.ok) return;
    const v = bd.at[i] + k;
    if (v >= 0 && v <= 10 && (k < 0 || total() < M.element(TARGETS[bd.n]).z)) { bd.at[i] = v; bd.msg = null; }
  }
  function bdCheck() {
    const z = TARGETS[bd.n], want = M.shells(z);
    const over = bd.at.findIndex((v, i) => v > M.CAP[i]);
    if (total() < z) bd.msg = ['bad', `You have placed ${total()} of ${z} electrons. A neutral atom needs as many electrons as protons.`];
    else if (over >= 0) bd.msg = ['bad', `Up to element 20, the ${ordinal[over]} shell takes no more than ${M.CAP[over]}, and you put ${bd.at[over]} in it.`];
    else if (bd.at.some((v, i) => v !== (want[i] || 0))) bd.msg = ['bad', 'Right number, but an inner shell still has an empty seat. Electrons fill the closest shells first.'];
    else bd.ok = true;
  }
  function advice(z) {
    const s = M.shells(z), out = s[s.length - 1];
    if (M.full(s)) return 'Its outer shell is “full” (stable), so it hardly reacts.';
    if (out <= 3) return `It has ${out} electron${out > 1 ? 's' : ''} in its outer shell. It is easiest to <b>lose</b> ${out > 1 ? 'them' : 'it'}, leaving a ${out}+ ion.`;
    if (out >= 5) return `Its outer shell has ${out}, so it needs ${8 - out} more. It can <b>gain</b> ${8 - out} to make a ${8 - out}− ion, or share.`;
    return 'With 4 outer electrons it usually <b>shares</b> electrons instead.';
  }
  const build = {
    draw() {
      const e = M.element(TARGETS[bd.n]);
      const c = G.ctx; c.save(); c.translate(440, 330); c.scale(BIG, BIG); D.atom(0, 0, bd.at, { z: e.z, sym: e.sym, minShells: 4, slots: M.CAP }); c.restore();
      text(`Build a ${e.name.toLowerCase()} atom`, 500, 34, 28, '#ffd166', 'center', 800);
      if (G.on('numbers')) tag(500, 610, `${total()} of ${e.z} electrons placed: ${bd.at.filter((v, i) => v || bd.at.slice(i).some(x => x)).join(', ') || 'none'}`, '#eef6fb', 420);
      if (G.on('labels')) [0, 1, 2, 3].forEach(i => { const y = 150 + (3 - i) * 46, r = D.rad(i) * BIG, dy = Math.max(-r * 0.9, y - 330), x = 440 + Math.sqrt(r * r - dy * dy); line([[x, 330 + dy], [700, y], [730, y]], '#56708a', 1.5); text(`shell ${i + 1}`, 738, y, 17, '#cfe3ef', 'left', 700); });
    },
    press(x, y) { const d = Math.hypot(x - 440, y - 330) / BIG, i = [0, 1, 2, 3].find(k => Math.abs(d - D.rad(k)) < 11); if (i !== undefined) bdAdd(i, 1); },
    side() {
      if (bd.done) return '<h2>Build an atom</h2>' + G.finished('you built six atoms', 'The outer shell decides what an atom does next. Now move some electrons and see.') + P.row(P.btn('data-mode="transfer"', 'Next: move electrons'));
      const e = M.element(TARGETS[bd.n]);
      let h = `<p class="small muted">Atom ${bd.n + 1} of ${TARGETS.length}</p><h2>${e.name}: atomic number ${e.z}</h2><p class="small">Put its electrons into shells. Use the buttons, or click a ring on the picture. Then check.</p>`;
      h += `<table class="t"><tr><th>Shell</th><th>Electrons</th><th></th></tr>${bd.at.map((v, i) => `<tr><td>${ordinal[i]} (${i < 2 ? 'holds' : 'takes'} ${M.CAP[i]}${i < 2 ? '' : ' for now'})</td><td><b>${v}</b></td><td><button type="button" class="chip" data-less="${i}" aria-label="Remove from shell ${i + 1}">−</button> <button type="button" class="chip" data-more="${i}" aria-label="Add to shell ${i + 1}">+</button></td></tr>`).join('')}</table>`;
      if (!bd.ok) h += P.row(P.btn('data-check="1"', 'Check my atom'), P.btn('data-clear="1"', 'Clear', true));
      if (bd.msg && !bd.ok) h += P.fb(...bd.msg);
      if (bd.ok) h += P.fb('good', `${e.name} is <b>${M.shells(e.z).join(', ')}</b>. ${advice(e.z)}`) + P.row(P.btn('data-next="1"', bd.n < TARGETS.length - 1 ? 'Next atom' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.more !== undefined) bdAdd(+d.more, 1);
      if (d.less !== undefined) bdAdd(+d.less, -1);
      if (d.clear) bdSet(bd.n);
      if (d.check) bdCheck();
      if (d.next) { if (bd.n < TARGETS.length - 1) bdSet(bd.n + 1); else bd.done = true; }
      if (d.again) { bd.done = false; bdSet(0); }
    },
  };

  // ---- 2. move electrons --------------------------------------------------------------------
  const tr = { key: 'NaCl', bench: M.newBench(), fly: null, joined: 0, made: {}, note: '' };
  const trSet = key => Object.assign(tr, { key, bench: M.newBench(), fly: null, joined: 0, note: '' });
  const pair = () => M.PAIRS[tr.key];
  const ordered = () => tr.bench.map((a, i) => ({ a, i })).sort((u, v) => {
    // Put the two of a kind on the outside, so each metal sits next to a non-metal.
    const rank = o => (tr.bench.filter(b => b.metal === o.a.metal).length === 2 ? (tr.bench.filter(b => b.metal === o.a.metal).indexOf(o.a) ? 2 : 0) : 1);
    return tr.bench.length === 2 ? u.i - v.i : rank(u) - rank(v);
  });
  function places() {
    const n = tr.bench.length, gap = (n === 2 ? 400 : 312) - tr.joined * (n === 2 ? 150 : 82), out = [];
    ordered().forEach((o, k) => { out[o.i] = [500 + (k - (n - 1) / 2) * gap, 310]; });
    return out;
  }
  function view(a, i) {
    const p = pair(), e = M.bySym(a.metal ? p.metal : p.non), base = M.shells(e.z), c = base.slice();
    const flying = tr.fly && (tr.fly.from === i || tr.fly.to === i);
    const moved = a.moved - (flying && tr.fly.to === i ? 1 : 0);
    c[c.length - 1] += a.metal ? -moved : moved;
    return { e, c, moved };
  }
  function trDraw(dt) {
    const p = pair(), done = M.status(p, tr.bench) === 'done' && !tr.fly;
    if (tr.fly) { tr.fly.t += dt / 1.4; if (tr.fly.t >= 1) { tr.fly = null; if (M.status(p, tr.bench) === 'done') tr.made[tr.key] = true; G.render(); } }
    if (done && tr.joined < 1) tr.joined = Math.min(1, tr.joined + dt / 2.5);
    const at = places();
    tr.bench.forEach((a, i) => {
      const { e, c, moved } = view(a, i), outer = c.length - 1;
      const slots = []; if (!a.metal) slots[outer] = 8;
      D.atom(at[i][0], at[i][1], c, { z: e.z, sym: e.sym, slots, given: a.metal ? 0 : moved });
      const charge = a.metal ? moved : -moved, ion = charge ? (Math.abs(charge) > 1 ? Math.abs(charge) : '') + (charge > 0 ? '+' : '−') : '';
      if (G.on('labels')) tag(at[i][0], 480, charge ? `${e.sym} ion, ${ion}` : `${e.name.toLowerCase()} atom`, charge > 0 ? D.POS : charge < 0 ? D.NEG : '#eef6fb', tr.bench.length > 2 ? 190 : 230);
      if (G.on('numbers')) text(`${e.z} positive, ${e.z - charge} negative`, at[i][0], 515, 15, '#cfe3ef');
    });
    if (tr.fly) {
      const u = tr.fly.t, f = view(tr.bench[tr.fly.from], tr.fly.from), from = at[tr.fly.from], to = at[tr.fly.to];
      const a = [from[0], from[1] - D.rad(f.e.z > 18 ? 3 : f.c.length - 1)], b = [to[0], to[1] - D.rad(M.shells(M.bySym(p.non).z).length - 1)];
      const e = u * u * (3 - 2 * u), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 90;
      G.dot(x, y, 9, D.GIVEN); text('electron', x, y - 22, 15, D.GIVEN, 'center', 800);
    }
    if (done && tr.joined > 0.3) tag(500, 90, 'opposite charges attract', '#ffd166', 300);
    text(`Make ${p.name}`, 500, 34, 28, '#ffd166', 'center', 800);
    if (done && tr.joined >= 1) text(`ratio of ions  ${p.metal} : ${p.non}  =  ${p.m} : ${p.n}`, 500, 580, 24, '#eef6fb', 'center', 800);
  }
  function move() { if (tr.fly || M.status(pair(), tr.bench) !== 'move') return; const m = M.transfer(pair(), tr.bench); tr.fly = { ...m, t: 0 }; }
  const transfer = {
    draw: trDraw,
    press(x, y) { const at = places(); if (tr.bench.some((a, i) => a.metal && Math.hypot(x - at[i][0], y - at[i][1]) < 110)) move(); },
    side() {
      const p = pair(), s = M.status(p, tr.bench), all = Object.keys(M.PAIRS).every(k => tr.made[k]);
      const m = M.bySym(p.metal), n = M.bySym(p.non);
      let h = `<h2>Move electrons</h2><p class="small">Give every atom a stable (“full”) outer shell. Electrons only move <b>from the metal to the non-metal</b>. Click the metal atom or use the button.</p>`;
      h += chips('pair', tr.key, Object.keys(M.PAIRS).map(k => [k, (tr.made[k] ? '✓ ' : '') + G.sub(k)]));
      h += `<p><b>${m.name}</b> (${M.shells(m.z).join(', ')}) and <b>${n.name.toLowerCase()}</b> (${M.shells(n.z).join(', ')})</p>`;
      if (tr.fly) h += '<p><b>Watch the electron…</b></p>';
      else if (s === 'move') h += P.row(P.btn('data-move="1"', 'Move one electron'));
      else if (s === 'needNon') h += P.fb('info', `The ${n.name.toLowerCase()} is full, but ${m.name.toLowerCase()} still has an outer electron to give. What do you need?`) + P.row(P.btn('data-add="non"', `Add another ${n.name.toLowerCase()}`), P.btn('data-add="metal"', `Add another ${m.name.toLowerCase()}`, true));
      else if (s === 'needMetal') h += P.fb('info', `The ${m.name.toLowerCase()} has nothing left to give, but ${n.name.toLowerCase()} still has an empty seat. What do you need?`) + P.row(P.btn('data-add="metal"', `Add another ${m.name.toLowerCase()}`), P.btn('data-add="non"', `Add another ${n.name.toLowerCase()}`, true));
      else {
        h += P.fb('good', `Every outer shell is now stable. The ions have opposite charges and attract: <b>${G.sub(tr.key)}</b>, ${p.name} (${p.use}). The total charge is zero.`);
        h += `<p class="small"><b>But this is not a molecule.</b> Each ion still pulls on any other opposite ion that comes near, so billions of them stack together.</p>${P.row(P.btn(`data-grow="${tr.key}"`, 'Grow it into a crystal'))}`;
      }
      if (tr.note) h += P.fb('bad', tr.note);
      h += P.row(P.btn('data-reset="1"', 'Start this one again', true));
      if (all && !tr.fly) h += G.finished('you made all five compounds', 'The formula is just the ratio of ions that makes the charges cancel. Next, <b>Grow a crystal</b>.') + P.row(P.btn('data-mode="lattice"', 'Next: grow a crystal'));
      return h;
    },
    click(d) {
      if (d.pair) trSet(d.pair);
      else if (d.move) move();
      else if (d.add) {
        const want = M.status(pair(), tr.bench) === 'needMetal' ? 'metal' : 'non';
        if (d.add === want) { tr.bench.push({ metal: want === 'metal', moved: 0 }); tr.note = ''; }
        else tr.note = 'That one would not help. Which kind of atom still needs a partner?';
      } else if (d.grow) { lt.key = d.grow; ltReset(); document.querySelector('nav.tabs button[data-mode="lattice"]').click(); }
      else if (d.reset) trSet(tr.key);
      else if (d.again) { tr.made = {}; trSet('NaCl'); }
    },
  };

  // ---- dragging to turn 3D pictures ---------------------------------------------------------
  const cam = { yaw: 0.6, pitch: -0.45, spin: true };
  let drag = null, dragged = false;
  const cv = document.getElementById('stage');
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; dragged = false; });
  window.addEventListener('pointerup', () => { drag = null; });
  window.addEventListener('pointermove', e => {
    if (!drag || !G.started) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    if (Math.abs(dx) + Math.abs(dy) > 2) dragged = true;
    cam.yaw += dx * 0.008; cam.pitch = Math.max(-1.5, Math.min(1.5, cam.pitch - dy * 0.008)); drag = [e.clientX, e.clientY];
  });
  const spin = dt => { if (cam.spin && !drag) cam.yaw += dt * 0.18; };
  const spinBtn = () => P.btn('data-spin="1"', cam.spin ? 'Stop turning' : 'Turn slowly', true);

  // ---- 3. grow a crystal --------------------------------------------------------------------
  const lt = { key: 'NaCl', size: 1, pick: -1, out: false, cache: {}, seen: {} };
  let ions = null;
  function ltReset() { Object.assign(lt, { size: 1, pick: -1, out: false, cache: {} }); ions = null; }
  const getIons = () => ions || (ions = M.LATTICES[lt.key].make(lt.size));
  function pickIon(type) {
    const list = getIons(), mid = ['x', 'y', 'z'].map(k => list.reduce((t, i) => t + i[k], 0) / list.length);
    let best = -1, score = -Infinity;
    list.forEach((a, i) => { if (a.t !== type) return; const s = M.neighbours(list, i).length * 100 - Math.hypot(a.x - mid[0], a.y - mid[1], a.z - mid[2]); if (s > score) { score = s; best = i; } });
    lt.pick = best;
  }
  const lattice = {
    draw(dt) {
      const l = M.LATTICES[lt.key]; spin(dt);
      if (lt.out) {
        D.crystal(l.shape, 500, 330, 125, cam.yaw, cam.pitch);
        text(`Zoomed right out: ${l.crystal}`, 500, 560, 22, '#eef6fb', 'center', 750);
        text('billions of billions of ions, stacked in the same pattern', 500, 595, 18, '#9fb4c6');
      } else {
        const list = getIons();
        D.lattice(list, { key: lt.key, x: 500, y: 330, size: 500, yaw: cam.yaw, pitch: cam.pitch, links: G.on('links'), labels: G.on('labels'), pick: lt.pick, near: lt.pick >= 0 ? M.neighbours(list, lt.pick) : [], cache: lt.cache });
        if (lt.pick >= 0 && G.on('numbers')) { const n = M.neighbours(list, lt.pick).length, a = list[lt.pick]; tag(500, 590, `this ${a.t === 'p' ? l.plus : l.minus} touches ${n} ${a.t === 'p' ? l.minus : l.plus}`, '#ffd166', 340); }
        else if (G.on('numbers')) tag(500, 590, `ratio  ${l.plus} : ${l.minus}  =  ${l.p} : ${l.m}`, '#eef6fb', 320);
      }
      text(`${l.name[0].toUpperCase() + l.name.slice(1)} crystal lattice`, 500, 34, 28, '#ffd166', 'center', 800);
    },
    side() {
      const l = M.LATTICES[lt.key];
      let h = `<h2>Grow a crystal</h2><p class="small">Drag the picture to turn it. Grow the lattice, look at one ion’s neighbours, then zoom right out.</p>`;
      h += chips('lat', lt.key, Object.keys(M.LATTICES).map(k => [k, G.sub(k)]));
      h += `<label class="slide">Size of the piece <output>${lt.size}</output><input id="size" type="range" min="1" max="${l.max}" value="${lt.size}"></label>`;
      h += P.row(P.btn('data-near="p"', `Neighbours of one ${l.plus}`, true), P.btn('data-near="m"', `Neighbours of one ${l.minus}`, true));
      h += P.row(P.btn('data-out="1"', lt.out ? 'Zoom back in to the ions' : 'Zoom right out to the crystal'), spinBtn());
      if (lt.pick >= 0) h += P.fb('info', `It does not have one partner. It attracts <b>all</b> its neighbours equally, and each of those is shared with other ions too. So there is no “${G.sub(lt.key)} molecule”: the formula only gives the <b>ratio</b>.`);
      h += `<div class="fb ${lt.out ? 'good' : 'info'}"><b>Ratio ${l.p} : ${l.m}.</b> ${l.note}</div>`;
      h += `<p class="small">Try them all and compare: which have the same pattern, and which are different?</p>`;
      const count = Object.keys(lt.seen).length, all = Object.keys(M.LATTICES).length;
      h += `<p class="small muted">Zoomed out on ${count} of ${all} crystals.</p>`;
      if (count === all) h += G.finished('you compared all seven lattices', 'The ratio of ions, their sizes and their charges decide the pattern, and the pattern shapes the crystal. Next, <b>Crystal shapes</b>.') + P.row(P.btn('data-mode="shapes"', 'Next: crystal shapes'));
      return h;
    },
    click(d) {
      if (d.lat) { lt.key = d.lat; ltReset(); }
      else if (d.near) { if (lt.size < 2) { lt.size = 2; ions = null; lt.cache = {}; } lt.out = false; if (lt.pick >= 0 && getIons()[lt.pick].t === d.near) lt.pick = -1; else pickIon(d.near); }
      else if (d.out) { lt.out = !lt.out; lt.pick = -1; if (lt.out) lt.seen[lt.key] = true; }
      else if (d.spin) cam.spin = !cam.spin;
      else if (d.again) { lt.seen = {}; ltReset(); }
    },
    input(el) { if (el.id !== 'size') return; lt.size = +el.value; lt.pick = -1; lt.out = false; lt.cache = {}; ions = null; el.parentNode.querySelector('output').textContent = el.value; },
  };

  // ---- 4. crystal shapes: predict and test --------------------------------------------------
  const dish = () => { box(230, 500, 540, 16, 6, '#dfeaf2'); };
  const show = (key, x, y, s, size) => D.lattice(M.LATTICES[key].make(size || 3), { key, x, y, size: s, yaw: 0.6, pitch: -0.45, links: true, labels: false, pick: -1, cache: {} });
  const rounds = [
    { title: 'Salty water left to dry', intro: 'A dish of salt water sits on a windowsill for a week until the water is gone.', ask: 'what will the salt crystals look like under a magnifier?', options: [['cube', 'Little cubes'], ['ball', 'Little balls'], ['needle', 'Long needles']], right: 'cube',
      draw(g, s) { box(230, 420, 540, 96, 8, `rgba(110,170,220,${0.7 * (1 - s.p)})`); dish(); [[330, 34], [450, 52], [590, 42], [690, 28]].forEach(([x, r], i) => { if (s.p > 0.15) D.crystal('cube', x, 490 - r * s.p, r * s.p, 0.5 + i, -0.5, '#dbeaf5'); }); },
      saw: 'Little cubes grew, some joined together.', whyAsk: 'why cubes?', why: [['pattern', 'The ions stack in a square pattern, and it repeats out to the faces'], ['dish', 'The dish shapes them', 'The dish is round. Where else could the square corners come from?'], ['cut', 'Each NaCl molecule is a tiny cube', 'There are no NaCl molecules. Think about the whole lattice.']], whyRight: 'pattern', because: 'The shape you can see comes from the pattern of ions you can’t.' },
    { title: 'Tap a salt crystal', intro: 'A blade is tapped gently on a large crystal of rock salt.', ask: 'how will it break?', options: [['flat', 'Into smaller blocks with flat faces'], ['shard', 'Into curved, random shards like glass'], ['bend', 'It bends like metal']], right: 'flat',
      draw(g, s) { dish(); const gap = 80 * Math.min(1, s.p * 2); D.crystal('cube', 500 - gap, 420, 75, 0.35, -0.4, '#dbeaf5'); D.crystal('cube', 500 + gap, 420, 75, 0.35, -0.4, '#dbeaf5'); box(494, 150 + 130 * Math.min(1, s.p * 3), 12, 130, 3, '#aab4bd'); },
      saw: 'It split cleanly into blocks with flat faces.', why: [['layers', 'A layer shifts, like charges line up and repel, and it splits along that flat layer'], ['soft', 'Salt is soft, like butter', 'Would something soft split so cleanly?'], ['glue', 'The molecules come unglued', 'There are no molecules. Think about layers of ions.']], whyRight: 'layers', because: 'That is also why ionic solids are brittle.' },
    { title: 'A different ratio', intro: 'Magnesium chloride has two Cl⁻ for every Mg²⁺. Salt has one Cl⁻ for every Na⁺.', ask: 'will magnesium chloride crystals look like salt crystals?', options: [['same', 'Yes, cubes'], ['diff', 'No, a different shape'], ['liquid', 'It can’t make crystals']], right: 'diff',
      draw(g, s) { show('NaCl', 270, 270, 260); show('MgCl2', 730, 270, 260, 2); tag(270, 120, 'NaCl lattice'); tag(730, 120, 'MgCl₂ lattice'); if (s.p > 0.05) { D.crystal('cube', 270, 490, 55 * s.p, 0.6, -0.45); D.crystal('flakes', 730, 490, 60 * s.p, 0.6, -0.45); } },
      saw: 'Salt made cubes. Magnesium chloride made thin flakes.', why: [['ratio', 'A 1 : 2 ratio needs a different pattern, here with gaps between layers'], ['colour', 'Chlorine changes colour', 'Colour would not change the shape.'], ['same', 'They were dried differently', 'Both were dried the same way. What differs is what is in them.']], whyRight: 'ratio', because: 'A different ratio of ions can’t stack the same way, so the crystal grows differently.' },
    { title: 'Same ratio, bigger ion', intro: 'Caesium chloride is 1 : 1, like salt. But a Cs⁺ ion is much bigger than a Na⁺ ion.', ask: 'will its ions stack in the same pattern as salt?', options: [['same', 'Yes, the ratio is the same'], ['diff', 'No, a different pattern']], right: 'diff',
      draw(g, s) { show('NaCl', 270, 340, 330); show('CsCl', 730, 340, 330, 2); tag(270, 150, 'NaCl: 6 neighbours'); tag(730, 150, s.over ? 'CsCl: 8 neighbours' : 'CsCl: ?'); if (!s.over) { box(580, 190, 300, 300, 20, `rgba(20,39,57,${1 - s.p})`); } },
      saw: 'Caesium chloride packs with 8 neighbours around each ion, not 6.', why: [['size', 'A bigger ion has room for more neighbours around it'], ['charge', 'Caesium has a bigger charge', 'Cs⁺ and Na⁺ are both 1+.'], ['random', 'Lattices are random', 'Every CsCl crystal has the same pattern, so it is not random.']], whyRight: 'size', because: 'Ratio matters, and so do the sizes of the ions.' },
    { title: 'Fast or slow', intro: 'One dish of salt water is dried quickly on a warm heater plate, another slowly on a shelf.', ask: 'which grows the bigger crystals?', options: [['fast', 'The fast one'], ['slow', 'The slow one'], ['same', 'No difference']], right: 'slow',
      draw(g, s) { [[300, 9, 16, 'dried fast'], [700, 3, 46, 'dried slowly']].forEach(([x, n, r, t]) => { box(x - 150, 480, 300, 14, 6, '#dfeaf2'); for (let i = 0; i < n; i++) if (s.p > 0.1) D.crystal('cube', x + (i - (n - 1) / 2) * (n > 3 ? 32 : 100), 468 - r * s.p, r * s.p, 0.5 + i, -0.5, '#dbeaf5'); tag(x, 530, t, '#eef6fb', 200); }); },
      saw: 'The slow dish had fewer, bigger crystals. Both were cubes.', why: [['time', 'Slowly arriving ions have time to join crystals that already exist'], ['more', 'The slow dish has more salt', 'Both started with the same salt water.'], ['shape', 'Heat turns cubes into other shapes', 'Both dishes grew cubes.']], whyRight: 'time', because: 'Growing conditions change the size (and sometimes which faces grow), but the lattice stays the same.' },
  ];
  const shapes = P.predict({ title: 'Crystal shapes', rounds, done: ['you tested five ideas about crystals', 'Ratio, ion size and charge set the lattice. The lattice and the growing conditions set the crystal you can see. The <b>Stage 6</b> tabs go further inside the atom.'], next: ['Extension: inside a shell', 'inside'] });

  // ---- 5. Stage 6: sub-shell shapes ---------------------------------------------------------
  const TYPES = {
    s: ['1 orbital, 2 electrons', 'A sphere: the electron is equally likely in any direction. Every shell has one.'],
    p: ['3 orbitals, 6 electrons', 'Dumbbells, one along each axis. They start in shell 2.'],
    d: ['5 orbitals, 10 electrons', 'Mostly four-leaf clovers, plus one dumbbell with a ring. They start in shell 3.'],
    f: ['7 orbitals, 14 electrons', 'Many-lobed and complex. They start in shell 4.'],
  };
  const QUIZ = [['p', 1], ['s', 0], ['f', 3], ['d', 0]];
  const sb = { type: 's', k: 0, quiz: -1, said: null, done: false };
  const sub6 = {
    draw(dt) {
      spin(dt);
      const [type, k] = sb.quiz >= 0 ? QUIZ[sb.quiz] : [sb.type, sb.k];
      D.orbital(type, k, 500, 340, 215, cam.yaw, cam.pitch);
      text(sb.quiz >= 0 ? 'Which type is this?' : `${D.ORBITALS[type][k][0]} orbital`, 500, 34, 28, '#ffd166', 'center', 800);
      if (G.on('labels') && sb.quiz < 0 && type !== 's') text('the two colours are the two phases of the electron wave, not charges', 500, 610, 16, '#9fb4c6');
    },
    side() {
      let h = '<p><span class="badge">Stage 6 extension</span></p><h2>Sub-shells and their shapes</h2>';
      if (sb.done) return h + G.finished('you can tell s, p, d and f apart', 'Next, see the order they fill up.') + P.row(P.btn('data-mode="fill"', 'Next: filling order'));
      if (sb.quiz >= 0) {
        h += `<p class="small">Question ${sb.quiz + 1} of ${QUIZ.length}. Turn the shape before you answer.</p>${chips('say', sb.said, ['s', 'p', 'd', 'f'].map(t => [t, t]))}`;
        if (sb.said) h += sb.said === QUIZ[sb.quiz][0] ? P.fb('good', `Yes, a ${sb.said} orbital.`) + P.row(P.btn('data-qnext="1"', sb.quiz < QUIZ.length - 1 ? 'Next' : 'Finish')) : P.fb('bad', 'Not that one. Count the lobes as you turn it.');
        return h + P.row(spinBtn());
      }
      h += `<p class="small">Shells are really made of <b>sub-shells</b>, called s, p, d and f. Each sub-shell is made of <b>orbitals</b>: regions where an electron is likely to be found (not a track it runs around). An orbital holds up to <b>2</b> electrons.</p>`;
      h += chips('type', sb.type, ['s', 'p', 'd', 'f'].map(t => [t, t]));
      if (D.ORBITALS[sb.type].length > 1) h += `<h3>Orbital</h3>${chips('orb', sb.k, D.ORBITALS[sb.type].map((o, i) => [i, o[0]]))}`;
      h += P.fb('info', `<b>${sb.type}: ${TYPES[sb.type][0]}.</b> ${TYPES[sb.type][1]}`);
      return h + P.row(P.btn('data-quiz="1"', 'Test me on the shapes'), spinBtn());
    },
    click(d) {
      if (d.type) { sb.type = d.type; sb.k = 0; }
      else if (d.orb !== undefined) sb.k = +d.orb;
      else if (d.quiz) { sb.quiz = 0; sb.said = null; }
      else if (d.say) sb.said = d.say;
      else if (d.qnext) { sb.said = null; if (sb.quiz < QUIZ.length - 1) sb.quiz++; else { sb.done = true; sb.quiz = -1; } }
      else if (d.spin) cam.spin = !cam.spin;
      else if (d.again) { sb.done = false; sb.quiz = -1; }
    },
  };

  // ---- 6. Stage 6: filling order ------------------------------------------------------------
  const PICKS = [6, 8, 11, 20, 26, 24, 29];
  const fl = { z: 6, filled: {}, msg: null, made: {} };
  const flSet = z => Object.assign(fl, { z, filled: {}, msg: null });
  const placed = () => Object.values(fl.filled).reduce((a, b) => a + b, 0);
  const SHOWN = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p'];
  const Y = { '1s': 570, '2s': 500, '2p': 438, '3s': 368, '3p': 306, '4s': 240, '3d': 180, '4p': 118 };
  const COL = { s: 160, p: 320, d: 540 };
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const config = subs => Object.entries(subs).sort((a, b) => a[0][0] - b[0][0] || 'spdf'.indexOf(a[0][1]) - 'spdf'.indexOf(b[0][1])).map(([s, k]) => s + sup(k)).join(' ');
  function add(s) {
    if (placed() >= fl.z) return;
    const next = M.nextSub(fl.filled);
    if ((fl.filled[s] || 0) >= M.SIZE[s[1]]) fl.msg = `${s} is already full: it has ${M.SIZE[s[1]] / 2} orbital${s[1] === 's' ? '' : 's'} with 2 electrons each.`;
    else if (s !== next) fl.msg = s === '3d' && next === '4s' ? 'Close. 4s is slightly lower in energy than 3d, so 4s fills first.' : 'There is a lower-energy sub-shell with space. Electrons fill from the bottom of the ladder up.';
    else { fl.filled[s] = (fl.filled[s] || 0) + Math.min(M.SIZE[s[1]] - (fl.filled[s] || 0), fl.z - placed()); fl.msg = null; if (placed() === fl.z) fl.made[fl.z] = true; }
  }
  const finalSubs = () => (placed() === fl.z ? M.subshells(fl.z) : fl.filled);
  const fill = {
    draw() {
      const e = M.element(fl.z), subs = finalSubs();
      text(`Fill ${e.name.toLowerCase()}: ${fl.z} electrons`, 500, 34, 28, '#ffd166', 'center', 800);
      line([[70, 600], [70, 90]], '#9fb4c6', 2); line([[62, 104], [70, 90], [78, 104]], '#9fb4c6', 2); text('energy', 70, 72, 15, '#9fb4c6');
      SHOWN.forEach(s => {
        const n = M.SIZE[s[1]] / 2, x0 = COL[s[1]], y = Y[s];
        text(s, x0 - 34, y, 20, '#eef6fb', 'center', 800);
        M.boxes(s, subs[s] || 0).forEach((k, i) => {
          const x = x0 + i * 52; box(x, y - 24, 46, 48, 6, k ? '#2f6f8f' : '#24384c');
          if (k) text('↑', x + (k === 2 ? 15 : 23), y, 30, '#ffd166', 'center', 800);
          if (k === 2) text('↓', x + 31, y, 30, '#ffd166', 'center', 800);
        });
        if (G.on('numbers') && subs[s]) text(`${subs[s]} of ${n * 2}`, x0 + n * 52 + 30, y, 15, '#cfe3ef');
      });
      if (G.on('labels')) { text('↑↓ in one box: a pair with opposite spins', 780, 570, 16, '#9fb4c6'); }
    },
    press(x, y) { const s = SHOWN.find(k => Math.abs(y - Y[k]) < 26 && x > COL[k[1]] - 50 && x < COL[k[1]] + M.SIZE[k[1]] / 2 * 52); if (s) add(s); },
    side() {
      const e = M.element(fl.z), done = placed() === fl.z, all = PICKS.every(z => fl.made[z]);
      let h = '<p><span class="badge">Stage 6 extension</span></p><h2>Filling order</h2><p class="small">Electrons go into the <b>lowest energy</b> sub-shell with space. Choose the sub-shell that fills next (click it here or on the ladder).</p>';
      h += chips('el', fl.z, PICKS.map(z => [z, (fl.made[z] ? '✓ ' : '') + M.element(z).sym]));
      h += `<p><b>${e.name}</b>: ${placed()} of ${fl.z} electrons placed. <b>${config(finalSubs())}</b></p>`;
      if (!done) h += chips('sub', null, SHOWN.map(s => [s, s]));
      if (fl.msg && !done) h += P.fb('bad', fl.msg);
      if (done) {
        if (fl.z === 24 || fl.z === 29) h += P.fb('info', `<b>An exception.</b> You might expect 4s² 3d${sup(fl.z === 24 ? 4 : 9)}. Instead one 4s electron moves to 3d, because a ${fl.z === 24 ? 'half-filled' : 'completely filled'} 3d sub-shell is a little more stable.`);
        h += P.fb('good', `By whole shells that is <b>${M.shellCounts(M.subshells(fl.z)).join(', ')}</b>.${fl.z > 20 ? ' The 3rd shell can hold up to 18, so “2, 8, 8” was a simpler model that works up to element 20.' : ' The same answer as your Stage 5 shells, with more detail.'}`);
      }
      h += `<details class="rules"><summary>The three rules</summary><ol class="small"><li><b>Lowest energy first</b> (the Aufbau principle): 1s 2s 2p 3s 3p 4s 3d 4p…</li><li><b>Two per orbital</b>, with opposite spins (Pauli exclusion principle).</li><li><b>One each before pairing</b> in a sub-shell (Hund’s rule): like strangers taking empty seats on a bus.</li></ol></details>`;
      h += P.row(P.btn('data-clear="1"', 'Empty the boxes', true));
      if (all) h += G.finished('you filled all seven atoms', 'The periodic table’s blocks are named after the sub-shell being filled: s, p, d and f.');
      return h;
    },
    click(d) {
      if (d.el) flSet(+d.el);
      else if (d.sub) add(d.sub);
      else if (d.clear) flSet(fl.z);
      else if (d.again) { fl.made = {}; flSet(6); }
    },
  };

  G.start({ modes: { start: window.Lesson.tab(L.intro, ['Start building atoms', 'data-mode="build"']), build, transfer, lattice, shapes, inside: window.Lesson.tab(L.inside, ['Next: the shapes of orbitals', 'data-mode="sub"']), sub: sub6, fill } });
})();
