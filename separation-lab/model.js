// Separation Lab model. A jar is a list of parts and how much of each is in it: { sand: 40, water: 100 } (g or mL).
// apply(tool, parts) works out what each technique really does to any jar, from the properties of the parts.
// Nothing about the order of steps is written into the missions: a bad order fails because of these rules.
(function (root) {
  'use strict';
  // size: big (stays on the sieve), small (through the sieve, caught by filter paper), tiny (a lot gets through the paper)
  const SUB = {
    gravel: { name: 'gravel', size: 'big', hard: true }, clips: { name: 'steel paper clips', size: 'big', hard: true, magnetic: true }, rice: { name: 'rice', size: 'big' },
    sand: { name: 'sand', size: 'small' }, iron: { name: 'iron filings', size: 'small', magnetic: true }, sawdust: { name: 'sawdust', size: 'small', floats: true }, flour: { name: 'flour', size: 'small', paste: true },
    salt: { name: 'salt', size: 'small', soluble: true }, clay: { name: 'fine clay', size: 'tiny' }, cells: { name: 'blood cells', size: 'tiny' },
    seeds: { name: 'seeds', size: 'small' }, husks: { name: 'husks', size: 'small', floats: true, light: true },
    water: { name: 'water', liquid: true, boils: 100 }, plasma: { name: 'plasma', liquid: true, boils: 100 }, ethanol: { name: 'ethanol', liquid: true, boils: 78 }, oil: { name: 'oil', liquid: true, layer: true },
    red: { name: 'red dye', soluble: true, dye: true, travel: 0.42 }, blue: { name: 'blue dye', soluble: true, dye: true, travel: 0.86 }, yellow: { name: 'yellow dye', soluble: true, dye: true, travel: 0.64 },
    rust: { name: 'rust', size: 'small' }, dough: { name: 'sticky dough', size: 'small' },
  };
  const START = { gravel: 60, clips: 20, rice: 50, sand: 40, iron: 25, sawdust: 15, flour: 40, salt: 20, clay: 15, cells: 45, seeds: 40, husks: 10, water: 100, plasma: 55, ethanol: 60, oil: 40, red: 1, blue: 1, yellow: 1 };
  const jar = (...keys) => Object.fromEntries(keys.map(k => [k, START[k]]));

  const TOOLS = {
    sieve: { name: 'Sieve', property: 'Particle size', does: 'A sieve has holes in it. Small bits fall through the holes, and big bits stay on top.', like: 'Sifting sand at the beach. The sand falls through and the shells stay behind.', real: 'Gardeners sieve soil to take out stones.' },
    magnet: { name: 'Magnet', property: 'Magnetism', does: 'Iron and steel stick to a magnet. Sand, salt, wood and most other things don’t. Put the magnet in a plastic bag first, so that the iron is easy to take off.', like: 'Picking up spilled pins with a fridge magnet.', real: 'Recycling centres pull steel cans out of rubbish with giant magnets.' },
    water: { name: 'Add water', property: 'Solubility', does: 'Some solids dissolve in water. Their particles spread out until they are too small to see. Other solids don’t dissolve. This step doesn’t separate anything yet, but it sets up the next step.', like: 'Kids running onto a crowded oval. They are still there, but you can’t pick them out.', real: 'Leaching: some Aboriginal Peoples leave cut cycad seeds in running water, which dissolves the poison and carries it away.' },
    filter: { name: 'Filter', property: 'Particle size', does: 'Filter paper is like a sieve with very tiny holes. The liquid drips through, and undissolved solid is caught. The solid on the paper is the residue. The liquid that comes through is the filtrate.', like: 'A tea bag. The tea comes through and the leaves stay behind.', real: 'Water treatment plants, pool filters and face masks.' },
    decant: { name: 'Decant', property: 'Density', does: 'Wait until the dense solid sinks. Then slowly pour the liquid off the top. It is quick, but a little liquid always stays behind.', like: 'Pouring the water off rice after you rinse it.', real: 'Pouring juice carefully so that the pulp stays in the jug.' },
    skim: { name: 'Skim', property: 'Density', does: 'Some solids are less dense than water, so they float. Scoop them off the top.', like: 'Scooping leaves out of a swimming pool with a net.', real: 'Recycling centres float light plastics away from heavy ones.' },
    funnel: { name: 'Separating funnel', property: 'Density', does: 'Oil and water don’t mix, so they make two layers. The denser liquid is at the bottom. Open the tap to let it out, and close the tap before the top layer comes.', like: 'Letting the water out of a bath. The bottom drains first.', real: 'Cleaning up oil spills, or taking the fat out of gravy.' },
    centrifuge: { name: 'Centrifuge', property: 'Density', does: 'Some bits are so small that they take hours or days to sink. A centrifuge spins the tubes very fast, which packs the denser bits at the bottom. Then you pour off the liquid.', like: 'The Gravitron ride at the Show, which pins you against the wall.', real: 'Hospitals spin blood to separate the cells from the plasma.' },
    evaporate: { name: 'Evaporate', property: 'Boiling point', does: 'Heat a solution. The water turns into a gas and escapes into the air. The dissolved solid can’t evaporate, so it stays in the basin.', like: 'Salt left on your skin after you dry off at the beach.', real: 'Salt farms let the Sun evaporate sea water in wide, shallow ponds.' },
    distil: { name: 'Distil', property: 'Boiling point', does: 'Boil the liquid, then cool the gas in a cold tube called a condenser. It turns back into a liquid, and you catch it. The liquid with the lowest boiling point comes off first.', like: 'Water drops on a cold bathroom mirror after a hot shower.', real: 'Some desalination plants make drinking water from sea water in this way.' },
    chroma: { name: 'Chromatography', property: 'Solubility', does: 'Put a small, strong spot of ink on paper and stand the paper in a little water. The water climbs up and carries the dyes. Each dye travels a different distance.', like: 'A running race. Everyone starts on the same line, and soon they are spread out.', real: 'Forensic scientists compare the ink in a note with the ink in a pen.' },
    winnow: { name: 'Winnow', property: 'Density', does: 'Toss the mixture in the air. The wind carries the light husks away, and the denser seeds fall back into the dish.', like: 'On a windy day, a chip packet blows away but an apple doesn’t.', real: 'The Alyawarre People of the Northern Territory clean many kinds of seed by winnowing in a coolamon, a shallow wooden dish. It takes great skill.' },
  };

  const has = (p, k) => (p[k] || 0) > 0.01;
  const keys = p => Object.keys(p).filter(k => has(p, k));
  const some = (p, prop) => keys(p).filter(k => SUB[k][prop]);
  const liquids = p => some(p, 'liquid'), watery = p => liquids(p).filter(k => k !== 'oil');
  const isWet = p => liquids(p).length > 0;
  const dissolved = p => (watery(p).length ? some(p, 'soluble') : []);
  const solids = p => keys(p).filter(k => !SUB[k].liquid && !dissolved(p).includes(k));
  const total = p => keys(p).reduce((s, k) => s + p[k], 0);
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const names = a => list(a.map(k => SUB[k].name));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const be = (a, one, many) => (a.length > 1 || /s$/.test(SUB[a[0]].name) ? many : one);

  function describe(p) {
    const k = keys(p); if (!k.length) return 'empty';
    const d = dissolved(p), dye = d.some(x => SUB[x].dye), w = watery(p), bits = solids(p).filter(x => x !== 'rust' && !SUB[x].dye).map(x => (has(p, 'rust') && SUB[x].magnetic ? 'rusty ' : '') + SUB[x].name);
    if (!w.length && some(p, 'dye').length) bits.push('dry ink');
    if (has(p, 'oil')) bits.push('oil');
    if (w.length) bits.push((d.includes('salt') ? 'salty ' : '') + (dye ? 'inky ' : '') + list(w.map(x => SUB[x].name)));
    return list(bits);
  }
  // Splits a jar. f(k) is the share of part k that goes to the first new jar.
  function split(p, f) {
    const a = {}, b = {}, host = has(p, 'iron') ? 'iron' : 'clips';
    keys(p).forEach(k => { const s = f(k === 'rust' ? host : k); if (s > 0) a[k] = p[k] * s; if (s < 1) b[k] = p[k] * (1 - s); });
    return [a, b];
  }
  // Damp iron starts to rust. It is a new substance, so no separation technique can undo it.
  function rusting(p) {
    if (!has(p, 'water') || has(p, 'rust')) return p;
    const q = Object.assign({}, p); ['iron', 'clips'].forEach(k => { if (has(q, k)) { q.rust = (q.rust || 0) + q[k] * 0.12; q[k] *= 0.88; } }); return q;
  }

  // Returns { out: [{ parts, where }], status, note, fail }. status: ok (separated or changed), mess (it worked, but something went wrong), none (no change).
  function apply(tool, input) {
    const none = (note, fail) => ({ out: [{ parts: input, where: 'No change' }], status: 'none', note, fail: fail || 'nothing' });
    const p = tool === 'water' ? input : rusting(input), wet = isWet(p), sol = solids(p), dis = dissolved(p);
    const two = (parts, w1, w2, note, status, fail) => ({ out: [{ parts: parts[0], where: w1 }, { parts: parts[1], where: w2 }].filter(o => keys(o.parts).length), status: status || 'ok', note, fail });
    const rustNote = has(p, 'rust') && !has(input, 'rust') ? ' But the iron got wet, so it has started to <b>rust</b>.' : '';
    const done = (r) => { if (rustNote && r.status === 'ok') { r.status = 'mess'; r.note += rustNote; } return r; };

    if (tool === 'sieve') {
      const big = sol.filter(k => SUB[k].size === 'big');
      if (!big.length) return none('Everything fell straight through. All of the bits are smaller than the holes.', 'through');
      if (big.length === keys(p).length) return none(`Nothing fell through. ${cap(names(big))} ${be(big, 'is', 'are')} bigger than the holes.`);
      const r = split(p, k => (big.includes(k) ? 1 : 0));
      return done(two(r, 'On the sieve', 'Fell through', `${cap(names(big))} stayed on the sieve. The rest was small enough to fall through the holes.`));
    }
    if (tool === 'magnet') {
      const mag = some(p, 'magnetic');
      if (!mag.length) return none('Nothing stuck to the magnet. Nothing in this jar is made of iron or steel.');
      if (mag.length === sol.length && !wet) return none('Everything stuck to the magnet, so nothing was separated.');
      return done(two(split(p, k => (mag.includes(k) ? 1 : 0)), 'On the magnet', 'Left behind', `The magnet pulled out the ${names(mag)}. Nothing else in the jar is magnetic.`));
    }
    if (tool === 'water') {
      if (has(p, 'water')) return none('This jar already has water in it. More water won’t change anything.', 'already');
      const q = Object.assign({}, p, { water: 100 }), s = some(p, 'soluble'), rest = keys(p).filter(k => !SUB[k].soluble && !SUB[k].liquid);
      if (has(q, 'flour')) { q.dough = q.flour; delete q.flour; return { out: [{ parts: q, where: 'In the beaker' }], status: 'mess', note: 'The flour turned into <b>sticky dough</b>, and it is stuck to everything. You can’t get the dry flour back now.' }; }
      return { out: [{ parts: q, where: 'In the beaker' }], status: 'ok', note: (s.length ? `The ${names(s)} <b>dissolved</b>. ${s.length > 1 ? 'They are' : 'It is'} still there, but the particles are too small to see.` : 'Nothing dissolved.') + (rest.length ? ` ${s.length ? 'The ' + names(rest) + ' didn’t dissolve.' : ''}${rest.some(k => SUB[k].floats) ? ' Look: the ' + names(rest.filter(k => SUB[k].floats)) + ' floated to the top.' : ''}` : '') + (s.includes('salt') && !rest.length ? ' Now you have salty water.' : '') };
    }
    if (tool === 'filter') {
      if (!wet) return none('The dry bits just sat on the paper. You need a <b>liquid</b> to carry things through the tiny holes.', 'dry');
      const hard = sol.filter(k => SUB[k].hard);
      if (hard.length) return none(`Rip! The ${names(hard)} <b>tore the wet paper</b>, and everything fell through. Take big, heavy pieces out before you filter.`, 'tear');
      if (!sol.length) return none(`It all went straight through. ${dis.length ? `The ${names(dis)} ${be(dis, 'is', 'are')} <b>dissolved</b>, so the particles are far smaller than the holes in the paper.` : 'There is no solid here for the paper to catch.'}`, 'through');
      const tiny = sol.filter(k => SUB[k].size === 'tiny');
      const r = split(p, k => (tiny.includes(k) ? 0.4 : sol.includes(k) ? 1 : 0));
      if (tiny.length) return done(two(r, 'Residue on the paper', 'Filtrate in the beaker', `The liquid is <b>still cloudy</b>. The ${names(tiny)} bits are so small that a lot of them went through the paper.`, 'mess'));
      return done(two(r, 'Residue on the paper', 'Filtrate in the beaker', `The ${names(sol)} ${be(sol, 'was', 'were')} caught by the paper, and then left to dry. The liquid dripped through${dis.length ? `, and the dissolved ${names(dis)} went with it` : ''}.`));
    }
    if (tool === 'decant') {
      if (!wet) return none('There is no liquid to pour off.');
      const sunk = sol.filter(k => !SUB[k].floats && SUB[k].size !== 'tiny');
      if (!sunk.length) return none(sol.some(k => SUB[k].size === 'tiny') ? 'The bits are so small that they stay mixed through the liquid. Nothing sank, so you would pour out everything.' : sol.length ? 'Nothing sank to the bottom. The solid is floating, so it would pour out too.' : 'Nothing sank to the bottom, so there is nothing to pour the liquid off.');
      return done(two(split(p, k => (sunk.includes(k) ? 0 : 0.9)), 'Poured off', 'Left in the jar', `Most of the liquid poured off the ${names(sunk)}. But a little liquid <b>stayed behind</b>${dis.length ? ', and it still has ' + names(dis) + ' in it' : ''}.`, 'mess'));
    }
    if (tool === 'skim') {
      const fl = sol.filter(k => SUB[k].floats);
      if (!wet) return none(fl.length ? 'Nothing is floating yet. Things can only float if there is a liquid.' : 'There is no liquid here, so nothing can float.');
      if (!fl.length) return none(has(p, 'oil') && watery(p).length ? 'The spoon got some oil, but it picked up water too. For two liquids, there is a better tool.' : 'Nothing is floating on top.');
      return done(two(split(p, k => (fl.includes(k) ? 1 : 0)), 'Scooped off the top', 'Left in the jar', `The ${names(fl)} ${be(fl, 'is', 'are')} less dense than water, so you could scoop ${be(fl, 'it', 'them')} off the top and leave ${be(fl, 'it', 'them')} to dry.`));
    }
    if (tool === 'funnel') {
      if (!wet) return none('There is no liquid here, so nothing can run out of the tap.', 'dry');
      if (sol.length) return none(`The ${names(sol)} <b>blocked the tap</b>. Take the solid out before you use a separating funnel.`, 'block');
      if (!has(p, 'oil') || !watery(p).length) return none('There is only one layer. A separating funnel needs two liquids that don’t mix.');
      return done(two(split(p, k => (k === 'oil' ? 1 : 0)), 'Top layer', 'Bottom layer', `Water is denser than oil, so the water ran out first. The oil stayed in the funnel.${dis.length ? ` The dissolved ${names(dis)} went with the water.` : ''}`));
    }
    if (tool === 'centrifuge') {
      if (!wet) return none('The bits rattled around, but nothing moved apart. A centrifuge needs a liquid.');
      if (sol.some(k => SUB[k].hard)) return none(`Stop! The ${names(sol.filter(k => SUB[k].hard))} could <b>smash the tubes</b>. Take out the big pieces first.`, 'stop');
      const down = sol.filter(k => !SUB[k].floats);
      if (!down.length) return none(dis.length ? `The ${names(dis)} ${be(dis, 'is', 'are')} dissolved. Spinning can’t pull dissolved particles out of a solution.` : 'There are no solid bits here to spin to the bottom.');
      return done(two(split(p, k => (down.includes(k) ? 1 : 0)), 'Packed at the bottom', 'Liquid on top', `Spinning packed the ${names(down)} tightly at the bottom. The clear liquid was then poured off.${dis.length ? ` The dissolved ${names(dis)} stayed in the liquid.` : ''}`));
    }
    if (tool === 'evaporate') {
      if (has(p, 'ethanol')) return none('Stop! Ethanol vapour can <b>catch fire</b> near a flame. Use a method that keeps the vapour inside the glass.', 'stop');
      if (!watery(p).length) return none(has(p, 'oil') ? 'Oil doesn’t boil away like water. It just gets hot and smoky, so stop heating.' : 'There is no liquid here to evaporate.');
      const left = Object.assign({}, p); watery(p).forEach(k => delete left[k]);
      if (!keys(left).length) return { out: [{ parts: {}, where: 'In the basin' }], status: 'mess', note: 'The water all escaped into the air. Now the basin is <b>empty</b>.' };
      const k = keys(left).filter(x => x !== 'rust'), mixed = k.filter(x => !SUB[x].dye).length + (k.some(x => SUB[x].dye) ? 1 : 0) > 1;
      const note = dis.length && !sol.length && !has(p, 'oil') ? `The water escaped into the air, and the ${names(dis)} stayed in the basin.` : mixed ? `The water has gone, but the ${names(k)} are now <b>mixed together</b> in the basin.` : `The water escaped into the air and left the ${names(k)} dry.`;
      return done({ out: [{ parts: left, where: 'In the basin' }], status: mixed ? 'mess' : 'ok', note });
    }
    if (tool === 'distil') {
      const w = watery(p).sort((a, b) => SUB[a].boils - SUB[b].boils);
      if (!w.length) return none(has(p, 'oil') ? 'This oil doesn’t boil until it is far hotter than water, so nothing came through.' : 'There is no liquid here to boil.');
      if (keys(p).length === 1) return none(`The ${SUB[w[0]].name} boiled, cooled and came back as ${SUB[w[0]].name}. It was already pure.`);
      const rest = keys(p).filter(k => k !== w[0] && k !== 'rust');
      const note = w.length > 1 ? 'Ethanol boils at 78 °C and water boils at 100 °C. The flask was kept near 78 °C, so the ethanol came over first.' : `The water boiled at 100 °C, turned back into a liquid in the condenser, and was caught. The ${names(rest)} stayed in the flask.`;
      return done(two(split(p, k => (k === w[0] ? 1 : 0)), 'Distillate in the beaker', 'Left in the flask', note));
    }
    if (tool === 'chroma') {
      const dyes = some(p, 'dye'), out = [{ parts: input, where: 'The rest of the jar' }];
      if (!dyes.length) return none('No coloured spots. There are no dyes in this jar.', 'blank');
      if (has(p, 'oil') || sol.some(k => !SUB[k].soluble)) return none(`The ${names(keys(p).filter(k => k === 'oil' || (sol.includes(k) && !SUB[k].soluble)))} <b>smeared</b> across the paper, so you can’t see separate spots. Take the bits out first.`, 'smear');
      if (watery(p).length) return none('The spots are <b>too faint</b> to see. There is too much water and not enough dye. How could you make the ink stronger?', 'faint');
      return { out, status: 'ok', found: dyes, note: dyes.length > 1 ? `The ink is a mixture of ${dyes.length} dyes: ${names(dyes)}. Each dye travelled a different distance.` : `There is only one spot, so this is a single dye: ${names(dyes)}.` };
    }
    if (tool === 'winnow') {
      const light = some(p, 'light');
      if (wet) return none('Wet bits stick together, so the wind can’t carry them away.');
      if (!light.length) return none('Nothing blew away. Everything here is too heavy for a light wind.');
      return two(split(p, k => (light.includes(k) ? 1 : 0)), 'Blown away', 'In the dish', `The wind carried the light ${names(light)} away. The denser ${names(keys(p).filter(k => !light.includes(k)))} fell back into the dish.`);
    }
    throw new Error('Unknown tool ' + tool);
  }

  // ---- marking: how well was one part separated? ------------------------------------------------------------------
  function grade(k, start, jars) {
    let best = null;
    jars.forEach(j => { if (!has(j, k)) return; const pure = j[k] / total(j), got = j[k] / start[k]; if (!best || pure * got > best.pure * best.got) best = { pure, got, j }; });
    const left = jars.reduce((s, j) => s + (j[k] || 0), 0) / start[k], nm = SUB[k].name, liquid = SUB[k].liquid, It = /s$/.test(nm) ? 'They are' : 'It is';
    if (k === 'flour' && jars.some(j => has(j, 'dough'))) return { level: 'no', why: 'It turned into dough when it got wet.' };
    if (!best || left < 0.3) return { level: 'no', why: liquid ? 'It escaped into the air. If you want to keep a liquid, don’t evaporate it.' : 'There is none left.' };
    const others = keys(best.j).filter(x => x !== k);
    if (best.pure >= 0.97 && best.got >= 0.95) return { level: 'clean', why: 'Clean and separate.' };
    const ok = best.pure >= (liquid ? 0.97 : 0.85) && best.got >= 0.6;
    if (ok) return { level: 'ok', why: has(best.j, 'rust') ? `${It} a bit rusty, because the iron got wet.` : best.pure < 0.97 ? `There is still a little ${names(others)} mixed in.` : 'Some of it was left behind in another jar.' };
    if (best.pure >= 0.97) return { level: 'no', why: 'Too much of it is still in another jar.' };
    if (!liquid && others.length === 1 && others[0] === 'water') return { level: 'no', why: dissolved(best.j).includes(k) ? `${It} still dissolved in water.` : `${It} still wet.` };
    return { level: 'no', why: `${It} still mixed with ${names(others.filter(x => x !== 'rust'))}.` };
  }
  function check(m, jars, found) {
    const parts = m.identify ? [] : m.want.map(k => Object.assign({ k }, grade(k, m.start, jars)));
    if (m.identify) { const right = some(m.start, 'dye').every(k => (found || []).includes(k)); parts.push({ k: 'dyes', level: right ? 'clean' : 'no', why: right ? 'You can see every dye.' : 'You can’t see clear, separate spots yet.' }); }
    const stars = parts.every(x => x.level === 'clean') ? 3 : parts.every(x => x.level !== 'no') ? 2 : parts.some(x => x.level !== 'no') ? 1 : 0;
    return { parts, stars };
  }

  // Finds the shortest method that gives a perfect result, starting from any set of jars. Used for hints, and to check every mission.
  function solve(m, jars, limit) {
    const id = js => js.map(j => keys(j).sort().map(k => k + Math.round(j[k] * 10)).join()).sort().join('|');
    let front = [{ jars, path: [], found: null }]; const seen = new Set([id(jars)]);
    if (check(m, jars).stars === 3) return [];
    for (let d = 0; d < (limit || 7) && front.length; d++) {
      const next = [];
      for (const s of front) for (let i = 0; i < s.jars.length; i++) {
        const j = s.jars[i]; if (keys(j).length < 2) continue;
        for (const tool of m.tools) {
          const r = apply(tool, j); if (r.status === 'none') continue;
          const js = [...s.jars.slice(0, i), ...r.out.map(o => o.parts), ...s.jars.slice(i + 1)], path = [...s.path, { tool, jar: i, parts: j }];
          if (check(m, js, r.found).stars === 3) return path;
          const key = id(js); if (!seen.has(key)) { seen.add(key); next.push({ jars: js, path }); }
        }
      }
      front = next;
    }
    return null;
  }

  // ---- things to try -------------------------------------------------------------------------------------------------
  // Explore: three jars for each technique. One or two work, and the others show what the technique can't do.
  const TRY = {
    sieve: [jar('gravel', 'sand'), jar('sand', 'salt'), jar('gravel', 'water')], magnet: [jar('iron', 'sand'), jar('sand', 'gravel'), jar('clips', 'rice')],
    water: [jar('sand', 'salt'), jar('sand', 'sawdust'), jar('rice', 'flour')], filter: [jar('sand', 'water'), jar('salt', 'water'), jar('gravel', 'sand', 'water')],
    decant: [jar('sand', 'water'), jar('clay', 'water'), jar('salt', 'water')], skim: [jar('sawdust', 'water'), jar('sawdust', 'sand'), jar('sand', 'water')],
    funnel: [jar('oil', 'water'), jar('ethanol', 'water'), jar('oil', 'water', 'sand')], centrifuge: [jar('cells', 'plasma'), jar('salt', 'water'), jar('clay', 'water')],
    evaporate: [jar('salt', 'water'), jar('sand', 'salt', 'water'), jar('ethanol', 'water')], distil: [jar('salt', 'water'), jar('ethanol', 'water'), jar('sand', 'salt')],
    chroma: [jar('red', 'blue', 'yellow'), jar('blue'), jar('red', 'blue', 'sand', 'water')], winnow: [jar('seeds', 'husks'), jar('sand', 'gravel'), jar('seeds', 'husks', 'water')],
  };
  // For Explore, "Add water" counts as useful when it treats the parts differently, and a single dye isn't a mixture to separate.
  const useful = (tool, p) => { const r = apply(tool, p); return tool === 'chroma' ? !!r.found && r.found.length > 1 : tool === 'water' ? !has(p, 'flour') && r.status === 'ok' : tool === 'evaporate' ? r.status === 'ok' : r.out.length > 1; };

  const PICK = [
    { parts: jar('sand', 'water'), job: 'Get clean, dry sand out of sandy water.', opts: ['magnet', 'filter', 'chroma', 'sieve'], right: 'filter' },
    { parts: jar('iron', 'sand'), job: 'Someone dropped iron filings in the sandpit. Get them out.', opts: ['sieve', 'filter', 'magnet', 'evaporate'], right: 'magnet' },
    { parts: jar('salt', 'water'), job: 'You want the salt, and you don’t care about the water.', opts: ['filter', 'evaporate', 'funnel', 'decant'], right: 'evaporate' },
    { parts: jar('salt', 'water'), job: 'You are stuck on an island. You want the <b>water</b>.', opts: ['evaporate', 'filter', 'centrifuge', 'distil'], right: 'distil' },
    { parts: jar('gravel', 'sand'), job: 'You are making a path. Separate the gravel from the sand.', opts: ['sieve', 'magnet', 'filter', 'distil'], right: 'sieve' },
    { parts: jar('oil', 'water'), job: 'Salad oil has been mixed with water. Get both liquids back.', opts: ['filter', 'funnel', 'sieve', 'evaporate'], right: 'funnel' },
    { parts: jar('red', 'yellow', 'blue'), job: 'A note was written in black ink. Which dyes are in the ink?', opts: ['chroma', 'sieve', 'magnet', 'filter'], right: 'chroma' },
    { parts: jar('cells', 'plasma'), job: 'A hospital needs the blood cells separated from the plasma. They sink far too slowly.', opts: ['decant', 'filter', 'centrifuge', 'magnet'], right: 'centrifuge' },
    { parts: jar('ethanol', 'water'), job: 'Separate ethanol (boils at 78 °C) from water (boils at 100 °C).', opts: ['funnel', 'evaporate', 'filter', 'distil'], right: 'distil' },
    { parts: jar('sawdust', 'water'), job: 'Sawdust is floating on a bucket of water. What is the quickest way to get it off?', opts: ['skim', 'decant', 'magnet', 'funnel'], right: 'skim' },
  ];

  const T1 = ['sieve', 'magnet', 'water', 'filter', 'evaporate'], T2 = [...T1, 'decant', 'skim', 'funnel'], T3 = [...T2, 'distil', 'chroma'], T4 = [...T3, 'centrifuge'];
  const LEVELS = ['Warm up', 'Watch the order', 'Think ahead', 'Expert'];
  // why: [question, [[answer, feedback]], index of the right answer]
  const MISSIONS = [
    { level: 0, title: 'The dropped toolbox', tools: T1, parts: ['gravel', 'sand', 'iron'], story: 'A toolbox fell on the driveway. Iron filings are mixed with sand and gravel.', why: ['Would it matter if you swapped the magnet and the sieve?', [['Yes, only one order works', 'Try it both ways and see.'], ['No, both orders work', 'Each step uses a different property, and neither step spoils the other one. Sometimes the order doesn’t matter. In the next missions, it will.']], 1] },
    { level: 0, title: 'Kitchen disaster', tools: T1, parts: ['rice', 'flour', 'clips'], story: 'Rice, flour and steel paper clips all fell on the floor. The cook wants everything back, and wants it dry.', why: ['Why was adding water a bad idea here?', [['Flour turns into dough, and you can’t undo that', 'A step that ruins one of the parts is never a good step, even if it helps with another part.'], ['Rice dissolves in water', 'Rice doesn’t dissolve. Think about the flour.'], ['Paper clips float', 'Steel is much denser than water, so they sink.']], 0] },
    { level: 0, title: 'Sand in the salt', tools: T1, parts: ['sand', 'salt'], story: 'Someone knocked a bag of salt into a bucket of dry sand. Get both of them back.', why: ['Why do you filter <b>before</b> you evaporate?', [['Filtering is faster', 'That may be true, but it isn’t the reason.'], ['The salt has to be dissolved when the sand is caught', 'While the salt is dissolved, it goes through the paper and the sand doesn’t. If you evaporate first, the salt turns solid again and is mixed with the sand.'], ['Hot sand would burn the paper', 'You could let it cool. Think about where the salt is.']], 1] },
    { level: 1, title: 'Iron, sand and salt', tools: T2, parts: ['iron', 'sand', 'salt'], story: 'Three dry solids, all about the same size. Get each one back clean.', why: ['Why should the magnet come first?', [['Iron rusts when it gets wet', 'Use the magnet while everything is dry. A magnet does work in water, but the damp iron starts to rust.'], ['Magnets don’t work in water', 'They do! But something else happens to wet iron.'], ['Salt is a little bit magnetic', 'Salt isn’t magnetic.']], 0] },
    { level: 1, title: 'Oily sand', tools: T2, parts: ['oil', 'water', 'sand'], story: 'Oil leaked onto a wet beach. Get back the oil, the water and the sand.', why: ['Why must the sand come out before you use the separating funnel?', [['Sand dissolves in oil', 'Sand doesn’t dissolve in oil or in water.'], ['Sand blocks the tap', 'Sand is the densest part, so it sinks into the narrow tap. Filter first, and then use the funnel.'], ['Sand makes the oil sink', 'Oil still floats on water, with or without sand.']], 1] },
    { level: 1, title: 'The carpenter’s beach', tools: T2, parts: ['sawdust', 'sand', 'salt'], story: 'A carpenter worked at the beach. Now there is sawdust in the salty sand. Get back all three.', why: ['What did the water do for you?', [['It only washed things', 'It did two more useful jobs. Look at your jars again.'], ['It dissolved the salt and made the sawdust float', 'One step got two parts ready: the sawdust to skim, and the salt to go through the filter. That is good planning.'], ['It dissolved the sawdust', 'Sawdust doesn’t dissolve. It floated.']], 1] },
    { level: 2, title: 'Shipwreck', tools: T3, parts: ['oil', 'sand', 'salt', 'water'], story: 'You are on an island with a bucket of oily, sandy sea water. You need drinking water. You also want the oil for a lamp, the salt for your fish, and the sand for your garden.', why: ['Why was distilling better than evaporating at the end?', [['It keeps the water <b>and</b> the salt', 'Evaporating gives you only the salt, because the water escapes. Before you choose a step, check which parts you need to keep.'], ['It uses less heat', 'You boil the water in both methods.'], ['Salt can’t be evaporated from water', 'You can get salt by evaporating. But what would happen to your drinking water?']], 0] },
    { level: 2, title: 'After the storm', tools: T3, parts: ['gravel', 'sand', 'iron', 'salt'], story: 'A storm mixed up four dry piles in the school shed. Get back all four.', why: ['Which two jobs should be done while everything is still dry?', [['Dissolving and filtering', 'Those two need water.'], ['The sieve and the magnet', 'Gravel can tear wet filter paper, and wet iron rusts. Do the dry steps first, and add water only when you need it.'], ['Evaporating and skimming', 'Those two need a liquid.']], 1] },
    { level: 2, title: 'The ransom note', tools: T3, parts: ['red', 'blue', 'sand', 'water'], identify: true, story: 'Police pulled a pen out of a sandy puddle. Its ink has leaked into the water. Find out which dyes are in the ink.', why: ['Why did you need to evaporate before the chromatography?', [['To get rid of the sand', 'Evaporating leaves the sand behind with the dye. The filter took out the sand.'], ['To make the ink strong enough to see', 'Weak ink makes faint spots. With less water, the dye is more concentrated.'], ['Because dyes only move when they are hot', 'Chromatography works at room temperature.']], 1] },
    { level: 3, title: 'Cloudy creek', tools: T4, parts: ['gravel', 'clay', 'salt', 'water'], want: ['gravel', 'salt', 'water'], story: 'This creek water has gravel, very fine clay and salt in it. Get back the gravel, the salt and clean water. You can throw away the clay.', why: ['Why wasn’t filter paper good enough for the clay?', [['Clay dissolves in water', 'Clay makes water cloudy, so it isn’t dissolved. A solution is clear.'], ['Clay is less dense than water', 'Clay does sink, but very slowly.'], ['Clay bits are so small that many go through', 'They are also too small to settle quickly. A centrifuge packs them down in minutes.']], 2] },
    { level: 3, title: 'Science lab clean-up', tools: T4, parts: ['ethanol', 'water', 'salt', 'sand'], story: 'Ethanol, water, salt and sand have all gone into one beaker. The teacher wants all four back, and nobody hurt.', why: ['Why did you need to distil twice?', [['The first time didn’t work', 'It did work. What did you collect each time?'], ['Ethanol boils first, and then water', 'Ethanol boils at 78 °C and water boils at 100 °C. Each one comes over at its own temperature, and the salt stays in the flask.'], ['The salt had to be boiled as well', 'Salt boils at more than 1400 °C, so it stays in the flask.']], 1] },
    { level: 3, title: 'The tip truck', tools: T4, parts: ['gravel', 'iron', 'sawdust', 'sand', 'salt'], story: 'The biggest mess of all: five dry solids in one pile. Plan the whole method before you start.', why: ['Which plan is the best way to think about a big mixture?', [['Start with evaporation, because it is the most powerful', 'There is nothing to evaporate yet, and evaporating can mix things together again.'], ['Do the dry steps first, then add water, and get dissolved parts back last', 'That works for most mixtures. Always check: will this step spoil something that I need later?'], ['Use every tool once', 'You only need the tools that match a property of your mixture.']], 1] },
  ].map((m, i) => Object.assign({ n: i + 1, want: m.want || m.parts, start: jar(...m.parts) }, m));

  // A random mixture that is always possible. rnd() gives a number from 0 to 1.
  function surprise(rnd) {
    for (let tries = 0; tries < 200; tries++) {
      const wet = rnd() < 0.45, pool = wet ? ['gravel', 'sand', 'sawdust', 'salt', 'oil', 'ethanol', 'clay'] : ['gravel', 'iron', 'sand', 'sawdust', 'salt', 'iron'], parts = wet ? ['water'] : [], size = 3 + Math.floor(rnd() * 3);
      while (parts.length < size) { const k = pool[Math.floor(rnd() * pool.length)]; if (!parts.includes(k)) parts.push(k); if (parts.length >= new Set(pool).size + (wet ? 1 : 0)) break; }
      if (parts.includes('oil') && parts.includes('ethanol')) continue;
      const m = { n: 0, level: 4, title: 'Surprise mixture', tools: T4, parts, want: parts.filter(k => k !== 'clay'), start: jar(...parts), story: `This jar has ${names(parts)} in it. Get ${parts.includes('clay') ? 'everything except the clay' : 'every part'} back, clean and separate.` };
      const s = solve(m, [m.start], 7); if (s && s.length >= 3) { m.best = s.length; return m; }
    }
    return null;
  }

  // Same steps, two orders. Each plan is a list of tools, used on the jar that still has the most parts in it.
  const PLANS = [
    { title: 'Sand and salt', start: jar('sand', 'salt'), want: ['sand', 'salt'], a: ['water', 'filter', 'evaporate'], b: ['water', 'evaporate', 'filter'], right: 'a' },
    { title: 'Iron, sand and salt', start: jar('iron', 'sand', 'salt'), want: ['iron', 'sand', 'salt'], a: ['water', 'filter', 'magnet', 'evaporate'], b: ['magnet', 'water', 'filter', 'evaporate'], right: 'b' },
    { title: 'Oil, water and sand', start: jar('oil', 'water', 'sand'), want: ['oil', 'water', 'sand'], a: ['funnel', 'filter'], b: ['filter', 'funnel'], right: 'b' },
    { title: 'Gravel, sand and iron', start: jar('gravel', 'sand', 'iron'), want: ['gravel', 'sand', 'iron'], a: ['sieve', 'magnet'], b: ['magnet', 'sieve'], right: 'both' },
  ];
  const canUse = { filter: isWet, evaporate: isWet, funnel: p => has(p, 'oil'), magnet: p => some(p, 'magnetic').length, sieve: p => keys(p).some(k => SUB[k].size === 'big'), water: p => !isWet(p) };
  function runPlan(start, tools) {
    let jars = [start]; const steps = [];
    tools.forEach(tool => {
      let i = 0, best = -1; jars.forEach((j, n) => { const s = keys(j).length + (canUse[tool](j) ? 10 : 0); if (s > best) { best = s; i = n; } });
      const r = apply(tool, jars[i]); steps.push({ tool, input: jars[i], r }); jars = [...jars.slice(0, i), ...r.out.map(o => o.parts), ...jars.slice(i + 1)];
    });
    return { jars, steps };
  }

  const api = { SUB, START, TOOLS, TRY, PICK, MISSIONS, LEVELS, PLANS, jar, apply, describe, check, grade, solve, surprise, runPlan, useful, keys, has, isWet, watery, dissolved, solids, total, names, cap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SepModel = api;
})(typeof window === 'undefined' ? globalThis : window);
