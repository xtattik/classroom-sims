// Star Life Lab: pictures of each stage of a star's life. Nothing is to scale, and explosions brighten slowly (no flashes).
(function (root) {
  'use strict';
  const S = root.Stage, K = root.Kit, { clamp, ease, rnd, glow, TAU } = K;
  const COL = { yellow: [255, 214, 92], blue: [140, 185, 255], red: [255, 112, 58], white: [235, 243, 255] };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), css = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a === undefined ? 1 : a})`;

  // The colour of a star that starts at `home` and cools to red: blue stars pass through white and yellow on the way.
  const cool = (home, e) => { const steps = home === COL.blue ? [COL.blue, COL.white, COL.yellow, COL.red] : [home, COL.red], q = clamp(e) * (steps.length - 1), i = Math.min(steps.length - 2, Math.floor(q)); return mix(steps[i], steps[i + 1], q - i); };

  function star(x, y, r, col, clock) {
    const c = S.ctx, beat = 1 + 0.025 * Math.sin((clock || 0) * 1.6);
    glow(x, y, r * 2.1 * beat, css(col, 0.42));
    const g = c.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.05, x, y, r); g.addColorStop(0, css(mix(col, [255, 255, 255], 0.85))); g.addColorStop(0.55, css(mix(col, [255, 255, 255], 0.25))); g.addColorStop(1, css(mix(col, [90, 20, 10], 0.18)));
    S.dot(x, y, r, g);
    if (r > 40) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU + (clock || 0) * 0.04 * (i % 2 ? 1 : -1), q = r * Math.sqrt(rnd(i + 50)); glow(x + Math.cos(a) * q, y + Math.sin(a) * q, r * (0.18 + 0.16 * rnd(i + 9)), css(i % 3 ? [255, 255, 255] : mix(col, [120, 30, 10], 0.5), 0.13)); } c.restore(); }
  }
  // Gas and dust. p: 0 spread out, 1 pulled together.
  function cloud(x, y, r, p, clock) {
    const cols = [[214, 92, 170], [110, 120, 235], [240, 140, 100], [90, 190, 215]];
    for (let i = 0; i < 46; i++) { const a = rnd(i) * TAU + clock * 0.05 + p * 2.2 * (1 - rnd(i + 3) * 0.5), q = r * (0.15 + 0.85 * Math.sqrt(rnd(i + 40))) * (1 - 0.72 * p); glow(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * 0.85, r * (0.42 - 0.18 * p) * (0.6 + rnd(i + 8) * 0.7), css(cols[i % 4], 0.24 + 0.05 * p)); }
    for (let i = 0; i < 14; i++) S.dot(x + (rnd(i + 70) - 0.5) * r * 1.9 * (1 - 0.6 * p), y + (rnd(i + 90) - 0.5) * r * 1.3 * (1 - 0.6 * p), 1.4, 'rgba(255,255,255,.8)');
    if (p > 0.45) glow(x, y, r * 0.55 * ease((p - 0.45) / 0.55), 'rgba(255,240,200,.95)');
  }
  // Gas thrown or puffed outwards.
  function gas(x, y, r, inner, cols, alpha, lumpy, turn) {
    const c = S.ctx, g = c.createRadialGradient(x, y, r * inner, x, y, r); g.addColorStop(0, css(cols[0], 0)); g.addColorStop(0.45, css(cols[0], alpha * 0.75)); g.addColorStop(0.75, css(cols[1], alpha)); g.addColorStop(1, css(cols[1], 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    if (lumpy) for (let i = 0; i < 38; i++) { const a = i / 38 * TAU + rnd(i) * 0.3 + (turn || 0), q = r * (0.5 + 0.38 * rnd(i + 20)); glow(x + Math.cos(a) * q, y + Math.sin(a) * q, r * (0.09 + 0.11 * rnd(i + 5)), css(cols[i % cols.length], alpha * 0.7)); }
  }
  function pulsar(x, y, r, clock, s) {
    const a = clock * 0.9; [0, Math.PI].forEach(k => K.put(x, y, a + k, () => { K.path([[0, 0], [150 * s, -24 * s], [150 * s, 24 * s]], K.grad(0, 0, 150 * s, 0, 'rgba(150,215,255,.75)', 'rgba(150,215,255,0)')); }));
    glow(x, y, r * 5, 'rgba(160,215,255,.6)'); S.dot(x, y, r, '#f4fbff');
  }
  function hole(x, y, r, clock) {
    const c = S.ctx, disc = (from, to) => { c.save(); c.translate(x, y); c.rotate(-0.18); c.scale(1, 0.26); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(0, 0, r * (1.7 + i * 0.32), from, to); c.strokeStyle = ['rgba(255,244,214,.95)', 'rgba(255,205,120,.85)', 'rgba(255,160,70,.7)', 'rgba(235,105,45,.5)', 'rgba(190,65,35,.3)'][i]; c.lineWidth = r * 0.34; c.stroke(); } c.restore(); };
    glow(x, y, r * 3.4, 'rgba(255,140,60,.28)'); disc(Math.PI, TAU);
    S.dot(x, y, r, '#000'); c.beginPath(); c.arc(x, y, r * 1.1, 0, TAU); c.strokeStyle = 'rgba(255,214,150,.9)'; c.lineWidth = Math.max(1.5, r * 0.07); c.stroke(); disc(0, Math.PI);
    for (let i = 0; i < 10; i++) { const a = clock * (1.1 + 0.5 * rnd(i)) + i * 0.7, q = r * (1.8 + 1.1 * rnd(i + 4)), px = Math.cos(a) * q, py = Math.sin(a) * q * 0.26; if (py > 0 || Math.abs(px) > r * 1.1) S.dot(x + px * 0.98 + py * 0.18, y + py - px * 0.18, Math.max(1, r * 0.05), 'rgba(255,255,240,.9)'); }
  }

  const SIZE = { sun: 74, big: 100, huge: 116 };
  // One stage of a star's life. p runs from 0 to 1 while the stage plays.
  function life(who, stage, p, clock, x, y) {
    const r0 = SIZE[who], home = who === 'sun' ? COL.yellow : COL.blue, R = who === 'sun' ? 178 : 208, e = ease(p);
    if (stage === 'cloud') { cloud(x, y, 235, e, clock); return; }
    if (stage === 'steady') { const g = ease(p * 5); if (g < 1) cloud(x, y, 235, 1, clock); star(x, y, r0 * (0.4 + 0.6 * g), home, clock); return; }
    if (stage === 'giant' || stage === 'supergiant') { star(x, y, r0 + (R - r0) * e, cool(home, e), clock); return; }
    if (stage === 'shell') { const q = 150 + 90 * e; if (p < 0.5) { S.ctx.globalAlpha = 1 - ease(p * 2); star(x, y, R, COL.red, clock); S.ctx.globalAlpha = 1; } gas(x, y, q, 0.28, [[80, 205, 205], [236, 96, 110]], 0.75 * ease(p * 2), false); S.dot(x, y, 9, '#fff'); glow(x, y, 34, 'rgba(220,238,255,.9)'); return; }
    if (stage === 'dwarf') { gas(x, y, 240 + 40 * e, 0.4, [[80, 205, 205], [236, 96, 110]], 0.75 * (1 - e), false); star(x, y, 13, mix(COL.white, [200, 214, 235], e), clock); return; }
    if (stage === 'supernova') {
      if (p < 0.22) { star(x, y, R - (R - 34) * ease(p / 0.22) ** 2, mix(COL.red, COL.white, ease(p / 0.22)), clock); return; }
      const q = ease((p - 0.22) / 0.78); gas(x, y, 70 + 200 * q, 0.02, [[255, 236, 190], [255, 150, 90], [120, 170, 255]], 0.9 * (1 - 0.25 * q), true, q * 0.3); glow(x, y, 80 + 190 * Math.sin(Math.PI * clamp(q * 0.8 + 0.12)), 'rgba(255,248,226,.95)'); return;
    }
    gas(x, y, 270, 0.1, [[255, 170, 110], [120, 150, 235], [220, 90, 120]], 0.4 * (1 - 0.6 * e), true, 0.3);
    if (stage === 'neutron') pulsar(x, y, 8, clock, 1); else hole(x, y, 14 + 34 * ease(p * 2), clock);
  }
  // A small still picture of each stage, for the photo of the sky.
  function mini(k, x, y, s, clock) {
    if (k === 'cloud') cloud(x, y, 76 * s, 0.1, clock);
    else if (k === 'sunlike') star(x, y, 20 * s, COL.yellow, clock); else if (k === 'blue') star(x, y, 27 * s, COL.blue, clock);
    else if (k === 'giant') star(x, y, 43 * s, COL.red, clock); else if (k === 'supergiant') star(x, y, 60 * s, mix(COL.red, [220, 50, 30], 0.35), clock);
    else if (k === 'shell') { gas(x, y, 58 * s, 0.28, [[80, 205, 205], [236, 96, 110]], 0.8, false); S.dot(x, y, 3, '#fff'); }
    else if (k === 'dwarf') star(x, y, 6 * s, COL.white, clock);
    else if (k === 'supernova') { gas(x, y, 72 * s, 0.02, [[255, 236, 190], [255, 150, 90], [120, 170, 255]], 0.75, true, 0); glow(x, y, 38 * s, 'rgba(255,248,226,.85)'); }
    else if (k === 'neutron') pulsar(x, y, 4 * s, clock, 0.42 * s); else hole(x, y, 20 * s, clock);
  }
  // Gravity pulls in, hot gas pushes out. push: 1 is balanced.
  function forces(x, y, r, push) {
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, co = Math.cos(a), si = Math.sin(a), q = r + 78, b = a + 0.3, out = 62 * push; K.arrow(x + co * q, y + si * q, x + co * (r + 14), y + si * (r + 14), '#7fd0ff', 8); if (out > 6) K.arrow(x + Math.cos(b) * (r + 14), y + Math.sin(b) * (r + 14), x + Math.cos(b) * (r + 16 + out), y + Math.sin(b) * (r + 16 + out), K.GOLD, 8); }
  }
  function earth(x, y, r) {
    const c = S.ctx, g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#8fd0ff'); g.addColorStop(0.6, '#2f7fd0'); g.addColorStop(1, '#123a70'); S.dot(x, y, r, g);
    if (r > 20) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); [[0.15, 0.3, 0.34, 0.22], [-0.35, -0.35, 0.42, 0.24], [0.45, -0.3, 0.25, 0.3], [-0.45, 0.35, 0.18, 0.3]].forEach(q => K.oval(x + q[0] * r, y + q[1] * r, q[2] * r, q[3] * r, 'rgba(92,160,92,.9)')); K.oval(x, y - r * 0.95, r * 0.5, r * 0.16, 'rgba(255,255,255,.9)'); c.restore(); }
  }
  root.StarDraw = { COL, SIZE, star, cloud, gas, pulsar, hole, life, mini, forces, earth, mix };
})(window);
