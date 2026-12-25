// Biomes and Habitats Lab pictures: plants that grow and wither, the land for each biome, and the animals.
(function (root) {
  'use strict';
  const S = root.Stage, K = root.Kit, W = root.WebDraw, TAU = Math.PI * 2, { clamp, ease, rnd } = K;
  let c = null;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`; };
  const el = (x, y, rx, ry, col, r) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r || 0, 0, TAU); c.fillStyle = col; c.fill(); };
  const li = (pts, col, w) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const cu = (a, q, b, col, w) => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(q[0], q[1], b[0], b[1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const po = (pts, col) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill(); };
  // A trunk that is wider at the bottom.
  const trunk = (h, w0, w1, col, lean) => { const l = lean || 0; c.beginPath(); c.moveTo(-w0, 0); c.quadraticCurveTo(-w1, -h * 0.3, l - w1, -h); c.lineTo(l + w1, -h); c.quadraticCurveTo(w1, -h * 0.3, w0, 0); c.closePath(); c.fillStyle = col; c.fill(); };
  // Clumps of leaves: dark underneath, light on top.
  const clump = (list, k) => { list.forEach(([x, y, r]) => el(x, y + r * 0.16, r * 1.08, r * 0.78, k[0])); list.forEach(([x, y, r]) => el(x - r * 0.05, y - r * 0.06, r * 0.98, r * 0.66, k[1])); list.forEach(([x, y, r]) => el(x - r * 0.2, y - r * 0.24, r * 0.6, r * 0.34, k[2])); };

  // Every plant stands on (0, 0). Trees are about 200 tall. d: how withered it is (0 to 1).
  const PLANT = {
    rain(d) { const g = k => mix(k, '#8d6b3e', d); trunk(170, 15, 6, g('#5d4a38')); po([[-22, 0], [-5, -52], [4, 0]], g('#54432f')); po([[24, 0], [5, -46], [-4, 0]], g('#4b3b2a')); li([[0, -130], [-34, -160]], g('#5d4a38'), 6); li([[0, -130], [36, -164]], g('#5d4a38'), 6); clump([[-44, -158, 34], [46, -162, 34], [0, -188, 42], [-22, -140, 26], [26, -142, 26]], [g('#124a2b'), g('#1f7040'), g('#3f9a55')]); cu([-30, -138], [-38, -80], [-28, -40], g('#2f7a45'), 3); cu([32, -138], [42, -96], [34, -62], g('#2f7a45'), 3); },
    beech(d) { const g = k => mix(k, '#8d6b3e', d); trunk(165, 14, 6, g('#4b4336')); [[-6, -30], [5, -58], [-3, -90]].forEach(([x, y]) => el(x, y, 6, 11, g('#5d8a3c'))); [[-34, -96], [32, -108], [-26, -138]].forEach(p => li([[0, p[1] + 26], p], g('#4b4336'), 5)); clump([[-42, -98, 25], [40, -110, 26], [-30, -140, 29], [26, -152, 28], [0, -180, 32]], [g('#1c3f2c'), g('#2f5f3a'), g('#5b8a4a')]); },
    gum(d) { const g = k => mix(k, '#93764a', d); trunk(140, 10, 5, g('#d9d0c0'), 4); el(-3, -40, 2.4, 14, g('#b9a88f'), 0.1); el(4, -84, 2, 12, g('#b9a88f')); [[-40, -160], [44, -166], [6, -190], [-18, -178]].forEach(p => li([[3, -126], [p[0] * 0.5, -146], p], g('#d0c5b2'), 4.5)); clump([[-46, -164, 23], [48, -170, 23], [-16, -190, 25], [20, -200, 26], [4, -168, 18]], [g('#3d5f4a'), g('#5f8768'), g('#92b08a')]); },
    sav(d) { const g = k => mix(k, '#93764a', d); trunk(78, 7, 4, g('#6f5a48'), -4); [[-38, -104], [34, -110], [0, -120]].forEach(p => li([[-3, -72], p], g('#6f5a48'), 4)); clump([[-40, -106, 20], [36, -112, 21], [0, -124, 23]], [g('#4a6236'), g('#718a48'), g('#a4b464')]); },
    conifer(d) { const g = k => mix(k, '#8d6b3e', d); trunk(40, 6, 4, g('#4f3b2b')); [[0, 40], [34, 35], [68, 29], [102, 22], [132, 14]].forEach(([y, w], i) => { po([[-w, -24 - y], [0, -82 - y], [w, -24 - y]], g(i % 2 ? '#1f5a44' : '#1a4c3a')); po([[-w, -24 - y], [0, -82 - y], [-w * 0.15, -30 - y]], g('#2f7458')); }); },
    grass(d) { for (let i = 0; i < 26; i++) { const a = (i / 25 - 0.5) * 2, h = 34 + rnd(i + 3) * 24; cu([a * 9, 0], [a * 14, -h * 0.7], [a * 34, -h * (1 - Math.abs(a) * 0.35)], mix(i % 3 ? '#a8b04c' : '#d8c46a', '#8a7350', d), 2.4); } },
    spinifex(d) { for (let i = 0; i < 46; i++) { const a = Math.PI * (0.04 + 0.92 * i / 45), h = 30 + rnd(i) * 12; li([[Math.cos(a) * 6, -2], [Math.cos(a) * h * 1.25, -Math.sin(a) * h]], mix(['#8d9a55', '#b3b56a', '#cfc67e'][i % 3], '#7d6a4c', d), 2); } },
    moss(d) { [[-26, 13], [-4, 17], [20, 14], [38, 9]].forEach(([x, r], i) => { el(x, -r * 0.35, r * 1.15, r * 0.75, mix(['#5f7d3a', '#7d8f3f', '#8a5a44', '#5f7d3a'][i], '#7d6a4c', d)); el(x - 3, -r * 0.6, r * 0.7, r * 0.35, mix(['#86a552', '#a3b25a', '#b0785a', '#86a552'][i], '#8f7a58', d)); }); [[-20, -15], [2, -18], [24, -14], [10, -13]].forEach(([x, y]) => el(x, y, 2.6, 2.6, mix('#f6f0ff', '#8a7350', d))); },
    saltbush(d) { const g = k => mix(k, '#8a7350', d); [[-26, -44], [0, -62], [26, -46], [-12, -34], [14, -30]].forEach(p => li([[0, 0], p], g('#7d6a55'), 3)); for (let i = 0; i < 60; i++) { const a = rnd(i) * Math.PI, r = 18 + rnd(i + 70) * 46; el(Math.cos(a) * r * 0.85, -10 - Math.sin(a) * r, 4.4, 3, g(i % 2 ? '#a9b8a0' : '#8aa08a'), rnd(i + 5) * 3); } },
    cactus(d) { const g = k => mix(k, '#c9c28a', d), arm = (x, y, h, s) => { li([[0, y], [x, y], [x, y - h]], g('#2f7d4a'), 20 * s); li([[x - 3, y - 4], [x - 3, y - h]], g('#58a869'), 4); }; li([[0, -4], [0, -128]], g('#2f7d4a'), 34 - 14 * d); li([[-8, -6], [-8, -126]], g('#58a869'), 5); li([[6, -6], [6, -126]], g('#266a3e'), 4); arm(-36, -52, 34, 0.9 - 0.3 * d); arm(36, -72, 30, 0.9 - 0.3 * d); for (let i = 0; i < 16; i++) { const y = -12 - i * 7.6; li([[-17, y], [-23, y - 3]], '#efe8cf', 1.4); li([[17, y], [23, y - 3]], '#efe8cf', 1.4); } if (d < 0.4) el(0, -146, 7, 5, '#f2a7c0'); },
    bigleaf(d) { const g = k => mix(k, '#9a8748', d); [[-62, -66, -0.5], [60, -72, 0.55], [-40, -112, -1], [42, -118, 1], [0, -132, 1.57]].forEach(([x, y, a], i) => { const yy = y + d * (50 + i * 8), xx = x * (1 + d * 0.1); cu([0, 0], [xx * 0.2, yy * 0.9], [xx * 0.72, yy], g('#3f7a45'), 4); c.save(); c.translate(xx, yy); c.rotate((i === 4 ? 0 : x < 0 ? -0.25 : 0.25) * (1 + d * 4)); el(0, 0, 38, 23 - 10 * d, g('#23703f')); el(-3, -4, 30, 14 - 7 * d, g('#3f9a55')); li([[-34, 0], [34, 0]], g('#8fd08a'), 1.6); c.restore(); }); },
    mangrove(d) { const g = k => mix(k, '#94845a', d); for (let i = -7; i < 8; i++) li([[i * 13 + rnd(i + 20) * 6, 0], [i * 13 + rnd(i + 20) * 6, -9 - rnd(i + 30) * 9]], '#5b4a3a', 3); trunk(70, 9, 5, g('#8a8272')); [[-34, -92], [34, -96], [0, -112]].forEach(p => li([[0, -62], p], g('#8a8272'), 5)); clump([[-40, -92, 25], [40, -96, 25], [0, -114, 30], [0, -86, 24]], [g('#2e4a30'), g('#4c6f42'), g('#86a06a')]); },
    redgum(d) { PLANT.gum(d); },
  };
  const NEW = ({ el: e, li: l, po: p, cu: q, eye, beast }) => {
    const ears = (big, k, inn) => big ? [[-5, -11, 4.6, 11, -0.45, k], [-5, -11, 2.6, 8, -0.45, inn], [2, -12, 4.6, 11, 0.12, k], [2, -12, 2.6, 8, 0.12, inn]] : [[-4, -5.4, 2.6, 2.8, 0, k], [1.6, -6, 2.6, 2.8, 0, k]];
    return { pics: {
      fox() { q([-13, 5], [-30, -2], [-27, 14], '#eef4f8', 13); e(-26, 15, 7, 6, '#fff'); l([[-10, 10], [-11, 19]], '#cbd8e1', 5); l([[9, 10], [10, 19]], '#cbd8e1', 5); e(-1, 4, 17, 11, '#f7fafc'); l([[-14, 8], [-15, 20]], '#e6edf2', 5.4); l([[5, 10], [5, 20]], '#e6edf2', 5.4); for (let i = 0; i < 9; i++) l([[-14 + i * 3.2, 11], [-15 + i * 3.2, 15.5]], '#dbe6ed', 2.4); e(9, -2, 9, 10, '#fff'); p([[6, -11], [8, -19], [13, -12]], '#e3ecf2'); p([[14, -12], [19, -18], [20, -9]], '#f7fafc'); p([[15, -13], [18.4, -16], [18.8, -11]], '#e9b9b0'); e(14, -7, 8.6, 7.6, '#fbfdfe'); p([[18, -11], [30, -3.6], [17, -0.4]], '#fbfdfe'); e(29.4, -4, 1.9, 1.6, '#26292c'); eye(18, -8, 1.8); },
      foxthin() { q([-14, 2], [-28, 4], [-28, 14], '#e0c08a', 5); beast({ col: '#ecd09c', dark: '#cfae76', belly: '#fff3d8', L: 14, H: 6.4, y: 2, leg: 12, lw: 2.8, head: [16, -8], hr: 6, nw: 7, sn: 4, foot: '#cfae76', ear: ears(true, '#e4c48c', '#f6b7a0') }); },
      hopper2() { q([-10, 8], [-30, 14], [-31, -8], '#c98d58', 2); e(-31, -10, 2.4, 5, '#6b4a34'); e(-2, 5, 13, 10.5, '#d49a62', -0.35); e(1, 9, 8, 5.4, '#fbf0e0', -0.3); l([[-8, 10], [-1, 17], [-10, 20], [4, 20.5]], '#b87c48', 3.4); l([[8, 8], [12, 12]], '#c98d58', 2.4); e(10, -5, 8, 6.8, '#d49a62', 0.2); e(5, -15, 4.2, 8, '#c98d58', -0.3); e(5, -15, 2.4, 5.6, '#f2b8a0', -0.3); e(11, -15, 4, 8, '#d49a62', 0.15); e(11, -15, 2.3, 5.6, '#f2b8a0', 0.15); eye(13, -6, 2.6); e(18, -3, 1.6, 1.4, '#7a4a3a'); l([[16, -2], [24, -4]], 'rgba(60,40,30,.5)', 0.7); l([[16, -1], [24, 1]], 'rgba(60,40,30,.5)', 0.7); },
      mousefur() { e(-13, 14, 5, 2.4, '#8a6a50'); for (let i = 0; i < 26; i++) { const a = i * TAU / 26; l([[Math.cos(a) * 15 - 1, Math.sin(a) * 12 + 5], [Math.cos(a) * 21 - 1, Math.sin(a) * 16 + 5]], '#a5805f', 3.6); } e(-1, 5, 17, 13.5, '#b8926e'); e(3, 11, 10, 6, '#ead6bd'); e(12, 1, 9, 8, '#c09a76'); e(7, -6, 3, 2.8, '#a5805f'); eye(15, -0.5, 2.2); e(20.5, 3, 1.8, 1.5, '#5a3a30'); l([[-4, 18], [2, 19]], '#8a6a50', 3.4); l([[7, 18], [13, 19]], '#8a6a50', 3.4); },
      koala() { const k = '#98a0a6', d = '#7d858c'; e(0, 9, 13.5, 14, k); e(1, 12, 8, 9, '#e6e9eb'); l([[-9, 6], [-14, 14], [-7, 18]], d, 5.4); l([[9, 6], [15, 13], [8, 18]], d, 5.4); e(-7, 21, 5.4, 3, d); e(8, 21, 5.4, 3, d); [-12.5, 12.5].forEach(x => { e(x, -15, 7.6, 7.2, k); e(x, -14, 4.6, 4.4, '#e9ecee'); }); e(0, -9, 12, 10.5, k); e(0, -5.4, 3.3, 5, '#2c2a2e'); eye(-5.4, -10, 1.9); eye(5.4, -10, 1.9); q([-3, 0], [0, 2], [3, 0], '#5a5f64', 1.1); },
      grazer() { const k = '#98a0a6'; beast({ col: k, dark: '#7d858c', belly: '#e6e9eb', L: 17, H: 11, y: 4, leg: 5, lw: 6, head: [18, 0], hr: 9, nw: 16, sn: 5, snout: '#b9c0c5', foot: '#5f676d', ear: [[-6, -8, 5, 4.6, 0, '#7d858c'], [2, -9, 5, 4.6, 0, k]] }); l([[26, 6], [33, 3]], '#8fae4a', 2); l([[26, 7], [32, 9]], '#8fae4a', 2); },
      possum() { q([-10, 10], [-26, 18], [-27, 0], '#a08874', 2.4); e(-1, 7, 13, 9.5, '#a59080', -0.1); e(1, 11, 9, 4.6, '#ecdcc6'); e(11, 1, 8, 7, '#a59080'); e(6, -7, 4.2, 4.6, '#c0a593'); e(12, -7.6, 4.2, 4.6, '#c0a593'); e(14, 0, 3.8, 3.6, '#5e4c42'); eye(14.4, -0.4, 2.4); e(19.4, 3, 1.7, 1.5, '#d98a80'); l([[-6, 15], [-5, 18]], '#8a7565', 3); l([[7, 14], [9, 18]], '#8a7565', 3); },
      snorf() { for (let i = 0; i < 34; i++) { const a = i * TAU / 34; l([[Math.cos(a) * 14, Math.sin(a) * 11], [Math.cos(a) * (21 + (i % 3) * 2), Math.sin(a) * (17 + (i % 3) * 2) + 2]], i % 2 ? '#dfe8ee' : '#f8fbfd', 4); } e(0, 0, 17, 13.5, '#f8fbfd'); e(-9, 20, 9, 3.4, '#cdd9e1'); e(11, 20, 9, 3.4, '#cdd9e1'); e(12, -11, 2, 1.8, '#b9c7d0'); e(18, -9, 2, 1.8, '#b9c7d0'); eye(12, -3, 2.2); eye(19, -2, 2); e(17, 3, 2.4, 1.8, '#3a4248'); },
      glimmer() { q([-4, 24], [-22, 4], [0, -4], '#4c9a5a', 3); q([0, -4], [18, -12], [4, -26], '#4c9a5a', 3); [[-18, 8, 0.3], [14, 4, -0.2], [-14, -14, -0.2], [17, -18, 0.3]].forEach(([x, y, a], i) => { const s = x < 0 ? -1 : 1; p([[x - 11 * s, y - 2], [x, y - 9], [x + 10 * s, y - 2], [x + 8 * s, y + 13], [x - 3 * s, y + 6]], i % 2 ? '#2b8a55' : '#237549'); l([[x - 9 * s, y - 2], [x + 6 * s, y + 9]], '#a4e0a8', 1); e(x + 8 * s, y + 16 + Math.sin(a) * 2, 1.2, 1.9, '#9fdcff'); }); },
      duggle() { e(-2, 5, 17, 11, '#c99a66'); e(-1, 10, 12, 5, '#efd9b8'); e(13, -3, 10, 9, '#d4a673'); e(6, -11, 3, 4, '#b5875a'); [[11, -5], [19, -5]].forEach(([x, y]) => { e(x, y, 4.8, 4.8, '#fff'); e(x + 0.6, y, 3.6, 3.8, '#2a1c12'); e(x + 1.6, y - 1.4, 1.1, 1.1, '#fff'); }); e(18, 3, 2, 1.6, '#6b4630'); [[-9, 15], [9, 14]].forEach(([x, y]) => { l([[x, y - 5], [x + 2, y]], '#b5875a', 5); p([[x - 4, y], [x + 8, y - 1], [x + 9, y + 9], [x + 3, y + 7], [x - 2, y + 9]], '#f0e6d2'); }); q([-18, 6], [-26, 6], [-27, 11], '#b5875a', 3); },
      saltspike() { for (let i = -5; i < 6; i++) l([[i * 5.4, 24], [i * 5.4, 15 - (i * i) % 4]], '#6b5644', 2); l([[0, 22], [0, 0]], '#7d6a58', 5); l([[0, 6], [-13, -6]], '#7d6a58', 3); l([[0, 4], [13, -8]], '#7d6a58', 3); [[-16, -9], [-6, -14], [6, -16], [16, -11], [-11, -1], [12, -2], [0, -7], [0, -22]].forEach(([x, y], i) => { e(x, y, 8, 4.6, i % 2 ? '#3f7a58' : '#4f8d66', (i % 3 - 1) * 0.5); [[-3, -1], [2, 1], [4, -1.6]].forEach(([a, b]) => p([[x + a - 1.1, y + b], [x + a, y + b - 1.5], [x + a + 1.1, y + b], [x + a, y + b + 1.5]], '#fff')); }); },
      clampet() { e(0, 17, 25, 4.6, '#e0a184'); p([[-23, 16], [-4, -8], [4, -8], [23, 16]], '#8f8f86'); [-14, -7, 0, 7, 14].forEach(x => l([[x * 0.25, -7], [x * 1.4, 15]], x % 2 ? '#6d6e68' : '#b9b8aa', 2)); l([[-22, 16], [22, 16]], '#5a5b55', 2); [[-20, 13], [20, 12]].forEach(([x, y]) => e(x, y, 2, 2.6, '#8fd6f5')); },
      palefoot() { q([-12, 0], [-26, 0], [-28, 10], '#efe6d4', 3); beast({ col: '#fbf6ea', dark: '#ddd2bd', L: 13, H: 6, y: -1, leg: 18, lw: 2.6, head: [15, -11], hr: 6, nw: 6, sn: 4, foot: '#ddd2bd', ear: [[-7, -10, 5, 12, -0.6, '#f1e9d8'], [-7, -10, 3, 9, -0.6, '#f4bda8'], [3, -12, 5, 12, 0.25, '#fbf6ea'], [3, -12, 3, 9, 0.25, '#f4bda8']] }); },
      periwinkle() { e(0, 6, 17, 12, '#6f8fb0'); e(-3, 2, 11, 9, '#8aa9c8'); e(-6, -3, 6, 5, '#a9c3dc'); q([-14, 6], [0, 16], [14, 4], '#4f6c8c', 2); e(12, 10, 6, 4.6, '#3b4c60'); },
      limpet() { p([[-23, 14], [-3, -10], [4, -10], [23, 14]], '#a59a80'); [-15, -7, 2, 10].forEach(x => l([[x * 0.2, -9], [x * 1.35, 13]], '#7b715b', 2)); e(0, 14, 23, 3.4, '#8a7f68'); },
      barnacle() { p([[-20, 16], [-9, -10], [9, -10], [20, 16]], '#d9d6ca'); [-11, -4, 4, 11].forEach(x => l([[x * 0.6, -9], [x * 1.3, 15]], '#a9a698', 2)); e(0, -10, 9, 3.6, '#5b5a52'); p([[-5, -10], [0, -13], [5, -10], [0, -7]], '#efece0'); },
      worm() { [[-16, 14, -8, -2, 4, 8], [-6, 18, 6, 4, 16, -4], [2, 18, 12, 14, 20, 12]].forEach(a => q([a[0], a[1]], [a[2], a[3]], [a[4], a[5]], '#f2efe6', 7)); [[4, 8], [16, -4], [20, 12]].forEach(([x, y]) => { e(x, y, 4, 4, '#3f3a36'); e(x, y, 2.4, 2.4, '#d5763f'); }); },
      necklace() { [[-14, 0.4], [0, 0], [13, -0.4]].forEach(([x, a]) => { for (let i = 0; i < 6; i++) e(x * (0.4 + i * 0.13) + Math.sin(i + x) * 2, 18 - i * 7.6, 4.4, 4.8, i % 2 ? '#8a8a3a' : '#a5a44c'); }); },
      cunjevoi() { p([[-17, 20], [-20, -2], [-10, -13], [10, -13], [20, -2], [17, 20]], '#7a5c44'); e(0, 4, 18, 15, '#8c6c50'); [[-7, -13], [8, -12]].forEach(([x, y]) => { e(x, y, 5.6, 4.4, '#6b4e3a'); e(x, y, 3, 2.2, '#c0392b'); }); [[-10, 6], [6, 10], [0, -1]].forEach(([x, y]) => e(x, y, 3.4, 2, '#6b8f4a')); },
    } };
  };
  W.extend(NEW);

  // ---- the land ----------------------------------------------------------------------------------------------------------
  // sky: top, bottom. hill: far, near. ground: top, bottom. put: [plant, how many, smallest, biggest].
  const LAND = {
    desert: { sky: ['#4f9bd1', '#f3d9b0'], hill: ['#c77d52', '#b4623a'], ground: ['#cf7440', '#a54f28'], put: [['spinifex', 26, 0.55, 1.35]] },
    savanna: { sky: ['#5ba4d6', '#f7e3b5'], hill: ['#a89a5a', '#8f8344'], ground: ['#c9ac58', '#9a7a34'], put: [['grass', 46, 0.6, 1.25], ['sav', 7, 0.8, 1.6]] },
    tropical: { sky: ['#5f9fae', '#bfe0cf'], hill: ['#2f6b4a', '#1f5438'], ground: ['#26502f', '#16331f'], put: [['rain', 17, 0.95, 2], ['bigleaf', 8, 0.35, 0.8]] },
    grassland: { sky: ['#6fa9d6', '#e6eedd'], hill: ['#a3a869', '#8c9550'], ground: ['#b5ab5c', '#83813c'], put: [['grass', 74, 0.5, 1.25]] },
    forest: { sky: ['#7db0d6', '#dfeaf0'], hill: ['#6f93a8', '#4f7a72'], ground: ['#7d8a4e', '#525f34'], put: [['gum', 15, 0.9, 1.9], ['grass', 14, 0.4, 0.8]] },
    wetforest: { sky: ['#8fa6b2', '#ccd9d6'], hill: ['#54756c', '#36584c'], ground: ['#3d5a35', '#24391f'], put: [['beech', 16, 0.95, 1.9], ['moss', 16, 0.5, 1.1]] },
    taiga: { sky: ['#7ba3c4', '#e4edf2'], hill: ['#7f9fae', '#4f7a78'], ground: ['#dfe8ec', '#a9bcc4'], put: [['conifer', 26, 0.75, 1.7]], snow: 1 },
    tundra: { sky: ['#87aac6', '#eaf0f2'], hill: ['#a9bccb', '#8094a0'], ground: ['#8f8a5a', '#65633f'], put: [['moss', 46, 0.55, 1.35]], snow: 0.4, peaks: true },
    ice: { sky: ['#6fa0cc', '#eef6fb'], hill: ['#cfe0ec', '#b9d0e0'], ground: ['#f4f9fc', '#c5d9e6'], put: [], snow: 0.2, peaks: true },
    sea: { sky: ['#6fb0d8', '#e4f1f2'], hill: ['#7fa58c', '#5b8a72'], ground: ['#7a6a55', '#57493a'], put: [['mangrove', 9, 0.8, 1.6]], water: '#4d8fa3' },
    river: { sky: ['#6fb0d8', '#e9f0dd'], hill: ['#8fa06a', '#6f8a4c'], ground: ['#8f8a52', '#5f5c34'], put: [['gum', 6, 0.9, 1.6], ['grass', 20, 0.5, 1]], water: '#5b9fae' },
    bare: { sky: ['#7ba6c4', '#e2e6dc'], hill: ['#9a9a80', '#83836a'], ground: ['#97805d', '#6b563c'], put: [] },
  };
  const cache = {}, GROUND = 400;
  function paint(id, night) {
    const o = LAND[id], g = (y0, y1, a, b) => { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    c.fillStyle = g(0, 420, ...o.sky); c.fillRect(0, 0, 1000, 640);
    if (night) for (let i = 0; i < 60; i++) el(rnd(i) * 1000, 50 + rnd(i + 200) * 250, 1.8, 1.8, 'rgba(255,255,255,.95)'); else if (!['tropical', 'wetforest'].includes(id)) { const q = c.createRadialGradient(800, 100, 10, 800, 100, 130); q.addColorStop(0, 'rgba(255,250,220,.95)'); q.addColorStop(0.25, 'rgba(255,244,200,.5)'); q.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = q; c.fillRect(660, 0, 280, 240); }
    [[150, 90, 1], [420, 140, 0.8], [620, 70, 0.7]].forEach(([x, y, s]) => { if (id === 'desert') return; [[0, 0, 60, 16], [-34, 8, 40, 12], [38, 7, 44, 13]].forEach(([a, b, r, t]) => el(x + a * s, y + b * s, r * s, t * s, 'rgba(255,255,255,.55)')); });
    if (o.peaks) [[120, 250], [360, 190], [640, 230], [880, 200]].forEach(([x, y]) => { po([[x - 190, 420], [x, y], [x + 190, 420]], o.hill[0]); po([[x - 48, y + 58], [x, y], [x + 48, y + 58], [x + 20, y + 44], [x, y + 62], [x - 20, y + 46]], '#fff'); });
    [[340, 34, 0], [372, 22, 1]].forEach(([y, a, k]) => { c.beginPath(); c.moveTo(0, 640); for (let x = 0; x <= 1000; x += 20) c.lineTo(x, y + Math.sin(x / (110 - k * 30) + k * 2) * a + Math.sin(x / 47 + k) * a * 0.3); c.lineTo(1000, 640); c.fillStyle = o.hill[k]; c.fill(); });
    c.fillStyle = g(GROUND, 640, ...o.ground); c.beginPath(); c.moveTo(0, 640); for (let x = 0; x <= 1000; x += 25) c.lineTo(x, GROUND + Math.sin(x / 130) * 7); c.lineTo(1000, 640); c.fill();
    for (let i = 0; i < 260; i++) { const y = GROUND + 14 + rnd(i + 400) * 220, s = 0.5 + (y - GROUND) / 200; el(rnd(i) * 1000, y, 7 * s, 1.6 * s, i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)'); }
    if (id === 'desert') for (let i = 0; i < 7; i++) cu([-20, 440 + i * 30], [500, 415 + i * 32 + (i % 2) * 22], [1020, 446 + i * 30], 'rgba(120,48,20,.22)', 3);
    if (o.water) { c.fillStyle = g(500, 640, o.water, '#2c5f74'); c.beginPath(); c.moveTo(0, 640); c.lineTo(0, 560); for (let x = 0; x <= 1000; x += 25) c.lineTo(x, 556 + Math.sin(x / 90) * 9); c.lineTo(1000, 640); c.fill(); for (let i = 0; i < 16; i++) li([[rnd(i) * 960, 580 + rnd(i + 9) * 50], [rnd(i) * 960 + 44, 580 + rnd(i + 9) * 50]], 'rgba(255,255,255,.22)', 2); }
    if (o.snow) for (let i = 0; i < 34 * o.snow; i++) el(rnd(i + 60) * 1000, GROUND + 18 + rnd(i + 90) * 200, 60 + rnd(i) * 70, 9 + rnd(i + 2) * 9, '#f3f8fb');
    const all = []; o.put.forEach(([p, n, a, b], k) => { for (let i = 0; i < n; i++) { const v = Math.pow(rnd(i * 3 + k * 77 + id.length), 1.2); all.push([p, ((i + rnd(i + k * 31) * 0.9) / n) * 1060 - 30, GROUND + 8 + v * 180, a + (b - a) * v]); } });
    all.sort((x, y) => x[2] - y[2]).forEach(([p, x, y, s]) => { c.save(); c.translate(x, y); c.scale(s, s); el(0, 0, p === 'grass' || p === 'moss' || p === 'spinifex' ? 36 : 44, 7, 'rgba(0,0,0,.18)'); PLANT[p](0); if (LAND[id].snow === 1 && p === 'conifer') [[-22, -58], [16, -92], [-10, -126], [2, -168]].forEach(([a, b]) => el(a, b, 9, 3.6, '#fff')); c.restore(); });
  }
  // o.night leaves out the sun and adds stars. The caller darkens the picture.
  function scene(id, x, y, w, h, o) {
    const night = !!(o && o.night), key = id + (night ? ' night' : ''); if (!cache[key]) { const cv = document.createElement('canvas'); cv.width = 1500; cv.height = 960; c = cv.getContext('2d'); c.scale(1.5, 1.5); paint(id, night); cache[key] = cv; }
    c = S.ctx; const k = Math.max(w / 1000, h / 640), sw = w / k, sh = h / k, bias = o && o.top !== undefined ? o.top : 0.6, oy = (640 - sh) * bias;
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, o && o.r !== undefined ? o.r : 12); c.clip(); c.globalAlpha = o && o.alpha !== undefined ? o.alpha : 1; c.drawImage(cache[key], (1000 - sw) / 2 * 1.5, oy * 1.5, sw * 1.5, sh * 1.5, x, y, w, h); c.restore();
  }
  // One plant. grown: 0 seed to 1 full size. d: withered 0 to 1.
  function plant(id, x, y, size, grown, d) {
    c = S.ctx; if (grown < 0.04) { el(x, y - 2, 4.5, 3, '#4a3524', 0.4); return; }
    c.save(); c.translate(x, y); const s = size * ease(grown); c.scale(s, s * (1 - (d || 0) * 0.22)); el(0, 0, 40, 6, 'rgba(0,0,0,.2)'); c.globalAlpha = 1 - (d || 0) * 0.35; PLANT[id](d || 0); c.restore(); c.lineCap = 'butt'; c.lineJoin = 'miter';
  }
  // A soft light that fades out without going dark. rgb: "255,120,40".
  function glow(x, y, r, rgb, a) { const q = S.ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); S.ctx.fillStyle = q; S.ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const tint = (col) => { S.ctx.fillStyle = col; S.ctx.fillRect(0, 0, 1000, 640); };
  // Animals and made-up creatures. Plants can be drawn through here too.
  const thing = (id, x, y, size, o) => { o = o || {}; if (PLANT[id]) plant(id, x, y + size * 0.72, size / 110, 1, o.d || 0); else W.pic(id, x, y, size, o); };

  function meter(x, y, w, label, v, warn, col) {
    v = clamp(v); S.box(x, y, w, 46, 12, 'rgba(8,16,30,.82)'); S.text(label, x + 12, y + 14, 15, '#eaf3f8', 'left', 700); S.box(x + 12, y + 27, w - 24, 11, 5.5, 'rgba(255,255,255,.18)');
    S.box(x + 12, y + 27, Math.max(6, (w - 24) * v), 11, 5.5, v < (warn || 0.25) ? '#ff6b52' : col || '#5fd08a');
  }
  // A climate graph: rain bars and a line for the average daily maximum.
  const MONTHS = 'JFMAMJJASOND';
  function graph(p, x, y, w, h, o) {
    o = o || {}; const top = o.rainMax || Math.max(100, Math.ceil(Math.max(...p.rain) / 100) * 100), L = x + 62, R = x + w - 56, T = y + 52, B = y + h - 34, step = (R - L) / 12, ty = t => B - (t + 20) / 60 * (B - T);
    S.box(x, y, w, h, 14, '#fbfdfe'); S.text(o.title || p.name, x + w / 2, y + 22, 19, '#16262b', 'center', 800);
    for (let i = 0; i <= 4; i++) { const yy = B - i / 4 * (B - T); S.line([[L, yy], [R, yy]], '#dbe5e9', 1); S.text(String(Math.round(top * i / 4)), L - 8, yy, 13, '#24689c', 'right', 600); }
    p.rain.forEach((v, i) => { const hh = v / top * (B - T); S.box(L + i * step + step * 0.16, B - hh, step * 0.68, Math.max(1, hh), Math.min(3, hh / 2), '#4a97d2'); });
    [-20, 0, 20, 40].forEach(t => S.text(`${t < 0 ? '−' + -t : t}`, R + 8, ty(t), 13, '#b3401e', 'left', 600)); S.line([[L, ty(0)], [R, ty(0)]], '#d9a08c', 1.4, [5, 5]);
    const pts = p.max.map((t, i) => [L + (i + 0.5) * step, ty(t)]); S.line(pts, '#d9532c', 3.4); pts.forEach(q => S.dot(q[0], q[1], 4.4, '#d9532c'));
    [...MONTHS].forEach((m, i) => S.text(m, L + (i + 0.5) * step, B + 16, 13.5, '#16262b', 'center', 700));
    S.ctx.save(); S.ctx.translate(x + 15, (T + B) / 2); S.ctx.rotate(-Math.PI / 2); S.text('Rain (mm)', 0, 0, 14, '#24689c', 'center', 700); S.ctx.restore(); S.ctx.save(); S.ctx.translate(x + w - 13, (T + B) / 2); S.ctx.rotate(Math.PI / 2); S.text('Daily maximum (°C)', 0, 0, 14, '#b3401e', 'center', 700); S.ctx.restore();
  }
  root.BiomeDraw = { scene, plant, thing, meter, graph, tint, glow, mix, GROUND };
})(window);
