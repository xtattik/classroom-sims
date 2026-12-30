// Lab Setup Builder: the page. Dragging, the details panel, saving and exporting.
(function () {
  const K = window.LabKit, M = window.LabModel, D = window.LabDraw, S = window.LabSetups, $ = id => document.getElementById(id), esc = D.esc;
  const q = new URLSearchParams(location.search), KEY = 'lab-setup-builder';
  let s = M.fresh(), sel = null, view = { x: 0, y: 190, k: 1 }, past = [], future = [], is3d = false, panel = 'home', guide = -1;
  const paper = $('paper'), opts = () => ({ mode: $('mode').value, colour: $('colour').checked });
  const selItem = () => typeof sel === 'number' ? M.byId(s, sel) || s.links.find(l => l.id === sel) : null;
  const isLink = o => o && K.LINKS[o.t];

  // --- Saving as you go, undo -------------------------------------------------
  let last = JSON.stringify(s);
  function commit() { const now = JSON.stringify(s); if (now !== last) { past.push(last); if (past.length > 80) past.shift(); future = []; last = now; try { localStorage.setItem(KEY, now); } catch (e) { /* private window */ } } refresh(); }
  function restore(json) { s = JSON.parse(json); last = json; sel = null; $('title').value = s.title || ''; try { localStorage.setItem(KEY, json); } catch (e) { /* fine */ } refresh(); details(); }
  function undo() { if (past.length) { future.push(last); restore(past.pop()); } }
  function redo() { if (future.length) { past.push(last); restore(future.pop()); } }
  function load(n, fit) { past.push(last); future = []; restore(JSON.stringify(n)); if (fit !== false) fitView(); if (is3d) draw3(true); }
  // Setups can arrive from a file or a link, so keep only what the builder knows about.
  function clean(o) {
    const n = M.fresh(), num = (v, d) => Number.isFinite(+v) ? Math.max(-5000, Math.min(5000, +v)) : d, str = (v, l) => typeof v === 'string' ? v.slice(0, l || 90) : undefined, pair = v => Array.isArray(v) && v.length === 2 ? [num(v[0], 0), num(v[1], 0)] : undefined;
    if (!o || !Array.isArray(o.items)) throw new Error('not a setup');
    n.title = str(o.title) || '';
    o.items.slice(0, 300).forEach(i => { const d = Object.prototype.hasOwnProperty.call(K.KIT, i.t) && K.KIT[i.t]; if (!d) return; const p = {}; const ip = i.p || {};
      ['vol', 'vol2', 'r', 'reach', 'jr', 'span', 'angle', 'masses', 'stretch', 'push', 'uliq'].forEach(k => { if (ip[k] !== undefined) p[k] = num(ip[k], 0); }); ['paper', 'lid', 'lit', 'closed'].forEach(k => { if (typeof ip[k] === 'boolean') p[k] = ip[k]; });
      ['ln', 'ln2', 'sn', 'read', 'note'].forEach(k => { if (typeof ip[k] === 'string') p[k] = str(ip[k]); }); ['lc', 'lc2', 'sc'].forEach(k => { if (D.COLOURS[ip[k]]) p[k] = ip[k]; });
      if (['powder', 'lumps'].includes(ip.sol)) p.sol = ip.sol; if (['small', 'medium', 'large'].includes(ip.amt)) p.amt = ip.amt; if (Object.prototype.hasOwnProperty.call(K.FLAMES, ip.flame)) p.flame = ip.flame;
      if (p.masses) p.masses = Math.max(0, Math.min(10, Math.round(p.masses)));
      const it = { id: +i.id | 0, t: i.t, v: d.v ? Math.max(0, Math.min(d.v.length - 1, i.v | 0)) : 0, x: num(i.x, 0), y: num(i.y, 0), z: num(i.z, 0), rot: num(i.rot, 0), flip: !!i.flip, on: i.on ? +i.on | 0 : null, lab: !!i.lab, p };
      if (i.auto) it.auto = true; if (i.auto2) it.auto2 = true; if (str(i.name)) it.name = str(i.name); ['lp', 'lpl', 'lps', 'lpm', 'lpp'].forEach(k => { if (pair(i[k])) it[k] = pair(i[k]); }); n.items.push(it); });
    (Array.isArray(o.links) ? o.links : []).slice(0, 100).forEach(l => { if (!Object.prototype.hasOwnProperty.call(K.LINKS, l.t)) return; const end = e => { e = e || {}; const it = n.items.find(i => i.id === e.it); return it && K.geom(it).ports[e.port] ? { it: it.id, port: e.port } : { x: num(e.x, 0), y: num(e.y, 0) }; }; const k = { id: +l.id | 0, t: l.t, lab: !!l.lab, a: end(l.a), b: end(l.b) }; if (['red', 'black', 'blue', 'green'].includes(l.c)) k.c = l.c; if (str(l.name)) k.name = str(l.name); if (pair(l.lp)) k.lp = pair(l.lp); n.links.push(k); });
    // Break any loop in what rests on what.
    n.items.forEach(i => { const seen = new Set([i.id]); let o2 = i; while (o2 && o2.on) { const p = M.byId(n, o2.on); if (!p || seen.has(p.id)) { o2.on = null; break; } seen.add(p.id); o2 = p; } });
    n.next = Math.max(0, ...n.items.map(i => i.id), ...n.links.map(l => l.id)) + 1; return n;
  }

  // --- Drawing -------------------------------------------------------------------
  const W = () => paper.clientWidth || 700, H = () => paper.clientHeight || 500;
  let lastDraw = null;
  const canReach = o => (K.KIT[o.t].ctl || []).includes('reach'), armLength = o => Math.round(o.p.reach || 110);
  function draw(ghost) {
    const w = W() / view.k, h = H() / view.k; paper.setAttribute('viewBox', `${view.x - w / 2} ${-view.y - h / 2} ${w} ${h}`);
    const sw = 1.7 / view.k, d = lastDraw = D.diagram(s, Object.assign(opts(), { scale: view.k, live: true }));
    let extra = ''; const o = selItem();
    if (o && !isLink(o)) { const b = M.bounds(o), p = 7 / view.k; extra += `<rect x="${b[0] - p}" y="${-b[3] - p}" width="${b[2] - b[0] + 2 * p}" height="${b[3] - b[1] + 2 * p}" rx="${p}" fill="none" stroke="#e07b00" stroke-width="${1.6 / view.k}" stroke-dasharray="${5 / view.k} ${4 / view.k}" pointer-events="none"/>`; }
    if (o && !isLink(o) && canReach(o)) { const g = K.geom(o), h = M.toWorld(o, g.box[2] + 12 / view.k, 0), a = 11 / view.k, v = M.toWorld(o, g.box[2] + 13 / view.k, 0), n = 5 / view.k, X = h[0], Y = -h[1];
      extra += `<g data-reach style="cursor:ew-resize"><title>Drag to change the length of the arm</title><circle cx="${X}" cy="${Y}" r="${a}" fill="#fff" stroke="#e07b00" stroke-width="${2 / view.k}"/><path transform="translate(${X} ${Y}) rotate(${Math.atan2(h[1] - v[1], v[0] - h[0]) * 180 / Math.PI})" d="M${-n * 1.3} 0H${n * 1.3}M${-n * 0.6} ${-n * 0.7}L${-n * 1.3} 0L${-n * 0.6} ${n * 0.7}M${n * 0.6} ${-n * 0.7}L${n * 1.3} 0L${n * 0.6} ${n * 0.7}" fill="none" stroke="#b35f00" stroke-width="${2 / view.k}"/></g>`; }
    if (o && isLink(o)) { M.allPorts(s, o.t).forEach(p => { extra += `<circle cx="${p.x}" cy="${-p.y}" r="${5 / view.k}" fill="none" stroke="#1976d2" stroke-width="${1.5 / view.k}" pointer-events="none"/>`; }); ['a', 'b'].forEach(e => { const p = M.endPoint(s, o, e); extra += `<circle data-end="${e}" cx="${p[0]}" cy="${-p[1]}" r="${9 / view.k}" fill="#e07b00" fill-opacity=".45" stroke="#e07b00" stroke-width="${2 / view.k}" style="cursor:move"/>`; }); }
    paper.innerHTML = ($('bench').checked ? (s.items.length ? D.bench(d.core[0] - 12, d.core[2] + 12, sw) : D.bench(-20000, 20000, sw)) : '') + d.svg + (ghost ? `<g opacity=".35" pointer-events="none">${ghost}</g>` : '') + extra;
    $('empty').hidden = !!(s.items.length + s.links.length);
  }
  function draw3(reset) { window.Lab3D.show(s, { mode: $('mode').value, overlay: $('over'), sel: typeof sel === 'number' ? sel : null, reset, onPick: id => { sel = id; panel = 'home'; details(); draw3(); } }); }
  let queued = false;
  function refresh() { $('undo').disabled = !past.length; $('redo').disabled = !future.length; if (is3d) { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; if (is3d) draw3(); }); } } else draw(); checkGuide(); hints(); }
  function fitView() {
    const b = M.allBounds(s) || [-250, 0, 250, 380]; let k = 1;
    // Labels keep their size on screen, so the room they need depends on the zoom. A few passes settle it.
    let box = [b[0], -b[3], b[2], -b[1]];
    for (let i = 0; i < 12; i++) { k = Math.min(2.4, (W() - 40) / Math.max(120, box[2] - box[0]), (H() - 60) / Math.max(160, box[3] - box[1])); if (!s.items.length) break; const d = D.diagram(s, Object.assign(opts(), { scale: k })); box = [d.box[0], d.box[1], d.box[2], Math.max(4, d.box[3])]; }
    view.k = k; view.x = (box[0] + box[2]) / 2; view.y = -(box[1] + box[3]) / 2; if (!is3d) draw();
  }
  function zoom(f, px, py) { const r = paper.getBoundingClientRect(), cx = px === undefined ? r.width / 2 : px, cy = py === undefined ? r.height / 2 : py, X = view.x + (cx - W() / 2) / view.k, Y = view.y - (cy - H() / 2) / view.k; view.k = Math.max(0.2, Math.min(8, view.k * f)); view.x = X - (cx - W() / 2) / view.k; view.y = Y + (cy - H() / 2) / view.k; draw(); }
  const world = e => { const r = paper.getBoundingClientRect(); return [view.x + (e.clientX - r.left - W() / 2) / view.k, view.y - (e.clientY - r.top - H() / 2) / view.k]; };

  // --- Adding equipment ------------------------------------------------------------
  // Clicking puts an item in the most sensible free place. Dragging lets the student choose.
  const FITS = { gauze: ['tripod', 'ring'], pipeclay: ['tripod'], bunsen: ['heatmat'], spirit: ['heatmat'], tripod: ['heatmat'], beaker: ['gauze'], conical: ['gauze'], basin: ['pipeclay', 'gauze'], crucible: ['pipeclay'], clamp: ['stand'], ring: ['stand'], testtube: ['rack'], trolley: ['ramp', 'track'], round: ['clamp'],
    funnel: ['ring', 'conical', 'beaker'], thermometer: ['bung1', 'beaker', 'foamcup', 'conical', 'testtube'], stirrer: ['beaker', 'conical'], electrode: ['beaker', 'utube'], bung: ['stillhead', 'conical', 'round', 'testtube'], stillhead: ['round', 'conical'], burette: ['clamp'], probe: ['beaker', 'foamcup'], spring: ['clamp'], newton: ['clamp'], pulley: ['clamp'], carrier: ['spring', 'newton'], weighboat: ['balance'], watchglass: ['balance', 'beaker'], mass: ['trolley'], sepfunnel: ['ring'], saltbridge: ['beaker'], pipette: ['beaker'] };
  function addAt(t, v, extra) {
    const names = FITS[t] || [], b = M.allBounds(s);
    let host = null;
    const free = h => !s.items.some(i => i.on === h.id && (i.t === t || !['thermometer', 'stirrer', 'electrode', 'bung', 'funnel', 'bunsen', 'tripod', 'spirit', 'clamp', 'ring'].includes(t))) || ['stand', 'rack'].includes(h.t) || (t === 'electrode' && s.items.filter(i => i.on === h.id && i.t === 'electrode').length < 2);
    names.some(n => (host = s.items.find(i => (n === 'bung1' ? i.t === 'bung' && i.v === 1 : i.t === n) && free(i))));
    const it = M.add(s, t, v, 0, 0, extra);
    if (isLink(it)) { const y = b ? Math.max(60, (b[1] + b[3]) / 2) : 100, x = b ? b[2] + 130 : 0; it.a = { x: x - 90, y }; it.b = { x: x + 90, y }; if (t === 'tube') joinTube(it); }
    else if (host) { const g = K.geom(host), me = K.geom(it), B = M.bounds(host);
      if (g.jaw) { const w = M.toWorld(host, g.jaw[0], g.jaw[1]); it.x = w[0]; it.y = me.hang ? w[1] - 8 - me.hang[1] : w[1] - (me.grip ? (me.grip[0] + me.grip[1]) / 2 : 0); }
      else if (t === 'saltbridge') { const bk = s.items.filter(i => i.t === 'beaker'); it.x = bk.length > 1 ? (bk[0].x + bk[1].x) / 2 : host.x; it.y = B[3]; }
      else if (host.t === 'stand') { it.x = host.x; it.y = 220 + 110 * s.items.filter(i => i.on === host.id).length; if (b && host.x > (b[0] + b[2]) / 2 + 40) it.flip = true; }
      else if (g.hooks.length && me.hang) { const w = M.toWorld(host, ...g.hooks[0]); it.x = w[0]; it.y = w[1] - me.hang[1]; }
      else if (host.t === 'rack') { const m = g.mouths.find(m => !s.items.some(i => i.on === host.id && Math.abs(i.x - host.x - m.x) < 5)) || g.mouths[0]; it.x = host.x + m.x; it.y = host.y + 14; }
      else if (g.arm === undefined && t === 'electrode') { it.x = host.x + (s.items.some(i => i.on === host.id) ? 1 : -1) * K.geom(host).rmax * 0.5; it.y = host.y + 14; }
      else if (['thermometer', 'probe', 'stirrer', 'pipette'].includes(t)) { const m = g.mouths[0]; it.x = host.x + m.x; it.y = host.t === 'bung' ? host.y - 60 : host.y + (m.floor || 0) + 12; }
      else if (host.t === 'ramp') { it.x = host.x; it.y = B[3]; }
      else if (g.mouths.length) { it.x = host.x + g.mouths[0].x * (host.flip ? -1 : 1); it.y = host.y + g.mouths[0].y + (KPLUG(t) ? 0 : 4); }
      else { it.x = g.surf[0] && host.t === 'ring' ? M.toWorld(host, (g.surf[0][0] + g.surf[0][1]) / 2, 0)[0] : host.x; it.y = B[1] + (g.surf[0] ? g.surf[0][2] : 0) + 5; }
      M.settle(s, it); }
    else { const g = K.geom(it); it.x = b ? b[2] + 26 - g.box[0] : 0; it.y = K.KIT[t].sit === false ? Math.max(0, -g.box[1]) + (['clamp', 'ring', 'pulley', 'spring', 'newton', 'heat', 'note'].includes(t) ? 160 : 12) : 0; if (K.KIT[t].sit !== false || K.KIT[t].plug) { const y = it.y; M.settle(s, it); if (y > it.y + 100) it.y = y; } }
    sel = it.id; panel = 'home';
    const v2 = isLink(it) ? M.allBounds(s) : M.bounds(it), w = W() / view.k / 2, h = H() / view.k / 2; if (s.items.length < 2 || v2[0] < view.x - w || v2[2] > view.x + w || v2[3] > view.y + h || v2[1] < view.y - h) fitView();
    commit(); details();
  }
  const KPLUG = t => K.KIT[t].plug;
  // New tubing goes to the Bunsen's gas inlet, or between a delivery tube and whatever is waiting for it.
  function joinTube(l) {
    const used = (i, p) => s.links.some(k => k !== l && [k.a, k.b].some(e => e.it === i && e.port === p)), free = M.allPorts(s, 'tube').filter(p => !used(p.it, p.port)), kind = p => M.byId(s, p.it).t;
    const from = free.find(p => kind(p) === 'bung'), to = free.find(p => ['delivery', 'gassyringe'].includes(kind(p))), gas = free.find(p => kind(p) === 'bunsen');
    if (from && to) { l.a = { it: from.it, port: from.port }; l.b = { it: to.it, port: to.port }; } else if (gas) { l.a = { it: gas.it, port: gas.port }; l.b = { x: gas.x - 160, y: 6 }; }
  }

  // --- Pointer work --------------------------------------------------------------------
  let act = null; const touches = new Map(); let pinch = null;
  function grab(it, p) { const all = [it].concat(M.kids(s, it.id)); act = { kind: 'item', it, p, from: all.map(i => [i, i.x, i.y]), rot: it.rot, moved: false }; }
  paper.addEventListener('pointerdown', e => {
    touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2) { if (act && act.kind === 'item') act.from.forEach(f => { f[0].x = f[1]; f[0].y = f[2]; }); act = null; const [a, b] = [...touches.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); draw(); return; }
    paper.focus({ preventScroll: true }); try { paper.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    const p = world(e), el = e.target, end = el.closest('[data-end]'), it = el.closest('[data-id]'), ln = el.closest('[data-link]'), tag = el.closest('[data-tag]');
    if (el.closest('[data-reach]')) { const o = selItem(); act = { kind: 'reach', it: o, p, from: o.p.reach || 110 }; }
    else if (end) act = { kind: 'end', l: selItem(), e: end.dataset.end, moved: false };
    else if (tag) { const t = lastDraw.labels.find(k => k.key === tag.dataset.tag); if (t) { sel = t.it.id; act = { kind: 'tag', t, p, from: [t.x, -t.y] }; } }
    else if (it) { sel = +it.dataset.id; panel = 'home'; grab(M.byId(s, sel), p); }
    else if (ln) { sel = +ln.dataset.link; panel = 'home'; const l = selItem(); act = { kind: 'link', l, p, a: Object.assign({}, l.a), b: Object.assign({}, l.b) }; }
    else { sel = null; act = { kind: 'pan', c: [e.clientX, e.clientY], v: Object.assign({}, view) }; }
    draw(); details();
  });
  paper.addEventListener('pointermove', e => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2 && pinch) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = paper.getBoundingClientRect(); zoom(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; return; }
    if (act && act.kind !== 'new') drag(e);
  });
  function drag(e) {
    const p = world(e);
    if (act.kind === 'pan') { view.x = act.v.x - (e.clientX - act.c[0]) / view.k; view.y = act.v.y + (e.clientY - act.c[1]) / view.k; draw(); return; }
    const dx = act.p ? p[0] - act.p[0] : 0, dy = act.p ? p[1] - act.p[1] : 0;
    if (!act.moved && act.p && Math.hypot(dx, dy) * view.k < 4) return; act.moved = true;
    if (act.kind === 'item') { act.from.forEach(f => { f[0].x = f[1] + dx; f[0].y = f[2] + dy; }); draw($('snap').checked ? ghostOf(act.it) : ''); }
    else if (act.kind === 'reach') { const o = act.it, a = M.toWorld(o, 0, 0), b = M.toWorld(o, 1, 0); M.setReach(s, o, act.from + dx * (b[0] - a[0]) + dy * (b[1] - a[1])); const r = $('props').querySelector('[data-k=reach]'); if (r) { r.value = armLength(o); $('props').querySelector('[data-out=reach]').textContent = armLength(o) + ' mm'; } draw(); }
    else if (act.kind === 'tag') { const t = act.t, key = t.key[0] === 'k' ? 'lp' : 'lp' + t.key.replace(/^\d+/, ''); const X = act.from[0] + dx, Y = act.from[1] + dy; t.it[key] = t.it.x === undefined ? [X, Y] : [X - t.it.x, Y - t.it.y]; draw(); }
    else if (act.kind === 'end') { M.snapEnd(s, act.l, act.e, p[0], p[1], 20 / view.k + 8); draw(); }
    else if (act.kind === 'link') { ['a', 'b'].forEach(k => { const o = act[k]; if (o.it === undefined) act.l[k] = { x: o.x + dx, y: o.y + dy }; }); draw(); }
  }
  // A faint picture of where the item will settle.
  function ghostOf(it) { const c = JSON.parse(JSON.stringify(s)), g = M.byId(c, it.id); M.settle(c, g); if (Math.hypot(g.x - it.x, g.y - it.y) < 3) return ''; return [g].concat(M.kids(c, g.id)).map(i => D.item(c, i, { sw: 1.7 / view.k, scale: view.k })).join(''); }
  function drop(e) {
    touches.delete(e.pointerId); if (touches.size < 2) pinch = null;
    const a = act; act = null; if (!a) return;
    if (a.kind === 'item' && a.moved) { if ($('snap').checked) { const was = a.it.on; a.it.on = null; M.settle(s, a.it); if (a.it.on !== was) a.it.lp = undefined; } else a.it.on = null; }
    if (a.kind === 'reach' && a.moved && $('snap').checked) M.settle(s, a.it, 14);
    if (a.kind !== 'pan') { commit(); details(); }
  }
  paper.addEventListener('pointerup', drop); paper.addEventListener('pointercancel', drop);
  paper.addEventListener('wheel', e => { e.preventDefault(); const r = paper.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox' && document.activeElement.type !== 'range'; if (typing) return;
    const ctrl = e.ctrlKey || e.metaKey, o = selItem();
    if (ctrl && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (ctrl && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(); }
    else if (ctrl && e.key.toLowerCase() === 'd' && o) { e.preventDefault(); duplicate(o); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && o) { e.preventDefault(); del(o); }
    else if (e.key === 'Escape') { sel = null; refresh(); details(); }
    else if (/^Arrow/.test(e.key) && o && !isLink(o) && document.activeElement === paper) { e.preventDefault(); const n = e.shiftKey ? 10 : 2; M.moveBy(s, o, (e.key === 'ArrowRight') * n - (e.key === 'ArrowLeft') * n, (e.key === 'ArrowUp') * n - (e.key === 'ArrowDown') * n); commit(); }
  });
  function del(o) { const orphans = s.items.filter(i => i.on === o.id); M.remove(s, o.id); if ($('snap').checked) orphans.forEach(i => M.settle(s, i)); sel = null; commit(); details(); }
  function duplicate(o) { if (isLink(o)) return; const c = Object.assign(JSON.parse(JSON.stringify(o)), { id: s.next++, on: null, lab: false }), b = M.bounds(o); c.x += b[2] - b[0] + 14; s.items.push(c); if ($('snap').checked && K.KIT[c.t].sit !== false) M.settle(s, c); sel = c.id; commit(); details(); }

  // --- The cupboard -----------------------------------------------------------------------
  const CROP = { burette: [-34, 0, 34, 130], pipette: [-34, 140, 34, 275], thermometer: [-24, -4, 24, 82], stirrer: [-20, -4, 20, 66], probe: [-34, 90, 34, 196], condenser: [-40, 30, 40, 150] };   // long thin things: show the telling part
  function thumb(t) {
    if (K.LINKS[t]) { const c = { tube: '#e9a27f', wire: '#d32f2f', string: '#111' }[t], w = { tube: 9, wire: 3, string: 1.6 }[t], d = t === 'string' ? 'M8 42L52 8' : 'M6 14C30 60 30 -14 54 36'; return `<svg viewBox="0 0 60 50"><path d="${d}" fill="none" stroke="#111" stroke-width="${w + (t === 'tube' ? 2 : 0)}"/>${t === 'tube' ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w - 1}"/>` : ''}</svg>`; }
    const k = K.KIT[t], it = { id: 0, t, v: k.d || 0, x: 0, y: 0, rot: 0, z: 0, p: t === 'stand' ? {} : t === 'note' ? { note: 'Text' } : {} }, g = K.geom(it), b = (CROP[t] || g.box).slice(); if (t === 'bunsen') b[3] += 80; if (t === 'note') return '<svg viewBox="0 0 60 50"><text x="30" y="30" text-anchor="middle" font-size="16" font-weight="600">Text</text></svg>';
    const w = b[2] - b[0], h = b[3] - b[1], z = Math.max(w / 56, h / 46); return `<svg viewBox="${(b[0] + b[2]) / 2 - 30 * z} ${-(b[1] + b[3]) / 2 - 25 * z} ${60 * z} ${50 * z}">${D.item(null, it, { sw: 1.2 * z, scale: 1 / z })}</svg>`;
  }
  const list = Object.keys(K.KIT).map(t => ({ t, n: K.KIT[t].title || K.KIT[t].n, cat: K.KIT[t].cat, w: K.KIT[t].words || '' })).concat(Object.keys(K.LINKS).map(t => ({ t, n: K.LINKS[t].n, cat: K.LINKS[t].cat, w: 'hose lead cable cord' })));
  list.forEach(i => { i.svg = thumb(i.t); });
  function shelves() { const f = $('find').value.trim().toLowerCase(); $('shelves').innerHTML = K.CATS.map(c => { const L = list.filter(i => i.cat === c && (!f || (i.n + ' ' + i.w + ' ' + c).toLowerCase().includes(f))); return L.length ? `<h2>${c}</h2><div class="shelf">${L.map(i => `<button type="button" data-t="${i.t}">${i.svg}<span>${esc(i.n)}</span></button>`).join('')}</div>` : ''; }).join('') || '<p class="muted small">Nothing by that name. Try a shorter word, or use a text note.</p>'; }
  let pick = null;
  $('shelves').addEventListener('pointerdown', e => { const b = e.target.closest('[data-t]'); if (b && !is3d) pick = { t: b.dataset.t, x: e.clientX, y: e.clientY, live: false }; });
  window.addEventListener('pointermove', e => { if (!pick) return; if (!pick.live) { if (e.pointerType === 'touch' ? Math.abs(e.clientX - pick.x) < 14 : Math.hypot(e.clientX - pick.x, e.clientY - pick.y) < 8) return; if (K.LINKS[pick.t]) return; const p = world(e), it = M.add(s, pick.t, null, p[0], p[1]), b = K.geom(it).box; it.x -= (b[0] + b[2]) / 2; it.y -= (b[1] + b[3]) / 2; sel = it.id; pick.live = true; pick.skip = true; grab(it, p); act.kind = 'item'; act.moved = true; }
    drag(e); });
  window.addEventListener('pointerup', e => { if (!pick) return; const p = pick; if (p.live) { const r = paper.getBoundingClientRect(), inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; if (inside) { panel = 'home'; drop(e); noClick = Date.now(); } else { M.remove(s, act.it.id); act = null; sel = null; refresh(); details(); } } pick = null; });
  window.addEventListener('pointercancel', () => { if (pick && pick.live && act) { M.remove(s, act.it.id); act = null; sel = null; refresh(); } pick = null; });
  let noClick = 0;
  $('shelves').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b && Date.now() - noClick > 300) addAt(b.dataset.t); });
  $('find').addEventListener('input', shelves);

  // --- Details panel ----------------------------------------------------------------------------
  const colourPick = (k, v, d) => `<select data-k="${k}">${Object.keys(D.COLOURS).map(c => `<option value="${c}"${(v || d) === c ? ' selected' : ''}>${D.COLOURS[c][0]}</option>`).join('')}</select>`;
  function details() {
    const o = selItem(), P = $('props');
    if (panel === 'file') return filePanel(P); if (panel === 'guide') return guidePanel(P);
    if (!o) return homePanel(P);
    const p = o.p || {}, h = [];
    h.push(`<h2>${esc(isLink(o) ? K.LINKS[o.t].n : K.defaultName(o))}</h2>`);
    if (isLink(o)) {
      h.push('<p class="small muted">Drag the orange ends. They join to the blue circles.</p>');
      if (o.t === 'wire') h.push(`<label class="f">Colour</label><select data-l="c">${['red', 'black', 'blue', 'green'].map(c => `<option${o.c === c ? ' selected' : ''}>${c}</option>`).join('')}</select>`);
    } else {
      const d = K.KIT[o.t], g = K.geom(o), c = d.ctl || [];
      if (d.v) h.push(`<label class="f">${['bung', 'electrode', 'pipette'].includes(o.t) ? 'Kind' : 'Size'}</label><select data-v>${d.v.map((n, i) => `<option value="${i}"${i === o.v ? ' selected' : ''}>${n}</option>`).join('')}</select>`);
      if (c.includes('note')) h.push(`<label class="f">Text</label><input type="text" data-k="note" maxlength="90" value="${esc(p.note || 'Your text')}">`);
      if (c.includes('flame')) h.push(`<label class="f">Flame</label><select data-k="flame">${Object.keys(K.FLAMES).map(k => `<option value="${k}"${(p.flame || 'blue') === k ? ' selected' : ''}>${K.FLAMES[k]}</option>`).join('')}</select>`);
      if (c.includes('read')) h.push(`<label class="f">Reading shown</label><input type="text" data-k="read" maxlength="12" value="${esc(p.read || d.read0)}">`);
      if (canReach(o)) { const lim = M.reachLimits(o); h.push(`<label class="f">Arm length: <span data-out="reach">${armLength(o)} mm</span></label><input type="range" data-k="reach" data-u=" mm" aria-label="Arm length" min="${lim[0]}" max="${lim[1]}" value="${armLength(o)}">${is3d ? '' : '<p class="small muted">Or drag the orange arrows at the end of the arm.</p>'}`); }
      [['angle', 'Angle', 0, 45, 20, '°'], ['masses', 'Slotted masses (50 g each)', 0, 9, 3, ''], ['stretch', 'Stretch', 0, 100, 40, ''], ['push', 'Gas in the syringe', 0, 100, 30, ' mL'], ['uliq', 'Liquid', 0, 100, 90, '%']].forEach(r => { if (c.includes(r[0])) h.push(`<label class="f">${r[1]}: <span data-out="${r[0]}">${p[r[0]] === undefined ? r[4] : p[r[0]]}${r[5]}</span></label><input type="range" data-k="${r[0]}" data-u="${r[5]}" min="${r[2]}" max="${r[3]}" value="${p[r[0]] === undefined ? r[4] : p[r[0]]}">`); });
      [['lid', 'Lid', o.t === 'foamcup'], ['paper', 'Filter paper', true], ['lit', o.t === 'globe' ? 'Glowing' : 'Lit', o.t !== 'globe'], ['closed', 'Closed', true]].forEach(r => { if (c.includes(r[0])) h.push(`<label class="f"><input type="checkbox" data-b="${r[0]}"${(p[r[0]] === undefined ? r[2] : p[r[0]]) ? ' checked' : ''}> ${r[1]}</label>`); });
      if (c.includes('liq') || c.includes('uliq') || o.t === 'spirit') { const cap = g.nominal || g.cap, step = cap <= 10 ? 0.5 : cap <= 60 ? 1 : cap <= 300 ? 5 : 25;
        h.push(`<fieldset><legend>Liquid</legend>${c.includes('liq') ? `<label class="f">Volume: <span data-out="vol">${M.volume(o)} mL</span></label><input type="range" data-k="vol" data-u=" mL" min="0" max="${cap}" step="${step}" value="${M.volume(o)}">` : ''}<label class="f">Name on the label</label><input type="text" data-k="ln" maxlength="60" placeholder="e.g. Water" value="${esc(p.ln || '')}"><label class="f">Colour</label>${colourPick('lc', p.lc, 'clear')}
        ${c.includes('liq2') ? `<label class="f">Lower layer: <span data-out="vol2">${p.vol2 || 0} mL</span></label><input type="range" data-k="vol2" data-u=" mL" min="0" max="${cap}" step="5" value="${p.vol2 || 0}"><label class="f">Lower layer name</label><input type="text" data-k="ln2" maxlength="60" placeholder="e.g. Water" value="${esc(p.ln2 || '')}"><label class="f">Lower layer colour</label>${colourPick('lc2', p.lc2, 'blue')}` : ''}</fieldset>`); }
      if (c.includes('sol')) h.push(`<fieldset><legend>Solid</legend><div class="two"><div><label class="f">Kind</label><select data-k="sol">${[['none', 'None'], ['powder', 'Powder'], ['lumps', 'Lumps']].map(k => `<option value="${k[0]}"${(p.sol || 'none') === k[0] ? ' selected' : ''}>${k[1]}</option>`).join('')}</select></div><div><label class="f">Amount</label><select data-k="amt">${['small', 'medium', 'large'].map(k => `<option${(p.amt || 'small') === k ? ' selected' : ''}>${k}</option>`).join('')}</select></div></div><label class="f">Name on the label</label><input type="text" data-k="sn" maxlength="60" placeholder="e.g. Copper carbonate" value="${esc(p.sn || '')}"><label class="f">Colour</label>${colourPick('sc', p.sc, 'white')}</fieldset>`);
      if (c.includes('pile')) h.push(`<label class="f">Colour</label>${colourPick('sc', p.sc, 'white')}`);
    }
    if (isLink(o) || !K.KIT[o.t].nolabel) h.push(`<label class="f"><input type="checkbox" data-lab${o.lab ? ' checked' : ''}> Label it</label><input type="text" data-name maxlength="80" aria-label="Label" placeholder="${esc(K.defaultName(o))}" value="${esc(o.name || '')}">`);
    if (['lp', 'lpl', 'lps', 'lpm', 'lpp'].some(k => o[k])) h.push('<div class="row"><button class="btn ghost" type="button" data-do="tidy">Put labels back</button></div>');
    if (!isLink(o)) {
      if (!is3d) h.push(`<label class="f">Turn: <span data-out="rot">${Math.round(o.rot || 0)}°</span></label><input type="range" data-rot min="-180" max="180" step="5" value="${Math.round(o.rot || 0)}">`);
      h.push(`<label class="f">Front to back (3D)</label><div class="two"><button class="btn ghost" type="button" data-do="back">Move back</button><button class="btn ghost" type="button" data-do="fwd">Move forward</button></div>`);
      h.push('<div class="row"><button class="btn ghost" type="button" data-do="flip">Flip</button><button class="btn ghost" type="button" data-do="dup">Copy</button><button class="btn ghost danger" type="button" data-do="del">Delete</button></div>');
    } else h.push('<div class="row"><button class="btn ghost danger" type="button" data-do="del">Delete</button></div>');
    h.push('<div id="tips"></div>'); P.innerHTML = h.join(''); hints();
  }
  function homePanel(P) {
    P.innerHTML = `<h2>Your setup</h2><p class="small">${s.items.length ? 'Click a piece of equipment to change its size, contents or label.' : 'Start with an empty bench, or open a ready-made setup and change it.'}</p>
      <label class="f">Ready-made setups</label><select id="ready"><option value="">Choose one…</option>${Object.keys(S).map(k => `<option value="${k}">${esc(S[k][0])} (${S[k][1]})</option>`).join('')}</select>
      <div id="tips"></div><h3>Rules for scientific diagrams</h3><ul><li>Draw the equipment from the side, as flat outlines with no shading.</li><li>Leave the tops of open containers open.</li><li>Use ruled label lines that touch the part they name. They have no arrowheads and don’t cross.</li><li>Give the diagram a title.</li></ul><p class="small muted">This page follows these rules for you. Turn on Labels: Blank lines to test yourself.</p>
      ${s.items.length ? '<div class="row"><button class="btn ghost danger" type="button" data-do="clear">Clear the bench</button></div>' : ''}`; hints();
  }
  function hints() { const el = $('tips'); if (!el) return; const L = M.checks(s), o = selItem(), show = (o ? L.filter(t => t.id === o.id) : L).slice(0, 4); el.innerHTML = show.length ? `<h3>${o ? 'Check this' : 'Check your setup'}</h3><ul>${show.map(t => `<li>${t.id && !o ? `<button type="button" class="linkish" data-go="${t.id}">${esc(t.text)}</button>` : esc(t.text)}</li>`).join('')}</ul>` : !o && s.items.length > 2 ? '<p class="fb good">No problems found with this setup. Your teacher’s risk assessment still comes first.</p>' : ''; }

  $('props').addEventListener('input', e => {
    const el = e.target, o = selItem(); if (!o || el.id) return; const p = o.p || (o.p = {});
    if (el.dataset.k) { const k = el.dataset.k; if (k === 'reach') M.setReach(s, o, +el.value); else p[k] = el.type === 'range' ? +el.value : el.value; const out = $('props').querySelector(`[data-out="${k}"]`); if (out) out.textContent = el.value + (el.dataset.u || ''); if (['stretch', 'angle'].includes(k)) resettle(o, null); }
    else if (el.dataset.b) { const old = K.geom(o).box[3]; p[el.dataset.b] = el.checked; resettle(o, old); }
    else if ('rot' in el.dataset) { M.turn(o, +el.value); o.auto = o.auto2 = false; $('props').querySelector('[data-out=rot]').textContent = el.value + '°'; }
    else if ('name' in el.dataset) { o.name = el.value || undefined; if (el.value) { o.lab = true; $('props').querySelector('[data-lab]').checked = true; } }
    else if ('lab' in el.dataset) o.lab = el.checked;
    else if (el.dataset.l) o[el.dataset.l] = el.value;
    else if ('v' in el.dataset) { const old = K.geom(o).box[3]; o.v = +el.value; if (p.vol) p.vol = Math.min(p.vol, K.geom(o).cap); if ($('snap').checked) M.settle(s, o); resettle(o, old); }
    refresh();
  });
  // When a support changes size, whatever stands in or on it moves to suit.
  function resettle(o, old) { if (!$('snap').checked) return; const top = K.geom(o).box[3], half = old === null ? 0 : old / 2; s.items.filter(i => i.on === o.id).forEach(i => { if (old !== null && i.y - o.y > half) M.moveBy(s, i, 0, top - old); else if (o.t === 'ramp') M.moveBy(s, i, 0, 60); M.settle(s, i); }); }
  $('props').addEventListener('change', e => {
    if (e.target.id === 'ready') { if (S[e.target.value]) load(S[e.target.value][2]()); return; }
    if (e.target.id === 'open') { const f = e.target.files[0]; if (f) f.text().then(t => { load(clean(JSON.parse(t))); panel = 'home'; details(); say('Setup opened'); }).catch(() => say('That file isn’t a setup from this page.')); return; }
    if (!selItem()) return;
    if (e.target.dataset.k === 'reach' && $('snap').checked) { const o = selItem(); M.settle(s, o, 14); e.target.value = armLength(o); $('props').querySelector('[data-out=reach]').textContent = armLength(o) + ' mm'; }
    commit(); if ('v' in e.target.dataset || e.target.dataset.k === 'sol') details();
  });
  $('props').addEventListener('click', e => {
    const go = e.target.closest('[data-go]'), b = e.target.closest('[data-do]'); if (go) { sel = +go.dataset.go; refresh(); details(); return; } if (!b) return; const o = selItem(), a = b.dataset.do;
    if (a === 'clear') load(M.fresh()); else if (a === 'home') { panel = 'home'; guide = -1; details(); } else if (a === 'save') saveFile(); else if (a === 'link') shareLink();
    else if (a === 'restart') startGuide(); else if (a === 'g3') set3d(true);
    if (!o) return;
    if (a === 'del') return del(o); if (a === 'dup') return duplicate(o);
    if (a === 'flip') { o.flip = !o.flip; const kids = s.items.filter(i => i.on === o.id); if ($('snap').checked) { kids.forEach(k => { const c = [k].concat(M.kids(s, k.id)); c.forEach(i => { i.x = 2 * o.x - i.x; }); }); if (K.geom(o).join) o.rot = -o.rot; if (!K.geom(o).join) M.settle(s, o); } commit(); details(); }
    if (a === 'back' || a === 'fwd') { M.setDepth(s, o, Math.max(-300, Math.min(300, (o.z || 0) + (a === 'fwd' ? 40 : -40)))); commit(); }
    if (a === 'tidy') { ['lp', 'lpl', 'lps', 'lpm', 'lpp'].forEach(k => delete o[k]); commit(); details(); }
  });

  // --- Show me how ----------------------------------------------------------------------------------
  const has = t => s.items.find(i => i.t === t), on = (a, b) => { const x = has(a), y = x && M.byId(s, x.on); return !!y && y.t === b; };
  const STEPS = [
    ['Click <b>Heat mat</b>. It protects the bench. (Look under Heating.)', () => has('heatmat')],
    ['Click <b>Tripod</b>. It lands on the heat mat.', () => on('tripod', 'heatmat')],
    ['Add a <b>Gauze mat</b>. It spreads the heat, so the glass doesn’t crack.', () => on('gauze', 'tripod')],
    ['Add a <b>Beaker</b> on the gauze, then use the <b>Volume</b> slider to pour in some liquid.', () => on('beaker', 'gauze') && has('beaker').p.vol > 0],
    ['In the liquid’s <b>Name on the label</b> box, type <b>Water</b>.', () => has('beaker') && (has('beaker').p.ln || '').trim().length > 2],
    ['Add a <b>Bunsen burner</b> under the tripod.', () => on('bunsen', 'heatmat')],
    ['Now drag the <b>beaker</b> off the tripod and let go, then put it back. Things drop onto whatever is under them.', () => guideMoved === 2],
    ['Give your diagram a <b>Title</b>, at the top of the page.', () => (s.title || '').trim().length > 3],
    ['Press <b>3D view</b> to see the real thing. Drag to turn it.', () => is3d]
  ];
  let guideMoved = 0;
  function startGuide() { if (s.items.length) load(M.fresh()); if (is3d) set3d(false); guide = 0; guideMoved = 0; panel = 'guide'; sel = null; s.title = ''; $('title').value = ''; fitView(); commit(); details(); }
  function guideHtml() { return `<ol class="guide">${STEPS.map((t, i) => `<li class="${i < guide ? 'ok' : i === guide ? 'now' : ''}"><b>${i < guide ? '✓' : i + 1}</b><span>${t[0]}</span></li>`).join('')}</ol>`; }
  function guidePanel(P) { const done = guide >= STEPS.length, o = selItem(); P.innerHTML = `<h2>Draw a beaker being heated</h2>` + (done ? '<div class="done"><h3>You finished</h3><p>You’ve made a labelled scientific diagram and matched it to the real equipment. Press <b>Save as JPG</b> in either view to put the picture in a report.</p></div><div class="row"><button class="btn" type="button" data-do="home">Make my own</button></div>' : guideHtml() + '<div class="row"><button class="btn ghost" type="button" data-do="home">Stop the walkthrough</button></div>'); }
  function checkGuide() {
    if (guide < 0 || guide >= STEPS.length) return; const g0 = guide;
    if (guide === 6) { const b = has('beaker'); if (b && guideMoved === 0 && !on('beaker', 'gauze')) guideMoved = 1; else if (guideMoved === 1 && on('beaker', 'gauze')) guideMoved = 2; }
    while (guide < STEPS.length && STEPS[guide][1]()) guide++;
    if (guide !== g0 && !(selItem() && document.activeElement && $('props').contains(document.activeElement))) guideBar();
    else guideBar();
  }
  // While the details panel is in use, the current step stays at its top.
  function guideBar() {
    if (guide < 0) return; if (panel === 'guide' && !selItem()) { guidePanel($('props')); return; }
    let el = $('gstep'); if (!el) { el = document.createElement('div'); el.id = 'gstep'; el.className = 'fb info'; $('props').prepend(el); }
    el.innerHTML = guide < STEPS.length ? `<b>Step ${guide + 1} of ${STEPS.length}.</b> ${STEPS[guide][0]}` : '<b>You finished.</b> Press <b>Save as JPG</b> to put the picture in a report, or keep building.';
  }
  const _details = details; details = function () { if (guide >= 0 && !selItem() && panel !== 'file') panel = 'guide'; else if (panel === 'guide') panel = 'home'; _details(); if (guide >= 0) guideBar(); };   // eslint-disable-line no-func-assign

  // --- Files, links and pictures -----------------------------------------------------------------------
  function filePanel(P) { P.innerHTML = `<h2>Open or save</h2><p class="small">Your setup is kept in this browser as you work. Save a file to use it on another computer or hand it in.</p><div class="row"><button class="btn" type="button" data-do="save">Save setup file</button><button class="btn ghost" type="button" data-do="link">Copy a link</button></div><p class="small muted">Anyone with the link gets their own copy to change, so teachers can share a starting point.</p><label class="f" for="open">Open a setup file</label><input type="file" id="open" accept=".json,application/json"><div class="row"><button class="btn ghost" type="button" data-do="home">Back</button></div>`; }
  let toastT; function say(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 3500); }
  const fileName = x => ((s.title || 'lab setup').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'lab-setup') + x;
  function give(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function saveFile() { give(new Blob([JSON.stringify(s)], { type: 'application/json' }), fileName('.json')); }
  const squash = async (bytes, S2) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S2)).arrayBuffer());
  async function shareLink() { try { const z = await squash(new TextEncoder().encode(JSON.stringify(s)), new CompressionStream('deflate-raw')); let b = ''; z.forEach(c => { b += String.fromCharCode(c); }); await navigator.clipboard.writeText(location.origin + location.pathname + '#s=' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')); say('Link copied'); } catch (e) { say('This browser can’t copy a link. Save a setup file instead.'); } }
  async function fromHash() { const m = /^#s=([\w-]+)$/.exec(location.hash); if (!m) return false; try { const b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), z = await squash(Uint8Array.from(b, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')); load(clean(JSON.parse(new TextDecoder().decode(z)))); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* fine */ } return true; } catch (e) { say('That link didn’t work. Ask for a new one.'); return false; } }

  function flatPicture() {
    const b = M.allBounds(s), k = Math.min(1.8, 760 / Math.max(120, b[2] - b[0]), 620 / Math.max(120, b[3] - b[1])), d = D.diagram(s, Object.assign(opts(), { scale: k })), pad = 22 / k, title = (s.title || '').trim(), size = 17 / k;
    const B = [d.box[0] - pad, Math.min(d.box[1]) - pad, d.box[2] + pad, Math.max(d.box[3], 0) + pad + (title ? size * 2.2 : 0)], need = title ? D.textWidth(title, size) * 1.12 + 2 * pad : 0; if (need > B[2] - B[0]) { const x = (need - B[2] + B[0]) / 2; B[0] -= x; B[2] += x; }
    const w = B[2] - B[0], h = B[3] - B[1], px = Math.min(3000, Math.max(1600, w * k * 2.2)), py = Math.round(px * h / w), sw = 1.7 / k;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(px)}" height="${py}" viewBox="${B[0]} ${B[1]} ${w} ${h}"><rect x="${B[0]}" y="${B[1]}" width="${w}" height="${h}" fill="#fff"/>${$('bench').checked ? D.bench(d.core[0] - 12, d.core[2] + 12, sw) : ''}${d.svg}${title ? `<text x="${(B[0] + B[2]) / 2}" y="${B[3] - pad * 0.7}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="700" text-anchor="middle">${esc(title)}</text>` : ''}</svg>`;
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(px); c.height = py; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); ok(c); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  }
  const picture = () => is3d ? Promise.resolve(window.Lab3D.picture(2000)) : flatPicture();
  const blob = (c, t) => new Promise(ok => c.toBlob(ok, t, 0.94));
  $('jpg').onclick = async () => { if (!s.items.length) return say('Add some equipment first.'); give(await blob(await picture(), 'image/jpeg'), fileName(is3d ? '-3d.jpg' : '-diagram.jpg')); say('Picture saved to your downloads'); };
  $('copy').onclick = async () => { if (!s.items.length) return say('Add some equipment first.'); try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture().then(c => blob(c, 'image/png')) })]); say('Copied. Paste it into your report.'); } catch (e) { say('This browser can’t copy pictures. Use Save as JPG.'); } };

  // --- 3D ------------------------------------------------------------------------------------------------
  let loading = null;
  function lib() { if (window.THREELAB) return Promise.resolve(); return loading || (loading = new Promise((ok, no) => { const t = document.createElement('script'); t.src = 'three-lab.min.js'; t.onload = ok; t.onerror = () => { loading = null; no(new Error('load')); }; document.head.appendChild(t); })); }
  async function set3d(v) {
    if (v) { try { say('Building the 3D view…'); await lib(); $('room').hidden = $('over').hidden = false; paper.style.visibility = 'hidden'; if (!window.Lab3D.ready()) window.Lab3D.init($('room')); is3d = true; draw3(true); $('toast').hidden = true; } catch (e) { is3d = false; $('room').hidden = $('over').hidden = true; paper.style.visibility = ''; say('This computer can’t show the 3D view. The diagram still works.'); console.error(e); return; } }
    else { is3d = false; $('room').hidden = $('over').hidden = true; paper.style.visibility = ''; }
    $('v2').setAttribute('aria-pressed', !is3d); $('v3').setAttribute('aria-pressed', is3d); ['lCol', 'lBench', 'lSnap'].forEach(i => { $(i).hidden = is3d; }); $('zo').hidden = $('zi').hidden = is3d; $('fit').textContent = is3d ? 'Reset view' : 'Fit';
    refresh(); details();
  }
  $('v2').onclick = () => set3d(false); $('v3').onclick = () => set3d(true);
  $('fit').onclick = () => is3d ? window.Lab3D.front() : fitView(); $('zi').onclick = () => zoom(1.25); $('zo').onclick = () => zoom(0.8);
  $('undo').onclick = undo; $('redo').onclick = redo; $('mode').onchange = $('colour').onchange = $('bench').onchange = refresh;
  $('title').addEventListener('input', () => { s.title = $('title').value; checkGuide(); }); $('title').addEventListener('change', commit);
  $('bFile').onclick = () => { panel = 'file'; sel = null; details(); refresh(); }; $('bStart').onclick = startGuide;
  if (window.ResizeObserver) new ResizeObserver(() => { if (!is3d) draw(); }).observe($('view'));

  // --- Start -------------------------------------------------------------------------------------------------
  shelves(); if (['names', 'blank', 'numbers', 'off'].includes(q.get('labels'))) $('mode').value = q.get('labels'); if (q.has('colour')) $('colour').checked = q.get('colour') !== '0';
  (async () => {
    if (!(await fromHash())) {
      if (S[q.get('setup')]) load(S[q.get('setup')][2]());
      else { try { const o = localStorage.getItem(KEY); if (o) { s = clean(JSON.parse(o)); last = JSON.stringify(s); $('title').value = s.title || ''; } } catch (e) { /* start empty */ } fitView(); refresh(); details(); }
    }
    past = []; refresh();
    if (q.get('mode') === 'start') startGuide(); else if (q.get('view') === '3d') set3d(true);
  })();
  window.LabApp = { get state() { return s; }, load, clean, select: id => { sel = id; refresh(); details(); }, picture, set3d, addAt, view: () => view };
})();
