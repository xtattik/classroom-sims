// Inheritance Lab pictures: guinea pigs, pea plants and pedigree charts (SVG strings).
(function (root) {
  'use strict';
  const COL = {
    black: '#2b2724', blackHi: '#4a443f', white: '#f3efe6', whiteLine: '#b9b0a2',
    purple: '#8a55c9', purpleDeep: '#5e3596', whiteFlower: '#f7f5fb', stem: '#4f9a4a', leaf: '#5fb35a',
    aff: '#f2b84b', affGlow: 'rgba(242,184,75,.45)', unaff: '#0f1a2e', line: '#9fb3cc', text: '#dbe6f3', pick: '#5fd0e6'
  };

  // A guinea pig, side on. dom = black fur, otherwise white.
  function pig(dom, opts) {
    opts = opts || {};
    const fur = dom ? COL.black : COL.white, edge = dom ? '#141210' : COL.whiteLine, hi = dom ? COL.blackHi : '#ffffff';
    const s = opts.size || 90;
    return `<svg viewBox="0 0 120 90" width="${s}" height="${s * 0.75}" role="img" aria-label="${dom ? 'Black' : 'White'} guinea pig${opts.long ? ' with long hair' : ''}">
      <ellipse cx="60" cy="80" rx="40" ry="5" fill="rgba(0,0,0,.25)"/>
      <ellipse cx="38" cy="78" rx="7" ry="4" fill="#e9a8a0"/><ellipse cx="80" cy="78" rx="7" ry="4" fill="#e9a8a0"/>
      <path d="M18,58 C16,34 40,22 66,24 C92,26 108,40 106,58 C104,74 86,80 60,80 C36,80 20,74 18,58 Z" fill="${fur}" stroke="${edge}" stroke-width="2"/>
      <path d="M40,32 C52,27 70,27 84,32" fill="none" stroke="${hi}" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>
      ${opts.long ? `<path d="M14,62 C10,40 30,18 60,18 C92,18 112,36 110,62 C108,70 104,74 100,76 C96,70 92,80 86,76 C82,84 76,76 70,82 C64,76 58,84 52,78 C46,84 40,76 34,80 C28,72 22,78 18,70 C16,68 15,65 14,62 Z" fill="${fur}" stroke="${edge}" stroke-width="2"/>
        <path d="M34,30 C30,44 34,56 28,70 M50,24 C46,40 52,58 44,76 M68,22 C64,40 70,60 62,78 M84,26 C82,42 88,58 80,76 M98,36 C96,48 100,60 94,72" fill="none" stroke="${hi}" stroke-opacity=".28" stroke-width="2.2" stroke-linecap="round"/>` : ''}
      <ellipse cx="88" cy="30" rx="8" ry="6" fill="#e9a8a0" stroke="${edge}" stroke-width="1.5"/>
      <circle cx="94" cy="46" r="4.2" fill="${dom ? '#0b0a09' : '#5a2d2d'}"/><circle cx="95.4" cy="44.6" r="1.3" fill="#fff"/>
      <ellipse cx="106" cy="58" rx="3.2" ry="2.6" fill="#d98c8c"/>
      <path d="M104,62 q4,2 8,0 M104,60 l9,-3 M104,61 l9,1" stroke="${dom ? '#7d756d' : '#9d958a'}" stroke-width="1" fill="none"/>
    </svg>`;
  }

  // A pea plant with one flower. dom = purple flower.
  function pea(dom, opts) {
    opts = opts || {};
    const s = opts.size || 90, petal = dom ? COL.purple : COL.whiteFlower, deep = dom ? COL.purpleDeep : '#cfc8dd';
    return `<svg viewBox="0 0 90 110" width="${s * 0.82}" height="${s}" role="img" aria-label="Pea plant with a ${dom ? 'purple' : 'white'} flower">
      <path d="M24,104 h42 l-5,-14 h-32 z" fill="#8a5a3b"/><rect x="22" y="86" width="46" height="6" rx="2" fill="#a06b48"/>
      <path d="M45,88 C44,70 48,56 45,36" stroke="${COL.stem}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M45,70 C34,66 26,70 22,78 C32,80 40,77 45,70 Z" fill="${COL.leaf}"/>
      <path d="M46,58 C58,52 66,56 70,64 C60,66 52,64 46,58 Z" fill="${COL.leaf}"/>
      <path d="M46,48 q10,-6 16,2" stroke="${COL.stem}" stroke-width="1.6" fill="none"/>
      <path d="M45,38 C30,36 24,22 34,14 C40,10 46,16 45,24 C46,14 56,8 62,14 C70,22 60,36 45,38 Z" fill="${petal}" stroke="${deep}" stroke-width="1.6"/>
      <path d="M45,36 C40,30 40,24 45,22 C50,24 50,30 45,36 Z" fill="${deep}" opacity=".7"/>
    </svg>`;
  }
  // A snapdragon flower spike in red, pink or white.
  const SNAP = { red: ['#d8344a', '#8f1d2c'], pink: ['#f28db2', '#c4577f'], white: ['#f7f5fb', '#cfc8dd'] };
  function snap(colour, opts) {
    opts = opts || {};
    const s = opts.size || 90, [c, d] = SNAP[colour];
    const bell = (x, y, r) => `<path d="M${x - r},${y} C${x - r},${y - r * 1.4} ${x + r},${y - r * 1.4} ${x + r},${y} C${x + r * 0.6},${y + r * 0.9} ${x - r * 0.6},${y + r * 0.9} ${x - r},${y} Z" fill="${c}" stroke="${d}" stroke-width="1.4"/><path d="M${x - r * 0.5},${y + 1} q${r * 0.5},${r * 0.5} ${r},0" stroke="${d}" stroke-width="1.2" fill="none"/>`;
    return `<svg viewBox="0 0 90 110" width="${s * 0.82}" height="${s}" role="img" aria-label="Snapdragon with ${colour} flowers">
      <path d="M24,104 h42 l-5,-14 h-32 z" fill="#8a5a3b"/><rect x="22" y="86" width="46" height="6" rx="2" fill="#a06b48"/>
      <path d="M45,88 C45,60 45,40 45,14" stroke="${COL.stem}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M45,76 C34,72 28,76 24,82 C34,84 40,81 45,76 Z" fill="${COL.leaf}"/><path d="M46,70 C56,64 62,68 66,74 C58,76 52,74 46,70 Z" fill="${COL.leaf}"/>
      ${bell(37, 56, 9)}${bell(53, 46, 9)}${bell(38, 34, 8)}${bell(51, 24, 7)}${bell(45, 14, 6)}</svg>`;
  }
  function organism(org, dom, opts) { return org === 'pea' ? pea(dom, opts) : pig(dom, opts); }

  // ── pedigree chart ────────────────────────────────────────────────
  // rows = InheritModel.order(ped). opts: { pick: Set of ids highlighted, genotypes: {id: text},
  //   couples: true (draw click areas for couples), chosenCouple, proof: [couple keys] }
  const DX = 84, GY = [60, 185, 310], SZ = 36;
  function layout(ped, rows) {
    const pos = {};
    rows[1].forEach((p, i) => { pos[p.id] = { x: i * DX, y: GY[1] }; });
    // generation I over the middle of its children
    const kids = rows[1].filter(p => !p.inLaw).map(p => pos[p.id].x);
    const mid1 = (Math.min(...kids) + Math.max(...kids)) / 2;
    rows[0].forEach((p, i) => { pos[p.id] = { x: mid1 + (i === 0 ? -DX / 2 : DX / 2), y: GY[0] }; });
    // generation III under each couple
    const done = new Set();
    rows[1].forEach(p => {
      if (p.inLaw || p.partner === undefined || done.has(p.id)) return;
      done.add(p.id);
      const kidsOf = rows[2].filter(c => c.parents.includes(p.id));
      const mid = (pos[p.id].x + pos[p.partner].x) / 2, step = DX * 0.82;
      kidsOf.forEach((c, i) => { pos[c.id] = { x: mid + (i - (kidsOf.length - 1) / 2) * step, y: GY[2] }; });
    });
    const xs = Object.values(pos).map(v => v.x), minX = Math.min(...xs), maxX = Math.max(...xs);
    Object.values(pos).forEach(v => { v.x += 60 - minX; });
    return { pos, width: maxX - minX + 120 };
  }
  function shape(p, at, o) {
    const fill = p.affected ? COL.aff : COL.unaff, h = SZ / 2;
    const glow = p.affected ? `filter="url(#glow)"` : '';
    const ring = o.pick && o.pick.has(p.id) ? (p.sex === 'M' ? `<rect x="${at.x - h - 6}" y="${at.y - h - 6}" width="${SZ + 12}" height="${SZ + 12}" rx="4" fill="none" stroke="${COL.pick}" stroke-width="3" stroke-dasharray="6 4"/>`
      : `<circle cx="${at.x}" cy="${at.y}" r="${h + 7}" fill="none" stroke="${COL.pick}" stroke-width="3" stroke-dasharray="6 4"/>`) : '';
    const body = p.sex === 'M' ? `<rect x="${at.x - h}" y="${at.y - h}" width="${SZ}" height="${SZ}" rx="3" fill="${fill}" stroke="${COL.line}" stroke-width="2.4" ${glow}/>`
      : `<circle cx="${at.x}" cy="${at.y}" r="${h}" fill="${fill}" stroke="${COL.line}" stroke-width="2.4" ${glow}/>`;
    const g = o.genotypes && o.genotypes[p.id];
    const gText = g ? `<text x="${at.x}" y="${at.y + h + 40}" text-anchor="middle" font-size="14" font-weight="700" fill="${g.good === false ? '#ff8a80' : '#9be7a1'}">${g.text}</text>` : '';
    return `<g data-person="${p.id}" class="${o.clickPeople ? 'hit' : ''}">${ring}${body}
      <text x="${at.x}" y="${at.y + h + 22}" text-anchor="middle" font-size="13" fill="${COL.text}">${p.label}</text>${gText}</g>`;
  }
  function pedigree(ped, rows, o) {
    o = o || {};
    const { pos, width } = layout(ped, rows);
    const P = ped.people;
    let lines = '', hits = '';
    const drawn = new Set();
    P.forEach(p => {
      if (p.partner === undefined || drawn.has(p.id)) return;
      drawn.add(p.id); drawn.add(p.partner);
      const a = pos[p.id], b = pos[p.partner];
      const l = Math.min(a.x, b.x), r = Math.max(a.x, b.x), y = a.y;
      const key = [p.id, p.partner].sort((x, z) => x - z).join('-');
      const chosen = o.chosenCouple === key, proof = o.proof && o.proof.includes(key);
      // proof families glow blue; a chosen family that isn't proof is marked in coral
      const col = proof ? COL.pick : chosen && o.proof ? '#ff8a80' : chosen ? COL.pick : COL.line;
      lines += `<line x1="${l + SZ / 2}" y1="${y}" x2="${r - SZ / 2}" y2="${y}" stroke="${col}" stroke-width="${chosen || proof ? 4 : 2.4}"/>`;
      const kids = P.filter(c => c.parents && c.parents.includes(p.id));
      if (kids.length) {
        const mx = (l + r) / 2, barY = y + (GY[1] - GY[0]) / 2;
        const kx = kids.map(c => pos[c.id].x);
        lines += `<line x1="${mx}" y1="${y}" x2="${mx}" y2="${barY}" stroke="${COL.line}" stroke-width="2.4"/>`;
        lines += `<line x1="${Math.min(...kx, mx)}" y1="${barY}" x2="${Math.max(...kx, mx)}" y2="${barY}" stroke="${COL.line}" stroke-width="2.4"/>`;
        kx.forEach(x => { lines += `<line x1="${x}" y1="${barY}" x2="${x}" y2="${pos[kids[0].id].y - SZ / 2}" stroke="${COL.line}" stroke-width="2.4"/>`; });
        if (o.couples) hits += `<rect class="hit couple${chosen ? ' on' : ''}" data-couple="${key}" x="${l - SZ / 2 - 8}" y="${y - SZ / 2 - 8}" width="${r - l + SZ + 16}" height="${SZ + 16}" rx="10" fill="${chosen ? 'rgba(95,208,230,.14)' : 'rgba(255,255,255,0)'}" stroke="${chosen ? COL.pick : 'none'}" stroke-width="2"><title>Parents ${P[p.id].label} and ${P[p.partner].label}</title></rect>`;
      }
    });
    const romans = ['I', 'II', 'III'].map((r, i) => `<text x="14" y="${GY[i] + 5}" font-size="15" font-weight="700" fill="#8ea3bd">${r}</text>`).join('');
    const shapes = P.map(p => shape(p, pos[p.id], o)).join('');
    return `<svg viewBox="0 0 ${Math.max(width, 420)} 385" role="img" aria-label="Pedigree chart over three generations">
      <defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      ${romans}${lines}${shapes}${hits}</svg>`;
  }
  function legend() {
    return `<svg viewBox="0 0 430 34" role="img" aria-label="Key: squares are males, circles are females, filled shapes have the trait">
      <rect x="6" y="7" width="20" height="20" rx="2" fill="${COL.unaff}" stroke="${COL.line}" stroke-width="2"/><text x="32" y="22" font-size="13" fill="${COL.text}">male</text>
      <circle cx="88" cy="17" r="10" fill="${COL.unaff}" stroke="${COL.line}" stroke-width="2"/><text x="104" y="22" font-size="13" fill="${COL.text}">female</text>
      <rect x="162" y="7" width="20" height="20" rx="2" fill="${COL.aff}" stroke="${COL.line}" stroke-width="2"/><circle cx="200" cy="17" r="10" fill="${COL.aff}" stroke="${COL.line}" stroke-width="2"/>
      <text x="218" y="22" font-size="13" fill="${COL.text}">has the trait</text>
      <line x1="314" y1="17" x2="340" y2="17" stroke="${COL.line}" stroke-width="2.4"/><text x="346" y="22" font-size="13" fill="${COL.text}">partners</text></svg>`;
  }

  const api = { COL, pig, pea, snap, organism, pedigree, legend, layout };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InheritDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);
