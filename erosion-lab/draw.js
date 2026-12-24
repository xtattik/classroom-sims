// Erosion Table Lab pictures. view() makes a picture of one tray, painted pixel by pixel from the grid of heights in model.js.
// The tray is seen from the front and a little above, so the front edge shows a slice through the soil.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.ErosionModel, { NX, NY, HILL, SHORE, LEVEL, POND } = M, TAU = Math.PI * 2;
  const UX = 7.4, SHEAR = 1.7, DY = 2.7, HZ = 6.2, TOP = 455, FULL = [975, 470];
  let c = null;
  const begin = () => { c = S.ctx; };
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const rnd = i => hash(i, 91);
  const GCOL = ['#a9b2bd', '#e8c173', '#8d5a36'], GRGB = [[158, 166, 176], [228, 190, 112], [122, 76, 45]];

  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 20;
    if (o.to) { S.line([[x, y], o.to], 'rgba(255,255,255,.8)', 2); S.dot(o.to[0], o.to[1], 4, '#fff'); }
    x = Math.max(w / 2 + 4, Math.min(996 - w / 2, x)); S.box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.9)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700); return w;
  }

  // One tray. Made once, then painted again only when the soil has changed.
  function view(scale) {
    const w = Math.round(FULL[0] * scale), h = Math.round(FULL[1] * scale), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), img = g.createImageData(w, h), px = img.data, ybuf = new Int16Array(w);
    const ux = UX * scale, sh = SHEAR * scale, dy = DY * scale, hz = HZ * scale, bottom = TOP * scale;
    const F = NY - 2;
    const at = (x, y, z) => [(x * ux + (F - y) * sh), bottom - (F - y) * dy - z * hz];
    let seen = null, tick = -1;
    const surface = (s, x, y) => { const i = Math.max(0, Math.min(NX - 2, Math.floor(x))), j = Math.max(0, Math.min(NY - 2, Math.floor(y))), u = x - i, v = y - j, k = j * NX + i, a = s.h; return a[k] * (1 - u) * (1 - v) + a[k + 1] * u * (1 - v) + a[k + NX] * (1 - u) * v + a[k + NX + 1] * u * v; };
    function paint(s) {
      if (seen === s && (tick === s.tick || (!s.over && s.tick - tick < 3))) return;
      seen = s; tick = s.tick; px.fill(0); for (let q = 0; q < w; q++) ybuf[q] = Math.min(h, bottom - Math.max(0, (q - (NX - 1) * ux) / sh) * dy);
      const { h: H, start, dep, flow } = s; let mudIn = s.left[2]; for (let k = 0; k < H.length; k++) if (k % NX >= SHORE) mudIn += dep[2][k];
      const murk = 1 - Math.exp(-mudIn / 90), W = [58 + 72 * murk, 132 - 34 * murk, 176 - 112 * murk], sub = 2;
      for (let row = F * sub; row >= 0; row--) {
        const y = row / sub, j = Math.min(NY - 2, Math.floor(y)), v = y - j, back = F - y, x0 = back * sh, y0 = bottom - back * dy, front = row === F * sub;
        for (let q = Math.ceil(x0); q < w; q++) {
          const x = (q - x0) / ux; if (x >= NX - 1.01) break;
          const i = Math.floor(x), u = x - i, k = j * NX + i, a = H[k], b = H[k + 1], d = H[k + NX], e = H[k + NX + 1], z = a * (1 - u) * (1 - v) + b * u * (1 - v) + d * (1 - u) * v + e * u * v;
          const near = k + (u > 0.5 ? 1 : 0) + (v > 0.5 ? NX : 0), lake = z < LEVEL || (s.p.pond && i >= POND[0] && i < POND[1] && z < POND[2]), level = i > SHORE - 2 ? LEVEL : POND[2], zz = lake ? level : z, yy = Math.max(0, Math.round(y0 - zz * hz));
          let R, G, B;
          const o = start[near] - z, D0 = Math.max(0, dep[0][near]), D1 = Math.max(0, dep[1][near]), D2 = Math.max(0, dep[2][near]), D = D0 + D1 + D2, grit = hash(Math.floor(x * 3), Math.floor(y * 3)), fleck = hash(Math.floor(x * 5), Math.floor(y * 5));
          const deep = clamp(o / 1.6); R = 124 + 78 * deep; G = 82 + 26 * deep; B = 50 + 4 * deep;
          if (D > 0.004) { // what landed here: each fleck is one kind of grain
            const kind = grit * D < D0 * 1.25 ? 0 : grit * D < D0 * 1.25 + D1 ? 1 : 2, m = clamp(D * 7), C = GRGB[kind]; R += (C[0] - R) * m; G += (C[1] - G) * m; B += (C[2] - B) * m;
          }
          const sx = (b - a) * (1 - v) + (e - d) * v, sy = (d - a) * (1 - u) + (e - b) * u, sl = Math.sqrt(1 + sx * sx * 1.4 + sy * sy * 3), li = clamp(0.38 + (0.62 - sx * 0.1 - sy * 0.75) / sl * 0.95) * (0.86 + fleck * 0.26);
          R *= li * 1.16; G *= li * 1.16; B *= li * 1.16;
          if (lake) { const dd = clamp((level - z) / 4.5), m = 0.35 + 0.42 * dd + 0.12 * murk, ww = i > SHORE - 2 ? 1 : 0.8; R += (W[0] - R) * m * ww; G += (W[1] - G) * m * ww; B += (W[2] - B) * m * ww; } else if (!s.over && flow[near] > 0.6) { const m = clamp(flow[near] * 0.09) * 0.75; R += (150 - R) * m; G += (190 - G) * m; B += (215 - B) * m; }
          for (let p = Math.min(ybuf[q], h) - 1; p >= yy; p--) { const t = (p * w + q) * 4; if (front && p > y0 - zz * hz + 1) continue; px[t] = R; px[t + 1] = G; px[t + 2] = B; px[t + 3] = 255; }
          if (front) { // the slice through the soil at the front of the tray
            const topY = y0 - z * hz, wy = y0 - level * hz, base = Math.round(bottom);
            for (let p = yy; p < base; p++) {
              const t = (p * w + q) * 4, down = (p - topY) / hz; let r = 0, gg = 0, bb = 0;
              if (down < 0) { if (!lake || p < wy) continue; r = W[0] * 0.92; gg = W[1] * 0.92; bb = W[2] * 0.92; } else {
                const f = 0.9 + 0.2 * hash(Math.floor(q / 2), Math.floor(p / 2));
                if (down < D2) [r, gg, bb] = GRGB[2]; else if (down < D2 + D1) [r, gg, bb] = GRGB[1]; else if (down < D) [r, gg, bb] = GRGB[0];
                else { const was = (p - (y0 - start[near] * hz)) / hz; if (was < 1.6) { r = 98; gg = 64; bb = 40; } else { r = 172 - was * 1.1; gg = 96 - was * 0.8; bb = 50 - was * 0.4; } }
                r *= f; gg *= f; bb *= f;
              }
              px[t] = r; px[t + 1] = gg; px[t + 2] = bb; px[t + 3] = 255;
            }
          }
          if (yy < ybuf[q]) ybuf[q] = yy;
        }
      }
      g.clearRect(0, 0, w, h); g.putImageData(img, 0, 0); plants(s);
    }
    function plants(s) {
      const step = 2; g.lineCap = 'round';
      for (let j = 1; j < F; j += step) for (let i = 0; i < HILL; i += step) {
        const k = j * NX + i; if (!s.plant[k]) continue; const n = k * 7, X = i + rnd(n) * 1.6, Y = j + rnd(n + 1) * 1.2, [x, y] = at(X, Math.min(F, Y), surface(s, X, Math.min(F, Y))), t = (9 + 7 * rnd(n + 2)) * scale;
        g.fillStyle = 'rgba(20,45,18,.35)'; g.beginPath(); g.ellipse(x, y, 6 * scale, 2.4 * scale, 0, 0, TAU); g.fill();
        for (let b = -1; b <= 1; b++) { g.strokeStyle = ['#3f8f3a', '#5fb04a', '#86cc5c'][(k + b + 3) % 3]; g.lineWidth = 2.3 * scale; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * 2 * scale, y - t * 0.6, x + b * 5.5 * scale, y - t * (b ? 0.85 : 1.1)); g.stroke(); }
      }
    }
    // Draws the tray with its top left corner at x, y.
    function draw(s, x, y, o) {
      o = o || {}; paint(s); const P = (a, b, z) => { const q = at(a, b, z); return [x + q[0], y + q[1]]; };
      const hi = s.start[0];
      c.imageSmoothingEnabled = true; c.drawImage(cv, x, y);
      const R = NX - 1.6, bed = s.h[NX - 2]; c.beginPath(); [P(R, F, 0), P(R, 0, 0), P(R, 0, bed), P(R, F, bed)].forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = '#7d3c1c'; c.fill();
      S.line([P(0, F, 0), P(NX - 1, F, 0)], '#c9a87a', 6 * scale); S.line([P(0, F, 0), P(0, F, hi)], '#c9a87a', 4 * scale); S.line([P(R, F, 0), P(R, 0, 0)], '#c9a87a', 6 * scale); S.line([P(R, F, 0), P(R, F, 12), P(R, 0, 12), P(R, 0, 0)], 'rgba(200,225,240,.5)', 2.5 * scale);
      if (S.on('before')) S.line(Array.from({ length: 60 }, (_, i) => { const a = i * (NX - 1) / 59.5; return P(a, F, s.start[F * NX + Math.floor(a)]); }), '#ffe08a', 2.5, [8, 6]);
      if (!s.over && s.tick > 0) {
        const heavy = s.p.rain / s.p.hours; drops(s, P); rain(s, P, heavy);
      }
      if (s.p.rain && !o.noCloud) cloud(s, P, !s.over && s.tick > 0);
    }
    function drops(s, P) {
      s.paths.forEach(q => { const age = s.tick - q.born, i = Math.floor(age * 1.6); if (i >= q.pts.length) return; const [x, y, load] = q.pts[i], a = P(x, y, surface(s, x, y) + 0.3), wet = surface(s, x, y) < LEVEL; S.dot(a[0], wet ? P(x, y, LEVEL)[1] : a[1], (2.8 + load * 1.2) * Math.max(0.7, scale), load > 0.35 ? '#e0a062' : load > 0.08 ? '#cdb79a' : '#bfe6ff'); });
    }
    function rain(s, P, heavy) {
      const n = Math.round((12 + heavy * 0.9) * (0.4 + 0.6 * scale));
      for (let i = 0; i < n; i++) { const u = (rnd(i) + S.clock * 1.5) % 1, x = rnd(i + 50) * HILL, y = rnd(i + 99) * NY, z = surface(s, x, Math.min(y, NY - 1.1)), a = P(x, y, z), top = P(0, 0, s.start[0])[1] - 30 * scale, yy = top + (a[1] - top) * u; S.line([[a[0], yy], [a[0] - 1, yy + 11 * scale]], 'rgba(170,212,245,.6)', 1.6); }
    }
    function cloud(s, P, on) {
      const a = P(HILL / 2 + 6, 0, s.start[0] + 3), k = scale, dark = clamp(s.p.rain / s.p.hours / 90); c.globalAlpha = on ? 1 : 0.55;
      [[-150, 0, 26], [-100, -12, 34], [-40, -18, 40], [25, -12, 38], [90, -6, 34], [145, 2, 25], [0, 6, 34], [-70, 8, 28], [70, 8, 28]].forEach(([dx, dy2, r]) => S.dot(a[0] + dx * k, a[1] + (dy2 - 26) * k, r * k, `rgb(${168 - 84 * dark},${182 - 84 * dark},${198 - 78 * dark})`)); c.globalAlpha = 1;
    }
    return { draw, at: (x, y, z) => at(x, y, z), w, h, scale };
  }

  // A bar for each thing measured. rows: [[label, value, colour]]
  function bars(rows, x, y, w, max, o) {
    o = o || {}; const gap = o.gap || 44;
    rows.forEach(([t, v, col], i) => { const yy = y + i * gap; S.text(t, x, yy, 16, '#dfeaf3', 'left', 650); S.box(x, yy + 12, w, 14, 7, 'rgba(255,255,255,.10)'); if (v > max * 0.004) S.box(x, yy + 12, Math.max(6, w * Math.min(1, v / max) * (o.p === undefined ? 1 : o.p)), 14, 7, col); if (S.on('numbers')) S.text(grams(v), x + w, yy, 16, '#fff', 'right', 800); });
  }
  const grams = v => (v < 5 ? 'almost none' : (Math.round(v / 10) * 10).toLocaleString('en-AU') + ' g');
  root.ErosionDraw = { begin, view, bars, chip, grams, clamp, ease, hash, rnd, GCOL };
})(window);
