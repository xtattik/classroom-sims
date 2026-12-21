// Sun, Earth and Moon Lab: pictures. Every scene draws on a 1000 x 640 "world" so the app can zoom
// between scenes by changing the canvas transform. Needs SkyModel (model.js).
(function () {
  const M = window.SkyModel;
  const RAD = Math.PI / 180;
  const W = 1000, H = 640;
  const C = {
    sun: '#ffd25e', sunCore: '#fff6d8', moonLit: '#f1eee2', moonDark: '#23262f', earthDay: '#2f6fb8', earthNight: '#0d1a33',
    land: '#4f9a52', landDark: '#173322', ice: '#eef4f8', label: '#e9eefb', muted: '#9fb0d0', you: '#ff5d73', gold: '#ffd25e', line: '#5d6f9c'
  };

  // ── Shared bits ──────────────────────────────────────────────────────────────────
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const STARS = Array.from({ length: 260 }, () => ({ x: rnd() * W, y: rnd() * H, r: rnd() < 0.12 ? 1.5 : rnd() * 0.9 + 0.3, a: 0.35 + rnd() * 0.6 }));

  function space(ctx, alpha) {
    ctx.fillStyle = '#04060f'; ctx.fillRect(-W * 2, -H * 2, W * 5, H * 5);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 50, W * 0.5, H * 0.5, 700);
    g.addColorStop(0, '#0b1230'); g.addColorStop(1, '#04060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, alpha == null ? 1 : alpha);
  }
  function stars(ctx, alpha) {
    if (alpha <= 0) return;
    ctx.save(); ctx.fillStyle = '#fff';
    for (const s of STARS) { ctx.globalAlpha = s.a * alpha; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  // While the app zooms, words would be drawn huge: they are left out until the zoom settles.
  let zoomLevel = 1;
  function setZoom(z) { zoomLevel = z; }
  function label(ctx, text, x, y, o) {
    o = o || {};
    if (zoomLevel > 1.8) return;
    ctx.save();
    ctx.font = (o.weight || 600) + ' ' + (o.size || 15) + 'px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
    if (o.halo !== false) { ctx.lineWidth = 4; ctx.strokeStyle = o.haloColor || 'rgba(4,6,15,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); }
    ctx.fillStyle = o.color || C.label; ctx.fillText(text, x, y);
    ctx.restore();
  }
  function sunGlow(ctx, x, y, r, strength) {
    strength = strength == null ? 1 : strength;
    ctx.save();
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 4);
    g.addColorStop(0, `rgba(255,236,170,${0.55 * strength})`); g.addColorStop(0.35, `rgba(255,190,80,${0.18 * strength})`); g.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 7); ctx.fill();
    const c = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
    c.addColorStop(0, C.sunCore); c.addColorStop(0.6, C.sun); c.addColorStop(1, '#f5a623');
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.restore();
  }
  function arrow(ctx, x1, y1, x2, y2, color, width) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 9 + (width || 2) * 1.5;
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width || 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)); ctx.lineTo(x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // The Moon's face. limb = screen angle (radians) from the centre to the middle of the bright edge.
  // E = elongation (0 new, 180 full). red = 0..1 for a lunar eclipse.
  function moonDisc(ctx, x, y, r, E, limb, o) {
    o = o || {};
    const k = Math.cos(E * RAD);
    ctx.save(); ctx.translate(x, y); ctx.rotate(limb);
    ctx.fillStyle = o.earthshine === false ? C.moonDark : '#2c3140';
    ctx.globalAlpha = o.darkAlpha == null ? 1 : o.darkAlpha;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    ctx.ellipse(0, 0, Math.abs(k) * r + 0.001, r, 0, Math.PI / 2, -Math.PI / 2, k > 0);
    ctx.closePath();
    if (o.glow !== false) { ctx.shadowColor = 'rgba(255,255,235,.55)'; ctx.shadowBlur = r * 0.7; }
    ctx.fillStyle = C.moonLit; ctx.fill(); ctx.shadowBlur = 0;
    // A few soft "seas" so it reads as the Moon.
    ctx.save(); ctx.clip(); ctx.rotate(-limb);
    ctx.globalAlpha = 0.1; ctx.fillStyle = '#3c4152';
    [[-0.28, -0.28, 0.3, 0.22], [0.12, -0.38, 0.22, 0.16], [0.22, 0.02, 0.2, 0.26], [-0.1, 0.12, 0.16, 0.12], [-0.05, 0.45, 0.14, 0.1]].forEach(([a, b, c, e]) => { ctx.beginPath(); ctx.ellipse(a * r, b * r, c * r, e * r, 0.4, 0, 7); ctx.fill(); });
    ctx.restore();
    if (o.red) {
      ctx.globalAlpha = Math.min(1, o.red) * 0.85; ctx.fillStyle = '#8f2a12';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // A body in a flat diagram with its sunlit half facing the light (sunAngle = screen direction to the Sun).
  function litBall(ctx, x, y, r, sunAngle, dayColor, nightColor) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sunAngle);
    ctx.fillStyle = nightColor; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.fillStyle = dayColor; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ── The globe (real continents, drawn pixel by pixel) ─────────────────────────────────
  // Coarse coastlines as [longitude, latitude] points: enough to recognise the continents at this size.
  const LAND = [
    // Australia
    [[113, -22], [114, -26], [115, -34], [118, -35], [124, -33], [129, -31.6], [132, -32], [135, -34.8], [138, -35], [140, -38], [144, -38.5], [147, -38.5], [150, -37.5], [151, -34], [153, -31], [153.5, -28], [153, -25], [150, -22], [146, -19], [145.5, -15], [143, -11], [142, -11], [141.5, -13], [141, -17], [139.5, -17.5], [137, -16], [136, -12], [132, -11.5], [130, -13], [129, -15], [127, -14], [125, -15], [123, -17], [122, -18], [119, -20], [116, -21]],
    [[144.6, -40.7], [148.3, -40.9], [148, -43.2], [146, -43.6], [145, -42]],
    // New Zealand
    [[172.7, -34.4], [174.5, -36.8], [178.5, -37.7], [177, -39.5], [174.8, -41.5], [174, -39.5]],
    [[172.7, -40.5], [174.3, -41.6], [171.3, -44], [169, -46.7], [166.5, -46], [168, -44.5], [171, -42]],
    // New Guinea, Borneo, Sumatra, Java, Sulawesi, Philippines, Japan, Sri Lanka, Madagascar, UK, Iceland
    [[131, -1.5], [135, -3.5], [138, -1.7], [141, -2.6], [145, -4.5], [148, -6], [150.5, -10.5], [147, -10], [144, -7.8], [141, -9], [138.5, -8.4], [137.5, -5], [133, -4], [132, -3]],
    [[109, 1.5], [111, -2.5], [114, -3.5], [116.5, -1.5], [118.5, 1], [117.5, 4], [119, 5], [116.5, 7], [113, 3], [110, 2]],
    [[95.2, 5.6], [98, 4], [100.5, 0.5], [104, -2], [106, -5.8], [102, -4], [99.5, -1], [97, 2]],
    [[105.5, -6.5], [108, -6.3], [111, -6.5], [114.5, -7.7], [114, -8.7], [110, -8.1], [106, -7.3]],
    [[119, -5.5], [120.5, -1], [120.3, 0.5], [124.8, 1.5], [121.5, -1], [123, -4.5], [121, -5.5]],
    [[120, 18.5], [122, 18.5], [122, 14], [124, 13], [126, 7], [125, 6], [122, 7], [121.5, 10], [120, 14]],
    [[130, 31.5], [131.5, 33.8], [135, 33.5], [140, 35], [140.8, 38], [141.5, 41.5], [140, 40.5], [139.5, 38], [137, 37], [133, 35.5], [130.5, 34]],
    [[141, 41.8], [145.5, 43.3], [144, 45.3], [141.8, 45.4], [140, 42.5]],
    [[79.8, 9.8], [81.8, 7.5], [80.5, 6], [79.8, 7]],
    [[49.3, -12], [50.5, -15.5], [47.5, -25], [45, -25.5], [43.7, -21], [44.3, -16.5], [47, -14.5]],
    [[-5.7, 50], [1.5, 51.2], [1.7, 52.8], [0, 53.5], [-2, 55.8], [-1.8, 57.6], [-3.4, 58.6], [-5, 58.6], [-6.2, 56.5], [-4.8, 54.8], [-3, 53.5], [-4.6, 52.8], [-5.2, 51.7], [-3.4, 51.4]],
    [[-10.5, 51.6], [-6, 52], [-6, 54.5], [-8.5, 55.2], [-10, 54]],
    [[-24, 64], [-22, 66.4], [-16, 66.5], [-13.5, 65.2], [-18, 63.4]],
    // Africa
    [[-17, 21], [-17, 15], [-12, 8], [-8, 4.5], [-2, 5], [5, 6], [9, 4], [9.5, 1], [12, -5], [13.5, -12], [12, -18], [15, -27], [18.5, -34.5], [22, -34], [27, -33.5], [32.5, -29], [35.5, -24], [35, -20], [40.5, -15], [40, -10], [39.5, -5], [41, -1.5], [46, 2], [51, 11.8], [43.5, 11.5], [39, 15.5], [36.5, 22], [34, 27.5], [32, 31], [25, 32], [20, 30.5], [15, 32], [11, 33.5], [10, 37], [3, 36.8], [-2, 35.2], [-6, 35.8], [-9.5, 30], [-13, 27.5], [-16, 23.5]],
    // Arabia
    [[34.5, 29.5], [35, 28], [39, 21.5], [42.5, 15.5], [43.5, 12.7], [48, 14], [52, 16], [55, 17.2], [57, 18.8], [59.8, 22.5], [57.3, 23], [56.3, 26.5], [54, 24.2], [51.5, 24.5], [50, 26.6], [48, 29.5], [44, 32], [40, 34], [36, 34], [35, 32]],
    // Europe and Asia
    [[-9.5, 36.5], [-9, 43], [-1.5, 43.5], [-4.5, 48.5], [2, 51], [8, 54], [8.5, 57.5], [10.5, 57.5], [12, 55.5], [14, 54], [21, 55], [21.5, 57.5], [24, 59.5], [29.5, 60], [22.5, 60.5], [21.5, 63.5], [25, 65.5], [21.5, 65.5], [17, 61], [18.5, 59.5], [16, 56], [12.5, 56], [11, 59], [5.5, 58.5], [5, 62], [10, 64], [15, 68.5], [20, 70], [28, 71], [33, 69.5], [41, 67], [44, 68.5], [53, 68.5], [60, 69.5], [68, 68.5], [73, 72.5], [80, 73.5], [87, 75], [97, 76], [104, 77.5], [113, 73.8], [130, 71], [140, 72.5], [150, 71.5], [160, 70], [170, 69.8], [180, 68.8], [180, 65], [178, 64.5], [172, 60.5], [163, 59.8], [163.5, 56], [160, 53], [156.5, 51], [155, 57], [150, 59.5], [142, 59], [138, 54.5], [141, 52], [140, 48], [133, 42.8], [129.5, 41], [129.5, 35.5], [126.5, 34.5], [126, 37.5], [124.5, 40], [121.5, 40.8], [122, 37.5], [119, 37], [120.5, 34], [122, 30.5], [121, 28], [119.5, 25.5], [116.5, 22.8], [110.5, 21], [108, 21.5], [106.5, 20], [105.5, 18], [108.5, 15], [109.2, 11.5], [106.5, 9.5], [105, 8.6], [103, 10.5], [100.5, 13.5], [100, 10], [100.5, 7], [103.5, 1.3], [101, 3], [98.5, 8], [98.5, 12.5], [97.5, 16.5], [94, 18.5], [92, 22], [90, 22], [86.5, 20], [80.3, 15.5], [80, 10], [77.5, 8], [76, 10], [73, 17], [72.8, 21], [68.5, 23.5], [66.5, 25.5], [61.5, 25.2], [57, 25.8], [54, 27], [50, 30], [48, 30.5], [44, 33], [40, 35], [36, 36], [32.5, 36.2], [29, 36.6], [26.3, 38.5], [26.5, 40.2], [23.5, 40], [22.5, 37], [21, 38.5], [19.5, 41.5], [16, 43.5], [13.5, 45.5], [12.3, 44.5], [14, 42], [16, 41], [18.5, 40], [16, 38], [15.6, 38.5], [12, 41.5], [10, 44], [7, 43.5], [3, 43.3], [0, 40], [-0.5, 38], [-2, 36.7], [-5.5, 36]],
    // North America
    [[-168, 65.5], [-162, 70], [-156, 71.3], [-140, 69.6], [-128, 70.3], [-115, 68.5], [-96, 68], [-95, 71.5], [-88, 68.5], [-82, 69.5], [-81, 66.5], [-87, 64], [-93, 61], [-94.5, 59], [-92.5, 57], [-87, 55.5], [-82, 52.5], [-79.5, 54.5], [-77, 60], [-71.5, 61], [-65, 60], [-61, 56], [-56, 52], [-60, 50], [-65, 49.2], [-61, 45.5], [-66, 44.5], [-70.5, 41.8], [-74, 40.5], [-76, 37], [-75.5, 35.3], [-81, 31.5], [-80, 27], [-80.3, 25.3], [-82, 26.8], [-83.5, 30], [-89, 30.3], [-94, 29.6], [-97.3, 27.5], [-97.5, 22], [-95.5, 18.8], [-91, 19], [-90.5, 21], [-87, 21.5], [-88, 16], [-83.5, 15], [-83.5, 11], [-79.5, 9.2], [-77.5, 8.5], [-80, 7.5], [-82, 8.3], [-85.7, 10], [-87.5, 13], [-92, 14.5], [-96.5, 15.7], [-105.5, 20], [-105.5, 23], [-112, 29], [-114.5, 31.5], [-112.5, 27.5], [-110, 24], [-112, 24.5], [-115, 28.5], [-117, 32.5], [-120.5, 34.5], [-124, 40.5], [-124.5, 48], [-128, 51], [-133, 55], [-136, 58], [-141, 60], [-148, 60.5], [-152, 59.2], [-157, 57], [-163, 54.8], [-158, 58.5], [-162, 60], [-165, 62.5]],
    // Greenland, Baffin, Cuba
    [[-55, 60], [-43, 60], [-38, 65.5], [-22, 70.5], [-19, 76], [-19, 81.5], [-35, 83.5], [-60, 82], [-71, 78], [-66, 76], [-58, 75.5], [-54, 70.5], [-51, 64]],
    [[-80, 63.5], [-73, 62.5], [-65.5, 64.5], [-67, 69], [-77, 72.5], [-86, 70], [-81.5, 68]],
    [[-84.9, 21.9], [-80, 23], [-74.2, 20.2], [-77.5, 19.9], [-82, 21.5]],
    // South America
    [[-77.5, 8.5], [-72, 12], [-63, 10.7], [-60, 8.5], [-52, 5], [-50, 0], [-44, -2.5], [-35, -5.5], [-35, -9], [-39, -14], [-39.5, -18], [-41, -22], [-48.5, -26], [-48.5, -28.5], [-53, -34], [-57.5, -38.5], [-62, -39], [-65, -41], [-63.5, -42.6], [-67.5, -46.5], [-65.8, -47.8], [-69, -51.5], [-68.5, -54.8], [-72, -53.8], [-75, -50], [-73.5, -43], [-73.5, -37.5], [-71.5, -30], [-70, -18.5], [-76, -14], [-81, -6], [-80, -1], [-79, 1.5], [-77.5, 4]],
    // Antarctica
    [[-180, -90], [180, -90], [180, -71], [160, -70], [140, -66.5], [110, -66], [90, -66], [70, -68], [50, -66], [30, -69.5], [0, -70], [-20, -73], [-45, -78], [-60, -73], [-58, -64], [-65, -66], [-75, -72], [-100, -73], [-130, -75], [-160, -78], [-180, -71]]
  ];
  let landMask = null; // 360 x 180 bytes: 1 = land
  function buildMask() {
    if (landMask) return landMask;
    const c = document.createElement('canvas'); c.width = 720; c.height = 360;
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 720, 360); x.fillStyle = '#fff';
    LAND.forEach(poly => { x.beginPath(); poly.forEach(([lo, la], i) => { const px = (lo + 180) * 2, py = (90 - la) * 2; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); });
    const d = x.getImageData(0, 0, 720, 360).data;
    landMask = new Uint8Array(720 * 360);
    for (let i = 0; i < landMask.length; i++) landMask[i] = d[i * 4] > 127 ? 1 : 0;
    return landMask;
  }

  // Vectors in "ecliptic space": X towards where the Sun is in March, Y towards where it is in June, Z north.
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const T = M.TILT * RAD;
  function poleVector(tiltDeg) { const t = (tiltDeg == null ? M.TILT : tiltDeg) * RAD; return [0, Math.sin(t), Math.cos(t)]; }
  // Views: r = screen right, u = screen up, v = towards the viewer.
  function viewOrbit(elev) { const e = elev * RAD; return { r: [0, 1, 0], u: [-Math.sin(e), 0, Math.cos(e)], v: [Math.cos(e), 0, Math.sin(e)] }; }
  function viewSideOn(sunLon, elev) {
    const l = sunLon * RAD, e = (elev || 0) * RAD;
    const r = [Math.cos(l), Math.sin(l), 0], v = [Math.sin(l) * Math.cos(e), -Math.cos(l) * Math.cos(e), Math.sin(e)];
    return { r, u: cross(v, r), v };
  }
  function viewFromSun(sunLon, elev) {
    // Looking at Earth from (nearly) the Sun's direction, tipped a little so the poles show.
    const l = sunLon * RAD, e = (elev || 0) * RAD;
    const v = [Math.cos(l) * Math.cos(e), Math.sin(l) * Math.cos(e), Math.sin(e)];
    const r = [-Math.sin(l), Math.cos(l), 0];
    return { r, u: cross(v, r), v };
  }
  // A place on Earth at time d as a unit vector in ecliptic space.
  function siteVector(site, d, tiltDeg) {
    const n = poleVector(tiltDeg), e1 = [1, 0, 0], e2 = cross(n, e1);
    const lst = (M.gmst(d) + site.lon) * RAD, la = site.lat * RAD;
    return [0, 1, 2].map(i => Math.cos(la) * (Math.cos(lst) * e1[i] + Math.sin(lst) * e2[i]) + Math.sin(la) * n[i]);
  }

  const globeCache = new Map();
  // Returns a canvas (2R x 2R) with the globe for time d, seen with the given view.
  function globeImage(R, d, view, o) {
    o = o || {};
    R = Math.max(8, Math.round(R));
    const key = [R, d.toFixed(4), view.r.join(), view.u.join(), o.tilt, o.sunDir && o.sunDir.join(), o.noNight, o.bright].join('|');
    if (globeCache.has(key)) return globeCache.get(key);
    const mask = buildMask();
    const c = document.createElement('canvas'); c.width = c.height = 2 * R;
    const x = c.getContext('2d'), img = x.createImageData(2 * R, 2 * R), px = img.data;
    const n = poleVector(o.tilt), e1 = [1, 0, 0], e2 = cross(n, e1);
    const s = o.sunDir || (() => { const l = M.sun(d).lon * RAD; return [Math.cos(l), Math.sin(l), 0]; })();
    const rot = M.gmst(d) * RAD;
    const { r, u, v } = view;
    for (let j = 0; j < 2 * R; j++) {
      const yy = (R - j - 0.5) / R;
      for (let i = 0; i < 2 * R; i++) {
        const xx = (i + 0.5 - R) / R, q = 1 - xx * xx - yy * yy;
        if (q < 0) continue;
        const zz = Math.sqrt(q);
        const p0 = r[0] * xx + u[0] * yy + v[0] * zz, p1 = r[1] * xx + u[1] * yy + v[1] * zz, p2 = r[2] * xx + u[2] * yy + v[2] * zz;
        const lat = Math.asin(Math.max(-1, Math.min(1, p0 * n[0] + p1 * n[1] + p2 * n[2])));
        let lon = Math.atan2(p0 * e2[0] + p1 * e2[1] + p2 * e2[2], p0 * e1[0] + p1 * e1[1] + p2 * e1[2]) - rot;
        lon = ((lon / RAD) % 360 + 540) % 360 - 180;
        const latD = lat / RAD;
        const land = mask[(Math.min(359, Math.floor((90 - latD) * 2))) * 720 + Math.min(719, Math.floor((lon + 180) * 2))];
        let cr, cg, cb;
        if (Math.abs(latD) > 72 && (land || Math.abs(latD) > 80)) { cr = 232; cg = 240; cb = 246; }
        else if (land) {
          // green land, blending to sandy desert in the Sahara/Arabia and inland Australia
          const sahara = 1 - ((latD - 23) / 11) ** 2 - ((lon - 22) / 34) ** 2, oz = 1 - ((latD + 25) / 9) ** 2 - ((lon - 132) / 13) ** 2;
          const dz = Math.max(0, Math.min(1, Math.max(sahara, oz) * 2));
          cr = 79 + (200 - 79) * dz; cg = 150 + (160 - 150) * dz; cb = 82 + (100 - 82) * dz;
        }
        else { cr = 38; cg = 104; cb = 178; }
        const light = p0 * s[0] + p1 * s[1] + p2 * s[2];
        let f = o.noNight ? 1 : Math.max(0, Math.min(1, (light + 0.06) / 0.12)); // soft edge between day and night
        const shade = o.bright ? 0.85 + 0.15 * Math.max(0, light) : 0.55 + 0.45 * Math.max(0, light);
        const night = 0.2;
        const k = (night + (shade - night) * f) * (0.85 + 0.15 * zz);
        const o4 = (j * 2 * R + i) * 4;
        px[o4] = cr * k; px[o4 + 1] = cg * k; px[o4 + 2] = cb * k + (1 - f) * 18;
        px[o4 + 3] = q < 0.0004 * 400 / R ? 200 : 255;
      }
    }
    x.putImageData(img, 0, 0);
    // A thin blue edge of atmosphere.
    x.strokeStyle = 'rgba(140,190,255,.55)'; x.lineWidth = Math.max(1, R / 40);
    x.beginPath(); x.arc(R, R, R - x.lineWidth / 2, 0, 7); x.stroke();
    if (globeCache.size > 60) globeCache.clear();
    globeCache.set(key, c);
    return c;
  }
  // Draws a globe at (cx, cy) radius R, plus optional markers. Returns screen positions of the sites.
  function globe(ctx, cx, cy, R, d, view, o) {
    o = o || {};
    const res = zoomLevel > 1 ? Math.min(R * zoomLevel, 400) : Math.min(R, o.maxRes || 260);
    ctx.drawImage(globeImage(res, d, view, o), cx - R, cy - R, 2 * R, 2 * R);
    const out = {};
    const proj = p => ({ x: cx + dot(p, view.r) * R, y: cy - dot(p, view.u) * R, front: dot(p, view.v) > 0 });
    if (o.axis) {
      const n = poleVector(o.tilt), a = proj(n.map(t => t * 1.32)), b = proj(n.map(t => -t * 1.32));
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1.5, R / 45); ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(a.x, a.y); ctx.stroke(); ctx.restore();
      if (o.poleLabels) { label(ctx, 'N', a.x + (a.x - cx) * 0.1, a.y - 10, { size: 13 }); label(ctx, 'S', b.x + (b.x - cx) * 0.1, b.y + 12, { size: 13 }); }
    }
    if (o.latCircle != null) {
      // The circle of a latitude: day part yellow, night part blue; the back half faint.
      const n = poleVector(o.tilt), e1 = [1, 0, 0], e2 = cross(n, e1), la = o.latCircle * RAD;
      const s = o.sunDir || (() => { const l = M.sun(d).lon * RAD; return [Math.cos(l), Math.sin(l), 0]; })();
      let prev = null;
      for (let i = 0; i <= 180; i++) {
        const t = i / 180 * 2 * Math.PI;
        const p = [0, 1, 2].map(k => Math.cos(la) * (Math.cos(t) * e1[k] + Math.sin(t) * e2[k]) + Math.sin(la) * n[k]);
        const q = proj(p), lit = dot(p, s) > -0.0145;
        if (prev) {
          ctx.strokeStyle = lit ? 'rgba(255,214,94,' + (q.front ? 1 : 0.28) + ')' : 'rgba(120,170,255,' + (q.front ? 0.95 : 0.25) + ')';
          ctx.lineWidth = q.front ? Math.max(2, R / 50) : 1.5;
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        prev = q;
      }
    }
    (o.sites || []).forEach(site => {
      const p = proj(siteVector(site, d, o.tilt));
      out[site.name] = p;
      if (!p.front && !(o.showHidden || site.showHidden)) return;
      ctx.save(); ctx.globalAlpha = p.front ? 1 : 0.35;
      ctx.fillStyle = site.color || C.you; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(3.5, R / 28), 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (o.siteLabels && (p.front || o.showHidden || site.showHidden)) label(ctx, site.name + (p.front ? '' : ' (far side)'), p.x + 10, p.y - 12, { size: 13, align: 'left', color: p.front ? C.label : C.muted });
    });
    return out;
  }

  // ── Scene: the sky from Sydney, looking north ──────────────────────────────────────────
  const HORIZON = 520, SKY_K = 5; // pixels per degree
  function skyXY(alt, az) {
    const off = ((az + 180) % 360) - 180; // 0 = north, +90 = east (right), -90 = west (left)
    return { x: 500 + off * SKY_K, y: HORIZON - alt * SKY_K };
  }
  function skyColours(sunAlt) {
    // day, twilight and night mixes
    const day = Math.max(0, Math.min(1, (sunAlt + 4) / 12));
    const dusk = Math.max(0, 1 - Math.abs(sunAlt + 3) / 9);
    return { day, dusk, night: 1 - day };
  }
  function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
  const rgb = a => `rgb(${a[0]},${a[1]},${a[2]})`;
  // The bright-edge direction of the Moon on screen: along the sky towards the Sun.
  function limbAngle(moonAlt, moonAz, sunAlt, sunAz) {
    const v = (al, az) => [Math.cos(al * RAD) * Math.cos(az * RAD), Math.cos(al * RAD) * Math.sin(az * RAD), Math.sin(al * RAD)];
    const m = v(moonAlt, moonAz), s = v(sunAlt, sunAz), k = dot(s, m);
    const t = [s[0] - k * m[0], s[1] - k * m[1], s[2] - k * m[2]];
    const a = moonAz * RAD, b = moonAlt * RAD;
    const eAz = [-Math.sin(a), Math.cos(a), 0], eAlt = [-Math.sin(b) * Math.cos(a), -Math.sin(b) * Math.sin(a), Math.cos(b)];
    return Math.atan2(-dot(t, eAlt), dot(t, eAz));
  }
  function drawSky(ctx, sk, o) {
    o = o || {};
    const sa = sk.sun.alt, mixes = skyColours(sa);
    let dark = 0;
    if (o.eclipse && o.eclipse.type === 'solar') dark = Math.pow(o.eclipse.amount, 6) * 0.92;
    const dayF = mixes.day * (1 - dark);
    const top = mix(mix([6, 10, 24], [52, 112, 196], dayF), [40, 30, 70], mixes.dusk * 0.35);
    const bot = mix(mix([14, 26, 54], [160, 205, 240], dayF), [240, 150, 90], mixes.dusk * 0.8 * (1 - dark));
    const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
    g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(bot));
    ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, HORIZON + H);
    stars(ctx, Math.max(0, 1 - dayF * 1.6));
    // Sun
    const sp = skyXY(sa, sk.sun.az);
    if (sa > -2 && Math.abs(sp.x - 500) < 560) {
      if (o.eclipse && o.eclipse.type === 'solar' && o.eclipse.amount > 0.985) {
        ctx.save(); const cg = ctx.createRadialGradient(sp.x, sp.y, 18, sp.x, sp.y, 70);
        cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(0.3, 'rgba(220,230,255,.45)'); cg.addColorStop(1, 'rgba(200,210,255,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(sp.x, sp.y, 70, 0, 7); ctx.fill(); ctx.restore();
      } else sunGlow(ctx, sp.x, sp.y, 20, 1 - dark);
    }
    // Moon
    const mp = skyXY(sk.moon.alt, sk.moon.az);
    if (o.eclipse && o.eclipse.type === 'solar') {
      const off = (1 - o.eclipse.amount) * 44;
      ctx.fillStyle = '#05070c'; ctx.beginPath(); ctx.arc(sp.x + off, sp.y - off * 0.4, 20.5, 0, 7); ctx.fill();
    } else if (sk.moon.alt > -1.5 && Math.abs(mp.x - 500) < 560) {
      const limb = limbAngle(sk.moon.alt, sk.moon.az, sa, sk.sun.az);
      ctx.save(); ctx.globalAlpha = Math.max(0.55, 1 - dayF * 0.35);
      moonDisc(ctx, mp.x, mp.y, 22, sk.E, limb, { earthshine: dayF < 0.3, glow: dayF < 0.5, darkAlpha: Math.max(0, 1 - dayF * 1.5), red: o.eclipse && o.eclipse.type === 'lunar' ? o.eclipse.depth : 0 });
      ctx.restore();
    }
    // Ground: a low ridge, rooftops and trees in silhouette.
    const groundCol = rgb(mix([8, 12, 20], [48, 70, 52], dayF));
    ctx.fillStyle = groundCol;
    ctx.beginPath(); ctx.moveTo(-W, H * 2); ctx.lineTo(-W, HORIZON + 8);
    const ridge = [[0, 512], [80, 505], [150, 512], [230, 498], [300, 508], [380, 516], [470, 507], [560, 514], [640, 500], [720, 509], [820, 503], [900, 514], [1000, 506]];
    ridge.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(W * 2, HORIZON + 8); ctx.lineTo(W * 2, H * 2); ctx.closePath(); ctx.fill();
    const blk = rgb(mix([3, 5, 10], [30, 44, 36], dayF));
    ctx.fillStyle = blk;
    [[120, 40, 26], [168, 30, 34], [610, 28, 22], [650, 46, 30], [820, 32, 18]].forEach(([x, w, h]) => {
      ctx.fillRect(x, HORIZON + 4 - h, w, h + 4);
      ctx.beginPath(); ctx.moveTo(x - 4, HORIZON + 4 - h); ctx.lineTo(x + w / 2, HORIZON - 10 - h); ctx.lineTo(x + w + 4, HORIZON + 4 - h); ctx.fill();
    });
    [[40, 58], [262, 46], [440, 64], [905, 54], [960, 40]].forEach(([x, h]) => {
      ctx.fillRect(x - 3, HORIZON - h * 0.45, 6, h * 0.5);
      ctx.beginPath(); ctx.ellipse(x, HORIZON - h * 0.62, h * 0.34, h * 0.4, 0, 0, 7); ctx.fill();
    });
    ctx.fillStyle = rgb(mix([10, 14, 26], [70, 96, 70], dayF)); ctx.fillRect(-W, HORIZON + 14, W * 3, H * 2);
    // Compass points
    if (o.labels !== false) {
      [['W', -90], ['NW', -45], ['N', 0], ['NE', 45], ['E', 90]].forEach(([t, a]) => label(ctx, t, 500 + a * SKY_K, HORIZON + 44, { size: t.length === 1 ? 20 : 15, color: '#f3f6ff' }));
      label(ctx, 'Looking north from Sydney', 500, HORIZON + 86, { size: 14, color: '#c9d5f2', weight: 500 });
      if (o.time) label(ctx, o.time, 26, 34, { size: 20, align: 'left', color: '#ffffff' });
      if (sk.moon.alt <= -1.5 && !(o.eclipse && o.eclipse.type === 'solar') && o.moonHint !== false) label(ctx, 'The Moon is below the horizon right now', 500, 120, { size: 16, color: '#ffe9a8' });
      else if (sk.moon.alt > -1.5 && Math.abs(mp.x - 500) >= 560 && o.moonHint !== false) label(ctx, 'The Moon is behind you (in the south)', 500, 120, { size: 16, color: '#ffe9a8' });
    }
    return { sun: sp, moon: mp };
  }

  // ── Scene: Earth and Moon from above (Sun far away to the right) ──────────────────────────
  const EM = { x: 470, y: 320, R: 58, orbit: 232, moonR: 17 };
  // Seen from far above the South Pole (under Australia), so it matches what you see from Sydney: orbits and spin go clockwise.
  function moonXY(E) { return { x: EM.x + EM.orbit * Math.cos(E * RAD), y: EM.y + EM.orbit * Math.sin(E * RAD) }; }
  function placeXY(angle, R) { R = R || EM.R; return { x: EM.x + R * Math.cos(angle * RAD), y: EM.y + R * Math.sin(angle * RAD) }; }
  function sunlightArrows(ctx, x0, alpha) {
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    const g = ctx.createLinearGradient(x0 + 40, 0, W, 0); g.addColorStop(0, 'rgba(255,210,94,0)'); g.addColorStop(1, 'rgba(255,210,94,.28)');
    ctx.fillStyle = g; ctx.fillRect(x0, 0, W - x0 + 10, H);
    for (let y = 80; y < H; y += 90) arrow(ctx, W - 20, y, x0 + 10, y, 'rgba(255,214,110,.75)', 2.5);
    ctx.restore();
  }
  function drawEarthMoon(ctx, st, o) {
    o = o || {};
    space(ctx);
    sunlightArrows(ctx, 840);
    if (o.labels !== false) label(ctx, 'Sunlight', 930, 34, { size: 16, color: C.gold });
    const E = st.E, mp = moonXY(E);
    // Earth's shadow: a long dark cone pointing away from the Sun
    if (o.shadows) {
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.beginPath(); ctx.moveTo(EM.x, EM.y - EM.R); ctx.lineTo(-W, EM.y - EM.R * 0.35); ctx.lineTo(-W, EM.y + EM.R * 0.35); ctx.lineTo(EM.x, EM.y + EM.R); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // Orbit
    ctx.save(); ctx.strokeStyle = 'rgba(160,180,230,.35)'; ctx.setLineDash([5, 7]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(EM.x, EM.y, EM.orbit, 0, 7); ctx.stroke(); ctx.restore();
    if (o.eight) {
      for (let i = 0; i < 8; i++) {
        const a = i * 45, p = moonXY(a);
        ctx.save(); ctx.globalAlpha = 0.45; litBall(ctx, p.x, p.y, 12, 0, '#d9d6cc', '#30343f'); ctx.restore();
        if (o.labels !== false && o.eightLabels) {
          const lp = { x: EM.x + (EM.orbit + 42) * Math.cos(a * RAD), y: EM.y + (EM.orbit + 30) * Math.sin(a * RAD) };
          label(ctx, M.PHASES[i].name, lp.x, lp.y, { size: 12, color: C.muted, weight: 500 });
        }
      }
    }
    // Tide bulges
    if (o.tides) {
      const sz = o.tideSizes || M.TIDE, k = o.tideK || 26;
      ctx.save(); ctx.fillStyle = 'rgba(80,160,255,.38)'; ctx.strokeStyle = 'rgba(140,200,255,.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = i * 3, h = M.tideAt(a, E, sz) - sz.mean + sz.moon + sz.sun;
        const r = EM.R + 5 + h * k, p = placeXY(a, r);
        i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // Earth (day side towards the Sun on the right). With a date, the real globe seen from below the
    // South Pole, so the continents (and you) visibly spin round with Earth.
    let you = null;
    if (st.d != null) {
      // look straight up Earth's axis from below the South Pole; the Sun stays to the right
      const l = M.sun(st.d).lon * RAD, n = poleVector(), s0 = [Math.cos(l), Math.sin(l), 0], k = dot(s0, n);
      let r = [s0[0] - k * n[0], s0[1] - k * n[1], s0[2] - k * n[2]]; const rl = Math.hypot(r[0], r[1], r[2]); r = r.map(t => t / rl);
      const v = [-n[0], -n[1], -n[2]];
      const sites = globe(ctx, EM.x, EM.y, EM.R, st.d, { r, u: cross(v, r), v }, { sites: st.obs != null ? [M.SYDNEY] : [], maxRes: 120, bright: true });
      if (sites.Sydney) you = sites.Sydney;
    } else {
    const eg = ctx.createRadialGradient(EM.x + 15, EM.y - 15, 5, EM.x, EM.y, EM.R);
    eg.addColorStop(0, '#4f93d8'); eg.addColorStop(1, '#1f4f8f');
    ctx.save(); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(EM.x, EM.y, EM.R, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(3,6,18,.78)'; ctx.beginPath(); ctx.arc(EM.x, EM.y, EM.R + 0.5, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(235,242,250,.9)'; ctx.beginPath(); ctx.arc(EM.x, EM.y, 7, 0, 7); ctx.fill(); // South Pole ice
    ctx.restore();
    }
    // Moon (its sunlit half faces the Sun)
    litBall(ctx, mp.x, mp.y, EM.moonR, 0, '#ecebe3', '#2a2e3a');
    if (st.red) { ctx.save(); ctx.globalAlpha = Math.min(1, st.red) * 0.8; ctx.fillStyle = '#8f2a12'; ctx.beginPath(); ctx.arc(mp.x, mp.y, EM.moonR, 0, 7); ctx.fill(); ctx.restore(); }
    if (o.shadows) {
      // The Moon's shadow: a narrow cone that only just reaches Earth
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.beginPath(); ctx.moveTo(mp.x, mp.y - EM.moonR); ctx.lineTo(mp.x - 250, mp.y - 2); ctx.lineTo(mp.x - 250, mp.y + 2); ctx.lineTo(mp.x, mp.y + EM.moonR); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (o.highlightMoon) { ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(mp.x, mp.y, EM.moonR + 7, 0, 7); ctx.stroke(); ctx.restore(); }
    // You
    const yp = you ? { x: you.x, y: you.y } : placeXY(st.obs, EM.R);
    const up = st.obs != null && ((mp.x - yp.x) * Math.cos(st.obs * RAD) + (mp.y - yp.y) * Math.sin(st.obs * RAD)) > 0;
    if (o.sight && st.obs != null && up) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,93,115,.85)'; ctx.setLineDash([7, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(yp.x, yp.y); ctx.lineTo(mp.x, mp.y); ctx.stroke(); ctx.restore();
    }
    if (o.sight && st.obs != null && !up && o.labels !== false) label(ctx, 'Below your horizon', mp.x, mp.y - EM.moonR - 16, { size: 13, color: '#ffc2cb' });
    if (st.obs != null) {
      // horizon line through the observer (what they can see is the half-sky above it)
      if (o.horizon) {
        const a = st.obs * RAD, tx = -Math.sin(a), ty = Math.cos(a);
        ctx.save(); ctx.strokeStyle = 'rgba(255,93,115,.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(yp.x - tx * 70, yp.y - ty * 70); ctx.lineTo(yp.x + tx * 70, yp.y + ty * 70); ctx.stroke(); ctx.restore();
      }
      ctx.save(); ctx.fillStyle = C.you; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(yp.x, yp.y, 6.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      if (o.labels !== false) {
        const lp = placeXY(st.obs, EM.R + (o.tides ? 52 : 16)), c = Math.cos(st.obs * RAD);
        label(ctx, o.youLabel || 'You', lp.x, lp.y + Math.sin(st.obs * RAD) * 8, { size: 14, color: '#ffc2cb', align: c > 0.35 ? 'left' : c < -0.35 ? 'right' : 'center' });
      }
    }
    if (o.labels !== false) {
      const below = st.obs != null && Math.sin(st.obs * RAD) > 0.5;
      label(ctx, 'Earth', EM.x, below ? EM.y - EM.R - (o.tides ? 50 : 16) : EM.y + EM.R + (o.tides ? 50 : 22), { size: 15 });
      label(ctx, 'Moon', mp.x, mp.y + EM.moonR + 18, { size: 14 });
      label(ctx, 'Seen from far above the South Pole (under Australia). Not to scale.', 18, H - 18, { size: 12.5, color: C.muted, weight: 500, align: 'left' });
      if (o.tides) label(ctx, 'Tide bulges made much bigger so you can see them', 18, H - 38, { size: 12.5, color: '#9cc8ff', weight: 500, align: 'left' });
    }
    return { you: yp, moon: mp, earth: { x: EM.x, y: EM.y } };
  }

  // ── Scene: Earth's orbit around the Sun (tilted view) ─────────────────────────────────────
  const ORB = { x: 500, y: 300, a: 390, elev: 22 };
  ORB.b = ORB.a * Math.sin(ORB.elev * RAD);
  function orbitXY(lon, k) { k = k || 1; return { x: ORB.x + ORB.a * k * Math.sin(lon * RAD), y: ORB.y + ORB.b * k * Math.cos(lon * RAD) }; }
  function drawOrbit(ctx, st, o) {
    o = o || {};
    space(ctx);
    const d = st.d, eo = M.earthOrbit(d), ep = orbitXY(eo.lon), view = viewOrbit(ORB.elev);
    const ER = o.earthR || 40, tilt = st.tilt == null ? M.TILT : st.tilt;
    const ring = (from, to) => { ctx.beginPath(); for (let i = 0; i <= 90; i++) { const p = orbitXY(from + (to - from) * i / 90); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke(); };
    ctx.save(); ctx.strokeStyle = 'rgba(160,180,230,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]);
    ring(90, 270); // far half (behind the Sun)
    ctx.restore();
    sunGlow(ctx, ORB.x, ORB.y, 48);
    ctx.save(); ctx.strokeStyle = 'rgba(160,180,230,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ring(-90, 90); ctx.restore();
    // Month markers
    if (o.labels !== false) {
      [[12, 21, 'December'], [3, 20, 'March'], [6, 21, 'June'], [9, 23, 'September']].forEach(([mo, da, name]) => {
        const lon = M.earthOrbit(M.dAt(2026 + (mo === 12 ? 0 : 1), mo, da, 12)).lon, p = orbitXY(lon, 1), q = orbitXY(lon, mo === 3 ? 1.28 : mo === 9 ? 1.32 : 1.17);
        ctx.save(); ctx.fillStyle = 'rgba(200,215,255,.6)'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, 7); ctx.fill(); ctx.restore();
        label(ctx, name, q.x, q.y + (mo === 6 || mo === 12 ? -ER - 22 : 0), { size: 14, color: C.muted });
      });
      label(ctx, 'Sun', ORB.x, ORB.y + 68, { size: 15, color: C.gold });
      label(ctx, 'Not to scale: the real Sun is 100 times wider than Earth and the orbit is much bigger.', 18, H - 18, { size: 12.5, color: C.muted, weight: 500, align: 'left' });
    }
    // Ghost Earths (other seasons) for comparison
    (o.ghosts || []).forEach(gd => {
      const g = orbitXY(M.earthOrbit(gd).lon);
      ctx.save(); ctx.globalAlpha = 0.85; globe(ctx, g.x, g.y, ER * 0.8, gd, view, { tilt, axis: o.axis, sites: o.sites, maxRes: 80 }); ctx.restore();
    });
    // Moon around Earth
    if (o.moon !== false) {
      const m = M.moon(d), mr = ER + 26;
      const mpos = { x: ep.x + mr * Math.sin(m.lon * RAD), y: ep.y + mr * (ORB.b / ORB.a) * Math.cos(m.lon * RAD) };
      const behind = Math.cos(m.lon * RAD) < 0;
      const drawMoon = () => { const sa = Math.atan2(ORB.y - mpos.y, ORB.x - mpos.x); litBall(ctx, mpos.x, mpos.y, 7, sa, '#ecebe3', '#3a3f4c'); };
      if (behind) drawMoon();
      ctx.save(); ctx.translate(0, 0);
      const sites = globe(ctx, ep.x, ep.y, ER, d, view, { tilt, axis: o.axis !== false, sites: o.sites, siteLabels: o.siteLabels, poleLabels: o.poleLabels, showHidden: o.showHidden });
      ctx.restore();
      if (!behind) drawMoon();
      if (o.labels !== false) label(ctx, 'Earth', ep.x, ep.y + ER + 20, { size: 15 });
      return { earth: ep, sites };
    }
    const sites = globe(ctx, ep.x, ep.y, ER, d, view, { tilt, axis: o.axis !== false, sites: o.sites, siteLabels: o.siteLabels, poleLabels: o.poleLabels });
    if (o.labels !== false) label(ctx, 'Earth', ep.x, ep.y + ER + 20, { size: 15 });
    return { earth: ep, sites };
  }

  // ── Scene: a big Earth seen side-on, with day and night and a circle of latitude ─────────────────
  function drawBigEarth(ctx, st, o) {
    o = o || {};
    space(ctx);
    const d = st.d, s = M.sun(d), view = o.fromSun ? viewFromSun(s.lon, 18) : viewSideOn(s.lon, 14);
    if (!o.fromSun) { sunlightArrows(ctx, 800); if (o.labels !== false) label(ctx, 'Sunlight', 920, 34, { size: 16, color: C.gold }); }
    const R = o.R || 220, cx = o.cx || 450, cy = o.cy || 320;
    const pos = globe(ctx, cx, cy, R, d, view, { tilt: st.tilt, axis: true, poleLabels: true, sites: o.sites || [M.SYDNEY], siteLabels: true, latCircle: o.latCircle, maxRes: 230 });
    if (o.labels !== false && !o.fromSun) {
      label(ctx, 'Day side', cx + R * 0.55, cy + R + 28, { size: 15, color: C.gold });
      label(ctx, 'Night side', cx - R * 0.55, cy + R + 28, { size: 15, color: '#9cc8ff' });
    }
    return { sites: pos, cx, cy, R };
  }

  // ── Scene: Sydney at noon, side view: the Sun's height, a 1 m post and its shadow, and a beam of sunlight ──
  function drawGround(ctx, st, o) {
    o = o || {};
    const x0 = o.x0 || 0, w = o.w || W, alt = st.alt;
    const gy = 470, px = x0 + w * 0.42;
    // Sky
    const g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#2f6fc0'); g.addColorStop(1, '#a9d2f3');
    ctx.save(); ctx.beginPath(); ctx.rect(x0, o.clip ? 0 : -H, w, o.clip ? H : H * 3); ctx.clip();
    ctx.fillStyle = g; ctx.fillRect(x0 - (o.clip ? 0 : W), -H, w + (o.clip ? 0 : W * 2), gy + H);
    // Sea and sand
    ctx.fillStyle = '#1f6aa5'; ctx.fillRect(x0 - (o.clip ? 0 : W), gy - 24, w + (o.clip ? 0 : W * 2), 24);
    ctx.fillStyle = '#e8d29a'; ctx.fillRect(x0 - (o.clip ? 0 : W), gy, w + (o.clip ? 0 : W * 2), H * 2);
    // Beam: a fixed-width bundle of sunlight; where it lands, it spreads over the sand.
    const bw = o.beam === false ? 0 : 70, ux = -Math.cos(alt * RAD), uy = Math.sin(alt * RAD); // direction of travel
    const bx = px + 120 * (w / W), patch = bw / Math.sin(alt * RAD);
    // The Sun sits at the far end of the beam (north is to the right)
    const sr = Math.max(120, Math.min(360, (x0 + w - 40 - bx) / Math.max(0.05, Math.cos(alt * RAD)), (gy - 60) / Math.sin(alt * RAD)));
    const sx = bx + sr * Math.cos(alt * RAD), sy = gy - sr * Math.sin(alt * RAD);
    if (bw) {
      const nx = uy, ny = -ux; // perpendicular
      const hitL = { x: bx - patch / 2, y: gy }, hitR = { x: bx + patch / 2, y: gy };
      const back = 900;
      ctx.fillStyle = 'rgba(255,236,150,.35)';
      ctx.beginPath(); ctx.moveTo(hitL.x, hitL.y); ctx.lineTo(hitR.x, hitR.y); ctx.lineTo(hitR.x - ux * back, hitR.y - uy * back); ctx.lineTo(hitL.x - ux * back, hitL.y - uy * back); ctx.closePath(); ctx.fill();
      void nx; void ny;
      const bright = Math.sin(alt * RAD);
      ctx.fillStyle = `rgba(255,${200 + 40 * bright},${60 + 60 * bright},${0.35 + 0.6 * bright})`;
      ctx.fillRect(hitL.x, gy - 1, patch, 9);
      if (o.numbers !== false) label(ctx, 'Sunlight spread over ' + (1 / bright).toFixed(1) + ' times the area', bx, gy + 36, { size: 14, color: '#3b2b00', halo: true, haloColor: 'rgba(255,244,214,.9)' });
    }
    // Post and shadow
    const ph = 95, shadow = Math.min(w * 0.4, ph / Math.tan(alt * RAD));
    ctx.fillStyle = 'rgba(60,45,20,.45)'; ctx.fillRect(px - shadow, gy - 1, shadow, 7);
    ctx.fillStyle = '#5b3a1a'; ctx.fillRect(px - 4, gy - ph, 8, ph);
    sunGlow(ctx, sx, sy, 22, 0.9);
    if (o.numbers !== false) {
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px + 200 * Math.cos(alt * RAD), gy - 200 * Math.sin(alt * RAD)); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(px, gy, 60, -alt * RAD, 0); ctx.stroke();
      label(ctx, Math.round(alt) + '°', px + 78 * Math.cos(alt * RAD / 2), gy - 78 * Math.sin(alt * RAD / 2) - 4, { size: 17, color: '#fff' });
      label(ctx, 'Shadow ' + (1 / Math.tan(alt * RAD)).toFixed(2) + ' m', px - shadow / 2, gy + 16, { size: 13, color: '#3b2b00', halo: true, haloColor: 'rgba(255,244,214,.9)' });
    }
    if (o.labels !== false) {
      label(ctx, 'North', x0 + w - 40, gy - 40, { size: 14, color: '#fff' });
      label(ctx, 'South', x0 + 40, gy - 40, { size: 14, color: '#fff' });
      label(ctx, '1 m post', px + 10, gy - ph - 14, { size: 13, color: '#fff', align: 'left' });
      if (o.title) label(ctx, o.title, x0 + w / 2, 34, { size: 19, color: '#fff' });
    }
    ctx.restore();
    return { post: { x: px, y: gy - ph / 2 }, sun: { x: sx, y: sy } };
  }

  // ── Scene: a pier at the beach with a tide board ─────────────────────────────────────────
  function drawPier(ctx, st, o) {
    o = o || {};
    const h = st.h, hours = st.hours == null ? 12 : st.hours;
    const sunUp = Math.max(0, Math.min(1, (Math.sin((hours - 6) / 12 * Math.PI) + 0.12) / 0.3));
    const g = ctx.createLinearGradient(0, 0, 0, 400);
    g.addColorStop(0, rgb(mix([8, 12, 30], [70, 140, 210], sunUp))); g.addColorStop(1, rgb(mix([25, 35, 70], [180, 215, 240], sunUp)));
    ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3);
    stars(ctx, 1 - sunUp);
    // Sea level: 0 m = y 520, 2 m = y 300
    const k = 110, base = 520, wy = base - h * k;
    // Sloping beach
    ctx.fillStyle = rgb(mix([60, 55, 40], [222, 200, 140], sunUp));
    ctx.beginPath(); ctx.moveTo(-W, H * 2); ctx.lineTo(-W, 300); ctx.lineTo(120, 300); ctx.lineTo(560, 560); ctx.lineTo(W * 2, 600); ctx.lineTo(W * 2, H * 2); ctx.closePath(); ctx.fill();
    // Water
    ctx.fillStyle = rgb(mix([10, 30, 60], [40, 110, 170], sunUp)); ctx.globalAlpha = 0.92;
    ctx.fillRect(-W, wy, W * 3, H * 2); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); for (let x = -40; x < W + 40; x += 40) { ctx.moveTo(x, wy); ctx.quadraticCurveTo(x + 10, wy - 4, x + 20, wy); } ctx.stroke();
    // Pier deck and posts
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(300, 250, 720, 18);
    [380, 520, 660, 800, 940].forEach(x => { ctx.fillStyle = '#5a3d22'; ctx.fillRect(x - 7, 268, 14, 340); });
    // Tide board
    ctx.fillStyle = '#f4f4ef'; ctx.fillRect(700, 270, 46, 260);
    ctx.fillStyle = '#222'; ctx.font = '600 14px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (let m = 0; m <= 2; m += 0.5) { const y = base - m * k; ctx.fillRect(700, y - 1, m % 1 === 0 ? 22 : 12, 2); if (m % 1 === 0) ctx.fillText(m + ' m', 722, y); }
    // Boat on its mooring
    const bx = 220, by = Math.min(wy, 300 + (bx - 120) * (260 / 440));
    ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.moveTo(bx - 50, by - 14); ctx.lineTo(bx + 55, by - 14); ctx.lineTo(bx + 38, by + 6); ctx.lineTo(bx - 40, by + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.fillRect(bx - 50, by - 14, 105, 5);
    ctx.fillStyle = '#ddd'; ctx.fillRect(bx - 4, by - 70, 4, 56);
    if (o.labels !== false) {
      label(ctx, 'Water ' + h.toFixed(2) + ' m', 600, Math.max(210, wy - 22), { size: 16 });
      if (o.time) label(ctx, o.time, 26, 34, { size: 20, align: 'left' });
      label(ctx, 'A Sydney beach', 26, 62, { size: 14, align: 'left', color: '#dfe8ff', weight: 500 });
    }
    return { board: { x: 723, y: wy } };
  }

  // ── Scene: side view of the Moon's tilted orbit (eclipses) ───────────────────────────────
  const SIDE = { ex: 600, ey: 320, R: 34, orbit: 250, k: 9 }; // k = pixels per degree of the Moon's latitude (exaggerated)
  function drawSide(ctx, st, o) {
    o = o || {};
    space(ctx, 0.6);
    sunGlow(ctx, 80, SIDE.ey, 46);
    // Sunlight band and shadows
    ctx.save();
    // Earth's shadow cone (narrows away from the Sun)
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.beginPath(); ctx.moveTo(SIDE.ex, SIDE.ey - SIDE.R); ctx.lineTo(W + 60, SIDE.ey - SIDE.R * 0.55); ctx.lineTo(W + 60, SIDE.ey + SIDE.R * 0.55); ctx.lineTo(SIDE.ex, SIDE.ey + SIDE.R); ctx.closePath(); ctx.fill();
    ctx.restore();
    // The Moon's orbit seen edge-on: a tilted line through Earth
    const tiltPx = M.MOON_ORBIT_TILT * SIDE.k;
    // The line's tilt depends on where the nodes are; we draw the Moon's height straight from its latitude.
    ctx.save(); ctx.strokeStyle = 'rgba(160,180,230,.5)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(130, SIDE.ey); ctx.lineTo(W, SIDE.ey); ctx.stroke(); ctx.restore();
    if (o.labels !== false) label(ctx, 'Line from the Sun through Earth', 150, SIDE.ey - 70, { size: 12.5, color: C.muted, align: 'left', weight: 500 });
    globe(ctx, SIDE.ex, SIDE.ey, SIDE.R, st.d, viewSideOn(M.sun(st.d).lon + 0.0001), { tilt: 0.0001, noNight: false, maxRes: 60 });
    // Moon: horizontal position from its elongation, height from its latitude (exaggerated)
    const E = st.E, lat = st.lat;
    const mx = SIDE.ex - SIDE.orbit * Math.cos(E * RAD), my = SIDE.ey - lat * SIDE.k;
    const front = Math.sin(E * RAD) < 0;
    void front; void tiltPx;
    if (o.moonPath) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(SIDE.ex, SIDE.ey, SIDE.orbit, 6, 0, 0, 7); ctx.stroke(); ctx.restore();
    }
    // Moon's shadow towards Earth at new Moon
    if (Math.cos(E * RAD) > 0.9) {
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.beginPath(); ctx.moveTo(mx, my - 9); ctx.lineTo(SIDE.ex + 4, my - 2); ctx.lineTo(SIDE.ex + 4, my + 2); ctx.lineTo(mx, my + 9); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    const red = Math.cos(E * RAD) < -0.9 ? M.shadowDepth(st.d) : 0;
    litBall(ctx, mx, my, 11, Math.PI, '#ecebe3', '#2e3340');
    if (red > 0) { ctx.save(); ctx.globalAlpha = red * 0.85; ctx.fillStyle = '#8f2a12'; ctx.beginPath(); ctx.arc(mx, my, 11, 0, 7); ctx.fill(); ctx.restore(); }
    if (o.labels !== false) {
      label(ctx, 'Sun', 80, SIDE.ey + 72, { size: 15, color: C.gold });
      label(ctx, 'Earth', SIDE.ex, SIDE.ey + SIDE.R + 22, { size: 15 });
      label(ctx, 'Moon', mx, my + (lat < 0 ? 26 : -24), { size: 14 });
      label(ctx, "Earth's shadow", 880, SIDE.ey - 46, { size: 13, color: C.muted });
      label(ctx, "Side view. The Moon's height above or below the line is made 9 times bigger.", 18, H - 18, { size: 12.5, color: C.muted, weight: 500, align: 'left' });
    }
    return { moon: { x: mx, y: my }, earth: { x: SIDE.ex, y: SIDE.ey } };
  }

  // ── Little pictures for answer choices ─────────────────────────────────────────────────
  // Positions: Earth with Sun to the right, Moon at angle E, you at angle obs.
  function miniPositions(cv, E, obs, o) {
    o = o || {};
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, s = Math.min(w / 520, h / 360);
    ctx.save(); ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#060a18'; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2 - 20 * s, h / 2); ctx.scale(s, s);
    for (let y = -120; y <= 120; y += 80) arrow(ctx, 250, y, 190, y, 'rgba(255,214,110,.8)', 3);
    ctx.strokeStyle = 'rgba(160,180,230,.4)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (o.tides != null) {
      ctx.fillStyle = 'rgba(80,160,255,.5)'; ctx.beginPath(); ctx.ellipse(0, 0, 68, 44, o.tides * RAD, 0, 7); ctx.fill();
    }
    if (o.tideOne != null) {
      ctx.fillStyle = 'rgba(80,160,255,.5)'; ctx.beginPath(); ctx.ellipse(16 * Math.cos(o.tideOne * RAD), 16 * Math.sin(o.tideOne * RAD), 56, 46, o.tideOne * RAD, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#2f6fb8'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(3,6,18,.78)'; ctx.beginPath(); ctx.arc(0, 0, 40.5, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    if (E != null) {
      const mx = 130 * Math.cos(E * RAD), my = 130 * Math.sin(E * RAD);
      litBall(ctx, mx, my, 17, 0, '#ecebe3', '#3a3f4c');
    }
    if (obs != null) {
      const px = 40 * Math.cos(obs * RAD), py = 40 * Math.sin(obs * RAD);
      ctx.fillStyle = C.you; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill(); ctx.stroke();
      label(ctx, 'You', 74 * Math.cos(obs * RAD), 74 * Math.sin(obs * RAD), { size: 26, color: '#ffc2cb' });
    }
    ctx.restore();
  }
  // Line-ups for eclipses: order is a string like 'SME' (Sun, Moon, Earth) or 'SEM', or 'right' (Moon at a right angle).
  function miniLineup(cv, order) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, cy = h / 2;
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#060a18'; ctx.fillRect(0, 0, w, h);
    const sx = w * 0.12, r = h * 0.17;
    sunGlow(ctx, sx, cy, r * 1.2, 0.6);
    const pos = { S: sx };
    let earthX, moonX, moonY = cy;
    if (order === 'SME') { moonX = w * 0.55; earthX = w * 0.8; }
    else if (order === 'SEM') { earthX = w * 0.55; moonX = w * 0.85; }
    else if (order === 'MSE') { moonX = w * 0.32; earthX = w * 0.75; moonY = cy; }
    else { earthX = w * 0.62; moonX = w * 0.62; moonY = cy - h * 0.32; }
    void pos;
    litBall(ctx, earthX, cy, r * 0.9, Math.PI, '#4f93d8', '#13284a');
    litBall(ctx, moonX, moonY, r * 0.45, Math.PI, '#ecebe3', '#3a3f4c');
    if (order === 'MSE') { ctx.fillStyle = '#0a0d18'; ctx.beginPath(); ctx.arc(moonX, moonY, r * 0.45, 0, 7); ctx.fill(); ctx.strokeStyle = '#ecebe3'; ctx.lineWidth = 1.5; ctx.stroke(); }
    const f = Math.max(11, Math.round(h * 0.1));
    label(ctx, 'Sun', sx, cy + r * 1.7, { size: f, color: C.gold });
    label(ctx, 'Earth', earthX, cy + r * 1.6, { size: f });
    label(ctx, 'Moon', moonX, moonY - r * 1.05, { size: f });
    ctx.restore();
  }
  // Orbit pictures for seasons: Earth at a month with its tilt. variant: {month: 12|6|3|9, tilt, close}
  function miniOrbit(cv, v) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#060a18'; ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.5, a = w * 0.36, b = a * 0.32;
    ctx.strokeStyle = 'rgba(160,180,230,.45)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    sunGlow(ctx, v.close ? cx + a * 0.55 : cx, cy, h * 0.1, 0.7);
    const right = v.side === 'right';
    const ex = right ? cx + a : cx - a, ey = cy, er = h * 0.13;
    // Simple flat Earth disc with day half facing the Sun and the tilted axis.
    const sunX = v.close ? cx + a * 0.55 : cx;
    litBall(ctx, ex, ey, er, Math.atan2(cy - ey, sunX - ex), '#4f93d8', '#13284a');
    const t = (v.tilt == null ? 23.4 : v.tilt) * RAD * (v.lean === 'left' ? -1 : 1);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(ex - Math.sin(t) * er * 1.5, ey + Math.cos(t) * er * 1.5); ctx.lineTo(ex + Math.sin(t) * er * 1.5, ey - Math.cos(t) * er * 1.5); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, 'N', ex + Math.sin(t) * er * 1.85, ey - Math.cos(t) * er * 1.85, { size: Math.max(10, h * 0.08) });
    label(ctx, 'S', ex - Math.sin(t) * er * 1.85, ey + Math.cos(t) * er * 1.85, { size: Math.max(10, h * 0.08) });
    ctx.restore();
  }
  // The Moon as you would see it: E = elongation; lit on the left for waxing in the Southern Hemisphere.
  function miniMoon(cv, E, o) {
    o = o || {};
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#0a1024'; ctx.fillRect(0, 0, w, h);
    stars(ctx, 0.4);
    const waxing = M.norm(E) < 180;
    let limb = waxing ? Math.PI : 0;
    if (o.flip) limb = Math.PI - limb;
    moonDisc(ctx, w / 2, h / 2, Math.min(w, h) * 0.34, E, limb, { earthshine: true });
    ctx.restore();
  }

  window.SkyDraw = {
    W, H, C, EM, ORB, SIDE, setZoom, space, stars, label, sunGlow, arrow, moonDisc, litBall,
    globe, globeImage, viewOrbit, viewSideOn, viewFromSun, siteVector, poleVector,
    skyXY, limbAngle, drawSky, moonXY, placeXY, drawEarthMoon, orbitXY, drawOrbit, drawBigEarth,
    drawGround, drawPier, drawSide, miniPositions, miniLineup, miniOrbit, miniMoon
  };
})();
