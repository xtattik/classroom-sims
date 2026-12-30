// Calculations done one step at a time, used by the Year 12 Physics labs. Load after stage.js and poe.js.
// Steps.solve({ title, make, done, next }) returns a Stage mode. Each make(random) gives one question:
// { title, story, steps, runText, secs, draw(g, state), ending }
// A step is { ask, answer, unit, tip, work } or { ask, options: [[label, why it is wrong]], right, work }. tol is a fraction (default 0.015).
// draw gets { k: steps finished, p: 0 to 1 while the numbers are acted out, over, clock }.
(function (root) {
  'use strict';
  const G = root.Stage, { chips, fb, btn, row } = root.Poe, SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', api = {};
  // Reads 7670, 7,670, 7.67e3, 7.67 x 10^3 and 7.67 × 10³.
  function read(s) {
    const t = String(s).replace(/[−–]/g, '-').replace(/[,\s]/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/, m => '^' + [...m].map(c => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')).replace(/[x×*]10\^\(?([-+]?\d+)\)?$/i, 'e$1');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? +t : NaN;
  }
  // Three significant figures, with a power of ten for very big or small values. Works in HTML and on the canvas.
  function sci(v, sf) {
    sf = sf || 3; const a = Math.abs(v); if (!a) return '0';
    if (a >= 1e5 || a < 1e-2) { let [m, e] = a.toExponential(sf - 1).split('e'); e = String(+e); return `${v < 0 ? '−' : ''}${m} × 10${[...e].map(c => (c === '-' ? '⁻' : SUP[+c])).join('')}`; }
    const s = Number(a.toPrecision(sf)), d = Math.max(0, sf - 1 - Math.floor(Math.log10(a))); return (v < 0 ? '−' : '') + (s >= 1000 ? big(s) : s.toFixed(d));
  }
  // 11 760 with a thin gap, as on the Stage 6 pages.
  function big(v) { const t = String(Math.round(Math.abs(v))); return (v < 0 ? '−' : '') + (t.length > 4 ? t.replace(/\B(?=(\d{3})+$)/g, '\u202f') : t); }
  const near = (v, ans, tol) => Math.abs(v - ans) <= Math.max(Math.abs(ans) * (tol || 0.015), 1e-12);

  function solve(o) {
    const st = {}; api.now = st; // now is for the tests
    const load = i => Object.assign(st, { i, q: o.make[i](Math.random), k: 0, val: '', pick: null, tries: 0, msg: '', shown: false, p: 0, on: false, over: false, help: 0 });
    load(0);
    const line = s => `<div class="stepdone">✓ ${s.ask}<br><b>${s.work}</b></div>`;
    const forward = () => Object.assign(st, { k: st.k + 1, val: '', pick: null, tries: 0, msg: '' });
    return {
      draw(dt) {
        if (st.on) { st.p = Math.min(1, st.p + dt / (st.q.secs || 4)); if (st.p >= 1) { st.on = false; st.over = true; G.render(); } }
        st.q.draw(G, { k: st.k, p: st.p, on: st.on, over: st.over, clock: G.clock }); G.text(st.q.title, 500, 28, 24, '#ffd166', 'center', 800);
      },
      side() {
        const q = st.q, all = st.k >= q.steps.length;
        let h = `<p class="small muted">Question ${st.i + 1} of ${o.make.length}</p>${o.make.length > 1 ? `<div class="steps">${o.make.map((_, i) => `<button type="button" data-goto="${i}" aria-label="Question ${i + 1}" aria-current="${i === st.i ? 'step' : 'false'}"></button>`).join('')}</div>` : ''}<h2>${q.title}</h2><p>${q.story}</p>${q.steps.slice(0, st.k).map(line).join('')}`;
        if (!all) {
          const s = q.steps[st.k]; h += `<h3>Step ${st.k + 1} of ${q.steps.length}: ${s.ask}</h3>`;
          if (s.options) h += chips('spick', st.pick, s.options.map((x, i) => [i, x[0]]), { stack: true }) + (st.pick !== null ? fb('bad', 'Not that one. ' + s.options[st.pick][1]) : '');
          else h += `<div class="field"><input id="stepNum" inputmode="text" autocomplete="off" aria-label="Your answer in ${s.unit}" value="${st.val.replace(/"/g, '&quot;')}"> ${s.unit} ${btn('data-check="1"', 'Check')}</div>${Math.abs(s.answer) >= 1e4 ? '<p class="small muted">For powers of ten, type 7.67e3 or 7.67 x 10^3.</p>' : ''}${st.msg ? fb('bad', st.msg) : ''}${st.tries > 1 ? row(btn('data-show="1"', 'Show me this step', true)) : ''}`;
        } else {
          h += q.runText && !st.over ? row(btn('data-run="1"', st.on ? 'Watch the screen…' : q.runText, false, st.on)) : '';
          if (!q.runText || st.over) h += fb('good', q.ending) + row(q.runText ? btn('data-run="1"', 'Watch again', true) : '', st.i < o.make.length - 1 ? btn('data-nextq="1"', 'Next question') : '', btn('data-newq="1"', 'Same kind, new numbers', true))
            + (st.i === o.make.length - 1 ? G.finished(o.done[0], o.done[1]) + (o.next ? row(btn(`data-mode="${o.next[1]}"`, o.next[0])) : '') : '');
        }
        return h;
      },
      input(el) { if (el.id === 'stepNum') st.val = el.value; },
      click(d) {
        const s = st.q.steps[st.k];
        if (d.check && s) { const v = read(st.val); if (Number.isNaN(v)) { st.msg = 'Type a number first, such as 12.5 or 7.67e3.'; return; } st.tries++; if (near(v, s.answer, s.tol)) forward(); else st.msg = (s.answer > 0 && near(-v, s.answer, s.tol) ? 'The size is right. Check the sign. ' : s.answer < 0 && near(-v, s.answer, s.tol) ? 'The size is right, but the sign is wrong. ' : 'Not yet. ') + s.tip; }
        if (d.show) forward();
        if (d.spick !== undefined && s) { if (+d.spick === s.right) forward(); else st.pick = +d.spick; }
        if (d.run) Object.assign(st, { p: 0, on: true, over: false });
        if (d.nextq) load(st.i + 1); if (d.newq) load(st.i); if (d.goto !== undefined) load(+d.goto); if (d.again) load(0);
      },
    };
  }
  const style = document.createElement('style');
  style.textContent = `.stepdone { border-left: 4px solid var(--good); background: var(--good-soft); border-radius: 6px; padding: 6px 10px; margin: 6px 0; font-size: .88rem; line-height: 1.45; }
    .field input { width: 9.5em; } .fb.info { background: #fff4e5; border-left-color: #e8a33d; }`;
  document.head.appendChild(style);
  Object.assign(api, { solve, read, sci, near, big }); root.Steps = api;
})(window);
