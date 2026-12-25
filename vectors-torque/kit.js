// Vectors and Torque Lab: small panel helpers shared by the activities.
(function (root) {
  'use strict';
  const S = root.Stage, { chips, btn, row, fb } = root.Poe;
  // Changes one part of the panel without rebuilding it, so a slider keeps working while it is dragged.
  const put = (id, html) => { const el = document.getElementById(id); if (el && el.dataset.now !== html) { el.innerHTML = html; el.dataset.now = html; } };
  const slider = (id, label, value, min, max, step, unit) => `<label class="slide" for="${id}"><span>${label}</span><output id="${id}Out">${value}${unit}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}"></label>`;
  // Several parts under one tab. list: [[key, label, mode], ...]
  function parts(list) {
    let at = Math.max(0, list.findIndex(p => p[0] === new URLSearchParams(location.search).get('part'))); const cur = () => list[at][2];
    return {
      draw: dt => cur().draw(dt),
      side() { const h = cur().side(), nx = list[at + 1]; return chips('part', list[at][0], list.map(p => [p[0], p[1]])) + h + (nx && h.includes('data-again') ? row(btn(`data-part="${nx[0]}"`, `Next: ${nx[1].toLowerCase()}`)) : ''); },
      click(d) { if (d.part) at = list.findIndex(p => p[0] === d.part); else if (cur().click) cur().click(d); }, input(el) { if (cur().input) cur().input(el); },
    };
  }
  // goals: [{ key, name, tip, found }]
  const goals = (list, got) => `<h3>Can you do these?</h3>${list.map(g => (got[g.key] ? `<div class="goal done">✓ <b>${g.name}</b><br>${g.found}</div>` : `<div class="goal">☐ <b>${g.name}</b><br><span class="small muted">${g.tip}</span></div>`)).join('')}`;
  const all = (list, got) => list.every(g => got[g.key]);
  // Reads a slider into the state: ids look like "v_name".
  const read = (el, o) => { if (el.type !== 'range') return false; o[el.id.slice(2)] = +el.value; put(el.id + 'Out', el.value + el.dataset.unit); return true; };
  const title = t => S.text(t, 24, 30, 24, '#ffd84d', 'left', 800);
  const pick = (r, l) => l[Math.floor(r() * l.length)], round = (v, p) => Math.round(v * 10 ** (p || 0)) / 10 ** (p || 0);
  root.VecKit = { put, slider, parts, goals, all, read, title, pick, round, chips, btn, row, fb };
})(window);
