// Foodweb Frenzy pictures for the NSW coast: the sea behind the web, and its plants and animals. Drawn with the helpers in food-web/draw.js.
'use strict';
window.WebDraw.extend(({ el, li, cu, po, eye, inside, ctx, S }) => {
  // A fish facing right. L, H: half its length and height. fork: how deep the tail is cut.
  function fish(o) {
    const { L, H, col, belly } = o, dark = o.dark || col, y = o.y || 0;
    po([[-L * 0.8, y], [-L - 11, y - H * 0.95], [-L - 11 + (o.fork || 5), y], [-L - 11, y + H * 0.95]], dark);
    po([[-L * 0.35, y - H * 0.7], [L * 0.05, y - H - (o.fin || 5)], [L * 0.35, y - H * 0.75]], dark); po([[-L * 0.4, y + H * 0.7], [-L * 0.3, y + H + 4], [L * 0.05, y + H * 0.8]], dark);
    const body = () => { const c = ctx(); c.moveTo(-L, y); c.quadraticCurveTo(-L * 0.1, y - H * 1.75, L, y + H * 0.05); c.quadraticCurveTo(-L * 0.1, y + H * 1.75, -L, y); };
    inside(body, () => { el(0, y, L * 1.1, H * 1.6, col); if (belly) el(L * 0.05, y + H * 0.95, L * 1.1, H * 0.85, belly); if (o.coat) o.coat(); });
    li([[L * 0.52, y - H * 0.42], [L * 0.47, y + H * 0.42]], dark, 1.3); po([[L * 0.35, y + H * 0.12], [L * 0.05, y + H * 0.62], [L * 0.12, y + H * 0.08]], dark);
    eye(L * 0.7, y - H * 0.16, o.eye || 2.1); li([[L * 0.96, y + H * 0.12], [L * 0.8, y + H * 0.24]], o.lip || dark, 1.3);
  }
  // A shark facing right: big back fin, tall tail and pale belly.
  function shark(o) {
    const { L, H, col, belly } = o, y = o.y || 0; po([[-L * 0.85, y], [-L - 9, y - 15], [-L - 3, y], [-L - 7, y + 9]], col);
    po([[-3, y - H * 0.7], [-1, y - H - 11], [9, y - H * 0.75]], col); if (o.fin2) po([[-16, y - H * 0.4], [-16, y - H - 5], [-8, y - H * 0.55]], col); po([[3, y + H * 0.4], [-7, y + H + 10], [11, y + H * 0.6]], o.dark);
    inside(() => { const c = ctx(); c.moveTo(-L, y); c.quadraticCurveTo(0, y - H * 1.9, L, y - 1); c.quadraticCurveTo(4, y + H * 1.8, -L, y); }, () => { el(0, y, L * 1.1, H * 1.6, col); el(4, y + H * 1.05, L * 1.1, H * 0.92, belly); if (o.coat) o.coat(); });
    [0, 3, 6].forEach(k => li([[L * 0.34 + k, y - 3], [L * 0.32 + k, y + 3]], o.dark, 1.1)); eye(L * 0.72, y - 2.4, 1.8);
  }
  const wave = (x, y, h, side, col, w) => { cu([x, y], [x + side * 7, y - h * 0.3], [x, y - h * 0.5], col, w); cu([x, y - h * 0.5], [x - side * 7, y - h * 0.75], [x + side * 2, y - h], col, w); };
  // A top shell in a spiral, sitting on the rock.
  const shell = (col, dark, light) => { po([[-20, 13], [-3, -20], [18, 13]], col); el(-1, 12, 20, 8.5, col); [[-15, 5, 14, 3], [-11, -3, 9, -5], [-7, -11, 4, -12]].forEach(([a, b, d, e]) => cu([a, b], [(a + d) / 2, b + 6], [d, e], dark, 2)); [[-10, 9], [-3, 12], [-5, 1], [2, -1], [-3, -8]].forEach(([x, y]) => el(x, y, 2.4, 1.6, light, -0.3)); el(10, 14, 7.5, 5.5, '#f3e7cf'); el(10, 14, 4.8, 3.4, '#5f8a7a'); };

  const pics = {
    plankton() {
      [[-13, -10, 9], [12, 8, 10]].forEach(([x, y, r], k) => { const col = k ? '#8fc24a' : '#4fae7a'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; li([[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)]], col, 1.6); } el(x, y, r, r, col); el(x, y, r * 0.62, r * 0.62, '#d6efb0'); el(x + 1, y, r * 0.26, r * 0.26, '#2e7a4a'); });
      li([[-22, 14], [-14, 11], [-6, 14], [0, 20]], '#3f9a5c', 5.5); [[-22, 14], [-14, 11], [-6, 14], [0, 20]].forEach(([x, y]) => el(x, y, 1.6, 1.6, '#d6efb0')); el(14, -14, 9, 3.8, '#6fbf4d', -0.7); li([[9, -10], [19, -18]], '#2e7a4a', 1.4);
    },
    kelp() { li([[0, 23], [0, -8]], '#8a6a1e', 3.6); [[-1, 12, -20, 3], [1, 7, 21, -3], [-1, 1, -21, -9], [1, -3, 19, -15], [0, -7, -10, -23], [0, -7, 9, -24]].forEach(([a, b, x, y], i) => { cu([a, b], [(a + x) / 2, b - 6], [x, y], i % 2 ? '#b98a24' : '#a3761c', 6.5); cu([a, b], [(a + x) / 2, b - 6], [x, y], '#dcb24a', 1.4); }); [[-6, 23], [0, 24], [6, 23]].forEach(([x, y]) => li([[0, 18], [x, y]], '#6b5018', 2.4)); },
    seaweed() { [[-14, '#b8485c'], [-5, '#5fa84a'], [5, '#c9607a'], [14, '#4a8f3c']].forEach(([x, k], i) => { cu([x * 0.5, 22], [x, 10], [x * 1.2, -4 - (i % 2) * 7], k, 4); [[-5, -5], [5, -8], [-4, -13], [4, -15]].forEach(([dx, dy]) => cu([x * 0.95, 8 + dy * 0.5], [x + dx, dy + 3], [x * 1.25 + dx * 1.3, dy - 3 - (i % 2) * 4], k, 3)); }); el(0, 23, 14, 2.6, '#6d6a62'); },
    krill() { const k = '#ef8a6a', d = '#c65a3e'; for (let i = 0; i < 6; i++) li([[-9 + i * 4.6, 6], [-13 + i * 4.6, 15]], d, 1.6); [-22, -16, -10, -4].forEach((x, i) => el(x, 5 - i * 1.7, 5.4, 5 + i * 0.6, i % 2 ? k : '#f7a88a')); po([[-24, 4], [-33, 0], [-31, 6], [-34, 11]], d); el(8, -2, 14, 7.4, k, -0.12); el(4, 0, 5, 3, '#a8442e', -0.1); li([[19, -5], [32, -15]], d, 1.3); li([[19, -3], [33, -7]], d, 1.3); el(19, -6, 3.6, 3.6, '#1a1410'); el(20, -7, 1.1, 1.1, '#fff'); },
    urchin() { for (let i = 0; i < 26; i++) { const a = Math.PI * 1.12 * (i / 25) - Math.PI * 1.06, r = 27 - (i % 2) * 5; li([[Math.cos(a) * 8, 7 + Math.sin(a) * 6], [Math.cos(a) * r, 7 + Math.sin(a) * r]], i % 2 ? '#5a3a6e' : '#3a2348', 2); } el(0, 8, 15, 11, '#2c1a38'); el(-3, 4, 8, 4, '#5a3a6e', -0.2); },
    snail() { shell('#7d8f5a', '#4c5a34', '#d9dfb0'); },
    abalone() { el(0, 9, 25, 9, '#3f372f'); el(0, 4, 26, 13.5, '#a35a3e', -0.08); el(-3, 2, 20, 9.5, '#bd7450', -0.08); [[-12, 3, 8], [-9, 2, 13]].forEach(([x, y, r]) => cu([x - r, y + 4], [x, y - r], [x + r, y + 3], '#7d3f2a', 1.6)); [[-6, -7], [1, -7.6], [8, -6.6], [14.5, -4]].forEach(([x, y]) => { el(x, y, 2.3, 1.9, '#f0c9a8'); el(x, y, 1.2, 1, '#3f2418'); }); cu([22, 10], [28, 9], [30, 4], '#3f372f', 2.2); cu([20, 12], [28, 13], [31, 10], '#3f372f', 2.2); },
    crab() { const k = '#b8432f', d = '#8a2c1e'; [-1, 1].forEach(s => { [[2, 13], [6, 17], [9, 21]].forEach(([y, e]) => li([[s * 11, y], [s * 22, y - 3], [s * 27, e]], d, 2.8)); li([[s * 11, 0], [s * 20, -8]], k, 4.6); el(s * 21, -14, 5.6, 7.4, k, s * 0.3); po([[s * 20, -15], [s * 18, -24], [s * 24, -23]], '#f8f0e0'); li([[s * 4, -4], [s * 5, -11]], d, 2); el(s * 5, -12, 2.6, 2.6, '#1a1410'); }); el(0, 5, 16, 11, k); el(0, 2, 11, 5.5, '#d3644a'); cu([-5, 10], [0, 13], [5, 10], d, 1.6); },
    luderick() { fish({ L: 20, H: 11, col: '#6f7f7c', belly: '#c9d2c8', dark: '#4a5856', coat: () => { for (let x = -13; x < 13; x += 4.4) li([[x, -13], [x - 1, 5]], '#35423f', 1.6); } }); },
    sardine() { [[-6, -10, 0.72], [7, 1, 0.85], [-5, 13, 0.72]].forEach(([x, y, k]) => { const c = ctx(); c.save(); c.translate(x, y); c.scale(k, k); fish({ L: 19, H: 5.6, col: '#3f7fae', belly: '#e3edf2', dark: '#2f5f86', fin: 3, fork: 6, coat: () => [-8, -3, 2, 7].forEach(q => el(q, 0, 1.1, 1.1, '#1e4563')) }); c.restore(); }); },
    mackerel() { fish({ L: 23, H: 7.6, col: '#5f9a86', belly: '#eef0dc', dark: '#c9a93a', fin: 4, fork: 7, coat: () => cu([-22, 1], [0, -5], [20, -1], '#d9b83e', 1.8) }); },
    lobster() { const k = '#4f7a4a', d = '#34552f', o = '#d98a3a'; cu([14, -4], [26, -20], [-8, -25], o, 2.2); cu([15, -1], [32, -14], [30, -25], o, 2.2); [[4, 14], [8, 18], [12, 20], [0, 20]].forEach(([x, y], i) => li([[i * 4 - 1, 4], [x + i * 3, 12], [x + i * 3 + 2, y]], o, 2.2)); po([[-25, 8], [-35, 3], [-33, 12], [-30, 17]], o); [-24, -18, -12, -6].forEach((x, i) => { el(x, 7 - i * 1.4, 5.6, 6 + i * 0.6, i % 2 ? k : '#6b9a5c'); }); el(7, 0, 13, 9, k, -0.12); [[2, -5], [7, -6], [12, -5], [5, 0], [11, 0]].forEach(([x, y]) => po([[x - 1.6, y + 1.5], [x + 1.5, y - 3], [x + 1.6, y + 1.5]], '#d9e0a8')); eye(17, -5, 2.4); li([[-1, -7], [0, 7]], d, 1.4); },
    groper() { fish({ L: 23, H: 13, col: '#2f6fc4', dark: '#1f4f94', fin: 3, fork: 2, eye: 2.2, lip: '#e9c9d0', coat: () => { cu([14, -4], [19, -6], [23, -3], '#f0c35a', 1.2); el(2, 6, 14, 5, '#4a8ade'); } }); el(22, 1.6, 3, 2.4, '#7fa8e0'); },
    pjshark() { shark({ L: 27, H: 8.5, col: '#a08c72', dark: '#5a4a38', belly: '#e9dfca', fin2: true, coat: () => { li([[-14, -9], [-8, 1], [2, 2]], '#4a3a2a', 2.2); li([[-2, -11], [4, -2], [14, 1]], '#4a3a2a', 2.4); li([[15, -8], [18, 2]], '#4a3a2a', 2.4); } }); },
    octopus() { const k = '#b5683c', d = '#8a4526'; [[-20, 20, -30, 8], [-12, 24, -19, 17], [-4, 24, -7, 20], [5, 24, 8, 20], [13, 24, 20, 17], [21, 20, 31, 8]].forEach(([qx, qy, x, y], i) => { cu([(i - 2.5) * 4, 4], [qx, qy], [x, y], i % 2 ? d : k, 5); cu([(i - 2.5) * 4, 7], [qx, qy + 1], [x, y + 1], '#f0c9a8', 1.1); }); el(-3, -10, 12, 14, k, -0.25); el(1, 3, 13, 8, k); [[-8, -14], [-2, -18], [-6, -6]].forEach(([x, y]) => el(x, y, 2, 1.6, d)); [-3, 8].forEach(x => { el(x, -1, 4, 3.6, '#f6e3b8'); el(x, -1, 2.8, 1.2, '#1a1410'); }); },
    squid() { const k = '#d98a86', d = '#b0564f'; [[-6, 8], [-3, 3], [0, -2], [3, 4], [6, -7]].forEach(([dy, e], i) => cu([12, dy * 0.7], [22, dy * 1.4], [31, dy + e], i % 2 ? d : k, 2.8)); po([[-31, 0], [-19, -14], [-9, 0], [-19, 14]], d); inside(() => { const c = ctx(); c.moveTo(-31, 0); c.quadraticCurveTo(-6, -13, 9, -7.5); c.lineTo(9, 7.5); c.quadraticCurveTo(-6, 13, -31, 0); }, () => { el(-8, 0, 28, 14, k); el(-6, 6, 26, 5, '#f3c4bd'); [[-18, -2], [-12, 2], [-8, -4], [-2, 0], [4, -4], [2, 4]].forEach(([x, y]) => el(x, y, 1.5, 1.5, d)); }); el(12, 0, 6, 6.6, k); el(13, -1, 3.4, 3.4, '#f6f0e0'); el(13.5, -1, 1.9, 1.9, '#1a1410'); },
    penguin() { const k = '#3f6f9e', d = '#2a4f76'; po([[-7, 14], [-15, 21], [-4, 20]], d); el(0, 4, 12, 17, k, 0.08); el(4, 6, 8.6, 14, '#f8f8f4', 0.08); cu([-7, -4], [-16, 5], [-12, 14], d, 5); el(4, -14, 9, 8.4, k); el(7, -10, 6, 4.4, '#f8f8f4'); po([[12, -15.5], [22, -12], [12, -10]], '#2c2c30'); eye(8, -15, 2); [[0, 21], [8, 21]].forEach(([x, y]) => el(x + 2, y, 4.6, 2.2, '#e8b8a0')); },
    kingfish() { fish({ L: 26, H: 8.8, col: '#4a7a8c', belly: '#eef2ee', dark: '#e0b52e', fin: 3, fork: 8, coat: () => cu([-26, 0], [0, -1], [24, 0], '#e0b52e', 2.6) }); },
    dolphin() { const k = '#7288a0', d = '#566b82'; po([[-24, 8], [-35, 3], [-31, 10], [-34, 18]], d); po([[-5, -9], [-10, -21], [6, -10]], d); inside(() => { const c = ctx(); c.moveTo(-29, 10); c.quadraticCurveTo(-12, -20, 13, -9); c.quadraticCurveTo(20, -7, 22, 0); c.lineTo(31, 3); c.quadraticCurveTo(30, 6.5, 22, 6.5); c.quadraticCurveTo(0, 17, -29, 10); }, () => { el(0, 0, 36, 26, k); el(8, 13, 26, 9, '#dfe7ee', -0.1); }); po([[4, 7], [-3, 19], [11, 8]], d); eye(17, -1.6, 1.8); cu([20, 4], [25, 5], [30, 4], d, 1.2); },
    seal() { const k = '#7a5f48', d = '#584330'; po([[-20, 14], [-33, 9], [-29, 17], [-33, 22], [-19, 19]], d); inside(() => { const c = ctx(); c.moveTo(-25, 17); c.quadraticCurveTo(-12, -2, 4, -6); c.quadraticCurveTo(6, -18, 14, -20); c.quadraticCurveTo(22, -18, 18, -4); c.quadraticCurveTo(18, 14, 8, 21); c.lineTo(-22, 21); }, () => { el(-2, 2, 34, 28, k); el(14, 6, 7, 14, '#c9a985', 0.2); }); po([[4, 9], [-6, 23], [8, 23], [12, 11]], d); el(14, -15, 8, 7, k); el(21, -12.5, 4.4, 3.6, '#c9a985'); el(24.6, -13.6, 1.8, 1.5, '#1a1410'); eye(16, -17, 2.1); li([[8, -15], [5, -11]], d, 2.6); [[-14, 28], [-11, 29]].forEach(([a, b], i) => li([[21, -11 + i * 2], [b, a + i * 5]], '#f3ead8', 0.9)); },
    shark() { shark({ L: 29, H: 10.5, col: '#6d7a86', dark: '#4a5560', belly: '#f3f5f4' }); cu([19, 3.6], [23, 4.6], [26, 1.4], '#8a2c2c', 1.4); },
  };

  // The sea: light from above, a sandy, rocky floor with kelp on the right, and open water on the left. warm 0 to 1: a marine heatwave.
  const lands = {
    coast(warm) {
      const c = S.ctx, g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#1c6a86'); g.addColorStop(0.45, '#124a68'); g.addColorStop(1, '#0a2c44'); c.fillStyle = g; c.fillRect(0, 0, 1000, 640);
      for (let i = 0; i < 6; i++) { const x = 60 + i * 175 + Math.sin(S.clock * 0.15 + i) * 14; c.fillStyle = 'rgba(190,235,245,.05)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 70, 0); c.lineTo(x + 10, 640); c.lineTo(x - 130, 640); c.fill(); }
      c.fillStyle = 'rgba(6,20,32,.5)'; c.beginPath(); c.moveTo(0, 640); c.lineTo(0, 600); for (let x = 0; x <= 1000; x += 20) c.lineTo(x, 598 - Math.max(0, x - 380) * 0.1 + Math.sin(x / 53) * 9 + Math.sin(x / 23) * 4); c.lineTo(1000, 640); c.fill();
      for (let i = 0; i < 13; i++) { const x = 470 + i * 43, h = 70 + (i * 37) % 90; wave(x, 628, h, i % 2 ? 1 : -1, 'rgba(150,120,40,.28)', 7); }
      for (let i = 0; i < 40; i++) S.dot((i * 137.5) % 1000, 90 + (i * 71 + 640 - (S.clock * 5) % 640) % 520, 1.5 + (i % 3) * 0.6, 'rgba(210,240,245,.16)');
      if (warm) { c.fillStyle = `rgba(210,110,60,${0.28 * warm})`; c.fillRect(0, 0, 1000, 640); }
    },
  };
  return { pics, lands };
});
