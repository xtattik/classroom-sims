// Science Flash Cards page. Card sets are made in deck.js. The questions in cards/ are copied from teacher-tools (see sync-cards.js).
(function () {
  'use strict';
  const L = window.STARTER, D = window.DECK, $ = id => document.getElementById(id), KEY = 'science-flash-cards';
  const SITES = { 4: 'https://stage-4-science-help.xtattik.workers.dev/', 5: 'https://stage-5-science-help.xtattik.workers.dev/', 6: 'https://senior-science-website.pages.dev/' };
  const COURSES = [...new Set(L.units.map(L.course))].sort(), ALL = Object.keys(L.KINDS), unitOf = id => L.units.find(u => u.id === id);
  const colour = u => u.branch.toLowerCase().split(' ')[0], plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  // Everything stays on this device. missed: card ids to go over later. seen: ids shown lately, newest last. set: the set being worked on.
  let S = { course: COURSES[0], units: [], n: 10, kinds: ALL, missed: [], seen: [], set: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* storage is off: start fresh */ }
  if (!COURSES.includes(S.course)) S.course = COURSES[0];
  S.units = S.units.filter(unitOf); S.missed = S.missed.filter(D.byId); if (S.set && !S.set.cards.every(c => D.byId(c.id))) S.set = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* the page still works */ } };
  const show = id => { for (const x of ['setup', 'play', 'end']) $(x).hidden = x !== id; window.scrollTo(0, 0); };

  // --- Choosing a set ---
  const seg = (el, list, on) => { el.innerHTML = list.map(([v, t]) => `<button data-v="${v}" aria-pressed="${on(v)}">${t}</button>`).join(''); };
  function setup() {
    const units = S.units.map(unitOf), have = D.pool(units, S.kinds).length, count = Math.min(S.n, have);
    const left = S.set && !D.done(S.set) && S.set.cards.length - S.set.i;
    $('resume').hidden = !left; if (left) $('resume').innerHTML = `<span>You have ${plural(left, 'card')} left in your last set.</span><button data-go="resume">Carry on</button>`;
    $('missedBox').hidden = !S.missed.length || !!left; $('missedBox').innerHTML = `<span>You have ${plural(S.missed.length, 'card')} to go over from earlier sets.</span><button data-go="missed">Go over ${S.missed.length > 50 ? '50 of them' : S.missed.length > 1 ? 'them' : 'it'}</button>`;
    seg($('stages'), COURSES.map(v => { const n = units.filter(u => L.course(u) === v).length; return [v, `${v}${n ? ` <small>(${n})</small>` : ''}`]; }), v => v === S.course);
    $('units').innerHTML = L.groups(L.units.filter(u => L.course(u) === S.course)).map(([b, list]) =>
      `<div class="branch ${colour(list[0])}"><h3>${b}</h3><div class="chips">` + list.map(u => `<button data-v="${u.id}" aria-pressed="${S.units.includes(u.id)}">${u.title}</button>`).join('') + '</div></div>').join('');
    seg($('sizes'), D.SIZES.map(v => [v, v]), v => v === S.n);
    seg($('kinds'), Object.entries(L.KINDS), v => S.kinds.includes(v));
    $('summary').textContent = !units.length ? 'Choose at least one topic.' : `${plural(count, 'card')} from ${plural(units.length, 'topic')}.` + (have < S.n ? ' That’s all there are. Add a topic for more.' : '');
    $('start').disabled = !count; save();
  }
  // The buttons are redrawn after each choice, so put keyboard focus back on the same one.
  const onPick = (id, act) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; act(b.dataset.v); setup(); const same = $(id).querySelector(`[data-v="${b.dataset.v}"]`); if (same) same.focus(); });
  const toggle = (list, v) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];
  onPick('stages', v => { S.course = v; }); onPick('units', v => { S.units = toggle(S.units, v); }); onPick('sizes', v => { S.n = +v; });
  onPick('kinds', v => { const k = toggle(S.kinds, v); if (k.length) S.kinds = k; });
  const begin = set => { S.set = set; show('play'); card(); };
  const fresh = () => begin(D.make({ units: S.units.map(unitOf), n: S.n, kinds: S.kinds, seen: S.seen }));
  const oldMisses = () => begin(D.fromIds(S.missed.slice(0, 50)));
  $('start').addEventListener('click', fresh);
  $('resume').addEventListener('click', e => { if (e.target.dataset.go) begin(S.set); });
  $('missedBox').addEventListener('click', e => { if (e.target.dataset.go) oldMisses(); });

  // --- One card at a time ---
  let flipped = false;
  function card() {
    const s = S.set; if (!s.cards.length) { S.set = null; show('setup'); return setup(); } if (D.done(s)) return finish();
    const c = s.cards[s.i], u = unitOf(c.unit), tag = `<div class="tag">${L.course(u)} · ${u.title}</div>`;
    const answer = c.a.map(l => l.startsWith('<table') ? l : `<p>${l}</p>`).join('');
    $('card').className = colour(u);
    $('card').innerHTML = `<div class="flip deal"><div class="face front" tabindex="-1">${tag}<div class="text">${c.q}</div></div><div class="face back" tabindex="-1" aria-hidden="true">${tag}<div class="text"><div class="asked">${c.q}</div>${answer}</div></div></div>`;
    $('where').textContent = `${s.round > 1 ? 'Another look: ' : ''}${s.i + 1} of ${s.cards.length}`; $('bar').style.width = 100 * s.i / s.cards.length + '%';
    $('undo').style.visibility = s.i ? '' : 'hidden'; turn(false); save();
  }
  function turn(on) {
    flipped = on; const f = $('card').firstChild; f.classList.toggle('flipped', on);
    f.children[0].setAttribute('aria-hidden', on); f.children[1].setAttribute('aria-hidden', !on);
    $('ask').hidden = on; $('judge').hidden = !on; f.children[+on].focus({ preventScroll: true });
  }
  function judge(got) {
    if (!flipped || D.done(S.set)) return;
    const id = S.set.cards[S.set.i].id; S.missed = S.missed.filter(x => x !== id); if (!got) S.missed.push(id);
    S.seen = S.seen.filter(x => x !== id).concat(id).slice(-600); D.mark(S.set, got); card();
  }
  $('card').addEventListener('click', () => turn(!flipped)); $('reveal').addEventListener('click', () => turn(true));
  $('no').addEventListener('click', () => judge(false)); $('yes').addEventListener('click', () => judge(true));
  $('undo').addEventListener('click', () => { D.back(S.set); card(); }); $('skip').addEventListener('click', () => { D.skip(S.set); card(); });
  $('quit').addEventListener('click', () => { show('setup'); setup(); });
  document.addEventListener('keydown', e => {
    if ($('play').hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); turn(!flipped); }
    else if (e.key === '1') judge(false); else if (e.key === '2') judge(true);
  });

  // --- Finish screen ---
  function finish() {
    const s = S.set, miss = D.missed(s), got = s.cards.length - miss.length, units = [...new Set(miss.map(c => c.unit))].map(unitOf);
    $('end').innerHTML = `<h2 tabindex="-1">${miss.length ? `You got ${got} of ${s.cards.length} this time` : s.round > 1 ? 'You got all the ones you missed' : `You got all ${s.cards.length}`}</h2>` +
      (miss.length ? `<p>Going over the others now is what helps them stick. “Work it out” questions will have new numbers.</p>` : '<p>Come back in a day or two and try them again. Leaving a gap helps you remember for longer.</p>') +
      `<div class="acts">${miss.length ? `<button class="main" data-go="again">Go over the ${miss.length > 1 ? miss.length + ' I missed' : 'one I missed'}</button>` : ''}${S.units.length ? `<button class="${miss.length ? 'second' : 'main'}" data-go="fresh">New set</button>` : ''}<button class="second" data-go="topics">Choose topics</button></div>` +
      (miss.length ? `<div class="box"><h3>To go over</h3>${units.map(u => `<div class="missed ${colour(u)}"><b>${u.title}</b> <a href="${SITES[u.stage]}${u.page}" target="_blank" rel="noopener">Read the notes</a><ul>${miss.filter(c => c.unit === u.id).map(c => `<li>${c.q}</li>`).join('')}</ul></div>`).join('')}</div>` : '');
    show('end'); $('end').querySelector('h2').focus({ preventScroll: true }); save();
  }
  $('end').addEventListener('click', e => {
    const go = e.target.dataset.go; if (go === 'again') begin(D.again(S.set)); else if (go === 'fresh') fresh(); else if (go === 'topics') { S.set = null; show('setup'); setup(); }
  });

  // Teacher links: ?units=s4-cells,s4-density&n=20
  let q = new URLSearchParams(''); try { q = new URLSearchParams(location.search); } catch (e) { /* preview */ }
  const asked = (q.get('units') || '').split(',').filter(unitOf);
  if (asked.length) { S.units = asked; S.course = L.course(unitOf(asked[0])); } if (D.SIZES.includes(+q.get('n'))) S.n = +q.get('n');
  setup();
})();
