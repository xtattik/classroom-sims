// Food Web Lab pictures: animals and plants drawn from simple shapes, the round badges they sit in, and the strings that join them.
(function (root) {
  'use strict';
  const S = root.Stage, TAU = Math.PI * 2;
  let c = null;
  const clamp = v => Math.max(0, Math.min(1, v));
  const el = (x, y, rx, ry, col, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = col; c.fill(); };
  const li = (pts, col, w) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const cu = (a, q, b, col, w) => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(q[0], q[1], b[0], b[1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const po = (pts, col) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill(); };
  const eye = (x, y, r) => { el(x, y, r || 1.7, r || 1.7, '#1a1410'); el(x + 0.5, y - 0.5, (r || 1.7) * 0.35, (r || 1.7) * 0.35, '#fff'); };
  // Paint inside a shape only (stripes and spots).
  const inside = (shape, paint) => { c.save(); c.beginPath(); shape(); c.clip(); paint(); c.restore(); };
  const spots = (list, col, r) => list.forEach(([x, y]) => el(x, y, r, r * 0.85, col));

  // A four-legged animal facing right. L, H: half the body length and height. leg: leg length. neck: where the head goes.
  function beast(o) {
    const { col, L, H, leg, head } = o, dark = o.dark || col, y0 = o.y || 0, lw = o.lw || 4, foot = o.foot || dark;
    const hx = head[0], hy = head[1], hr = o.hr || 6.5;
    if (o.tail) cu([-L * 0.92, y0 - H * 0.3], o.tail[0], o.tail[1], o.tail[2] || col, o.tail[3] || 2.4);
    [[-L * 0.55, dark], [L * 0.75, dark]].forEach(([x, k]) => { li([[x, y0 + H * 0.4], [x + 1, y0 + H + leg - 1]], k, lw); });
    el(0, y0, L, H, col); if (o.back) o.back();
    [[-L * 0.8, col], [L * 0.52, col]].forEach(([x, k]) => { li([[x, y0 + H * 0.3], [x - 0.5, y0 + H + leg]], k, lw); el(x + 0.6, y0 + H + leg + 0.4, lw * 0.62, 1.7, foot); });
    li([[L * 0.68, y0 - H * 0.2], [hx - hr * 0.35, hy + hr * 0.25]], col, o.nw || H * 1.05);
    if (o.belly) inside(() => c.ellipse(0, y0, L, H, 0, 0, TAU), () => el(0, y0 + H * 1.05, L * 0.95, H * 0.6, o.belly));
    if (o.coat) inside(() => c.ellipse(0, y0, L, H, 0, 0, TAU), o.coat);
    if (o.mane) o.mane(hx, hy);
    if (o.ear) o.ear.forEach(([x, y, rx, ry, rot, k]) => el(hx + x, hy + y, rx, ry, k || col, rot));
    el(hx, hy, hr, hr * 0.88, col); el(hx + hr * 0.95, hy + hr * 0.32, o.sn || hr * 0.62, hr * 0.5, o.snout || col, 0.25);
    if (o.nose !== null) el(hx + hr * 0.95 + (o.sn || hr * 0.62) * 0.85, hy + hr * 0.3, 1.6, 1.4, o.nose || '#2a1a14');
    if (o.face) o.face(hx, hy); eye(hx + hr * 0.3, hy - hr * 0.2);
  }
  const cat = (col, o) => beast(Object.assign({ col, dark: o.dark, L: 17, H: 7.5, leg: 10, head: [19, -9], hr: 7, sn: 3.6, snout: '#f6e6c8', y: 2, tail: [[-28, -4], [-30, 9], col, 2.8], ear: [[-4, -5.5, 2.4, 2.6], [2, -6, 2.4, 2.6]] }, o));

  function grasshopper(col, dark) {
    li([[-3, 3], [-14, -13], [-19, 12]], dark, 3.4); li([[2, 5], [5, 13]], dark, 2.2); li([[9, 4], [14, 13]], dark, 2.2); el(-3, 1, 19, 5.6, col, -0.06); el(-7, -2, 16, 3.4, dark, -0.08); el(15, -2, 7, 6.6, col); li([[18, -7], [27, -17]], dark, 1.6); li([[16, -8], [20, -19]], dark, 1.6); eye(18, -4, 2);
  }
  function bird(o) {
    const { col, wing, belly } = o; li([[-2, 12], [-3, 22]], o.leg || '#c98a3a', 2.4); li([[5, 12], [5, 22]], o.leg || '#c98a3a', 2.4); li([[-6, 22.5], [0, 22.5]], o.leg || '#c98a3a', 2); li([[2, 22.5], [9, 22.5]], o.leg || '#c98a3a', 2);
    po(o.tail || [[-12, 4], [-30, 16], [-24, 20], [-6, 12]], wing); el(0, 2, 15, 12, belly || col, -0.5); el(-5, 4, 13, 8, wing, 0.45);
    el(11, -13, o.hr || 8, o.hr || 8, col); if (o.face) o.face(); eye(13, -14.5, 2);
    po(o.beak, o.bc || '#3a3028'); if (o.tip) po(o.tip, '#2a211b');
  }
  function lizard(col, spot, frill) {
    cu([-12, 7], [-26, 6], [-31, 15], col, 4.4); [[-9, 8, -15, 16], [9, 7, 14, 16], [-4, 8, -7, 16], [6, 7, 3, 16]].forEach(p => li([[p[0], p[1]], [p[2], p[3]]], col, 3.4));
    el(0, 5, 16, 6.5, col); if (frill) { el(15, 4, 7.5, 7, '#6b4a2a'); for (let i = 0; i < 6; i++) li([[13, 4], [10 + i * 2.4, 11.5 + (i % 2)]], '#4a331d', 1.3); }
    spots([[-9, 3], [-3, 1.6], [3, 2], [-6, 6.5], [1, 6]], spot, 1.8); el(19, -1, 8.5, 5.8, col, -0.2); eye(20, -3); li([[21, 2], [27, 0.5]], '#4a331d', 1);
  }
  const snake = (col, belly, mark) => { const p = [[-26, 14], [-8, 20], [18, 14], [6, 5], [-14, 4], [-10, -7], [8, -9]]; c.beginPath(); c.moveTo(...p[0]); c.bezierCurveTo(-12, 24, 26, 22, 20, 11); c.bezierCurveTo(14, 1, -20, 12, -18, -1); c.bezierCurveTo(-16, -11, 0, -4, 8, -14); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 8.4; c.stroke(); if (mark) { c.setLineDash([3, 8]); c.strokeStyle = mark; c.lineWidth = 7; c.stroke(); c.setLineDash([]); } el(13, -17, 8.6, 5.6, col, -0.25); eye(15, -19); li([[21, -18], [28, -20]], '#d1433f', 1.4); li([[28, -20], [31, -23]], '#d1433f', 1.2); li([[28, -20], [31.5, -19]], '#d1433f', 1.2); };
  const rodent = (o) => { cu([-13, 8], [-28, 6], [-29, -8], o.tail, 2.4); if (o.tuft) el(-29, -10, 2.4, 4.5, '#4d3a2c'); el(-1, 6, 14, 10, o.col, -0.12); el(-7, 14, 8, 3, o.dark); el(8, 15, 5, 2.2, o.dark); el(8, -11, 3.6, o.ear, o.dark, -0.25); el(14, -11, 3.6, o.ear, o.col, 0.15); el(13, -1, 8.6, 7.4, o.col); el(20, 1, 3.6, 3, o.col); el(23, 0.6, 1.5, 1.3, '#3a2620'); eye(15, -3, 2.1); el(2, 11, 9, 4, o.belly); };

  const PIC = {
    grass() { for (let i = -5; i <= 5; i++) cu([i * 3.6, 22], [i * 4, 2 - Math.abs(i)], [i * 5.6 + (i % 2 ? 3 : -2), -20 + Math.abs(i) * 4.4], ['#4f9d3f', '#6fbf4d', '#3f8434'][(i + 6) % 3], 3.6); [[-10, -13], [1, -21], [12, -14]].forEach(([x, y]) => el(x, y, 2.4, 5.5, '#d8b95a', x / 30)); },
    shrub() { li([[0, 22], [0, 4]], '#7a5636', 4); li([[0, 14], [-11, 2]], '#7a5636', 3); li([[0, 12], [11, 0]], '#7a5636', 3); [[-13, 2, 11], [13, 1, 11], [0, -9, 13], [-6, 5, 10], [8, 7, 9]].forEach(([x, y, r], i) => el(x, y, r, r * 0.88, i % 2 ? '#4f8a3c' : '#5f9c46')); [[-15, 2], [-6, -8], [5, -13], [13, -3], [9, 7], [-4, 4]].forEach(([x, y]) => el(x, y, 2.6, 2.6, '#c93a4b')); },
    acacia() { cu([-1, 23], [1, 6], [-9, -7], '#7a5636', 4.4); cu([0, 10], [6, 0], [12, -7], '#7a5636', 3.4); el(0, -12, 28, 7.5, '#4f8a3c'); el(-10, -16, 15, 6, '#68a34a'); el(12, -15, 13, 5.5, '#5b9645'); },
    gum() { li([[0, 23], [1, 2]], '#e4d9c8', 6); li([[1, 8], [-11, -7]], '#e4d9c8', 3.6); li([[1, 5], [12, -8]], '#d6c8b4', 3.6); li([[-1, 18], [1, 12]], '#b79f86', 2); [[-13, -9, 11, 8], [13, -10, 11, 8], [0, -17, 13, 9], [-3, -7, 9, 6]].forEach(([x, y, a, b], i) => el(x, y, a, b, i % 2 ? '#6c9a72' : '#7fae84')); for (let i = 0; i < 9; i++) el(-20 + i * 5, -4 + (i % 3) * 3 - Math.abs(4 - i), 1.6, 5, '#5c8a63', 0.4 - i * 0.1); },
    hopper() { grasshopper('#8fbf3f', '#5d8a24'); },
    termite() { [[-11, -8], [-3, -2], [5, 6]].forEach(([x], i) => { li([[x + 4, 4], [x - 1 + i * 2, 15]], '#8a5a34', 2); li([[x + 8, 4], [x + 11 + i, 15]], '#8a5a34', 2); }); el(-13, 1, 14, 9, '#f0dcb8'); [-20, -14, -8].forEach(x => li([[x, -5], [x, 7]], '#d3b88c', 1.4)); el(4, 1, 7, 6, '#d99a56'); el(16, 0, 8, 7, '#b86a2c'); li([[21, -5], [28, -13]], '#8a5a34', 1.6); li([[18, -6], [21, -16]], '#8a5a34', 1.6); li([[23, 2], [29, 1]], '#4a2a14', 2.2); li([[22, 4], [28, 6]], '#4a2a14', 2.2); eye(18, -2, 1.4); },
    caterpillar() { [-20, -11, -2, 7].forEach((x, i) => { el(x, 6 - (i % 2 ? 6 : 0) - (i === 2 ? 1 : 0), 7.6, 7.6, i % 2 ? '#7cb342' : '#94c95a'); el(x, 5 - (i % 2 ? 6 : 0), 2, 2, '#ffd54a'); li([[x, 12 - (i % 2 ? 4 : 0)], [x, 17 - (i % 2 ? 2 : 0)]], '#4c7a24', 2.4); }); el(17, 0, 9, 8.6, '#e2843a'); li([[14, -7], [11, -16]], '#4c3a24', 1.8); li([[19, -8], [22, -16]], '#4c3a24', 1.8); eye(20, -2, 2); cu([18, 4], [21, 6], [23, 3], '#7a3a14', 1.3); },
    mouse() { rodent({ col: '#c79a6a', dark: '#a87a4c', belly: '#f3e6d2', tail: '#a87a4c', ear: 7, tuft: true }); },
    hare() { rodent({ col: '#b89468', dark: '#94724a', belly: '#f3e9d8', tail: 'rgba(0,0,0,0)', ear: 13 }); el(-15, 3, 4, 4, '#f7f1e6'); },
    kangaroo() { cu([-10, 12], [-24, 24], [-31, 20], '#b0754a', 5); li([[-6, 10], [2, 17], [-3, 22], [10, 22.5]], '#96603a', 4.6); el(-4, 5, 10.5, 13, '#b0754a', 0.35); el(4, -6, 6.6, 10, '#b0754a', 0.45); el(1, 3, 5, 9, '#e3c3a0', 0.4); li([[7, -5], [13, 1], [11, 4]], '#96603a', 2.8); el(8, -25, 2.4, 6.5, '#96603a', -0.25); el(12, -25, 2.4, 6.5, '#b0754a', 0.15); el(12, -17, 6, 5.2, '#b0754a'); el(18, -15, 4, 3.2, '#96603a'); el(21, -15.4, 1.6, 1.4, '#2a1a14'); eye(14, -18.4); },
    impala() { beast({ col: '#c98544', dark: '#a8662c', belly: '#f7eeda', L: 15, H: 7, leg: 13, lw: 2.8, head: [19, -13], hr: 5, nw: 5.5, sn: 4, foot: '#2a1a14', tail: [[-18, 0], [-17, 7], '#f7eeda', 2.6], ear: [[-3.5, -3, 1.8, 3.8, -0.9]], mane: (x, y) => { cu([x - 1, y - 4], [x - 9, y - 11], [x - 1, y - 17], '#3b2c22', 2.2); cu([x + 1, y - 4], [x - 4, y - 12], [x + 5, y - 17], '#3b2c22', 2.2); } }); },
    zebra() { const s = '#23201f'; beast({ col: '#f6f3ee', dark: '#dcd6cd', L: 17, H: 9, leg: 11, lw: 3.6, head: [20, -11], hr: 6, nw: 8.5, sn: 4.4, snout: '#3a3533', foot: s, tail: [[-22, 0], [-20, 9], s, 2], coat: () => { for (let x = -15; x < 17; x += 5) cu([x, -10], [x + 2, 0], [x - 1, 11], s, 2); }, mane: (x, y) => { li([[x - 9, y + 5], [x - 4, y - 5]], s, 3); li([[x - 5, y + 9], [x - 1, y + 5]], s, 1.8); li([[x - 8, y + 13], [x - 2, y + 10]], s, 1.8); }, ear: [[-2, -6, 1.8, 3.6, -0.2]], face: (x, y) => { li([[x + 3, y - 4], [x + 2, y + 4]], s, 1.2); } }); },
    wildebeest() { const s = '#2c2624'; beast({ col: '#6d645f', dark: '#4c4541', L: 17, H: 9, leg: 11, lw: 3.4, head: [20, -5], hr: 6, nw: 10, sn: 6, snout: '#3a3330', foot: s, tail: [[-24, 0], [-22, 13], s, 3], coat: () => { [-2, 3, 8, 13].forEach(x => li([[x, -9], [x - 1, 5]], '#4c4541', 1.6)); }, mane: (x, y) => { li([[2, -8], [x - 4, y - 6]], s, 4); [0, 3, 6].forEach(k => li([[x - 3 + k, y + 5], [x - 4 + k, y + 13]], s, 1.8)); }, face: (x, y) => { cu([x - 2, y - 4], [x - 11, y - 3], [x - 7, y - 12], s, 2.8); cu([x + 1, y - 5], [x + 10, y - 4], [x + 6, y - 12], s, 2.8); } }); },
    giraffe() { const p = '#a8662c'; beast({ col: '#f0cf8a', dark: '#d8b26a', L: 12, H: 7, y: 6, leg: 11, lw: 3, head: [16, -23], hr: 4.6, nw: 6, sn: 4.2, foot: '#5a3a20', tail: [[-16, 6], [-14, 15], p, 1.8], coat: () => spots([[-8, 3], [-2, 6], [4, 3], [-5, 10], [3, 10], [9, 6]], p, 2.6), mane: () => { [[9, 1], [11, -6], [12, -13], [14, -18]].forEach(([x, y]) => el(x, y, 1.8, 2.2, p)); li([[6, -1], [12, -22]], p, 1.8); }, ear: [[-3.5, -2, 1.4, 3, -1]], face: (x, y) => { li([[x - 1, y - 3], [x - 2, y - 8]], p, 1.8); li([[x + 1.5, y - 3], [x + 1.5, y - 8]], p, 1.8); } }); },
    elephant() { const g = '#8f959c', d = '#747a82'; cu([-17, -3], [-23, 3], [-21, 10], d, 2); [[-10, d], [9, d]].forEach(([x, k]) => li([[x, 4], [x, 20]], k, 7)); el(-2, -2, 18, 13.5, g); [[-15, g], [3, g]].forEach(([x, k]) => { li([[x, 4], [x, 21]], k, 7.4); li([[x - 2.6, 23.6], [x + 2.6, 23.6]], '#e8e2d6', 1.6); }); el(15, -9, 10, 9.6, g); cu([22, -7], [30, 6], [23, 17], g, 5.4); cu([19, 0], [25, 5], [30, 1], '#fff8ea', 2.6); el(9, -8, 7.4, 10, d, 0.15); eye(18, -11, 1.8); },
    warthog() { const k = '#7d6b60'; beast({ col: k, dark: '#5f5048', L: 15, H: 8.5, y: 4, leg: 8, lw: 3.6, head: [17, 1], hr: 7, nw: 12, sn: 6.4, snout: '#6a5a50', foot: '#2a1a14', tail: [[-20, -6], [-17, -15], '#5f5048', 2], ear: [[-4, -6, 2.4, 3.8, -0.4]], back: () => { for (let x = -10; x < 14; x += 3) li([[x, -3], [x - 3, -9]], '#4a2f22', 2); }, face: (x, y) => { cu([x + 7, y + 4], [x + 13, y + 4], [x + 11, y - 5], '#fff8ea', 2.4); } }); },
    baboon() { const k = '#8d7a52', f = '#5a4638'; beast({ col: k, dark: '#6f5f3e', L: 14, H: 8, y: 3, leg: 9, lw: 4.2, head: [17, -8], hr: 7.4, nw: 10, sn: 6.6, snout: f, foot: f, tail: [[-24, -16], [-27, 8], k, 2.8], ear: [[-4, -1, 2.6, 3, 0, f]], face: (x, y) => { el(x + 3.4, y - 0.4, 3.6, 3.4, f); } }); el(-14, 1, 3, 4, '#d97b6c'); },
    mongoose() { const k = '#9a7b55'; cu([-15, 8], [-26, 12], [-32, 5], k, 5.4); [[-10, 9], [-6, 9], [7, 9], [11, 9]].forEach(([x, y]) => li([[x, y], [x + 1, y + 10]], '#6b5236', 3)); el(-1, 7, 16, 6.6, k); [-9, -4, 1, 6].forEach(x => li([[x, 1.6], [x - 1, 9]], '#5d452c', 2)); el(16, 0, 7.4, 5.8, k, -0.2); el(23, 1, 3.6, 2.6, '#6b5236'); el(12, -4, 2.6, 2.4, '#6b5236'); eye(18, -1.6); },
    lizard() { lizard('#c9a25a', '#8a6a34', true); },
    agama() { lizard('#4a7fc0', '#2c4f86', false); el(19, -1, 8.5, 5.8, '#e06a3a', -0.2); eye(20, -3); },
    aardvark() { const k = '#c9a38a'; beast({ col: k, dark: '#a88068', L: 16, H: 9.5, y: 1, leg: 8, lw: 4.2, head: [18, -1], hr: 5.4, nw: 8, sn: 8, foot: '#6a4a3a', tail: [[-24, 4], [-30, 14], k, 4.6], ear: [[-4, -8, 2.6, 7, -0.3, '#e0b8a4'], [0, -8, 2.6, 7, 0.1, '#a88068']] }); },
    snake() { snake('#9a6b3a', '#d8b98a'); },
    python() { snake('#b59a5c', '#e6d8a8', '#5a4526'); },
    kookaburra() { bird({ col: '#f4ece0', belly: '#f4ece0', wing: '#7a5a42', beak: [[17, -17], [34, -13], [17, -8]], bc: '#3a3028', leg: '#8a7a5a', hr: 9, face: () => { el(10, -19, 7, 3, '#7a5a42'); li([[8, -13], [19, -13]], '#5a4030', 3.4); el(-6, 2, 4, 2.4, '#6db3d6', 0.4); } }); },
    eagle() { const k = '#4a3527'; bird({ col: '#6b4a30', belly: k, wing: '#33241a', beak: [[18, -16], [27, -13], [25, -6], [18, -10]], bc: '#d9c7a0', tip: [[27, -13], [25, -6], [23.4, -10]], leg: '#c9a04a', tail: [[-10, 4], [-30, 22], [-20, 25], [-4, 14]], face: () => el(8, -7, 6, 6, '#7d5836') }); },
    martial() { bird({ col: '#5a4a42', belly: '#f2ebdf', wing: '#43362f', beak: [[18, -16], [27, -13], [25, -6], [18, -10]], bc: '#4a4a50', leg: '#c9a04a', face: () => { po([[4, -18], [-3, -23], [6, -21]], '#5a4a42'); [[4, 0], [7, 6], [1, 8], [9, 1]].forEach(([x, y]) => el(x, y, 1.3, 1.6, '#43362f')); } }); },
    dingo() { beast({ col: '#d99a52', dark: '#b87a36', belly: '#f6e6c8', L: 15, H: 7.4, leg: 11, lw: 3.4, head: [18, -9], hr: 6.4, nw: 8.5, sn: 5.4, snout: '#f0d3a6', foot: '#f6e6c8', tail: [[-24, -8], [-27, 5], '#d99a52', 5], ear: [[-4, -6.5, 2.4, 4.6, -0.2, '#b87a36'], [1, -7, 2.4, 4.6, 0.15]] }); },
    lion() { cat('#d9a24e', { dark: '#b9833a', L: 17, H: 8.5, leg: 9, nw: 11, mane: (x, y) => { el(x - 2, y + 1, 12.5, 12.5, '#8a4f22'); el(x - 1, y + 1, 10, 10, '#a8642c'); }, face: () => {} }); el(-30, 9, 3, 3.6, '#7a451e'); },
    cheetah() { const s = '#2c211a'; cat('#ebc06c', { dark: '#cfa04c', L: 17, H: 6.4, leg: 13, lw: 2.8, nw: 6, hr: 5.8, sn: 3, head: [19, -9], coat: () => spots([[-12, 0], [-8, 4], [-5, -1], [-1, 3], [2, -1], [6, 3], [10, 0], [-14, 4], [12, 5]], s, 1.4), face: (x, y) => { cu([x + 2, y], [x + 4, y + 2], [x + 4, y + 4.5], s, 1.2); spots([[x - 3, y - 2], [x - 2, y + 3]], s, 0.9); } }); },
    leopard() { const s = '#3a2716'; cat('#e0a850', { dark: '#c08a38', nw: 9.5, coat: () => [[-12, 0], [-6, 4], [-5, -2], [1, 2], [6, -2], [8, 4], [13, 1], [-12, 6]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.1, 0.4, 5.6); c.strokeStyle = s; c.lineWidth = 1.6; c.stroke(); }), face: (x, y) => spots([[x - 4, y - 1], [x - 2, y + 4], [x, y - 5], [x + 3, y - 4.4]], s, 1) }); li([[-29, 5], [-30, 9]], s, 3); },
    hyena() { const s = '#4a3a2c'; beast({ col: '#b89a72', dark: '#8f7452', L: 16, H: 8, leg: 10, lw: 3.8, head: [20, -10], hr: 6.8, nw: 10, sn: 5, snout: '#4a3a2c', foot: s, tail: [[-23, 0], [-20, 8], s, 3.4], ear: [[-4, -6, 3, 3.4, -0.2, '#8f7452'], [1, -6.6, 3, 3.4, 0.2]], coat: () => spots([[-11, 1], [-6, 4], [-3, -2], [2, 2], [7, -1], [9, 4], [-12, -4], [12, 0]], s, 1.7), mane: (x, y) => li([[6, -8], [x - 5, y - 4]], '#6b5236', 3) }); },
    fungi() { li([[-9, 22], [-8, 6]], '#c9ae8c', 6); li([[9, 22], [9, 10]], '#c9ae8c', 5); po([[-24, 4], [-20, -8], [-8, -15], [4, -8], [8, 4]], '#b9553c'); el(-8, 4, 16, 3.4, '#8f3f2c'); po([[-1, 11], [4, 2], [10, -1], [17, 3], [21, 11]], '#d07a4a'); el(10, 11, 11, 2.6, '#a85c34'); [[-14, -5], [-6, -9], [0, -2]].forEach(([x, y]) => el(x, y, 2.2, 1.8, '#f6e2cc')); },
    fire() { [['#e2582a', 1], ['#ff9a2e', 0.68], ['#ffe08a', 0.36]].forEach(([k, z]) => { c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-24 * z, 22, -20 * z, 22 - 24 * z, -9 * z, 22 - 30 * z); c.bezierCurveTo(-8 * z, 22 - 22 * z, -2 * z, 22 - 30 * z, 1, 22 - 46 * z); c.bezierCurveTo(6 * z, 22 - 30 * z, 24 * z, 22 - 20 * z, 0, 22); c.fillStyle = k; c.fill(); }); },
    sun() { for (let i = 0; i < 12; i++) li([[Math.cos(i * TAU / 12) * 19, Math.sin(i * TAU / 12) * 19], [Math.cos(i * TAU / 12) * 27, Math.sin(i * TAU / 12) * 27]], '#ffc83d', 3.4); el(0, 0, 15, 15, '#ffd95e'); },
  };

  // A picture on its own.
  function pic(id, x, y, size, o) { c = S.ctx; o = o || {}; c.save(); c.globalAlpha = o.alpha === undefined ? 1 : o.alpha; c.translate(x, y); const k = size / 30; c.scale(o.flip ? -k : k, k); PIC[id](); c.restore(); c.lineCap = 'butt'; c.lineJoin = 'miter'; }
  // A picture in a round badge. ring: outline colour. bar: { v, usual } draws an amount beside it.
  function badge(id, x, y, r, o) {
    c = S.ctx; o = o || {}; c.save(); c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    S.dot(x, y + 3, r + 2, 'rgba(0,0,0,.35)'); const g = c.createRadialGradient(x, y - r * 0.4, r * 0.2, x, y, r); g.addColorStop(0, o.top || '#fffaf0'); g.addColorStop(1, o.fill || '#ecdcb8'); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill();
    c.lineWidth = o.width || 3; c.strokeStyle = o.ring || '#8a7a5a'; c.stroke(); c.restore();
    pic(id, x, y - r * 0.02, r * 0.79, o);
  }
  function label(t, x, y, o) {
    c = S.ctx; o = o || {}; const size = o.size || 15; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + size;
    x = Math.max(w / 2 + 3, Math.min(997 - w / 2, x)); S.box(x - w / 2, y - size * 0.8, w, size * 1.6, size * 0.8, o.col || 'rgba(8,16,24,.82)'); S.text(t, x, y + 0.5, size, o.ink || '#fff', 'center', 700);
  }
  function para(t, x, y, w, size, col) {
    c = S.ctx; c.font = `600 ${size}px system-ui, sans-serif`; let row = ''; const rows = [];
    t.split(' ').forEach(word => { const next = row ? row + ' ' + word : word; if (c.measureText(next).width > w && row) { rows.push(row); row = word; } else row = next; }); rows.push(row);
    rows.forEach((r, i) => S.text(r, x, y + i * size * 1.35, size, col || '#eef6fb', 'center', 600));
  }

  // A string from food to eater, with an arrowhead at the eater. pluck (0 to 1): how much it is shaking.
  function string(a, b, o) {
    c = S.ctx; o = o || {}; const ra = o.ra || 34, rb = o.rb || 34, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux, bend = o.bend || 0;
    const p0 = [a[0] + ux * ra, a[1] + uy * ra], p1 = [b[0] - ux * (rb + 11), b[1] - uy * (rb + 11)], pl = (o.pluck || 0) * 9, pts = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24, k = Math.sin(Math.PI * t) * bend + Math.sin(Math.PI * t) * Math.sin(t * 14 - S.clock * 16) * pl; pts.push([p0[0] + (p1[0] - p0[0]) * t + nx * k, p0[1] + (p1[1] - p0[1]) * t + ny * k]); }
    c.save(); c.globalAlpha = o.alpha === undefined ? 1 : o.alpha; const col = o.col || '#e9d9a6', w = o.width || 3;
    S.line(pts, col, w, o.dash); const e = pts[24], f = pts[21], q = Math.atan2(e[1] - f[1], e[0] - f[0]), h = 9 + w; c.beginPath(); c.moveTo(e[0] + Math.cos(q) * h, e[1] + Math.sin(q) * h); c.lineTo(e[0] + Math.cos(q + 2.3) * h * 0.8, e[1] + Math.sin(q + 2.3) * h * 0.8); c.lineTo(e[0] + Math.cos(q - 2.3) * h * 0.8, e[1] + Math.sin(q - 2.3) * h * 0.8); c.closePath(); c.fillStyle = col; c.fill();
    if (o.flow) for (let k = 0; k < 3; k++) { const t = ((S.clock * 0.45 + k / 3) % 1) * 24, p = pts[Math.floor(t)]; S.dot(p[0], p[1], 3.6, '#ffd95e'); }
    c.restore();
  }
  // Land and sky behind the web. kind: 'bush' (Australia) or 'savanna'. dry 0 to 1.
  function land(kind, dry) {
    c = S.ctx; if (LANDS[kind]) return LANDS[kind](dry); const g = c.createLinearGradient(0, 0, 0, 640), sav = kind === 'savanna'; g.addColorStop(0, sav ? '#2b2440' : '#13283c'); g.addColorStop(0.55, sav ? '#5b3a3d' : '#234a54'); g.addColorStop(1, sav ? '#6b5230' : '#3a5136'); c.fillStyle = g; c.fillRect(0, 0, 1000, 640);
    c.fillStyle = sav ? 'rgba(20,14,22,.35)' : 'rgba(8,22,26,.35)'; c.beginPath(); c.moveTo(0, 640); c.lineTo(0, 470); for (let x = 0; x <= 1000; x += 20) c.lineTo(x, 470 + Math.sin(x / 97) * 16 + Math.sin(x / 41) * 6); c.lineTo(1000, 640); c.fill();
    if (dry) { c.fillStyle = `rgba(190,130,60,${0.25 * dry})`; c.fillRect(0, 0, 1000, 640); }
    for (let i = 0; i < 90; i++) { const x = (i * 137.5) % 1000, y = 610 + (i * 53) % 30; S.line([[x, y], [x + (i % 5) - 2, y - 9 - (i % 4) * 2]], sav ? 'rgba(214,180,96,.4)' : 'rgba(150,190,110,.4)', 1.6); }
  }
  // Other pages can add pictures and backgrounds. make gets the drawing helpers and returns { pics, lands }.
  const LANDS = {}, extend = make => { const o = make({ el, li, cu, po, eye, inside, spots, beast, bird, lizard, rodent, snake, ctx: () => c, S }); Object.assign(PIC, o.pics); Object.assign(LANDS, o.lands); };
  root.WebDraw = { extend, pic, badge, label, para, string, land, clamp, names: Object.keys(PIC) };
})(window);
