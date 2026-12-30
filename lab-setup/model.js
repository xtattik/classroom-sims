// Lab Setup Builder: where things are, what rests on what, and the setup checks. No drawing in here.
// World coordinates are millimetres: x to the right, y up, the bench top is y = 0. z is depth, for the 3D view only.
(function (root) {
  const K = typeof module !== 'undefined' ? require('./kit.js') : root.LabKit;
  const { KIT, LINKS, geom } = K;
  const rad = a => a * Math.PI / 180;

  const fresh = () => ({ v: 1, title: '', items: [], links: [], next: 1 });
  const byId = (s, id) => s.items.find(i => i.id === id);

  // Item coordinates to world coordinates, and back.
  function toWorld(it, x, y) {
    if (it.flip) x = -x;
    const a = rad(it.rot || 0), c = Math.cos(a), s = Math.sin(a);
    return [it.x + x * c - y * s, it.y + x * s + y * c];
  }
  function dirWorld(it, x, y) { const o = toWorld(it, 0, 0), p = toWorld(it, x, y); return [p[0] - o[0], p[1] - o[1]]; }
  function bounds(it) {
    const b = geom(it).box, c = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => toWorld(it, p[0], p[1]));
    return [Math.min(...c.map(p => p[0])), Math.min(...c.map(p => p[1])), Math.max(...c.map(p => p[0])), Math.max(...c.map(p => p[1]))];
  }
  function allBounds(s) {
    let b = null;
    const grow = q => { b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); };
    s.items.forEach(i => { const q = bounds(i); if (geom(i).hot && i.t !== 'hotplate') q[3] += 90; grow(q); });
    s.links.forEach(l => linkPath(s, l).forEach(p => grow([p[0], p[1], p[0], p[1]])));
    return b;
  }

  function add(s, t, v, x, y, extra) {
    if (LINKS[t]) {
      const l = Object.assign({ id: s.next++, t, lab: !s.links.some(k => k.t === t), a: { x: x - 90, y }, b: { x: x + 90, y } }, t === 'wire' ? { c: s.links.filter(k => k.t === 'wire').length % 2 ? 'black' : 'red' } : {}, extra);
      s.links.push(l); return l;
    }
    const d = KIT[t], it = Object.assign({ id: s.next++, t, v: v === undefined || v === null ? d.d || 0 : v, x, y, z: 0, rot: 0, flip: false, on: null, lab: !d.nolabel, p: {} }, extra);
    // A second copy of the same thing starts without a label, because one label is enough.
    if (!(extra && 'lab' in extra) && s.items.some(i => i.lab && K.defaultName(i) === K.defaultName(it))) it.lab = false;
    s.items.push(it); return it;
  }
  function kids(s, id, out) {
    out = out || [];
    s.items.forEach(i => { if (i.on === id && !out.includes(i)) { out.push(i); kids(s, i.id, out); } });
    return out;
  }
  function remove(s, id) {
    s.items.forEach(i => { if (i.on === id) i.on = null; });
    s.links.forEach(l => ['a', 'b'].forEach(e => { if (l[e].it === id) { const p = endPoint(s, l, e); l[e] = { x: p[0], y: p[1] }; } }));
    s.items = s.items.filter(i => i.id !== id); s.links = s.links.filter(l => l.id !== id);
  }
  function moveBy(s, it, dx, dy) { [it].concat(kids(s, it.id)).forEach(i => { i.x += dx; i.y += dy; }); }
  function setDepth(s, it, z) { const d = z - (it.z || 0); [it].concat(kids(s, it.id)).forEach(i => { i.z = (i.z || 0) + d; }); }
  function pivot(it) { const g = geom(it), b = g.box; return KIT[it.t].piv || (g.grip && !g.gripAll ? [g.gripX || 0, (g.grip[0] + g.grip[1]) / 2] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]); }
  // Turn an item about its middle (or where a clamp holds it), keeping that point still.
  function turn(it, rot) { const p = pivot(it), a = toWorld(it, p[0], p[1]); it.rot = ((rot + 180) % 360 + 360) % 360 - 180; const b = toWorld(it, p[0], p[1]); it.x += a[0] - b[0]; it.y += a[1] - b[1]; }

  // Height of the outside profile where its radius is r: how far a funnel sinks into an opening.
  function sinkAt(outer, r) {
    let y = null;
    for (let i = 1; i < outer.length; i++) { const a = outer[i - 1], b = outer[i]; if (a[0] <= r && b[0] > r) y = a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); }
    return y;
  }
  // The arm of a clamp or ring: how short and long it can be, and making it a new length.
  // Whatever it holds, or hangs from it, goes with it.
  const reachLimits = it => [it.t === 'ring' ? 60 : Math.ceil((it.p.jr || 13) + 32), 300];
  function setReach(s, it, mm) {
    const was = toWorld(it, it.p.reach || 110, 0), lim = reachLimits(it), L = Math.round(Math.max(lim[0], Math.min(lim[1], mm)) * 10) / 10;
    it.p = Object.assign({}, it.p, { reach: L }); const now = toWorld(it, L, 0);
    s.items.filter(i => i.on === it.id).forEach(i => moveBy(s, i, now[0] - was[0], now[1] - was[1]));
  }
  const upright = it => Math.abs(it.rot || 0) < 0.5;
  // The inside bottom under a mouth, looking through bungs and still heads to the flask below.
  function floorOf(s, o, m) {
    if (m.floor !== null) return toWorld(o, m.x, m.floor)[1];
    const p = o.on && byId(s, o.on);
    if (p && geom(p).mouths.length) { const q = geom(p).mouths[0]; return floorOf(s, p, q); }
    return -Infinity;
  }

  // Put an item where it would really end up when you let go of it: on the bench, on a tripod, in a ring,
  // held by a clamp, in the neck of a flask, or hanging from a hook. Whatever it holds moves with it.
  function settle(s, it, stretch) {
    const d = KIT[it.t], g = geom(it), x0 = it.x, y0 = it.y, mine = new Set([it].concat(kids(s, it.id)).map(i => i.id));
    const others = s.items.filter(o => !mine.has(o.id)), done = (on, x, y) => { it.on = on; moveBy(s, it, x - it.x, y - it.y); return it; };
    if (it.auto) { it.rot = 0; it.auto = false; }
    const near = (a, b, lim) => Math.hypot(a[0] - b[0], a[1] - b[1]) < lim;

    if (d.slide) {   // bosshead on a retort stand
      let best = null;
      others.forEach(o => { const q = geom(o).pole; if (q && Math.abs(o.x - it.x) < 45 && (!best || Math.abs(o.x - it.x) < Math.abs(best.x - it.x))) best = o; });
      if (!best) return done(null, x0, y0);
      const q = geom(best).pole, y = Math.max(best.y + q[0], Math.min(best.y + q[1], it.y));
      it.z = best.z; done(best.id, best.x, y);
      if (g.jaw && !kids(s, it.id).length) {   // stretch the arm to reach something that can be held
        let grab = null, gap = stretch || 45; const dir = it.flip ? -1 : 1;
        others.forEach(o => { const h = holdPoint(o, y); if (!h) return; const reach = (h[0] - it.x) * dir, off = Math.abs(reach - (it.p.reach || 110)); if (reach > 45 && reach < 230 && off < gap) { gap = off; grab = [o, reach, h[1]]; } });
        if (grab) { it.p = Object.assign({}, it.p, { reach: Math.round(grab[1] * 10) / 10, jr: grab[2] }); if (!grab[0].on) grab[0].on = it.id; }
      }
      return it;
    }
    if (g.join) {    // condenser on the side arm of a still head
      for (const o of others) { const h = geom(o); if (!h.arm) continue; const a = toWorld(o, h.arm[0], h.arm[1]);
        const end = toWorld(it, g.join[0], g.join[1]);
        if (near(a, end, 45)) { it.rot = o.flip ? -h.arm[2] : h.arm[2]; const e = toWorld(it, g.join[0], g.join[1]); it.z = o.z; return done(o.id, it.x + a[0] - e[0], it.y + a[1] - e[1]); } }
    }
    if (g.hang && upright(it)) {
      const top = toWorld(it, g.hang[0], g.hang[1]); let best = null, bd = 24;
      others.forEach(o => geom(o).hooks.forEach(h => { const w = toWorld(o, h[0], h[1]), q = Math.hypot(w[0] - top[0], w[1] - top[1]); if (q < bd) { bd = q; best = [o, w]; } }));
      s.links.forEach(l => ['a', 'b'].forEach(e => { if (l.t !== 'string') return; if (l[e].it === undefined) { const q = Math.hypot(l[e].x - top[0], l[e].y - top[1]); if (q < bd) { bd = q; best = [null, [l[e].x, l[e].y], l, e]; } } }));
      if (best) { it.z = best[0] ? best[0].z : it.z; if (best[2]) best[2][best[3]] = { it: it.id, port: g.ports.top ? 'top' : 'hook' }; return done(best[0] ? best[0].id : null, best[1][0] - g.hang[0], best[1][1] - g.hang[1]); }
      if (s.links.some(l => l.t === 'string' && (l.a.it === it.id || l.b.it === it.id))) return done(null, x0, y0);
    }
    if (d.plug) {    // bungs and still heads fit the neck they are pushed into
      let best = null, bd = 40;
      others.forEach(o => { if (KIT[o.t].plug && it.t === 'stillhead') return; geom(o).mouths.forEach((m, i) => { if (m.r < 4.5 || m.r > 26) return; const w = toWorld(o, m.x, m.y), q = Math.hypot(w[0] - it.x, w[1] - it.y); if (q < bd) { bd = q; best = [o, m, w]; } }); });
      if (best) { it.p = Object.assign({}, it.p, { r: Math.round(best[1].r * 10) / 10 }); it.rot = best[0].rot || 0; it.z = best[0].z; return done(best[0].id, best[2][0], best[2][1]); }
      return done(null, x0, Math.max(y0, 14));
    }
    if (it.t === 'saltbridge') {   // spans two neighbouring beakers
      const m = []; others.forEach(o => { if (['beaker', 'conical', 'testtube', 'gasjar'].includes(o.t) && upright(o)) m.push(o); });
      let best = null, bd = 90;
      m.forEach(a => m.forEach(b => { if (a.x >= b.x || b.x - a.x > 260) return; const c = (a.x + b.x) / 2, q = Math.abs(c - it.x) + Math.max(0, it.y - Math.max(geom(a).box[3] + a.y, geom(b).box[3] + b.y)) * 0.5; if (q < bd) { bd = q; best = [a, b]; } }));
      if (best) { const ga = geom(best[0]), gb = geom(best[1]), l = best[0].x + ga.rmax * 0.42, r = best[1].x - gb.rmax * 0.42; it.p = Object.assign({}, it.p, { span: Math.round(r - l) }); it.z = best[0].z;
        return done(best[0].id, (l + r) / 2, Math.max(best[0].y + ga.box[3], best[1].y + gb.box[3]) - 82 + 14); }
      return done(null, x0, y0);
    }
    if (d.rodlike) { // thermometers, stirring rods, electrodes: inside a container or through a bung
      let best = null, bd = 1e9; const lean = d.lean && it.rot !== 0 && it.auto2; if (lean) { it.rot = 0; it.auto2 = false; }
      const width = it.t === 'electrode' && it.v ? 7 : it.t === 'pipette' && !it.v ? 3.6 : 3;
      others.forEach(o => { if (Math.abs(o.rot || 0) > 30) return; geom(o).mouths.forEach(m => { const w = toWorld(o, m.x, m.y), r = m.r, dx = Math.abs(it.x - w[0]); if (r < width || dx > r + 12 || it.y > w[1] + 25 || it.y < floorOf(s, o, m) - 40) return; const q = dx + (m.r > 5 ? 8 : 0); if (q < bd) { bd = q; best = [o, m, w]; } }); });
      if (best) { const [o, m, w] = best, fl = floorOf(s, o, m), lim = Math.max(0, m.r - width), H = w[1] - fl; it.z = o.z;
        if (d.lean && lim > 9 && H > 25 && H < 170) { const left = it.x <= w[0] ? 1 : -1, wide = Math.max(8, geom(o).outer ? geom(o).rbase - 3 : lim), a = Math.atan2(lim + wide * 0.85, H) * 180 / Math.PI; it.rot = Math.min(48, a) * left; it.auto2 = true; it.on = o.id; it.x = w[0] + left * wide * 0.85; it.y = fl + 3; return it; }
        return done(o.id, w[0] + Math.max(-lim, Math.min(lim, it.x - w[0])), Math.max(it.y, fl === -Infinity ? it.y : fl + (it.t === 'pipette' ? 4 : 2))); }
      const c = clampFor(others, it, g); if (c) return done(c[0].id, c[1], it.y);
      return done(null, x0, y0);
    }
    if (!upright(it)) { const c = clampFor(others, it, g); if (c) return done(c[0].id, it.x + c[1] - c[2], it.y); return done(null, x0, y0); }

    // Everything else falls until something catches it.
    const cand = [], low = it.y + 16;
    // A burner slides to the middle of the tripod it is under.
    if (['bunsen', 'spirit'].includes(it.t)) { const t = others.find(o => o.t === 'tripod' && Math.abs(o.x - it.x) < 30 && it.y < o.y + 100); if (t) it.x = t.x; }
    if (d.sit !== false) cand.push({ y: 0, x: it.x, on: null });
    others.forEach(o => { if (!upright(o)) return; const h = geom(o); let nested = false;
      h.mouths.forEach(m => { const mx = toWorld(o, m.x, m.y), dx = Math.abs(mx[0] - it.x);
        if (d.nest && g.outer && g.rbase <= m.r && g.rmax > m.r && dx < m.r + 14) { const y = mx[1] - sinkAt(g.outer, m.r); if (y <= low + 14) { cand.push({ y, x: mx[0], on: o.id, z: o.z }); nested = true; } }
        else if (g.rmax <= m.r && m.floor !== null && dx < m.r + 4 && d.sit !== false) { const y = toWorld(o, m.x, m.floor)[1], tight = g.rmax > m.r * 0.6, lim = m.r - g.rmax; if (y <= low) cand.push({ y, x: tight ? mx[0] : mx[0] + Math.max(-lim, Math.min(lim, it.x - mx[0])), on: o.id, z: o.z }); } });
      if (!nested && (d.sit !== false || it.t === 'funnel')) h.surf.forEach(f => { const a = toWorld(o, f[0], f[2]), b = toWorld(o, f[1], f[2]), l = Math.min(a[0], b[0]), r = Math.max(a[0], b[0]); if (a[1] > low) return;
        if (o.t === 'ring' && g.outer && g.rmax < 34) return;
        const mid = (l + r) / 2, centre = r - l < 160 && Math.abs(mid - it.x) < 18; if (it.x >= l && it.x <= r) cand.push({ y: a[1], x: centre ? mid : it.x, on: o.id, z: o.z }); });
      if (h.slope && ['trolley', 'block', 'mass', 'bob', 'lump'].includes(it.t)) { const a = toWorld(o, h.slope[0], h.slope[1]), b = toWorld(o, h.slope[2], h.slope[3]), t = (it.x - a[0]) / (b[0] - a[0]);
        if (t > 0.02 && t < 0.98) { const y = a[1] + t * (b[1] - a[1]); if (y <= low + 40) cand.push({ y, x: it.x, on: o.id, z: o.z, rot: Math.atan((b[1] - a[1]) / (b[0] - a[0])) * 180 / Math.PI }); } }
    });
    cand.sort((a, b) => b.y - a.y);
    const c = clampFor(others, it, g), top = cand[0];
    if (c && !(top && top.on && Math.abs(top.y - it.y) < 16)) return done(c[0].id, it.x + c[1] - c[2], it.y);
    if (!top) return done(null, x0, y0);
    if (top.z !== undefined) it.z = top.z;
    done(top.on, top.x, top.y);
    if (top.rot !== undefined) { it.rot = top.rot; it.auto = true; }
    return it;
  }
  // Where a clamp at height y would hold item o: [world x, radius], or null.
  function holdPoint(o, y) {
    const g = geom(o); if (!g.grip) return null;
    const x = g.gripX || 0;
    if (g.gripAll) { const p = toWorld(o, 0, 0); return Math.abs(p[1] - y) < 20 ? [p[0], 16] : null; }
    const a = toWorld(o, x, g.grip[0]), b = toWorld(o, x, g.grip[1]), lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]);
    if (y < lo - 6 || y > hi + 6 || Math.abs(b[1] - a[1]) < 5) return null;
    const t = (y - a[1]) / (b[1] - a[1]), ly = g.grip[0] + t * (g.grip[1] - g.grip[0]);
    return [a[0] + t * (b[0] - a[0]), gripRadius(o, ly)];
  }
  function gripRadius(o, y) { const g = geom(o); return g.gripX ? 9 : g.outer ? K.radiusAt(g.outer, y) : { burette: 7, thermometer: 3.2, condenser: 15, pipette: 3.4, stirrer: 3, newton: 13, electrode: 7, probe: 2 }[o.t] || 6; }
  function clampFor(others, it, g) {
    if (!g.grip) return null;
    let best = null, bd = 26;
    others.forEach(o => { const j = geom(o).jaw; if (!j) return; const w = toWorld(o, j[0], j[1]), h = holdPoint(it, w[1]); if (!h) return; const q = Math.abs(h[0] - w[0]); if (q < bd) { bd = q; best = [o, w[0], h[0], h[1]]; } });
    if (best) { best[0].p = Object.assign({}, best[0].p, { jr: Math.round(best[3] * 10) / 10 }); it.z = best[0].z; }
    return best;
  }

  // --- Tubing, wires and string -----------------------------------------------
  function port(s, id, name) {
    const it = byId(s, id); if (!it) return null;
    const q = geom(it).ports[name]; if (!q) return null;
    const w = toWorld(it, q[0], q[1]), d = dirWorld(it, q[2], q[3]);
    return { x: w[0], y: w[1], dx: d[0], dy: d[1], z: it.z || 0, dz: q[4] || 0 };
  }
  function endPoint(s, l, e) { const q = l[e]; if (q.it !== undefined) { const p = port(s, q.it, q.port); if (p) return [p.x, p.y]; } return [q.x || 0, q.y || 0]; }
  const LIKES = { tube: /^(gas|tube|water in|water out)$/, wire: /^([+-]|top|left|right)$/, string: /^(hook|top|left|right|pulley top|pulley side|bottom)$/ };
  const WIRED = ['powerpack', 'voltmeter', 'ammeter', 'electrode', 'globe', 'switch', 'cell'];
  function allPorts(s, t) {
    const out = [];
    s.items.forEach(i => { if (t === 'wire' && !WIRED.includes(i.t)) return; if (t === 'string' && WIRED.includes(i.t)) return; if (t === 'tube' && WIRED.includes(i.t)) return;
      Object.keys(geom(i).ports).forEach(n => { if (LIKES[t].test(n)) { const p = port(s, i.id, n); out.push({ it: i.id, port: n, x: p.x, y: p.y }); } }); });
    return out;
  }
  function snapEnd(s, l, e, x, y, lim) {
    let best = null, bd = lim || 24; const other = l[e === 'a' ? 'b' : 'a'];
    allPorts(s, l.t).forEach(p => { if (other.it === p.it && other.port === p.port) return; const q = Math.hypot(p.x - x, p.y - y); if (q < bd) { bd = q; best = p; } });
    l[e] = best ? { it: best.it, port: best.port } : { x, y };
    return best;
  }
  // The curve a tube or wire follows: [x, y, z] points. String is straight.
  function linkPath(s, l) {
    const end = e => { const q = l[e]; const p = q.it !== undefined && port(s, q.it, q.port); return p || { x: q.x || 0, y: q.y || 0, dx: 0, dy: 0, z: q.z || (l.t === 'tube' ? 110 : 0), dz: 0 }; };
    const a = end('a'), b = end('b'), A = [a.x, a.y, a.z + a.dz], B = [b.x, b.y, b.z + b.dz];
    if (l.t === 'string') return [A, B];
    const D = Math.hypot(b.x - a.x, b.y - a.y), k = Math.min(150, Math.max(24, D * 0.42)), sag = l.t === 'wire' ? 0.10 : 0.16;
    const c = (p, sx) => p.dx || p.dy ? [p.x + p.dx * k, p.y + p.dy * k - (p.dy > 0.5 ? 0 : D * sag * 0.4)] : [p.x + sx * D * 0.3, p.y - D * sag];
    const c1 = c(a, b.x > a.x ? 1 : -1), c2 = c(b, b.x > a.x ? -1 : 1), r = LINKS[l.t].r, out = [];
    for (let i = 0; i <= 28; i++) { const t = i / 28, u = 1 - t, f = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      let y = f[0] * A[1] + f[1] * c1[1] + f[2] * c2[1] + f[3] * B[1]; if (i && i < 28) y = Math.max(y, Math.min(r, Math.max(A[1], B[1])));
      out.push([f[0] * A[0] + f[1] * c1[0] + f[2] * c2[0] + f[3] * B[0], y, u * A[2] + t * B[2] + (l.t === 'wire' ? 0 : 0)]); }
    return out;
  }

  // --- Liquid ----------------------------------------------------------------
  // The filled part of a container as a polygon in world coordinates. The surface stays level when the container tilts.
  function insidePolygon(it) { const p = geom(it).inner; return p ? p.map(q => toWorld(it, q[0], q[1])).concat(p.slice().reverse().map(q => toWorld(it, -q[0], q[1]))) : null; }
  function clipBelow(poly, level) {
    const out = [];
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], ia = a[1] <= level, ib = b[1] <= level; if (ia) out.push(a); if (ia !== ib) { const t = (level - a[1]) / (b[1] - a[1]); out.push([a[0] + t * (b[0] - a[0]), level]); } });
    return out;
  }
  const area = p => Math.abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
  function liquidLevel(it, vol) {
    const g = geom(it), top = K.heightFor(g.inner, vol);
    if (upright(it)) return it.y + top;
    const up = Object.assign({}, it, { rot: 0, x: 0, y: 0 }), want = area(clipBelow(insidePolygon(up), top)), poly = insidePolygon(it);
    let lo = Math.min(...poly.map(p => p[1])), hi = Math.max(...poly.map(p => p[1]));
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (area(clipBelow(poly, m)) < want) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function volume(it) { const d = KIT[it.t], g = geom(it); if (!g.inner || !(d.ctl || []).includes('liq')) return 0; const v = it.p.vol === undefined ? d.liq0 || 0 : it.p.vol; return Math.max(0, Math.min(g.cap, v)); }
  function liquid(it) { const v = volume(it); if (!v) return null; const y = liquidLevel(it, v); return { level: y, poly: clipBelow(insidePolygon(it), y) }; }

  // --- Setup checks: the things a teacher would point out ----------------------
  function checks(s) {
    const out = [], say = (id, text) => out.push({ id, text }), at = t => s.items.filter(i => i.t === t);
    const over = (a, b) => Math.abs(a.x - b.x) < 40;
    s.items.filter(i => ['bunsen', 'spirit'].includes(i.t) && geom(i).hot).forEach(b => {
      if (!b.on || !['heatmat'].includes((byId(s, b.on) || {}).t)) say(b.id, 'Put a heat mat under the ' + (b.t === 'bunsen' ? 'Bunsen burner' : 'spirit burner') + ' to protect the bench.');
      const above = s.items.filter(i => i !== b && over(i, b) && i.y > b.y + 60);
      above.filter(i => ['beaker', 'conical', 'round', 'basin'].includes(i.t)).forEach(v => { const o = byId(s, v.on); if (o && o.t === 'tripod' && v.t !== 'basin') say(v.id, 'Glassware needs a gauze mat between it and the tripod, to spread the heat.'); });
      above.filter(i => ['cylinder', 'volumetric'].includes(i.t)).forEach(v => say(v.id, 'Never heat ' + (v.t === 'cylinder' ? 'a measuring cylinder' : 'a volumetric flask') + '. It can crack, and its marks stop being accurate.'));
      above.filter(i => i.t === 'crucible').forEach(v => { const o = byId(s, v.on); if (o && o.t !== 'pipeclay') say(v.id, 'A crucible sits in a pipe-clay triangle, so the flame can heat it directly.'); });
      above.forEach(v => { const plug = s.items.find(i => i.on === v.id && i.t === 'bung' && i.v === 0); if (plug) say(plug.id, 'This container is being heated with a solid stopper in it. Gas can’t escape, so the pressure would build up. Use a delivery tube or take the stopper out.'); });
    });
    if (at('bunsen').length && !s.links.some(l => l.t === 'tube' && [l.a, l.b].some(e => (byId(s, e.it) || {}).t === 'bunsen'))) say(at('bunsen')[0].id, 'Optional: add rubber tubing to the Bunsen burner’s gas inlet.');
    s.items.filter(i => geom(i).wobbly && upright(i) && i.t !== 'testtube').forEach(i => { const o = byId(s, i.on); if (!o || !['clamp', 'ring'].includes(o.t)) { if (!s.items.some(c => c.t === 'clamp' && Math.abs(toWorld(c, geom(c).jaw[0], 0)[0] - i.x) < 4 && holdPoint(i, c.y))) say(i.id, 'A round-bottom flask can’t stand by itself. Hold its neck with a clamp on a retort stand.'); } });
    at('testtube').filter(i => upright(i) && (!i.on || !['rack', 'clamp', 'beaker', 'peg', 'trough', 'foamcup'].includes(byId(s, i.on).t)) && !at('peg').some(p => Math.abs(p.x - i.x) < 14)).slice(0, 1).forEach(i => say(i.id, 'A test tube can’t stand by itself. Put it in a rack or a beaker, or hold it with a clamp.'));
    s.items.filter(i => KIT[i.t].slide && !i.on).forEach(i => say(i.id, 'This clamp isn’t on a retort stand. Drag it onto the upright rod.'));
    s.items.filter(i => i.t === 'burette' && !i.on).forEach(i => say(i.id, 'The burette isn’t held by anything. Use a clamp on a retort stand.'));
    s.items.filter(i => i.t === 'funnel' && !i.on).forEach(i => say(i.id, 'Rest the filter funnel in a flask or a ring clamp.'));
    s.items.filter(i => i.t === 'thermometer' && i.on).forEach(i => { let o = byId(s, i.on); while (o && !geom(o).inner) o = byId(s, o.on); if (o && volume(o) && upright(i) && upright(o)) { const l = liquid(o), fl = toWorld(o, 0, geom(o).inner[0][1])[1]; if (i.y > l.level) { if (!s.items.some(q => q.t === 'stillhead')) say(i.id, 'The thermometer’s bulb is above the liquid. Lower it if you want the liquid’s temperature.'); } else if (i.y - fl < 5) say(i.id, 'The thermometer is touching the bottom, so it would read the glass. Lift it a little.'); } });
    s.links.filter(l => l.a.it === undefined || l.b.it === undefined).forEach(l => { if (l.t !== 'tube') say(l.id, 'One end of the ' + l.t + ' isn’t joined to anything.'); });
    if (s.items.length > 1 && !s.items.some(i => i.lab)) say(null, 'Your diagram has no labels yet.');
    return out;
  }
  const api = { fresh, byId, toWorld, dirWorld, bounds, allBounds, add, kids, remove, moveBy, setDepth, turn, pivot, settle, setReach, reachLimits, port, endPoint, allPorts, snapEnd, linkPath, insidePolygon, clipBelow, liquid, liquidLevel, volume, checks, upright };
  if (typeof module !== 'undefined') module.exports = api; else root.LabModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
