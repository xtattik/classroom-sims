// Flame Test Lab, tab 4: fill the orbitals for any element up to krypton, then heat the outer electron.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.FlameModel;
  const { text, box, line, dot, on } = S;
  const BLOCK = { s: '#8a5a3c', p: '#2f6f5e', d: '#4a5596' };
  const CHARGES = { 3: [1], 4: [2], 7: [-3], 8: [-2], 9: [-1], 11: [1], 12: [2], 13: [3], 15: [-3], 16: [-2], 17: [-1], 19: [1], 20: [2], 21: [3], 24: [3], 25: [2], 26: [2, 3], 27: [2], 28: [2], 29: [1, 2], 30: [2], 31: [3], 35: [-1] };
  // the challenges, in order of difficulty
  const TASKS = [
    [11, 0, 'a sodium atom'], [8, 0, 'an oxygen atom (watch the pairing)'], [20, 0, 'a calcium atom (which comes after 3p?)'], [26, 0, 'an iron atom'], [24, 0, 'a chromium atom (careful)'], [26, 3, 'an Fe³⁺ ion'],
  ];
  const HEAT = { 3: { from: 1, to: 2, nm: 670.8, say: '2s to 2p and back gives red light at 671 nm: lithium’s crimson flame.' }, 11: { from: 3, to: 4, nm: 589, say: '3s to 3p and back gives yellow light at 589 nm: sodium’s flame.' }, 19: { from: 5, to: 7, nm: 766.5, say: '4s to 4p and back gives deep red light at 767 nm. A bigger jump, not shown here, gives violet. Together they look lilac.' } };
  // where each sublevel's first box sits
  const AT = [[190, 588], [190, 536], [330, 510], [190, 458], [330, 432], [190, 380], [520, 354], [330, 302]];
  const CELL = 48, st = { z: 11, q: 0, boxes: null, msg: '', good: false, tries: 0, done: {}, heat: 0, heating: false };
  const blank = () => M.SUBS.map(([, k]) => Array(k).fill(0));
  const clear = () => Object.assign(st, { boxes: blank(), msg: '', good: false, tries: 0, heat: 0, heating: false });
  clear();
  const ionName = () => M.SYMS[st.z - 1] + (st.q ? `${Math.abs(st.q) > 1 ? '⁰¹²³'[Math.abs(st.q)] : ''}${st.q > 0 ? '⁺' : '⁻'}` : '');
  const full = () => `${M.NAMES[st.z - 1]} ${st.q ? 'ion, ' + ionName() : 'atom'}`;
  const total = () => st.z - st.q;
  const placed = () => st.boxes.reduce((s, b) => s + b.reduce((a, c) => a + c, 0), 0);
  const choose = (z, q) => { st.z = z; st.q = q || 0; clear(); };

  // the little periodic table at the top
  function cell(z) { const col = M.group(z), row = M.period(z); return [50 + (col - 1) * 50, 52 + (row - 1) * 38]; }
  function table() {
    for (let z = 1; z <= 36; z++) {
      const [x, y] = cell(z), here = z === st.z;
      box(x + 1, y + 1, 48, 36, 6, here ? '#ffd166' : BLOCK[M.block(z)]);
      text(M.SYMS[z - 1], x + 25, y + 22, 17, here ? '#10202c' : '#fff', 'center', 800);
      text(String(z), x + 10, y + 9, 9, here ? '#10202c' : '#cfe0ee', 'center', 700);
    }
    if (on('labels')) { text('s block', 100, 224, 14, '#d9a27a', 'center', 800); text('d block', 400, 224, 14, '#9fabef', 'center', 800); text('p block', 800, 224, 14, '#7fd6bd', 'center', 800); }
  }
  function boxAt(x, y) {
    for (let i = 0; i < AT.length; i++) for (let j = 0; j < M.SUBS[i][1]; j++) { const bx = AT[i][0] + j * CELL, by = AT[i][1]; if (x >= bx && x <= bx + 42 && y >= by && y <= by + 42) return [i, j]; }
    return null;
  }

  const mode = {
    draw(dt) {
      if (st.heating) { st.heat += dt / 5; if (st.heat >= 1) { st.heat = 1; st.heating = false; S.render(); } }
      table();
      line([[96, 620], [96, 290]], '#9fb4c6', 3); line([[88, 304], [96, 290], [104, 304]], '#9fb4c6', 3); text('energy', 96, 272, 15, '#9fb4c6', 'center', 700);
      const h = st.good && !st.q ? HEAT[st.z] : null, p = st.heat;
      M.SUBS.forEach(([name, k], i) => {
        const [x, y] = AT[i];
        for (let j = 0; j < k; j++) {
          const bx = x + j * CELL; let v = st.boxes[i][j];
          // while heating, the outer electron leaves its box and comes back
          const up = h && p > 0.08 && p < 0.62;
          if (up && i === h.from) v = 0;
          box(bx, y, 42, 42, 6, v ? '#2f6f8f' : '#22344a');
          S.ctx.strokeStyle = '#8fa8bd'; S.ctx.lineWidth = 1.5; S.ctx.strokeRect(bx, y, 42, 42);
          if (up && i === h.to && j === 0) text('↑', bx + 21, y + 22, 26, '#ffd166', 'center', 800);
          else if (v === 1) text('↑', bx + 21, y + 22, 26, '#fff', 'center', 800);
          else if (v === 2) text('↑↓', bx + 21, y + 22, 23, '#fff', 'center', 800);
        }
        text(name, x - 24, y + 22, 18, '#eef6fb', 'center', 800);
      });
      box(770, 250, 205, 374, 14, '#16283a');
      text(full(), 872, 276, 16, '#ffd166', 'center', 800);
      text(`${placed()} of ${total()} electrons`, 872, 302, 16, placed() === total() ? '#7dffb0' : '#cfe0ee', 'center', 700);
      const parts = st.boxes.map((b, i) => [M.SUBS[i][0], b.reduce((a, c) => a + c, 0)]).filter(([, c]) => c);
      parts.forEach(([name, c], i) => text(`${name}${String(c).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')}`, 872, 340 + i * 34, 24, '#fff', 'center', 800));
      if (h && p > 0) {
        const [fx, fy] = AT[h.from], ty = AT[h.to][1], col = M.visible(h.nm) && h.nm < 700 ? (h.nm > 650 ? '#ff5a5a' : '#ffc41e') : '#c0392b';
        if (p <= 0.3) { line([[fx + 116, fy + 21], [fx + 48, fy + 21]], '#ff8f4d', 4); line([[fx + 60, fy + 12], [fx + 48, fy + 21], [fx + 60, fy + 30]], '#ff8f4d', 4); text('heat', fx + 122, fy + 21, 17, '#ff8f4d', 'left', 800); }
        if (p >= 0.62) {
          const q = (p - 0.62) / 0.38, pts = [];
          for (let k = 0; k <= 60; k++) pts.push([478 + 280 * q * k / 60, ty + 21 + Math.sin(k / 60 * 30) * 9]);
          line(pts, col, 4); text(`light, ${Math.round(h.nm)} nm`, 620, ty - 2, 17, col, 'center', 800);
        }
      }
    },
    press(x, y) {
      for (let z = 1; z <= 36; z++) { const [cx, cy] = cell(z); if (x >= cx && x <= cx + 50 && y >= cy && y <= cy + 38) return choose(z); }
      const b = boxAt(x, y);
      if (b) { const [i, j] = b; st.boxes[i][j] = (st.boxes[i][j] + 1) % 3; st.msg = ''; st.good = false; st.heat = 0; st.heating = false; }
    },
    side() {
      const next = TASKS.findIndex((t, i) => !st.done[i]), ions = CHARGES[st.z] || [];
      let h = `<h2>Orbital filling</h2><p class="small">Click a box to put electrons in it: once for one, twice for a pair, three times to empty it. Each box is one orbital.</p>
        <div class="field"><label for="el">Element</label> <select id="el">${M.SYMS.map((s, i) => `<option value="${i + 1}" ${i + 1 === st.z ? 'selected' : ''}>${i + 1} ${M.NAMES[i]}</option>`).join('')}</select></div>
        <div class="chips"><button type="button" class="chip" data-q="0" aria-pressed="${!st.q}">atom</button>${ions.map(q => `<button type="button" class="chip" data-q="${q}" aria-pressed="${st.q === q}">${M.SYMS[st.z - 1]}${Math.abs(q) > 1 ? '⁰¹²³'[Math.abs(q)] : ''}${q > 0 ? '⁺' : '⁻'} ion</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-check="1">Check my boxes</button><button type="button" class="btn ghost" data-clear="1">Empty them</button>${st.tries > 1 && !st.good ? '<button type="button" class="btn ghost" data-fill="1">Show me</button>' : ''}</div>`;
      if (st.msg) h += `<div class="fb ${st.good ? 'good' : 'bad'}">${st.msg}</div>`;
      if (st.good && HEAT[st.z] && !st.q) h += `<div class="row"><button type="button" class="btn" data-heat="1">${st.heating ? 'Watch…' : 'Heat it in a flame'}</button></div>${st.heat >= 1 ? `<div class="fb good">${HEAT[st.z].say}</div>` : ''}`;
      h += `<h3>Challenges</h3>${TASKS.map(([z, q, label], i) => `<div class="goal ${st.done[i] ? 'done' : ''}">${st.done[i] ? '✓ ' : ''}Build ${label}.${st.done[i] || i !== next ? '' : ` <button type="button" class="chip" data-task="${i}">Set it up</button>`}</div>`).join('')}`;
      if (next < 0) h += S.finished('you can write electron configurations', 'Lowest energy first, one in each orbital before pairing, and 4s is first in and first out.');
      return h;
    },
    input(el) { if (el.id === 'el') { choose(+el.value); S.render(); } },
    click(d) {
      if (d.q !== undefined) choose(st.z, +d.q);
      if (d.task !== undefined) choose(TASKS[+d.task][0], TASKS[+d.task][1]);
      if (d.clear) clear();
      if (d.fill) { st.boxes = M.spread(M.config(st.z, st.q)); st.msg = `${M.notation(M.config(st.z, st.q))}. Empty the boxes and try it yourself.`; st.good = false; }
      if (d.check) {
        const why = M.check(st.boxes, st.z, st.q);
        st.heat = 0; st.heating = false;
        if (why) { st.tries++; st.msg = why; st.good = false; }
        else {
          const c = M.config(st.z, st.q);
          st.good = true; st.msg = `<b>${M.notation(c)}</b>. ${st.q ? '' : `Period ${M.period(st.z)}, group ${M.group(st.z)}, ${M.block(st.z)} block.`}`;
          TASKS.forEach(([z, q], i) => { if (z === st.z && q === st.q) st.done[i] = true; });
        }
      }
      if (d.heat && st.good) { st.heat = 0; st.heating = true; }
      if (d.again) { st.done = {}; choose(11); }
    },
  };
  const style = document.createElement('style');
  style.textContent = `.goal { border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; margin: 6px 0; font-size: .92rem; } .goal.done { background: var(--good-soft); border-color: #bfe0c8; }
    #el { font: inherit; padding: 6px 8px; border: 1px solid var(--line); border-radius: 8px; }`;
  document.head.appendChild(style);
  root.FlameOrbitals = mode;
})(window);
