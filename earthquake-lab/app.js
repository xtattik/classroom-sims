// Earthquake Lab: the shared canvas, tabs, drawing helpers and animation loop.
// Each activity registers a "part": { side() -> html, draw(dt), act(button), change(input), click(x, y), enter() }.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const cv = $('stage'), ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 1000 * dpr; cv.height = 640 * dpr;
  const params = new URLSearchParams(location.search);

  const TABS = {
    waves: [['motion', 'How the ground moves'], ['race', 'Wave race'], ['shaking', 'How bad is it?']],
    buildings: [['house', 'Simple house'], ['tower', 'Skyscraper']],
    earth: [['speed', 'Speed tests'], ['locate', 'Find the quake'], ['inside', 'What is inside?']],
  };
  const parts = {};
  let mode = TABS[params.get('mode')] ? params.get('mode') : 'waves';
  const chosen = {};
  Object.keys(TABS).forEach(k => { chosen[k] = TABS[k][0][0]; });
  if (TABS[mode].some(p => p[0] === params.get('part'))) chosen[mode] = params.get('part');
  const current = () => parts[chosen[mode]];

  const Lab = window.Lab = {
    ctx, $, params, started: false,
    register: (key, part) => { parts[key] = part; },
    on: name => !!(window.Layers && Layers.isOn(name)),
    render() {
      $('side').innerHTML = current().side();
      const note = current().note ? current().note() : '';
      if ($('note').innerHTML !== note) $('note').innerHTML = note;
      $('note').hidden = !note;
      if (window.Layers) Layers.refresh();
    },
    text(t, x, y, size, colour, align, weight) {
      ctx.font = `${weight || 600} ${size || 18}px system-ui, sans-serif`; ctx.fillStyle = colour || '#eef6fb';
      ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y);
    },
    rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); },
    line(points, colour, width, dash) {
      ctx.beginPath(); points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.strokeStyle = colour; ctx.lineWidth = width || 2; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
    },
    poly(points, fill, stroke, width) {
      ctx.beginPath(); points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 1.5; ctx.stroke(); }
    },
    // Clock-style seven segment digits.
    digits(str, right, y, h, colour) {
      const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', '-': 'g' };
      const w = h * 0.52, t = h * 0.13; let x = right;
      ctx.fillStyle = colour || '#7df2a2';
      for (const c of str.split('').reverse()) {
        if (c === '.') { x -= t * 2; ctx.fillRect(x + t * .4, y + h - t, t, t); continue; }
        x -= w + t * 1.3;
        const s = SEG[c] || '';
        const bar = (k, bx, by, bw, bh) => { if (s.includes(k)) ctx.fillRect(bx, by, bw, bh); };
        bar('a', x + t * .6, y, w - t * 1.2, t); bar('g', x + t * .6, y + h / 2 - t / 2, w - t * 1.2, t); bar('d', x + t * .6, y + h - t, w - t * 1.2, t);
        bar('f', x, y + t * .6, t, h / 2 - t); bar('b', x + w - t, y + t * .6, t, h / 2 - t);
        bar('e', x, y + h / 2 + t * .4, t, h / 2 - t); bar('c', x + w - t, y + h / 2 + t * .4, t, h / 2 - t);
      }
    },
    begin() { Lab.started = true; $('startOverlay').hidden = true; },
    go() {
      setMode(mode);
      let last = 0;
      const frame = t => {
        const dt = Lab.started ? Math.min(0.05, Math.max(0, (t - last) / 1000)) : 0; last = t;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#0b1726'); g.addColorStop(1, '#142739');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 640);
        current().draw(dt);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
  };

  function setMode(m, part) {
    mode = m;
    if (part) chosen[m] = part;
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
    $('sub').innerHTML = TABS[m].map(([k, label]) => `<button type="button" data-part="${k}" aria-pressed="${k === chosen[m]}">${label}</button>`).join('');
    const u = new URL(location); u.searchParams.set('mode', m); u.searchParams.set('part', chosen[m]); history.replaceState(null, '', u);
    if (current().enter) current().enter();
    Lab.render();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mode) return setMode(b.dataset.mode);
    if (b.dataset.part) return setMode(mode, b.dataset.part);
    Lab.begin();
    if (b.id === 'startBtn') return;
    if (current().act) current().act(b);
    Lab.render();
  });
  document.addEventListener('change', e => { if (current().change && e.target.closest('#side')) { current().change(e.target); Lab.render(); } });
  // sliders update as they move, without rebuilding the panel
  document.addEventListener('input', e => { if (e.target.type === 'range' && current().slide) current().slide(e.target); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches('#side input[type=number]')) return;
    const btn = e.target.closest('.field').querySelector('button'); if (btn) btn.click();
  });
  cv.addEventListener('click', e => {
    const r = cv.getBoundingClientRect();
    if (current().click) { current().click((e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height); Lab.render(); }
  });
  window.addEventListener('layerchange', () => { if (current()) Lab.render(); });
})();
