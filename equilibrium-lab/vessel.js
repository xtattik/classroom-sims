// Equilibrium Sandbox pictures: the container of particles, the graphs and the Q and K track.
(function (root) {
  'use strict';
  const G = root.Stage, E = root.Equil;
  const DIM = '#9fb4c6', WHITE = '#eef6fb', GOLD = '#ffd166', FWD = '#7dffb0', REV = '#ff9f8a';
  const COL = { 'N₂O₄': '#dfe9f2', 'NO₂': '#d9824a', 'H₂': '#f4f7fa', 'I₂': '#b98cff', 'HI': '#6fe0b0', 'N₂': '#6fb6ff', 'NH₃': '#ffd166', 'SO₂': '#ffb067', 'O₂': '#ff8f8f', 'SO₃': '#8fe07a',
    'PCl₅': '#dfe9f2', 'PCl₃': '#ff9fc4', 'Cl₂': '#cfe86a', 'CO': '#b9c4d0', 'H₂O': '#6fc3ff', 'CO₂': '#ff9f7a', 'Fe³⁺': '#f2c94c', 'SCN⁻': '#dfe9f2', 'FeSCN²⁺': '#ff5a4a' };
  // what the mixture itself looks like: [substance, colour, concentration that looks strong]
  const TINT = { n2o4: ['NO₂', [176, 84, 30], 0.16], hi: ['I₂', [140, 70, 210], 1.2], pcl5: ['Cl₂', [190, 210, 70], 0.4], fescn: ['FeSCN²⁺', [200, 22, 14], 0.0011] };
  const REACH = 0.45;

  // Particles that follow a reactor: they bounce, and sets of reactants meet and turn into products.
  function particles(r, u) {
    const list = [], sp = r.s.sp; let f = 0, b = 0, seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const spawn = (i, x, y) => { const a = rnd() * 6.283, v = 45 + 45 * rnd(); const p = { i, x: x === undefined ? rnd() : x, y: y === undefined ? rnd() : y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0 }; list.push(p); return p; };
    sp.forEach((_, i) => { for (let k = 0; k < Math.round(r.n[i] / u); k++) spawn(i); });
    const free = i => list.filter(p => p.i === i && !p.go);
    const flashes = [];
    function react(sign) {        // sign 1: forward
      const need = sp.map(([, v], i) => [i, -v * sign]).filter(x => x[1] > 0), used = [];
      for (const [i, k] of need) if (free(i).length < k) return false;
      need.forEach(([i, k]) => { for (let j = 0; j < k; j++) {
        const c = free(i), a = used[0];
        const p = a ? c.reduce((m, q) => (Math.hypot(q.x - a.x, q.y - a.y) < Math.hypot(m.x - a.x, m.y - a.y) ? q : m)) : c[Math.floor(rnd() * c.length)];
        p.go = true; used.push(p);
      } });
      const x = used.reduce((t, p) => t + p.x, 0) / used.length, y = used.reduce((t, p) => t + p.y, 0) / used.length;
      used.forEach(p => { p.go = { x, y, t: 0, x0: p.x, y0: p.y, lead: p === used[0], sign, used }; });
      return true;
    }
    return {
      count: i => list.filter(p => p.i === i).length,
      step(dt) {
        f += r.fwd / u; b += r.rev / u; r.fwd = r.rev = 0;
        // show at most a few cancelling pairs each second; the net change is always shown in full
        const extra = Math.max(0, Math.min(f, b) - 2); f -= extra; b -= extra;
        let tries = 0;
        while (f >= 1 && tries++ < 12 && react(1)) f -= 1;
        while (b >= 1 && tries++ < 24 && react(-1)) b -= 1;
        f = Math.min(f, 6); b = Math.min(b, 6);
        // added, removed or left-over particles
        sp.forEach(([, v], i) => {
          const pend = list.reduce((t, p) => t + (p.go && p.go.lead ? Math.max(0, v * p.go.sign) : 0) - (p.go && p.i === i ? 1 : 0), 0);
          const want = r.n[i] / u, have = list.filter(p => p.i === i).length + pend, d = want - have - v * (f - b);
          if (Math.abs(d) > Math.abs(v) + 0.6) { for (let k = 0; k < Math.floor(Math.abs(d)); k++) { if (d > 0) spawn(i, 0.5 + 0.1 * rnd(), 0.02); else { const c = free(i); if (c.length) list.splice(list.indexOf(c[0]), 1); } } }
        });
        const ends = [];
        list.forEach(p => { p.age += dt; if (p.go) { p.go.t += dt; if (p.go.lead && p.go.t > REACH) ends.push(p.go); } });
        ends.forEach(g => {
          g.used.forEach(p => { const k = list.indexOf(p); if (k >= 0) list.splice(k, 1); });
          sp.forEach(([, v], i) => { for (let k = 0; k < v * g.sign; k++) spawn(i, g.x, g.y); });
          flashes.push({ x: g.x, y: g.y, t: 0, c: g.sign > 0 ? FWD : REV });
        });
      },
      draw(x, y, w, h, dt, big) {
        const speed = Math.sqrt(E.kelvin(r.T) / E.kelvin(r.s.Tstart)) * (r.s.aq ? 0.6 : 1);
        list.forEach(p => {
          if (p.go && p.go.used) { const k = Math.min(1, p.go.t / REACH); p.x = p.go.x0 + (p.go.x - p.go.x0) * k; p.y = p.go.y0 + (p.go.y - p.go.y0) * k; } else {
            p.x += p.vx * speed * dt / w; p.y += p.vy * speed * dt / h;
            if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx); } if (p.x > 1) { p.x = 1; p.vx = -Math.abs(p.vx); }
            if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy); } if (p.y > 1) { p.y = 1; p.vy = -Math.abs(p.vy); }
          }
          const s = 7, X = x + s + p.x * (w - 2 * s), Y = y + s + p.y * (h - 2 * s);
          G.dot(X, Y, s + 1.5, 'rgba(8,16,26,.75)'); G.dot(X, Y, s, COL[sp[p.i][0]]);
        });
        for (let k = flashes.length - 1; k >= 0; k--) {
          const q = flashes[k]; q.t += dt; if (q.t > 0.5) { flashes.splice(k, 1); continue; }
          const c = G.ctx; c.globalAlpha = 0.8 * (1 - q.t / 0.5); c.strokeStyle = q.c; c.lineWidth = 3; c.beginPath(); c.arc(x + 7 + q.x * (w - 14), y + 7 + q.y * (h - 14), 9 + q.t * 26, 0, 7); c.stroke(); c.globalAlpha = 1;
        }
      },
    };
  }

  const tint = r => { const t = TINT[r.s.key]; if (!t) return null; const i = r.s.sp.findIndex(s => s[0] === t[0]), a = 1 - Math.exp(-1.6 * r.n[i] / r.V / t[2]); return `rgba(${t[1].join(',')},${(0.75 * a).toFixed(3)})`; };

  // view: { r, parts, shownV }  drawn in the box x, y, w, h
  function vessel(v, x, y, w, h, dt) {
    const r = v.r, c = G.ctx, max = Math.max(...r.s.V);
    v.shownV += (r.V - v.shownV) * Math.min(1, dt * 9);
    const H = h * v.shownV / max, top = y + h - H;
    G.box(x, y, w, h, 10, 'rgba(160,210,240,.06)');
    G.box(x + 2, top, w - 4, H - 2, r.s.aq ? 4 : 6, r.s.aq ? 'rgba(120,180,220,.16)' : 'rgba(160,210,240,.05)');
    const col = tint(r); if (col) G.box(x + 2, top, w - 4, H - 2, 4, col);
    if (v.show !== false) v.parts.draw(x + 4, top + 4, w - 8, H - 36, dt);
    c.strokeStyle = '#bfe2f2'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y); c.stroke();
    if (!r.s.aq) { G.box(x + 2, top - 14, w - 4, 14, 3, '#8798a8'); if (top - 14 > y + 4) G.box(x + w / 2 - 8, y - 6, 16, top - y - 8, 3, '#8798a8'); }
    G.box(x + 4, y + h - 30, w - 8, 27, 5, 'rgba(11,20,32,.72)');
    G.text(r.s.aq ? `${Math.round(r.V * 1000)} mL` : `${r.V} L`, x + w - 12, y + h - 16, 17, WHITE, 'right', 800);
    G.text(`${Math.round(r.T)} °C`, x + 12, y + h - 16, 17, r.T > r.s.Tstart + 1 ? '#ffb38a' : r.T < r.s.Tstart - 1 ? '#8fd0ff' : WHITE, 'left', 800);
    if (r.cat) G.text('catalyst in', x + w / 2, y + h - 16, 16, GOLD, 'center', 800);
  }
  const verdict = r => {
    const [f, b] = r.rates();
    if (r.settled()) return ['At equilibrium. Both reactions keep going at the same rate.', GOLD];
    return f > b ? ['Forward reaction is faster  →', FWD] : ['←  Reverse reaction is faster', REV];
  };
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 4 ? 4 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * p; };

  // o: { x, y, w, h, title, hist, lines: [[label, colour, get(point)]], span, t1, marks, dash }
  function plot(o) {
    const L = o.x + 62, R = o.x + o.w - (o.pad || 78), T = o.y + 34, B = o.y + o.h - 30, span = o.span || 40, t1 = o.fixed || Math.max(span, o.t1), t0 = t1 - span;
    const pts = o.hist.filter(p => p.t >= t0 - 0.2 && p.t <= o.t1 + 1e-6);
    const max = nice(1.08 * Math.max(1e-12, ...pts.map(p => Math.max(...o.lines.map(l => l[2](p))))));
    const X = t => L + (t - t0) / span * (R - L), Y = v => B - v / max * (B - T);
    G.box(o.x, o.y, o.w, o.h, 10, '#16283a'); G.text(o.title, o.x + 14, o.y + 17, 16, '#cfe3f3', 'left', 700);
    for (let i = 0; i <= 4; i++) { const v = max * i / 4; G.line([[L, Y(v)], [R, Y(v)]], i ? '#2b4158' : '#6d849a', i ? 1 : 2); if (o.scale !== false && i % 2 === 0) G.text(o.fmt ? o.fmt(v) : String(+v.toPrecision(3)), L - 7, Y(v), 13, DIM, 'right'); }
    G.text('time →', (L + R) / 2, B + 15, 13, DIM);
    const c = G.ctx; c.save(); c.beginPath(); c.rect(L - 2, T - 4, R - L + 4, B - T + 8); c.clip();
    (o.marks || []).forEach(m => { if (m.t >= t0) { G.line([[X(m.t), T], [X(m.t), B]], '#7f97ad', 1.5, [5, 5]); } });
    o.lines.forEach(([, col, get, dash]) => { if (pts.length > 1) G.line(pts.map(p => [X(p.t), Y(get(p))]), col, 3.5, dash); });
    c.restore();
    (o.marks || []).forEach((m, i) => { if (m.t >= t0 && m.label) { const right = X(m.t) > (L + R) / 2; G.text(m.label, X(m.t) + (right ? -6 : 6), T + 4 + (i % 3) * 16, 14, GOLD, right ? 'right' : 'left', 700); } });
    if (pts.length) {     // line names, nudged apart so that they never overlap
      const last = pts[pts.length - 1], tags = o.lines.map(l => ({ l, y: Y(l[2](last)) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < tags.length; i++) tags[i].y = Math.max(tags[i].y, tags[i - 1].y + 18);
      const over = tags[tags.length - 1].y - B; if (over > 0) { tags[tags.length - 1].y = B; for (let i = tags.length - 2; i >= 0; i--) tags[i].y = Math.min(tags[i].y, tags[i + 1].y - 18); }
      tags.forEach(q => G.text(q.l[0], Math.min(R, X(last.t)) + 8, q.y, 16, q.l[1], 'left', 800));
    }
  }
  const concLines = s => s.sp.map(([name], i) => [name, COL[name], p => p.c[i], i % 2 && s.sp.length > 2 ? [11, 7] : undefined]);
  const concPlot = (r, o) => plot(Object.assign({ title: 'concentration (mol/L)', hist: r.hist, lines: concLines(r.s), t1: r.t, marks: r.marks, fmt: v => E.sf(v, 2) }, o));
  const ratePlot = (r, o) => plot(Object.assign({ title: 'rate of each reaction', hist: r.hist, lines: [['forward', FWD, p => p.f], ['reverse', REV, p => p.b, [9, 6]]], t1: r.t, marks: r.marks.map(m => ({ t: m.t })), scale: false }, o));

  // Q runs along a track towards the K flag. Each big tick is ten times the last.
  function track(r, x, y, w, h) {
    const k = r.K(), q = r.Q(), mid = Math.log10(E.K(r.s, r.s.Tstart)), span = 2.6;
    const X = v => x + 40 + Math.max(0, Math.min(1, (Math.log10(v) - mid + span) / (2 * span))) * (w - 80), my = y + h * 0.56;
    G.box(x, y, w, h, 10, '#16283a');
    G.text('Q runs towards K', x + 14, y + 17, 16, '#cfe3f3', 'left', 700);
    G.box(x + 34, my - 6, w - 68, 12, 6, '#24384c');
    for (let p = Math.ceil(mid - span); p <= mid + span; p++) { G.line([[X(Math.pow(10, p)), my - 6], [X(Math.pow(10, p)), my + 6]], '#6d849a', 2); }
    G.text('mostly reactants', x + 34, y + h - 14, 13, DIM, 'left'); G.text('mostly products', x + w - 34, y + h - 14, 13, DIM, 'right');
    const kx = X(k), qx = q === 0 || Number.isNaN(q) ? x + 40 : q === Infinity ? x + w - 40 : X(q), done = r.settled();
    G.line([[kx, my + 14], [kx, my - 34]], GOLD, 4); G.box(kx - 1, my - 36, 28, 18, 3, GOLD); G.text('K', kx + 13, my - 27, 15, '#16283a', 'center', 800);
    G.dot(qx, my, 14, done ? GOLD : qx < kx ? FWD : REV); G.text('Q', qx, my + 1, 16, '#10202f', 'center', 800);
    const msg = done ? 'Q = K: at equilibrium' : qx < kx ? 'Q < K: goes forward' : 'Q > K: goes in reverse';
    G.text(msg, x + w - 14, y + 17, 16, done ? GOLD : qx < kx ? FWD : REV, 'right', 800);
  }
  function make(key, o) {
    const r = E.reactor(key, o), total = r.n.reduce((a, b) => a + b, 0), usual = r.s.start.reduce((a, b) => a + b, 0);
    // keep the number of drawn particles sensible for any mixture
    const u = o && o.n && (total / r.s.u > 90 || total / r.s.u < 25) ? r.s.u * total / usual : r.s.u;
    const v = { r, u, shownV: r.V, parts: null }; if (o && o.run) r.run(o.run);
    r.fwd = r.rev = 0; v.parts = particles(r, u); return v;
  }
  function step(v, dt) { if (dt > 0) { v.r.step(dt); v.parts.step(dt); } }
  function key(s, x, y, gap) { s.sp.forEach(([name], i) => { G.dot(x + i * gap, y, 7, COL[name]); G.text(name, x + 13 + i * gap, y, 16, WHITE, 'left', 700); }); }
  root.Vessel = { COL, make, step, vessel, verdict, plot, concPlot, ratePlot, track, key, FWD, REV, GOLD, DIM, WHITE };
})(window);
