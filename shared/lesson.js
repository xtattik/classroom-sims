// Walkthroughs and worked examples for students meeting an idea for the first time.
// A step: { t: title, p: html, fig: (g, clock) => draws on the 1000x640 canvas, ask: [question, [options], correctIndex, why] }
(function (root) {
  'use strict';
  function lesson(steps, opts) {
    opts = opts || {};
    const st = { i: 0, picks: {}, clock: 0 };
    const cur = () => steps[st.i];
    function side() {
      const s = cur(), pick = st.picks[st.i];
      let h = `<p class="small muted">${opts.label || 'Walkthrough'}: step ${st.i + 1} of ${steps.length}</p>
        <div class="steps">${steps.map((_, i) => `<button type="button" data-lstep="${i}" aria-label="Step ${i + 1}" aria-current="${i === st.i ? 'step' : 'false'}"></button>`).join('')}</div>
        <h2>${s.t}</h2>${s.p}`;
      if (s.ask) {
        const [q, options, right, why] = s.ask;
        h += `<h3>${q}</h3><div class="chips">${options.map((o, k) => `<button type="button" class="chip" data-lpick="${k}" aria-pressed="${pick === k}">${o}</button>`).join('')}</div>`;
        if (pick !== undefined) h += `<div class="fb ${pick === right ? 'good' : 'bad'}">${pick === right ? 'Yes. ' + why : 'Not quite. Have another look, then try again.'}</div>`;
      }
      h += `<div class="row"><button type="button" class="btn ghost" data-lstep="${st.i - 1}" ${st.i ? '' : 'disabled'}>Back</button>`;
      if (st.i < steps.length - 1) h += `<button type="button" class="btn" data-lstep="${st.i + 1}">Next step</button>`;
      else if (opts.next) h += `<button type="button" class="btn" ${opts.next[1]}>${opts.next[0]}</button>`;
      return h + '</div>';
    }
    return {
      side,
      draw(g, dt) { st.clock += dt || 0; if (cur().fig) cur().fig(g, st.clock); },
      click(d) {
        if (d.lstep !== undefined) { st.i = Math.max(0, Math.min(steps.length - 1, +d.lstep)); st.clock = 0; }
        if (d.lpick !== undefined) st.picks[st.i] = +d.lpick;
      },
    };
  }
  const toggle = on => `<div class="row helpbar"><button type="button" class="btn ${on ? '' : 'ghost'}" data-help="1">${on ? 'Back to the activity' : 'Show me how (worked example)'}</button></div>`;

  // Wraps a Stage mode so a worked example can be opened over it without losing the student's work.
  function withHelp(mode, steps) {
    const les = lesson(steps, { label: 'Worked example', next: ['Now you try', 'data-help="1"'] });
    let open = false;
    return {
      draw(dt) { if (open) les.draw(root.Stage, dt); else mode.draw(dt); },
      side() { return toggle(open) + (open ? les.side() : mode.side()); },
      click(d) { if (d.help) open = !open; else if (open) les.click(d); else if (mode.click) mode.click(d); },
      press(x, y) { if (!open && mode.press) mode.press(x, y); },
      move(x, y) { if (!open && mode.move) mode.move(x, y); },
      input(el) { if (!open && mode.input) mode.input(el); },
    };
  }
  // A walkthrough as a tab of its own.
  function tab(steps, next) {
    const les = lesson(steps, { next });
    return { draw(dt) { les.draw(root.Stage, dt); }, side: les.side, click: les.click };
  }

  // ---- simple pictures shared by the walkthroughs (g has text, line, box, dot) -------------
  const Fig = {
    lines(g, rows) { rows.forEach(([t, y, size, colour]) => g.text(t, 500, y, size || 24, colour || '#eef6fb', 'center', 700)); },
    flow(g, items, hi, y) {
      const w = Math.min(210, 920 / items.length - 20), x0 = 500 - (items.length * (w + 20) - 20) / 2;
      items.forEach((t, i) => {
        const x = x0 + i * (w + 20), lit = hi === undefined || hi === i;
        g.box(x, y, w, 96, 14, lit ? '#2f6f8f' : '#24384c');
        t.split('|').forEach((row, n, all) => g.text(row, x + w / 2, y + 48 + (n - (all.length - 1) / 2) * 22, 17, lit ? '#fff' : '#9fb4c6', 'center', 700));
        if (i) g.text('›', x - 10, y + 48, 26, '#9fb4c6');
      });
    },
  };
  root.Lesson = { lesson, withHelp, tab, toggle, Fig };
})(window);
