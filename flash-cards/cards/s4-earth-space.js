// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 4 Earth and space starter questions, written from the Stage 4 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, table } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Earth and space', S = 4;
  const cap = s => s[0].toUpperCase() + s.slice(1);

  unit({ id: 's4-space', stage: S, branch: B, title: 'Gravity, Earth, Moon and Sun', page: 'earth-and-space/space/', cards: [
    recall('What causes <b>day and night</b>? What causes a <b>year</b>?', 'Day and night: Earth <b>spins</b> on its axis (24 hours).', 'A year: Earth <b>orbits the Sun</b> once (about 365¼ days).'),
    recall('What two things decide how strong <b>gravity</b> is?', 'More <b>mass</b> makes a stronger pull.', 'More <b>distance</b> makes a weaker pull.'),
    recall('What causes the <b>phases of the Moon</b>?', 'The Moon orbits Earth, so we see <b>different amounts of its sunlit half</b>.', 'They are not caused by Earth’s shadow.'),
    recall('Put the Sun, Earth and Moon in order for a <b>solar</b> eclipse and for a <b>lunar</b> eclipse.', 'Solar: <b>Sun, Moon, Earth</b>', 'Lunar: <b>Sun, Earth, Moon</b>'),
    recall('What mainly causes the <b>tides</b>?', 'The <b>Moon’s gravity</b> pulling on Earth’s oceans.', 'The Sun’s gravity helps a little.'),
    recall('What do <b>waxing</b> and <b>waning</b> mean?', 'Waxing: the lit part we see is <b>growing</b>.', 'Waning: it is <b>shrinking</b>.'),
    explain('Why is it <b>summer</b> in Australia in December?', 'The Southern Hemisphere <b>tilts towards the Sun</b>.', 'Sunlight is more direct and the days are longer.'),
    explain('“It is summer when Earth is closest to the Sun.” How do you know this is wrong?', 'The two hemispheres have <b>opposite seasons</b> at the same time.', 'Seasons come from Earth’s <b>tilt</b>, not its distance.'),
    explain('Gravity pulls the Moon towards Earth. Why doesn’t it crash into us?', 'It also moves <b>sideways</b>, very fast.', 'It keeps falling <b>around</b> Earth, and never lands.'),
    explain('Why don’t we get an <b>eclipse</b> every month?', 'The Moon’s orbit is <b>tilted</b> by about 5°.', 'Most months it passes a little above or below the line between the Sun and Earth.'),
    explain('Why do we always see the <b>same side</b> of the Moon?', 'It spins <b>once</b> in the same time that it goes around Earth <b>once</b>.'),
    explain('An astronaut drops a hammer and a feather on the Moon. What happens? Why?', 'They land at the <b>same time</b>.', 'There is no air, so there is no air resistance on the feather.'),
    explain('What are <b>spring tides</b>, and when do they happen?', 'Tides with extra-high highs and extra-low lows.', 'They come at <b>new Moon and full Moon</b>, when the Sun, Moon and Earth line up.'),
    explain('Yolŋu People knew long ago that the highest tides come at new Moon and full Moon. How could they know this?', 'By <b>careful observation</b> of the Moon and the sea over a long time.', 'The knowledge was passed on through stories.'),
    calc(r => { const d = r.int(1, 14); return [`There is a new Moon on ${d} May. About when is the next <b>full Moon</b>?`, 'A full cycle is about 29.5 days, so full Moon is about 15 days later.', `${d} + 15 = ${d + 15}, so about <b>${d + 15} May</b>`]; }),
    calc(r => { const w = r.int(5, 14) * 60; return [`A person weighs ${w} N on Earth. What do they weigh on the Moon, where gravity is one-sixth as strong?`, `${w} ÷ 6`, `<b>${w / 6} N</b>`]; }),
    calc(r => { const p = r.pick([['Sydney', 'July', 'Winter', 'Southern', 'away from'], ['London', 'July', 'Summer', 'Northern', 'towards'], ['Sydney', 'January', 'Summer', 'Southern', 'towards'], ['London', 'January', 'Winter', 'Northern', 'away from']]); return [`Is it summer or winter in <b>${p[0]}</b> in <b>${p[1]}</b>? Explain.`, `<b>${p[2]}</b>`, `The ${p[3]} Hemisphere tilts ${p[4]} the Sun then.`]; })
  ] });

  unit({ id: 's4-solar-system', stage: S, branch: B, title: 'The Solar System', page: 'earth-and-space/solar-system/', cards: [
    recall('Name the eight <b>planets</b> in order from the Sun.', '<b>Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune</b>', 'My Very Excellent Mother Just Served Us Nachos.'),
    recall('Which planets are <b>rocky</b>? Which are <b>giants</b>?', 'Rocky: Mercury, Venus, Earth, Mars', 'Giants: Jupiter, Saturn, Uranus, Neptune'),
    recall('What do <b>geocentric</b> and <b>heliocentric</b> mean?', 'Geocentric: <b>Earth</b> is at the centre.', 'Heliocentric: the <b>Sun</b> is at the centre.'),
    recall('What is the difference between a <b>meteoroid</b>, a <b>meteor</b> and a <b>meteorite</b>?', 'Meteoroid: a small rock <b>in space</b>.', 'Meteor: the <b>streak of light</b> as it burns up.', 'Meteorite: a piece that <b>lands</b>.'),
    recall('Where is the <b>Asteroid Belt</b>? Where is the <b>Kuiper Belt</b>?', 'Asteroid Belt: between <b>Mars and Jupiter</b>.', 'Kuiper Belt: <b>beyond Neptune</b>.'),
    recall('What is a <b>comet</b> made of?', '<b>Ice, dust and rock</b>, like a dirty snowball.', 'Near the Sun, some of the ice turns to gas and makes tails.'),
    explain('Mercury is closest to the Sun. Why is <b>Venus</b> hotter?', 'Venus has a thick <b>carbon dioxide</b> atmosphere that traps heat.', 'Mercury has almost no atmosphere, so its heat escapes.'),
    explain('Why is <b>Pluto</b> a dwarf planet and not a planet?', 'It orbits the Sun and it is round.', 'But it has <b>not cleared its orbit</b> of other objects.'),
    explain('How did <b>Galileo’s telescope</b> help to change the model of the Solar System?', 'He saw <b>moons orbiting Jupiter</b>, so not everything goes around Earth.', 'He also saw that <b>Venus has phases</b>, so it orbits the Sun.'),
    explain('Which way does a comet’s <b>tail</b> point? Why?', '<b>Away from the Sun.</b>', 'Sunlight and the solar wind push it, so sometimes the tail is in front.'),
    explain('Is the Sun on fire? Explain.', '<b>No.</b> Fire needs oxygen.', 'The Sun shines because of <b>nuclear fusion</b>, which turns hydrogen into helium.'),
    explain('Mars sometimes seems to move <b>backwards</b> in the sky. Why?', 'Earth moves faster and <b>overtakes</b> it.', 'It is like passing a truck on the highway.'),
    explain('Why do planets further from the Sun have <b>longer years</b>?', 'They have a <b>longer path</b> to travel.', 'They also <b>move more slowly</b>, because the Sun’s pull is weaker there.'),
    calc(r => { const p = r.pick([['Earth', 13000], ['Jupiter', 140000], ['Mars', 7000], ['Saturn', 120000], ['Neptune', 49000]]); return [`In a model, 1 mm stands for 1000 km. ${p[0]} is about ${num(p[1])} km wide. How wide is it in the model?`, `${num(p[1])} ÷ 1000`, `<b>${p[1] / 1000} mm</b>`]; }),
    calc(r => { const n = r.pick([1, 2]), last = 1986; return [`Halley’s Comet comes back about every 76 years. It was last seen in ${last}. When should it come back${n > 1 ? ' for the <b>second</b> time after that' : ''}?`, n > 1 ? `${last} + 76 + 76` : `${last} + 76`, `About <b>${last + 76 * n}</b>`, 'The planets tug on it, so each trip is a little different.']; }),
    calc(r => { const k = r.pick([2, 5, 10]); return [`A year on Mercury is 88 Earth days. How many Earth days do ${k} Mercury years take?`, `${k} × 88`, `<b>${k * 88} Earth days</b>`]; }),
    calc(r => { const p = r.pick([['I am the hottest planet.', 'Venus'], ['I am the biggest planet, with a storm called the Great Red Spot.', 'Jupiter'], ['I am red because of rusty iron, and I have the biggest volcano.', 'Mars'], ['I spin on my side.', 'Uranus'], ['I am the smallest planet and the closest to the Sun.', 'Mercury'], ['I am less dense than water, and my rings are easy to see.', 'Saturn'], ['I am the furthest planet, with the fastest winds.', 'Neptune']]); return [`Which planet am I? “${p[0]}”`, `<b>${p[1]}</b>`]; })
  ] });

  unit({ id: 's4-stars', stage: S, branch: B, title: 'Stars and exploring space', page: 'earth-and-space/stars-and-exploration/', cards: [
    recall('What is a <b>star</b>?', 'A giant ball of <b>hot gas</b> that makes its own light.', 'Its energy comes from <b>nuclear fusion</b>.'),
    recall('Put these star colours in order from coolest to hottest: blue, red, white, yellow.', '<b>Red, yellow, white, blue</b>'),
    recall('What is a <b>light-year</b>?', 'The <b>distance</b> that light travels in one year.', 'It is about 9.5 trillion km. It is not a time.'),
    recall('What is a <b>galaxy</b>? What is ours called?', 'A huge group of <b>stars, gas and dust</b>, held together by gravity.', 'Ours is the <b>Milky Way</b>.'),
    recall('What do a <b>refracting</b> and a <b>reflecting</b> telescope use to collect light?', 'Refracting: <b>lenses</b>.', 'Reflecting: <b>mirrors</b>.'),
    recall('What do an <b>orbiter</b>, a <b>lander</b> and a <b>rover</b> do?', 'Orbiter: goes <b>around</b> a planet or moon.', 'Lander: lands and <b>stays in one spot</b>.', 'Rover: lands and <b>drives around</b>.'),
    recall('What will happen to the <b>Sun</b> at the end of its life?', 'It will swell into a <b>red giant</b>.', 'Then it will shrink to a <b>white dwarf</b>, in about 5 billion years.'),
    explain('Why do we put some telescopes <b>in space</b>?', 'Earth’s atmosphere <b>blurs</b> light and <b>blocks</b> some kinds of it.', 'It is not to get closer to the stars.'),
    explain('Why is it better for a telescope to be <b>bigger</b>?', 'It <b>collects more light</b>.', 'So it can see fainter objects, like a bigger bucket catching more rain.'),
    explain('Andromeda is 2.5 million light-years away. Why do we see it as it was in the past?', 'Its light takes <b>2.5 million years</b> to reach us.', 'So the light we see now left it 2.5 million years ago.'),
    explain('Big stars have more fuel. Why do they have <b>shorter lives</b>?', 'They use their fuel <b>much faster</b>.', 'A road train has a bigger tank than a small car, but it burns through its fuel faster.'),
    explain('If the Sun became a black hole of the <b>same mass</b>, would Earth be sucked in?', '<b>No.</b> The same mass means the same gravity here.', 'Earth would keep orbiting, but it would get very cold.'),
    explain('Why can’t you drive a Mars rover live with a <b>remote control</b>?', 'Radio signals take <b>about 3 to 22 minutes</b> to get there.', 'So the rover gets its instructions early and partly drives itself.'),
    explain('Do radio telescopes like Murriyang (Parkes) listen to <b>sounds</b> from space?', '<b>No.</b> Radio waves are a kind of <b>light</b>.', 'Sound can’t travel through empty space.'),
    calc(r => { const p = r.pick([['Proxima Centauri', 4.2], ['Sirius', 8.6], ['Vega', 25]]); return [`${p[0]} is ${p[1]} light-years away. How long ago did the light that we see tonight leave it? How far is that in km?<br><small>1 light-year is about 9.5 trillion km.</small>`, `It left <b>${p[1]} years ago</b>.`, `${p[1]} × 9.5 = <b>${num(p[1] * 9.5)} trillion km</b>`]; }),
    calc(r => { const m = r.int(4, 20); return [`A radio signal takes ${m} minutes to reach Mars. How long must you wait for a reply?`, `There and back: ${m} × 2`, `<b>${m * 2} minutes</b>`]; }),
    calc(r => { const p = r.pick([['a star like the Sun', 'red giant', 'white dwarf'], ['a massive star', 'red supergiant, then supernova', 'neutron star or black hole']]); return [`What happens at the end of the life of <b>${p[0]}</b>?`, `First: <b>${p[1]}</b>`, `What is left: <b>${p[2]}</b>`]; })
  ] });

  unit({ id: 's4-rocks', stage: S, branch: B, title: 'Rock cycle', page: 'earth-and-space/rock-cycle/', cards: [
    recall('Name the four <b>layers of Earth</b> from the outside in.', '<b>Crust, mantle, outer core, inner core</b>', 'The outer core is liquid. The inner core is solid.'),
    recall('How do <b>igneous</b>, <b>sedimentary</b> and <b>metamorphic</b> rocks form?', 'Igneous: melted rock <b>cools</b>.', 'Sedimentary: bits are <b>pressed and glued</b> in layers.', 'Metamorphic: <b>heat and pressure</b>, without melting.'),
    recall('What is the difference between <b>weathering</b>, <b>erosion</b> and <b>deposition</b>?', 'Weathering <b>breaks</b> rock down.', 'Erosion <b>carries</b> the bits away.', 'Deposition <b>drops</b> them.'),
    recall('What is the difference between <b>magma</b> and <b>lava</b>?', 'Magma is melted rock <b>underground</b>.', 'Lava is melted rock <b>on the surface</b>.'),
    recall('What are <b>tectonic plates</b>, and how fast do they move?', 'Giant pieces of Earth’s <b>rocky outer layer</b>.', 'They move a few <b>centimetres a year</b>, about as fast as your fingernails grow.'),
    recall('What does the <b>law of superposition</b> say?', 'In layers that haven’t been disturbed, the <b>oldest is at the bottom</b>.'),
    recall('Name three tests that help you identify a <b>mineral</b>.', '<b>Hardness</b>, <b>lustre</b> (shine), <b>streak</b> or a drop of <b>acid</b>.', 'Colour alone can trick you.'),
    explain('Granite has big crystals and basalt has tiny ones. Why?', 'Granite cooled <b>slowly</b> underground, so its crystals had time to grow.', 'Basalt cooled <b>quickly</b> on the surface.'),
    explain('Give two pieces of evidence that the continents were once <b>joined</b>.', 'The coastlines of South America and Africa <b>fit together</b>.', 'The <b>same fossils</b> and rocks are found on both sides of an ocean.'),
    explain('How does <b>ice</b> break rocks apart?', 'Water gets into cracks and freezes.', 'Ice takes up <b>more space</b>, so it pushes the crack wider, over and over.'),
    explain('A rock is buried and melts, then cools. Is the new rock metamorphic?', '<b>No.</b> It is <b>igneous</b>, because it melted.', 'Metamorphic rocks change while they are still <b>solid</b>.'),
    explain('Why are fossils usually found in <b>sedimentary</b> rock?', 'Sediment <b>buries</b> dead things gently in layers.', 'The heat that makes igneous and metamorphic rock usually destroys fossils.'),
    explain('Sea shell fossils are found high on a mountain. How did they get there?', 'The rock formed under the <b>sea</b>.', 'Then plates pushed together and <b>lifted it up</b>.'),
    explain('Why are there no active <b>volcanoes</b> on the Australian mainland?', 'Australia is in the <b>middle of a plate</b>.', 'Most volcanoes are near plate edges.'),
    calc(r => { const v = r.pick([2, 5, 7]), t = r.pick([10, 50, 100, 1000]); return [`A plate moves ${v} cm each year. How far does it move in ${num(t)} years?`, `${v} × ${num(t)} = ${num(v * t)} cm`, `<b>${num(v * t / 100)} m</b>`]; }),
    calc(r => { const p = r.pick([['Large crystals, locked together, with no layers', 'Igneous', 'It cooled slowly underground, like granite.'], ['Sandy layers with a shell in one of them', 'Sedimentary', 'Layers, grains and fossils are the clues.'], ['Wavy light and dark stripes of flat crystals', 'Metamorphic', 'Heat and pressure squashed the crystals, as in gneiss.'], ['Full of gas bubbles, and it floats on water', 'Igneous', 'It is pumice, from lava that cooled quickly.'], ['Pebbles stuck together', 'Sedimentary', 'It is conglomerate.']]); return [`Which type of rock is this? “${p[0]}.”`, `<b>${p[1]}</b>`, p[2]]; }),
    calc(r => { const p = r.pick([['limestone', 'marble'], ['shale', 'slate'], ['sandstone', 'quartzite'], ['granite', 'gneiss']]); return [`Heat and pressure change <b>${p[0]}</b>. What does it become, and which type of rock is that?`, `<b>${cap(p[1])}</b>`, 'It is <b>metamorphic</b>.']; }),
    calc(r => { const f = r.shuffle(['shells', 'ferns', 'fish', 'trilobites']); return ['These rock layers have not been disturbed. Which fossil is the oldest? Which is the youngest?' + table([['Layer', 'Fossil'], ['Top', f[0]], ['2nd', f[1]], ['3rd', f[2]], ['Bottom', f[3]]], 'data'), `Oldest: <b>${f[3]}</b>, at the bottom.`, `Youngest: <b>${f[0]}</b>, at the top.`]; })
  ] });

  unit({ id: 's4-water', stage: S, branch: B, title: 'Water cycle (extension)', page: 'earth-and-space/water-cycle/', cards: [
    recall('Name four stages of the <b>water cycle</b>, in order from the sea.', '<b>Evaporation, condensation, precipitation, run-off</b>', 'Then it collects in the sea and starts again.'),
    recall('What two things <b>drive</b> the water cycle?', 'The <b>Sun’s energy</b> lifts water up as vapour.', '<b>Gravity</b> brings it back down.'),
    recall('What are <b>transpiration</b> and <b>infiltration</b>?', 'Transpiration: plants <b>release water vapour</b> from their leaves.', 'Infiltration: water <b>soaks into the ground</b>.'),
    recall('What is <b>groundwater</b>?', 'Water stored <b>underground</b>, in tiny spaces in rock and soil.', 'It is like water in a sponge, not an underground lake.'),
    recall('Name three steps that make dam water <b>safe to drink</b>.', '<b>Sedimentation</b>: dirt sinks.', '<b>Filtration</b>: sand and gravel catch small bits.', '<b>Disinfection</b>: chlorine kills germs.'),
    explain('The sea is salty. Why isn’t <b>rain</b> salty?', 'Only the <b>water</b> evaporates.', 'The salt is left behind in the sea.'),
    explain('What are <b>clouds</b> made of?', 'Tiny drops of <b>liquid water</b> or bits of ice.', 'They are not water vapour. Water vapour is invisible.'),
    explain('Earth has plenty of water. Why can towns still run short?', 'About 97% of it is <b>salty</b>, and most of the rest is <b>frozen</b> or underground.', 'Less than 1% is fresh water that we can easily use.'),
    explain('Why do cities flood more easily than forests?', 'Roads and roofs <b>stop water from soaking in</b>.', 'So there is much more <b>run-off</b>.'),
    explain('A forest is cut down. Name two changes to the water cycle there.', '<b>Less transpiration</b>, so less water vapour goes into the air.', '<b>More run-off</b>, which washes soil into rivers.'),
    explain('A creek looks clear. Is it safe to drink from? Why?', '<b>Not always.</b>', 'Harmful <b>microbes</b> are too small to see.'),
    explain('Why should you never tip paint down a <b>stormwater drain</b>?', 'Stormwater usually goes <b>straight to creeks and the sea</b>.', 'It is not cleaned at a treatment plant first.'),
    calc(r => { const a = r.int(8, 15), b = r.int(3, 5); return [`A shower uses 9 L a minute. You cut your shower from ${a} minutes to ${b}. How much water do you save?`, `${a} − ${b} = ${a - b} minutes`, `${a - b} × 9 = <b>${(a - b) * 9} L</b>`]; }),
    calc(r => { const m = r.int(2, 4); return [`A tap runs at 10 L a minute. You leave it on for ${m} minutes, twice a day. How much water is that in a week?`, `${m} × 10 × 2 = ${m * 20} L a day`, `${m * 20} × 7 = <b>${m * 140} L</b>`]; }),
    calc(r => { const p = r.pick([['A puddle dries up in the sun.', 'Evaporation'], ['Drops form on a cold can.', 'Condensation'], ['Hail falls on a car.', 'Precipitation'], ['Rain soaks into a garden.', 'Infiltration'], ['Water flows down a hill to a creek.', 'Run-off'], ['A gum tree’s leaves lose water vapour.', 'Transpiration'], ['The bathroom mirror goes foggy.', 'Condensation']]); return [`Which stage of the water cycle is this like? “${p[0]}”`, `<b>${p[1]}</b>`]; })
  ] });

  unit({ id: 's4-climate', stage: S, branch: B, title: 'Climate (extension)', page: 'earth-and-space/climate/', cards: [
    recall('What is the difference between <b>weather</b> and <b>climate</b>?', 'Weather: what is happening <b>now</b>, or over a few days.', 'Climate: the <b>average</b> over 30 years or more.'),
    recall('What do these measure? <b>Thermometer, barometer, anemometer, rain gauge</b>', 'Thermometer: temperature. Barometer: <b>air pressure</b>.', 'Anemometer: <b>wind speed</b>. Rain gauge: rainfall.'),
    recall('Name three things that affect a place’s <b>climate</b>.', '<b>Distance from the equator</b>, <b>distance from the sea</b>, <b>height</b>, mountains, winds and ocean currents.', 'Any three.'),
    recall('What usually comes with a <b>high</b> pressure system? What about a <b>low</b>?', 'High: <b>clear, calm, dry</b> weather.', 'Low: <b>cloud, wind and rain</b>.'),
    recall('Name three <b>greenhouse gases</b>.', '<b>Carbon dioxide, methane, nitrous oxide</b>', 'Water vapour is one too.'),
    recall('What do <b>El Niño</b> and <b>La Niña</b> usually bring to eastern Australia?', 'El Niño: <b>drier</b>, with more risk of drought and fire.', 'La Niña: <b>wetter</b>, with more risk of floods.'),
    explain('How does the <b>greenhouse effect</b> keep Earth warm?', 'Sunlight warms the ground, and the ground gives off heat.', 'Greenhouse gases <b>trap some of that heat</b>, like a blanket.'),
    explain('Is the greenhouse effect <b>bad</b>?', 'The natural one is <b>good</b>. Without it, Earth would be about −18 °C.', 'The problem is the <b>extra</b> gas that humans add.'),
    explain('Sydney has milder summers than Bourke, which is far inland. Why?', 'The <b>sea</b> heats up and cools down slowly.', 'This keeps coastal places mild. Land heats and cools quickly.'),
    explain('“It snowed last week, so the climate isn’t warming.” What is wrong with this?', 'One week of snow is <b>weather</b>.', 'Climate is about <b>averages over many years</b>.'),
    explain('Name two kinds of <b>evidence</b> that the climate is changing.', '<b>Average temperatures</b> are rising.', '<b>Sea levels</b> are rising and <b>glaciers</b> are shrinking.', 'Other answers are possible.'),
    explain('Why is it wetter on the coast side of the <b>Great Dividing Range</b>?', 'Moist sea air rises over the mountains, <b>cools and rains</b>.', 'Dry air is left for the inland side. This is a <b>rain shadow</b>.'),
    calc(r => { const t = r.int(20, 32), k = r.int(1, 3); return [`It gets about 6 °C cooler for every 1000 m you climb. It is ${t} °C at sea level. How warm is it at ${num(k * 1000)} m?`, `${k} × 6 = ${k * 6} °C cooler`, `${t} − ${k * 6} = <b>${t - k * 6} °C</b>`]; }),
    calc(r => { const m = r.int(18, 28), d = r.pick([1, 2, 3, 4]), v = r.shuffle([m - d, m, m + d]); return [`The top temperatures over three days were ${v[0]} °C, ${v[1]} °C and ${v[2]} °C. What is the average?`, `${v.join(' + ')} = ${3 * m}`, `${3 * m} ÷ 3 = <b>${m} °C</b>`]; }),
    calc(r => { const p = r.shuffle([['It will rain this afternoon.', 'Weather'], ['Hobart has cool winters.', 'Climate'], ['Darwin has a wet season and a dry season.', 'Climate'], ['It was 41 °C on Tuesday.', 'Weather'], ['A storm is coming tonight.', 'Weather'], ['Alice Springs is usually dry.', 'Climate']]).slice(0, 3); return [`Weather or climate?<br>${p.map((x, i) => `${i + 1}. ${x[0]}`).join('<br>')}`, ...p.map((x, i) => `${i + 1}. <b>${x[1]}</b>`)]; })
  ] });

  unit({ id: 's4-biomes', stage: S, branch: B, title: 'Biomes', page: 'earth-and-space/biomes/', cards: [
    recall('What is a <b>biome</b>? Name three.', 'A <b>huge region</b> with a similar climate, plants and animals.', 'Examples: desert, tropical rainforest, tundra.'),
    recall('What two things decide which <b>land biome</b> a place has?', '<b>Temperature</b> and <b>rainfall</b>'),
    recall('What is the difference between a <b>biome</b> and a <b>habitat</b>?', 'Biome: a <b>huge region</b>, such as a desert.', 'Habitat: the place where <b>one organism lives</b>, such as a bilby’s burrow.'),
    recall('Name the three types of <b>adaptation</b>.', '<b>Structural</b>: a body part.', '<b>Behavioural</b>: something it does.', '<b>Physiological</b>: how its body works inside.'),
    recall('What is <b>permafrost</b>, and which biome has it?', 'Ground that <b>stays frozen all year</b>.', 'The <b>tundra</b> has it, so trees can’t grow there.'),
    explain('Antarctica is freezing cold. Why is it called a <b>desert</b>?', 'A desert is a place with <b>very little rain or snow</b>.', 'It doesn’t have to be hot.'),
    explain('How do a <b>bilby’s</b> big ears help it to live in the desert?', 'They have a lot of blood close to the thin skin.', 'So <b>heat escapes</b> and the bilby stays cool.'),
    explain('Rainforest floor plants often have <b>huge leaves</b>. Why?', 'Tall trees block most of the <b>light</b>.', 'Big leaves catch more of the light that gets through.'),
    explain('Can an animal <b>choose</b> to adapt when its environment changes?', '<b>No.</b> Adaptations develop over <b>many generations</b>.', 'Animals with helpful features survive and pass them on.'),
    explain('How do many eucalypts survive <b>bushfires</b>?', 'They grow new shoots from <b>buds under their bark</b>.', 'Some banksias need the heat of a fire to open their seed pods.'),
    explain('Is <b>coral</b> a plant, an animal or a rock?', 'It is made by tiny <b>animals</b> called polyps.', 'They build a hard skeleton around themselves.'),
    explain('An animal has thick white fur, small ears and wide flat feet. Where might it live? Explain.', 'In the <b>tundra</b> or another snowy place.', 'Fur and small ears <b>keep heat in</b>. White hides it. Wide feet don’t sink into snow.'),
    calc(r => { const p = r.pick([['hot and very wet all year', 'Tropical rainforest', 'Tall trees, vines and ferns grow there.'], ['very dry, with hot days and cold nights', 'Desert', 'Plants are few and far apart.'], ['hot all year, with a wet season and a long dry season', 'Savanna', 'Grass grows there, with scattered trees.'], ['mild, with four seasons and medium rain', 'Temperate forest', 'In Australia, this is often gum tree forest.'], ['extremely cold, with frozen ground', 'Tundra', 'Mosses and low shrubs grow there, but no trees.']]); return [`A place is <b>${p[0]}</b>. Which biome is it?`, `<b>${p[1]}</b>`, p[2]]; }),
    calc(r => { const s = [['a cactus has spines', 'Structural'], ['a thorny devil has grooves in its skin', 'Structural'], ['a kangaroo licks its arms to cool down', 'Behavioural'], ['a hopping mouse stays in its burrow by day', 'Behavioural'], ['a hopping mouse makes very little urine', 'Physiological'], ['a snake makes venom', 'Physiological']], p = r.shuffle(['Structural', 'Behavioural', 'Physiological']).map(k => r.pick(s.filter(x => x[1] === k))); return [`Structural, behavioural or physiological?<br>${p.map((x, i) => `${i + 1}. ${cap(x[0])}`).join('<br>')}`, ...p.map((x, i) => `${i + 1}. <b>${x[1]}</b>`)]; }),
    calc(r => { const m = r.pick([10, 15, 60, 150]); return [`A place gets about ${m} mm of rain each month. Is it a desert?<br><small>A desert gets less than 250 mm a year.</small>`, `${m} × 12 = ${num(m * 12)} mm a year`, m * 12 < 250 ? '<b>Yes</b>, it is a desert.' : '<b>No</b>, it gets too much rain.']; })
  ] });
})();
