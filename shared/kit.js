// Drawing helpers and quiz questions shared by the Static Electricity Lab and the Gravity Lab.
// Load it after stage.js and poe.js. Everything draws on the 1000 x 640 stage.
(function (root) {
  'use strict';
  const S = root.Stage, TAU = Math.PI * 2, GOLD = '#ffd166', RED = '#e5484d', BLUE = '#3f7fe0', STEEL = '#c3ced8';
  const clamp = (v, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  function grad(x0, y0, x1, y1, ...cols) { const g = S.ctx.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
  function glow(x, y, r, col) { const g = S.ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); S.ctx.fillStyle = g; S.ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function put(x, y, a, fn) { S.ctx.save(); S.ctx.translate(x, y); if (a) S.ctx.rotate(a); fn(); S.ctx.restore(); }
  function path(pts, fill, close) { const c = S.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close !== false) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
  function oval(x, y, rx, ry, fill) { const c = S.ctx; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); }
  // A rounded limb or tube through the points.
  function tube(pts, col, w) { const c = S.ctx; c.save(); c.lineCap = c.lineJoin = 'round'; S.line(pts, col, w); c.restore(); }

  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 18; S.ctx.font = `700 ${size}px system-ui, sans-serif`;
    const w = S.ctx.measureText(t).width + 22; x = clamp(x, w / 2 + 4, 996 - w / 2);
    S.box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.9)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700);
  }
  function arrow(x0, y0, x1, y1, col, w) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return;
    w = w || 7; const h = Math.min(L, w * 2.6), bx = x1 - Math.cos(a) * h * 0.8, by = y1 - Math.sin(a) * h * 0.8;
    S.line([[x0, y0], [bx, by]], col, w);
    path([[x1, y1], [x1 - Math.cos(a - 0.5) * h, y1 - Math.sin(a - 0.5) * h], [x1 - Math.cos(a + 0.5) * h, y1 - Math.sin(a + 0.5) * h]], col);
  }
  function bench(y, top, low) { S.ctx.fillStyle = grad(0, y, 0, 640, top || '#26394b', low || '#16232f'); S.ctx.fillRect(0, y, 1000, 640 - y); S.line([[0, y], [1000, y]], 'rgba(255,255,255,.18)', 2); }
  function stars(n, bottom) { for (let i = 0; i < (n || 90); i++) S.dot(rnd(i) * 1000, rnd(i + 99) * (bottom || 640), 0.8 + rnd(i + 7) * 1.1, `rgba(255,255,255,${0.35 + 0.5 * rnd(i + 31)})`); }
  function balloon(x, y, r, col) {
    const g = S.ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r), c = col || ['#ffd9ec', '#f277b0', '#a83a72'];
    c.forEach((k, i) => g.addColorStop([0, 0.35, 1][i], k)); path([[x, y + r - 3], [x - 8, y + r + 10], [x + 8, y + r + 10]], c[2]); oval(x, y, r * 0.88, r, g);
  }
  function clip(x, y, a, s) { put(x, y, a, () => { const c = S.ctx; c.scale(s || 1, s || 1); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, -8); c.lineTo(4, 9); c.arc(0, 9, 4, 0, Math.PI); c.lineTo(-4, -11); c.arc(1, -11, 5, Math.PI, 0); c.lineTo(6, 12); c.arc(0.5, 12, 5.5, 0, Math.PI); c.lineTo(-5, 0); c.strokeStyle = '#dfe8f0'; c.lineWidth = 1.9; c.stroke(); }); }
  const title = t => S.text(t, 500, 30, 26, GOLD, 'center', 800);

  // ---- the panel ---------------------------------------------------------------------------------------------------------
  // Questions remember their answers. options: [label, why it is wrong]. Call quiz.on(dataset) from click().
  const { chips, fb, btn, row } = root.Poe, answers = {};
  function quiz(id, ask, options, right, because) {
    const v = answers[id] && answers[id].v;
    return `<h3>${ask}</h3>${chips('quiz', v === undefined ? null : `${id}:${v}:${right}`, options.map((o, i) => [`${id}:${i}:${right}`, o[0]]), { stack: true })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', options[v][1] + ' Try again.')}`;
  }
  quiz.on = d => { if (d.quiz) { const [id, v, r] = d.quiz.split(':'); answers[id] = { v: +v, ok: v === r }; } };
  quiz.forget = id => { delete answers[id]; };
  quiz.ok = id => !!(answers[id] && answers[id].ok);
  const parts = (cur, list) => `<div class="parts">${chips('part', cur, list.map((t, i) => [i, t]))}</div>`;
  const goal = (done, t) => `<div class="goal ${done ? 'done' : ''}">${done ? '✓' : '☐'} ${t}</div>`;
  // The part a teacher link asks for: ?mode=zap&part=2 gives 1.
  const startPart = (mode, max) => { const q = new URLSearchParams(location.search); return q.get('mode') === mode ? clamp(Math.round(+q.get('part')) || 1, 1, max) - 1 : 0; };
  // A tab with several parts. Each part is a Stage mode.
  function tabs(mode, names, modes) {
    let i = startPart(mode, modes.length);
    return {
      draw(dt) { modes[i].draw(dt); }, side() { return parts(i, names) + modes[i].side(); },
      input(el) { if (modes[i].input) modes[i].input(el); }, press(x, y) { if (modes[i].press) modes[i].press(x, y); },
      click(d) { quiz.on(d); if (d.part !== undefined) { i = +d.part; return; } if (modes[i].click) modes[i].click(d); },
    };
  }

  const style = document.createElement('style');
  style.textContent = `ul, ol { padding-left: 1.3em; line-height: 1.5; } .parts { border-bottom: 1px solid var(--line); margin-bottom: 12px; padding-bottom: 4px; }
    .goal { border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; margin: 6px 0; font-size: .92rem; line-height: 1.4; } .goal.done { background: var(--good-soft); border-color: #bfe0c8; }
    .field .chips { margin: 0; } table.t select { font: inherit; padding: 4px; border: 1px solid var(--line); border-radius: 6px; max-width: 8.5em; } input[type="range"] { width: 100%; accent-color: var(--c); }
    .board { width: 100%; border-collapse: separate; border-spacing: 4px; font-size: .85rem; } .board th { font-weight: 650; text-align: center; padding: 2px; } .board td { padding: 0; }
    .board button { width: 100%; min-height: 38px; font: inherit; font-weight: 650; border: 2px solid var(--line); border-radius: 8px; background: #fff; color: inherit; cursor: pointer; } .board .got button { background: var(--good-soft); } .board .here button { border-color: var(--c); }
    @media (min-width: 1041px) { .grid > div:first-child { position: sticky; top: 8px; } }`;
  document.head.appendChild(style);
  root.Kit = { TAU, GOLD, RED, BLUE, STEEL, clamp, ease, rnd, grad, glow, put, path, oval, tube, chip, arrow, bench, stars, balloon, clip, title, quiz, parts, goal, startPart, tabs };
})(window);
