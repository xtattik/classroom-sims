// Small pieces shared by the Year 11 wave and heat labs: sliders, goal lists, a line graph and a pure-tone player.
(function (root) {
  'use strict';
  const G = root.Stage;
  const f = (v, d) => +(+v).toFixed(d === undefined ? 2 : d);
  const slide = (id, label, v, min, max, step, unit, shown) => `<label class="slide">${label}: <b id="${id}v">${shown === undefined ? v + (unit || '') : shown}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const label = (id, text) => { const el = document.getElementById(id + 'v'); if (el) el.textContent = text; };
  const say = (id, html) => { const el = document.getElementById(id); if (el && el.innerHTML !== html) el.innerHTML = html; };

  // goals: [[key, text, met(), why]]. got remembers which have been done. check() is true when something new is done.
  function goals(list, got) {
    return {
      check() { let news = false; list.forEach(([k, , met]) => { if (!got[k] && met()) { got[k] = true; news = true; } }); return news; },
      html(done, body) {
        return '<h3>Can you do these?</h3>' + list.map(([k, t, , why]) => `<div class="goal ${got[k] ? 'done' : ''}">${got[k] ? '✓ ' : ''}${t}${got[k] ? `<br><span class="small">${why}</span>` : ''}</div>`).join('')
          + (list.every(x => got[x[0]]) ? G.finished(done, body) : '');
      },
      reset() { list.forEach(([k]) => delete got[k]); },
    };
  }

  // o: { x, y, w, h, title, xmin, xmax, ymin, ymax, xlabel, series: [{ pts, colour, width, dash, dots }], ticks, xdiv (x steps, default 4) }
  function graph(o) {
    const c = G.ctx, L = o.x + 58, R = o.x + o.w - 16, T = o.y + 30, B = o.y + o.h - 34;
    const X = v => L + (v - o.xmin) / (o.xmax - o.xmin) * (R - L), Y = v => B - (v - o.ymin) / (o.ymax - o.ymin) * (B - T);
    G.box(o.x, o.y, o.w, o.h, 10, '#16283a');
    G.text(o.title, o.x + 14, o.y + 16, 15, '#cfe3f3', 'left', 700);
    const nx = o.xdiv || 4;
    for (let i = 0; i <= 4; i++) {
      const yv = o.ymin + (o.ymax - o.ymin) * i / 4; G.line([[L, Y(yv)], [R, Y(yv)]], '#2b4158', 1);
      if (o.ticks !== false) G.text(String(f(yv, Math.abs(o.ymax - o.ymin) < 5 ? 2 : 0)), L - 8, Y(yv), 12, '#9fb4c6', 'right');
    }
    for (let i = 0; i <= nx; i++) {
      const xv = o.xmin + (o.xmax - o.xmin) * i / nx; G.line([[X(xv), T], [X(xv), B]], '#2b4158', 1);
      if (o.ticks !== false) G.text(String(f(xv, Math.abs(o.xmax - o.xmin) < 5 ? 2 : 0)), X(xv), B + 12, 12, '#9fb4c6');
    }
    if (o.ymin < 0 && o.ymax > 0) G.line([[L, Y(0)], [R, Y(0)]], '#6d849a', 2);
    G.text(o.xlabel || '', (L + R) / 2, o.y + o.h - 8, 13, '#9fb4c6');
    c.save(); c.beginPath(); c.rect(L - 4, T - 4, R - L + 8, B - T + 8); c.clip();
    (o.series || []).forEach(s => {
      if (s.dots) s.pts.forEach(p => G.dot(X(p[0]), Y(p[1]), 6, s.colour));
      else if (s.pts.length > 1) G.line(s.pts.map(p => [X(p[0]), Y(p[1])]), s.colour, s.width || 3, s.dash);
    });
    c.restore();
    return { X, Y };
  }

  // Pure tones. Ask with hold([[hz, loudness 0..1], ...]) every frame; it fades when nobody asks, so sound cannot be left on.
  const Tone = (function () {
    let ac = null, voices = [], until = 0, on = false;
    function wake() {
      if (!ac) {
        const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
        ac = new AC();
        voices = [0, 1].map(() => { const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; o.connect(g); g.connect(ac.destination); o.start(); return { o, g }; });
      }
      if (ac.state === 'suspended') ac.resume();
    }
    const hush = () => { until = 0; voices.forEach(v => v.g.gain.setTargetAtTime(0, ac.currentTime, 0.02)); };
    function hold(list) {
      if (!on || !ac || document.hidden) return;
      until = performance.now() + 250;
      voices.forEach((v, i) => { const t = list[i]; if (t) v.o.frequency.setTargetAtTime(t[0], ac.currentTime, 0.01); v.g.gain.setTargetAtTime(t ? 0.18 * Math.max(0, Math.min(1, t[1])) : 0, ac.currentTime, 0.03); });
    }
    setInterval(() => { if (until && until < performance.now()) hush(); }, 60);
    document.addEventListener('visibilitychange', () => { if (document.hidden && ac) hush(); });
    return { hold, isOn: () => on, set(v) { on = v; if (v) wake(); else if (ac) hush(); } };
  })();

  const style = document.createElement('style');
  style.textContent = `.slide { display: block; margin: 10px 0; font-size: .95rem; font-weight: 650; } .slide input { display: block; width: 100%; margin-top: 6px; accent-color: var(--c); }
    .goal { border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; margin: 6px 0; font-size: .92rem; line-height: 1.4; } .goal.done { background: var(--good-soft); border-color: #bfe0c8; }
    .fb.info { background: #e8f1f8; border-left-color: #3b7ea8; } @media (min-width: 1041px) { .grid > div:first-child { position: sticky; top: 8px; } }`;
  document.head.appendChild(style);
  root.Bench = { f, slide, label, say, goals, graph, Tone };
})(window);
