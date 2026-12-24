// Microbe Lab. The page: walkthrough, grow microbes, follow the germs, predict and test, outbreak detective, what will help.
(function () {
  'use strict';
  const M = window.MicrobeModel, D = window.MicrobeDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = D.GOLD, labels = () => S.on('labels'), germs = () => S.on('germs');
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const title = t => S.text(t, 500, 30, 26, GOLD, 'center', 800), upto = (n, of, word) => `<p class="small muted">${word} ${n} of ${of}</p>`;
  const sims = '../';

  // ---- Start here ------------------------------------------------------------------------------------------------
  const intro = [
    { t: 'Tiny, and everywhere', p: '<p><b>Microbes</b> are living things (and viruses) that are too small to see. They are on your desk, in the soil, and all over you.</p><p>Think of everyone at a big footy match. Nearly all of them just want to watch the game. Only a few cause trouble.</p><p>Microbes are like that. The few that make us sick are called <b>pathogens</b>.</p>',
      fig: (g, t) => { D.start(); D.lens(500, 330, 250, '#2a2140', () => { for (let i = 0; i < 90; i++) { const [x, y] = D.spot(i, 250), bad = i === 23 || i === 58 || i === 71; if (bad) D.glow(x, y, 32, 'rgba(255,110,90,.8)'); if (i % 4 === 3 && !bad) D.yeast(x, y, 14, D.rnd(i) * 6); else { if (bad) { g.dot(x, y, 15, '#e0503c'); g.text('!', x, y + 1, 20, '#fff', 'center', 800); } else D.bacterium(x + 3 * Math.sin(t + i), y, 15, D.rnd(i) * 6, t + i); } } }); title('Only a few cause disease'); },
      ask: ['What is a pathogen?', ['Any microbe', 'A microbe that causes disease', 'Dirt'], 1, 'Most microbes are harmless, and many are helpful. Only a few are pathogens.'] },
    { t: 'How small is that?', p: '<p>Let’s make everything about <b>100 000 times</b> bigger.</p><ul><li>One of your body cells would be the size of a <b>car</b>.</li><li>A bacterium would be a <b>soccer ball</b>.</li><li>A flu virus would be a <b>marble</b>.</li></ul><p>The picture is to scale. Can you find the marble?</p>',
      fig: g => { D.start(); D.rect(0, 470, 1000, 170, 0, '#26384a'); D.path('M90 440 Q80 360 170 350 L250 280 Q270 262 310 262 L470 262 Q500 262 524 288 L584 350 Q680 356 686 400 L686 440 Z', '#c9566b'); D.path('M268 346 L312 292 L382 292 L382 346 Z M400 292 L468 292 Q486 292 500 308 L534 346 L400 346 Z', '#bfe3f5'); [200, 575].forEach(x => { g.dot(x, 440, 46, '#1b222b'); g.dot(x, 440, 22, '#aab4be'); }); g.dot(778, 468, 18, '#fff'); [[0, 0], [-11, -8], [11, -8], [0, 13]].forEach(([x, y]) => g.dot(778 + x, 468 + y, 5, '#222')); g.dot(880, 485, 2.4, '#ff7f9d'); D.ring(880, 485, 20, GOLD, 3); g.text('A body cell', 390, 530, 24, '#fff', 'center', 750); g.text('Bacterium', 778, 530, 22, '#7fd1ff', 'center', 750); g.text('Virus', 895, 530, 22, '#ff9db5', 'center', 750); title('Cells, bacteria and viruses, to scale'); },
      ask: ['Which one is the smallest?', ['A bacterium', 'A body cell', 'A virus'], 2, 'Viruses are far smaller than bacteria. Your school microscope can show bacteria as tiny specks, but not viruses.'] },
    { t: 'Three kinds to know', p: '<ul><li><b>Bacteria</b> are single cells. They feed, grow and split in two.</li><li><b>Fungi</b> include mould and yeast. Mould grows as threads. Yeast is a single cell.</li><li><b>Viruses</b> aren’t cells at all. A virus is a set of instructions inside a coat.</li></ul>',
      fig: (g, t) => { D.start(); const p = D.ease((t % 5) / 2.5 - 0.4); D.lens(180, 300, 140, '#33261f', () => { D.bacterium(-46 * p, 0, 38, 0, t); if (p > 0.05) D.bacterium(46 * p, 0, 38, Math.PI, t); }); D.lens(500, 300, 140, '#3a3122', () => D.threads(0.25 + 0.6 * p, 140, t)); D.lens(820, 300, 140, '#27313b', () => D.virus(0, 0, 60, t)); [['Bacteria', 180, 'split in two'], ['Fungi', 500, 'spread by spores'], ['Viruses', 820, 'need a living cell']].forEach(([a, x, b]) => { g.text(a, x, 480, 28, '#fff', 'center', 800); g.text(b, x, 516, 20, '#c9bfe0'); }); title('Three kinds of microbe'); },
      ask: ['Which one isn’t made of cells?', ['Mould', 'Bacteria', 'A virus'], 2, 'That is why most scientists say that viruses aren’t alive. You will see why it matters in activity 1.'] },
    { t: 'Every germ needs a path', p: '<p>To make someone else sick, a pathogen needs three things:</p><ol><li>a <b>way out</b> of a sick person (or an animal)</li><li>a <b>way across</b></li><li>a <b>way in</b> to somebody new.</li></ol><p>It is like a relay race. Drop the baton once, anywhere, and the race is over.</p>',
      fig: (g, t) => { D.start(); const q = (t * 0.4) % 2, cut = q > 1, p = q % 1; D.person(170, 270, 4, { i: 1, sick: true }); D.person(830, 270, 4, { i: 2, sick: !cut && p > 0.9 }); [['Way out', 170], ['Way across', 500], ['Way in', 830]].forEach(([s, x]) => g.text(s, x, 470, 27, '#fff', 'center', 800)); g.line([[260, 300], [740, 300]], '#4b5f75', 5, [12, 12]); if (cut) { D.rect(488, 210, 24, 180, 8, GOLD); g.text('blocked', 500, 186, 24, GOLD, 'center', 800); } for (let i = 0; i < 6; i++) { const e = p * 1.25 - i * 0.05; if (e > 0 && e < 1) D.virus(D.mix(262, cut ? Math.min(474, D.mix(262, 740, e)) : 740, cut ? 1 : e), 300 + 26 * Math.sin(i * 2), 14, t, false, i); } title(cut ? 'Break one link, and it stops' : 'A germ finds a path'); },
      ask: ['A sick student coughs into their elbow. Which link does that break?', ['The way in', 'The way out', 'None of them'], 1, 'Most of the germs land on the sleeve, so they never get into the air.'] },
  ];

  // ---- 1. Grow them -------------------------------------------------------------------------------------------------
  const G = { m: 0, done: [], log: {}, opts: M.MISSIONS.map(m => S.shuffle(m.opts)) };
  const loadG = m => Object.assign(G, { m, place: 'bench', damp: M.MISSIONS[m].kind !== 'yeast', hours: 6, p: 0, on: false, over: false, hit: false, pick: null, wins: [] }); loadG(0);
  const mis = () => M.MISSIONS[G.m], ways = () => new Set(G.wins.map(w => (w.damp ? w.place : 'dry'))).size;
  const growDone = () => { const m = mis(), v = M.grow(m.kind, G.place, G.damp, G.hours), s = { place: G.place, damp: G.damp, hours: G.hours }; G.over = true; G.good = m.ok(v, s); (G.log[m.k] = G.log[m.k] || []).push(Object.assign({ r: M.report(m.kind, G.place, G.damp, G.hours), good: G.good }, s)); if (G.good) { G.wins.push(s); if (!m.pair || ways() > 1) G.hit = true; } };
  const growMode = {
    draw(dt) { if (G.on) { G.p = Math.min(1, G.p + dt / (calm ? 1 : 5)); if (G.p >= 1) { G.on = false; growDone(); S.render(); } } D.growView({ kind: mis().kind, place: G.place, damp: G.damp, hours: G.hours, h: G.p * G.hours, t: S.clock, labels: labels() }); title(mis().t); },
    side() {
      const all = M.MISSIONS.length;
      if (G.end) return '<h2>What do microbes need?</h2><table class="t"><tr><th>Microbe</th><th>To multiply, it needs</th></tr><tr><td>Bacteria</td><td>warmth, water, food</td></tr><tr><td>Mould, yeast (fungi)</td><td>water, food, and not too hot</td></tr><tr><td>Virus</td><td>a living cell</td></tr></table>' + S.finished('all six missions done', 'You used cold, dryness and heat to control microbes, and put one to work. That is what a kitchen does every day.') + row(btn('data-mode="spread"', 'Next: follow the germs'));
      const m = mis(), lock = G.on || G.hit, places = Object.entries(M.PLACES).filter(([k]) => k !== 'cell' || m.kind === 'virus').map(([k, x]) => [k, x.name]);
      let h = `${upto(G.m + 1, all, 'Mission')}<h2>${m.t}</h2><p>${m.p}</p><div class="set"><b>Where?</b>${chips('place', G.place, places, { off: lock })}${G.place === 'cell' ? '' : `<b>Damp?</b>${chips('damp', G.damp ? 1 : 0, [[1, 'Damp'], [0, 'Dry']], { off: lock })}`}<b>How long?</b>${chips('hours', G.hours, Object.entries(M.TIMES).filter(([k]) => !m.only || +k === m.only), { off: lock })}</div>`;
      if (!G.hit) h += row(btn('data-growgo="1"', G.on ? 'Watch the screen…' : 'Start the clock', false, G.on));
      if (G.over && !G.on && !G.hit) h += fb(G.good ? 'good' : 'bad', G.good ? 'That is one way. Now find a <b>different</b> way.' : `<b>${G.log[m.k].slice(-1)[0].r}.</b> ${m.near} Change something and try again.`);
      if (G.hit) {
        h += fb('good', `<b>Mission complete: ${G.log[m.k].slice(-1)[0].r}.</b>`) + `<h3>${m.ask}</h3>${chips('gwhy', G.pick, G.opts[G.m].map((o, i) => [i, o[0]]), { stack: true })}`;
        const o = G.pick === null ? null : G.opts[G.m][G.pick]; if (o) h += fb(o[1] ? 'good' : 'bad', o[2]); if (o && o[1]) h += row(btn('data-nextm="1"', G.m < all - 1 ? 'Next mission' : 'What did you find?'));
      }
      const L = G.log[m.k]; if (L && !G.on) h += `<h3>Your results</h3><table class="t"><tr><th>Where</th><th></th><th>Time</th><th>Result</th></tr>${L.slice(-6).map(x => `<tr><td>${M.PLACES[x.place].name}</td><td>${x.place === 'cell' ? '' : x.damp ? 'damp' : 'dry'}</td><td>${M.TIMES[x.hours]}</td><td class="${x.good ? 'yes' : ''}">${x.r}</td></tr>`).join('')}</table>`;
      return h;
    },
    click(d) {
      if (d.place || d.damp !== undefined || d.hours) { if (G.on || G.hit) return; if (d.place) G.place = d.place; if (d.damp !== undefined) G.damp = d.damp === '1'; if (d.hours) G.hours = +d.hours; G.p = 0; G.over = false; }
      if (d.growgo) { G.p = 0; G.on = true; G.over = false; } if (d.gwhy !== undefined) G.pick = +d.gwhy;
      if (d.nextm) { if (G.m < M.MISSIONS.length - 1) loadG(G.m + 1); else G.end = true; } if (d.again) { G.end = false; G.log = {}; loadG(0); }
    },
  };

  // ---- 2. Follow the germs ----------------------------------------------------------------------------------------------
  const DIS = Object.keys(M.DISEASES), F = { runs: {}, how: {}, found: {}, sum: null };
  const HOW = {
    flu: { yes: 'Yes. Look at the classroom. The green cloud drifts from a sick student to the others at their table.', no: 'Watch the sick students again. When does a new student catch it, and what is around them?' },
    gastro: { yes: 'Yes. Follow the green: a sick student’s hands, then the tap, then someone else’s hands, then lunch.', no: 'Watch the taps and the hands. Where does the green go just before lunch?' },
    tinea: { yes: 'Yes. The fungus is left on the wet floor, and it sticks to the next bare foot.', no: 'Watch which room the new cases happen in, and look at the floor there.' },
    ross: { yes: 'Yes. The mosquitoes pick up the virus from animals such as wallabies, and then bite the students.', no: 'Do the new cases happen near the sick students, or somewhere else? What is flying around?' },
  };
  const WHY = {
    flu: { mask: 'Masks catch the drops, and fresh air spreads them out. That blocks the way out and the way across.', home: 'This helps a lot, but not completely. Some students pass flu on the day before they feel sick, and some never feel sick at all.', soap: 'Only a little flu travels on hands. Most of it goes through the air.' },
    gastro: { soap: 'Soap lifts the germs off before they get to the lunch, and then the mouth.', home: 'This helps a lot. But germs were already on the taps, and some people carry gastro without feeling sick.', mask: 'The germs travel on hands and taps, so a mask doesn’t get in their way.' },
    tinea: { thongs: 'Thongs keep feet off the floor, so the fungus has no way in.', home: 'The students with tinea hadn’t noticed it yet, so they all came to school.', soap: 'The germs are on the floor and on feet, not on hands.' },
    ross: { repel: 'Fewer mosquitoes and fewer bites. That blocks the way across.', home: 'Surprised? People don’t give Ross River virus to each other. The mosquitoes get it from animals, so new cases kept coming.', mask: 'It isn’t in the air. It gets in through a mosquito bite.' },
  };
  const loadF = k => { Object.assign(F, { k, on: false, at: 0, prot: null, sel: null, view: M.typical(k, []), way: F.how[k] ? M.DISEASES[k].route : null }); F.runs[k] = F.runs[k] || {}; if (F.runs[k].none) F.at = 60; };
  loadF(DIS.includes(url.get('disease')) ? url.get('disease') : 'flu');
  const stepSecs = at => (calm ? 0.25 : at < 6 ? 1.15 : at < 18 ? 0.5 : 0.24);
  const avg = v => (v < 9.95 ? v.toFixed(1) : Math.round(v));
  const spreadMode = {
    draw(dt) {
      if (F.on) { F.at = Math.min(60, F.at + dt / stepSecs(F.at)); if (F.at >= 60) { F.on = false; F.runs[F.k][F.prot || 'none'] = F.view.mean; if (F.prot === M.DISEASES[F.k].best) F.found[F.k] = true; S.render(); } }
      D.school(F.view.run, F.at >= 60 ? 59.99 : F.at, { t: S.clock, labels: labels(), germs: germs(), graph: S.on('graph'), old: F.prot ? M.typical(F.k, []).run : null }); title(`${M.DISEASES[F.k].name}${F.prot ? ': ' + M.PROTECT[F.prot].toLowerCase() : ''}`);
    },
    side() {
      const x = M.DISEASES[F.k], R = F.runs[F.k], n = Object.keys(F.found).length;
      if (F.end) {
        const cols = Object.keys(M.PROTECT); let h = `<h2>Is there one best protection?</h2><p>Average number of students (out of ${M.N}) who had each disease after 10 days. Green is the best one for that disease.</p><table class="t"><tr><th></th>${DIS.map(k => `<th>${M.DISEASES[k].name}</th>`).join('')}</tr><tr><td>Nothing</td>${DIS.map(k => `<td>${avg(M.typical(k, []).mean)}</td>`).join('')}</tr>${cols.map(p => `<tr><td>${M.PROTECT[p]}</td>${DIS.map(k => `<td class="${M.DISEASES[k].best === p ? 'yes' : ''}">${avg(M.typical(k, [p]).mean)}</td>`).join('')}</tr>`).join('')}</table>
          <h3>Soap was great against one disease, and useless against others. Why?</h3>${chips('fsum', F.sum, [['strong', 'Some diseases are stronger than soap'], ['path', 'It only helps if it blocks the path that the germ takes'], ['luck', 'It was just luck']], { stack: true })}`;
        if (F.sum && F.sum !== 'path') h += fb('bad', F.sum === 'luck' ? 'Each number is the average of 200 outbreaks, so luck can’t explain it.' : 'Soap works well on many germs. But were those germs on anyone’s hands?');
        if (F.sum === 'path') h += S.finished('you cracked it', 'First find out <b>how</b> a germ travels. Then block that path. This is what health workers do in every real outbreak.') + `<p class="small">What if a whole town is involved? Try vaccination and herd immunity in the <a href="${sims}disease-spread/" target="_blank" rel="noopener">Disease Spread Simulator</a> (Stage 5).</p>` + row(btn('data-mode="predict"', 'Next: predict and test'));
        return h;
      }
      let h = `<h2>Follow the germs</h2>${chips('dis', F.k, DIS.map(k => [k, M.DISEASES[k].name + (F.found[k] ? ' ✓' : '')]), { off: F.on })}<p>${x.story} ${R.none ? '' : 'What happens if the school does nothing? Follow the <b>green glow</b>.'}</p>`;
      if (!R.none) return h + row(btn('data-watch="1"', F.on ? 'Watch the screen…' : 'Run 10 school days', false, F.on), F.on ? btn('data-skip="1"', 'Skip to the end', true) : '');
      if (!F.how[F.k]) {
        if (F.on) return h + row(btn('', 'Watch the screen…', false, true), btn('data-skip="1"', 'Skip to the end', true));
        h += fb('info', `After 10 days, <b>${F.view.run.total} of ${M.N}</b> students have caught it.`) + `<h3>1. How is it getting around?</h3>${chips('way', F.way, M.ROUTES, { stack: true })}`;
        return h + (F.way ? fb('bad', HOW[F.k].no) : '') + row(btn('data-watch="1"', 'Watch it again', true));
      }
      h += `<h3>1. How does it get around?</h3>${fb('good', `<b>${M.ROUTES.find(r => r[0] === x.route)[1]}.</b> ${HOW[F.k].yes}`)}<h3>2. The school can afford one protection. Which will work best?</h3>${chips('prot', F.sel, Object.entries(M.PROTECT).map(([k, l]) => [k, l + (R[k] !== undefined ? ' ✓' : '')]), { stack: true, off: F.on })}`;
      if (F.on) return h + row(btn('', 'Watch the screen…', false, true), btn('data-skip="1"', 'Skip to the end', true));
      if (F.sel && F.sel !== F.prot) h += row(btn('data-test="1"', 'Test it'));
      const tested = Object.keys(R).filter(k => k !== 'none');
      if (F.prot && F.sel === F.prot) h += fb(F.prot === x.best ? 'good' : R[F.prot] < 9 ? 'info' : 'bad', `${F.prot === x.best ? '<b>That is the best one.</b> ' : R[F.prot] < 9 ? '<b>Good, but there is a better one.</b> ' : '<b>It made almost no difference.</b> '}${WHY[F.k][F.prot] || 'It doesn’t block the path that this germ takes.'}`);
      if (tested.length) h += `<table class="t"><tr><th>Protection</th><th>Caught it (average)</th></tr><tr><td>Nothing</td><td>${avg(R.none)} of ${M.N}</td></tr>${tested.map(k => `<tr><td>${M.PROTECT[k]}</td><td class="${k === x.best ? 'yes' : ''}">${avg(R[k])} of ${M.N}</td></tr>`).join('')}</table><p class="small muted">Luck changes every outbreak, so the table shows the average of 200 runs. You watched a typical one.</p>`;
      if (F.found[F.k]) { const nx = DIS.find(k => !F.found[k]); h += nx ? row(btn(`data-dis="${nx}"`, `Next: ${M.DISEASES[nx].name}`)) + `<p class="small muted">${n} of 4 diseases stopped. Or test another protection here first.</p>` : row(btn('data-tosum="1"', 'Compare all four')); }
      return h;
    },
    click(d) {
      if (d.dis) loadF(d.dis); if (d.watch) Object.assign(F, { view: M.typical(F.k, []), prot: null, at: 0, on: true }); if (d.skip) F.at = 59.9;
      if (d.way) { F.way = d.way; if (d.way === M.DISEASES[F.k].route) F.how[F.k] = true; } if (d.prot) F.sel = d.prot;
      if (d.test && F.sel) Object.assign(F, { prot: F.sel, view: M.typical(F.k, [F.sel]), at: 0, on: true });
      if (d.tosum) F.end = true; if (d.fsum) F.sum = d.fsum; if (d.again) { Object.assign(F, { runs: {}, how: {}, found: {}, sum: null, end: false }); loadF('flu'); }
    },
  };

  // ---- 3. Predict and test ---------------------------------------------------------------------------------------------------
  const T = k => M.typical('flu', k), homeRun = () => T(['home']).run;
  const predictMode = window.Poe.predict({
    title: 'What did you find?', done: ['five ideas tested', 'Soap beats water, viruses can’t multiply alone, a fridge only presses pause, and two protections beat one.'], next: ['Next: outbreak detective', 'detective'],
    rounds: [
      { title: 'Rinse or soap?', intro: 'Scientists asked people to touch things in public places, then tested their hands. Out of every 100 unwashed hands, <b>44</b> had gut bacteria. After a rinse in water, <b>23</b> still did.', ask: 'what about after washing with soap?', options: [['same', 'About 23, the same as water'], ['few', 'Fewer than 10'], ['zero', 'None at all']], right: 'few', go: 'Wash the hands', secs: 7,
        draw: (g, s) => D.hands(s.p), saw: 'Only 8 of every 100 hands still had gut bacteria after soap. These are real results from an experiment with 480 hand samples.', whyAsk: 'why is soap so much better?', why: [['kill', 'Soap is a poison that kills every germ', 'Then the result would be 0. It was 8.'], ['lift', 'Soap loosens grease and germs, so that water can carry them away'], ['hot', 'Soap makes the water hotter', 'Soap doesn’t change the temperature. What does it do to a greasy plate?']], whyRight: 'lift', because: 'Germs stick to the oils on your skin. Soap lifts the oil and the germs off together, and it breaks open some viruses too. Give it 20 seconds.' },
      { title: 'A sneeze on the door handle', intro: 'A sneeze leaves <b>100 flu viruses</b> on a metal handle. Nobody touches it for a day.', ask: 'how many will still work tomorrow?', options: [['more', 'Millions'], ['same', 'Still 100'], ['less', 'Only a few']], right: 'less', go: 'Wait for a day', secs: 6,
        draw: (g, s) => D.growView({ kind: 'virus', place: 'bench', damp: true, hours: 24, h: 24 * s.p, t: s.clock, labels: labels() }), saw: 'Only about 6 still work. They have been breaking down all day.', whyAsk: 'why didn’t they multiply?', why: [['cell', 'There are no living cells on the handle to copy them'], ['food', 'The handle has no food for them to eat', 'Viruses don’t eat anything. What do they need instead?'], ['cold', 'Metal is too cold', 'They wouldn’t multiply on a warm handle either.']], whyRight: 'cell', because: 'A virus can’t copy itself. But flu viruses can last for a day or two on hard surfaces, so it is still worth washing your hands.' },
      { title: 'Is the fridge a killer?', intro: 'Chicken with <b>100 bacteria</b> on it spends a <b>day in the fridge</b>. Then it goes into a hot school bag for <b>6 hours</b>.', ask: 'how many bacteria are there at lunchtime?', options: [['zero', 'None. The cold killed them'], ['same', 'About 100'], ['lots', 'Millions']], right: 'lots', go: 'Fridge, then bag', secs: 9,
        draw: (g, s) => { const cold = s.p < 0.45; D.growView({ kind: 'bacteria', place: cold ? 'fridge' : 'bag', damp: true, hours: cold ? 24 : 6, h: cold ? 24 * s.p / 0.45 : 6 * (s.p - 0.45) / 0.55, t: s.clock, labels: labels() }); }, saw: 'Nothing happened in the fridge. In the bag, 100 became about 26 million.', whyAsk: 'what did the fridge do?', why: [['kill', 'It killed most of them', 'There were still 100 at the end of the day in the fridge.'], ['pause', 'It pressed pause'], ['strong', 'It made them stronger', 'They grew at the normal speed for a warm place. What had they been doing until then?']], whyRight: 'pause', because: 'Cold slows bacteria down, but they are still alive. As soon as they warm up, they start again. That is why you pack an ice brick.' },
      { title: 'Stay home when you feel sick', intro: 'There is flu at school. This time, everyone goes home as soon as they <b>feel</b> sick. Nobody wears a mask.', ask: 'what happens to the outbreak?', options: [['stop', 'It stops at once. Nobody else gets sick'], ['some', 'It is much smaller, but a few still catch it'], ['none', 'It makes no difference']], right: 'some', go: 'Run 10 days', secs: 15,
        draw: (g, s) => D.school(homeRun(), Math.min(59.99, 60 * Math.pow(s.p, 1.35)), { t: s.clock, labels: labels(), germs: germs() }), saw: `On average, about ${Math.round(T(['home']).mean)} students had it after 10 days. With no protection it was ${Math.round(T([]).mean)}.`, whyAsk: 'why did it get past them?', why: [['early', 'People can pass flu on before they feel sick'], ['bed', 'The germs came back from their homes on the bus', 'The sick students stayed away. Look for a green glow around someone who is still in class.'], ['weak', 'Resting at home doesn’t cure the flu', 'True, but we want to know how <b>other</b> students caught it.']], whyRight: 'early', because: 'Flu can spread from about a day before you feel sick, and some people never feel sick. Staying home is still one of the best things you can do.' },
      { title: 'One protection or two?', intro: `Masks and open windows cut the flu to about ${avg(T(['mask']).mean)} students. Staying home cut it to about ${avg(T(['home']).mean)}.`, ask: 'what if the school does both?', options: [['same', 'The same as masks alone'], ['worse', 'Worse, because people get careless'], ['tiny', 'Almost nobody else catches it']], right: 'tiny', go: 'Try both', secs: 6,
        draw: (g, s) => D.bars([['No protection', T([]).mean], ['Staying home', T(['home']).mean], ['Masks, open windows', T(['mask']).mean], ['Both', T(['mask', 'home']).mean, true]], s.p, 'Students with flu after 10 days (average, out of 24)'), saw: `The average was ${avg(T(['mask', 'home']).mean)}, and that includes the student who brought it in.`, whyAsk: 'why do two work better than one?', why: [['holes', 'Germs that get past one are often caught by the other'], ['double', 'Each mask works twice as well', 'The masks didn’t change. What happens to the germs that get past them?'], ['luck', 'It was luck', 'This is the average of 200 outbreaks.']], whyRight: 'holes', because: 'Think of slices of Swiss cheese. Every slice has holes, but if you stack a few slices, the holes hardly ever line up.' },
    ],
  });

  // ---- 4. Outbreak detective ----------------------------------------------------------------------------------------------------
  const Q = { first: 0, done: false, solved: [] }, total = M.CASES.length + 1, isLondon = () => Q.i === M.CASES.length;
  const loadQ = i => { const cs = M.CASES[i]; Object.assign(Q, { i, seen: [], key: null, old: null, p: 1, blame: null, tries: 0, ans: null, fix: null, ppl: cs ? M.people(cs) : null, opts: cs ? S.shuffle(cs.opts) : null, fixes: cs ? S.shuffle(cs.fix) : null, lon: S.shuffle(LON), lfix: S.shuffle(LFIX) }); };
  const LON = [['air', 'Bad air from the rubbish and drains', 'Everyone nearby breathed the same air. Why was the brewery so different?'], ['water', 'Water from the pump', ''], ['touch', 'Touching sick people', 'Hundreds lived close together in the workhouse, but only 5 died. What did they do differently?']];
  const LFIX = [['handle', 'Take the handle off the pump', true, 'That is just what happened. Snow took his evidence to the local council, and they removed the handle on 8 September 1854.'], ['flowers', 'Carry flowers to sweeten the air', false, 'People did try this! But what was carrying the germs?'], ['move', 'Close the brewery', false, 'Nobody at the brewery died. What did they drink?']];
  loadQ(Math.min(total, Math.max(1, parseInt(url.get('case'), 10) || 1)) - 1);
  const pc = v => Math.round(100 * v) + '%';
  const nextCase = () => row(btn('data-nextcs="1"', Q.i < total - 1 ? 'Next case' : 'Finish'));
  function londonSide() {
    let h = `${upto(total, total, 'Case')}<h2>London, 1854 (a true story)</h2><p>Cholera is killing hundreds of people around Broad Street. Nobody knows about germs yet. Most doctors blame <b>bad air</b>. Dr John Snow has another idea, and he goes from door to door asking questions.</p><h3>1. Visit all three places</h3>${chips('visit', '', M.LONDON.map(([k, n]) => [k, n + (Q.seen.includes(k) ? ' ✓' : '')]))}`;
    if (Q.seen.length < 3) return h;
    h += `<h3>2. What explains all three?</h3>${chips('blame', Q.blame, Q.lon.map(x => [x[0], x[1]]), { stack: true, off: Q.blame === 'water' })}`; if (!Q.blame) return h; if (Q.blame !== 'water') return h + fb('bad', LON.find(x => x[0] === Q.blame)[2]);
    h += fb('good', 'People who had other water hardly ever died, even right next door. The factory workers drank from the pump.') + `<h3>3. What should London do?</h3>${chips('fix', Q.fix, Q.lfix.map((x, i) => [i, x[1]]), { stack: true })}`; if (Q.fix === null) return h;
    const x = Q.lfix[Q.fix]; h += fb(x[2] ? 'good' : 'bad', x[3]); return x[2] ? h + '<p class="small">The outbreak was already slowing down by then, because so many people had left. Good scientists admit things like that, and Snow did. Later, people found that a leaking toilet pit beside the well had got into the water. Bacteria were the cause, but it took years for most doctors to agree.</p>' + nextCase() : h;
  }
  const detectiveMode = {
    draw(dt) { if (isLondon()) { D.london(Q.seen, S.clock); title(Q.done ? 'Case closed' : 'Broad Street, London, 1854'); return; } Q.p = Math.min(1, Q.p + dt / (calm ? 0.1 : 1.1)); D.groups(M.CASES[Q.i], Q.ppl, Q.key, Q.old, Q.p); title(M.CASES[Q.i].t); },
    side() {
      if (Q.done) return '<h2>Outbreak detective</h2>' + S.finished('five outbreaks solved', `You found the source first time in ${Q.first} of ${total}. The trick is to compare the people who are sick with the people who are <b>well</b>. If everyone did it, it can’t be the clue.`) + row(btn('data-mode="medicine"', 'Next: what will help?'));
      if (isLondon()) return londonSide();
      const cs = M.CASES[Q.i], ok = Q.blame === cs.source, need = 3;
      let h = `${upto(Q.i + 1, total, 'Case')}<h2>${cs.t}</h2><p>${cs.story}</p><h3>1. Ask everyone a question (at least ${need})</h3>${chips('clue', Q.key, cs.clues.map(([k, q]) => [k, q + (Q.seen.includes(k) ? ' ✓' : '')]), { stack: true })}`;
      if (Q.seen.length) h += `<table class="t"><tr><th>Clue</th><th>Said yes: sick</th><th>Said no: sick</th></tr>${Q.seen.map(k => { const s = M.share(cs, k); return `<tr><td>${cs.clues.find(x => x[0] === k)[1].replace(/^Did you |^Do you |\?$/g, '')}</td><td>${s.a} of ${s.yes} (${pc(s.y)})</td><td>${s.no ? `${s.sickNo} of ${s.no} (${pc(s.n)})` : 'nobody said no'}</td></tr>`; }).join('')}</table>${Q.i === 0 ? '<p class="small muted">Tip: look for a clue where the two shares are <b>very different</b>.</p>' : ''}`;
      if (Q.seen.length < need) return h;
      h += `<h3>2. Which one caused ${cs.what}?</h3>${chips('blame', Q.blame, cs.clues.filter(x => Q.seen.includes(x[0])).map(([k, q]) => [k, q.replace(/^Did you |^Do you |\?$/g, '').replace(/^./, m => m.toUpperCase())]), { stack: true, off: ok })}`;
      if (!Q.blame) return h + (Q.seen.includes(cs.source) ? '' : '<p class="small muted">None of these look right? Ask another question.</p>');
      if (!ok) return h + fb('bad', cs.no[Q.blame] || cs.no.x);
      h += fb('good', cs.why) + `<h3>3. ${cs.ask}</h3>${chips('ans', Q.ans, Q.opts.map((o, i) => [i, o[0]]), { stack: true })}`; if (Q.ans === null) return h; const o = Q.opts[Q.ans]; h += fb(o[1] ? 'good' : 'bad', o[2]); if (!o[1]) return h;
      h += `<h3>4. ${cs.fixAsk}</h3>${chips('fix', Q.fix, Q.fixes.map((x, i) => [i, x[0]]), { stack: true })}`; if (Q.fix === null) return h; const x = Q.fixes[Q.fix]; return h + fb(x[1] ? 'good' : 'bad', x[2]) + (x[1] ? nextCase() : '');
    },
    click(d) {
      if (d.clue && d.clue !== Q.key) { Q.old = Q.key; Q.key = d.clue; Q.p = 0; if (!Q.seen.includes(d.clue)) Q.seen.push(d.clue); } if (d.visit && !Q.seen.includes(d.visit)) Q.seen.push(d.visit);
      if (d.blame) { Q.blame = d.blame; Q.tries++; if (Q.tries === 1 && d.blame === (isLondon() ? 'water' : M.CASES[Q.i].source)) Q.first++; } if (d.ans !== undefined) Q.ans = +d.ans; if (d.fix !== undefined) Q.fix = +d.fix;
      if (d.nextcs) { if (Q.i < total - 1) loadQ(Q.i + 1); else Q.done = true; } if (d.again) { Q.first = 0; Q.done = false; loadQ(0); }
    },
  };

  // ---- 5. What will help? ----------------------------------------------------------------------------------------------------------
  const med = (kind, works) => (g, s) => { const w = s.pick && works[s.pick]; D.medicine(kind, s.pick && (w ? w[0] : 'none'), !!(w && w[1]), s.t, s.pick ? (w ? w[2] : 'Nothing changed') : { virus: 'Virus', bacteria: 'Bacteria', fungus: 'Fungus' }[kind]); };
  const medicineMode = window.Poe.cases({
    title: 'What will help?', word: 'Patient', done: ['six patients helped', 'The right medicine depends on the kind of microbe. That is why a doctor asks questions, and sometimes takes a swab, before choosing.'],
    list: [
      { title: 'Zara’s cold', story: 'Zara has a runny nose and a sore throat. It is a <b>cold</b>, which is caused by a <b>virus</b>. She has a science test on Friday.', ask: 'What should she do?', options: [['Ask the doctor for antibiotics', 'Look at the viruses. Nothing happened. Antibiotics attack parts of a living bacterium, and a virus doesn’t have those parts.', false, 'anti'], ['Rest, drink plenty and let her immune system work', 'Her white blood cells clear the virus in about a week. No medicine cures a cold.', true, 'rest'], ['Use antifungal cream', 'That kills fungi. A cold is caused by a virus.', false, 'cream']],
        draw: med('virus', { anti: ['pill', false, 'Antibiotics do nothing to a virus'], cream: ['cream', false, 'Antifungals do nothing to a virus'], rest: ['rest', true, 'White blood cells clear the virus'] }) },
      { title: 'Arjun’s throat', story: 'Arjun has a fever, and his throat is so sore that he can’t swallow. A swab shows <b>strep bacteria</b>.', ask: 'What will the doctor give him?', options: [['An antibiotic', 'Antibiotics kill bacteria, or stop them from multiplying. He takes them exactly as the doctor says.', true, 'anti'], ['An antiviral', 'Antivirals work on some viruses. This is a bacterium.', false, 'av'], ['Antifungal cream', 'That works on fungi. This is a bacterium.', false, 'cream']],
        draw: med('bacteria', { anti: ['pill', true, 'The antibiotic kills the bacteria'], av: ['cream', false, 'Antivirals do nothing to bacteria'], cream: ['cream', false, 'Antifungals do nothing to bacteria'] }) },
      { title: 'Mia’s toes', story: 'Mia plays water polo. The skin between her toes is itchy and cracked. It is <b>tinea</b>, a <b>fungus</b>.', ask: 'What will help the most?', options: [['Antibiotics', 'Antibiotics don’t work on fungi.', false, 'anti'], ['Hot, tight shoes', 'Warm and damp is just what a fungus likes!', false, 'shoes'], ['Antifungal cream, and dry feet', 'The cream kills the fungus, and dry skin stops it from coming back.', true, 'cream']],
        draw: med('fungus', { anti: ['pill', false, 'Antibiotics do nothing to a fungus'], shoes: ['none', false, 'It keeps on growing'], cream: ['cream', true, 'The cream kills the fungus'] }) },
      { title: 'The leftover tablets', story: 'Leo has a cough. His sister has some antibiotics left over from last year, and she offers them to him.', ask: 'What should Leo do?', options: [['Take them, just in case', 'If it is a virus, they won’t help. They can also upset his stomach, and give resistant bacteria a chance to take over.', false, 'anti'], ['Take only half', 'Half of the wrong medicine is still the wrong medicine.', false, 'half'], ['Say no, and see a doctor if it doesn’t get better', 'Each time that we use antibiotics when we don’t need them, <b>resistant</b> bacteria get a chance to spread. Unused tablets can go back to a pharmacy.', true, 'rest']],
        draw: med('virus', { anti: ['pill', false, 'Most coughs are caused by viruses'], half: ['pill', false, 'Most coughs are caused by viruses'], rest: ['rest', true, 'His immune system clears it'] }) },
      { title: 'Nan and the flu', story: 'Winter is coming. Nan is 76, and flu can be very serious at her age. She isn’t sick yet.', ask: 'What is the best way to protect her?', options: [['Start antibiotics now', 'Flu is a virus, so antibiotics can’t prevent it.', false, 'anti'], ['A flu vaccine for Nan, and for the family', 'The vaccine trains her immune system before the virus arrives. If the family is vaccinated too, they are less likely to bring it home.', true, 'rest'], ['Wait until she gets sick, then give her the vaccine', 'A vaccine isn’t a cure. It takes about two weeks to train the immune system.', false, 'late']],
        draw: med('virus', { anti: ['pill', false, 'Antibiotics do nothing to a virus'], late: ['none', false, 'Too late to train'], rest: ['rest', true, 'Trained white blood cells are ready'] }) },
      { title: 'Clean everything?', story: 'Omar has just learnt that trillions of bacteria live in his gut. “Gross!” he says. “I want to kill them all.”', ask: 'Is that a good idea?', options: [['Yes, all bacteria are bad', 'Most are harmless, and his gut bacteria help him.', false, 'all'], ['No, he needs his gut bacteria', 'They help to digest food, make some vitamins, and take up the space that harmful bacteria would use.', true, 'keep'], ['It doesn’t matter either way', 'It does matter. People who lose their gut bacteria can get very sick.', false, 'meh']],
        draw: (g, s) => D.medicine('bacteria', s.pick ? 'none' : null, false, s.pick === 'keep' ? s.t : 0, s.ok ? 'Helpful bacteria in the gut' : 'Bacteria in Omar’s gut') },
    ],
  });
  const medicineTab = Object.assign({}, medicineMode, { side() { const h = medicineMode.side(); return h.includes('class="done"') ? h + `<p class="small">Want to see inside the fight? Try the <a href="${sims}immune-lab/" target="_blank" rel="noopener">Immune Response Lab</a> (Stage 5).</p>` : h; } });

  S.start({ modes: { start: window.Lesson.tab(intro, ['Next: grow some microbes', 'data-mode="grow"']), grow: growMode, spread: spreadMode, predict: predictMode, detective: detectiveMode, medicine: medicineTab } });
})();
