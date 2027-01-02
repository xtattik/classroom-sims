// Inspiration Cards page. The questions are in cards.js.
(function () {
  'use strict';
  const I = window.IDEAS, $ = id => document.getElementById(id), KEY = 'inspiration-cards';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Saved on this device only. seen: card ids, newest last. kept: [{ id, q, note }]
  let S = { stuck: '', project: '', seen: [], kept: [] };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* storage is off: start fresh */ }
  S.seen = S.seen.filter(I.byId); S.kept = S.kept.filter(k => I.byId(k.id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* the page still works */ } };

  // Teacher links: ?stuck=n|o|m|w, ?project=make|other, ?kind=who|limits|stuff|planet|mix|flip|borrow|change|again
  let p = new URLSearchParams(''); try { p = new URLSearchParams(location.search); } catch (e) { /* preview */ }
  if (/^[nomw]$/.test(p.get('stuck'))) S.stuck = p.get('stuck');
  if (/^(make|other)$/.test(p.get('project'))) S.project = p.get('project');
  let kind = (I.KINDS.find(k => k.id === p.get('kind')) || { id: '' }).id;

  let trail = [], at = -1; // the cards drawn on this visit, so that Back works
  const now = () => trail[at], filter = () => ({ stuck: S.stuck, project: S.project, kind });
  const question = t => I.text(I.byId(t.id), t.pick), keptAt = t => S.kept.findIndex(k => k.id === t.id && k.q === question(t));

  function draw() {
    if (at < trail.length - 1) { at++; return show(true); }
    const c = I.next(filter(), S.seen);
    if (!c) { kind = ''; only(); return draw(); } // a teacher link can clash with a choice: fall back to every kind
    S.seen = S.seen.filter(x => x !== c.id).concat(c.id); save();
    trail.push({ id: c.id, pick: Math.floor(Math.random() * (I.options(c).length || 1)) }); at++; show(true);
  }
  function show(deal) {
    const t = now(), c = I.byId(t.id), opts = I.options(c), [a, b] = I.parts(c), el = $('card');
    el.style.setProperty('--c', c.kind.colour);
    el.innerHTML = `<div class="tag">${c.kind.name}</div><p class="q">${a}${opts.length ? `<button id="swap" title="Swap this part">${opts[t.pick]}</button>${b}` : ''}</p>` +
      (opts.length ? '<p class="hint">Tap the underlined words to swap them.</p>' : '') +
      `<p class="next">${c.next}</p><details><summary>Show an example</summary><p>${c.eg}</p></details>`;
    if (deal) { el.classList.remove('deal'); void el.offsetWidth; el.classList.add('deal'); }
    $('back').disabled = at < 1; keepButton();
  }
  const keepButton = () => { const on = keptAt(now()) >= 0; $('keep').textContent = on ? 'Kept ✓' : 'Keep'; $('keep').setAttribute('aria-pressed', on); };
  function kept() {
    $('kept').hidden = !S.kept.length;
    $('list').innerHTML = S.kept.map((k, i) => `<li style="--c:${I.byId(k.id).kind.colour}"><div><b id="k${i}">${esc(k.q)}</b><button class="link" data-drop="${i}" aria-label="Remove: ${esc(k.q)}">Remove</button></div><textarea rows="2" data-note="${i}" aria-labelledby="k${i}" placeholder="My idea…">${esc(k.note)}</textarea></li>`).join('');
    $('copied').textContent = '';
  }
  function only() { const k = I.KINDS.find(x => x.id === kind); $('only').hidden = !k; if (k) $('only').innerHTML = `Showing only “${k.name}” cards. <button class="link">Show every kind</button>`; }

  $('next').addEventListener('click', draw);
  $('back').addEventListener('click', () => { if (at > 0) { at--; show(true); } });
  $('card').addEventListener('click', e => { if (e.target.id !== 'swap') return; const t = now(); t.pick = (t.pick + 1) % I.options(I.byId(t.id)).length; show(false); $('swap').focus(); });
  $('keep').addEventListener('click', () => {
    const i = keptAt(now());
    if (i < 0) S.kept.push({ id: now().id, q: question(now()), note: '' });
    else if (S.kept[i].note.trim()) { document.querySelector(`[data-note="${i}"]`).focus(); return; } // never throw away their writing here
    else S.kept.splice(i, 1);
    save(); kept(); keepButton();
  });
  $('list').addEventListener('input', e => { S.kept[+e.target.dataset.note].note = e.target.value; $('copied').textContent = ''; save(); });
  let armed = null; // removing a card with writing on it takes a second tap
  $('list').addEventListener('click', e => {
    if (!e.target.dataset.drop) return; const i = +e.target.dataset.drop;
    if (S.kept[i].note.trim() && armed !== e.target) { armed = e.target; e.target.textContent = 'Remove my idea too?'; e.target.removeAttribute('aria-label'); return; }
    S.kept.splice(i, 1); save(); kept(); keepButton();
  });
  $('copy').addEventListener('click', async () => {
    const text = S.kept.map(k => `${k.q}\n${k.note.trim() ? 'My idea: ' + k.note.trim() : 'My idea: '}`).join('\n\n');
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove();
    }
    $('copied').textContent = ok ? 'Copied. Paste it into your folio.' : 'Your browser blocked copying. Select the text instead.';
  });
  for (const id of ['stuck', 'project']) { $(id).value = S[id]; $(id).addEventListener('change', e => { S[id] = e.target.value; trail = trail.slice(0, at + 1); draw(); }); }
  $('only').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { kind = ''; only(); trail = trail.slice(0, at + 1); } });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest('button, select, textarea, summary')) return;
    if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); draw(); } else if (e.key === 'ArrowLeft') $('back').click();
  });

  // Printed deck: 9 playing-card-sized cards on each A4 page
  const all = I.ALL.map(c => { const o = I.options(c), [a, b] = I.parts(c); return `<div class="pc" style="--c:${c.kind.colour}"><div class="tag">${c.kind.name}</div><p class="q">${a}${o.length ? '…' + (/^[?,]/.test(b) ? '' : ' ') + b.trim() : ''}</p>${o.length ? `<p class="opts">${o.join(' / ')}</p>` : ''}<p class="next">${c.next}</p></div>`; });
  for (let i = 0; i < all.length; i += 9) $('sheet').innerHTML += `<div class="page">${all.slice(i, i + 9).join('')}</div>`;
  $('print').textContent = `Print all ${all.length} cards (${Math.ceil(all.length / 9)} pages of A4)`;
  $('print').addEventListener('click', () => window.print());

  only(); kept(); draw();
})();
