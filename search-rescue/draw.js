// Search and Rescue: pictures. Map centimetres become 50 drawing units each, with north at the top.
(function () {
  'use strict';
  const R = window.SarRules, M = window.SarMaps, U = 50, W = R.W * U, H = R.H * U;
  const X = p => p[0] * U, Y = p => (R.H - p[1]) * U, at = p => `${X(p).toFixed(1)} ${Y(p).toFixed(1)}`;
  const THEME = {
    bush: { sea: [142, 190, 214], ramp: [[0, 226, 214, 172], [40, 196, 208, 150], [140, 160, 190, 122], [260, 190, 180, 128], [420, 226, 214, 190]], line: '#7a5a34', ink: '#1b2a20', tree: '#4d7a45' },
    high: { sea: [142, 190, 214], ramp: [[0, 190, 205, 160], [160, 164, 190, 140], [300, 186, 184, 160], [420, 226, 226, 222], [520, 250, 250, 252]], line: '#6d6256', ink: '#1f2a30', tree: '#3f6b52' },
    dry: { sea: [142, 190, 214], ramp: [[0, 232, 208, 156], [80, 226, 192, 134], [170, 210, 160, 108], [300, 188, 122, 84]], line: '#8a4a28', ink: '#33200f', tree: '#7d8a48' },
    chart: { sea: [214, 212, 184], ramp: [[0, 246, 228, 178], [80, 238, 214, 156], [170, 224, 192, 128], [280, 206, 166, 106], [420, 190, 146, 92]], line: '#8a5a2b', ink: '#3b2410', tree: '#6f7a3a' } };
  const shade = (ramp, h) => { let i = 1; while (i < ramp.length - 1 && h > ramp[i][0]) i++; const a = ramp[i - 1], b = ramp[i], f = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * f); };

  // The coloured, shaded land, painted once per map
  const pictures = new Map();
  function picture(L) {
    if (pictures.has(L)) return pictures.get(L);
    const c = document.createElement('canvas'), w = c.width = 500, h = c.height = 350, g = c.getContext('2d'), im = g.createImageData(w, h), T = THEME[L.theme], s = R.W / w;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i + 0.5) * s, y = R.H - (j + 0.5) * s, z = L.height(x, y); let col;
      if (z < 0) { const deep = Math.min(1, -z / 90); col = T.sea.map(v => v * (1.06 - 0.16 * deep)); if (L.theme === 'chart' && z > -26 && Math.floor(-z / 6.5) % 2 === 1) col = col.map(v => v * 0.93); } else {
        const e = 0.08, lit = ((L.height(x + e, y) - z) - (L.height(x, y + e) - z)) / e; const k = 1 + Math.max(-0.24, Math.min(0.2, lit / 520)); col = shade(T.ramp, z).map(v => v * k);
      }
      const o = (j * w + i) * 4; im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0); const url = c.toDataURL('image/png'); pictures.set(L, url); return url;
  }

  // Contour lines by marching squares. Each line is a list of points.
  function contour(L, level) {
    const s = 0.2, nx = R.W / s, ny = R.H / s, z = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) z.push(L.height(i * s, j * s) - level);
    const Z = (i, j) => z[j * (nx + 1) + i], next = new Map(), add = (a, b) => { if (!next.has(a)) next.set(a, []); if (!next.has(b)) next.set(b, []); next.get(a).push(b); next.get(b).push(a); }, spot = {};
    const edge = (i, j, up) => { const k = `${i},${j},${up}`; if (!spot[k]) { const a = Z(i, j), b = up ? Z(i, j + 1) : Z(i + 1, j), f = a / (a - b); spot[k] = up ? [i * s, (j + f) * s] : [(i + f) * s, j * s]; } return k; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = Z(i, j) > 0, b = Z(i + 1, j) > 0, c = Z(i + 1, j + 1) > 0, d = Z(i, j + 1) > 0, e = []; if (a !== b) e.push(edge(i, j, 0)); if (b !== c) e.push(edge(i + 1, j, 1)); if (c !== d) e.push(edge(i, j + 1, 0)); if (d !== a) e.push(edge(i, j, 1));
      if (e.length === 2) add(e[0], e[1]); else if (e.length === 4) { add(e[0], e[1]); add(e[2], e[3]); }
    }
    const used = new Set(), out = [], walk = k => { const l = []; let p = k; while (p && !used.has(p)) { used.add(p); l.push(spot[p]); p = next.get(p).find(q => !used.has(q)); } return l; };
    [...next.keys()].filter(k => next.get(k).length === 1).forEach(k => { if (!used.has(k)) out.push(walk(k)); });
    [...next.keys()].forEach(k => { if (!used.has(k)) { const l = walk(k); l.push(l[0]); out.push(l); } });
    return out.filter(l => l.length > 6);
  }
  const path = l => 'M' + l.map(p => at(p)).join('L');
  const contours = new Map();
  function contourArt(L) {
    if (contours.has(L)) return contours.get(L); const T = THEME[L.theme]; let o = '', tags = '';
    contour(L, 0).forEach(l => { o += `<path d="${path(l)}" stroke="${L.theme === 'chart' ? T.ink : '#3f7690'}" stroke-width="2.4"/>`; });
    const coast = o; o = '';
    for (let h = 50; h < 600; h += 50) contour(L, h).forEach(l => {
      const big = h % 100 === 0; o += `<path d="${path(l)}" stroke="${T.line}" stroke-width="${big ? 1.9 : 1}" opacity="${big ? 0.75 : 0.55}"/>`;
      if (l.length < 14) return; const inn = l.filter(p => R.inside(p, 0.6)); if (!inn.length) return; const p = inn.reduce((a, b) => (b[1] < a[1] ? b : a)); // label where the line runs level, at its south end
      tags += `<text x="${X(p)}" y="${Y(p) + 4}" text-anchor="middle" class="ht" fill="${T.line}">${h}</text>`;
    });
    const r = { coast: `<g fill="none">${coast}</g>`, lines: `<g fill="none">${o}</g>${tags}` }; contours.set(L, r); return r;
  }
  // Trees and waves, only for looks. They stay clear of the landmarks.
  function trees(L, clear) {
    const r = R.random(L.seed * 97), T = THEME[L.theme]; let o = '';
    for (let i = 0, n = 0; i < 400 && n < 70; i++) {
      const p = [0.4 + r() * 19.2, 0.4 + r() * 13.2], z = L.height(p[0], p[1]); if (clear.some(q => R.dist(p, q) < 1)) continue;
      if (z > 14 && z < 230 && Math.sin(p[0] * 1.3 + L.seed) + Math.cos(p[1] * 1.7) > 0.1) { n++; const [x, y] = [X(p), Y(p)], s = 5 + r() * 3; o += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}v${(s * 0.9).toFixed(1)}" stroke="#6a4a2a" stroke-width="1.6"/><circle cx="${x.toFixed(0)}" cy="${(y - s * 0.6).toFixed(1)}" r="${s.toFixed(1)}" fill="${T.tree}"/><circle cx="${(x - 1.6).toFixed(1)}" cy="${(y - s * 0.6 - 1.6).toFixed(1)}" r="${(s * 0.55).toFixed(1)}" fill="#fff" opacity=".14"/>`; }
      else if (z < -35 && i % 5 === 0) o += `<path d="M${(X(p) - 9).toFixed(0)} ${Y(p).toFixed(0)}q4.5 -6 9 0t9 0" fill="none" stroke="${L.theme === 'chart' ? '#8d8a63' : '#5f9ab5'}" stroke-width="1.6" opacity=".8"/>`;
    }
    return `<g opacity=".85">${o}</g>`;
  }

  // Landmark symbols, drawn around (0, 0), which is the exact place
  const S = '#2b2118', ART = {
    pier: `<path d="M-11 6h22M-11 0h22M-7 0v11M0 0v11M7 0v11" stroke="${S}" stroke-width="3" fill="none"/>`, light: `<path d="M-6 11L-4 -7h8L6 11z" fill="#fff" stroke="${S}" stroke-width="1.6"/><path d="M-5 3h10l.6 4h-11z" fill="#c8372d"/><rect x="-4" y="-13" width="8" height="6" fill="#ffd23f" stroke="${S}" stroke-width="1.6"/>`,
    peak: `<path d="M-13 10L0 -12L13 10z" fill="#8c6a45" stroke="${S}" stroke-width="1.8"/><path d="M-5 -3.5L0 -12L5 -3.5L2 -5L0 -2L-2 -5z" fill="#fff"/>`, well: `<circle r="9" fill="#4a9cc7" stroke="${S}" stroke-width="3"/><circle r="4" fill="#cfeaf6"/>`,
    palm: `<path d="M0 11Q3 2 0 -5" stroke="#7a4f28" stroke-width="4" fill="none"/><path d="M0 -5Q-9 -12 -12 -2M0 -5Q9 -12 12 -2M0 -5Q-4 -15 -10 -13M0 -5Q4 -15 10 -13" stroke="#3f7d3a" stroke-width="4" fill="none" stroke-linecap="round"/>`, wreck: `<path d="M-13 1Q0 13 12 2L8 -2L4 1L0 -3L-4 1L-9 -2z" fill="#7a4f28" stroke="${S}" stroke-width="1.6"/><path d="M-1 -1L4 -13" stroke="${S}" stroke-width="2.4"/>`,
    cave: `<path d="M-13 10Q-13 -11 0 -11T13 10z" fill="#9b8a76" stroke="${S}" stroke-width="1.8"/><path d="M-6 10Q-6 -3 0 -3T6 10z" fill="#1d1712"/>`, hut: `<path d="M-9 10V-1H9V10z" fill="#e8d3a8" stroke="${S}" stroke-width="1.6"/><path d="M-13 0L0 -12L13 0z" fill="#a8452f" stroke="${S}" stroke-width="1.6"/><rect x="-3" y="3" width="6" height="7" fill="${S}"/>`,
    chapel: `<path d="M-9 11V0L0 -7L9 0V11z" fill="#fff" stroke="${S}" stroke-width="1.6"/><path d="M0 -7V-16M-4 -12H4" stroke="${S}" stroke-width="2.2"/><rect x="-3" y="4" width="6" height="7" fill="${S}"/>`, pine: `<path d="M0 12V4" stroke="#7a4f28" stroke-width="4"/><path d="M0 -15L9 5H-9z" fill="#2f6b41" stroke="${S}" stroke-width="1.4"/>`,
    rock: `<path d="M-12 8Q-13 -9 -2 -11Q11 -11 12 8z" fill="#b9b3a6" stroke="${S}" stroke-width="1.8"/><circle cx="-4" cy="-2" r="2.6" fill="${S}"/><circle cx="5" cy="-2" r="2.6" fill="${S}"/><path d="M-4 5H5" stroke="${S}" stroke-width="2"/>`, cannon: `<path d="M-13 -4L8 -7V2L-11 3z" fill="#4a4f57" stroke="${S}" stroke-width="1.4"/><circle cx="-2" cy="6" r="5.5" fill="#7a4f28" stroke="${S}" stroke-width="1.6"/>`,
    tower: `<path d="M-8 12L-4 -5M8 12L4 -5M-6 4H6" stroke="${S}" stroke-width="2.2" fill="none"/><rect x="-7" y="-13" width="14" height="9" fill="#d9772b" stroke="${S}" stroke-width="1.6"/>`, trig: `<path d="M-11 10L0 -11L11 10z" fill="#fff" stroke="${S}" stroke-width="2.4"/><circle cy="3" r="2.8" fill="${S}"/>` };
  const label = (p, text, o = {}) => { const right = p[0] < 17.4 && !o.left, low = o.low; return `<text x="${X(p) + (low ? 0 : right ? 18 : -18)}" y="${Y(p) + (low ? 30 : 5)}" text-anchor="${low ? 'middle' : right ? 'start' : 'end'}" class="nm">${text}</text>`; };
  const place = (n, p) => `<g transform="translate(${at(p)})">${ART[M.icon(n)]}</g>${label(p, n, { low: p[0] > 3 && p[0] < 17 })}`;
  const base = p => `<g transform="translate(${at(p)})"><circle r="15" fill="#fff" stroke="#c8372d" stroke-width="3"/><path d="M-5 -7V7M5 -7V7M-5 0H5" stroke="#c8372d" stroke-width="3.4" fill="none"/></g>${label([p[0] + 0.32, p[1] + 0.02], 'Base', {})}`;

  function grid() { let o = ''; for (let x = 0; x <= R.W; x += R.SQ) o += `<path d="M${x * U} 0V${H}"/>`; for (let y = 0; y <= R.H; y += R.SQ) o += `<path d="M0 ${y * U}H${W}"/>`;
    let t = ''; for (let x = R.SQ; x < R.W; x += R.SQ) t += `<text x="${x * U}" y="${H - 6}" text-anchor="middle" class="gr">${R.E0 + x / R.SQ}</text>`; for (let y = R.SQ; y < R.H; y += R.SQ) t += `<text x="4" y="${H - y * U + 5}" class="gr">${R.N0 + y / R.SQ}</text>`; return `<g stroke="#26506e" stroke-width="1" opacity=".45">${o}</g>${t}`; }
  function scaleBar(s) { // 4 cm long, in the bottom right corner
    const x = W - 4 * U - 34, y = H - 50, box = `<rect x="${x - 16}" y="${y - 25}" width="${4 * U + 40}" height="46" rx="7" fill="#fff" opacity=".86"/>`; let o = '';
    for (let i = 0; i < 4; i++) o += `<rect x="${x + i * U}" y="${y}" width="${U}" height="8" fill="${i % 2 ? '#fff' : '#1b1e27'}" stroke="#1b1e27" stroke-width="1.4"/>`;
    const v = i => (s < 0.5 ? Math.round(i * s * 1000) : +(i * s).toFixed(2)); return box + o + [0, 2, 4].map(i => `<text x="${x + i * U}" y="${y - 6}" text-anchor="middle" class="sc">${v(i)}${i === 4 ? (s < 0.5 ? ' m' : ' km') : ''}</text>`).join('');
  }
  const north = `<g transform="translate(${W - 34} 46)"><circle r="27" fill="#fff" opacity=".86"/><path d="M0 -20L9 14L0 7L-9 14z" fill="#1b1e27"/><text y="25" text-anchor="middle" class="sc" style="font-size:13px">N</text></g>`;

  const heli = `<g class="heli"><path d="M-3 8L-1.6 34H1.6L3 8z" fill="#c8372d" stroke="#fff" stroke-width="1.4"/><path d="M-8 33H8" stroke="#c8372d" stroke-width="4"/><ellipse cy="-1" rx="10.5" ry="16" fill="#e8452f" stroke="#fff" stroke-width="2"/><path d="M-7 -7Q0 -19 7 -7Q0 -3 -7 -7z" fill="#bfe6f5"/><g class="rotor"><path d="M-27 0H27M0 -27V27" stroke="#1b1e27" stroke-width="3" opacity=".75"/></g><circle r="3" fill="#1b1e27"/></g>`;
  const walker = `<g><circle r="17" fill="#ffd23f" opacity=".5"/><circle cy="-9" r="5" fill="#f0c49a" stroke="#1b1e27" stroke-width="1.4"/><path d="M-6 9V-1Q0 -6 6 -1V9z" fill="#e8452f" stroke="#1b1e27" stroke-width="1.4"/><path d="M-5 -1L-12 -11M5 -1L12 -11" stroke="#f0c49a" stroke-width="3.4" stroke-linecap="round"/></g>`;
  const beacon = `<g><circle r="9" fill="none" stroke="#c8372d" stroke-width="3" class="ping"/><circle r="6" fill="#ffd23f" stroke="#c8372d" stroke-width="3"/></g>`;
  const chest = `<g><path d="M-16 -2Q-16 -15 0 -15T16 -2z" fill="#8a5a2b" stroke="#2b2118" stroke-width="2"/><rect x="-16" y="-3" width="32" height="16" rx="2" fill="#a8702f" stroke="#2b2118" stroke-width="2"/><path d="M-13 -4Q0 -12 13 -4z" fill="#ffd23f"/><rect x="-3.5" y="-1" width="7" height="8" fill="#ffd23f" stroke="#2b2118" stroke-width="1.4"/></g>`;
  const cross = `<path d="M-13 -13L13 13M13 -13L-13 13" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M-13 -13L13 13M13 -13L-13 13" stroke="#c8372d" stroke-width="6" stroke-linecap="round"/>`;
  const hole = `<ellipse rx="13" ry="9" fill="#4a321c"/><ellipse cx="0" cy="2" rx="9" ry="5" fill="#2b1c0e"/><path d="M-20 -4q6 -9 14 -7" stroke="#8a6238" stroke-width="5" fill="none" stroke-linecap="round"/>`;

  // The search track of one flight
  const track = (f, from, n, last) => `<g opacity="${last ? 1 : 0.7}"><path d="M${at(from)}L${at(f.end)}" stroke="#fff" stroke-width="7" opacity=".7"/><path d="M${at(from)}L${at(f.end)}" stroke="#7b2cbf" stroke-width="3.4" stroke-dasharray="11 7"/><circle cx="${X(f.end)}" cy="${Y(f.end)}" r="${R.REACH * U}" fill="#7b2cbf" fill-opacity=".18" stroke="#7b2cbf" stroke-width="2"/><circle cx="${X(f.end)}" cy="${Y(f.end)}" r="10" fill="#7b2cbf"/><text x="${X(f.end)}" y="${Y(f.end) + 5}" text-anchor="middle" fill="#fff" style="font-size:14px;font-weight:800">${n}</text></g>`;

  // Lines in a worked answer or a hint, with labels
  function sketch(l, right, col) {
    let o = l.map(s => `<path d="M${at(s.p)}L${at(s.q)}" stroke="#fff" stroke-width="7" opacity=".75"/><path d="M${at(s.p)}L${at(s.q)}" stroke="${s.col || col}" stroke-width="3.6" ${s.dash ? 'stroke-dasharray="10 6"' : ''}/>`).join('');
    const tags = l.filter(s => s.label).map(s => { const n = R.go([(s.p[0] + s.q[0]) / 2, (s.p[1] + s.q[1]) / 2], R.bearing(s.p, s.q) + 90, 0.42); return `<text x="${X(n)}" y="${Y(n) + 6}" text-anchor="middle" class="sk" fill="${s.col || col}">${s.label}</text>`; }).join('');
    if (right) { const [c, a, b] = right, u = R.bearing(c, a), v = R.bearing(c, b), p = R.go(c, u, 0.3), q = R.go(p, v, 0.3), r = R.go(c, v, 0.3); o += `<path d="M${at(p)}L${at(q)}L${at(r)}" fill="none" stroke="${col}" stroke-width="2.6"/>`; }
    return o + tags;
  }
  // The turn from north to a bearing
  const turn = (p, b, r = 1, col = '#1d4268') => { const e = R.go(p, b, r), s = R.go(p, 0, r); return `<path d="M${at(p)}L${at(R.go(p, 0, r + 0.5))}" stroke="${col}" stroke-width="2.6" stroke-dasharray="4 4"/><path d="M${at(s)}A${r * U} ${r * U} 0 ${b > 180 ? 1 : 0} 1 ${at(e)}" fill="none" stroke="${col}" stroke-width="4"/>`; };

  // Pencil marks: lines from the protractor, points and circles from the ruler
  const pencil = l => l.map(m => (m.t === 'line' ? `<path d="M${at(m.p)}L${at(R.go(m.p, m.b, R.toEdge(m.p, m.b)))}" stroke="#1d4fd8" stroke-width="2.6"/>` : m.t === 'pt' ? `<circle cx="${X(m.p)}" cy="${Y(m.p)}" r="6" fill="#1d4fd8" stroke="#fff" stroke-width="2"/>` : `<circle cx="${X(m.p)}" cy="${Y(m.p)}" r="${m.r * U}" fill="none" stroke="#1d4fd8" stroke-width="2.6"/>`)).join('');

  // ---- the two map tools ----
  const RING = 150; let ringArt = '';
  function ring() {
    if (ringArt) return ringArt; let o = '', t = '';
    for (let a = 0; a < 360; a += 5) { const r2 = a % 30 === 0 ? 20 : a % 10 === 0 ? 14 : 8, s = Math.sin(a * Math.PI / 180), c = -Math.cos(a * Math.PI / 180); o += `M${(s * RING).toFixed(1)} ${(c * RING).toFixed(1)}L${(s * (RING - r2)).toFixed(1)} ${(c * (RING - r2)).toFixed(1)}`; if (a % 30 === 0) t += `<text x="${(s * (RING - 33)).toFixed(1)}" y="${(c * (RING - 33) + 6).toFixed(1)}" text-anchor="middle" class="pr">${String(a).padStart(3, '0')}</text>`; }
    ringArt = `<circle r="${RING}" fill="#fff" fill-opacity=".34" stroke="#10131a" stroke-width="2"/><path d="${o}" stroke="#10131a" stroke-width="1.8"/>${t}<path d="M0 -${RING}V-14" stroke="#10131a" stroke-width="1.4" stroke-dasharray="5 4"/><path d="M14 -${RING - 62}A${RING - 62} ${RING - 62} 0 0 1 62 -62" fill="none" stroke="#c8372d" stroke-width="3"/><path d="M66 -52L68 -69L54 -60z" fill="#c8372d"/>`; return ringArt;
  }
  const protractor = t => `<g transform="translate(${at(t.c)})">${ring()}</g><path d="M${at(t.c)}L${at(R.go(t.c, t.b, R.toEdge(t.c, t.b)))}" stroke="#c8372d" stroke-width="2.4"/><path d="M${X(t.c) - 9} ${Y(t.c)}h18M${X(t.c)} ${Y(t.c) - 9}v18" stroke="#c8372d" stroke-width="2"/>`;
  const armHandle = t => R.go(t.c, t.b, Math.max(0.9, Math.min((RING + 30) / U, R.toEdge(t.c, t.b) - 0.4)));
  function ruler(t) {
    const d = R.dist(t.a, t.z), a = R.bearing(t.a, t.z), n = Math.ceil(d + 0.6); let o = '', l = '';
    for (let i = 0; i <= n * 10; i++) o += `M${i * U / 10} 0v${i % 10 === 0 ? 15 : i % 5 === 0 ? 11 : 6}`; for (let i = 0; i <= n; i++) l += `<text x="${i * U}" y="30" text-anchor="middle" class="ru">${i}</text>`;
    return `<g transform="translate(${at(t.a)}) rotate(${a - 90})"><rect x="-10" y="0" width="${n * U + 20}" height="36" rx="4" fill="#ffe9a8" fill-opacity=".82" stroke="#5d4a12" stroke-width="1.4"/><path d="${o}" stroke="#2b2118" stroke-width="1.2"/>${l}<path d="M0 0H${d * U}" stroke="#c8372d" stroke-width="2.6"/></g>`;
  }
  // A close-up strip of a scale, with the pointer in the middle. unit: 'deg' or 'cm'
  function closeup(v, unit) {
    const w = 300, k = unit === 'deg' ? 15 : 150, sub = unit === 'deg' ? 1 : 0.1, half = w / 2 / k; let o = '', t = '';
    for (let i = Math.floor((v - half) / sub); i <= Math.ceil((v + half) / sub); i++) {
      const x = w / 2 + (i * sub - v) * k, ten = i % 10 === 0, five = i % 5 === 0; if (unit === 'cm' && i < 0) continue; o += `M${x.toFixed(1)} 0v${ten ? 26 : five ? 19 : 11}`;
      if (unit === 'deg' ? five : ten) t += `<text x="${x.toFixed(1)}" y="43" text-anchor="middle">${unit === 'deg' ? String(R.wrap(i)).padStart(3, '0') : i / 10}</text>`;
    }
    return `<svg class="zoom ${unit}" viewBox="0 0 ${w} 50" role="img" aria-label="Close-up of the ${unit === 'deg' ? 'protractor' : 'ruler'} scale"><path d="${o}" stroke="#10131a" stroke-width="2"/>${t}<path d="M${w / 2} 50V0" stroke="#c8372d" stroke-width="2.6"/></svg>`;
  }

  // The still part of a map
  function ground(L, o) { const C = contourArt(L); return `<image href="${picture(L)}" width="${W}" height="${H}" preserveAspectRatio="none"/>${C.coast}${trees(L, o.clear)}${o.contours ? C.lines : ''}${o.grid ? grid() : ''}`; }
  window.SarDraw = { U, W, H, X, Y, at, ground, place, base, label, grid, scaleBar, north, heli, walker, beacon, chest, cross, hole, track, sketch, turn, pencil, protractor, ruler, armHandle, closeup, ringArt: ring, path };
})();
