// Molecule Builder: Beyond the HSC. The chemistry: naming, reading names and drawing positions.
// Up to 9 carbons, at most one ring (all carbon), with C, O, N, S and halogens.
// mol = { atoms: [{ el }], bonds: [{ a, b, o }] }. Hydrogens are never stored: they fill the unused bonds.
(function (root) {
  'use strict';
  const MAXC = 9, VAL = { C: 4, N: 3, O: 2, S: 2, F: 1, Cl: 1, Br: 1, I: 1 }, HALO = { F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo' };
  const STEM = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non'], MANY = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa'];
  const sub = n => (n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d]) : '');
  const up = (a, b) => a - b;
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const x = a[i], y = b[i]; if (x === y) continue; if (x === undefined) return -1; if (y === undefined) return 1; if (Array.isArray(x)) { const c = cmp(x, y); if (c) return c; continue; } return x < y ? -1 : 1; } return 0; };

  function graph(m) { const near = m.atoms.map(() => []); m.bonds.forEach(({ a, b, o }) => { near[a].push([b, o]); near[b].push([a, o]); }); return near; }
  const used = (m, i) => m.bonds.reduce((t, b) => t + (b.a === i || b.b === i ? b.o : 0), 0);
  const free = (m, i) => VAL[m.atoms[i].el] - used(m, i);
  const copy = m => ({ atoms: m.atoms.map(a => ({ ...a })), bonds: m.bonds.map(b => ({ ...b })) });
  function formula(m) {
    const n = {}; m.atoms.forEach((a, i) => { n[a.el] = (n[a.el] || 0) + 1; n.H = (n.H || 0) + free(m, i); });
    return ['C', 'H', 'Br', 'Cl', 'F', 'I', 'N', 'O', 'S'].filter(k => n[k]).map(k => k + sub(n[k])).join('');
  }
  // the atoms of the ring, in order, or null
  function ringOf(m, near) {
    near = near || graph(m); const deg = near.map(x => x.length), q = deg.map((d, i) => i).filter(i => deg[i] < 2), out = new Set(q);
    while (q.length) near[q.pop()].forEach(([j]) => { if (!out.has(j) && --deg[j] < 2) { out.add(j); q.push(j); } });
    const left = near.map((_, i) => i).filter(i => !out.has(i)); if (!left.length) return null;
    const r = [left[0]]; for (;;) { const n = near[r[r.length - 1]].map(x => x[0]).find(j => !out.has(j) && !r.includes(j)); if (n === undefined) break; r.push(n); }
    return r;
  }
  const order = (near, a, b) => { const x = near[a].find(q => q[0] === b); return x ? x[1] : 0; };
  const isBenzene = (m, near, r) => !!r && r.length === 6 && r.every(i => m.atoms[i].el === 'C') && r.filter((i, k) => order(near, i, r[(k + 1) % 6]) === 2).length === 3;
  // the same string for the same molecule, however it was drawn. The bonds of a benzene ring all count as the same.
  function canon(m) {
    if (!m.atoms.length) return '';
    const near = graph(m), r = ringOf(m, near), aro = isBenzene(m, near, r) ? new Set(r) : new Set();
    const walk = (i, path) => m.atoms[i].el + '(' + near[i].filter(x => x[0] !== path[path.length - 1]).map(([j, o]) => { const t = aro.has(i) && aro.has(j) ? 'a' : o, k = path.indexOf(j); return t + (k >= 0 ? '@' + (path.length - k) : walk(j, [...path, i])); }).sort().join('') + ')';
    return m.atoms.map((_, i) => walk(i, [])).sort()[0];
  }

  // ---- which groups are in it? --------------------------------------------------------------------------
  const RANK = ['acid', 'ester', 'amide', 'nitrile', 'al', 'one', 'ol', 'sh', 'ooh', 'amine'];   // the winner of the ending comes first
  const GROUP = { acid: 'carboxylic acid', ester: 'ester', amide: 'amide', nitrile: 'nitrile', al: 'aldehyde', one: 'ketone', ol: 'alcohol', sh: 'thiol', ooh: 'hydroperoxide', amine: 'amine', ether: 'ether', peroxide: 'peroxide' };
  const INCHAIN = new Set(['acid', 'ester', 'amide', 'nitrile', 'al']);
  function groups(m) {
    const near = graph(m), el = i => m.atoms[i].el, list = [], ring = ringOf(m, near), no = why => ({ why });
    const nC = m.atoms.filter(a => a.el === 'C').length;
    if (!nC) return no('Start with a carbon atom.');
    if (nC > MAXC) return no(`This builder stops at ${MAXC} carbons.`);
    if (m.bonds.length > m.atoms.length) return no('Two rings joined together need extra naming rules that aren’t covered here.');
    if (ring && ring.some(i => el(i) !== 'C')) return no('A ring with something other than carbon in it has its own naming system, which isn’t covered here.');
    const aro = isBenzene(m, near, ring), inAro = i => aro && ring.includes(i);
    for (let i = 0; i < m.atoms.length; i++) {
      const n = near[i], O2 = n.filter(([j, o]) => el(j) === 'O' && o === 2), single = n.filter(([j, o]) => 'ONS'.includes(el(j)) && o === 1).map(x => x[0]), hal = n.filter(([j]) => HALO[el(j)]);
      if (el(i) === 'C') {
        const N3 = n.find(([j, o]) => el(j) === 'N' && o === 3);
        if (n.some(([j, o]) => o > 1 && (el(j) === 'S' || (el(j) === 'N' && o === 2)))) return no('A double bond from carbon to nitrogen or sulfur makes a family that isn’t covered here.');
        if (N3) { list.push({ type: 'nitrile', c: i, own: [N3[0]] }); continue; }
        if (O2.length > 1) return no('This is carbon dioxide, not an organic molecule.');
        if (O2.length) {
          if (n.some(([j, o]) => o > 1 && el(j) === 'C')) return no('A C=O that also has a C=C on the same carbon is a <b>ketene</b>. It is far too reactive to keep, so it isn’t covered here.');
          if (single.length + hal.length > 1) return no('There is too much attached to the C=O here. That family isn’t covered.');
          if (hal.length) return no('A halogen right on a C=O makes an <b>acid halide</b>. It reacts violently with water, and its name isn’t covered here.');
          const s = single[0], own = [O2[0][0]];
          if (s === undefined) list.push({ type: n.filter(([j]) => el(j) === 'C').length === 2 ? 'one' : 'al', c: i, own });
          else if (el(s) === 'O') { const x = near[s].find(([j]) => j !== i); if (!x) list.push({ type: 'acid', c: i, own: [...own, s] }); else if (el(x[0]) !== 'C') return no('That is a <b>peroxyacid</b> or similar. Its name isn’t covered here.'); else list.push({ type: 'ester', c: i, own: [...own, s], o: s, r: x[0] }); }
          else if (el(s) === 'N') list.push({ type: 'amide', c: i, own: [...own, s], n: s });
          else return no('A sulfur right on a C=O makes a family that isn’t covered here.');
        } else {
          if (single.length > 1 || (single.length && hal.length)) return no('One carbon is holding two different O, N, S or halogen atoms by single bonds. Most molecules like that fall apart, so they aren’t covered.');
          if (single.length && !inAro(i) && n.some(([j, o]) => o > 1 && el(j) === 'C')) return no('An O, N or S right on a C=C or C≡C is usually unstable, so it isn’t covered here.');
        }
      }
    }
    const acyl = new Set(list.filter(g => 'acid ester amide al one'.split(' ').includes(g.type)).map(g => g.c)), taken = new Set(list.flatMap(g => g.own));
    for (let i = 0; i < m.atoms.length; i++) {
      const n = near[i], e = el(i), nb = n.map(x => x[0]);
      if (e === 'O' && n.length === 1 && n[0][1] === 2 && el(nb[0]) !== 'C') return no('That oxygen is double bonded to something other than carbon.');
      if (e === 'O' && nb.some(j => el(j) === 'N' || el(j) === 'S' || HALO[el(j)])) return no('Oxygen is joined to something other than carbon or oxygen here. That family isn’t covered.');
      if (e === 'N' && nb.some(j => el(j) !== 'C')) return no('Nitrogen is joined to something other than carbon here. That family isn’t covered.');
      if (e === 'N' && nb.filter(j => acyl.has(j)).length > 1) return no('One nitrogen between two C=O groups is an <b>imide</b>. Its name isn’t covered here.');
      if (e === 'S' && (nb.length > 1 || (nb.length && el(nb[0]) !== 'C'))) return no('Sulfur between two atoms makes a <b>sulfide</b> or similar. Only –SH is covered here.');
      if (e === 'O') {
        const oo = nb.filter(j => el(j) === 'O');
        if (oo.length > 1 || (oo.length && near[oo[0]].filter(([j]) => el(j) === 'O').length > 1)) return no('Three oxygens in a row isn’t covered here.');
        if (oo.length && nb.some(j => acyl.has(j))) return no('That is a <b>peroxyacid</b> or similar. Its name isn’t covered here.');
        if (taken.has(i)) continue;
        if (oo.length) { const other = oo[0], mine = nb.find(j => el(j) === 'C'), far = near[other].map(x => x[0]).find(j => el(j) === 'C'); if (mine === undefined && far === undefined) return no('That’s hydrogen peroxide. Join it to a carbon.'); if (mine !== undefined && far === undefined) list.push({ type: 'ooh', c: mine, own: [i, other], at: i }); else if (mine !== undefined && i < other) list.push({ type: 'peroxide', c: mine, own: [i, other] }); }
        else if (nb.length === 1) list.push({ type: 'ol', c: nb[0], own: [i], at: i }); else list.push({ type: 'ether', c: nb[0], own: [i] });
      }
      if (e === 'S') list.push({ type: 'sh', c: nb[0], own: [i], at: i });
      if (e === 'N' && !taken.has(i)) list.push({ type: 'amine', c: nb[0], own: [i], n: i, at: i });
    }
    return { near, ring, aro, list, multi: m.bonds.filter(b => b.o > 1 && el(b.a) === 'C' && el(b.b) === 'C' && !(inAro(b.a) && inAro(b.b))).map(b => [b.a, b.b, b.o]) };
  }

  // ---- naming -------------------------------------------------------------------------------------------
  const letters = n => n.replace(/N,?|[^a-z]/g, '');
  const wrap = s => (/\(/.test(s) ? `[${s}]` : `(${s})`);
  class Out extends Error {}
  const quit = why => { throw new Out(why); };
  const simple = s => /^(fluoro|chloro|bromo|iodo|hydroxy|oxo|amino|cyano|sulfanyl|formyl|hydroperoxy|phenyl|phenoxy|ethenyl|ethynyl|(cyclo)?(meth|eth|prop|but|pent|hex|hept|oct|non)yl(idene)?|(meth|eth|prop|but)oxy)$/.test(s);
  // [[locant, name]] -> '2,4-dimethyl', in alphabetical order. A locant of 0 means it is on the nitrogen.
  function prefix(list, bare) {
    const by = {}; list.forEach(([l, n]) => (by[n] = by[n] || []).push(l));
    return Object.keys(by).sort((a, b) => (letters(a) < letters(b) ? -1 : 1)).map(n => {
      const ls = by[n].sort(up), k = ls.length, plain = simple(n), many = plain || /^[a-z]+an-\d-yl$/.test(n) ? MANY[k] : ['', '', 'bis', 'tris', 'tetrakis'][k]; if (many === undefined) quit('That has too many copies of one branch.');
      return [bare && ls[0] ? '' : ls.map(x => x || 'N').join(',') + '-', many + (plain ? n : wrap(n))].join('');
    }).reduce((s, t) => s + (s && (/^[\dN]/.test(t)) ? '-' : '') + t, '');
  }
  const stem = (n, ene, yne, hide) => {
    if (!ene.length && !yne.length) return STEM[n] + 'an';
    const L = l => (hide ? '' : `-${l.join(',')}-`), first = ene.length ? ene : yne;
    return STEM[n] + (first.length > 1 ? 'a' : '') + (ene.length ? L(ene) + MANY[ene.length] + 'en' : '') + (yne.length ? L(yne) + MANY[yne.length] + 'yn' : '');
  };
  function namer(m, k) {
    const { near, ring, aro, list, multi } = k, el = i => m.atoms[i].el, inRing = i => !!ring && ring.includes(i), nit = new Set(list.filter(g => g.type === 'nitrile').map(g => g.c));
    const typeAt = {}; list.forEach(g => { (typeAt[g.c] = typeAt[g.c] || []).push(g.type); });
    const dbl = c => { const pos = (o, closed) => multi.filter(x => x[2] === o && c.includes(x[0]) && c.includes(x[1])).map(x => { const p = c.indexOf(x[0]), q = c.indexOf(x[1]); return closed && Math.abs(p - q) > 1 ? c.length : Math.min(p, q) + 1; }).sort(up); const r = inRing(c[0]); return [pos(2, r), pos(3, r)]; };
    const chainsFrom = ok => { const all = []; const go = p => { all.push(p); near[p[p.length - 1]].forEach(([j]) => { if (ok(j) && !p.includes(j)) go([...p, j]); }); }; near.forEach((_, i) => { if (ok(i)) go([i]); }); return all; };
    const turns = r => r.flatMap((_, s) => [1, -1].map(d => r.map((_, i) => r[(s + d * i + 2 * r.length) % r.length])));
    const area = (i, from) => { const s = new Set([i]), q = [i]; while (q.length) near[q.pop()].forEach(([j]) => { if (j !== from && !s.has(j)) { s.add(j); q.push(j); } }); return s; };
    // everything hanging off a parent, except the atoms in skip
    const hang = (c, skip, from) => c.flatMap((i, p) => near[i].filter(([j]) => !c.includes(j) && !skip.has(j) && j !== from).map(([j, o]) => [p + 1, group(j, i, o), j]));
    function group(j, from, o) { const s = branchName(j, from, o); if (el(j) !== 'C' || o === 1 || nit.has(j)) return s; if (o === 3 || !/yl$/.test(s)) quit('A triple bond leads off the ring or main chain here. That name isn’t covered.'); return s + 'idene'; }
    function branchName(j, from, o) {
      const e = el(j), on = near[j].map(x => x[0]).filter(x => x !== from);
      if (HALO[e]) return HALO[e];
      if (e === 'O') { if (o === 2) return 'oxo'; if (!on.length) return 'hydroxy'; if (el(on[0]) === 'O') { const f = near[on[0]].map(x => x[0]).find(x => x !== j); if (f === undefined) return 'hydroperoxy'; const r = group(f, on[0], 1); return (simple(r) ? r : wrap(r)) + 'peroxy'; } return oxy(group(on[0], j, 1)); }
      if (e === 'S') return 'sulfanyl';
      if (e === 'N') { if (!on.length) return 'amino'; const r = on.map(x => group(x, j, 1)).sort((a, b) => (letters(a) < letters(b) ? -1 : 1)); return r.length === 2 && r[0] !== r[1] ? `${simple(r[0]) ? r[0] : wrap(r[0])}(${r[1]})amino` : r.length === 2 ? (simple(r[0]) ? 'di' + r[0] : 'bis' + wrap(r[0])) + 'amino' : (simple(r[0]) ? r[0] : wrap(r[0])) + 'amino'; }
      if (nit.has(j)) return 'cyano';
      const T = typeAt[j] || []; if (T.includes('al') && on.length === 1) return 'formyl';
      if (T.some(t => ['acid', 'ester', 'amide', 'al', 'one'].includes(t)) && !inRing(j)) quit('There is a C=O group on a side branch here. Names for that aren’t covered.');
      let best = null; const S = area(j, from);
      (inRing(j) ? turns(ring).filter(c => c[0] === j) : chainsFrom(i => S.has(i) && el(i) === 'C' && !inRing(i) && !nit.has(i)).filter(c => c.includes(j))).forEach(c => {
        const [en, yn] = inRing(j) && aro ? [[], []] : dbl(c), h = hang(c, new Set(), from), key = [-(en.length + yn.length), -c.length, c.indexOf(j), [...en, ...yn].sort(up), en, -h.length, h.map(x => x[0]).sort(up), h.slice().sort((a, b) => cmp([letters(a[1]), a[0]], [letters(b[1]), b[0]])).map(x => x[0])];
        if (!best || cmp(key, best.key) < 0) best = { key, c, h, en, yn };
      });
      const { c, h, en, yn } = best, n = c.length, at = c.indexOf(j) + 1, pre = prefix(h, n === 1);
      if (inRing(j) && aro) return pre + 'phenyl';
      const un = en.length + yn.length, base = (inRing(j) ? 'cyclo' : '') + stem(n, en, yn, n === 2);
      return pre + (!un && at === 1 ? base.replace(/an$/, '') + 'yl' : un && n === 2 ? base + 'yl' : `${base}-${at}-yl`);
    }
    const oxy = r => (/phenyl$/.test(r) ? r.replace(/yl$/, 'oxy') : /(^|[^o])(meth|eth|prop|but)yl$/.test(r) && !/cyclo(prop|but)yl$/.test(r) ? r.replace(/yl$/, 'oxy') : (simple(r) ? r : wrap(r)) + 'oxy');

    const top = RANK.find(t => list.some(g => g.type === t)) || '', P = list.filter(g => g.type === top), most = { acid: 2, ester: 1, amide: 1, nitrile: 2, al: 2, one: 3, ol: 3, sh: 2, ooh: 1, amine: 2 }[top];
    if (P.length > most) quit(most === 1 ? `This has two ${GROUP[top]} groups. Its name isn’t covered here.` : `That’s a lot of ${GROUP[top]} groups. Its name isn’t covered here.`);
    if (list.some(g => g.type !== top && ['ester', 'amide'].includes(g.type))) quit(`This has both ${/^[aeiou]/.test(GROUP[top]) ? 'an' : 'a'} ${GROUP[top]} and an ester or amide. The name for that isn’t covered here.`);
    const skip = new Set(P.flatMap(g => g.own));
    const cands = [];
    chainsFrom(i => el(i) === 'C' && !inRing(i) && (top === 'nitrile' || !nit.has(i))).forEach(c => cands.push([c, 0]));
    if (ring) turns(ring).forEach(c => cands.push([c, 1]));
    let best = null;
    cands.forEach(([c, r]) => {
      const n = c.length, loc = [], gone = new Set(skip); let N = null;
      P.forEach(g => {
        let p = -1;
        if (INCHAIN.has(top)) { if (!r) { const q = c.indexOf(g.c); if (q === 0 || q === n - 1) p = q; } else { const x = near[g.c].find(([j]) => c.includes(j)); if (x) { p = c.indexOf(x[0]); gone.add(g.c); } } }
        else if (top === 'amine') { const x = near[g.n].map(q => q[0]).filter(j => c.includes(j)); if (x.length) { p = c.indexOf(x[0]); N = g.n; } }
        else p = c.indexOf(g.c);
        if (p >= 0) loc.push(p + 1);
      });
      loc.sort(up); if (top === 'amide') N = P[0].n;
      if (top && !loc.length) return;
      const [en, yn] = r && aro ? [[], []] : dbl(c), un = [...en, ...yn].sort(up);
      const ex = P.length > 1 && P.some(g => g.n !== undefined && near[g.n].length > 1);
      const key0 = [-loc.length, -r, -un.length, -n, loc, un, en]; if (best && cmp(key0, best.key.slice(0, 7)) > 0) return;
      let h; try { h = hang(c, gone); if (N !== null && P.length === 1) near[N].forEach(([j]) => { if (!c.includes(j) && !(top === 'amide' && j === P[0].c)) h.push([0, group(j, N, 1), j]); }); } catch (e) { if (!(e instanceof Out)) throw e; best = best && cmp(best.key, key0) <= 0 ? best : { key: key0, err: e.message }; return; }
      const key = [...key0, -h.length, h.map(x => x[0]).sort(up), h.slice().sort((a, b) => cmp([letters(a[1]), a[0]], [letters(b[1]), b[0]])).map(x => x[0])];
      if (!best || cmp(key, best.key) < 0 || best.err) best = { key, c, r, n, loc, en, yn, un, h, ex, N };
    });
    if (best.err) quit(best.err);
    if (best.loc.length < P.length) quit(`The ${GROUP[top]} groups aren’t all on one main chain or ring, so this name isn’t covered here.`);
    if (best.ex) quit('This has two nitrogens with extra branches on them. Its name isn’t covered here.');
    const { c, r, n, loc, en, yn, un, h } = best, onC = h.filter(x => x[0]), onN = h.filter(x => !x[0]), count = P.length;
    const S = r ? { acid: 'carboxylic acid', ester: 'carboxylate', amide: 'carboxamide', nitrile: 'carbonitrile', al: 'carbaldehyde' }[top] : null;
    const suf = S || { acid: 'oic acid', ester: 'oate', amide: 'amide', nitrile: 'nitrile', al: 'al', one: 'one', ol: 'ol', sh: 'thiol', ooh: 'peroxol', amine: 'amine' }[top] || '';
    const kept = r && aro && count === 1 ? { acid: 'benzoic acid', ester: 'benzoate', amide: 'benzamide', nitrile: 'benzonitrile', al: 'benzaldehyde', ol: 'phenol', amine: 'aniline' }[top] : null;
    const alone = !onC.length && !un.length && count === 1;
    let tail;
    if (kept) tail = kept;
    else {
      const base = r && aro ? 'benzen' : (r ? 'cyclo' : '') + stem(n, en, yn, un.length === 1 && !top && (r ? !onC.length : n < 4));
      const hide = (!r && INCHAIN.has(top)) || (count === 1 && ((!r && n < 3) || (r && alone) || (top === 'one' && n < 5 && alone)));
      const end = (hide ? '' : `-${loc.join(',')}-`) + MANY[count] + suf;
      tail = !top ? base + 'e' : base + (/^[aeiou]/.test(MANY[count] + suf) ? '' : 'e') + end;
    }
    const bare = !r && n === 1 ? !onN.length : !r && n === 2 ? !top && onC.length === 1 : r ? !top && !un.length && onC.length === 1 : false;
    let name = prefix(h, bare) + tail, other = null;
    if (top === 'ester') { other = group(P[0].r, P[0].o, 1); name = `${other} ${name}`; }
    const has = t => list.some(g => g.type === t), alk = !un.length;
    const family = (top === 'ol' && aro && P.some(g => inRing(g.c)) ? 'phenol' : GROUP[top]) || (has('peroxide') ? 'peroxide' : has('ether') ? 'ether' : aro ? 'benzene compound' : un.length > 1 ? (en.length > 1 ? 'diene' : 'hydrocarbon with two multiple bonds') : ring ? (alk ? 'cycloalkane' : 'cycloalkene') : en.length ? 'alkene' : yn.length ? 'alkyne' : m.atoms.some(a => HALO[a.el]) ? 'haloalkane' : 'alkane');
    return { family, kind: top, name, tail, chain: c, ringed: !!r, aro: !!(r && aro), loc, un, en, yn, other, hang: h.map(x => ({ at: x[0], name: x[1], atom: x[2] })), P, list, formula: formula(m), types: [...new Set(list.map(g => g.type))] };
  }
  function describe(m) {
    const k = groups(m); if (k.why) return { family: null, why: k.why };
    if (k.ring && m.bonds.some(b => b.o === 3 && k.ring.includes(b.a) && k.ring.includes(b.b))) return { family: null, why: 'A triple bond is straight, so it doesn’t fit inside a small ring.' };
    if (k.ring && !k.aro && k.multi.some((a, i) => k.multi.some((b, j) => j > i && [a[0], a[1]].some(x => x === b[0] || x === b[1])))) return { family: null, why: 'Two double bonds on one carbon doesn’t work in a small ring.' };
    try { return namer(m, k); } catch (e) { if (e instanceof Out) return { family: null, why: e.message }; throw e; }
  }

  // ---- reading a name -----------------------------------------------------------------------------------
  const COMMON = { acetone: 'propanone', toluene: 'methylbenzene', 'acetic acid': 'ethanoic acid', 'formic acid': 'methanoic acid', formaldehyde: 'methanal', acetaldehyde: 'ethanal', anisole: 'methoxybenzene', styrene: 'ethenylbenzene', glycine: '2-aminoethanoic acid', alanine: '2-aminopropanoic acid', 'lactic acid': '2-hydroxypropanoic acid', acetamide: 'ethanamide', acetonitrile: 'ethanenitrile', vanillin: '4-hydroxy-3-methoxybenzaldehyde', paracetamol: 'N-(4-hydroxyphenyl)ethanamide', isoprene: '2-methylbuta-1,3-diene', butadiene: 'buta-1,3-diene', cyclohexylamine: 'cyclohexanamine', phenylamine: 'aniline', benzenol: 'phenol', hydroxybenzene: 'phenol', aminobenzene: 'aniline', benzylamine: 'phenylmethanamine', acetophenone: '1-phenylethanone', acetanilide: 'N-phenylethanamide' };
  const bad = err => { throw new Out(err); };
  const add = (m, el, at, o) => { m.atoms.push({ el }); const i = m.atoms.length - 1; if (at !== undefined) m.bonds.push({ a: at, b: i, o: o || 1 }); return i; };
  const ST = '(meth|eth|prop|but|pent|hex|hept|oct|non)', LO = '\\d(?:,\\d)*', UN = `(?:an|a?(?:-?${LO}-)?(?:di|tri)?en(?:-${LO}-?(?:di)?yn)?|a?(?:-?${LO}-)?(?:di)?yn)`;
  const addChain = (m, n, closed) => { const c = []; for (let i = 0; i < n; i++) c.push(add(m, 'C', i ? c[i - 1] : undefined)); if (closed) m.bonds.push({ a: c[n - 1], b: c[0], o: 1 }); return c; };
  const addBenzene = m => { const c = addChain(m, 6, true); [0, 2, 4].forEach(i => { m.bonds.find(b => (b.a === c[i] && b.b === c[i + 1])).o = 2; }); return c; };
  function raise(m, c, x, closed, dflt) {       // x: [en locants, count, yn locants, count]
    const n = c.length, one = (l, k, o, w) => {
      if (!k) return; let p = l ? l.split(',').map(Number) : null; if (!p) { if (k > 1 || (n > 3 && !closed && !dflt)) bad(`That name doesn’t say where the ${w} bond is.`); p = [dflt || 1]; }
      if (p.length !== k) bad(`The numbers don’t match how many ${w} bonds there are.`);
      p.forEach(v => { if (v < 1 || v > n - (closed ? 0 : 1)) bad(`There is no bond ${v} on ${closed ? 'a ring' : 'a chain'} of ${n}.`); const a = c[v - 1], b = c[v % n], q = m.bonds.find(z => (z.a === a && z.b === b) || (z.a === b && z.b === a)); q.o = o; });
    };
    one(x[0], x[1], 2, 'double'); one(x[2], x[3], 3, 'triple');
  }
  const cnt = s => (s === 'di' || s === 'bis' ? 2 : s === 'tri' || s === 'tris' ? 3 : s === 'tetra' || s === 'tetrakis' ? 4 : s === 'penta' ? 5 : s === 'hexa' ? 6 : 1);
  const peel = t => { while (/^\(.*\)$/.test(t)) { let d = 0, k = 0; for (; k < t.length; k++) { if (t[k] === '(') d++; if (t[k] === ')' && !--d) break; } if (k < t.length - 1) break; t = t.slice(1, -1); } return t; };
  // hang a branch, given by name, on an atom
  function branch(m, at, t) {
    t = peel(t); const h = Object.keys(HALO).find(k => HALO[k] === t); if (h) return void add(m, h, at);
    if (t === 'hydroxy') return void add(m, 'O', at); if (t === 'oxo') return void add(m, 'O', at, 2); if (t === 'amino') return void add(m, 'N', at); if (t === 'sulfanyl' || t === 'mercapto') return void add(m, 'S', at);
    if (t === 'cyano') return void add(m, 'N', add(m, 'C', at), 3); if (t === 'formyl') return void add(m, 'O', add(m, 'C', at), 2); if (t === 'hydroperoxy') return void add(m, 'O', add(m, 'O', at));
    if (/peroxy$/.test(t)) return branch(m, add(m, 'O', add(m, 'O', at)), t.slice(0, -6));
    if (/(meth|eth|prop|but|phen)oxy$/.test(t)) return branch(m, add(m, 'O', at), t.replace(/oxy$/, 'yl'));
    if (/oxy$/.test(t)) return branch(m, add(m, 'O', at), t.slice(0, -3));
    if (/amino$/.test(t)) { const n = add(m, 'N', at); prefixes(m, [n], t.slice(0, -5), n, 'on'); return; }
    t = t.replace(/benzyl$/, 'phenylmethyl').replace(/(prop-2-en|ethen|ethyn|prop-2-yn)yl$/, (_, a) => a + '-1-yl').replace(/vinyl$/, 'ethen-1-yl');
    let x = t.match(/^(.*?)phenyl$/); if (x) { const c = addBenzene(m); m.bonds.push({ a: at, b: c[0], o: 1 }); prefixes(m, c, x[1], null, 'ring'); return; }
    x = t.match(new RegExp(`^(.*?)(cyclo)?${ST}(?:(${UN})-(\\d)-)?yl(?:idene)?$`)); if (!x) bad(`I can’t read the branch “${t}”. A complicated branch needs brackets around it.`);
    const n = STEM.indexOf(x[3]), c = addChain(m, n, !!x[2]), p = +(x[5] || 1); if (p > n) bad(`“${t}” has a number that is longer than its chain.`);
    if (x[4] && x[4] !== 'an') raise(m, c, unsat(x[4]), !!x[2]);
    m.bonds.push({ a: at, b: c[p - 1], o: /idene$/.test(t) ? 2 : 1 }); if (x[1]) prefixes(m, c, x[1], null, x[2] ? 'ring' : 'chain');
  }
  // the middle of a name, such as 'a-1,3-dien' or '-3-yn': [double bond numbers, how many, triple bond numbers, how many]
  function unsat(u) { const e = u.match(new RegExp(`^a?(?:-?(${LO})-)?(di|tri)?en`)), y = u.slice(e ? e[0].length : 0).match(new RegExp(`^a?(?:-?(${LO})-?)?(di)?yn$`)); return [e && e[1], e ? cnt(e[2]) : 0, y && y[1], y ? cnt(y[2]) : 0]; }
  const TOK = `hydroperoxy|hydroxy|sulfanyl|mercapto|(?:di)?(?:meth|eth|prop|but)ylamino|amino|cyano|formyl|fluoro|chloro|bromo|iodo|(?:meth|eth|prop|but)ylperoxy|(?:meth|eth|prop|but|phen)oxy|(?:cyclo)?${ST.replace('(', '(?:')}yloxy|(?:cyclo)?${ST.replace('(', '(?:')}yl(?:idene)?|phenyl|benzyl|vinyl|ethenyl|ethynyl|prop-2-en-1-yl|prop-2-enyl|oxo|(?:prop|but|pent)an-\\d-yl(?:oxy|idene)?`;
  function prefixes(m, c, text, N, kind) {
    let t = text; const n = c.length;
    while (t) {
      const x = t.match(new RegExp(`^-?(?:([\\dn](?:,[\\dn])*)-)?(di|tri|tetra|penta|hexa|bis|tris|tetrakis)?(?=\\(|${TOK})`)) || t.match(new RegExp(`^-?(?:([\\dn](?:,[\\dn])*)-)?()(?=\\(|${TOK})`));
      if (!x) bad(/^-?[\dn]\b/.test(t) || !/[a-z]/.test(t) ? 'Check the numbers and hyphens at the front of the name.' : `I can’t read “${t.replace(/-$/, '')}” at the front of the name. If a branch has its own branch, put brackets around it.`);
      t = t.slice(x[0].length); let what;
      if (t[0] === '(') {
        let d = 0, k = 0; for (; k < t.length; k++) { if (t[k] === '(') d++; if (t[k] === ')' && !--d) break; } if (k >= t.length) bad('There’s a bracket that never closes.');
        k++; const more = t.slice(k).match(/^(oxy|peroxy|amino)/), mixed = kind === 'on' ? null : more; what = t.slice(0, k) + (mixed ? mixed[0] : ''); t = t.slice(what.length);
        if (kind !== 'on' && !mixed) { const q = t.match(/^\([^()]*\)amino/); if (q) { what += q[0]; t = t.slice(q[0].length); } }
      } else { what = t.match(new RegExp(`^(${TOK})`))[0]; t = t.slice(what.length); const q = kind === 'on' ? null : t.match(/^\([^()]*\)amino/); if (q && !x[1] === false && /yl$/.test(what)) { what += q[0]; t = t.slice(q[0].length); } }
      t = t.replace(/^-/, '');
      const k = cnt(x[2]); let at = x[1] ? x[1].split(',') : null;
      if (kind === 'on') at = Array(k).fill('n');
      if (!at) { if (n === 1 || (n === 2 && k === 1 && kind === 'chain') || (kind === 'ring' && k === 1 && !t && m.solo !== false)) at = Array(k).fill('1'); else if (n === 3 && k === 1 && what === 'methyl' && kind === 'chain') at = ['2']; else bad(`Which carbon is “${peel(what)}” on? Put its number in front.`); }
      if (at.length !== k) bad(k > 1 ? `“${x[2]}” means ${k} of them, so it needs ${k} numbers with a comma between them.` : `There are ${at.length} numbers in front of “${peel(what)}”, so it needs “${MANY[at.length]}”.`);
      at.forEach(p => { if (p === 'n') { if (N === null || N === undefined) bad('N means “on the nitrogen”, but this name has no nitrogen in its ending.'); branch(m, N, what); } else { if (+p < 1 || +p > n) bad(`There is no carbon ${p} on a ${kind === 'ring' ? 'ring' : 'chain'} of ${n}.`); branch(m, c[p - 1], what); } });
    }
  }
  const RING_SUF = { 'carboxylic acid': 'acid', carboxylate: 'ester', carboxamide: 'amide', carbonitrile: 'nitrile', carbaldehyde: 'al' }, SUF = { 'oic acid': 'acid', oate: 'ester', amide: 'amide', nitrile: 'nitrile', al: 'al', one: 'one', ol: 'ol', thiol: 'sh', peroxol: 'ooh', amine: 'amine' };
  function read(name) {
    let t = String(name).toLowerCase().replace(/[‐-–−]/g, '-').replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, ' ').replace(/\s*([-,()])\s*/g, (s, q) => (q === '(' && / \(/.test(s) ? ' (' : q === ')' && /\) /.test(s) ? ') ' : q)).trim();
    if (!t) return { err: 'Type a name first.' };
    let old = false, common = false;
    if (COMMON[t]) { t = COMMON[t].toLowerCase(); common = true; }
    t = t.replace(/isopropyl/g, '(propan-2-yl)').replace(/tert-butyl/g, '(2-methylpropan-2-yl)').replace(/\(\((propan-2-yl|2-methylpropan-2-yl)\)\)/g, '($1)');
    const m = { atoms: [], bonds: [] };
    try {
      let x = t.match(/^((?:di|tri)?[a-z\d()-]*yl\)?)amine$/);
      if (x) { const n = add(m, 'N'); prefixes(m, [n], x[1], n, 'on'); return done(m, [], { common: true }); }
      x = t.match(/^(.*) (ether|peroxide|hydroperoxide|ketone)$/);
      if (x) {
        common = true; let w = x[1].split(/ (?![^(]*\))/), k = x[2];
        if (k === 'hydroperoxide') { const o = add(m, 'O'); add(m, 'O', o); branch(m, o, w[0]); } else if (k === 'ketone') { if (w.length === 1 && /^di/.test(w[0])) w = [w[0].slice(2), w[0].slice(2)]; if (w.length !== 2) bad('That kind of name lists two groups, then “ketone”.'); const c = add(m, 'C'); add(m, 'O', c, 2); w.forEach(q => branch(m, c, q)); } else { if (w.length === 1 && /^di/.test(w[0])) w = [w[0].slice(2), w[0].slice(2)]; if (w.length !== 2) bad(`That kind of name lists two groups, then “${k}”.`); const a = add(m, 'O'), b = k === 'ether' ? a : add(m, 'O', a); branch(m, a, w[0]); branch(m, b, w[1]); }
        return done(m, [], { common });
      }
      let alk = null; x = t.match(/^(.+yl\)?) (.*(?:oate|carboxylate))$/); if (x) { alk = x[1]; t = x[2]; } else if (/(oate|carboxylate)$/.test(t)) bad('An ester has two words: the alcohol part (ending in -yl), a space, then the acid part (ending in -oate).');
      let c, pre, type = null, at = [], ringed = false, N = null, single = false;
      x = t.match(/^(.*?)(phenol|aniline|benzoic acid|benzaldehyde|benzamide|benzonitrile|benzoate)$/);
      if (x) { c = addBenzene(m); pre = x[1]; type = { phenol: 'ol', aniline: 'amine', 'benzoic acid': 'acid', benzaldehyde: 'al', benzamide: 'amide', benzonitrile: 'nitrile', benzoate: 'ester' }[x[2]]; at = [1]; ringed = true; }
      else {
        const T = `(?:e|(e)?(?:-?(${LO})-)?(di|tri)?(${[...Object.keys(RING_SUF), ...Object.keys(SUF)].join('|')}))`;
        x = t.match(new RegExp(`^(.*?)benzen${T}$`)); let sf, benz = !!x;
        if (x) { pre = x[1]; c = addBenzene(m); ringed = true; sf = x.slice(2); }
        else {
          x = t.match(new RegExp(`^(.*?)(cyclo)?${ST}(${UN})${T}$`));
          if (!x) bad(/(oic|carboxylic)$/.test(t) ? 'Nearly: add the word “acid” at the end.' : 'I can’t read the end of that name. It should finish with a chain or ring and an ending, like <b>cyclohexane</b>, <b>ethanamine</b> or <b>butan-2-one</b>.');
          pre = x[1]; ringed = !!x[2]; const n = STEM.indexOf(x[3]); if (ringed && n < 3) bad('A ring needs at least three carbons.'); c = addChain(m, n, ringed); sf = x.slice(5);
          if (x[4] !== 'an') { const u = unsat(x[4]); if (!u[0] && !u[2] && n > 3 && !ringed) { const o = pre.match(/^(?:(.*?)-)?(\d(?:,\d)*)-$/); if (o && !sf[3]) { pre = o[1] ? o[1] + '-' : ''; if (u[1]) u[0] = o[2]; else u[2] = o[2]; old = true; } } raise(m, c, u, ringed, ringed && !u[0] ? 1 : undefined); }
        }
        if (sf[3]) {
          const many = cnt(sf[2]), n = c.length; type = RING_SUF[sf[3]] || SUF[sf[3]]; const carbo = !!RING_SUF[sf[3]];
          if (carbo && !ringed) bad(`“${sf[3]}” is for a group joined onto a ring. On a chain, count its carbon in the chain.`); if (ringed && !carbo && INCHAIN.has(type)) bad('A group that brings its own carbon can’t be part of the ring. Joined onto a ring it has a special ending, like <b>cyclohexanecarboxylic acid</b>.');
          if (sf[1]) at = sf[1].split(',').map(Number); else if (!ringed && INCHAIN.has(type)) at = many === 2 ? [1, n] : [1];
          else { const o = /^[a-z]/.test(pre) && !/-$/.test(pre) ? null : pre.match(/^(?:(.*?)-)?(\d(?:,\d)*)-$/); if (o) { pre = o[1] ? o[1] + '-' : ''; at = o[2].split(',').map(Number); old = true; } else if (many === 1 && (n < 3 || ringed)) at = [1]; else if (type === 'one' && n < 5 && many === 1) at = [2]; else bad('That name doesn’t say which carbon the ending belongs to.'); }
          if (at.length !== many) bad('The number of positions doesn’t match the ending.'); if (!ringed && INCHAIN.has(type) && at.some(v => v !== 1 && v !== n)) bad('That group is always at the end of a chain, so its carbon is number 1 and the number is left out.'); if (at.some(v => v < 1 || v > n)) bad(`There is no carbon ${at.join(',')} on a ${ringed ? 'ring' : 'chain'} of ${n}.`);
        } else single = true;
        if (benz && type === 'one') bad('A benzene ring has no room for a C=O in the ring.');
      }
      at.forEach(p => {
        let i = c[p - 1]; if (ringed && INCHAIN.has(type)) i = add(m, 'C', i);
        if (type === 'ol') add(m, 'O', i); if (type === 'sh') add(m, 'S', i); if (type === 'amine') N = add(m, 'N', i); if (type === 'one' || type === 'al') add(m, 'O', i, 2); if (type === 'nitrile') add(m, 'N', i, 3); if (type === 'ooh') add(m, 'O', add(m, 'O', i));
        if (type === 'acid') { add(m, 'O', i, 2); add(m, 'O', i); } if (type === 'amide') { add(m, 'O', i, 2); N = add(m, 'N', i); } if (type === 'ester') { add(m, 'O', i, 2); const o = add(m, 'O', i); if (!alk) bad('An ester has two words. What did the alcohol part turn into?'); branch(m, o, alk); }
      });
      m.solo = single && m.bonds.every(b => b.o === 1 || c.length === 6) || (ringed && single); if (pre) prefixes(m, c, pre, N, ringed ? 'ring' : type ? 'endchain' : 'chain'); delete m.solo;
      if (type === 'one' && !ringed && at.some(p => graph(m)[c[p - 1]].filter(q => m.atoms[q[0]].el === 'C').length < 2)) bad('A ketone’s C=O is inside the chain, not at the end.');
      return done(m, c, { old, common });
    } catch (e) { if (e instanceof Out) return { err: e.message }; throw e; }
  }
  function done(m, chain, o) { for (let i = 0; i < m.atoms.length; i++) if (free(m, i) < 0) bad(`That name puts too many bonds on one ${{ C: 'carbon', N: 'nitrogen' }[m.atoms[i].el] || 'atom'}.`); return { mol: m, chain, ...o }; }

  // ---- drawing positions: skeletal, bond length 1 ---------------------------------------------------------
  const memo = new Map();
  function layout(m) {
    const id = JSON.stringify([m.atoms.map(a => a.el), m.bonds]); if (memo.has(id)) return memo.get(id);
    const near = graph(m), ring = ringOf(m, near), N = m.atoms.length; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const deep = (i, from) => 1 + Math.max(0, ...near[i].filter(x => x[0] !== from && !(ring && ring.includes(i) && ring.includes(x[0]))).map(([j]) => deep(j, i)));
    let best = null;
    for (let v = 0; v < 160; v++) {
      const at = []; let ok = true; const R = Math.PI / 180, put = (i, from, a) => { at[i] = [at[from][0] + Math.cos(a * R), at[from][1] + Math.sin(a * R)]; };
      const lay = (c, a0, first) => { const n = c.length, rad = 0.5 / Math.sin(Math.PI / n), k0 = c.indexOf(first), s = v & 1 ? 1 : -1, C = [at[first][0] + rad * Math.cos(a0 * R), at[first][1] + rad * Math.sin(a0 * R)]; c.forEach((_, q) => { const i = c[(k0 + q) % n], a = (a0 + 180 + s * q * 360 / n) * R; at[i] = [C[0] + rad * Math.cos(a), C[1] + rad * Math.sin(a)]; }); c.forEach(i => { const out = Math.atan2(at[i][1] - C[1], at[i][0] - C[0]) / R, kids = near[i].map(x => x[0]).filter(j => !c.includes(j) && at[j] === undefined); kids.forEach((j, q) => { const a = out + (kids.length > 1 ? (q ? 38 : -38) : 0); put(j, i, a); go(j, i, a, rnd() < 0.5 ? 1 : -1); }); }); };
      const go = (i, from, head, turn) => {
        if (ring && ring.includes(i)) return lay(ring, head, i);
        let kids = near[i].map(x => x[0]).filter(j => j !== from).sort((a, b) => deep(b, i) - deep(a, i)); if (rnd() < 0.35) kids.reverse();
        const st = near[i].some(x => x[1] === 3) || near[i].filter(x => x[1] === 2).length > 1, t = rnd() < 0.2 ? -turn : turn, angle = st ? [0] : kids.length === 3 ? [60, -30, -90] : kids.length === 2 ? [60, -60] : [60];
        kids.forEach((j, k) => { const h = head + t * angle[k]; put(j, i, h); go(j, i, h, k ? t : -t); });
      };
      if (ring) { const f = ring[v % ring.length]; at[f] = [0, 0]; lay(ring, ring.length === 6 ? 30 : ring.length === 4 ? 45 : [0, 30, 90, 180, 60, -90][v % 6], f); }
      else { const ends = near.map((_, i) => i).filter(i => near[i].length < 2), s = ends.sort((a, b) => deep(b, -1) - deep(a, -1))[v % Math.min(3, ends.length)] || 0; at[s] = [0, 0]; if (near[s].length) { const j = near[s][0][0]; put(j, s, -30); go(j, s, -30, 1); } }
      let gap = 2; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (!near[a].some(x => x[0] === b)) gap = Math.min(gap, Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]));
      const ys = at.map(p => p[1]), xs = at.map(p => p[0]), tall = Math.max(...ys) - Math.min(...ys), wide = Math.max(...xs) - Math.min(...xs), score = Math.min(gap, 0.95) * 10 - tall * 0.35 + wide * 0.1;
      if (!best || score > best.score + 1e-9) best = { score, at, gap };
    }
    best.at.gap = best.gap; if (memo.size > 400) memo.clear(); memo.set(id, best.at); return best.at;
  }

  root.Mol = { MAXC, VAL, HALO, STEM, GROUP, RANK, graph, used, free, copy, formula, canon, ringOf, isBenzene, groups, describe, read, layout, sub, addBenzene, addChain };
  if (typeof module !== 'undefined') module.exports = root.Mol;
})(typeof window !== 'undefined' ? window : globalThis);
