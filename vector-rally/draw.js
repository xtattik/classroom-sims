// Vector Rally: the pictures. One grid square is 20 units wide.
(function () {
  'use strict';
  const R = window.RallyRules, U = 20, c = n => (n + 0.5) * U;
  const COL = ['#ff6a4d', '#4aa8ff', '#ffd23f', '#cf9bff'], STEER = '#4be38a';

  // The parts of a track that never move.
  function scene(T) {
    const cell = (x, y) => R.at(T, x, y), open = m => m !== '#', each = f => T.rows.forEach((r, y) => [...r].forEach((m, x) => f(m, x, y)));
    const fill = { road: '', sand: '', ice: '', water: '', wind: '' }; let kerb = '', bits = '', grid = '';
    const flags = {};
    each((m, x, y) => {
      if (!open(m)) { if ((x * 7 + y * 13) % 11 === 0) bits += `<path d="M${c(x) - 4} ${c(y) + 3}l2 -6l2 6m1 0l2 -5l1 5" stroke="#5f9c5c" stroke-width="1.3" fill="none"/>`; return; }
      const sq = `M${x * U} ${y * U}h${U}v${U}h${-U}z`; fill.road += sq;
      if (m === 's') fill.sand += sq; if (m === 'i') fill.ice += sq; if (m === 'w') fill.water += sq; if (R.WIND[m]) fill.wind += sq;
      if (!open(cell(x, y - 1))) kerb += `M${x * U} ${y * U}h${U}`; if (!open(cell(x, y + 1))) kerb += `M${x * U} ${(y + 1) * U}h${U}`;
      if (!open(cell(x - 1, y))) kerb += `M${x * U} ${y * U}v${U}`; if (!open(cell(x + 1, y))) kerb += `M${(x + 1) * U} ${y * U}v${U}`;
      if (!R.WALL.includes(m)) grid += `M${c(x) - 0.01} ${c(y)}h.02`;
      if (m === 'F') bits += [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => ((i + j) % 2 ? '' : `<rect x="${x * U + i * 5}" y="${y * U + j * 5}" width="5" height="5" fill="#fff"/>`)).join('')).join('');
      if (m === 'S') bits += `<rect x="${x * U + 2}" y="${y * U + 2}" width="16" height="16" rx="3" fill="none" stroke="#fff" stroke-width="1.6"/>`;
      if (m === 'o') bits += `<path d="M${x * U + 2} ${y * U + 16}l2 -9l6 -5l6 4l3 9l-4 3h-10z" fill="#8d8781" stroke="#4c4844" stroke-width="1.2"/><path d="M${x * U + 6} ${y * U + 8}l4 -3l3 2" stroke="#c9c4be" stroke-width="1.6" fill="none"/>`;
      if (m === 'w' && (x + y) % 2) bits += `<path d="M${x * U + 3} ${c(y)}q3.5 -4 7 0t7 0" stroke="#a9dcff" stroke-width="1.5" fill="none"/>`;
      if (m === 's' && (x * 3 + y * 5) % 4 === 0) bits += `<path d="M${x * U + 4} ${y * U + 5}h.1m9 8h.1m-6 3h.1" stroke="#9b7434" stroke-width="2.2" stroke-linecap="round"/>`;
      if (m === 'i' && (x * 5 + y * 3) % 7 === 0) bits += `<path d="M${x * U + 3} ${y * U + 15}l8 -9m1 9l4 -5" stroke="#fff" stroke-width="1.6"/>`;
      if (R.WIND[m] && (x + y) % 2) { const [a, b] = R.WIND[m]; bits += `<path transform="translate(${c(x)} ${c(y)}) rotate(${Math.atan2(b, a) * 180 / Math.PI})" d="M-6 0h10m-4 -4l4 4l-4 4" stroke="#9fe3ff" stroke-width="1.8" fill="none" opacity=".75"/>`; }
      if (m === 'T') bits += `<path transform="translate(${c(x)} ${c(y)})" d="M0 -9l2.6 5.6l6.1 .7l-4.5 4.2l1.2 6.1l-5.4 -3l-5.4 3l1.2 -6.1l-4.5 -4.2l6.1 -.7z" fill="#ffd23f" stroke="#7a5a00"/>`;
      if ('123'.includes(m)) { bits += `<rect x="${x * U}" y="${y * U}" width="20" height="20" fill="#ffd23f" opacity=".3"/>`; if (!flags[m] || y < flags[m][1] || (y === flags[m][1] && x < flags[m][0])) flags[m] = [x, y]; }
    });
    Object.entries(flags).forEach(([n, [x, y]]) => { bits += `<g transform="translate(${c(x)} ${c(y)})"><path d="M-7 10V-14" stroke="#fff" stroke-width="2.4"/><path d="M-6 -14h19l-4 6l4 6h-19z" fill="#ffd23f" stroke="#5e4600"/><text x="1" y="-4.4" font-size="10" font-weight="800" fill="#1d1d1d" text-anchor="middle">${n}</text></g>`; });
    return `<rect width="${T.w * U}" height="${T.h * U}" fill="#3c7443"/><path d="${fill.road}" fill="#474c57" stroke="#474c57" stroke-width=".6"/><path d="${fill.sand}" fill="#dbb469" stroke="#dbb469" stroke-width=".6"/><path d="${fill.ice}" fill="#a9d9ee" stroke="#a9d9ee" stroke-width=".6"/><path d="${fill.water}" fill="#2776b8" stroke="#2776b8" stroke-width=".6"/><path d="${fill.wind}" fill="#3a5a78" stroke="#3a5a78" stroke-width=".6"/>`
      + `<path d="${kerb}" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="${kerb}" stroke="#d8432b" stroke-width="3.4" stroke-dasharray="5 5" fill="none"/>${bits}<path class="gridpts" d="${grid}" stroke="#fff" stroke-opacity=".3" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  // An arrow between two grid squares, with a dark edge so it shows up on every surface.
  function arrow(x1, y1, x2, y2, col, o) {
    o = o || {}; const X = c(x1), Y = c(y1), A = c(x2), B = c(y2), L = Math.hypot(A - X, B - Y); if (L < 1) return '';
    const w = o.w || 4, hd = Math.min(w * 2.7, L * 0.6), ux = (A - X) / L, uy = (B - Y) / L, ex = A - ux * hd * 0.8, ey = B - uy * hd * 0.8, px = -uy * hd * 0.55, py = ux * hd * 0.55, bx = A - ux * hd, by = B - uy * hd;
    const head = `M${A} ${B}L${bx + px} ${by + py}L${bx - px} ${by - py}Z`, dash = o.dash ? `stroke-dasharray="${o.dash}"` : '';
    return `<g opacity="${o.op || 1}"><path d="M${X} ${Y}L${ex} ${ey}" stroke="#10131a" stroke-width="${w + 2.6}" ${dash}/><path d="${head}" fill="${col}" stroke="#10131a" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X} ${Y}L${ex} ${ey}" stroke="${col}" stroke-width="${w}" ${dash}/><path d="${head}" fill="${col}"/></g>`;
  }
  // Keeps a label inside the picture.
  const tag = (T, x, y, words, col) => { const w = words.length * 6.4 + 10, X = Math.min(T.w * U - w / 2 - 2, Math.max(w / 2 + 2, x)), Y = Math.min(T.h * U - 10, Math.max(11, y)); return `<g><rect x="${X - w / 2}" y="${Y - 9}" width="${w}" height="18" rx="5" fill="#10131a" opacity=".88"/><text x="${X}" y="${Y + 4}" font-size="12" font-weight="700" fill="${col}" text-anchor="middle">${words}</text></g>`; };

  const car = (i, vx, vy, words) => `<g class="car" data-car="${i}"><g class="body" transform="rotate(${vx || vy ? Math.atan2(vy, vx) * 180 / Math.PI : 0})"><g fill="#10131a"><rect x="-7" y="-8" width="5" height="3.4" rx="1"/><rect x="3" y="-8" width="5" height="3.4" rx="1"/><rect x="-7" y="4.6" width="5" height="3.4" rx="1"/><rect x="3" y="4.6" width="5" height="3.4" rx="1"/></g><rect x="-10" y="-6" width="20" height="12" rx="4" fill="${COL[i]}" stroke="#10131a" stroke-width="1.6"/><path d="M4 -4.2q2.6 4.2 0 8.4h-3v-8.4z" fill="#10131a" opacity=".75"/></g><circle r="4.6" cx="-2" fill="#10131a"/><text x="-2" y="3" font-size="8" font-weight="800" fill="#fff" text-anchor="middle">${words}</text></g>`;
  const cross = (x, y, s) => `<path d="M${c(x) - s} ${c(y) - s}l${2 * s} ${2 * s}m0 ${-2 * s}l${-2 * s} ${2 * s}" stroke="#10131a" stroke-width="4.6" stroke-linecap="round"/><path d="M${c(x) - s} ${c(y) - s}l${2 * s} ${2 * s}m0 ${-2 * s}l${-2 * s} ${2 * s}" stroke="#ff7b7b" stroke-width="2.4" stroke-linecap="round"/>`;
  const bang = (X, Y) => `<path transform="translate(${X} ${Y})" d="M0 -17l4 9l9 -5l-4 10l9 4l-10 3l3 10l-9 -5l-6 8l-1 -11l-11 0l7 -7l-7 -7l10 1z" fill="#ffd23f" stroke="#c8321c" stroke-width="2.4"/>`;

  // Speed against turns, one line for each car.
  function speeds(cars) {
    const W = 360, H = 190, l = 34, b = 34, runs = cars.map(k => [0, ...k.log.map(m => (m.crash ? 0 : Math.hypot(m.v[0], m.v[1])))]);
    const n = Math.max(2, ...runs.map(r => r.length - 1)), top = Math.max(2, Math.ceil(Math.max(...runs.flat()))), X = i => l + (i / n) * (W - l - 30), Y = v => H - b - (v / top) * (H - b - 12);
    const sx = n > 24 ? 10 : n > 10 ? 5 : 2, sy = top > 5 ? 2 : 1; let g = '';
    for (let v = 0; v <= top; v += sy) g += `<path d="M${l} ${Y(v)}H${W - 28}" stroke="#e6dedb"/><text x="${l - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#6b5a55">${v}</text>`;
    for (let i = 0; i <= n; i += sx) g += `<text x="${X(i)}" y="${H - b + 15}" font-size="11" text-anchor="middle" fill="#6b5a55">${i}</text>`;
    const ink = ['#c93b1f', '#1f6fc0', '#8a6a00', '#8443c4'], dash = ['', '7 4', '2 4', '10 3 2 3'];
    runs.forEach((r, i) => { const e = r.length - 1; g += `<path d="${r.map((v, k) => `${k ? 'L' : 'M'}${X(k)} ${Y(v)}`).join('')}" fill="none" stroke="${ink[i]}" stroke-width="2.4" stroke-dasharray="${dash[i]}" stroke-linejoin="round"/><circle cx="${X(e)}" cy="${Y(r[e])}" r="8" fill="${ink[i]}"/><text x="${X(e)}" y="${Y(r[e]) + 3.6}" font-size="10" font-weight="800" fill="#fff" text-anchor="middle">${cars[i].tag}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of speed against turn for each car" style="width:100%">${g}<text x="${(W + l) / 2 - 14}" y="${H - 3}" font-size="12" text-anchor="middle" fill="#3b2e2a">Turn</text><text transform="translate(11 ${(H - b) / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="#3b2e2a">Speed (squares per turn)</text></svg>`;
  }
  window.RallyDraw = { U, c, COL, STEER, scene, arrow, tag, car, cross, bang, speeds };
})();
