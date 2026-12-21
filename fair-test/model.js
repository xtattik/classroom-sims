// Fair Test Lab model: the experiments, flawed plans and the two-variable investigations.
//
// Words follow the Stage 4 site (Skills > Planning): independent, dependent, controlled and uncontrolled
// variables, and "the control" (a baseline set-up), which is not the same as a controlled variable.
//
// Plain JS (UMD): window.FairModel in the browser, module.exports under node.
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.FairModel = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BINS = {
    iv: { name: 'Independent', sub: 'What you change on purpose' },
    dv: { name: 'Dependent', sub: 'What you measure' },
    cv: { name: 'Controlled', sub: 'What you keep the same' },
    uv: { name: 'Uncontrolled', sub: 'Could change, and you can\'t stop it' }
  };

  // ── Level 1: clear-cut experiments (sort into independent / dependent / controlled) ──
  const LEVEL1 = [
    { id: 'sugar', icon: '🧊', q: 'Does the temperature of water affect how long it takes sugar to dissolve?', cards: [
      { t: 'Temperature of the water', c: 'iv' }, { t: 'Time for the sugar to dissolve', c: 'dv' },
      { t: 'Amount of sugar', c: 'cv' }, { t: 'Volume of water', c: 'cv' }, { t: 'How much it is stirred', c: 'cv' }, { t: 'Type of sugar', c: 'cv' }] },
    { id: 'beans', icon: '🌱', q: 'Does the number of hours of light each day affect how tall bean plants grow?', cards: [
      { t: 'Hours of light each day', c: 'iv' }, { t: 'Height of the plants after 3 weeks', c: 'dv' },
      { t: 'Amount of water', c: 'cv' }, { t: 'Type of soil', c: 'cv' }, { t: 'Size of the pot', c: 'cv' }, { t: 'Type of bean seed', c: 'cv' }] },
    { id: 'car', icon: '🚗', q: 'Does the surface of the floor affect how far a toy car rolls after leaving a ramp?', cards: [
      { t: 'Type of surface (carpet, tiles, wood)', c: 'iv' }, { t: 'Distance the car rolls', c: 'dv' },
      { t: 'Height of the ramp', c: 'cv' }, { t: 'The toy car used', c: 'cv' }, { t: 'Where the car is let go on the ramp', c: 'cv' }, { t: 'Letting go without pushing', c: 'cv' }] },
    { id: 'magnet', icon: '🧲', q: 'Does the number of coils of wire affect how many paperclips an electromagnet can pick up?', cards: [
      { t: 'Number of coils of wire', c: 'iv' }, { t: 'Number of paperclips picked up', c: 'dv' },
      { t: 'The battery used', c: 'cv' }, { t: 'Size of the iron nail', c: 'cv' }, { t: 'Type of wire', c: 'cv' }, { t: 'Size of the paperclips', c: 'cv' }] },
    { id: 'parachute', icon: '🪂', q: 'Does the size of a parachute affect how long it takes to fall to the ground?', cards: [
      { t: 'Area of the parachute', c: 'iv' }, { t: 'Time to reach the ground', c: 'dv' },
      { t: 'Height it is dropped from', c: 'cv' }, { t: 'Mass hanging from it', c: 'cv' }, { t: 'Material of the parachute', c: 'cv' }, { t: 'Length of the strings', c: 'cv' }] },
    { id: 'cooling', icon: '☕', q: 'Does the type of material wrapped around a cup affect how fast hot water cools?', cards: [
      { t: 'Type of wrapping material', c: 'iv' }, { t: 'Temperature of the water after 10 minutes', c: 'dv' },
      { t: 'Starting temperature of the water', c: 'cv' }, { t: 'Volume of water', c: 'cv' }, { t: 'Type of cup', c: 'cv' }, { t: 'Thickness of the wrapping', c: 'cv' }] },
    { id: 'ramp', icon: '⚽', q: 'Does the angle of a ramp affect how fast a ball is going at the bottom?', cards: [
      { t: 'Angle of the ramp', c: 'iv' }, { t: 'Speed at the bottom of the ramp', c: 'dv' },
      { t: 'The ball used', c: 'cv' }, { t: 'Length of the ramp', c: 'cv' }, { t: 'Surface of the ramp', c: 'cv' }, { t: 'Letting go without pushing', c: 'cv' }] },
    { id: 'yeast', icon: '🍞', q: 'Does the amount of sugar affect how much gas yeast makes?', cards: [
      { t: 'Mass of sugar added', c: 'iv' }, { t: 'Volume of gas collected in 20 minutes', c: 'dv' },
      { t: 'Amount of yeast', c: 'cv' }, { t: 'Temperature of the water', c: 'cv' }, { t: 'Volume of water', c: 'cv' }, { t: 'Time allowed', c: 'cv' }] },
    { id: 'plane', icon: '✈️', q: 'Does the length of a paper plane\'s wings affect how far it flies?', cards: [
      { t: 'Length of the wings', c: 'iv' }, { t: 'Distance flown', c: 'dv' },
      { t: 'Type of paper', c: 'cv' }, { t: 'Who throws it, and how hard', c: 'cv' }, { t: 'Height it is thrown from', c: 'cv' }, { t: 'Throwing indoors with no wind', c: 'cv' }] }
  ];

  // ── Level 2: less clear-cut. Read the story; some things can't be controlled; some ask about the control. ──
  const LEVEL2 = [
    { id: 'worms', icon: '🪱', story: 'Mia thinks worms like thick leaf litter. In the school garden she marks out 5 squares, each 50 cm by 50 cm, with different depths of leaf litter. On the same afternoon she digs each square 10 cm deep and counts the worms.', cards: [
      { t: 'Depth of leaf litter', c: 'iv' }, { t: 'Number of worms found', c: 'dv' },
      { t: 'Size of each square', c: 'cv' }, { t: 'How deep she digs', c: 'cv' }, { t: 'Doing it all on the same afternoon', c: 'cv' },
      { t: 'How wet the soil is in each spot', c: 'uv', why: 'Outdoors, some spots will be damper than others, and Mia can\'t make them all the same. That is an uncontrolled variable. She could measure it and mention it in her discussion.' }],
      follow: { q: 'This is fieldwork, not a lab test. Why does that make it harder to be sure about her result?', opts: [
        { id: 'a', t: 'Outdoors there are more things she can\'t control, like soil moisture, shade and birds eating worms' },
        { id: 'b', t: 'Worms can\'t be counted accurately' }, { id: 'c', t: 'Fieldwork is never real science' }], correct: 'a',
        explain: 'Fieldwork shows what really happens in nature, but it is harder to control variables. Repeating it in more places, and on more days, helps.' } },
    { id: 'caffeine', icon: '🥤', story: 'Year 9 want to know if an energy drink changes reaction time. Twenty volunteers each catch a falling ruler three times, then drink a cup of either the energy drink or water, wait 20 minutes, and catch the ruler again. The distance the ruler falls before they catch it shows their reaction time.', cards: [
      { t: 'Drinking the energy drink or water', c: 'iv' }, { t: 'Distance the ruler falls before it is caught', c: 'dv' },
      { t: 'Waiting 20 minutes', c: 'cv' }, { t: 'Same ruler and same way of dropping it', c: 'cv' }, { t: 'Volume of drink', c: 'cv' },
      { t: 'How much sleep each person had', c: 'uv', why: 'People arrive differently tired and the class can\'t control that. Using lots of volunteers, and testing each person before and after, reduces its effect.' }],
      follow: { q: 'Some volunteers drink water instead. What is the water group for?', opts: [
        { id: 'a', t: 'It is the control: it shows how much reaction times change anyway, for example from practice' },
        { id: 'b', t: 'It is a controlled variable' }, { id: 'c', t: 'It keeps the volunteers from getting thirsty' }], correct: 'a',
        explain: 'People get faster with practice. The water group is the control, a baseline. Only a change bigger than the water group\'s tells you the drink did something.' } },
    { id: 'pondweed', icon: '🌿', story: 'Sam puts a piece of pondweed in a test tube of water and shines a lamp on it from different distances. At each distance he counts the bubbles of oxygen it gives off in one minute. The lab has big windows and the sun goes in and out of clouds.', cards: [
      { t: 'Distance of the lamp from the pondweed', c: 'iv' }, { t: 'Number of bubbles per minute', c: 'dv' },
      { t: 'The same piece of pondweed', c: 'cv' }, { t: 'The same lamp and bulb', c: 'cv' },
      { t: 'Sunlight coming through the windows', c: 'uv', why: 'The sunlight changes as clouds pass, and Sam can\'t stop it. It adds light he didn\'t plan. Closing the blinds would turn it into a controlled variable.' },
      { t: 'Heat from the lamp warming the water when it is close', c: 'uv', why: 'A close lamp warms the water more, and temperature affects how fast plants make oxygen too. Sam didn\'t plan for it. A beaker of water between the lamp and the tube (a heat shield) would help control it.' }],
      follow: { q: 'What is the best way to deal with the sunlight from the windows?', opts: [
        { id: 'a', t: 'Close the blinds so the lamp is the only light, which turns it into a controlled variable' },
        { id: 'b', t: 'Do the test faster' }, { id: 'c', t: 'Ignore it; sunlight doesn\'t affect plants' }], correct: 'a',
        explain: 'If you can control a variable, do it. Only things you truly can\'t control should stay uncontrolled.' } },
    { id: 'fertiliser', icon: '🍅', story: 'A farmer tests 3 fertilisers on tomato plants in a greenhouse. Each fertiliser goes on 10 plants, and 10 more plants get no fertiliser. All plants get the same water, soil and pots. After 2 months she weighs the tomatoes from each plant.', cards: [
      { t: 'Type of fertiliser', c: 'iv' }, { t: 'Mass of tomatoes from each plant', c: 'dv' },
      { t: 'Amount of water', c: 'cv' }, { t: 'Type of soil', c: 'cv' }, { t: 'Size of pot', c: 'cv' },
      { t: 'Natural differences between individual plants', c: 'uv', why: 'Even seeds of the same type grow a little differently. That is why she uses 10 plants per group and compares averages.' }],
      follow: { q: 'Which plants are the control?', opts: [
        { id: 'a', t: 'The 10 plants with no fertiliser' }, { id: 'b', t: 'All the plants, because they get the same water' }, { id: 'c', t: 'The plants with the best fertiliser' }], correct: 'a',
        explain: 'The no-fertiliser group is the baseline. It shows whether the fertilisers help at all, and by how much. Don\'t mix it up with the controlled variables (water, soil, pots), which are kept the same for every plant.' } },
    { id: 'rust', icon: '🔩', story: 'Lena wants to know if salt makes iron rust faster. She puts iron nails into 5 jars of water with 0, 1, 2, 3 and 4 spoons of salt. She leaves them on the windowsill for a week, then judges the rust using a colour chart from 0 (none) to 5 (very rusty).', cards: [
      { t: 'Amount of salt', c: 'iv' }, { t: 'Rust score from the colour chart', c: 'dv' },
      { t: 'Type and size of nail', c: 'cv' }, { t: 'Volume of water', c: 'cv' }, { t: 'Time left in the jars', c: 'cv' },
      { t: 'Temperature on the windowsill day and night', c: 'uv', why: 'The windowsill warms up in the sun and cools down at night. It is the same for all jars (they sit together), but Lena doesn\'t control it.' }],
      follow: { q: 'Which jar is the control?', opts: [
        { id: 'a', t: 'The jar with no salt' }, { id: 'b', t: 'The jar with the most salt' }, { id: 'c', t: 'There isn\'t one' }], correct: 'a',
        explain: 'The no-salt jar shows how fast a nail rusts in plain water. The salty jars are compared with it.' } },
    { id: 'music', icon: '🎧', story: 'Jordan tests whether listening to music affects memory. Each of 15 classmates studies a list of 20 words for 2 minutes, once in silence and once with music, then writes down as many as they can remember. Each time they use a different list of the same length and difficulty.', cards: [
      { t: 'Music or silence', c: 'iv' }, { t: 'Number of words remembered', c: 'dv' },
      { t: 'Time to study the list', c: 'cv' }, { t: 'Number of words on each list', c: 'cv' }, { t: 'Difficulty of the lists', c: 'cv' },
      { t: 'How interested each person is in the music', c: 'uv', why: 'Some people may like the music and others may find it annoying. Jordan can\'t control how each person feels about it.' }],
      follow: { q: 'Why does each person do the test in BOTH conditions (music and silence)?', opts: [
        { id: 'a', t: 'People have different memories, so comparing each person with themselves is fairer' },
        { id: 'b', t: 'It doubles the work, which makes it more scientific' }, { id: 'c', t: 'So they can remember the same list twice' }], correct: 'a',
        explain: 'People differ a lot. Testing each person in both conditions takes their natural memory out of the comparison. Different lists stop them remembering the first list.' } },
    { id: 'bounce', icon: '🏀', story: 'Ari tests whether a basketball bounces higher when it is pumped up more. He uses a pressure gauge to set the ball to 4 different pressures, drops it from 1.5 m onto the same concrete path outside, and films the bounce next to a metre ruler.', cards: [
      { t: 'Air pressure in the ball', c: 'iv' }, { t: 'Height of the bounce', c: 'dv' },
      { t: 'Drop height (1.5 m)', c: 'cv' }, { t: 'The same ball and the same spot on the path', c: 'cv' },
      { t: 'Wind outside', c: 'uv', why: 'A gust can push the ball as it falls. Ari can\'t control the wind outside. Moving indoors would fix it.' },
      { t: 'Temperature of the air outside', c: 'uv', why: 'As the day warms up, the air in the ball warms and its pressure rises a little. Ari can\'t control the outside temperature, but he could re-check the pressure before every drop.' }],
      follow: { q: 'Why does Ari film the bounce rather than just watching it?', opts: [
        { id: 'a', t: 'He can pause at the top of the bounce and read the ruler accurately' }, { id: 'b', t: 'Filming makes the ball bounce higher' }, { id: 'c', t: 'Videos are needed for every experiment' }], correct: 'a',
        explain: 'The top of a bounce lasts a split second. Pausing the video at the highest point gives a much more accurate measurement of the dependent variable.' } },
    { id: 'seeds', icon: '🌾', story: 'Priya soaks cress seeds in salty water of 5 different strengths, then puts 20 seeds from each on damp cotton wool in labelled dishes. She keeps the dishes in the same cupboard and counts how many seeds have sprouted after 5 days. One dish uses seeds soaked in pure water.', cards: [
      { t: 'Strength of the salt water', c: 'iv' }, { t: 'Number of seeds that sprout', c: 'dv' },
      { t: 'Number of seeds per dish', c: 'cv' }, { t: 'Same cupboard (same temperature and light)', c: 'cv' }, { t: 'Time before counting', c: 'cv' },
      { t: 'Some seeds being dead before the test', c: 'uv', why: 'A few seeds in any packet won\'t sprout whatever you do. Priya can\'t tell which ones beforehand. Using 20 seeds per dish evens this out.' }],
      follow: { q: 'What does the dish of seeds soaked in pure water show?', opts: [
        { id: 'a', t: 'How many seeds sprout with no salt at all: it is the control' }, { id: 'b', t: 'That pure water is a controlled variable' }, { id: 'c', t: 'Nothing; it should be removed' }], correct: 'a',
        explain: 'If only 17 of 20 sprout even in pure water, Priya knows 3 failures per dish are normal and not caused by salt.' } }
  ];

  // ── Level 3: spot the problem in a student's plan, then pick the best fix ──
  const LEVEL3 = [
    { id: 'twochanges', who: 'Tom', aim: 'To find out if the height of a ramp affects how far a toy car rolls.',
      method: ['Set up a ramp 10 cm high on carpet.', 'Let the car go from the top and measure how far it rolls.', 'Raise the ramp to 20 cm and move it onto the smooth tiles.', 'Let the car go and measure how far it rolls.'],
      table: { head: ['Ramp height (cm)', 'Surface', 'Distance (cm)'], rows: [['10', 'Carpet', '45'], ['20', 'Tiles', '210']] },
      flaw: { opts: [{ id: 'two', t: 'He changed two things at once: the height and the surface' }, { id: 'trials', t: 'He should have used a bigger ramp' }, { id: 'dv', t: 'Distance can\'t be measured' }, { id: 'none', t: 'Nothing: the car clearly went further from higher up' }], correct: 'two',
        explain: 'The car went further, but was it the height or the smoother tiles? With two independent variables changing, you can\'t tell which one caused the change.' },
      fix: { opts: [{ id: 'a', t: 'Keep the surface the same (all carpet or all tiles) and change only the height' }, { id: 'b', t: 'Test even more heights and surfaces at once' }, { id: 'c', t: 'Use a heavier car' }], correct: 'a',
        explain: 'Change one variable, keep the rest controlled. He could test surfaces later as a separate experiment.' } },
    { id: 'notmeasurable', who: 'Grace', aim: 'To find out if plant food helps pot plants grow.',
      method: ['Give one plant water with plant food and one plant plain water.', 'After 2 weeks, look at the plants.', 'Decide which plant looks healthier.'],
      table: { head: ['Plant', 'Result'], rows: [['With plant food', 'Looks a bit better?'], ['Plain water', 'OK']] },
      flaw: { opts: [{ id: 'dv', t: '"Looks healthier" is an opinion, not a measurement' }, { id: 'two', t: 'She changed two things at once' }, { id: 'ctrl', t: 'There is no control' }, { id: 'long', t: '2 weeks is too long' }], correct: 'dv',
        explain: 'Two people could disagree about which plant "looks healthier". The dependent variable should be something you can measure with a number, like height, number of leaves or mass. (One plant each is also a problem: see the next question.)' },
      fix: { opts: [{ id: 'a', t: 'Measure the height and count the leaves of several plants in each group' }, { id: 'b', t: 'Ask a friend which one looks healthier as well' }, { id: 'c', t: 'Take a photo instead' }], correct: 'a',
        explain: 'Measured numbers (quantitative data) can be compared, averaged and graphed. Several plants per group means one odd plant won\'t fool her.' } },
    { id: 'onetrial', who: 'Kai', aim: 'To find out if the mass of a paper plane affects how far it flies.',
      method: ['Make a paper plane.', 'Throw it once and measure the distance.', 'Add a paperclip, throw it once and measure.', 'Add another paperclip, throw it once and measure.'],
      table: { head: ['Paperclips', 'Distance (m)'], rows: [['0', '4.2'], ['1', '6.8'], ['2', '3.1']] },
      flaw: { opts: [{ id: 'trials', t: 'One throw each: any result could be a fluke' }, { id: 'two', t: 'He changed two things at once' }, { id: 'dv', t: 'Distance is the wrong thing to measure' }, { id: 'none', t: 'Nothing: 1 paperclip is the best' }], correct: 'trials',
        explain: 'Throws vary a lot. With one throw per plane, the up-and-down pattern could just be luck. You can\'t tell a real effect from random variation.' },
      fix: { opts: [{ id: 'a', t: 'Throw each version at least 3 to 5 times and compare the averages' }, { id: 'b', t: 'Throw harder' }, { id: 'c', t: 'Only keep the best throw for each' }], correct: 'a',
        explain: 'Repeat trials and average them. Repeats also show how much the results spread, which tells you how much to trust a difference.' } },
    { id: 'nocontrol', who: 'Ella', aim: 'To find out if a new mouthwash kills bacteria.',
      method: ['Spread mouth bacteria on 3 agar plates.', 'Put a paper disc soaked in the mouthwash on each plate.', 'Keep the plates at 25 °C for 2 days.', 'Look for a clear ring around each disc.'],
      table: { head: ['Plate', 'Clear ring around the disc?'], rows: [['1', 'Small ring'], ['2', 'Small ring'], ['3', 'Small ring']] },
      flaw: { opts: [{ id: 'ctrl', t: 'There is no control to compare with, like a disc soaked in plain water' }, { id: 'trials', t: 'She needs more than 3 plates' }, { id: 'two', t: 'She changed two things at once' }, { id: 'temp', t: '25 °C is too cold' }], correct: 'ctrl',
        explain: 'Maybe a wet paper disc on its own makes a small ring (for example by pushing the bacteria aside). Without a control plate she can\'t say the mouthwash did it.' },
      fix: { opts: [{ id: 'a', t: 'Add plates with a disc soaked in sterile water as the control' }, { id: 'b', t: 'Use a stronger mouthwash' }, { id: 'c', t: 'Leave the plates for longer' }], correct: 'a',
        explain: 'A control is the same set-up without the thing being tested. If the water discs have no ring, the mouthwash made the difference.' } },
    { id: 'notcontrolled', who: 'Noah', aim: 'To find out if the type of soil affects how well bean seeds grow.',
      method: ['Plant 5 seeds in each of 3 pots: sand, potting mix and clay.', 'Water the sand pot when it looks dry, and the others every few days.', 'Measure the height of the seedlings after 3 weeks.'],
      table: { head: ['Soil', 'Average height (cm)'], rows: [['Sand', '9.5'], ['Potting mix', '7.2'], ['Clay', '4.1']] },
      flaw: { opts: [{ id: 'water', t: 'The pots got different amounts of water, so water wasn\'t controlled' }, { id: 'trials', t: '5 seeds per pot is too many' }, { id: 'dv', t: 'Height can\'t be measured' }, { id: 'ctrl', t: 'There is no control pot with no soil' }], correct: 'water',
        explain: 'Water probably affects growth too. Because the sand pot was watered on a different schedule, the difference might be from the water, not the soil.' },
      fix: { opts: [{ id: 'a', t: 'Give every pot the same volume of water at the same times' }, { id: 'b', t: 'Water only the clay pot' }, { id: 'c', t: 'Use more types of soil' }], correct: 'a',
        explain: 'Anything else that could affect growth must be a controlled variable: same water, same light, same temperature, same type of seed.' } },
    { id: 'timing', who: 'Zara', aim: 'To find out if the length of a pendulum affects the time of one swing.',
      method: ['Hang a mass on a 30 cm string.', 'Pull it to the side and let go.', 'Start the stopwatch when it is let go and stop it when it comes back: one swing.', 'Repeat for 40, 50 and 60 cm.'],
      table: { head: ['Length (cm)', 'Time for 1 swing (s)'], rows: [['30', '1.3'], ['40', '1.1'], ['50', '1.6'], ['60', '1.4']] },
      flaw: { opts: [{ id: 'reaction', t: 'One swing is so quick that her reaction time is a big part of the measurement' }, { id: 'two', t: 'She changed two things at once' }, { id: 'ctrl', t: 'There is no control' }, { id: 'range', t: 'The lengths are too long' }], correct: 'reaction',
        explain: 'Each swing only takes about a second, and starting and stopping a stopwatch can be out by 0.2 s or more. That error is as big as the effect she is looking for, so her results jump around.' },
      fix: { opts: [{ id: 'a', t: 'Time 10 swings and divide by 10, and repeat each length 3 times' }, { id: 'b', t: 'Use a heavier mass' }, { id: 'c', t: 'Push it harder so it swings faster' }], correct: 'a',
        explain: 'Timing 10 swings makes the reaction-time error 10 times smaller per swing. Repeats show how much the results spread. Try it yourself in the Run your own test section.' } },
    { id: 'range', who: 'Leo', aim: 'To find out if water temperature affects how fast a sugar cube dissolves.',
      method: ['Put 100 mL of water at 20 °C in a beaker.', 'Drop in a sugar cube and time how long until it disappears.', 'Repeat with water at 21 °C and 22 °C.', 'Do 3 trials at each temperature.'],
      table: { head: ['Temperature (°C)', 'Trial 1 (s)', 'Trial 2 (s)', 'Trial 3 (s)'], rows: [['20', '148', '161', '152'], ['21', '157', '144', '150'], ['22', '149', '153', '158']] },
      flaw: { opts: [{ id: 'range', t: 'The temperatures are too close together to show a clear effect' }, { id: 'trials', t: 'Not enough trials' }, { id: 'two', t: 'Two things changed at once' }, { id: 'dv', t: 'Time is the wrong thing to measure' }], correct: 'range',
        explain: 'A 2 °C range is tiny. Any effect is smaller than the normal spread between trials (about 10 s), so the results look the same. A wider range would show the pattern.' },
      fix: { opts: [{ id: 'a', t: 'Test a wide range with even steps, like 20, 35, 50, 65 and 80 °C' }, { id: 'b', t: 'Use 21.5 °C as well' }, { id: 'c', t: 'Stir some beakers and not others' }], correct: 'a',
        explain: 'Choose a range wide enough to show an effect, and at least 5 values if you want a line graph.' } },
    { id: 'sample', who: 'Ruby', aim: 'To find out if students who play video games have faster reactions.',
      method: ['Ask my two best friends: one plays video games every day, one never does.', 'Do the ruler-drop test with each of them once.', 'Compare how far the ruler fell.'],
      table: { head: ['Person', 'Plays games?', 'Ruler fall (cm)'], rows: [['Alex', 'Yes', '12'], ['Jess', 'No', '18']] },
      flaw: { opts: [{ id: 'sample', t: 'Only one person in each group: people differ in many other ways' }, { id: 'dv', t: 'The ruler drop doesn\'t measure reaction time' }, { id: 'ctrl', t: 'There is no control' }, { id: 'none', t: 'Nothing: gamers are faster' }], correct: 'sample',
        explain: 'Alex and Jess differ in lots of ways besides gaming (sleep, sport, age, natural speed). These are uncontrolled variables. With one person per group, any of them could explain the difference.' },
      fix: { opts: [{ id: 'a', t: 'Test many students in each group, with several drops each, and compare averages' }, { id: 'b', t: 'Test Alex again' }, { id: 'c', t: 'Make Jess play video games for a day' }], correct: 'a',
        explain: 'When you can\'t control differences between people, use large groups so the differences average out. Scientists testing medicines use thousands of people.' } }
  ];

  // ── Run your own test: two-variable investigations ──────────────────────────
  // Each has a hidden true result, measurement methods with different errors, and a rule for what is "fair".
  const INVESTIGATIONS = {
    pendulum: {
      name: 'Pendulum swings', icon: '⏱️',
      mission: 'Find out whether the <b>length of the string</b> and the <b>mass of the bob</b> affect the time for one swing.',
      factors: [
        { id: 'length', name: 'Length of string', unit: 'cm', values: [20, 30, 40, 50, 60, 70, 80, 90, 100], start: 50 },
        { id: 'mass', name: 'Mass of the bob', unit: 'g', values: [50, 100, 200], start: 100 }
      ],
      fixed: 'Kept the same: let go from 10° (no pushing), the same string and stand.',
      methods: [
        { id: 'one', name: 'Time 1 swing', n: 1, err: 0.15, note: 'Quick, but your reaction time (about ±0.2 s) is a big part of a 1–2 s swing.' },
        { id: 'ten', name: 'Time 10 swings, divide by 10', n: 10, err: 0.15, note: 'Takes longer, but the reaction-time error is shared over 10 swings.' }
      ],
      dv: { name: 'Time for one swing', unit: 's', dp: 2 },
      truth: { length: true, mass: false },
      // true period (s) for a small swing
      value(s) { return 2 * Math.PI * Math.sqrt(s.length / 100 / 9.8); }
    },
    dissolve: {
      name: 'Dissolving sugar', icon: '🧊',
      mission: 'Find out whether the <b>water temperature</b> and <b>how fast you stir</b> affect the time a sugar cube takes to dissolve.',
      factors: [
        { id: 'temp', name: 'Water temperature', unit: '°C', values: [20, 35, 50, 65, 80], start: 20 },
        { id: 'stir', name: 'Stirring', unit: '', values: ['none', 'slow', 'fast'], labels: { none: 'No stirring', slow: 'Slow', fast: 'Fast' }, start: 'none' }
      ],
      fixed: 'Kept the same: 100 mL of water, one standard sugar cube, the same beaker.',
      methods: [
        { id: 'eye', name: 'Stop the timer when it looks gone', n: 1, err: 7, note: 'Easy, but it is hard to judge the exact moment the last grains disappear.' },
        { id: 'sensor', name: 'Use a light sensor (data logger)', n: 1, err: 1, note: 'The sensor detects when the water is clear, much more precisely than your eyes.' }
      ],
      dv: { name: 'Time to dissolve', unit: 's', dp: 0 },
      truth: { temp: true, stir: true },
      value(s) { return 150 * Math.exp(-(s.temp - 20) / 40) * { none: 1, slow: 0.5, fast: 0.28 }[s.stir]; }
    }
  };

  // A seeded random number generator so tests can be repeated.
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(rand) { let u = 0, v = 0; while (u === 0) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  // Run one trial: what the student would record. err is the stopwatch error for the whole timing.
  function runTrial(invId, settings, methodId, rand) {
    const inv = INVESTIGATIONS[invId], m = inv.methods.find(x => x.id === methodId);
    rand = rand || Math.random;
    const truth = inv.value(settings);
    // a little real variation between runs (about 1%), plus the timing error
    const real = truth * (1 + 0.01 * gauss(rand));
    const total = real * m.n + m.err * gauss(rand);
    const measured = Math.max(0.1, total / m.n);
    return { settings: Object.assign({}, settings), method: methodId, total, measured, truth };
  }

  // Which pairs of trials are a fair test of one factor: that factor differs, everything else (other factor + method) the same.
  function fairPairs(invId, trials, factorId) {
    const inv = INVESTIGATIONS[invId], others = inv.factors.filter(f => f.id !== factorId).map(f => f.id);
    const out = [];
    for (let i = 0; i < trials.length; i++) for (let j = i + 1; j < trials.length; j++) {
      const a = trials[i], b = trials[j];
      if (a.settings[factorId] === b.settings[factorId]) continue;
      if (a.method !== b.method) continue;
      if (others.every(o => a.settings[o] === b.settings[o])) out.push([i, j]);
    }
    return out;
  }
  // Pairs where the factor AND something else changed (unfair comparisons).
  function unfairPairs(invId, trials, factorId) {
    const inv = INVESTIGATIONS[invId], others = inv.factors.filter(f => f.id !== factorId).map(f => f.id);
    const out = [];
    for (let i = 0; i < trials.length; i++) for (let j = i + 1; j < trials.length; j++) {
      const a = trials[i], b = trials[j];
      if (a.settings[factorId] === b.settings[factorId]) continue;
      if (others.some(o => a.settings[o] !== b.settings[o]) || a.method !== b.method) out.push([i, j]);
    }
    return out;
  }
  function key(s) { return JSON.stringify(s); }
  // Spread of repeated trials (same settings and method): the biggest range seen, or null if no repeats.
  function repeatSpread(trials) {
    const groups = {};
    trials.forEach(t => { const k = key(t.settings) + t.method; (groups[k] = groups[k] || []).push(t.measured); });
    let spread = null, repeats = 0;
    Object.values(groups).forEach(g => { if (g.length > 1) { repeats++; const r = Math.max(...g) - Math.min(...g); spread = spread == null ? r : Math.max(spread, r); } });
    return { spread, repeats };
  }
  // Group trials by settings+method with the mean.
  function groupMeans(trials) {
    const groups = {};
    trials.forEach((t, i) => { const k = key(t.settings) + '|' + t.method; (groups[k] = groups[k] || { settings: t.settings, method: t.method, values: [], idx: [] }); groups[k].values.push(t.measured); groups[k].idx.push(i); });
    return Object.values(groups).map(g => Object.assign(g, { mean: g.values.reduce((a, b) => a + b, 0) / g.values.length }));
  }

  // Judge a student's conclusion for one factor. answer: 'yes' | 'no' | 'cant'.
  // Returns { ok, verdict, fair, unfair, biggestDiff, spread } where verdict explains what their data support.
  function judge(invId, trials, factorId, answer) {
    const inv = INVESTIGATIONS[invId];
    const fair = fairPairs(invId, trials, factorId), unfair = unfairPairs(invId, trials, factorId);
    const { spread } = repeatSpread(trials);
    const truth = inv.truth[factorId];
    if (!fair.length) return { ok: answer === 'cant', verdict: 'none', fair, unfair, spread, truth };
    // compare means of groups that differ only in this factor
    let biggest = -1, rel = 0, pair = fair[0];
    fair.forEach(([i, j]) => { const d = Math.abs(trials[i].measured - trials[j].measured); if (d > biggest) { biggest = d; pair = [i, j]; rel = d / Math.max(trials[i].measured, trials[j].measured); } });
    // Is the difference clear compared with the measurement error (of the method used for that pair)?
    const m = inv.methods.find(x => x.id === trials[pair[0]].method);
    const noise = m.err / m.n * 2.5 + 0.03 * Math.max(trials[pair[0]].measured, trials[pair[1]].measured);
    const clear = biggest > noise;
    let verdict;
    if (truth && clear) verdict = 'effect';
    else if (truth && !clear) verdict = 'unclear';
    else if (!truth && !clear) verdict = 'noeffect';
    else verdict = 'noise';            // no real effect, but measurement error made a difference look real
    const ok = verdict === 'effect' ? answer === 'yes'
      : verdict === 'noeffect' ? answer === 'no'
      : answer === 'cant' || answer === (truth ? 'yes' : 'no');
    return { ok, verdict, fair, unfair, pair, spread, truth, biggest, noise, rel };
  }

  // Least-squares gradient through the origin of T^2 against L (in m), giving g = 4 pi^2 / gradient.
  function estimateG(trials) {
    const pts = trials.filter(t => t.settings.length != null).map(t => [t.settings.length / 100, t.measured * t.measured]);
    if (pts.length < 2 || new Set(pts.map(p => p[0])).size < 2) return null;
    let sxy = 0, sxx = 0; pts.forEach(([x, y]) => { sxy += x * y; sxx += x * x; });
    const k = sxy / sxx;
    return { gradient: k, g: 4 * Math.PI * Math.PI / k, n: pts.length };
  }

  return { BINS, LEVEL1, LEVEL2, LEVEL3, INVESTIGATIONS, rng, runTrial, fairPairs, unfairPairs, repeatSpread, groupMeans, judge, estimateG };
});
