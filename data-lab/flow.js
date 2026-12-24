// Step-by-step analysis tasks shared by the Data Lab and the Statistics Lab.
//   Flow({ word, title, list: [make], done: [title, text], next, diy, name })
// make() -> { title, story, draw(G, s), steps, extra(s), set(d) }. Step kinds:
//   ask:    { k, t, p, ask, opts: [[key, label, feedback]], right, why }
//   act:    { k, t, p, act: button label, after: html, run(s) }
//   fields: { k, t, p, fields: [{ id, label, answer, tol, unit }], tip, work }
// Guided tasks show one step at a time with help. A task with diy: true shows every step at once and marks them together.
// draw gets s = { val, ok: { step: true }, pick: { step: key }, at, clock, since }.
(function (root) {
  'use strict';
  const G = root.Stage, { chips, fb, btn, row } = root.Poe, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const html = (v, s) => (v && v.call ? v(s) : v || '');
  const number = t => { const s = String(t === undefined ? '' : t).replace(/[\s,]/g, '').replace('−', '-'); return s === '' ? NaN : Number(s); };
  const close = (f, v) => Math.abs(v - f.answer) <= f.tol + 1e-9;
  function flow(o) {
    const s = {}; let n = 0, q, first = 0, slips = 0, done = false;
    function load(i) { n = i; q = o.list[i](); slips = 0; Object.assign(s, { val: {}, ok: {}, pick: {}, bad: {}, miss: {}, open: {}, at: 0, since: 0, clock: 0, checked: 0 }); }
    load(0);
    const reload = () => load(n), last = () => n === o.list.length - 1;
    const right = st => (st.act ? s.ok[st.k] : st.ask ? s.pick[st.k] === st.right : st.fields.every(f => close(f, number(s.val[f.id]))));
    const box = (f, off) => `<label class="field"><span>${f.label}</span><input id="fl-${f.id}" inputmode="decimal" autocomplete="off" value="${esc(s.val[f.id] === undefined ? '' : s.val[f.id])}" class="${s.miss[f.id] === undefined ? '' : s.miss[f.id] ? 'no' : 'ok'}" ${off ? 'disabled' : ''}> ${f.unit || ''}</label>`;
    const nextTask = () => row(btn('data-ftask="1"', o.diy ? 'New data, new problem' : last() ? 'Finish' : `Next ${o.word.toLowerCase()}`));

    function guided() {
      let h = s.at ? `<ul class="ticks">${q.steps.slice(0, s.at).map(st => `<li>${st.t}</li>`).join('')}</ul>` : '';
      const st = q.steps[s.at]; if (!st) return h + nextTask();
      h += `<h3>Step ${s.at + 1} of ${q.steps.length}: ${st.t}</h3>${html(st.p, s)}`;
      const ok = s.ok[st.k];
      if (st.act) h += ok ? html(st.after, s) : row(btn(`data-fact="${st.k}"`, st.act));
      if (st.ask) { const p = s.pick[st.k], opt = p && st.opts.find(x => x[0] === p); h += `<p><b>${st.ask}</b></p>${chips('fpick', p, st.opts, { stack: true, off: ok })}${p ? fb(ok ? 'good' : 'bad', ok ? st.why : opt[2] || 'Not that one. Have another look.') : ''}`; }
      if (st.fields) {
        h += st.fields.map(f => box(f, ok)).join('');
        h += ok ? fb(s.open[st.k] ? 'info' : 'good', (s.open[st.k] ? '' : 'Correct. ') + st.work) : row(btn(`data-fcheck="${st.k}"`, 'Check'), s.bad[st.k] > 1 ? btn(`data-fopen="${st.k}"`, 'Show me the working', true) : '') + (s.bad[st.k] ? fb('bad', st.tip) : '');
      }
      return h + (ok ? row(btn('data-fnext="1"', s.at < q.steps.length - 1 ? 'Next step' : 'Finish this one')) : '');
    }
    function alone() {
      const all = s.checked && q.steps.every(right);
      let h = q.steps.map((st, i) => {
        let b = `<h3>${i + 1}. ${st.t}</h3>`; const shown = s.open[st.k], mark = s.checked && !st.act ? right(st) : null;
        if (st.act) b += s.ok[st.k] ? html(st.after, s) : row(btn(`data-fact="${st.k}"`, st.act, true));
        if (st.ask) b += `<p>${st.ask}</p>${chips('fpick' + i, s.pick[st.k], st.opts, { stack: true })}${mark === null || !s.pick[st.k] ? '' : fb(mark ? 'good' : 'bad', mark ? st.why : st.opts.find(x => x[0] === s.pick[st.k])[2])}`;
        if (st.fields) b += st.fields.map(f => box(f)).join('') + (mark === true ? fb('good', st.work) : mark === false ? (shown ? fb('info', st.work) : fb('bad', st.tip) + (s.checked > 1 ? row(btn(`data-fopen="${st.k}"`, 'Show me the working', true)) : '')) : '');
        return b;
      }).join('');
      if (all) h += `<div class="done"><h3>Well done: ${o.done[0]}.</h3><p>${o.done[1]}</p></div>`;
      const left = q.steps.filter(st => (st.act ? !s.ok[st.k] : st.ask ? !s.pick[st.k] : st.fields.some(f => Number.isNaN(number(s.val[f.id])))));
      return h + (all ? '' : (s.nag && left.length ? fb('info', `Still to do: ${left.map(st => st.t.toLowerCase()).join('; ')}.`) : '') + row(btn('data-fall="1"', 'Check my analysis'))) + row(btn('data-ftask="1"', 'New data, new problem', !all));
    }
    return {
      state: s, problem: () => q, reload,
      draw(dt) { s.clock += dt; s.since += dt; q.draw(G, s); G.text(q.title, 500, 28, 25, '#ffd166', 'center', 800); },
      side(nextPart) {
        const nxt = o.next ? row(btn(`data-mode="${o.next[1]}"`, o.next[0])) : nextPart ? row(btn(`data-part="${nextPart[0]}"`, `Next: ${nextPart[1].toLowerCase()}`)) : '';
        if (done) return `<h2>${o.title}</h2>` + G.finished(o.done[0], `You did ${first} of ${o.list.length} without a wrong step. ${o.done[1]}`) + nxt;
        return (o.diy ? '' : `<p class="small muted">${o.word} ${n + 1} of ${o.list.length}</p>`) + `<h2>${q.title}</h2><p>${q.story}</p>${q.extra ? q.extra(s) : ''}${o.diy ? alone() : guided()}`;
      },
      input(el) { if (el.id.startsWith('fl-')) { s.val[el.id.slice(3)] = el.value; delete s.miss[el.id.slice(3)]; el.className = ''; } },
      press(x, y) { if (q.press) q.press(x, y, s, this); },
      click(d) {
        const st = q.steps[s.at], find = k => q.steps.find(x => x.k === k);
        if (q.set && q.set(d)) { load(n); return; }
        if (d.copy) { copy(q.copy(), d); s.copied = true; }
        if (d.fact) { const a = find(d.fact); s.ok[a.k] = true; s.since = 0; if (a.run) a.run(s); }
        if (d.fpick && st && !s.ok[st.k]) { s.pick[st.k] = d.fpick; s.since = 0; if (d.fpick === st.right) s.ok[st.k] = true; else slips++; }
        q.steps.forEach((a, i) => { const v = d['fpick' + i]; if (o.diy && v) { s.pick[a.k] = v; s.since = 0; } });
        if (d.fcheck) { const a = find(d.fcheck); a.fields.forEach(f => { s.miss[f.id] = !close(f, number(s.val[f.id])); }); if (right(a)) { s.ok[a.k] = true; s.since = 0; } else { s.bad[a.k] = (s.bad[a.k] || 0) + 1; slips++; } }
        if (d.fopen) { const a = find(d.fopen); s.open[a.k] = true; if (!o.diy) { s.ok[a.k] = true; s.since = 0; a.fields.forEach(f => { s.val[f.id] = f.show || String(f.answer); delete s.miss[f.id]; }); } }
        if (d.fnext) { s.at++; s.since = 0; }
        if (d.fall) { s.nag = true; if (q.steps.every(a => (a.act ? s.ok[a.k] : a.ask ? s.pick[a.k] : a.fields.every(f => !Number.isNaN(number(s.val[f.id])))))) { s.checked++; q.steps.forEach(a => { if (a.fields) a.fields.forEach(f => { s.miss[f.id] = !close(f, number(s.val[f.id])); }); if (!a.act) s.ok[a.k] = right(a); }); } }
        if (d.ftask) { s.nag = false; if (o.diy) { load(0); return; } if (!slips) first++; if (last()) done = true; else load(n + 1); }
        if (d.again) { done = false; first = 0; load(0); }
      },
    };
  }
  // Puts the results on the clipboard in columns, ready to paste into a spreadsheet.
  function copy(t) {
    const old = () => { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).catch(old); else old();
  }
  const style = document.createElement('style');
  style.textContent = `.ticks { list-style: none; padding: 0; margin: 6px 0; font-size: .88rem; color: var(--muted); } .ticks li::before { content: '✓ '; color: var(--good); font-weight: 700; }
    #side .field span { min-width: 9.5em; } #side ul:not(.ticks) { padding-left: 20px; line-height: 1.45; }`;
  document.head.appendChild(style);
  root.Flow = flow;
})(window);
