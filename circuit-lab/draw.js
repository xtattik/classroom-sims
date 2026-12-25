// Circuit Lab: the pictures. One function draws any circuit, as real parts or as a circuit diagram, with moving electrons, energy and meters.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.CircuitModel, { text, line, box, dot } = S, PI = Math.PI;
  const GOLD = '#ffd166', PALE = '#cfe3ee', ELEC = '#6fc7ff', WIRE = '#c98d5a', PANEL = '#10202f', RED = '#ff7b72', GREEN = '#7fdc9a';
  const ease = t => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
  const glow = (x, y, r, rgb, a) => { const c = S.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17, c = S.ctx; c.font = `700 ${size}px system-ui, sans-serif`;
    const w = c.measureText(t).width + size, a = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, left = Math.max(8, Math.min(992 - w, a));
    box(left, y - size * 0.8, w, size * 1.6, 7, o.bg || 'rgba(8,16,26,.88)'); text(t, left + w / 2, y + 1, size, o.col || '#fff', 'center', 700);
  }

  // Where everything goes. rect: [x, y, w, h]. k scales the parts.
  function plan(c, rect, k) {
    const [x, y, w, h] = rect, top = y + 74 * k, bot = y + h - 50 * k, px = x + 78 * k, n = c.main.length, m = c.br.length, slim = w < 700, gap = Math.min((slim ? 92 : 135) * k, (w * 0.5) / Math.max(1, n));
    const mx = c.main.map((_, i) => px + 60 * k + gap * (i + 0.5)), from = px + 60 * k + gap * n + (slim ? 30 : 55) * k, to = x + w - ((S.on('meters') || c.volts) && !(slim && m > 1) ? 134 : slim ? 60 : 82) * k;
    const bx = c.br.map((_, j) => (m === 1 ? (from + to) / 2 + (n > 1 ? 40 * k : 60 * k) * (w > 700 ? 1 : 0) : from + (to - from) * j / (m - 1)));
    const slots = c.main.map((p, i) => ({ w: 'm', i, p, x: mx[i], y: top })).concat(c.br.flatMap((b, j) => b.map((p, i) => ({ w: j, i, p, x: bx[j], y: top + (bot - top) * (i + 1) / (b.length + 1) }))));
    return { x, y, w, h, k, top, bot, px, py: (top + bot) / 2, bx, slots };
  }
  // Pieces of wire in the order that electrons travel: out of the − terminal, along the bottom, up a branch, back along the top.
  function pieces(c, s, g) {
    const m = c.br.length, rest = j => s.br.slice(j).reduce((a, b) => a + b, 0), out = [];
    out.push({ I: s.total, pts: [[g.px, g.py + 46 * g.k], [g.px, g.bot], [g.bx[0], g.bot]], e: () => 1 });
    const V = c.v || 1, main = s.vMain / V;
    for (let j = 1; j < m; j++) { out.push({ I: rest(j), pts: [[g.bx[j - 1], g.bot], [g.bx[j], g.bot]], e: () => 1 }); out.push({ I: rest(j), pts: [[g.bx[j], g.top], [g.bx[j - 1], g.top]], e: () => main }); }
    const drop = (list, I, pos) => list.reduce((a, q) => a + (pos(q) ? (q.p.bypass ? 0 : Number.isFinite(M.info(q.p).r) ? I * M.info(q.p).r / V : 0) : 0), 0);
    c.br.forEach((b, j) => { const own = g.slots.filter(q => q.w === j); out.push({ I: s.br[j], pts: [[g.bx[j], g.bot], [g.bx[j], g.top]], e: (x, y) => 1 - drop(own, s.br[j], q => q.y > y) }); });
    const own = g.slots.filter(q => q.w === 'm'); out.push({ I: s.total, pts: [[g.bx[0], g.top], [g.px, g.top], [g.px, g.py - 46 * g.k]], e: (x, y) => (y > g.top + 1 ? 0 : main - drop(own, s.total, q => q.x > x)) });
    return out;
  }
  const along = (pts, d) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return pts[pts.length - 1]; };
  const long = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

  function lamp(x, y, k, P, o) {
    const c = S.ctx, b = Math.min(1, Math.sqrt(Math.max(0, P) / M.LAMP)); o = o || {};
    if (b > 0.01) glow(x, y, (50 + 120 * b) * k, '255,214,110', 0.15 + 0.8 * b);
    box(x - 15 * k, y - 36 * k, 30 * k, 72 * k, 5 * k, '#6d7b88');
    c.beginPath(); c.arc(x, y, 28 * k, 0, 7); c.fillStyle = o.broken ? '#39434c' : `rgb(${52 + 203 * b},${66 + 172 * b},${80 + 90 * b})`; c.fill(); c.lineWidth = 3 * k; c.strokeStyle = '#dce7ee'; c.stroke();
    const col = o.broken ? '#c9d3da' : b > 0.02 ? '#fff9dd' : '#c08a5a', w = 2.6 * k;
    if (o.broken) { line([[x, y + 26 * k], [x - 9 * k, y + 8 * k], [x - 3 * k, y + 5 * k]], col, w); line([[x, y - 26 * k], [x + 9 * k, y - 8 * k], [x + 12 * k, y - 1 * k]], col, w); }
    else line([[x, y + 26 * k], [x - 8 * k, y + 10 * k], [x + 9 * k, y + 5 * k], [x - 9 * k, y], [x + 9 * k, y - 5 * k], [x - 8 * k, y - 10 * k], [x, y - 26 * k]], col, w);
    if (o.tag) chip(o.tag, x - 58 * k, y, { size: 22 * k });
  }
  function meter(x, y, k, letter, value, col) { box(x - 47 * k, y - 25 * k, 94 * k, 50 * k, 8 * k, col); box(x - 41 * k, y - 19 * k, 82 * k, 38 * k, 5 * k, '#e9f2ea'); text(value, x, y + 1, 22 * k, '#14211a', 'center', 800); if (letter) { dot(x - 47 * k, y - 25 * k, 12 * k, col); text(letter, x - 47 * k, y - 24 * k, 14 * k, '#fff', 'center', 800); } }
  const THING = {
    coin: (x, y, k) => { dot(x, y, 26 * k, '#c9a24a'); dot(x, y, 21 * k, '#dcb95f'); text('$1', x, y + 1, 18 * k, '#7d5d17', 'center', 800); },
    foil: (x, y, k) => { box(x - 17 * k, y - 38 * k, 34 * k, 76 * k, 3 * k, '#d5dde3'); for (let i = 0; i < 5; i++) line([[x - 15 * k, y + (-30 + i * 14) * k], [x + 14 * k, y + (-24 + i * 14) * k]], '#98a6b0', 1.5); },
    nail: (x, y, k) => { box(x - 4 * k, y - 34 * k, 8 * k, 70 * k, 2, '#9aa5ae'); box(x - 12 * k, y - 38 * k, 24 * k, 7 * k, 2, '#b9c4cc'); },
    lead: (x, y, k) => box(x - 3.5 * k, y - 38 * k, 7 * k, 76 * k, 2, '#59616a'),
    ruler: (x, y, k) => { box(x - 14 * k, y - 40 * k, 28 * k, 80 * k, 3 * k, '#8fd3e8'); for (let i = 0; i < 8; i++) line([[x - 14 * k, y + (-34 + i * 10) * k], [x - (i % 2 ? 6 : 0) * k, y + (-34 + i * 10) * k]], '#24566a', 2); },
    rubber: (x, y, k) => { box(x - 16 * k, y - 36 * k, 32 * k, 72 * k, 7 * k, '#f3a6b5'); box(x - 16 * k, y - 8 * k, 32 * k, 44 * k, 4 * k, '#3f6fb0'); },
    stick: (x, y, k) => box(x - 9 * k, y - 40 * k, 18 * k, 80 * k, 8 * k, '#d9b27a'),
    glass: (x, y, k) => { box(x - 7 * k, y - 40 * k, 14 * k, 80 * k, 7 * k, 'rgba(190,232,245,.75)'); line([[x - 3 * k, y - 32 * k], [x - 3 * k, y + 30 * k]], 'rgba(255,255,255,.8)', 2); },
  };
  const APPL = { kettle: '#7fb4d6', toaster: '#d8a05c', heater: '#d06a5c', fridge: '#dfe7ec', bell: '#e2c04c' };
  // One part. up: true when the wire runs up and down through it.
  function part(q, a, k, o) {
    const { x, y, p } = q, kd = M.kind(p), up = q.w !== 'm', c = S.ctx, dia = o.dia, ink = '#eef6fb';
    const hole = r => { if (up) box(x - 8 * k, y - r * k, 16 * k, 2 * r * k, 0, PANEL); else box(x - r * k, y - 8 * k, 2 * r * k, 16 * k, 0, PANEL); };
    const rot = fn => { c.save(); c.translate(x, y); if (up) c.rotate(PI / 2); fn(); c.restore(); };
    if (kd === 'gap') { hole(34); if (o.slots) { c.strokeStyle = '#7f96a8'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.roundRect(x - 36 * k, y - 30 * k, 72 * k, 60 * k, 8); c.stroke(); c.setLineDash([]); text('gap', x, y, 16 * k, '#9fb4c6', 'center', 700); } else rot(() => { dot(-34 * k, 0, 5 * k, WIRE); dot(34 * k, 0, 5 * k, WIRE); }); return; }
    if (kd === 'wire' || kd === 'badlead') { if (o.slots) { c.strokeStyle = 'rgba(127,150,168,.55)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - 36 * k, y - 30 * k, 72 * k, 60 * k, 8); c.stroke(); } return; }
    if (kd === 'on' || kd === 'off') {
      hole(27); rot(() => { const on = kd === 'on'; if (!dia) box(-40 * k, -13 * k, 80 * k, 26 * k, 6 * k, '#39506a'); line([[-26 * k, 0], on ? [26 * k, 0] : [19 * k, -30 * k]], dia ? ink : '#e8c27a', (dia ? 3 : 7) * k); dot(-26 * k, 0, 6 * k, dia ? ink : '#f1d9a7'); dot(26 * k, 0, 6 * k, dia ? ink : '#f1d9a7'); });
      return;
    }
    if (kd === 'lamp' || kd === 'lampq' || kd === 'broken') {
      const P = kd === 'broken' || p.out ? 0 : a.P;
      if (dia) { hole(24); if (P > 0) glow(x, y, (50 + 100 * Math.sqrt(P / 12)) * k, '255,214,110', 0.15 + 0.6 * Math.min(1, Math.sqrt(P / 12))); c.beginPath(); c.arc(x, y, 24 * k, 0, 7); c.fillStyle = PANEL; c.fill(); if (P > 0) { c.fillStyle = `rgba(255,214,110,${0.1 + 0.6 * Math.min(1, Math.sqrt(P / 12))})`; c.fill(); } c.strokeStyle = kd === 'broken' ? RED : ink; c.lineWidth = 3 * k; c.stroke(); const d = 17 * k; line([[x - d, y - d], [x + d, y + d]], c.strokeStyle, 3 * k); line([[x - d, y + d], [x + d, y - d]], c.strokeStyle, 3 * k); if (p.tag) chip(p.tag, x - 58 * k, y, { size: 22 * k }); }
      else lamp(x, y, k, P, { broken: kd === 'broken', tag: p.tag });
      if (p.bypass) { const s = 62 * k; c.beginPath(); c.moveTo(x, y - 50 * k); c.bezierCurveTo(x - s * 1.4, y - 50 * k, x - s * 1.4, y + 50 * k, x, y + 50 * k); c.strokeStyle = '#ff9d5c'; c.lineWidth = 6 * k; c.stroke(); dot(x, y - 50 * k, 6 * k, '#ff9d5c'); dot(x, y + 50 * k, 6 * k, '#ff9d5c'); }
      return;
    }
    if (kd === 'ammeter' || kd === 'voltin') {
      const am = kd === 'ammeter', v = p.hide ? '?' : am ? M.amps(a.I) : M.volts(a.V), col = am ? '#2773c4' : '#c0453c';
      if (dia) { dot(x, y, 23 * k, PANEL); c.beginPath(); c.arc(x, y, 23 * k, 0, 7); c.strokeStyle = ink; c.lineWidth = 3 * k; c.stroke(); text(am ? 'A' : 'V', x, y + 1, 22 * k, ink, 'center', 800); chip(v, up ? x + 32 * k : x, up ? y : y - 42 * k, { size: 18 * k, align: up ? 'left' : 'center', col: am ? '#9fd0ff' : '#ffb1aa' }); }
      else meter(x, y, k, am ? 'A' : 'V', v, col);
      return;
    }
    if (THING[kd]) { hole(36); if (dia) { rot(() => { c.strokeStyle = ink; c.lineWidth = 3 * k; c.strokeRect(-34 * k, -13 * k, 68 * k, 26 * k); }); } else THING[kd](x, y, k); return; }
    if (APPL[kd]) { const on = a.V > 0.02 * o.v; if (on) glow(x, y, 90 * k, '127,220,154', 0.5); box(x - 44 * k, y - 24 * k, 88 * k, 48 * k, 8 * k, dia ? PANEL : APPL[kd]); c.strokeStyle = on ? GREEN : ink; c.lineWidth = 3 * k; c.beginPath(); c.roundRect(x - 44 * k, y - 24 * k, 88 * k, 48 * k, 8 * k); c.stroke(); text(M.info(p).name, x, y + 1, 17 * k, dia ? ink : '#1a242c', 'center', 800); }
  }
  function pack(c, s, g, o) {
    const { px: x, py: y, k } = g, tr = s.trip, ink = '#eef6fb', x2 = S.ctx;
    if (o.dia) {
      box(x - 10 * k, y - 46 * k, 20 * k, 92 * k, 0, PANEL); line([[x, y - 46 * k], [x, y - 22 * k]], ink, 3 * k); line([[x, y + 22 * k], [x, y + 46 * k]], ink, 3 * k);
      [-22, 6].forEach(d => { line([[x - 24 * k, y + d * k], [x + 24 * k, y + d * k]], ink, 3 * k); line([[x - 13 * k, y + (d + 14) * k], [x + 13 * k, y + (d + 14) * k]], ink, 7 * k); }); line([[x, y - 8 * k], [x, y + 6 * k]], ink, 3 * k);
      text('+', x - 34 * k, y - 30 * k, 22 * k, RED, 'center', 800); text('−', x - 34 * k, y + 32 * k, 24 * k, ELEC, 'center', 800); text(M.volts(c.v), x + 30 * k, y, 19 * k, '#fff', 'left', 800); return;
    }
    if (o.batt !== undefined) { // a battery that runs down
      const f = o.batt; box(x - 14 * k, y - 60 * k, 28 * k, 14 * k, 3 * k, '#c9d3da'); box(x - 36 * k, y - 50 * k, 72 * k, 100 * k, 8 * k, '#dfe7ec'); box(x - 30 * k, y - 44 * k, 60 * k, 88 * k, 5 * k, '#1b2a36'); box(x - 30 * k, y + (44 - 88 * f) * k, 60 * k, 88 * f * k, 5 * k, f > 0.35 ? GREEN : GOLD);
      chip(f > 0 ? c.v + ' V' : 'FLAT', x, y, { size: 19 * k }); text('+', x + 48 * k, y - 40 * k, 22 * k, '#fff', 'center', 800); text('−', x + 48 * k, y + 40 * k, 24 * k, '#fff', 'center', 800); return;
    }
    box(x - 58 * k, y - 50 * k, 116 * k, 100 * k, 10 * k, c.v > 100 ? '#56626e' : '#3f7d63'); box(x - 44 * k, y - 17 * k, 88 * k, 34 * k, 6 * k, tr ? '#5c1f1f' : '#0c1a14'); text(tr ? (c.v > 100 ? 'TRIPPED' : 'CUT OUT') : c.v === 0 ? 'OFF' : `${c.v} V`, x, y + 1, (tr ? 16 : 22) * k, tr ? '#ff9a92' : '#a9f5c6', 'center', 800);
    if (c.v > 100) return; // mains current goes back and forth, so there is no + or − end
    dot(x, y - 46 * k, 9 * k, '#d6453b'); dot(x, y + 46 * k, 9 * k, '#1b1f24'); x2.strokeStyle = '#8aa'; x2.lineWidth = 1.5; x2.beginPath(); x2.arc(x, y + 46 * k, 9 * k, 0, 7); x2.stroke();
    text('+', x + 24 * k, y - 34 * k, 22 * k, '#fff', 'center', 800); text('−', x + 24 * k, y + 32 * k, 24 * k, '#fff', 'center', 800);
  }
  // opts: { rect, k, dt, limit, slots (show where parts go), hot (0 to 1: a short circuit), charges, energy, meters, title, say, sel }
  const run = {};
  function circuit(c, opts) {
    const o = Object.assign({ rect: [16, 56, 968, 568], k: 1.25, id: 'a', v: c.v, dia: S.on('diagram') }, opts), s = o.solved || M.solve(c, o.limit), g = plan(c, o.rect, o.k), k = o.k, ctx = S.ctx;
    const charges = o.charges === undefined ? S.on('charges') : o.charges, energy = o.energy === undefined ? S.on('energy') : o.energy, meters = o.meters === undefined ? S.on('meters') : o.meters, labels = S.on('labels');
    box(...o.rect, 14, PANEL);
    const P = pieces(c, s, g), wire = o.dia ? '#eef6fb' : WIRE, ph = run[o.id] || (run[o.id] = []);
    ctx.lineJoin = 'round'; P.forEach(q => line(q.pts, wire, (o.dia ? 3 : 8) * k)); ctx.lineJoin = 'miter';
    if (o.hot) P.filter(q => !o.path || o.path.includes(P.indexOf(q))).forEach(q => line(q.pts, `rgba(255,96,40,${0.85 * o.hot})`, 11 * k));
    const step = 36 * k;
    if (charges || energy) P.forEach((q, i) => { ph[i] = ((ph[i] || 0) + (o.dt || 0) * q.I * 75 * k * (o.slow || 1)) % step; if (ph[i] < 0) ph[i] += step; const L = long(q.pts); for (let d = ph[i]; d < L; d += step) { const [x, y] = along(q.pts, d), e = q.e(x, y); if (energy && q.I > 0.004 && e > 0.02) { dot(x, y, (6 + 9 * Math.sqrt(e)) * k, 'rgba(255,209,102,.8)'); } dot(x, y, 5.2 * k, '#0b2135'); dot(x, y, 4.2 * k, ELEC); } });
    if (c.br.length > 1) g.bx.slice(0, -1).forEach(x => { dot(x, g.top, 7 * k, wire); dot(x, g.bot, 7 * k, wire); });
    g.slots.forEach(q => { const a = M.at(c, s, q.w, q.i); part(q, a, k, o); if (o.sel && o.sel[0] === q.w && o.sel[1] === q.i) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(q.x - 52 * k, q.y - 42 * k, 104 * k, 84 * k, 10); ctx.stroke(); } });
    // A voltmeter joins across a lamp, on its own little loop.
    const vm = (q, val) => { const x = q.w === 'm' ? q.x : q.x + 82 * k, y = q.w === 'm' ? q.y + 74 * k : q.y, r = 50 * k; line(q.w === 'm' ? [[q.x - r, q.y], [q.x - r, y], [q.x + r, y], [q.x + r, q.y]] : [[q.x, q.y - r], [x, q.y - r], [x, q.y + r], [q.x, q.y + r]], '#e58a83', 3 * k); if (o.dia) { dot(x, y, 19 * k, PANEL); ctx.beginPath(); ctx.arc(x, y, 19 * k, 0, 7); ctx.strokeStyle = '#ffb1aa'; ctx.lineWidth = 2.5 * k; ctx.stroke(); text('V', x, y + 1, 18 * k, '#ffb1aa', 'center', 800); chip(val, x, y + 34 * k, { size: 16 * k, col: '#ffb1aa' }); } else { meter(x, y, k * 0.72, 'V', val, '#c0453c'); } };
    if (meters || c.volts) g.slots.forEach(q => { if (!M.info(q.p).load) return; if (o.rect[2] < 700 && c.br.length > 1) chip(M.volts(M.at(c, s, q.w, q.i).V), q.x, q.y + 56 * k, { size: 17 * k, col: '#ffb1aa' }); else vm(q, c.hideV ? '?' : M.volts(M.at(c, s, q.w, q.i).V)); });
    pack(c, s, g, o);
    if (meters) { chip(o.rect[2] < 700 ? `${M.amps(s.total)} main` : `${M.amps(s.total)} from the ${o.source || 'pack'}`, g.px - 40 * k, g.bot + 26 * k, { size: 18 * k, align: 'left', col: '#9fd0ff' }); if (c.br.length > 1) c.br.forEach((_, j) => chip(M.amps(s.br[j]), g.bx[j], g.bot + 26 * k, { size: 17 * k, col: '#9fd0ff' })); }
    if (labels && !o.slots) g.slots.forEach(q => { const kd = M.kind(q.p), n = q.p.name || { on: 'switch', off: 'open switch', lamp: 'lamp', broken: 'broken lamp', ammeter: 'ammeter', voltin: 'voltmeter' }[kd] || (M.TESTS[kd] ? M.TESTS[kd].name.toLowerCase() : ''); if (n && !(q.p.tag)) { if (q.w === 'm') text(n, q.x, q.y + (kd === 'on' || kd === 'off' ? 32 : 50) * k, 15 * k, PALE, 'center', 600); else if (o.rect[2] > 700 || c.br.length < 2) text(n, q.x - 56 * k - (q.p.bypass ? 34 * k : 0), q.y, 15 * k, PALE, 'right', 600); } });
    if (labels && !o.slots && k > 0.9) text(o.batt !== undefined ? 'battery' : c.v > 100 ? 'mains' : 'power pack', g.px + 14 * k, g.py + 68 * k, 15 * k, PALE, 'left', 600);
    (o.notes || []).forEach(([w, i, t, col]) => { const q = g.slots.find(z => z.w === w && z.i === i); if (q) chip(t, w === 'm' ? q.x : q.x + 42 * k, w === 'm' ? q.y - 50 * k : q.y, { size: 19 * k, align: w === 'm' ? 'center' : 'left', col: col || '#fff' }); });
    if (o.title) text(o.title, g.x + g.w / 2, g.y + 20, 20, GOLD, 'center', 800);
    if (o.say) chip(o.say, g.x + g.w / 2, g.y + g.h - 18, { size: 18, col: GOLD });
    return { s, g };
  }
  const hit = (g, x, y) => { let best = null, d0 = 62 * g.k; g.slots.forEach(q => { const d = Math.hypot(q.x - x, q.y - y); if (d < d0) { d0 = d; best = q; } }); return best; };
  root.CircuitDraw = { circuit, plan, hit, chip, lamp, meter, glow, ease, GOLD, PALE, ELEC, RED, GREEN, PANEL };
})(window);
