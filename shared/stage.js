// Shared page shell for the chemistry labs: canvas, activity tabs, paused start, panel rendering.
(function (root) {
  'use strict';
  const $ = id => document.getElementById(id);
  const W = 1000, H = 640;
  let ctx = null;
  function text(t, x, y, size, colour, align, weight) {
    ctx.font = `${weight || 600} ${size || 18}px system-ui, sans-serif`; ctx.fillStyle = colour || '#eef6fb';
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y);
  }
  function line(pts, colour, width, dash) {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.strokeStyle = colour; ctx.lineWidth = width || 2; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
  }
  function box(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
  function dot(x, y, r, colour) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = colour; ctx.fill(); }
  const sub = f => f.replace(/\d+/g, d => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''));
  const shuffle = a => { const b = [...a]; for (let j = b.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [b[j], b[k]] = [b[k], b[j]]; } return b; };

  // opts: { modes: { key: { draw(dt), side() -> html, click(dataset), press(x, y), move(x, y), input(el) } } }
  function start(opts) {
    const cv = $('stage'), dpr = Math.min(2, window.devicePixelRatio || 1);
    ctx = cv.getContext('2d'); cv.width = W * dpr; cv.height = H * dpr; api.ctx = ctx;
    const keys = Object.keys(opts.modes), q = new URLSearchParams(location.search);
    let mode = keys.includes(q.get('mode')) ? q.get('mode') : keys[0];
    const cur = () => opts.modes[mode];
    const render = () => { $('side').innerHTML = cur().side(); };
    const begin = () => { api.started = true; $('startOverlay').hidden = true; };
    function setMode(m) {
      mode = m; api.mode = m;
      document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
      const u = new URL(location); u.searchParams.set('mode', m);
      try { history.replaceState(null, '', u); } catch (e) { /* a file preview can refuse this; the page still works */ }
      render();
    }
    api.render = render;
    document.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mode) return setMode(b.dataset.mode);
      begin(); if (b.id === 'startBtn') return;
      if (cur().click) { cur().click(b.dataset); render(); }
    });
    document.addEventListener('input', e => { if (cur().input && $('side').contains(e.target)) { begin(); cur().input(e.target); } });
    // Redraw the panel when a slider stops, and give it back the focus so that the arrow keys keep working.
    document.addEventListener('change', e => { if (e.target.type !== 'range') return; const id = e.target.id; render(); if (id && $(id)) $(id).focus({ preventScroll: true }); });
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#side input')) { const b = e.target.parentNode.querySelector('button'); if (b) b.click(); } });
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.addEventListener('click', e => { if (api.started && cur().press) { cur().press(...pos(e)); render(); } });
    cv.addEventListener('mousemove', e => { if (cur().move) cur().move(...pos(e)); });
    window.addEventListener('layerchange', render);
    let last = 0;
    function frame(t) {
      const dt = api.started ? Math.min(0.05, Math.max(0, (t - last) / 1000)) : 0; last = t; api.clock += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1726'); g.addColorStop(1, '#142739');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      requestAnimationFrame(frame); // booked before drawing, so that an error in one frame can't freeze the sim
      cur().draw(dt);
    }
    setMode(mode); requestAnimationFrame(frame);
  }
  const finished = (title, body) => `<div class="done"><h3>Well done: ${title}.</h3><p>${body}</p></div><div class="row"><button type="button" class="btn" data-again="1">Start again</button></div>`;
  const api = { start, finished, text, line, box, dot, sub, shuffle, clock: 0, started: false, mode: '', ctx: null, render: () => {},
    on: n => !!(root.Layers && root.Layers.isOn(n)) };
  root.Stage = api;
})(window);
