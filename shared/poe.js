// Activity types shared by the Stage 5 chemistry sims. Each returns a Stage mode.
//   Poe.predict: predict, observe, explain rounds, ending with "I used to think / now I think".
//   Poe.cases:   a story, a choice, and what happens because of that choice.
//   Poe.numbers: short calculations with new numbers each time, a hint, then the working.
(function (root) {
  'use strict';
  const G = root.Stage;
  const chips = (name, value, list, opts) => `<div class="chips${opts && opts.stack ? ' stack' : ''}">${list.map(([v, label]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}" ${opts && opts.off ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
  const fb = (kind, t) => `<div class="fb ${kind}" role="status">${t}</div>`;
  const btn = (attr, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" ${attr} ${off ? 'disabled' : ''}>${label}</button>`;
  const row = (...b) => `<div class="row">${b.join('')}</div>`;
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const nextBtn = next => (next ? row(btn(`data-mode="${next[1]}"`, next[0])) : '');

  // Round: { title, intro, ask, options: [[key, label]], right, go, secs, draw(g, state), saw, whyAsk, why: [[key, label, hint]], whyRight, because, setup() }
  // draw gets { p: 0 to 1, on, over, guess, clock, zoom }.
  function predict(o) {
    const st = { n: 0, log: [], done: false, before: '', after: '' };
    const reset = n => { Object.assign(st, { n, guess: null, p: 0, on: false, over: false, why: null }); if (o.rounds[n].setup) o.rounds[n].setup(); };
    reset(0);
    const cur = () => o.rounds[st.n], label = (r, k) => r.options.find(x => x[0] === k)[1];
    return {
      draw(dt) {
        const r = cur();
        if (st.on) { st.p = Math.min(1, st.p + dt / (r.secs || 7)); if (st.p >= 1) { st.on = false; st.over = true; G.render(); } }
        r.draw(G, { p: st.p, on: st.on, over: st.over, guess: st.guess, clock: G.clock });
        G.text(r.title, 500, 30, 26, '#ffd166', 'center', 800);
      },
      side() {
        if (st.done) {
          return `<h2>${o.title}</h2><table class="t"><tr><th>Test</th><th>You predicted</th><th>What happened</th></tr>${o.rounds.map((r, i) => `<tr><td>${r.title}</td><td>${label(r, st.log[i])}</td><td>${st.log[i] === r.right ? '✓ ' : ''}${label(r, r.right)}</td></tr>`).join('')}</table>
            <h3>Has your thinking changed?</h3><p class="small">Finish both sentences. Then compare with a partner.</p>
            <label class="think">I used to think…<textarea id="poeBefore" rows="2">${esc(st.before)}</textarea></label><label class="think">Now I think…<textarea id="poeAfter" rows="2">${esc(st.after)}</textarea></label>`
            + G.finished(o.done[0], o.done[1]) + nextBtn(o.next);
        }
        const r = cur(), locked = st.on || st.over;
        let h = `<p class="small muted">Test ${st.n + 1} of ${o.rounds.length}</p><h2>${r.title}</h2><p>${r.intro}</p><h3>1. Predict: ${r.ask}</h3>${chips('guess', st.guess, r.options, { stack: true, off: locked })}`;
        if (!st.over) return h + row(btn('data-go="1"', st.on ? 'Watch the screen…' : r.go || 'Run the test', false, !st.guess || st.on)) + (st.guess ? '' : '<p class="small muted">Choose a prediction first. It doesn’t matter if it is wrong.</p>');
        h += `<h3>2. Observe</h3>${fb(st.guess === r.right ? 'good' : 'info', (st.guess === r.right ? 'You predicted it. ' : 'Not what you predicted, and that is useful. ') + r.saw)}${row(btn('data-replay="1"', 'Watch it again', true))}`;
        h += `<h3>3. Explain: ${r.whyAsk || 'why did that happen?'}</h3>${chips('why', st.why, r.why, { stack: true })}`;
        if (st.why && st.why !== r.whyRight) h += fb('bad', r.why.find(w => w[0] === st.why)[2] || 'That doesn’t fit what you saw. Try another reason.');
        if (st.why === r.whyRight) h += fb('good', r.because) + row(btn('data-nextround="1"', st.n < o.rounds.length - 1 ? 'Next test' : 'See what you found'));
        return h;
      },
      input(el) { if (el.id === 'poeBefore') st.before = el.value; if (el.id === 'poeAfter') st.after = el.value; },
      click(d) {
        if (d.guess && !st.on && !st.over) st.guess = d.guess;
        if (d.go && st.guess && !st.over) st.on = true;
        if (d.replay) { st.p = 0; st.on = true; st.over = false; }
        if (d.why) st.why = d.why;
        if (d.nextround) { st.log[st.n] = st.guess; if (st.n < o.rounds.length - 1) reset(st.n + 1); else st.done = true; }
        if (d.again) { st.done = false; st.log = []; st.before = st.after = ''; reset(0); }
      },
    };
  }

  // Case: { title, story, ask, options: [[label, feedback, isRight, tag]], draw(g, { pick, ok, t }) }. Options are shuffled unless the case says fixed: true.
  function cases(o) {
    const st = {};
    const load = i => Object.assign(st, { i, pick: null, tries: 0, t: 0, opts: o.list[i].fixed ? o.list[i].options : G.shuffle(o.list[i].options) });
    Object.assign(st, { first: 0, done: false }); load(0);
    return {
      draw(dt) { st.t += dt; const c = o.list[st.i], p = st.pick === null ? null : st.opts[st.pick]; c.draw(G, { pick: p && (p[3] || p[0]), ok: !!(p && p[2]), t: st.t, clock: G.clock }); G.text(c.title, 500, 30, 26, '#ffd166', 'center', 800); },
      side() {
        if (st.done) return `<h2>${o.title}</h2>` + G.finished(o.done[0], `You chose well first time in ${st.first} of ${o.list.length}. ${o.done[1]}`) + nextBtn(o.next);
        const c = o.list[st.i], p = st.pick === null ? null : st.opts[st.pick], ok = p && p[2];
        return `<p class="small muted">${o.word || 'Case'} ${st.i + 1} of ${o.list.length}</p><h2>${c.title}</h2><p>${c.story}</p><h3>${c.ask}</h3>${chips('pick', st.pick, st.opts.map((x, k) => [k, x[0]]), { stack: true, off: ok })}`
          + (p ? fb(ok ? 'good' : 'bad', p[1] + (ok ? '' : ' Try another one.')) : '') + (ok ? row(btn('data-nextcase="1"', st.i < o.list.length - 1 ? 'Next' : 'Finish')) : '');
      },
      click(d) {
        if (d.pick !== undefined) { st.pick = +d.pick; st.t = 0; st.tries++; if (st.opts[st.pick][2] && st.tries === 1) st.first++; }
        if (d.nextcase) { if (st.i < o.list.length - 1) load(st.i + 1); else st.done = true; }
        if (d.again) { st.first = 0; st.done = false; load(0); }
      },
    };
  }

  // make(random) -> { title, story, ask, answer, unit, tol, tip, work, draw(g, { solved, hint, clock }) }
  function numbers(o) {
    const st = {};
    const load = i => Object.assign(st, { i, q: o.make[i](Math.random), val: '', tries: 0, msg: '', ok: false, shown: false });
    Object.assign(st, { first: 0, done: false }); load(0);
    return {
      draw() { st.q.draw(G, { solved: st.ok || st.shown, hint: st.tries > 0, clock: G.clock }); G.text(st.q.title, 500, 30, 26, '#ffd166', 'center', 800); },
      side() {
        if (st.done) return `<h2>${o.title}</h2>` + G.finished(o.done[0], `You got ${st.first} of ${o.make.length} right on your first try. ${o.done[1]}`) + nextBtn(o.next);
        const q = st.q;
        let h = `<p class="small muted">Question ${st.i + 1} of ${o.make.length}</p><h2>${q.title}</h2><p>${q.story}</p><h3>${q.ask}</h3>`;
        if (!st.ok && !st.shown) h += `<div class="field"><input id="poeNum" inputmode="decimal" aria-label="Your answer in ${q.unit}" value="${esc(st.val)}"> ${q.unit} ${btn('data-check="1"', 'Check')}</div>` + (st.msg ? fb('bad', st.msg) : '') + (st.tries > 1 ? row(btn('data-show="1"', 'Show me the working', true)) : '');
        else h += fb(st.ok ? 'good' : 'info', `${st.ok ? 'Correct.' : 'Here is the working.'} ${q.work}`) + row(btn('data-nextq="1"', st.i < o.make.length - 1 ? 'Next question' : 'Finish'));
        return h;
      },
      input(el) { if (el.id === 'poeNum') st.val = el.value; },
      click(d) {
        if (d.check) {
          const v = parseFloat(st.val.replace(/[\s,]/g, ''));
          if (Number.isNaN(v)) { st.msg = 'Type a number first.'; return; }
          st.tries++;
          if (Math.abs(v - st.q.answer) <= (st.q.tol || 0.001)) { st.ok = true; if (st.tries === 1) st.first++; } else st.msg = st.q.tip;
        }
        if (d.show) st.shown = true;
        if (d.nextq) { if (st.i < o.make.length - 1) load(st.i + 1); else st.done = true; }
        if (d.again) { st.first = 0; st.done = false; load(0); }
      },
    };
  }

  const style = document.createElement('style');
  style.textContent = `.chips.stack { flex-direction: column; align-items: stretch; } .chips.stack .chip { text-align: left; }
    .chip[aria-pressed="true"]:disabled { opacity: 1; } .think { display: block; margin: 8px 0; font-size: .92rem; font-weight: 650; }
    .think textarea { display: block; width: 100%; font: inherit; font-weight: 400; margin-top: 4px; padding: 7px 9px; border: 1px solid var(--line); border-radius: 8px; }
    .simple code { overflow-wrap: anywhere; }`;
  document.head.appendChild(style);
  root.Poe = { predict, cases, numbers, chips, fb, btn, row };
})(window);
