// Gene Cut and Paste Lab: the page. Start here, order the steps, do it yourself, what went wrong, other jobs.
(function () {
  'use strict';
  const M = window.GeneModel, D = window.GeneDraw, G = window.Stage, L = window.GeneLessons, J = window.GeneJobs;
  const { text, line, box, dot } = G;
  const chips = (name, value, list, stack) => `<div class="chips${stack ? ' stack' : ''}">${list.map(([v, label, off]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}" ${off ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
  const fb = (kind, t) => `<div class="fb ${kind}">${t}</div>`;
  const next = (attr, label) => `<div class="row"><button type="button" class="btn" ${attr}>${label}</button></div>`;
  const code = s => `<span class="code">${s}</span>`;
  const title = t => text(t, 500, 36, 26, '#fff', 'center', 800);
  const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1); line([[x1, y1], [x2, y2]], '#ffd166', 4); line([[x2 - 14 * Math.cos(a - 0.5), y2 - 14 * Math.sin(a - 0.5)], [x2, y2], [x2 - 14 * Math.cos(a + 0.5), y2 - 14 * Math.sin(a + 0.5)]], '#ffd166', 4); };

  // ---- 1. order the steps ------------------------------------------------------------------
  const KEYS = Object.keys(M.STEPS), od = {};
  function odNew() { let p; do p = G.shuffle(KEYS); while (M.firstTooEarly(p) < 0 || M.STEPS[p[0]].needs.length === 0); Object.assign(od, { pool: p, placed: [], fixed: 0, hint: '', tries: 0, done: false }); }
  odNew();
  const orderMode = {
    draw() {
      title('Making human insulin, step by step');
      for (let i = 0; i < 7; i++) {
        const top = i < 4, x = top ? 22 + i * 242 : 143 + (i - 4) * 242, y = top ? 72 : 352, k = od.placed[i], ok = i < od.fixed || od.done;
        box(x, y, 230, 262, 14, ok ? '#1f4a5e' : k ? '#2a4056' : '#182a3b');
        dot(x + 24, y + 24, 16, ok ? '#5fd6a8' : '#ffd166'); text(i + 1, x + 24, y + 25, 18, '#10202e', 'center', 800);
        if (k) { D.STEP[k](G, x + 115, y + 106); D.wrap(G, M.STEPS[k].name, x + 115, y + 194, 206, 16, '#fff', 'center', 700); }
        else text('?', x + 115, y + 120, 60, '#3c5468', 'center', 800);
      }
    },
    side() {
      let h = '<h2>Order the steps</h2>';
      if (od.done) return h + `<ol>${od.placed.map(k => `<li>${M.STEPS[k].name}</li>`).join('')}</ol>` + G.finished('that order works', `${od.tries === 1 ? 'You got it on your first check.' : `It took ${od.tries} checks.`} The two cuts can go in either order, but both must come before joining. Now <b>do it yourself</b>.`) + next('data-mode="lab"', 'Do it yourself');
      h += `<p class="small"><b>Your job:</b> click the steps in the order you would do them. To take one back, click it in the numbered list.</p>`;
      if (od.placed.length) h += `<h3>Your order</h3><div class="chips stack">${od.placed.map((k, i) => `<button type="button" class="chip${i < od.fixed ? ' sel' : ''}" data-back="${i}" ${i < od.fixed ? 'disabled' : ''}><span class="num">${i + 1}</span> ${M.STEPS[k].name}${i < od.fixed ? ' ✓' : ''}</button>`).join('')}</div>`;
      const left = od.pool.filter(k => !od.placed.includes(k));
      if (od.hint) h += fb('bad', od.hint);
      if (left.length) h += `<h3>${od.placed.length ? 'What comes next?' : 'What comes first?'}</h3>${chips('put', null, left.map(k => [k, M.STEPS[k].name]), true)}`;
      else h += next('data-check="1"', 'Check my order');
      return h;
    },
    click(d) {
      if (d.again) odNew();
      else if (d.put && !od.placed.includes(d.put)) { od.placed.push(d.put); od.hint = ''; }
      else if (d.back !== undefined && +d.back >= od.fixed) od.placed.splice(+d.back, 1);
      else if (d.check) {
        od.tries++; const bad = M.firstTooEarly(od.placed);
        if (bad < 0) od.done = true;
        else { od.hint = `<b>Step ${bad + 1} is too early.</b> ${M.WHY[od.placed[bad]]} The steps before it are fine, so they stay.`; od.placed = od.placed.slice(0, bad); od.fixed = bad; }
      }
    },
  };

  // ---- 2. do it yourself -------------------------------------------------------------------
  const STAGES = ['Cut out the gene', 'Cut the plasmid', 'Join them', 'Into the bacteria', 'Find the right ones', 'Grow and collect'];
  const lb = {};
  function labNew() { Object.assign(lb, { step: 0, slips: 0, enz: null, found: new Set(), cut: false, t: 0, miss: '', ring: null, bases: null, tool: null, shock: null, plate: null, tested: {}, tank: null, hours: 0, ask: null, finished: false }); }
  labNew();
  const enzChips = (name, value, off) => chips(name, value, Object.entries(M.ENZYMES).map(([k, e]) => [k, `${e.name}: cuts at ${code(e.site)}`, off]), true);
  const BW = 22, SX = 500 - M.HUMAN.length * BW / 2, SY = 270, gene = [M.GENE_AT, M.GENE_AT + M.GENE.length];
  const ease = (v, to, dt, rate) => v + (to - v) * Math.min(1, dt * (rate || 3));

  const stageDraw = [
    // cut out the gene
    () => {
      title('Human DNA');
      const list = lb.enz ? M.sites(M.HUMAN, lb.enz) : [];
      if (!lb.cut) {
        D.strip(G, M.HUMAN, { a: 0, b: M.HUMAN.length, c: 0, d: M.HUMAN.length }, SX, SY, BW, { gene, back: D.HUMAN, lit: new Set(list.filter(i => lb.found.has(i)).flatMap(i => [0, 1, 2, 3, 4, 5].map(k => i + k))) });
        list.filter(i => lb.found.has(i)).forEach(i => D.cutLine(G, lb.enz, SX + i * BW, SY, BW, 34));
        if (G.on('labels')) { const a = SX + gene[0] * BW, b = SX + gene[1] * BW; line([[a, 236], [a, 222], [b, 222], [b, 236]], D.GENE, 3); text('insulin gene (shortened)', (a + b) / 2, 200, 22, D.GENE, 'center', 800); }
      } else {
        const p = M.digest(M.HUMAN, lb.enz), w = BW - 3 * lb.t, gap = 34 * lb.t, total = M.HUMAN.length * w + gap * (p.length - 1), x0 = 500 - total / 2;
        p.forEach((q, i) => D.strip(G, M.HUMAN, q, x0 + Math.min(q.a, q.c) * w + i * gap, SY, w, { gene, back: D.HUMAN }));
        const r = M.geneAfter(lb.enz); text({ free: 'The whole gene is free', attached: 'The gene is still attached to other DNA', broken: 'The gene is cut in half' }[r], 500, 205, 24, r === 'free' ? '#7fe0a8' : '#ff9a8f', 'center', 800);
      }
      if (lb.enz) {
        const e = M.ENZYMES[lb.enz]; box(290, 420, 420, 176, 14, '#1b3044'); text(`${e.name} cuts here`, 500, 446, 19, '#fff', 'center', 700);
        D.strip(G, e.site, { a: 0, b: 6, c: 0, d: 6 }, 500 - 6 * 19, 484, 38, { h: 34 }); D.cutLine(G, lb.enz, 500 - 6 * 19, 484, 38, 34);
      } else { D.scissors(G, 500, 480, 70); text('choose your scissors', 500, 570, 20, '#ffd166'); }
      if (G.on('numbers')) text(`${M.HUMAN.length} base pairs shown. Your DNA has about 3 billion.`, 500, 120, 18, '#cfe3ef');
    },
    // cut the plasmid
    () => {
      title('Bacterial plasmid');
      const k = lb.ring;
      D.ring(G, 250, 330, 160, { kind: k ? 'open' : 'whole', at: k ? M.RING.sites[k] : 0, sites: k ? [] : ['eco', 'bam', 'pst'], names: G.on('labels') });
      text('Will the ends match?', 745, 110, 23, '#fff', 'center', 800);
      if (!k) { text('Cut the plasmid to find out', 745, 330, 20, '#8aa0b2'); return; }
      const e = M.ENZYMES[k], w = 44, gx = 745 - 3 * w, gp = 40 * (1 - lb.t);
      D.strip(G, e.site, { a: 0, b: e.top, c: 0, d: e.bottom }, gx - gp, 260, w, { h: 48, back: D.RING });
      const s = 'GAATTC'; D.strip(G, s, { a: 1, b: 6, c: 5, d: 6 }, gx + w + gp, 260, w, { h: 48, gene: [0, 6] });
      text('plasmid end', gx + w * 0.8 - gp, 225, 18, D.RING, 'center', 700); text('gene end', gx + w * 4.6 + gp, 225, 18, D.GENE, 'center', 700);
      if (k === 'pst') text('✗ both loose ends are on the top strand', 745, 410, 19, '#ff9a8f', 'center', 700);
      else for (let i = 1; i < 5; i++) { const ok = M.PAIR[s[i]] === M.complement(e.site)[i]; text(ok ? '✓' : '✗', gx + (i + 0.5) * w, 395, 26, ok ? '#7fe0a8' : '#ff9a8f', 'center', 800); }
      text(M.endsMatch('eco', k) ? 'Every base has its partner' : 'These ends will not stick', 745, 450, 22, M.endsMatch('eco', k) ? '#7fe0a8' : '#ff9a8f', 'center', 800);
    },
    // join
    () => {
      title(lb.tool === 'glue' ? 'A plasmid with a human gene' : 'Bring the ends together');
      if (lb.tool === 'glue') { D.ring(G, 500, 330, 190, { kind: 'gene', names: G.on('labels') }); if (G.on('labels')) { text('insulin gene', 500, 104, 22, D.GENE, 'center', 800); } return; }
      const w = 50, shake = lb.tool === 'hot' ? 1 : 0, right = lb.bases === 'AATT', sep = (right ? 120 * (1 - lb.t) : 120) * (1 - shake) + 120 * shake, x = 500 - 5 * w, s = 'TCGAATTCAT';
      D.strip(G, s, { a: 0, b: 3, c: 0, d: 7 }, x - sep, 260, w, { h: 54, back: D.RING });
      if (right) D.strip(G, s, { a: 3, b: 10, c: 7, d: 10 }, x + 3 * w + sep, 260, w, { h: 54, gene: [0, 10] });
      else { D.strip(G, s, { a: 7, b: 10, c: 7, d: 10 }, x + 7 * w + sep, 260, w, { h: 54, gene: [0, 10] }); for (let i = 3; i < 7; i++) { box(x + i * w + sep + 2, 260, w - 4, 54, 6, '#24384c'); text('?', x + (i + 0.5) * w + sep, 288, 26, '#ffd166', 'center', 800); } }
      text('plasmid', x + w * 1.5 - sep, 215, 22, D.RING, 'center', 800); text('gene', x + w * 8 + sep, 215, 22, D.GENE, 'center', 800);
      if (right && lb.t > 0.95 && !shake) { arrow(x + 3 * w, 470, x + 3 * w, 390); arrow(x + 7 * w, 470, x + 7 * w, 390); text('The bases have paired, but there are still gaps in the backbones', 500, 505, 21, '#ffd166', 'center', 700); }
    },
    // heat shock
    () => {
      title('Bacteria and plasmids in a tube');
      const taken = lb.shock === 'quick' ? [6, 13, 22, 31, 37] : [], dead = lb.shock === 'boil';
      box(110, 80, 780, 470, 40, '#18344a');
      for (let i = 0; i < 40; i++) {
        const x = 180 + (i % 8) * 92 + Math.sin(i * 7) * 14, y = 135 + Math.floor(i / 8) * 88 + Math.cos(i * 5) * 12, a = Math.sin(i * 3) * 1.2, k = taken.indexOf(i);
        D.bacterium(G, x, y, 30, { angle: a, dead, plasmid: k >= 0 && lb.t > 0.6 ? (k % 2 ? 'empty' : 'gene') : null });
        if (k >= 0 && lb.t > 0.6) { G.ctx.beginPath(); G.ctx.arc(x, y, 38, 0, 7); G.ctx.strokeStyle = '#ffd166'; G.ctx.lineWidth = 3; G.ctx.stroke(); }
      }
      for (let i = 0; i < 14; i++) if (!(lb.shock === 'quick' && i < 5 && lb.t > 0.6)) D.ring(G, 150 + (i * 151) % 700, 178 + (i * 97) % 330 + Math.sin(G.clock + i) * 5, 11, { kind: i % 3 ? 'gene' : 'empty' });
      text({ ice: '4 °C: nothing goes in', quick: '42 °C for 45 seconds: a few take in a plasmid', boil: '95 °C: the bacteria are dead' }[lb.shock] || 'The plasmids are outside the bacteria', 500, 585, 23, '#ffd166', 'center', 700);
      if (G.on('numbers')) text(`Here: ${taken.length} of 40. In a real tube it is often fewer than 1 in 1000.`, 500, 618, 17, '#cfe3ef');
    },
    // select and test
    () => {
      title('Growing on a plate overnight');
      const o = lb.plate ? M.outcome({ antibiotic: lb.plate === 'anti' }) : { plate: 'none' };
      D.plate(G, 380, 345, 240, { kind: o.plate, antibiotic: lb.plate !== 'plain', size: lb.t, tested: lb.tested });
      if (G.on('labels') && lb.plate === 'anti') { text('one colony =', 800, 170, 20); text('millions of copies', 800, 196, 20); text('of one cell', 800, 222, 20); }
      if (Object.keys(lb.tested).length) { dot(700, 330, 14, D.GENE); text('makes insulin', 724, 331, 19, '#fff', 'left'); dot(700, 370, 14, '#b8c0c7'); text('plasmid, but no gene', 724, 371, 19, '#fff', 'left'); }
      if (!lb.plate) text('choose a plate', 380, 345, 24, '#5b4a20', 'center', 700);
    },
    // grow and collect
    () => {
      const graph = G.on('graph'), hot = lb.tank === 'hot', warm = lb.tank === 'warm', done = lb.hours >= 10;
      title(lb.finished ? 'Human insulin, made by bacteria' : 'Growing in the tank');
      if (lb.finished) { D.tank(G, 120, 120, 280, 420, { full: 1, kind: 'lots', clock: G.clock }); arrow(440, 330, 580, 330); D.flask(G, 760, 330, 260); return; }
      D.tank(G, graph ? 60 : 340, 80, 320, 480, { full: warm ? Math.pow(lb.hours / 10, 2) : 0, kind: hot ? 'dead' : warm && lb.hours > 2 ? 'lots' : 'none', clock: lb.tank === 'cold' ? 0 : G.clock });
      const cx = graph ? 220 : 500; if (lb.tank) text(`${{ cold: 4, warm: 37, hot: 80 }[lb.tank]} °C, ${lb.hours.toFixed(1)} hours`, cx, 600, 22, '#ffd166', 'center', 700);
      const n = Math.floor(M.cells(lb.hours, lb.tank));
      if (G.on('numbers') && lb.tank) { const y = graph ? 500 : 330, x = graph ? 690 : 840; text('from each starting cell', x, y, 18, '#cfe3ef'); text(hot ? '0' : done && warm ? 'about 1 billion' : n.toLocaleString('en-AU'), x, y + 34, 28, '#fff', 'center', 800); }
      if (graph) {
        const x = 480, y = 120, w = 440, gh = 280; box(x - 64, y - 40, w + 90, gh + 90, 12, '#0f1f30'); text('bacteria from each starting cell', x + w / 2, y - 20, 17, '#fff', 'center', 700);
        line([[x, y], [x, y + gh], [x + w, y + gh]], '#9fb4c6', 2); text('1 billion', x - 6, y + 14, 13, '#dfeef5', 'right'); text('0', x - 8, y + gh - 4, 14, '#dfeef5', 'right'); [0, 5, 10].forEach(v => text(v, x + v / 10 * w, y + gh + 16, 14, '#dfeef5')); text('hours', x + w / 2, y + gh + 36, 15, '#9fb4c6');
        if (lb.tank && lb.hours > 0) { const pts = []; for (let k = 0; k <= 80; k++) { const v = lb.hours * k / 80; pts.push([x + v / 10 * w, y + gh - Math.min(1, M.cells(v, lb.tank) / M.cells(10, 'warm')) * gh]); } line(pts, '#7fd6e0', 4); }
      }
    },
  ];
  const TESTED_GENE = [1, 4, 6]; // which of the eight colonies carry the gene

  const stageSide = [
    () => {
      let h = `<p>Choose an enzyme that will cut the <b>whole</b> insulin gene out of this DNA.</p><h3>Your scissors</h3>${enzChips('enz', lb.enz, lb.cut)}`;
      if (!lb.enz) return h;
      const e = M.ENZYMES[lb.enz], total = M.sites(M.HUMAN, lb.enz).length, all = lb.found.size === total;
      if (!lb.cut) {
        h += `<p>Read along the <b>top</b> strand. Click <b>every</b> place that says ${code(e.site)}.</p>${lb.miss ? fb('info', lb.miss) : ''}<p>Found: <b>${lb.found.size}</b></p>`;
        return h + (all ? fb('good', 'You found every place where this enzyme cuts.') + next('data-cut="1"', `Cut with ${e.name}`) : `<div class="row"><button type="button" class="btn ghost" data-show="1">Show me one</button></div>`);
      }
      const r = M.geneAfter(lb.enz);
      if (r === 'free') return h + fb('good', `<b>That works.</b> EcoRI cut on <b>both sides</b> of the gene and not inside it. The gene has a loose ${code('AATT')} at each end. These are its sticky ends.`) + next('data-go="1"', 'Next: cut the plasmid');
      return h + fb('bad', r === 'attached' ? 'BamHI cut only <b>once</b>, on one side. The gene is still joined to the rest of the DNA. You need cuts on both sides.' : 'PstI cut through the <b>middle</b> of the gene. Half a gene can’t make insulin.') + next('data-retry="1"', 'Try different scissors');
    },
    () => {
      let h = `<p>You used <b>EcoRI</b> on the gene. Now open the plasmid. Which enzyme will leave ends that <b>match</b>?</p><h3>Your scissors</h3>${chips('ring', lb.ring, Object.entries(M.ENZYMES).map(([k, e]) => [k, `${e.name}: cuts at ${code(e.site)}`]), true)}`;
      if (lb.ring === 'eco') h += fb('good', '<b>They match.</b> The same enzyme leaves the same sticky ends, even though one piece is human DNA and the other is bacterial DNA.') + next('data-go="1"', 'Next: join them');
      else if (lb.ring) h += fb('bad', lb.ring === 'bam' ? `BamHI leaves a loose ${code('GATC')}. The gene has a loose ${code('AATT')}. A pairs only with T, and C only with G, so they won’t stick. Choose again.` : 'PstI leaves ends that can’t pair with the gene. It also cuts through the <b>resistance gene</b>, and you will need that later. Choose again.');
      return h;
    },
    () => {
      let h = `<p>The plasmid’s loose end reads ${code('TTAA')}. Which loose bases on the gene will pair with it, from left to right?</p>${chips('bases', lb.bases, ['TTAA', 'AATT', 'GGCC', 'AACC'].map(b => [b, code(b), lb.bases === 'AATT']))}`;
      if (lb.bases && lb.bases !== 'AATT') return h + fb('bad', 'Check each base in turn: A pairs with T, and C pairs with G.');
      if (!lb.bases) return h;
      h += fb('good', 'Yes. T with A, T with A, A with T, A with T.') + `<h3>The pairs hold weakly. What do you add to seal the gaps?</h3>${chips('tool', lb.tool, [['cut', 'More EcoRI', lb.tool === 'glue'], ['hot', 'Heat', lb.tool === 'glue'], ['glue', 'Ligase', lb.tool === 'glue']])}`;
      if (lb.tool === 'cut') h += fb('bad', 'EcoRI is the scissors. It would cut the join open again.');
      if (lb.tool === 'hot') h += fb('bad', 'Heat shakes the weak pairs apart. You need something that joins backbones.');
      if (lb.tool === 'glue') h += fb('good', '<b>Sealed.</b> Ligase joined the backbones, and the ring is closed. It now has DNA from two different living things, so it is called <b>recombinant DNA</b>.<br>Some rings in the tube closed up <b>without</b> a gene. Watch out for those.') + next('data-go="1"', 'Next: into the bacteria');
      return h;
    },
    () => {
      let h = `<p>The plasmids are mixed with bacteria, but they are outside the cells. How will you get them in?</p>${chips('shock', lb.shock, [['ice', 'Keep them on ice'], ['quick', 'Warm them quickly: 42 °C for 45 seconds'], ['boil', 'Heat them strongly: 95 °C for 10 minutes']], true)}`;
      if (lb.shock === 'ice') h += fb('bad', 'The bacteria are fine, but nothing went in. They need a sudden change.');
      if (lb.shock === 'boil') h += fb('bad', 'That killed them. Dead bacteria can’t make insulin. Try something shorter and gentler.');
      if (lb.shock === 'quick') h += fb('good', 'The <b>heat shock</b> worked. But look: only a few bacteria (circled) took in a plasmid. Pink on the ring means that it has the insulin gene. Some rings don’t.') + next('data-go="1"', 'Next: find the right ones');
      return h;
    },
    () => {
      const hits = Object.values(lb.tested).filter(Boolean).length;
      let h = `<p>You can’t see plasmids, and most of the bacteria don’t have one. Which plate will help you to find the ones that do?</p>${chips('plate', lb.plate, [['plain', 'Plain food jelly'], ['anti', 'Food jelly with antibiotic']], true)}`;
      if (lb.plate === 'plain') h += fb('bad', '<b>Everything grew.</b> The bacteria with a plasmid are hidden among all the others. What could kill the ones without a plasmid?');
      if (lb.plate === 'anti') {
        h += fb('good', 'Only bacteria with a plasmid survived, because the plasmid carries the resistance gene. Each spot is a <b>colony</b>.') + `<h3>Which colonies make insulin?</h3><p>Some plasmids are empty. Click colonies on the plate to test them until you find one with the gene.</p><div class="chips">${D.SPOTS.map((_, i) => `<button type="button" class="chip" data-test="${i}" aria-label="Test colony ${i + 1}" aria-pressed="${lb.tested[i] !== undefined}">${i + 1}${lb.tested[i] === undefined ? '' : lb.tested[i] ? ' ✓' : ' ✗'}</button>`).join('')}</div>`;
        if (hits) h += fb('good', 'This colony has the insulin gene. Every cell in it is a copy, so they all have it.') + next('data-go="1"', 'Next: grow them');
        else if (Object.keys(lb.tested).length) h += fb('info', 'That one has a plasmid, but no insulin gene. It survived the antibiotic all the same. Test another.');
      }
      return h;
    },
    () => {
      const run = lb.tank && lb.hours < 10, off = !!run;
      let h = `<p>Move your colony into a big tank of food. What temperature will you set?</p>${chips('tank', lb.tank, [['cold', '4 °C (fridge)', off || lb.finished], ['warm', '37 °C (body)', off || lb.finished], ['hot', '80 °C (hot tea)', off || lb.finished]])}`;
      if (run) return h + fb('info', 'Growing for 10 hours…');
      if (lb.tank === 'cold') h += fb('bad', 'Too cold. The bacteria are alive, but they hardly grow. Try again.');
      if (lb.tank === 'hot') h += fb('bad', 'Too hot. The bacteria died. Try again.');
      if (lb.tank === 'warm') {
        h += fb('good', '<b>They love it.</b> They can double about every 20 minutes. Every time a cell divides, it copies the plasmid too.');
        if (!lb.finished) return h + next('data-collect="1"', 'Break open the cells and purify the insulin');
        h += `<h3>What kind of insulin is in the bottle?</h3>${chips('ask', lb.ask, [[0, 'Bacterial insulin'], [1, 'Human insulin'], [2, 'Half human, half bacterial']], true)}`;
        if (lb.ask === 1) h += fb('good', 'Yes. The instructions came from a human gene, so the protein is human insulin. The bacteria only follow the instructions.') + G.finished('you made human insulin', `${lb.slips ? `Wrong turns along the way: ${lb.slips}. Each one showed you why a step matters.` : 'No wrong turns at all.'} Next, use what you know to work out <b>what went wrong</b> for other groups.`);
        else if (lb.ask !== null) h += fb('bad', 'Where did the instructions come from?');
      }
      return h;
    },
  ];
  const slip = () => { lb.slips++; };
  const labMode = {
    draw(dt) {
      if (lb.step === 5 && lb.tank && lb.hours < 10) { lb.hours = Math.min(10, lb.hours + dt * (lb.tank === 'warm' ? 1.6 : 4)); if (lb.hours >= 10) G.render(); }
      lb.t = ease(lb.t, 1, dt); if (lb.t > 0.995) lb.t = 1;
      stageDraw[lb.step]();
    },
    press(x, y) {
      if (lb.step === 0 && lb.enz && !lb.cut) {
        const i = Math.floor((x - SX) / BW); if (y < SY - 20 || y > SY + 90 || i < 0 || i >= M.HUMAN.length) return;
        const e = M.ENZYMES[lb.enz], hit = M.sites(M.HUMAN, lb.enz).find(s => i >= s && i < s + 6);
        if (hit === undefined) { const s = Math.min(i, M.HUMAN.length - 6); lb.miss = `From there it says ${code(M.HUMAN.slice(s, s + 6))}, not ${code(e.site)}. Keep looking.`; } else { lb.found.add(hit); lb.miss = ''; }
      } else if (lb.step === 4 && lb.plate === 'anti') {
        const i = D.SPOTS.findIndex(([a, b]) => Math.hypot(380 + a * 240 - x, 345 + b * 240 - y) < 40); if (i >= 0) lb.tested[i] = TESTED_GENE.includes(i);
      }
    },
    side: () => `<h2>Do it yourself</h2><div class="steps" aria-hidden="true">${STAGES.map((_, i) => `<button type="button" tabindex="-1" disabled aria-current="${i === lb.step ? 'step' : 'false'}"></button>`).join('')}</div><h3><span class="num">${lb.step + 1}</span> ${STAGES[lb.step]}</h3>${stageSide[lb.step]()}`,
    click(d) {
      if (d.again) return labNew();
      if (d.go) { lb.step++; lb.t = 0; return; }
      if (lb.step === 0) {
        if (d.enz && !lb.cut) { lb.enz = d.enz; lb.found.clear(); lb.miss = ''; }
        else if (d.show) { const s = M.sites(M.HUMAN, lb.enz).find(i => !lb.found.has(i)); if (s !== undefined) lb.found.add(s); lb.miss = ''; }
        else if (d.cut) { lb.cut = true; lb.t = 0; if (M.geneAfter(lb.enz) !== 'free') slip(); }
        else if (d.retry) { lb.cut = false; lb.enz = null; lb.found.clear(); }
      } else if (d.ring) { if (d.ring !== 'eco' && d.ring !== lb.ring) slip(); lb.ring = d.ring; lb.t = 0; }
      else if (d.bases && lb.bases !== 'AATT') { lb.bases = d.bases; if (d.bases !== 'AATT') slip(); lb.t = 0; }
      else if (d.tool && lb.tool !== 'glue') { lb.tool = d.tool; if (d.tool !== 'glue') slip(); }
      else if (d.shock) { if (d.shock !== 'quick' && d.shock !== lb.shock) slip(); lb.shock = d.shock; lb.t = 0; }
      else if (d.plate) { if (d.plate === 'plain' && lb.plate !== 'plain') slip(); lb.plate = d.plate; lb.t = 0; lb.tested = {}; }
      else if (d.test !== undefined) lb.tested[d.test] = TESTED_GENE.includes(+d.test);
      else if (d.tank && !lb.finished && !(lb.tank && lb.hours < 10)) { if (d.tank !== 'warm') slip(); lb.tank = d.tank; lb.hours = 0; }
      else if (d.collect) lb.finished = true;
      else if (d.ask !== undefined) lb.ask = +d.ask;
    },
  };

  // ---- 3. what went wrong? -----------------------------------------------------------------
  const FIX = {
    ends: 'The rings closed up without the gene, because its ends didn’t match. The bacteria still took in a plasmid, so they survived, but they had nothing to read. <b>Fix:</b> use the same enzyme on both.',
    glue: 'The pieces never became closed rings, so no bacteria kept a working plasmid. The antibiotic killed them all. <b>Fix:</b> add ligase.',
    heat: 'The rings were perfect, but they stayed <b>outside</b> the bacteria. With no resistance gene inside them, every cell died on the plate. <b>Fix:</b> give a quick heat shock.',
    plate: 'With no antibiotic, every cell grew. Nearly all of them had no plasmid, so the tank made hardly any insulin. <b>Fix:</b> use an antibiotic plate to select the right ones.',
    tank: 'Everything worked until the last step. Then the heat killed the bacteria before they could make insulin. <b>Fix:</b> keep the tank at about 37 °C.',
  };
  const SEE = {
    tube: { gene: 'rings with the gene in them', empty: 'rings closed without the gene', open: 'pieces that never joined' },
    plate: { colonies: 'some colonies on the plate', none: 'an empty plate', lawn: 'bacteria all over the plate' },
    tank: { lots: 'lots of insulin', trace: 'hardly any insulin', none: 'living bacteria with no insulin', dead: 'dead bacteria in the tank', empty: 'nothing to put in the tank' },
  };
  const wr = {};
  function wrNew() { Object.assign(wr, { order: G.shuffle(Object.keys(M.FAULTS)), i: 0, pick: null, solved: 0, slips: 0 }); }
  wrNew();
  const wrongMode = {
    draw() { const f = M.FAULTS[wr.order[wr.i]]; title(`Group ${wr.i + 1}'s results`); L.result(G, M.outcome(f.set), Object.assign({}, M.GOOD, f.set)); if (G.on('labels')) text('pink on a ring = insulin gene     orange on a ring = resistance gene', 500, 600, 18, '#cfe3ef'); },
    side() {
      const key = wr.order[wr.i], good = wr.pick === key;
      let h = `<h2>What went wrong?</h2><p class="small"><b>Your job:</b> five groups each made <b>one</b> mistake. Read the evidence from left to right, then choose the mistake.</p><h3>Group ${wr.i + 1} of 5</h3>${chips('cause', wr.pick, Object.keys(M.FAULTS).map(k => [k, M.FAULTS[k].name, good]), true)}`;
      if (good) {
        h += fb('good', `<b>That’s it.</b> ${FIX[key]}`);
        h += wr.i < 4 ? next('data-next="1"', 'Next group') : G.finished('you found all five mistakes', `Wrong guesses along the way: ${wr.slips}. Real scientists do this too: they check each step to find where an experiment failed. Next, try <b>Other jobs</b>.`);
      } else if (wr.pick) {
        const a = M.outcome(M.FAULTS[wr.pick].set), b = M.outcome(M.FAULTS[key].set), k = ['tube', 'plate', 'tank'].find(q => a[q] !== b[q]);
        h += fb('bad', `That mistake would give <b>${SEE[k][a[k]]}</b>. This group got <b>${SEE[k][b[k]]}</b>. Look at panel ${{ tube: 1, plate: 2, tank: 3 }[k]} again.`);
      }
      return h;
    },
    click(d) {
      if (d.again) wrNew();
      else if (d.next) { wr.i++; wr.pick = null; }
      else if (d.cause && wr.pick !== wr.order[wr.i]) { if (d.cause !== wr.order[wr.i] && d.cause !== wr.pick) wr.slips++; wr.pick = d.cause; }
    },
  };

  // ---- 4. other jobs -----------------------------------------------------------------------
  const jb = {};
  function jbNew() { Object.assign(jb, { i: 0, s: J.JOBS.map(() => ({ gene: null, host: null, ask: null })), slips: 0 }); }
  jbNew();
  const jbDone = i => { const s = jb.s[i], j = J.JOBS[i]; return s.gene === j.gene && s.host === j.host && s.ask === j.right; };
  const jobMode = {
    draw() {
      const j = J.JOBS[jb.i], s = jb.s[jb.i], g = s.gene === j.gene, h = g && s.host === j.host, col = J.GENES[j.gene][1];
      title(`${j.name} (${j.area})`);
      [['1. The gene', 18], ['2. The carrier', 344], ['3. The new home', 670]].forEach(([t, x]) => { box(x, 80, 312, 380, 14, '#1b3044'); text(t, x + 156, 112, 22, '#fff', 'center', 800); });
      if (g) { D.bar(G, 40, 250, 268, 26, [0, 0]); box(130, 246, 90, 34, 5, col); text('from: ' + J.GENES[j.gene][0], 174, 210, 20, col, 'center', 700); } else text('?', 174, 270, 80, '#3c5468', 'center', 800);
      D.ring(G, 500, 270, 88, { kind: g ? 'open' : 'whole' }); if (g) { G.ctx.beginPath(); G.ctx.arc(500, 270, 88, -1.95, -1.19); G.ctx.strokeStyle = col; G.ctx.lineWidth = 15; G.ctx.stroke(); }
      if (G.on('labels')) text('plasmid', 500, 270, 20, D.RING, 'center', 700);
      if (h) { D.HOST[j.host](G, 826, 280); text(J.HOSTS[j.host], 826, 425, 20, '#fff', 'center', 700); } else text('?', 826, 270, 80, '#3c5468', 'center', 800);
      if (h) { box(18, 478, 964, 140, 14, '#1f4a5e'); D.wrap(G, j.result, 500, 515, 900, 21, '#fff', 'center', 650); }
    },
    side() {
      const j = J.JOBS[jb.i], s = jb.s[jb.i], g = s.gene === j.gene, h1 = g && s.host === j.host, all = J.JOBS.every((_, i) => jbDone(i));
      let h = `<h2>Other jobs</h2><div class="chips">${J.JOBS.map((q, i) => `<button type="button" class="chip" data-job="${i}" aria-pressed="${i === jb.i}">${jbDone(i) ? '✓ ' : ''}${q.name}</button>`).join('')}</div><p class="small"><b>Your job:</b> the same method can solve other problems. Choose the gene, choose where to put it, then decide what to check first.</p><p>${j.story}</p>
        <h3>1. Where will you get the gene?</h3>${chips('gene', s.gene, Object.keys(J.GENES).map(k => [k, J.GENES[k][0], g]))}`;
      if (!g) return h + (s.gene ? fb('bad', j.geneHint) : '');
      h += `<h3>2. What will you put it into?</h3>${chips('host', s.host, Object.keys(J.HOSTS).map(k => [k, J.HOSTS[k], h1]))}`;
      if (!h1) return h + (s.host ? fb('bad', j.hostHint) : '');
      h += `${fb('good', j.host === 'microbe' ? 'The microbes copy the gene as they grow, just like the insulin bacteria.' : 'A plant cell that takes in the gene is grown into a whole plant. Then every cell in the plant has the gene.')}<h3>3. Which is a fair question or concern?</h3>${chips('ask', s.ask, j.ask.map((q, i) => [i, q, s.ask === j.right]), true)}`;
      if (s.ask === null) return h;
      if (s.ask !== j.right) return h + fb('bad', 'Is there a scientific or social reason to expect that? Think about what a gene really does: it gives instructions for one protein.');
      h += fb('good', j.why);
      return h + (all ? G.finished('you planned four genetic technologies', `Wrong turns along the way: ${jb.slips}. Every job used the same idea: find a useful gene, paste it into a carrier, and put it in a new home. Now choose one and write a paragraph: is the benefit worth the risk?`) : next(`data-job="${J.JOBS.findIndex((_, i) => !jbDone(i))}"`, 'Next job'));
    },
    click(d) {
      const j = J.JOBS[jb.i], s = jb.s[jb.i];
      if (d.again) jbNew();
      else if (d.job !== undefined) jb.i = +d.job;
      else if (d.gene && s.gene !== j.gene) { s.gene = d.gene; if (d.gene !== j.gene) jb.slips++; }
      else if (d.host && s.gene === j.gene && s.host !== j.host) { s.host = d.host; if (d.host !== j.host) jb.slips++; }
      else if (d.ask !== undefined && s.host === j.host && s.ask !== j.right) { s.ask = +d.ask; if (s.ask !== j.right) jb.slips++; }
    },
  };

  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Order the steps', 'data-mode="order"']),
    order: orderMode, lab: labMode, wrong: window.Lesson.withHelp(wrongMode, L.wrongHelp), jobs: jobMode,
  } });
})();
