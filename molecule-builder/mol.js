// Molecule Builder: the chemistry. Molecules without rings, up to 8 carbons, with C, O and halogens.
// mol = { atoms: [{ el, x, y }], bonds: [{ a, b, o }] }. Hydrogens are never stored: they fill the unused bonds.
(function (root) {
  'use strict';
  const VAL = { C: 4, O: 2, F: 1, Cl: 1, Br: 1, I: 1 }, HALO = { F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo' };
  const STEM = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct'], MANY = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa'];
  const sub = n => (n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d]) : '');
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] === undefined ? -1 : a[i]) - (b[i] === undefined ? -1 : b[i]); if (d) return d; } return 0; };

  // neighbour lists: near[i] = [[atom, order], ...]
  function graph(m) { const near = m.atoms.map(() => []); m.bonds.forEach(({ a, b, o }) => { near[a].push([b, o]); near[b].push([a, o]); }); return near; }
  const used = (m, i) => m.bonds.reduce((t, b) => t + (b.a === i || b.b === i ? b.o : 0), 0);
  const free = (m, i) => VAL[m.atoms[i].el] - used(m, i);
  const copy = m => ({ atoms: m.atoms.map(a => ({ ...a })), bonds: m.bonds.map(b => ({ ...b })), cis: m.cis });
  function formula(m) {
    const n = {}; m.atoms.forEach((a, i) => { n[a.el] = (n[a.el] || 0) + 1; n.H = (n.H || 0) + free(m, i); });
    return ['C', 'H', 'Br', 'Cl', 'F', 'I', 'O'].filter(k => n[k]).map(k => k + sub(n[k])).join('');
  }
  // the same string for the same molecule, however it was drawn
  function canon(m) {
    const near = graph(m); if (!m.atoms.length) return '';
    const walk = (i, from) => m.atoms[i].el + '(' + near[i].filter(x => x[0] !== from).map(([j, o]) => o + walk(j, i)).sort().join('') + ')';
    return m.atoms.map((_, i) => walk(i, -1)).sort()[0];
  }

  // ---- what kind of molecule is it? ---------------------------------------------------------------------
  function classify(m) {
    const near = graph(m), el = i => m.atoms[i].el, C = m.atoms.map((_, i) => i).filter(i => el(i) === 'C'), out = { near, C, acid: [], ester: [], al: [], one: [], ol: [], multi: [] };
    const no = why => Object.assign(out, { family: null, why });
    if (!C.length) return no('Start with a carbon atom.');
    if (C.length > 8) return no('This course names molecules with up to 8 carbons.');
    for (let i = 0; i < m.atoms.length; i++) if (el(i) === 'O' && near[i].some(([j]) => el(j) !== 'C')) return no('Oxygen is joined to something other than carbon here. That’s outside this course.');
    for (const i of C) {
      const dO = near[i].filter(([j, o]) => el(j) === 'O' && o === 2), sO = near[i].filter(([j, o]) => el(j) === 'O' && o === 1), hal = near[i].filter(([j]) => HALO[el(j)]), cs = near[i].filter(([j]) => el(j) === 'C');
      if (dO.length > 1 || sO.length > 1 || (dO.length && hal.length)) return no('Too much is attached to one carbon here. That’s outside this course.');
      if (dO.length && sO.length) { const o = sO[0][0]; if (near[o].length === 1) out.acid.push(i); else out.ester.push([i, o, near[o].find(([j]) => j !== i)[0]]); }
      else if (dO.length) (cs.length === 2 ? out.one : out.al).push(i);
      else if (sO.length) { const o = sO[0][0]; if (near[o].length === 1) { if (cs.some(x => x[1] > 1)) return no('An –OH right on a C=C or C≡C isn’t stable, and it’s outside this course.'); out.ol.push(i); } else if (!near[o].some(([j]) => j !== i && near[j].some(([k, q]) => el(k) === 'O' && q === 2))) return no('A chain with C–O–C in it is an <b>ether</b>. Ethers aren’t named in this course.'); }
    }
    m.bonds.forEach(b => { if (b.o > 1 && el(b.a) === 'C' && el(b.b) === 'C') out.multi.push([b.a, b.b, b.o]); });
    const kinds = ['ester', 'acid', 'al', 'one', 'ol'].filter(k => out[k].length);
    if (kinds.length > 1) return no('This has two different functional groups. It’s a real kind of molecule, but its name is outside this course.');
    if (out.multi.length > 1) return no('This has more than one multiple bond. Its name is outside this course.');
    if (kinds.length && out.multi.length) return no('This has a multiple bond and another functional group. Its name is outside this course.');
    if (kinds.length && kinds[0] !== 'ol' && out[kinds[0]].length > 1) return no('This has the same functional group twice. Its name is outside this course.');
    if (out.ol.length > 3) return no('That’s a lot of –OH groups. Its name is outside this course.');
    const halo = m.atoms.some(a => HALO[a.el]);
    out.family = { ester: 'ester', acid: 'carboxylic acid', al: 'aldehyde', one: 'ketone', ol: 'alcohol' }[kinds[0]] || (out.multi.length ? (out.multi[0][2] === 2 ? 'alkene' : 'alkyne') : halo ? 'haloalkane' : 'alkane');
    out.kind = kinds[0] || (out.multi.length ? 'multi' : '');
    return out;
  }

  // ---- naming ------------------------------------------------------------------------------------------
  // every path of carbons inside the allowed set, both directions
  function paths(near, isC, ok) {
    const all = [];
    const go = p => { all.push(p); near[p[p.length - 1]].forEach(([j]) => { if (isC(j) && ok(j) && !p.includes(j)) go([...p, j]); }); };
    near.forEach((_, i) => { if (isC(i) && ok(i)) go([i]); });
    return all;
  }
  const letters = n => n.replace(/^[^a-z]*/, '');
  // [[locant, name]] -> '2,4-dimethyl', in alphabetical order
  function prefix(list, bare) {
    const by = {}; list.forEach(([l, n]) => (by[n] = by[n] || []).push(l));
    return Object.keys(by).sort((a, b) => (letters(a) < letters(b) ? -1 : 1)).map(n => {
      const ls = by[n].sort((a, b) => a - b), w = /\d/.test(n) || /^(fluoro|chloro|bromo|iodo|di|tri).*yl$/.test(n) ? `(${n})` : n;
      return `${bare ? '' : ls.join(',') + '-'}${MANY[ls.length]}${w}`;
    }).join(bare ? '' : '-');
  }
  function within(m, near, start, stop) { const s = new Set([start]), q = [start]; while (q.length) near[q.pop()].forEach(([j]) => { if (j !== stop && !s.has(j)) { s.add(j); q.push(j); } }); return s; }
  // the groups hanging off a chain. skip: atoms that belong to the functional group
  function hangers(m, near, chain, skip, stop) {
    const out = [];
    chain.forEach((c, k) => near[c].forEach(([j]) => {
      if (chain.includes(j) || skip.has(j) || j === stop) return;
      const e = m.atoms[j].el; if (HALO[e]) out.push([k + 1, HALO[e], j]); else if (e === 'C') out.push([k + 1, alkyl(m, near, j, c), j]);
    }));
    return out;
  }
  // name the carbon group that starts at r and hangs from p
  function alkyl(m, near, r, p) {
    const area = within(m, near, r, p), isC = i => m.atoms[i].el === 'C';
    let best = null;
    paths(near, isC, i => area.has(i)).filter(c => c.includes(r)).forEach(c => {
      const h = hangers(m, near, c, new Set(), p), key = [-c.length, c.indexOf(r) + 1, -h.length, ...h.map(x => x[0]).sort((a, b) => a - b)];
      if (!best || cmp(key, best.key) < 0) best = { key, c, h };
    });
    const at = best.c.indexOf(r) + 1, n = best.c.length;
    return prefix(best.h, n === 1) + STEM[n] + (at === 1 ? 'yl' : `an-${at}-yl`);
  }
  function describe(m) {
    const k = classify(m); if (!k.family) return { family: null, why: k.why };
    const { near } = k, isC = i => m.atoms[i].el === 'C', skip = new Set();
    let ok = () => true, must = [], stop = -1;
    if (k.kind === 'ester') { const [c, o] = k.ester[0], area = within(m, near, c, o); ok = i => area.has(i); must = [c]; stop = o; }
    else if (k.kind === 'multi') must = k.multi[0].slice(0, 2); else if (k.kind) must = k[k.kind];
    m.atoms.forEach((a, i) => { if (a.el === 'O') skip.add(i); });
    let best = null;
    paths(near, isC, ok).forEach(c => {
      const miss = must.filter(x => !c.includes(x)).length;
      const suffix = k.kind === 'multi' ? [Math.min(c.indexOf(must[0]), c.indexOf(must[1])) + 1] : must.filter(x => c.includes(x)).map(x => c.indexOf(x) + 1).sort((a, b) => a - b);
      const h = hangers(m, near, c, skip, stop), names = h.slice().sort((a, b) => (letters(a[1]) < letters(b[1]) ? -1 : letters(a[1]) > letters(b[1]) ? 1 : a[0] - b[0])).map(x => x[0]);
      const key = [miss, -c.length, -h.length, ...suffix, ...h.map(x => x[0]).sort((a, b) => a - b), ...names];
      if (!best || cmp(key, best.key) < 0) best = { key, chain: c, h, suffix };
    });
    const { chain, h, suffix } = best, n = chain.length, S = STEM[n], one = h.length === 1;
    let tail, bare = n === 1;
    if (k.kind === 'multi') { tail = S + (n < 4 ? '' : `-${suffix[0]}-`) + (k.multi[0][2] === 2 ? 'ene' : 'yne'); bare = n === 2 && one; }
    else if (k.kind === 'ol') tail = suffix.length > 1 ? `${S}ane-${suffix.join(',')}-${MANY[suffix.length]}ol` : S + (n < 3 ? 'anol' : `an-${suffix[0]}-ol`);
    else if (k.kind === 'acid') tail = S + 'anoic acid'; else if (k.kind === 'al') tail = S + 'anal'; else if (k.kind === 'one') tail = S + (n < 5 ? 'anone' : `an-${suffix[0]}-one`);
    else if (k.kind === 'ester') tail = S + 'anoate'; else { tail = S + 'ane'; bare = n === 1 || (n === 2 && one); }
    let name = prefix(h, bare) + tail, other = null;
    if (k.kind === 'ester') { other = alkyl(m, near, k.ester[0][2], k.ester[0][1]); name = `${other} ${name}`; }
    // cis and trans
    let geo = '';
    if (k.family === 'alkene') {
      const [a, b] = k.multi[0], sides = [[a, b], [b, a]].map(([x, y]) => { const subs = near[x].filter(([j]) => j !== y).map(([j]) => branch(m, near, j, x)); while (subs.length < 2) subs.push('H'); return subs; });
      if (sides.every(s => s[0] !== s[1])) geo = sides.every(s => s.includes('H')) ? 'cis' : 'ez';
    }
    if (geo === 'cis' && (m.cis === true || m.cis === false)) name = (m.cis ? 'cis-' : 'trans-') + name;
    return { family: k.family, kind: k.kind, name, chain, hang: h.map(x => ({ at: x[0], name: x[1], atom: x[2] })), suffix, geo, alkyl: other, must, formula: formula(m), ester: k.kind === 'ester' ? k.ester[0] : null, multi: k.multi[0] || null };
  }
  const branch = (m, near, i, from) => m.atoms[i].el + '(' + near[i].filter(x => x[0] !== from).map(([j, o]) => o + branch(m, near, j, i)).sort().join('') + ')';

  // CH3CH(CH3)CH2OH and so on, written the way the site writes it
  function condensed(m) {
    const d = describe(m); if (!d.family) return '';
    const near = graph(m), el = i => m.atoms[i].el;
    const unit = (i, from, next) => {        // one carbon with everything on it, except the bond onwards
      let s = 'C', oh = '', dbl = '', side = [];
      const H = free(m, i);
      near[i].forEach(([j, o]) => { if (j === from || j === next) return;
        if (el(j) === 'O') { if (o === 2) dbl = 'O'; else if (near[j].length === 1) oh = 'OH'; } else if (HALO[el(j)]) side.push([0, el(j)]); else side.push([1, run(j, i)]); });
      if (H) s += 'H' + sub(H);
      const hal = {}; side.filter(x => !x[0]).forEach(x => { hal[x[1]] = (hal[x[1]] || 0) + 1; });
      const al = {}; side.filter(x => x[0]).forEach(x => { al[x[1]] = (al[x[1]] || 0) + 1; });
      s += Object.keys(hal).sort().map(k => k + sub(hal[k])).join('') + Object.keys(al).map(k => `(${k})${sub(al[k])}`).join('');
      if (dbl) return oh ? 'COOH' : H ? (H === 2 ? 'HCHO' : 'CHO') : 'CO';
      return s + (oh ? (next === undefined || from === undefined ? 'OH' : '(OH)') : '');
    };
    const run = (i, from) => {               // a branch: follow its longest part
      const kids = near[i].filter(([j]) => j !== from && el(j) === 'C'), size = j => within(m, near, j, i).size;
      const next = kids.length ? kids.reduce((a, b) => (size(b[0]) > size(a[0]) ? b : a))[0] : undefined;
      return unit(i, from === undefined ? undefined : from, next) + (next === undefined ? '' : run(next, i));
    };
    const line = c => c.map((i, k) => unit(i, c[k - 1], c[k + 1]) + (k < c.length - 1 ? { 1: '', 2: '=', 3: '≡' }[near[i].find(x => x[0] === c[k + 1])[1]] : '')).join('');
    let c = d.chain.slice();
    if (d.kind === 'ester') {
      const [a, o, b] = d.ester; c.reverse();
      const head = c.length === 1 ? 'H' : line(c.slice(0, -1).concat([a])).replace(/CO$/, '');
      return head + 'COO' + run(b, o);
    }
    if (d.kind === 'acid' || d.kind === 'al' || (d.kind === 'ol' && d.suffix[0] === 1 && d.suffix.length === 1)) c.reverse();
    if (c.length === 1) { const s = unit(c[0]); return s === 'COOH' ? 'HCOOH' : s; }
    return line(c);
  }

  // ---- reading a name ----------------------------------------------------------------------------------
  const NUM = { di: 2, tri: 3, tetra: 4, penta: 5, hexa: 6 };
  const bad = msg => ({ err: msg });
  function addChain(m, n) { const c = []; for (let i = 0; i < n; i++) { m.atoms.push({ el: 'C' }); c.push(m.atoms.length - 1); if (i) m.bonds.push({ a: c[i - 1], b: c[i], o: 1 }); } return c; }
  const join = (m, a, b, o) => m.bonds.push({ a, b, o: o || 1 });
  function hang(m, at, what) {               // what: 'chloro', 'methyl', 'propan-2-yl', '2-methylpropyl'
    const h = Object.keys(HALO).find(k => HALO[k] === what);
    if (h) { m.atoms.push({ el: h }); join(m, at, m.atoms.length - 1); return null; }
    const x = what.match(/^(.*?)(meth|eth|prop|but|pent|hex|hept|oct)(?:an-(\d)-)?yl$/); if (!x) return bad(`I don’t know the group “${what}”.`);
    const n = STEM.indexOf(x[2]), c = addChain(m, n), p = +(x[3] || 1); if (p > n) return bad(`“${what}” has a number that is longer than its chain.`);
    join(m, at, c[p - 1]); return x[1] ? groups(m, c, x[1]) : null;
  }
  function groups(m, c, text) {
    let t = text; const n = c.length;
    while (t) {
      const x = t.match(/^-?(?:(\d(?:,\d)*)-)?(di|tri|tetra|penta|hexa)?(\([^()]+\)|fluoro|chloro|bromo|iodo|propan-2-yl|butan-2-yl|methyl|ethyl|propyl|butyl|pentyl)-?/);
      if (!x) return bad(/^-?\d/.test(t) || !/[a-z]/.test(t) ? 'Check the numbers and hyphens at the front of the name.' : `I can’t read “${t.replace(/-$/, '')}” at the front of the name.`);
      const what = x[3].replace(/[()]/g, ''); let at = x[1] ? x[1].split(',').map(Number) : null; const k = x[2] ? NUM[x[2]] : 1;
      if (!at) { if (n === 1 || (n === 2 && k === 1)) at = Array(k).fill(1); else if (n === 3 && k === 1 && what === 'methyl') at = [2]; else return bad(`Which carbon is “${what}” on? Put its number in front.`); }
      if (at.length !== k) return bad(k > 1 ? `“${x[2]}” means ${k} of them, so it needs ${k} numbers with a comma between them.` : `There are ${at.length} numbers in front of “${what}”, so it needs “${MANY[at.length]}”.`);
      for (const p of at) { if (p < 1 || p > n) return bad(`There is no carbon ${p} on a chain of ${n}.`); const e = hang(m, c[p - 1], what); if (e) return e; }
      t = t.slice(x[0].length);
    }
    return null;
  }
  function read(name) {
    let t = String(name).toLowerCase().replace(/[‐-–−]/g, '-').replace(/\s+/g, ' ').replace(/\s*([-,])\s*/g, '$1').trim(), m = { atoms: [], bonds: [] };
    if (!t) return bad('Type a name first.');
    const g = t.match(/^(cis|trans)-/); if (g) { m.cis = g[1] === 'cis'; t = t.slice(g[0].length); }
    t = t.replace(/isopropyl/g, 'propan-2-yl');
    let alk = null; const es = t.match(/^(.+yl) (.*anoate)$/); if (es) { alk = es[1]; t = es[2]; } else if (/oate$/.test(t)) return bad('An ester has two words: the alcohol part (ending in -yl), a space, then the acid part (ending in -oate).');
    const x = t.match(/^(.*?)(meth|eth|prop|but|pent|hex|hept|oct)(ane|(?:-(\d)-)?(ene|yne)|an(?:e)?-?(\d(?:,\d)*)?-?(di|tri)?ol|anoic acid|anoate|anal|an(?:-(\d)-)?one)$/);
    if (!x) return bad(/anoic$/.test(t) ? 'Nearly: add the word “acid” at the end.' : 'I can’t read the end of that name. It should finish with a chain and an ending, like <b>pentane</b>, <b>but-1-ene</b> or <b>propan-2-ol</b>.');
    let pre = x[1]; const n = STEM.indexOf(x[2]), c = addChain(m, n), end = x[3]; let old = false;
    // the older style, 2-butene or 1-propanol
    const take = () => { const o = pre.match(/^(?:(.*?)-)?(\d(?:,\d)*)-$/); if (!o) return null; pre = o[1] ? o[1] + '-' : ''; old = true; return o[2]; };
    const spot = (l, max, dflt) => { if (l === undefined || l === null || l === '') l = take(); if (l === null) l = dflt; if (l === undefined) return bad('That name doesn’t say which carbon the functional group is on.'); const p = String(l).split(',').map(Number); return p.some(v => v < 1 || v > max) ? bad(`There is no place ${p.join(',')} for that group on a chain of ${n}.`) : p; };
    let p;
    if (x[5]) { if (n < 2) return bad('One carbon can’t have a multiple bond to another carbon.'); p = spot(x[4], n - 1, n < 4 ? 1 : undefined); if (p.err) return p; m.bonds.find(b => b.a === c[p[0] - 1] && b.b === c[p[0]]).o = x[5] === 'ene' ? 2 : 3; }
    else if (/ol$/.test(end)) { p = spot(x[6], n, n < 3 ? 1 : undefined); if (p.err) return p; if (p.length !== (x[7] ? NUM[x[7]] : 1)) return bad('The number of positions doesn’t match the ending.'); p.forEach(v => { m.atoms.push({ el: 'O' }); join(m, c[v - 1], m.atoms.length - 1); }); }
    else if (/one$/.test(end)) { p = spot(x[8], n, n < 5 ? 2 : undefined); if (p.err) return p; if (p[0] === 1 || p[0] === n) return bad('A ketone’s C=O is inside the chain, not at the end.'); m.atoms.push({ el: 'O' }); join(m, c[p[0] - 1], m.atoms.length - 1, 2); }
    else if (end !== 'ane') { m.atoms.push({ el: 'O' }); join(m, c[0], m.atoms.length - 1, 2); if (end !== 'anal') { m.atoms.push({ el: 'O' }); const o = m.atoms.length - 1; join(m, c[0], o); if (end === 'anoate') { if (!alk) return bad('An ester has two words. What did the alcohol part turn into?'); const e = hang(m, o, alk); if (e) return e; } } }
    if (pre) { const e = groups(m, c, pre); if (e) return e; }
    for (let i = 0; i < m.atoms.length; i++) if (free(m, i) < 0) return bad('That name puts more than four bonds on one carbon.');
    return { mol: m, old, chain: c };
  }

  // ---- drawing positions -------------------------------------------------------------------------------
  // Skeletal: zigzag positions with bond length 1. Tries a few arrangements and keeps the least crowded.
  function skeleton(m) {
    const near = graph(m), N = m.atoms.length; if (!N) return [];
    const deep = (i, from) => 1 + Math.max(0, ...near[i].filter(x => x[0] !== from).map(([j]) => deep(j, i)));
    const ends = m.atoms.map((_, i) => i).filter(i => near[i].length < 2), D = i => deep(i, -1), top = Math.max(...ends.map(D));
    let best = null;
    const starts = ends.filter(i => D(i) === top).slice(0, 4);
    for (const s of starts) for (let v = 0; v < 8; v++) {
      const at = []; at[s] = [0, 0]; let bit = 0;
      const go = (i, from, head, turn) => {
        const kids = near[i].filter(x => x[0] !== from).sort((a, b) => deep(b[0], i) - deep(a[0], i) || (m.atoms[a[0]].el === 'C' ? -1 : 1));
        const straight = near[i].some(x => x[1] === 3) || near[i].filter(x => x[1] === 2).length > 1;
        let t = turn; if (kids.length > 1 && from >= 0 && (v >> bit++ % 3) & 1) t = turn;   // variants come from the child order below
        if (kids.length === 2 && (v >> (bit % 3)) & 1 && deep(kids[0][0], i) === deep(kids[1][0], i)) kids.reverse();
        const angle = kids.length === 3 && from >= 0 ? [60, -30, -90] : from < 0 ? [0] : [60, -60];
        // cis: the chain turns the same way on both ends of the double bond
        const dbl = from >= 0 && near[i].find(x => x[0] === from)[1] === 2 && m.atoms[i].el === 'C' && m.atoms[from].el === 'C';
        if (dbl && m.cis === true) t = -t;
        kids.forEach(([j], k) => { const h = straight ? head : head + t * angle[k]; at[j] = [at[i][0] + Math.cos(h * Math.PI / 180), at[i][1] + Math.sin(h * Math.PI / 180)]; go(j, i, h, k === 0 ? -t : t); });
      };
      go(s, -1, -30, 1);
      let gap = 9; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (!near[a].some(x => x[0] === b)) gap = Math.min(gap, Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]));
      const tall = Math.max(...at.map(p => p[1])) - Math.min(...at.map(p => p[1])), score = Math.min(gap, 0.9) * 10 - tall * 0.2;
      if (!best || score > best.score) best = { score, at, gap };
    }
    best.at.gap = best.gap; return best.at;
  }
  // Square grid, for the picture with every atom drawn. bend: 0 keeps the longest chain straight, 1 bends it.
  const DIR = [[1, 0], [0, -1], [0, 1], [-1, 0]];
  function place(m, bend, rnd, cols, rows) {
    const near = graph(m), d = describe(m); let order = null;
    let main = d.family ? d.chain.slice() : [0];
    if (d.kind === 'ester') { main = main.reverse().concat([d.ester[1], ...longest(near, d.ester[2], d.ester[1])]); } else if (d.family && ['acid', 'al'].includes(d.kind)) main.reverse();
    const onMain = new Set(main);
    for (let tries = 0; tries < 900; tries++) {
      const pos = {}, taken = {}, set = (i, x, y) => { pos[i] = [x, y]; taken[x + ',' + y] = 1; };
      const fail = () => null; order = [];
      set(main[0], 0, 0); order.push([main[0], -1, 0]);
      let ok = true;
      const turnAt = bend ? 1 + Math.floor(rnd() * Math.max(1, main.length - 2)) : -1;
      while (order.length && ok) {
        const [i, from, dir] = order.shift(), kids = near[i].filter(x => x[0] !== from).sort((a, b) => onMain.has(b[0]) - onMain.has(a[0]));
        for (const [j] of kids) {
          let ds;
          if (onMain.has(j) && onMain.has(i)) ds = bend && main.indexOf(i) === turnAt ? [rnd() < 0.5 ? 1 : 2] : [dir];
          else ds = [1, 2, 0, 3].sort(() => rnd() - 0.5).sort((a, b) => (tries < 300 ? (a === 0 || a === 3) - (b === 0 || b === 3) : 0));
          if (near[i].some(x => x[1] === 3)) ds = [dir];
          const k = ds.find(q => !taken[(pos[i][0] + DIR[q][0]) + ',' + (pos[i][1] + DIR[q][1])]);
          if (k === undefined) { ok = false; break; }
          set(j, pos[i][0] + DIR[k][0], pos[i][1] + DIR[k][1]); order.push([j, i, k]);
        }
      }
      if (!ok) { fail(); continue; }
      const xs = Object.values(pos).map(p => p[0]), ys = Object.values(pos).map(p => p[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1;
      if (w > cols || h > rows) continue;
      const ox = Math.floor((cols - w) / 2) - Math.min(...xs), oy = Math.floor((rows - h) / 2) - Math.min(...ys), r = copy(m);
      r.atoms.forEach((a, i) => { a.x = pos[i][0] + ox; a.y = pos[i][1] + oy; }); return r;
    }
    return bend ? place(m, 0, rnd, cols, rows) : null;
  }
  function longest(near, i, from) { let b = []; near[i].filter(x => x[0] !== from).forEach(([j]) => { const p = longest(near, j, i); if (p.length > b.length) b = p; }); return [i, ...b]; }

  // ---- every isomer of a kind --------------------------------------------------------------------------
  function alkanes(n) {
    let set = new Map([['x', { atoms: [{ el: 'C' }], bonds: [] }]]);
    for (let k = 1; k < n; k++) { const next = new Map(); set.forEach(m => m.atoms.forEach((_, i) => { if (free(m, i) > 0) { const c = copy(m); c.atoms.push({ el: 'C' }); c.bonds.push({ a: i, b: c.atoms.length - 1, o: 1 }); next.set(canon(c), c); } })); set = next; }
    return [...set.values()];
  }
  const uniq = list => { const s = new Map(); list.forEach(m => s.set(canon(m), m)); return [...s.values()]; };
  const attach = (m, el, o) => m.atoms.map((a, i) => i).filter(i => m.atoms[i].el === 'C' && free(m, i) >= (o || 1)).map(i => { const c = copy(m); c.atoms.push({ el }); c.bonds.push({ a: i, b: c.atoms.length - 1, o: o || 1 }); return c; });
  const multi = (n, o) => uniq(alkanes(n).flatMap(m => m.bonds.map((_, k) => { const c = copy(m); c.bonds[k].o = o; return c; }).filter(c => c.atoms.every((_, i) => free(c, i) >= 0))));
  const halo = (n, list) => uniq(list.reduce((s, h) => s.flatMap(m => attach(m, h)), alkanes(n)));
  const alcohols = n => uniq(alkanes(n).flatMap(m => attach(m, 'O')));
  const acids = n => uniq(alkanes(n).flatMap(m => attach(m, 'O', 2)).flatMap(m => attach(m, 'O'))).filter(m => classify(m).family === 'carboxylic acid');
  // an ester is an alkane-like tree with one CH2 swapped for O, next to a carbon that becomes C=O
  const esters = n => uniq(alkanes(n + 1).flatMap(m => { const near = graph(m); return m.atoms.map((_, i) => i).filter(i => near[i].length === 2).flatMap(i => near[i].map(([j]) => { const c = copy(m); c.atoms[i].el = 'O'; if (free(c, j) < 2) return null; c.atoms.push({ el: 'O' }); c.bonds.push({ a: j, b: c.atoms.length - 1, o: 2 }); return c; }).filter(Boolean)); })).filter(m => classify(m).family === 'ester');
  // alkenes with cis and trans counted separately
  const withGeo = list => list.flatMap(m => (describe(m).geo === 'cis' ? [true, false].map(cis => Object.assign(copy(m), { cis })) : [m]));

  root.Mol = { VAL, HALO, STEM, graph, used, free, copy, formula, canon, classify, describe, condensed, read, skeleton, place, alkanes, multi, halo, alcohols, acids, esters, withGeo, sub };
  if (typeof module !== 'undefined') module.exports = root.Mol;
})(typeof window !== 'undefined' ? window : globalThis);
