// Light rays in two dimensions, shared by the Light Bench and the Eye Lab. No page needed, so tests can run it in Node.
//
// A piece is { kind, x, y, a (degrees), f (pixels), flat }:
//   'flat'   flat mirror          'mirror' curved mirror, f > 0 concave, f < 0 convex
//   'lens'   f > 0 convex, f < 0 concave; flat: true gives one flat side
//   'block'  rectangle            'prism'  60 degree triangle        'right' 45-90-45 triangle
//   'wall'   stops light (w, h)
// Mirrors face left when a = 0. Each piece has its own x axis along the direction light travels when a = 0.
(function (root) {
  'use strict';
  const GLASS = 1.5, H = 78, RAD = Math.PI / 180;
  const seg = (x1, y1, x2, y2, nx, ny, kind) => ({ t: 'seg', x1, y1, x2, y2, nx, ny, kind });
  // side: which half of the circle (+1 right, -1 left). out: +1 if the front normal points away from the centre.
  const arc = (cx, r, side, out, h, kind) => ({ t: 'arc', cx, r, side, out, h, kind });
  const sag = (r, h) => r - Math.sqrt(r * r - h * h);
  // Radius of each curved face from the focal length (lens maker's equation for a thin lens, or f = r / 2 for a mirror).
  const radius = p => (p.kind === 'mirror' ? 2 * Math.abs(p.f) : Math.abs(p.f) * (GLASS - 1) * (p.flat ? 1 : 2));
  const half = p => p.h || H;

  function poly(pts, kind) { // corners in clockwise order on the screen; normals point out
    return pts.map((a, i) => { const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return seg(a[0], a[1], b[0], b[1], dy / l, -dx / l, kind); });
  }
  const corners = p => {
    if (p.kind === 'block') return [[-60, -45], [60, -45], [60, 45], [-60, 45]];
    if (p.kind === 'prism') return [[0, -82], [71, 41], [-71, 41]];
    if (p.kind === 'right') return [[-50, -50], [50, 50], [-50, 50]];
    return [[-p.w / 2, -p.h / 2], [p.w / 2, -p.h / 2], [p.w / 2, p.h / 2], [-p.w / 2, p.h / 2]];
  };
  const EDGE = 4, MID = 4; // half thickness of a convex lens at its edge, and of a concave lens in the middle

  function surfaces(p) {
    const h = half(p);
    if (p.kind === 'flat') return [seg(0, -h, 0, h, -1, 0, 'mirror')];
    if (p.kind === 'mirror') { const r = radius(p); return [p.f > 0 ? arc(-r, r, 1, -1, h, 'mirror') : arc(r, r, -1, 1, h, 'mirror')]; }
    if (p.kind === 'lens') {
      const r = radius(p), s = sag(r, h), e = p.f > 0 ? EDGE : MID + s, ef = p.f > 0 ? EDGE : MID;
      const left = p.flat ? seg(-ef, -h, -ef, h, -1, 0, 'glass') : p.f > 0 ? arc(-(EDGE + s) + r, r, -1, 1, h, 'glass') : arc(-MID - r, r, 1, -1, h, 'glass');
      const right = p.f > 0 ? arc(EDGE + s - r, r, 1, 1, h, 'glass') : arc(MID + r, r, -1, -1, h, 'glass');
      const l = p.flat ? -ef : -e;
      return [left, right, seg(l, -h, e, -h, 0, -1, 'stop'), seg(l, h, e, h, 0, 1, 'stop')];
    }
    return poly(corners(p), p.kind === 'wall' ? 'stop' : 'glass');
  }

  // The shape to draw, in the piece's own coordinates.
  function outline(p) {
    const h = half(p), n = 16, curve = (c, side, up) => Array.from({ length: n + 1 }, (_, i) => { const y = (up ? 1 : -1) * (h - 2 * h * i / n); return [c.cx + side * Math.sqrt(c.r * c.r - y * y), y]; });
    if (p.kind === 'flat') return [[0, -h], [9, -h], [9, h], [0, h]];
    if (p.kind === 'mirror') { const c = surfaces(p)[0], face = curve(c, c.side, false); return [...face, ...[...face].reverse().map(([x, y]) => [x + 9, y])]; }
    if (p.kind === 'lens') { const [l, r] = surfaces(p); return [...(l.t === 'seg' ? [[l.x1, h], [l.x1, -h]] : curve(l, l.side, true)), ...curve(r, r.side, false)]; }
    return corners(p);
  }

  const toLocal = (p, x, y) => { const c = Math.cos(p.a * RAD || 0), s = Math.sin(p.a * RAD || 0), dx = x - p.x, dy = y - p.y; return [c * dx + s * dy, -s * dx + c * dy]; };
  const toWorld = (p, x, y) => { const c = Math.cos(p.a * RAD || 0), s = Math.sin(p.a * RAD || 0); return [p.x + c * x - s * y, p.y + s * x + c * y]; };
  const turn = (p, x, y, back) => { const c = Math.cos(p.a * RAD || 0), s = (back ? -1 : 1) * Math.sin(p.a * RAD || 0); return [c * x - s * y, s * x + c * y]; };

  function meet(s, ox, oy, dx, dy) { // nearest crossing in front of the ray: [distance, nx, ny]
    const MIN = 1e-4;
    if (s.t === 'seg') {
      const ex = s.x2 - s.x1, ey = s.y2 - s.y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) return null;
      const t = ((s.x1 - ox) * ey - (s.y1 - oy) * ex) / den, u = ((s.x1 - ox) * dy - (s.y1 - oy) * dx) / den;
      return t > MIN && u >= 0 && u <= 1 ? [t, s.nx, s.ny] : null;
    }
    const fx = ox - s.cx, b = fx * dx + oy * dy, c = fx * fx + oy * oy - s.r * s.r, q = b * b - c; if (q < 0) return null;
    for (const t of [-b - Math.sqrt(q), -b + Math.sqrt(q)]) {
      if (t <= MIN) continue; const x = ox + t * dx, y = oy + t * dy;
      if (Math.abs(y) <= s.h && Math.sign(x - s.cx) === s.side) return [t, s.out * (x - s.cx) / s.r, s.out * y / s.r];
    }
    return null;
  }

  // ray: { x, y, a }. opts: { n: glass index, medium: index outside, max: longest last stretch }
  // Returns { pts, hits: [{ i, kind: 'reflect' | 'in' | 'out' | 'total', piece, angIn, angOut, nx, ny }], dx, dy, stopped }
  function trace(ray, pieces, opts) {
    const o = opts || {}, n = o.n || GLASS, med = o.medium || 1, far = o.max || 2400;
    let x = ray.x, y = ray.y, dx = Math.cos(ray.a * RAD), dy = Math.sin(ray.a * RAD);
    const pts = [[x, y]], hits = [], faces = pieces.map(surfaces);
    for (let k = 0; k < 40; k++) {
      let best = null;
      pieces.forEach((p, j) => { const [lx, ly] = toLocal(p, x, y), [ldx, ldy] = turn(p, dx, dy, true); faces[j].forEach(s => { const m = meet(s, lx, ly, ldx, ldy); if (m && (!best || m[0] < best.t)) { const [nx, ny] = turn(p, m[1], m[2]); best = { t: m[0], nx, ny, s, p, j }; } }); });
      if (!best) { pts.push([x + dx * far, y + dy * far]); return { pts, hits, dx, dy, stopped: false }; }
      x += best.t * dx; y += best.t * dy; pts.push([x, y]);
      let { nx, ny } = best, cos = -(dx * nx + dy * ny);
      const inside = cos < 0;
      if (best.s.kind === 'stop' || (best.s.kind === 'mirror' && inside)) return { pts, hits, dx, dy, stopped: true };
      if (inside) { nx = -nx; ny = -ny; cos = -cos; }
      const angIn = Math.acos(Math.min(1, cos)) / RAD, hit = { i: pts.length - 1, piece: best.j, angIn, nx, ny };
      const bounce = () => { dx += 2 * cos * nx; dy += 2 * cos * ny; hit.angOut = angIn; };
      if (best.s.kind === 'mirror') { hit.kind = 'reflect'; bounce(); } else {
        const e = inside ? n / med : med / n, k2 = 1 - e * e * (1 - cos * cos);
        if (k2 < 0) { hit.kind = 'total'; bounce(); } else {
          const ct = Math.sqrt(k2); dx = e * dx + (e * cos - ct) * nx; dy = e * dy + (e * cos - ct) * ny;
          hit.kind = inside ? 'out' : 'in'; hit.angOut = Math.acos(Math.min(1, ct)) / RAD;
        }
      }
      hits.push(hit);
    }
    return { pts, hits, dx, dy, stopped: true };
  }

  // Parallel or spreading rays from a ray box at (x, y) pointing along a. gap is in pixels for parallel rays, degrees for spreading ones.
  function fan(b) {
    const out = [], m = (b.rays - 1) / 2, c = Math.cos(b.a * RAD), s = Math.sin(b.a * RAD);
    for (let i = 0; i < b.rays; i++) { const k = (i - m) * b.gap; out.push(b.spread ? { x: b.x, y: b.y, a: b.a + k } : { x: b.x - s * k, y: b.y + c * k, a: b.a }); }
    return out;
  }
  // The point closest to every outgoing ray, found by least squares. ahead: true if the light really goes through it. null for parallel rays.
  function focus(traces) {
    let a = 0, b = 0, c = 0, p = 0, q = 0;
    const L = traces.map(t => { const e = t.pts[t.pts.length - 2]; const [dx, dy] = [t.dx, t.dy]; const xx = 1 - dx * dx, xy = -dx * dy, yy = 1 - dy * dy; a += xx; b += xy; c += yy; p += xx * e[0] + xy * e[1]; q += xy * e[0] + yy * e[1]; return { e, dx, dy }; });
    const det = a * c - b * b; if (det < 1e-5) return null;
    const x = (c * p - b * q) / det, y = (a * q - b * p) / det, t = L.map(r => (x - r.e[0]) * r.dx + (y - r.e[1]) * r.dy);
    const miss = Math.max(...L.map(r => Math.abs((x - r.e[0]) * r.dy - (y - r.e[1]) * r.dx)));
    return { x, y, miss, ahead: t.every(v => v > 0) };
  }
  // How close a traced path comes to a point, counting only the part after hit number `after`.
  function nearest(t, x, y, after) {
    let best = Infinity; const first = after ? (t.hits[after - 1] ? t.hits[after - 1].i : Infinity) : 0;
    for (let i = first; i < t.pts.length - 1; i++) { const [ax, ay] = t.pts[i], [bx, by] = t.pts[i + 1], l = (bx - ax) ** 2 + (by - ay) ** 2, u = l ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)) : 0; best = Math.min(best, Math.hypot(ax + u * (bx - ax) - x, ay + u * (by - ay) - y)); }
    return best;
  }
  // Thin lens or curved mirror: d is the object distance. Image distance v (negative: virtual) and magnification m (negative: upside down).
  function image(f, d) { if (!isFinite(f)) return { v: -d, m: 1 }; if (Math.abs(d - f) < 1e-9) return { v: Infinity, m: -Infinity }; const v = f * d / (d - f); return { v, m: -v / d }; }

  // White light: seven colours that add up to white. The spread of n is larger than in real glass, so that it can be seen.
  const SPECTRUM = [['red', [110, 0, 0], 1.485], ['orange', [75, 28, 0], 1.492], ['yellow', [50, 62, 0], 1.499], ['green', [0, 95, 10], 1.507], ['cyan', [0, 60, 65], 1.515], ['blue', [0, 10, 110], 1.524], ['violet', [20, 0, 70], 1.534]].map(([name, rgb, n]) => ({ name, rgb, n }));

  // ---- Out-of-focus pictures: average many copies shifted around a disc, which is what a blurred point really is. ----
  const DISC = [[0, 0]]; [[0.38, 6], [0.72, 11], [1, 16]].forEach(([r, n]) => { for (let i = 0; i < n; i++) DISC.push([r * Math.cos(i * 2 * Math.PI / n + r), r * Math.sin(i * 2 * Math.PI / n + r)]); });
  function blurDraw(c, src, x, y, w, h, r) { c.save(); const a = c.globalAlpha; (r < 0.6 ? [[0, 0]] : DISC).forEach(([u, v], i) => { c.globalAlpha = a / (i + 1); c.drawImage(src, x + u * r, y + v * r, w, h); }); c.restore(); }

  const api = { GLASS, H, RAD, EDGE, sag, radius, surfaces, outline, toLocal, toWorld, trace, fan, focus, nearest, image, SPECTRUM, blurDraw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Optics = api;
})(typeof window === 'undefined' ? globalThis : window);
