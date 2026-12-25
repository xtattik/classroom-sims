// Elements, Compounds and Mixtures Lab: pictures. Joined atoms overlap and have a pale bar across the join.
// Lab gear (glass, bench, labels) comes from ../states-lab/draw.js.
(function (root) {
  'use strict';
  const M = root.ElementsModel, S = root.Stage, D = root.StatesDraw, TAU = Math.PI * 2, { ease, clamp, rnd, chip } = D;
  const mix = (a, b, t) => a + (b - a) * t, c = () => S.ctx;

  const sprites = {};
  function sprite(col) {
    if (sprites[col]) return sprites[col]; const s = document.createElement('canvas'), R = 64; s.width = s.height = R * 2; const g = s.getContext('2d'), f = g.createRadialGradient(R * 0.68, R * 0.6, 4, R, R, R);
    f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(0.35, 'rgba(255,255,255,.08)'); f.addColorStop(0.75, 'rgba(0,0,0,.04)'); f.addColorStop(1, 'rgba(0,0,0,.42)'); g.beginPath(); g.arc(R, R, R - 1, 0, TAU); g.fillStyle = col; g.fill(); g.fillStyle = f; g.fill(); return (sprites[col] = s);
  }
  function atom(el, x, y, k, fade) {
    const e = M.EL[el], r = e.r * k; c().globalAlpha = fade === undefined || fade === 'bare' ? 1 : fade; const R = r + 0.5; c().drawImage(sprite(e.col), x - R, y - R, 2 * R, 2 * R);
    c().globalAlpha = 1; if (fade !== 'bare') symbol(el, x, y, k, fade);
  }
  function symbol(el, x, y, k, fade) { const e = M.EL[el], r = e.r * k; if (r <= 8) return; c().globalAlpha = fade === undefined ? 1 : fade; S.text(el, x, y + 0.5, Math.max(9, r * (el.length > 1 ? 0.88 : 1.02)), e.ink, 'center', 800); c().globalAlpha = 1; }
  function join(x0, y0, x1, y1, k, fade) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = (x1 - x0) * 0.17, dy = (y1 - y0) * 0.17; c().globalAlpha = fade === undefined ? 1 : fade; c().lineCap = 'round'; S.line([[mx - dx, my - dy], [mx + dx, my + dy]], '#0a1522', 7 * k); S.line([[mx - dx, my - dy], [mx + dx, my + dy]], '#fff', 3.6 * k); c().lineCap = 'butt'; c().globalAlpha = 1; }
  // where the atoms of a particle are, at x, y, turned by a
  const place = (p, x, y, a, k) => { const s = Math.sin(a || 0), q = Math.cos(a || 0); return p.atoms.map(t => [t[0], x + (t[1] * q - t[2] * s) * k, y + (t[1] * s + t[2] * q) * k]); };
  function particle(p, x, y, a, k) { const at = place(p, x, y, a, k); at.forEach(t => atom(t[0], t[1], t[2], k, 'bare')); p.joins.forEach(([i, j]) => join(at[i][1], at[i][2], at[j][1], at[j][2], k)); at.forEach(t => symbol(t[0], t[1], t[2], k)); }

  // ---- a moving picture ----
  const reach = p => Math.max(...p.atoms.map(t => Math.hypot(t[1], t[2]) + M.EL[t[0]].r));
  function moving(pic, w, h, k, rand) {
    rand = rand || Math.random; const list = M.particles(pic, rand), b = { w, h, k, state: pic.state, t: 0, ps: [] };
    if (pic.solid) b.ps = list.map((p, i) => ({ p, x: w / 2 + (p.x || 0) * k, y: h / 2 + (p.y || 0) * k, a: 0, fix: 1, n: i }));
    else {
      const all = M.shuffle(list, rand), cols = Math.ceil(Math.sqrt(all.length * w / h)), rows = Math.ceil(all.length / cols);
      b.ps = all.map((p, i) => { const ang = rand() * TAU, v = b.state === 'gas' ? 62 : 26; return { p, R: reach(p) * k, x: (i % cols + 0.5) * w / cols, y: (Math.floor(i / cols) + 0.5) * h / rows, a: rand() * TAU, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, va: (rand() - 0.5) * 1.6, n: i }; });
      if (b.state === 'both') { const R = b.ps[0].R; b.ps.slice(0, 10).forEach((q, i) => { q.fix = 1; q.a = i % 2 ? Math.PI : 0; q.x = w / 2 + (i % 5 - 2) * R * 2.05; q.y = h * 0.42 + Math.floor(i / 5) * R * 1.95; }); }
      for (let i = 0; i < 260; i++) step(b, 1 / 60);
    }
    return b;
  }
  function step(b, dt) {
    b.t += dt; const gas = b.state === 'gas', free = b.ps.filter(q => !q.fix); if (!free.length || !dt) return;
    free.forEach(q => {
      if (!gas) { q.vy += 260 * dt; q.vx += (Math.random() - 0.5) * 900 * dt; q.vy += (Math.random() - 0.5) * 500 * dt; q.vx *= 1 - 1.6 * dt; q.vy *= 1 - 1.6 * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
    });
    for (let pass = 0; pass < (gas ? 1 : 3); pass++) {
      for (let i = 0; i < b.ps.length; i++) for (let j = i + 1; j < b.ps.length; j++) {
        const p = b.ps[i], q = b.ps[j]; if (p.fix && q.fix) continue; let dx = q.x - p.x, dy = q.y - p.y; const d = Math.hypot(dx, dy) || 0.01, min = p.R + q.R; if (d >= min) continue; dx /= d; dy /= d;
        const o = min - d, a = p.fix ? 0 : q.fix ? 1 : 0.5; p.x -= dx * o * a; p.y -= dy * o * a; q.x += dx * o * (1 - a); q.y += dy * o * (1 - a);
        if (pass || p.fix || q.fix) continue; const v = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy; if (v < 0) { const m = gas ? v : v * 0.6; p.vx += dx * m; p.vy += dy * m; q.vx -= dx * m; q.vy -= dy * m; }
      }
      free.forEach(q => { if (q.x < q.R) { q.x = q.R; q.vx = Math.abs(q.vx); } if (q.x > b.w - q.R) { q.x = b.w - q.R; q.vx = -Math.abs(q.vx); } if (q.y < q.R) { q.y = q.R; q.vy = Math.abs(q.vy); } if (q.y > b.h - q.R) { q.y = b.h - q.R; q.vy = -Math.abs(q.vy) * (gas ? 1 : 0.3); } });
    }
    if (gas) { const e = Math.sqrt(free.reduce((s, q) => s + q.vx * q.vx + q.vy * q.vy, 0) / free.length) || 1, f = 62 / e; free.forEach(q => { q.vx *= f; q.vy *= f; }); }
  }
  const at = (b, q) => (q.fix ? [q.x + Math.sin(b.t * 11 + q.n * 2.3) * 1.3, q.y + Math.cos(b.t * 9 + q.n * 1.7) * 1.3] : [q.x, q.y]);
  function frame(x, y, w, h) { S.box(x, y, w, h, 14, '#0a1522'); c().strokeStyle = 'rgba(255,255,255,.6)'; c().lineWidth = 3; c().beginPath(); c().roundRect(x, y, w, h, 14); c().stroke(); }
  // marks: [{ q, i }] picked atoms get a yellow ring
  function picture(b, x, y, dt, marks) {
    step(b, dt); frame(x, y, b.w, b.h); c().save(); c().beginPath(); c().roundRect(x, y, b.w, b.h, 14); c().clip();
    b.ps.forEach(q => { const [X, Y] = at(b, q); particle(q.p, x + X, y + Y, q.a, b.k); });
    (marks || []).forEach(m => { const [X, Y] = at(b, m.q), t = place(m.q.p, x + X, y + Y, m.q.a, b.k)[m.i]; c().beginPath(); c().arc(t[1], t[2], M.EL[t[0]].r * b.k + 5, 0, TAU); c().strokeStyle = '#ffd166'; c().lineWidth = 4; c().stroke(); }); c().restore();
  }
  function hit(b, mx, my) { let best = null, near = 8; b.ps.forEach(q => { const [X, Y] = at(b, q); place(q.p, X, Y, q.a, b.k).forEach((t, i) => { const d = Math.hypot(mx - t[1], my - t[2]) - M.EL[t[0]].r * b.k; if (d < near) { near = d; best = { q, i }; } }); }); return best; }

  // ---- atoms that move from one arrangement to another ----
  // before, after: [{ key or p, x, y, a }]. Every atom before has a place after. same: how many leading particles are unchanged.
  function change(before, after, k, same) {
    const flat = list => { const at0 = [], js = []; list.forEach(m => { const p = m.p || M.SUB[m.key].p, n = at0.length; place(p, m.x, m.y, m.a, k).forEach(t => at0.push(t)); p.joins.forEach(j => js.push([j[0] + n, j[1] + n])); }); return { at: at0, js }; };
    const A = flat(before), B = flat(after), keep = before.slice(0, same || 0).reduce((s, m) => s + (m.p || M.SUB[m.key].p).atoms.length, 0), used = new Set(), to = [];
    A.at.forEach((t, i) => { let j = i; if (i >= keep) { j = -1; let d = 1e9; B.at.forEach((u, q) => { if (q >= keep && !used.has(q) && u[0] === t[0]) { const e = Math.hypot(u[1] - t[1], u[2] - t[2]); if (e < d) { d = e; j = q; } } }); } used.add(j); to[i] = j; });
    return { A, B, k, to, ok: !to.includes(-1) && A.at.length === B.at.length };
  }
  function drawChange(ch, t, clock) {
    const k = ch.k, e = ease(t), pos = ch.A.at.map((a, i) => { const b = ch.B.at[ch.to[i]] || a; return [a[0], mix(a[1], b[1], e) + Math.sin(clock * 3 + i) * 1.4, mix(a[2], b[2], e) + Math.cos(clock * 2.6 + i * 1.3) * 1.4]; }), back = []; ch.to.forEach((j, i) => { back[j] = i; });
    const same = new Set(ch.A.js.map(j => j.map(i => ch.to[i]).sort((x, y) => x - y).join())), js = ch.B.js.filter(j => same.has([...j].sort((x, y) => x - y).join())), kept = new Set(js.map(j => [...j].sort((x, y) => x - y).join()));
    pos.forEach(p => atom(p[0], p[1], p[2], k, 'bare')); const J = (i, j, f) => join(pos[i][1], pos[i][2], pos[j][1], pos[j][2], k, f);
    js.forEach(([i, j]) => J(back[i], back[j])); if (t < 0.25) ch.A.js.forEach(([i, j]) => { if (!kept.has([ch.to[i], ch.to[j]].sort((x, y) => x - y).join())) J(i, j, 1 - t * 4); }); if (t > 0.75) ch.B.js.forEach(([i, j]) => { if (!kept.has([i, j].sort((x, y) => x - y).join())) J(back[i], back[j], (t - 0.75) * 4); });
    pos.forEach(p => symbol(p[0], p[1], p[2], k));
  }
  // n places spread over a box
  const slots = (n, x, y, w, h, seed, cols) => { cols = cols || Math.max(1, Math.round(Math.sqrt(n * w / h))); const rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows; return Array.from({ length: n }, (_, i) => ({ x: x + (i % cols + 0.5 + (rnd(i + seed) - 0.5) * 0.22) * cw, y: y + (Math.floor(i / cols) + 0.5 + (rnd(i + seed + 40) - 0.5) * 0.22) * ch, a: (rnd(i + seed + 80) - 0.5) * 1.4 })); };

  // ---- piles on the bench ----
  const GREY = ['#8995a3', '#6f7b89', '#a9b4c0'], YEL = ['#f2cf3d', '#dcb52c', '#ffe26a'], BLACK = ['#23272c', '#34393f', '#1a1d21'];
  const isIron = (kind, i) => kind === 'iron' || (kind === 'stirred' && rnd(i * 3.3 + 2) < 0.5);
  // A pile of grains with its base centred at x, y. up(i) -> 0 to 1: how far grain i has gone towards the magnet at mx, my.
  function pile(kind, x, y, o) {
    o = Object.assign({ mx: x, my: y }, o); const n = 420, w = o.w || 150, h = o.h || 74; if (kind === 'heated') { lump(x, y, w, h); return; }
    for (let i = 0; i < n; i++) { const u = (rnd(i) + rnd(i + 500) - 1), Y = rnd(i + 900) * (1 - Math.abs(u)) * h, fe = isIron(kind, i), g = (fe ? GREY : YEL)[i % 3], t = fe && o.lift ? ease(o.lift * 1.6 - rnd(i + 77) * 0.6) : 0, mx = o.mx + (rnd(i + 33) - 0.5) * 84, my = o.my + rnd(i + 44) * 26; const px = mix(x + u * w, mx, t), py = mix(y - 4 - Y, my, t); c().save(); c().translate(px, py); c().rotate(rnd(i + 11) * 3); S.box(-4.5, -3, fe ? 11 : 8, fe ? 3.6 : 7, 1.5, g); c().restore(); }
  }
  function lump(x, y, w, h, glow) { const cx = c(); cx.beginPath(); cx.moveTo(x - w * 0.8, y); [[-0.74, 0.5], [-0.45, 0.92], [-0.1, 0.8], [0.2, 1.02], [0.55, 0.74], [0.78, 0.36], [0.82, 0]].forEach(([a, b]) => cx.lineTo(x + a * w, y - b * h)); cx.closePath(); cx.fillStyle = D.grad(0, y - h, 0, y, '#4a5057', '#17191c'); cx.fill(); for (let i = 0; i < 26; i++) S.dot(x + (rnd(i) - 0.5) * w * 1.25, y - rnd(i + 9) * h * 0.62 - 4, 3 + 4 * rnd(i + 4), BLACK[i % 3]); if (glow) D.glow(x, y - h / 2, w * 1.2, `rgba(255,110,30,${glow})`); }
  const dish = (x, y, w) => { c().beginPath(); c().ellipse(x, y + 4, w, 13, 0, 0, TAU); c().fillStyle = 'rgba(214,234,247,.22)'; c().fill(); c().strokeStyle = 'rgba(214,234,247,.7)'; c().lineWidth = 3; c().stroke(); };
  function magnet(x, y) { S.box(x - 46, y - 130, 92, 62, 6, '#d64541'); S.box(x - 46, y - 68, 92, 62, 6, '#4a7fd0'); S.text('N', x, y - 98, 26, '#fff', 'center', 800); S.text('S', x, y - 37, 26, '#fff', 'center', 800); c().beginPath(); c().roundRect(x - 58, y - 142, 116, 146, 10); c().fillStyle = 'rgba(255,255,255,.10)'; c().fill(); c().strokeStyle = 'rgba(255,255,255,.45)'; c().lineWidth = 2; c().stroke(); }
  // A round close-up of the pile: specks or one colour.
  function lens(x, y, R, kind, to) {
    if (to) { S.line([[x, y], to], 'rgba(255,255,255,.5)', 2); S.dot(to[0], to[1], 4, '#fff'); } c().save(); c().beginPath(); c().arc(x, y, R, 0, TAU); c().fillStyle = kind === 'heated' ? '#1d2024' : kind === 'even' ? '#6b6a45' : '#151d26'; c().fill(); c().clip();
    if (kind !== 'even') for (let i = 0; i < 150; i++) { const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 200)) * R, s = R * (0.1 + 0.07 * rnd(i + 5)), fe = isIron(kind, i), col = kind === 'heated' ? BLACK[i % 3] : (fe ? GREY : YEL)[i % 3]; c().save(); c().translate(x + Math.cos(a) * d, y + Math.sin(a) * d); c().rotate(rnd(i + 11) * 3); S.box(-s, -s * 0.7, fe ? s * 2.1 : s * 1.7, fe ? s * 0.9 : s * 1.5, 4, col); c().restore(); }
    c().restore(); c().beginPath(); c().arc(x, y, R, 0, TAU); c().strokeStyle = '#dfe8ef'; c().lineWidth = 7; c().stroke();
  }

  // ---- a student’s model of iron and sulfur ----
  const COLS = 10, ROWS = 7;
  function lattice(m) {
    const els = [], joins = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) els.push(m.atoms !== 'both' ? (m.atoms === 'iron' ? 'Fe' : 'S') : m.order === 'even' ? ((i + j) % 2 ? 'S' : 'Fe') : ((i < 4 + (j % 3 === 1 ? 1 : 0) && j < 4) || (i > 5 - (j % 2) && j > 3)) ? 'Fe' : 'S');
    if (m.atoms === 'both' && m.join === 'yes') els.forEach((e, k) => { if ((k + 1) % COLS && els[k + 1] !== e) joins.push([k, k + 1]); if (k + COLS < els.length && els[k + COLS] !== e) joins.push([k, k + COLS]); });
    return { els, joins };
  }
  function drawLattice(m, x, y, d, lift, clock) { // x, y: top left atom
    const l = lattice(m), got = M.behave(m).magnet, stuck = new Set(); if (got === 'drag') l.joins.forEach(j => j.forEach(i => stuck.add(i)));
    const goes = i => got === 'all' || (got !== 'none' && (l.els[i] === 'Fe' || stuck.has(i))), k = d / 40, pos = l.els.map((e, i) => { const t = goes(i) ? ease(lift) : 0, X = x + i % COLS * d, Y = y + Math.floor(i / COLS) * d; return [e, X + Math.sin(clock * 8 + i) * 0.9, Y - t * 96 + Math.cos(clock * 7 + i * 2) * 0.9]; });
    pos.forEach((p, i) => { if (!goes(i)) atom(p[0], p[1], p[2], k); }); pos.forEach((p, i) => { if (goes(i)) atom(p[0], p[1], p[2], k); }); l.joins.forEach(([i, j]) => { if (goes(i) === goes(j)) join(pos[i][1], pos[i][2], pos[j][1], pos[j][2], k); }); if (l.joins.length) pos.forEach(p => symbol(p[0], p[1], p[2], k));
  }

  // The colour key, for the elements on show.
  function key(els, y) { if (!S.on('key')) return; const list = els.filter((e, i) => els.indexOf(e) === i), w = list.map(e => 44 + M.EL[e].name.length * 9.6), x0 = 500 - w.reduce((a, b) => a + b, 0) / 2; let x = x0; list.forEach((e, i) => { atom(e, x + 14, y, 13 / M.EL[e].r); S.text(M.EL[e].name, x + 32, y + 1, 17, '#dbe8f1', 'left', 650); x += w[i]; }); }
  function brick(x, y, col, w) { w = w || 54; S.box(x + 7, y - 7, 13, 9, 2, col); S.box(x + w - 20, y - 7, 13, 9, 2, col); S.box(x, y, w, 28, 4, col); S.box(x + 4, y + 4, w - 8, 5, 2, 'rgba(255,255,255,.35)'); }
  root.ElementsDraw = Object.assign({}, D, { mix, atom, join, place, particle, moving, picture, hit, frame, change, drawChange, slots, pile, lump, dish, magnet, lens, drawLattice, key, brick });
})(window);
