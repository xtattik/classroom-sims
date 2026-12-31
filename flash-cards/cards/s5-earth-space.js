// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 5 Earth and space starter questions, written from the Stage 5 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, round, frac, table, spectra } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Earth and space', S = 5;

  unit({ id: 's5-resources', stage: S, branch: B, title: 'Earth’s resources', page: 'earth-and-space/resources/', cards: [
    recall('What is an <b>ore</b>?', 'Rock with <b>enough of a valuable mineral</b> in it to be worth mining.'),
    recall('What is the difference between a <b>renewable</b> and a <b>non-renewable</b> resource?', 'Renewable: nature replaces it <b>within a human lifetime</b>.', 'Non-renewable: it takes <b>millions of years</b> to form, so it will run out.'),
    recall('What metal comes from <b>bauxite</b>? Name something made from it.', '<b>Aluminium.</b>', 'Drink cans, foil, aircraft or window frames.'),
    recall('What do we make from <b>iron ore</b>? What do we use <b>lithium</b> for?', 'Iron ore: <b>steel</b>, for bridges, buildings and cars.', 'Lithium: rechargeable <b>batteries</b>.'),
    recall('What does <b>rehabilitation</b> of a mine mean?', '<b>Restoring the land</b> when mining ends: reshaping it, replacing topsoil and replanting native species.'),
    recall('What is <b>ochre</b>? How have Aboriginal and Torres Strait Islander Peoples used it?', 'A natural earth pigment coloured by <b>iron oxides</b>.', 'Uses include rock art, body painting, ceremony and medicine. It was traded over long distances.'),
    explain('Why is <b>copper</b> a good choice for electrical wires?', 'It <b>conducts electricity</b> very well.', 'It can be pulled into thin wires and <b>bends without breaking</b>.'),
    explain('Greenstone was quarried for axe heads. What properties make it suitable?', 'It is <b>hard and tough</b>, so it doesn’t shatter.', 'An axe head has to survive thousands of hits.'),
    explain('“Australia has so much iron ore that it will never run out.” What is wrong with this?', 'The reserves are huge, but still <b>finite</b>.', 'It takes millions of years to form, so what we mine isn’t replaced.'),
    explain('Give two ways to make a finite resource last longer.', 'Any two: <b>reduce</b> how much we use, <b>reuse</b> or repair, <b>recycle</b>, or <b>substitute</b> a more common material.'),
    explain('Name one benefit and one cost of opening a new mine.', 'Benefit: <b>jobs</b>, export income, or materials for renewable energy.', 'Cost: <b>habitat loss</b>, water use, waste, or damage to Cultural sites.'),
    explain('Why does recycling aluminium use so much less energy than making new aluminium?', 'It <b>skips mining, refining and smelting</b>.', 'It only needs about 5% of the energy.'),
    calc(r => { const y = r.int(12, 60, 4), u = r.pick([2, 3, 4, 5]); return [`A mine has reserves of ${y * u} million tonnes. It digs up ${u} million tonnes a year. How long will it last?`, `years = ${frac('reserves', 'amount used each year')} = ${frac(y * u, u)}`, `<b>${y} years</b>, if nothing changes`]; }),
    calc(r => { const y = r.int(10, 40, 5), u = r.pick([200, 300, 400, 500]); return [`Reserves of ${num(2 * y * u)} tonnes are used at ${u} tonnes a year. Then demand <b>doubles</b>. How long will they last at the new rate?`, `New use: 2 × ${u} = ${num(2 * u)} tonnes a year`, `${frac(num(2 * y * u), num(2 * u))} = <b>${y} years</b>`, 'Double the use, half the time.']; }),
    calc(r => { const p = r.pick([20, 40, 50, 60]), u = r.pick([1000, 2000, 5000]), m = u * (100 - p) / 100, y = r.pick([20, 25, 30, 40]); return [`A country uses ${num(u)} tonnes of a metal a year. Recycling supplies ${p}% of it. Reserves are ${num(y * m)} tonnes. How long will they last?`, `Still mined: ${100 - p}% of ${num(u)} = ${num(m)} tonnes`, `${frac(num(y * m), num(m))} = <b>${y} years</b>`]; }),
    calc(r => { const p = r.pick([20, 25, 40, 50, 60]), t = r.pick([200, 400, 500, 800]); return [`An iron ore is ${p}% iron. How much iron is in ${t} tonnes of ore?`, `${frac(p, 100)} × ${t}`, `<b>${num(p * t / 100)} tonnes</b>`]; })
  ] });

  // World CO2 emissions (billion tonnes) and CO2 in the air (ppm): Global Carbon Project and NOAA, rounded, as on the site page.
  const AIR = { 1990: 354, 2000: 370, 2010: 390, 2020: 414 };
  unit({ id: 's5-greenhouse', stage: S, branch: B, title: 'Climate and the greenhouse effect', page: 'earth-and-space/climate-and-greenhouse-effect/', cards: [
    recall('What is the difference between <b>weather</b> and <b>climate</b>?', 'Weather: conditions at a <b>particular time and place</b>.', 'Climate: the <b>average pattern</b> over 30 years or more.'),
    recall('Name three <b>greenhouse gases</b>.', 'Any three: <b>carbon dioxide, methane, water vapour, nitrous oxide</b>.'),
    recall('What type of radiation do greenhouse gases <b>absorb</b>?', '<b>Infrared</b> (heat) given off by Earth’s warm surface.'),
    recall('Name two human activities that add greenhouse gases to the air.', 'Any two: <b>burning fossil fuels, clearing forests, farming cattle and sheep, landfill, fertilisers</b>.'),
    recall('What does <b>net zero</b> mean?', 'The greenhouse gases going <b>into</b> the air are balanced by the amount <b>taken out</b>.'),
    recall('What would Earth’s average temperature be <b>without</b> the natural greenhouse effect?', 'About <b>−18 °C</b>, instead of about 15 °C.', 'Most of Earth would be frozen.'),
    explain('Explain how greenhouse gases keep Earth warm.', 'Sunlight warms the ground, and the ground gives off <b>infrared</b>.', 'Greenhouse gases <b>absorb some of it</b> and send part of it back down.'),
    explain('“July was freezing, so global warming has stopped.” What is wrong with this?', 'One cold month in one place is <b>weather</b>.', 'Climate is the <b>long-term average</b>, and the world’s average is still rising.'),
    explain('What is the difference between the <b>natural</b> and the <b>enhanced</b> greenhouse effect?', 'Natural: gases that were always there <b>keep Earth warm enough for life</b>.', 'Enhanced: <b>extra gases from humans</b> cause extra warming.'),
    explain('Is global warming caused by the hole in the ozone layer?', '<b>No.</b> The ozone layer blocks UV. CFCs damaged it.', 'Warming comes from greenhouse gases trapping <b>infrared</b>. They are two different problems.'),
    explain('Why does clearing forests add to climate change?', 'Trees <b>take in carbon dioxide</b>, so fewer trees remove less of it.', 'Burning the trees also <b>releases</b> carbon dioxide.'),
    explain('Give one piece of evidence that humans are causing the extra carbon dioxide.', 'Any one: the rise <b>matches the fuel we have burned</b>, or the extra carbon has the <b>chemical fingerprint</b> of fossil fuels.'),
    calc(r => { const [a, b] = r.pick([[1990, 2000], [2000, 2010], [2010, 2020], [1990, 2010], [2000, 2020]]); return [`CO<sub>2</sub> in the air was ${AIR[a]} ppm in ${a} and ${AIR[b]} ppm in ${b}. What was the average rise each year?`, `Rise: ${AIR[b]} − ${AIR[a]} = ${AIR[b] - AIR[a]} ppm in ${b - a} years`, `${frac(AIR[b] - AIR[a], b - a)} = <b>${num((AIR[b] - AIR[a]) / (b - a))} ppm each year</b>`]; }),
    calc(r => { const pa = r.pick([10, 20, 25]), ea = r.int(12, 16), pb = r.pick([200, 300, 500]), eb = r.int(2, 5); return [`Which country releases more CO<sub>2</sub> <b>per person</b>?${table([['', 'CO₂ (million t)', 'People (million)'], ['A', pa * ea, pa], ['B', num(pb * eb), pb]], 'data')}`, `A: ${pa * ea} ÷ ${pa} = ${ea} tonnes each`, `B: ${num(pb * eb)} ÷ ${pb} = ${eb} tonnes each`, `<b>Country A</b>, even though ${pb * eb > pa * ea ? 'B’s total is higher' : 'it has fewer people'}.`]; }),
    calc(r => { const h = r.pick([200, 400, 500, 800]), s = r.int(3, 6), t = r.pick([5000, 10000, 20000]); return [`Which cuts more CO<sub>2</sub> each year: solar on ${h} homes (${s} tonnes each) or ${num(t)} grown trees (20 kg each)?`, `Solar: ${h} × ${s} = ${num(h * s)} tonnes`, `Trees: ${num(t)} × 20 = ${num(t * 20)} kg, or ${t / 50} tonnes`, '<b>Solar</b>']; }),
    calc(r => { const [y, e] = r.pick([[1960, 9.4], [1990, 22.8], [2000, 25.5]]); return [`World CO<sub>2</sub> emissions were ${e} billion tonnes in ${y} and 38.6 billion tonnes in 2024. How many times as much is that?`, `${frac(38.6, e)}`, `About <b>${round(38.6 / e, 1)} times</b> as much`]; })
  ] });

  // Arctic sea ice each September (million km²), rounded from NSIDC satellite records, as on the site page.
  const ICE = { 1980: 7.7, 1990: 6.1, 2000: 6.3, 2010: 4.9, 2020: 4 };
  unit({ id: 's5-climate-change', stage: S, branch: B, title: 'Climate change and its impacts', page: 'earth-and-space/climate-change/', cards: [
    recall('Name three signs that Earth’s climate is changing.', 'Any three: <b>higher temperatures, more heatwaves, rising seas, melting ice, more acidic oceans, changing rainfall</b>.'),
    recall('What are the two main causes of <b>sea level rise</b>?', 'Water <b>expands</b> as it warms.', 'Ice <b>on land</b> melts and flows into the sea.'),
    recall('What is <b>coral bleaching</b>?', 'Corals stressed by warm water <b>push out the algae</b> that live in them.', 'They turn white and may die.'),
    recall('What is the difference between <b>mitigation</b> and <b>adaptation</b>?', 'Mitigation: tackling the <b>cause</b> by cutting emissions.', 'Adaptation: getting ready for the <b>effects</b>.'),
    recall('Name three things that <b>satellites</b> measure about our climate.', 'Any three: <b>sea level, ocean temperature, ice cover, greenhouse gases, vegetation and fires, clouds and rain</b>.'),
    recall('Why are oceans becoming more <b>acidic</b>?', 'They absorb some of the extra <b>carbon dioxide</b> from the air.'),
    explain('How can climate change cause both worse <b>droughts</b> and heavier <b>rain</b>?', 'Warmer air <b>evaporates more water</b>, so land dries out faster.', 'It also <b>holds more water vapour</b>, so more falls at once when it rains.'),
    explain('Why does melting <b>sea ice</b> hardly change sea level?', 'It is <b>already floating</b>, like ice in a glass of water.', 'Melting ice on <b>land</b> does raise sea level.'),
    explain('How can burning coal harm fish on the Great Barrier Reef?', 'It releases CO<sub>2</sub>, which <b>warms the ocean</b>, and warm water <b>bleaches coral</b>.', 'Fish then lose their food and shelter.'),
    explain('Sea wall, solar farm, drought-resistant crops, electric buses. Which are mitigation and which are adaptation?', 'Mitigation: <b>solar farm, electric buses</b>.', 'Adaptation: <b>sea wall, drought-resistant crops</b>.'),
    explain('Why use satellites when we already have weather stations?', 'Satellites cover the <b>whole planet</b>, including oceans and the poles.', 'They also measure in the <b>same way</b> each time.'),
    explain('The climate has changed before. What is different this time?', 'Past changes usually took <b>thousands of years</b>. This one is happening over <b>decades</b>.', 'The evidence shows it is mainly caused by <b>humans</b>.'),
    calc(r => { const [a, b] = r.pick([[1980, 2020], [1980, 2010], [1990, 2020], [2000, 2020]]), d = round(ICE[a] - ICE[b], 1); return [`Arctic sea ice covered ${ICE[a]} million km² in September ${a} and ${ICE[b]} million km² in ${b}. What percentage was lost?`, `Lost: ${ICE[a]} − ${ICE[b]} = ${d}`, `${frac(d, ICE[a])} × 100`, `About <b>${Math.round(d / ICE[a] * 100)}%</b>`]; }),
    calc(r => { const m = r.int(3, 6), y = r.pick([20, 30, 50]); return [`If the sea rises ${m} mm each year, how many <b>centimetres</b> will it rise in ${y} years?`, `${m} × ${y} = ${m * y} mm`, `${m * y} ÷ 10 = <b>${m * y / 10} cm</b>`]; }),
    calc(r => { const t = r.int(1, 4); return [`Air can hold about 7% more water vapour for each 1 °C of warming. About how much more can it hold after ${t} °C?`, `${t} × 7%`, `About <b>${t * 7}% more</b>`, 'So storms can drop heavier rain.']; }),
    calc(r => { const a = r.int(40, 60, 5), k = r.int(2, 5), n = 4; return [`A reef’s coral cover fell from ${a}% to ${a - k * n}% in ${n} years. What was the average loss each year?<br><small>(Practice numbers)</small>`, `${a} − ${a - k * n} = ${k * n}`, `${k * n} ÷ ${n} = <b>${k} percentage points each year</b>`]; })
  ] });

  unit({ id: 's5-sustainability', stage: S, branch: B, title: 'Sustainability, pollution and recycling', page: 'earth-and-space/sustainability/', cards: [
    recall('What does <b>sustainability</b> mean?', 'Meeting <b>our needs today</b> without stopping <b>future generations</b> from meeting theirs.'),
    recall('What three things does a sustainable solution balance?', '<b>Environment, society and economy</b>'),
    recall('Put these in order from best to worst:<br>recycle, dispose, reduce, reuse', '<b>Reduce, reuse, recycle, dispose</b>', 'This is the waste hierarchy.'),
    recall('What is <b>eutrophication</b>?', '<b>Too many nutrients</b> in water, causing algal blooms and low oxygen.'),
    recall('Name a cause of <b>air</b> pollution and a cause of <b>water</b> pollution.', 'Air: <b>burning fossil fuels</b>, bushfire smoke or dust.', 'Water: <b>fertiliser runoff</b>, sewage or stormwater.'),
    recall('What is <b>cultural burning</b>?', '<b>Small, cool, patchy fires</b> lit at the right time of year to care for Country.', 'Aboriginal and Torres Strait Islander Peoples have done this for thousands of years.'),
    recall('What were the channels and ponds at <b>Budj Bim</b>, on Gunditjmara Country, built for?', 'To <b>trap and farm eels</b>.', 'They are at least 6600 years old.'),
    explain('How can fertiliser from a farm kill fish in a river?', 'Rain washes it in, and <b>algae grow quickly</b>.', 'When the algae die, bacteria break them down and <b>use up the oxygen</b>.'),
    explain('Why is reducing waste better than recycling it?', 'Recycling still uses <b>energy, water and transport</b>.', 'Reducing stops the waste being made at all.'),
    explain('At a recycling plant, how are <b>steel</b> cans and <b>aluminium</b> cans separated?', 'Steel is <b>magnetic</b>, so magnets pull it out.', 'Aluminium isn’t, but it conducts. A spinning magnetic field <b>flicks it away</b>.'),
    explain('Seasonal calendars tell people when to harvest a food and when to leave it. Why does this keep a species going?', 'Leaving it alone in the breeding season gives it <b>time to breed</b>.', 'So the population is <b>replaced</b> each year.'),
    explain('Mercury can’t be broken down by the body. Why are top predators affected the most?', 'The amount gets <b>larger at each step</b> of the food chain.', 'This is <b>biomagnification</b>.'),
    explain('Compostable cups or bring your own cup: which is more sustainable, and why?', '<b>Bring your own.</b> Reusing means no new cup each time.', 'Many compostable cups only break down in special facilities.'),
    calc(r => { const b = r.int(150, 400, 50), w = r.pick([10, 20, 40]); return [`A school throws away ${b} plastic bottles a week. How many is that in ${w} weeks? What would they be worth at 10 cents each?`, `${b} × ${w} = <b>${num(b * w)} bottles</b>`, `${num(b * w)} × $0.10 = <b>$${num(b * w / 10)}</b>`]; }),
    calc(r => { const e = r.pick([100, 200, 400, 500]); return [`Recycling aluminium saves 95% of the energy. If new cans need ${e} MJ, how much do recycled cans need?`, `100% − 95% = 5%`, `5% of ${e} = <b>${e / 20} MJ</b>`]; }),
    calc(r => { const k = r.int(2, 4), a = r.pick([0.4, 0.5]), hi = r.int(6, 9), rows = [['Creek site', 'Nitrate (mg/L)', 'Oxygen (mg/L)'], ['Upstream', a, num(9 + k / 10)], ['Beside farm', hi, num(5 - k / 10)], ['Downstream', k, num(6.5 + k / 10)]]; return [`What pattern do you see? What could cause it?${table(rows, 'data')}`, 'Where <b>nitrate is high, oxygen is low</b>.', 'Fertiliser feeds algae. When they die, bacteria use up the oxygen.']; }),
    calc(r => { const t = r.pick([200, 400, 500]), p = r.pick([20, 30, 40, 60]), n = t * p / 100; return [`A family makes ${t} kg of waste in a year and keeps ${n} kg out of landfill. What percentage is that?`, `${frac(n, t)} × 100`, `<b>${p}%</b>`]; })
  ] });

  // The clearest visible lines of three elements (nm)
  const LINES = { Hydrogen: [410, 434, 486, 656], Helium: [447, 502, 588, 668], Calcium: [423, 527, 559, 616, 644] };
  const STARS = [['Betelgeuse', 'red', 3300], ['Arcturus', 'orange', 4000], ['the Sun', 'yellow', 5500], ['Sirius', 'white', 9700], ['Rigel', 'blue-white', 12000]];
  unit({ id: 's5-universe', stage: S, branch: B, title: 'The Universe and stars', page: 'earth-and-space/universe/', cards: [
    recall('What is the <b>Big Bang theory</b>? How long ago did it happen?', 'The Universe began <b>hot and dense</b> and has been <b>expanding and cooling</b> since.', 'About <b>13.8 billion years</b> ago.'),
    recall('Name the three main pieces of evidence for the Big Bang.', '<b>Redshift</b> of galaxies.', 'The <b>cosmic microwave background</b>.', 'The amounts of <b>hydrogen and helium</b>.'),
    recall('Which elements formed in the first few minutes?', '<b>Hydrogen, helium</b> and a tiny amount of <b>lithium</b>.'),
    recall('Put these star colours in order from hottest to coolest:<br>yellow, red, blue, white', '<b>Blue, white, yellow, red</b>'),
    recall('Where were elements such as <b>carbon and oxygen</b> made? What about <b>gold</b>?', 'Carbon and oxygen: by <b>fusion inside stars</b>.', 'Gold: in <b>supernovae</b> and colliding neutron stars.'),
    recall('What does the <b>redshift</b> of a galaxy tell us?', 'It is moving <b>away</b> from us.', 'Its light is stretched to longer, redder wavelengths.'),
    explain('Was the Big Bang an explosion in space?', '<b>No. Space itself</b> started expanding, everywhere at once.', 'Galaxies are carried apart, like raisins in rising dough.'),
    explain('How do we know what a star is made of without going there?', 'Its spectrum has <b>dark lines</b>.', 'Each element has its own pattern, like a <b>barcode</b>, so we match them to patterns from the lab.'),
    explain('Why did the Big Bang stop making elements at lithium?', 'The Universe <b>cooled and spread out too quickly</b>.', 'Nuclei repel, so fusion needs enormous temperatures.'),
    explain('Why is looking at distant galaxies like looking <b>back in time</b>?', 'Their light has taken <b>billions of years</b> to reach us.', 'We see them as they were when it left.'),
    explain('“It’s only a theory, so it’s just a guess.” How would you reply?', 'In science, a theory is an explanation <b>supported by lots of evidence</b>.', 'Three different kinds of evidence support the Big Bang.'),
    explain('Why are X-ray telescopes put in space?', 'Earth’s <b>atmosphere blocks</b> X-rays.', 'They show very hot objects, such as exploding stars and gas near black holes.'),
    calc(r => {
      const names = Object.keys(LINES), out = r.pick([1, 2, 1, 2]) === 1 ? [r.pick(names)] : r.shuffle(names).slice(0, 2), has = names.filter(n => out.includes(n)), not = names.filter(n => !has.includes(n)), list = l => l.map((n, i) => i ? n.toLowerCase() : n).join(' and ');
      return [`Which elements are in this star?${spectra([['Star', has.flatMap(n => LINES[n]).sort((a, b) => a - b)], ...names.map(n => [n, LINES[n]])])}`, `<b>${list(has)}</b>`, `${has.length > 1 ? 'All of their lines have' : 'All of its lines have'} a match in the star.`, `${list(not)} ${not.length > 1 ? 'don’t' : 'doesn’t'} match.`];
    }),
    calc(r => { const l = r.shuffle(STARS), [a, b] = l, h = a[2] > b[2] ? a : b, c = h === a ? b : a, up = s => s[0].toUpperCase() + s.slice(1); return [`${up(a[0])} is ${a[1]}. ${up(b[0])} is ${b[1]}. Which has the hotter surface?`, `<b>${up(h[0])}</b>, at about ${num(h[2])} °C.`, `${up(c[0])} is about ${num(c[2])} °C.`]; }),
    calc(r => { const m = r.int(2, 8); return [`Light travels 300 000 km each second. How long does it take to travel ${m * 18} million km?`, `${m * 18} million ÷ 300 000 = ${m * 60} seconds`, `${m * 60} ÷ 60 = <b>${m} minutes</b>`]; }),
    calc(r => { const k = r.pick([200, 400, 800, 1200]); return [`The early Universe was about ¾ hydrogen and ¼ helium by mass. How much of each would be in ${num(k)} kg of it?`, `Hydrogen: ¾ × ${num(k)} = <b>${k * 3 / 4} kg</b>`, `Helium: ¼ × ${num(k)} = <b>${k / 4} kg</b>`]; }),
    calc(r => { const d = r.pick([4, 25, 150, 640, 2000]); return [`A star is ${num(d)} light-years away. How long ago did the light we see tonight leave it?`, `A light-year is how far light travels in one year.`, `<b>${num(d)} years ago</b>`]; })
  ] });
})();
