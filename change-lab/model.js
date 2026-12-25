// Same Stuff or New Stuff? The 14 changes, their signs, the tests for each one, the rules students build, and the case files.
(function (root) {
  'use strict';
  const ROOM = 21; // room temperature, in degrees C. The bicarb, steel wool and Epsom salts values match the Stage 4 workbook.
  // What students can notice while a change happens. sure: what the rule builder calls it.
  const SIGNS = [
    { k: 'colour', name: 'Permanent colour change', rule: 'the colour changes and stays changed' },
    { k: 'gas', name: 'Bubbles', rule: 'there are bubbles' },
    { k: 'temp', name: 'Temperature change', rule: 'the temperature changes' },
    { k: 'light', name: 'Gives off light', rule: 'it gives off light' },
    { k: 'smell', name: 'New smell', rule: 'there is a new smell' },
    { k: 'solid', name: 'A solid appears', rule: 'a solid appears in a liquid' },
    { k: 'vanish', name: 'Something seems to disappear', rule: 'something seems to disappear' },
    { k: 'sound', name: 'Makes a sound', rule: 'it makes a sound' },
  ];
  // Two checks that you can only do by testing.
  const CHECKS = [
    { k: 'undo', name: 'You can’t get it back', rule: 'you can’t get back what you started with' },
    { k: 'fresh', name: 'A new substance is made', rule: 'a new substance is made' },
  ];
  const GUESSES = [['physical', 'Physical: same stuff'], ['chemical', 'Chemical: new stuff'], ['unsure', 'Not sure yet']];
  const VERDICTS = [['physical', 'Physical: it is still the same stuff'], ['chemical', 'Chemical: there is new stuff'], ['both', 'Both are happening']];

  const T = (from, to, peak) => p => (peak ? from + (to - from) * Math.min(1, p / peak) - (to - from) * 0.55 * Math.max(0, (p - peak) / (1 - peak)) : from + (to - from) * Math.min(1, p * 1.15));
  // signs: what you notice. heat: null (no change), 'outside' (something else is heating or cooling it) or 'itself'.
  // tests: [key, button, what you see, does it settle it?, what it means]
  const CHANGES = {
    boil: { name: 'Water boiling', about: 'A beaker of water on a hotplate.', kind: 'physical', signs: ['gas', 'temp', 'sound'], heat: 'outside', temp: T(ROOM, 100), range: [0, 110], secs: 8, time: p => `${Math.round(p * 6)} min`,
      saw: 'Big bubbles rise and burst. The hotplate heats the water to 100 °C.', before: 'water', after: 'water, as a gas',
      tests: [['cold', 'Catch the vapour on a cold plate', 'Clear drops form on the plate. They freeze at 0 °C and boil at 100 °C.', true, 'Only water does that. What came off is still water.'],
        ['lime', 'Bubble the gas through limewater', 'The limewater stays clear.', false, 'So the bubbles aren’t carbon dioxide. That tells you what they are not, but not what they are.']],
      end: 'The bubbles are water that has turned into a gas. It looks different, but it is the same substance.' },
    bicarb: { name: 'Bicarb soda and vinegar', about: 'A spoon of bicarb soda goes into a beaker of vinegar.', kind: 'chemical', signs: ['gas', 'temp', 'vanish', 'sound'], heat: 'itself', temp: T(ROOM, 16, 0.6), range: [0, 40], secs: 7, time: p => `${Math.round(p * 40)} s`, undo: true,
      saw: 'It fizzes and foams. The powder disappears, and the liquid gets colder.', before: 'bicarb soda and vinegar', after: 'carbon dioxide, water and a new salt',
      tests: [['lime', 'Bubble the gas through limewater', 'The limewater goes cloudy.', true, 'Only carbon dioxide does that. There was no carbon dioxide gas at the start, so it is new.'],
        ['residue', 'Evaporate the liquid, then add fresh vinegar', 'A white solid is left. It doesn’t fizz in fresh vinegar.', true, 'Bicarb soda always fizzes in vinegar. This white solid must be something else.']],
      end: 'The fizz is a gas that wasn’t there before, and the solid left behind isn’t bicarb soda.' },
    epsom: { name: 'Epsom salts in water', about: 'A spoon of Epsom salts is stirred into water.', kind: 'physical', signs: ['temp', 'vanish'], heat: 'itself', temp: T(ROOM, 19, 0.7), range: [0, 40], secs: 7, time: p => `${Math.round(p * 60)} s`,
      saw: 'The crystals disappear. The water gets a little colder, and nothing is cooling it.', before: 'Epsom salts and water', after: 'Epsom salts, spread through water',
      tests: [['evap', 'Let the water evaporate', 'Clear crystals of Epsom salts are left in the dish.', true, 'You got back what you started with. It was there the whole time.'],
        ['wait', 'Wait 20 minutes and take the temperature', 'The thermometer goes back up to 21 °C.', false, 'The room warmed it up again. That doesn’t tell you what is in the beaker.']],
      end: 'It got colder all by itself, just like some reactions do. But the crystals only spread out through the water.' },
    wool: { name: 'Steel wool left in air', about: 'Steel wool is dipped in vinegar to clean it, then left in the air.', kind: 'chemical', signs: ['colour', 'temp'], heat: 'itself', temp: p => (p < 0.25 ? ROOM + 16 * p : ROOM + 4 * Math.max(0, 1 - (p - 0.25) / 0.3)), range: [0, 40], secs: 8, time: p => (p < 0.25 ? `${Math.round(p * 20)} min` : `${Math.max(1, Math.round((p - 0.25) * 64))} hours`), undo: true,
      saw: 'It warms up by a few degrees in the first five minutes. Over two days, it turns orange.', before: 'iron', after: 'iron oxide (rust)',
      tests: [['rub', 'Rub it between your fingers (with gloves)', 'Orange powder crumbles off. It isn’t shiny or strong.', true, 'Iron doesn’t crumble. The powder has different properties, so it is a different substance.'],
        ['magnet', 'Hold a magnet near it', 'The magnet grabs clean steel wool. It hardly pulls on the orange powder.', true, 'Iron is strongly magnetic and the powder isn’t. It is a different substance.']],
      end: 'The iron joined with oxygen from the air (water helps). The orange powder is rust, which is a new substance.' },
    bulb: { name: 'A light globe switched on', about: 'An old-style globe with a thin wire inside. No air can get to the wire.', kind: 'physical', signs: ['light', 'temp'], heat: 'outside', temp: p => (p < 0.15 ? ROOM : ROOM + 79 * Math.min(1, (p - 0.15) / 0.7)), range: [0, 110], secs: 6, time: p => `${Math.round(p * 5)} min`,
      saw: 'The wire glows brightly, and the glass gets hot. Electricity is heating it.', before: 'a metal wire', after: 'the same metal wire',
      tests: [['off', 'Switch it off and look at the wire', 'It is the same grey wire. Switch it on, and it glows again.', true, 'The wire didn’t turn into anything else. You could do this hundreds of times.'],
        ['touch', 'Take the temperature of the glass', 'The glass is at 100 °C.', false, 'It is hot, but “hot” isn’t a new substance.']],
      end: 'It gives off heat and light, just like a fire. But nothing is burning, and the wire stays the same.' },
    candle: { name: 'A candle burning', about: 'A candle is lit with a match. Then the match is taken away.', kind: 'both', signs: ['light', 'temp', 'vanish'], heat: 'itself', temp: p => (p < 0.1 ? ROOM : ROOM + 39 * Math.min(1, (p - 0.1) / 0.4)), range: [0, 110], secs: 8, time: p => `${Math.round(p * 60)} min`, undo: true,
      saw: 'It gives off light and heat by itself. Some wax melts and drips, and the candle gets shorter.', before: 'wax and oxygen', after: 'carbon dioxide and water (and some melted wax)',
      tests: [['jar', 'Hold a cold jar over the flame, then add limewater', 'The jar mists up with water. The limewater goes cloudy.', true, 'Water and carbon dioxide are coming from the flame. Those are new substances.'],
        ['drip', 'Let a drip of wax cool down', 'It goes hard and white again. It melts and burns just like the candle.', true, 'The drip is still wax. Melting didn’t change what it is.']],
      needAll: true,
      end: 'The wax that <b>melts</b> is still wax, so that part is physical. The wax that <b>burns</b> turns into carbon dioxide and water, so that part is chemical.' },
    glass: { name: 'A glass smashing', about: 'A drinking glass is pushed off the edge of a bench.', kind: 'physical', signs: ['sound'], heat: null, temp: () => ROOM, range: [0, 40], secs: 4, time: p => `${(p * 2).toFixed(1)} s`, undo: true,
      saw: 'There is a loud smash, and pieces go everywhere.', before: 'glass', after: 'glass, in pieces',
      tests: [['look', 'Look at a piece with a magnifier', 'It is clear, hard and smooth, just like the glass was.', true, 'Every piece has the same properties as the whole glass. It is the same substance.'],
        ['tape', 'Try to put it back together', 'You can’t. It falls apart.', false, 'You can’t undo it. But is it a different substance?']],
      end: 'You can’t undo it, but every piece is still glass. Only the shape and size have changed.' },
    clear: { name: 'Two clear liquids mixed', about: 'Sodium carbonate solution is poured into calcium chloride solution. Both look like water.', kind: 'chemical', signs: ['solid', 'colour'], heat: null, temp: () => ROOM, range: [0, 40], secs: 7, time: p => `${Math.round(p * 60)} s`, undo: true,
      saw: 'The mixture goes cloudy white straight away. A white solid sinks to the bottom.', before: 'two dissolved solids', after: 'calcium carbonate (chalk) and salty water',
      tests: [['filter', 'Filter out the solid and add water to it', 'It won’t dissolve, however long you stir.', true, 'Both of the solids at the start dissolved easily. This one doesn’t, so it is something new.'],
        ['settle', 'Leave it for an hour', 'All the white solid sinks, and the liquid on top is clear.', false, 'Now you know that the solid sinks in water. You still don’t know what it is.']],
      end: 'The solid is calcium carbonate, which is what chalk is made of. Neither of the liquids had any in it at the start.' },

    sugar: { name: 'Sugar in water', about: 'A spoon of sugar is stirred into water.', kind: 'physical', signs: ['vanish'], heat: null, temp: () => ROOM, range: [0, 40], secs: 7, time: p => `${Math.round(p * 60)} s`,
      saw: 'The sugar disappears. The water still looks like water.', before: 'sugar and water', after: 'sugar, spread through water',
      tests: [['evap', 'Let the water evaporate', 'White sugar crystals are left in the dish.', true, 'The sugar was there the whole time. It didn’t turn into anything else.'],
        ['look', 'Look at the liquid with a magnifier', 'You can only see clear liquid.', false, 'The sugar particles are far too small to see. That doesn’t mean that they are gone.']],
      end: 'The sugar dissolved. It is spread out too finely to see, but it is still sugar.' },
    burn: { name: 'Sugar heated until it is black', about: 'A spoon of sugar in an old metal dish on a very hot hotplate, under a fume hood.', kind: 'chemical', signs: ['colour', 'smell', 'temp'], heat: 'outside', temp: T(ROOM, 250), range: [0, 280], secs: 8, time: p => `${Math.round(p * 10)} min`, undo: true,
      saw: 'It goes golden, then brown, then black. It smokes, and it smells like burnt toffee.', before: 'sugar', after: 'mostly carbon, and gases',
      tests: [['stir', 'Add water and stir', 'The black solid doesn’t dissolve. It sits at the bottom.', true, 'Sugar dissolves easily, and this doesn’t. It is not sugar any more.'],
        ['cool', 'Let it cool down', 'It is still black and crunchy.', false, 'Cooling didn’t bring the sugar back. That is a good clue, but it doesn’t tell you what the black solid is.']],
      end: 'The heat broke the sugar down into new substances. The black solid is mostly carbon.' },
    cordial: { name: 'Cordial in water', about: 'Red cordial is poured into a glass of water.', kind: 'physical', signs: ['colour'], heat: null, temp: () => ROOM, range: [0, 40], secs: 6, time: p => `${Math.round(p * 20)} s`,
      saw: 'The clear water turns red.', before: 'cordial and water', after: 'cordial, spread through water',
      tests: [['distil', 'Boil it and collect the water', 'Clear water drips out of the tube. The red stays behind in the flask.', true, 'You can get the water and the red cordial apart again. Neither one has changed.'],
        ['more', 'Add even more water', 'The red gets paler.', false, 'The colour is more spread out. You still need to check if it is the same red.']],
      end: 'The colour isn’t new. It came out of the bottle, and it just spread through more water.' },
    paint: { name: 'Blue and yellow paint', about: 'Blue paint and yellow paint are mixed with a brush.', kind: 'physical', signs: ['colour'], heat: null, temp: () => ROOM, range: [0, 40], secs: 7, time: p => `${Math.round(p * 30)} s`, undo: true,
      saw: 'It turns green. You could never sort it back into blue and yellow with a brush.', before: 'blue paint and yellow paint', after: 'blue bits and yellow bits, mixed up',
      tests: [['micro', 'Look at it under a microscope', 'There are tiny blue bits and tiny yellow bits, side by side.', true, 'There are no green bits. Your eyes blend the two colours together.'],
        ['dry', 'Let it dry', 'It is still green.', false, 'That doesn’t tell you if the green is something new.']],
      end: 'Nothing green was made. The blue bits are still blue, and the yellow bits are still yellow.' },
    oil: { name: 'Eucalyptus oil drying up', about: 'A few drops of eucalyptus oil are left in a dish.', kind: 'physical', signs: ['smell', 'vanish'], heat: null, temp: () => ROOM, range: [0, 40], secs: 7, time: p => `${(p * 3).toFixed(1)} hours`,
      saw: 'The oil slowly disappears, and the whole room smells of eucalyptus.', before: 'eucalyptus oil', after: 'eucalyptus oil, as a gas',
      tests: [['cold', 'Catch the vapour on a cold plate', 'Tiny drops of oil form on the plate. They smell of eucalyptus.', true, 'What went into the air is the same oil.'],
        ['weigh', 'Weigh the dish', 'The dish is lighter than before.', false, 'Something has left the dish. You still don’t know what it is.']],
      end: 'The oil evaporated. You can smell it because some of it is now in the air, and it is still eucalyptus oil.' },
    crystals: { name: 'Hot Epsom salts solution cooling', about: 'As much Epsom salts as possible is dissolved in hot water. Then it is left to cool.', kind: 'physical', signs: ['solid', 'temp'], heat: 'outside', temp: T(70, ROOM), range: [0, 110], secs: 8, time: p => `${Math.round(p * 90)} min`,
      saw: 'Long clear crystals grow from the bottom as it cools down to room temperature.', before: 'Epsom salts, spread through water', after: 'solid Epsom salts and water',
      tests: [['warm', 'Warm it up again', 'The crystals disappear back into the water.', true, 'They dissolve just like Epsom salts do. They were in the water all along.'],
        ['packet', 'Compare them with Epsom salts from the packet', 'They have the same shape, and they dissolve in the same way.', true, 'The properties match, so it is the same substance.']],
      end: 'A solid appeared, but it isn’t new. Cool water can’t hold as much Epsom salts as hot water, so some came out.' },
  };
  const IDS = Object.keys(CHANGES), SHORT = IDS.slice(0, 8), EXTRA = IDS.slice(8);
  const isChemical = id => CHANGES[id].kind !== 'physical'; // a burning candle makes new substances, so a rule should find it
  const has = (id, k) => (k === 'undo' ? !!CHANGES[id].undo : k === 'fresh' ? isChemical(id) : CHANGES[id].signs.includes(k));
  // A rule is a set of signs and how many are needed: 'any', 'two' or 'all'.
  const NEED = { any: () => 1, two: n => Math.min(2, n), all: n => n };
  const says = (id, rule, need) => rule.length > 0 && rule.filter(k => has(id, k)).length >= NEED[need](rule.length);
  // in: called chemical, but isn't. out: chemical, but missed.
  const judge = (rule, need) => ({ in: IDS.filter(id => says(id, rule, need) && !isChemical(id)), out: IDS.filter(id => !says(id, rule, need) && isChemical(id)) });

  // ---- zoom in: the word equations -------------------------------------------------------------------------------
  const ZOOMS = {
    boil: { left: ['water'], right: ['water'], pool: ['water', 'oxygen', 'hydrogen', 'carbon dioxide'], line: 'water (liquid) → water (gas)' },
    sugar: { left: ['sugar', 'water'], right: ['sugar', 'water'], pool: ['sugar', 'water', 'carbon', 'carbon dioxide'], line: 'sugar + water → sugar + water (mixed together)' },
    candle: { left: ['wax', 'oxygen'], right: ['carbon dioxide', 'water'], pool: ['wax', 'oxygen', 'carbon dioxide', 'water', 'hydrogen'], line: 'wax + oxygen → carbon dioxide + water' },
    bicarb: { left: ['bicarb soda', 'vinegar'], right: ['carbon dioxide', 'water', 'sodium acetate'], pool: ['bicarb soda', 'vinegar', 'carbon dioxide', 'water', 'sodium acetate', 'oxygen'], line: 'bicarb soda + vinegar → sodium acetate + water + carbon dioxide' },
    wool: { left: ['iron', 'oxygen'], right: ['iron oxide'], pool: ['iron', 'oxygen', 'iron oxide', 'vinegar', 'carbon dioxide'], line: 'iron + oxygen → iron oxide' },
  };
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));

  // ---- case files. tests: [key, button, what you see, is it strong evidence?, comment] -----------------------------
  const CASES = [
    { id: 'ice', title: 'The ice got warmer', claim: 'I left a glass of ice out. When I came back, it was water at 21 °C. The temperature changed, so it is a chemical change.', about: 'The student is right about one thing: the temperature did change. Does that make it a chemical change?', kind: 'physical',
      tests: [['freeze', 'Put it back in the freezer', 'It turns into ice again. The ice melts at 0 °C, the same as before.', true, 'You got back what you started with.'],
        ['graph', 'Graph its temperature with two other changes', 'The ice warms up to room temperature and stops. The other two start at room temperature and move away from it.', true, 'This shows where the heat came from.'],
        ['boil', 'Heat it and find its boiling point', 'It boils at 100 °C.', true, 'Water does that. It is still the same substance.'],
        ['weigh', 'Weigh it before and after', 'It was 200 g before, and it is 200 g now.', false, 'Mass stays the same in a sealed chemical change too, so this can’t help you decide.'],
        ['colour', 'Check for a colour change', 'It is clear, and it hasn’t changed colour.', false, 'Colour is only a clue. Plenty of reactions don’t change colour.']],
      extra: ['Where did the heat come from?', [['room', 'From the warm room'], ['itself', 'From the ice itself'], ['none', 'There was no heat']], 'room', 'The room heated the ice until they were both at 21 °C. When bicarb soda and vinegar get cold, nothing outside is cooling them. The change does it <b>by itself</b>. That is a better clue, but it still isn’t proof: Epsom salts dissolving does it too.', 'Look at the graph. The ice ends at the same temperature as the room. What was warmer than the ice?'],
      model: ['It is a physical change.', 'The water freezes again, and the ice still melts at 0 °C. The temperature went up to room temperature and then stopped.', 'It is still water, so no new substance was made. The temperature changed because the room heated the ice, not because of a reaction.'] },
    { id: 'blue', title: 'The water turned blue', claim: 'I dropped blue copper sulfate crystals into water, and the water turned blue. A colour change means a chemical change.', about: 'The crystals have disappeared, and the clear water is now bright blue.', kind: 'physical',
      tests: [['evap', 'Let the water evaporate', 'Blue crystals are left. They look just like the ones you started with.', true, 'You got back the same substance.'],
        ['drop', 'Look closely while a crystal dissolves', 'Blue spreads out from the crystal, and the crystal shrinks.', true, 'The blue was already in the crystal. No new colour was made.'],
        ['filter', 'Pour it through filter paper', 'Everything goes through. Nothing is left on the paper.', false, 'It is all dissolved, but you still don’t know what it is.'],
        ['temp', 'Take the temperature', 'It stays close to 21 °C.', false, 'Some reactions hardly change the temperature, so this can’t settle it.'],
        ['lime', 'Test for carbon dioxide with limewater', 'There is no gas to test.', false, 'Many reactions don’t make a gas.']],
      extra: ['Where did the blue colour come from?', [['made', 'It was made when the crystals met the water'], ['crystal', 'It was in the crystals from the start'], ['water', 'It was in the water']], 'crystal', 'The blue only spread out. It is like cordial in water.', 'What colour were the crystals before they went in?'],
      model: ['It is a physical change.', 'When the water evaporates, the same blue crystals are left. The blue spread out from the crystals.', 'The copper sulfate dissolved, so it is still the same substance. The colour isn’t new.'] },
    { id: 'white', title: 'It changed back', claim: 'I heated blue copper sulfate crystals and they went white. I added water and they went blue again. It changed back, so it must be physical.', about: 'Most chemical changes are hard to undo. Is this one physical, or is it an exception?', kind: 'chemical',
      tests: [['cold', 'Catch what comes off as it is heated', 'Drops of clear liquid form. It boils at 100 °C, so it is water.', true, 'The dry blue crystals gave off water. The heat split them into two substances.'],
        ['weigh', 'Weigh it before and after heating', 'It was 5.0 g, and now it is 3.2 g.', true, 'More than a third of it has left, so the white powder is not the same as the blue crystals.'],
        ['splash', 'Add a few drops of water and take the temperature', 'It turns blue and gets hot, with nothing heating it.', true, 'Blue crystals don’t get hot in water. The white powder acts differently, so it is a different substance.'],
        ['cool', 'Let the white powder cool down', 'It is still white.', false, 'So the colour isn’t just from being hot. That is a useful clue, but it doesn’t tell you what the powder is.'],
        ['look', 'Look at it with a magnifier', 'The shiny crystals have become a dull powder.', false, 'It looks different. But crushing a crystal makes a dull powder too, and that is physical.']],
      extra: ['Can a chemical change ever be undone?', [['never', 'No, never'], ['some', 'Yes, some can, but it takes another chemical change'], ['always', 'Yes, all of them']], 'some', 'Adding water is a <b>second reaction</b> that makes the blue substance again. “You can’t undo it” is a useful clue, but it isn’t the rule.', 'Think about the blue powder. How did you get it back?'],
      model: ['It is a chemical change that can be undone.', 'Heating gave off water, and the mass dropped from 5.0 g to 3.2 g. The white powder gets hot when water is added, and blue crystals don’t.', 'The white powder has different properties, so it is a new substance. Adding water is another reaction that makes the blue substance again.'] },
    { id: 'glow', title: 'The glow stick', claim: 'I snapped a glow stick and it glowed green. It didn’t get hot and nothing burned, so there is no chemical reaction.', about: 'A globe gives off light too, and that was a physical change. Is a glow stick the same?', kind: 'chemical',
      tests: [['wait', 'Come back tomorrow and snap it again', 'It is dark. Nothing you do makes it glow again.', true, 'A globe can be switched on again. In a glow stick, something has been used up.'],
        ['inside', 'Find out what is inside', 'There are two liquids, kept apart by a thin glass tube. It only glows after they mix.', true, 'It needs two substances to meet. They react and make new ones.'],
        ['freezer', 'Put a glowing one in the freezer', 'It gets much dimmer. It gets brighter again when it warms up.', true, 'Reactions go more slowly in the cold. This fits a reaction, and it makes the glow last longer.'],
        ['temp', 'Take its temperature', 'It is at 21 °C.', false, 'So a change can give off light without getting hot. That doesn’t tell you if it is a reaction.'],
        ['weigh', 'Weigh it before and after', 'The mass stays the same.', false, 'It is sealed, so nothing gets in or out. The mass would stay the same in both kinds of change.']],
      extra: ['What is wrong with “it didn’t get hot, so it isn’t a reaction”?', [['nothing', 'Nothing. Reactions always get hot'], ['clue', 'Heat is only one clue, and not every reaction has it'], ['hot', 'It did get hot']], 'clue', 'If a sign is <b>missing</b>, that isn’t proof either. This reaction gives out its energy as light.', 'Mixing the two clear liquids didn’t get hot, and it was a reaction.'],
      model: ['It is a chemical change.', 'It only glows after two liquids mix, and it can never glow again after it stops.', 'The liquids react to make new substances, and energy is given out as light. When they are used up, the glow stops.'] },
  ];

  const api = { ROOM, SIGNS, CHECKS, GUESSES, VERDICTS, CHANGES, IDS, SHORT, EXTRA, NEED, ZOOMS, CASES, isChemical, has, says, judge, same };
  if (typeof module !== 'undefined') module.exports = api; else root.ChangeModel = api;
})(typeof window === 'undefined' ? this : window);
