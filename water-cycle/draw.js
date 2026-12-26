// Pictures for the Water Cycle Lab.
(function (root) {
  'use strict';
  const G = root.Stage;
  const { text, line, box, dot } = G;
  const rnd = i => { const x = Math.sin(i * 91.7) * 43758.5453; return x - Math.floor(x); };
  function poly(pts, fill) { const c = G.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; c.fill(); }
  function cloud(x, y, s, fill) { [[0, 0, 40], [42, 8, 32], [-42, 10, 30], [14, -20, 32], [-18, -12, 28]].forEach(([dx, dy, r]) => dot(x + dx * s, y + dy * s, r * s, fill || '#cfd9e2')); }
  function tree(x, y, s) { box(x - 4 * s, y - 30 * s, 8 * s, 32 * s, 2, '#7a5a3a'); dot(x, y - 46 * s, 22 * s, '#3f9b5a'); dot(x - 14 * s, y - 34 * s, 15 * s, '#358a4e'); dot(x + 14 * s, y - 34 * s, 15 * s, '#49aa66'); }
  function sun(x, y, strength) {
    dot(x, y, 30 + strength * 16, 'rgba(255,209,102,.25)'); dot(x, y, 26 + strength * 8, '#ffd166');
  }
  function drop(x, y, r, fill) { dot(x, y, r, fill); poly([[x - r * 0.9, y - r * 0.4], [x, y - r * 2.1], [x + r * 0.9, y - r * 0.4]], fill); }
  // Where the droplet sits for each place.
  const AT = { ocean: [130, 470], vapour: [230, 210], cloud: [620, 125], hill: [760, 300], soil: [640, 470], river: [480, 425], ground: [520, 565] };
  function land(o) {
    sun(80, 80, o.sun);
    // ocean, hills and the rock underneath
    box(0, 430, 300, 210, 0, '#2a6f9e');
    for (let i = 0; i < 6; i++) { const x = (i * 55 + G.clock * 12) % 290; line([[x, 446 + (i % 3) * 16], [x + 24, 446 + (i % 3) * 16]], 'rgba(255,255,255,.25)', 3); }
    poly([[280, 640], [280, 432], [470, 420], [600, 395], [700, 330], [820, 215], [900, 290], [1000, 250], [1000, 640]], '#5c7f4a');
    poly([[290, 640], [290, 470], [500, 462], [640, 440], [760, 390], [1000, 360], [1000, 640]], '#8a6a48');
    poly([[300, 640], [300, 540], [700, 520], [1000, 500], [1000, 640]], '#5b5560');
    for (let i = 0; i < 60; i++) dot(320 + rnd(i) * 660, 545 + rnd(i + 3) * 85, 3, 'rgba(120,190,235,.6)');
    if (o.snow) poly([[782, 252], [820, 215], [858, 250], [838, 244], [822, 256], [803, 243]], '#f4f8fb');
    line([[760, 300], [690, 352], [600, 402], [480, 428], [380, 434], [296, 446]], '#69b7e8', 9);
    [[600, 395, 1], [650, 368, 0.8], [720, 318, 0.7], [900, 290, 0.9], [940, 272, 0.7]].forEach(([x, y, s]) => tree(x, y + 2, s));
    cloud(620, 125, 1.3); cloud(790, 100, 0.8);
    // vapour rising from the sea: more and faster with a stronger Sun
    const n = Math.round(4 + o.sun * 16);
    for (let i = 0; i < n; i++) { const u = (rnd(i) + G.clock * (0.04 + o.sun * 0.1)) % 1; dot(20 + rnd(i + 8) * 260, 425 - u * 210, 3, `rgba(220,240,255,${0.55 * (1 - u)})`); }
    if (o.label) { text('ocean', 120, 600, 18, '#fff', 'center', 750); text('river', 420, 410, 16, '#cfe9fb', 'center', 750); text('soil', 930, 430, 16, '#fff', 'center', 750); text('rock holding groundwater', 830, 585, 16, '#fff', 'center', 750); }
  }
  root.WaterDraw = { AT, land, poly, cloud, tree, sun, drop, rnd };
})(window);
