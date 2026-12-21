// Tests for the Sun, Earth and Moon Lab model. Run: node sun-earth-moon/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { console.error('FAIL ' + name + '\n  ' + e.message); process.exitCode = 1; }
}
const utc = (y, m, d, h, mi) => M.dFromMs(Date.UTC(y, m - 1, d, h || 0, mi || 0));
const S = M.SYDNEY;
const hoursOff = (a, b) => Math.abs(a - b) * 24;

test('full and new Moons land on the real dates (within 12 hours)', () => {
  // Real times (UTC): full Moon 22 Jan 2027 12:17, 20 Feb 2027 23:23; new Moon 6 Feb 2027 15:56
  assert.ok(hoursOff(M.nextFullMoon(utc(2027, 1, 15)), utc(2027, 1, 22, 12, 17)) < 12);
  assert.ok(hoursOff(M.nextFullMoon(utc(2027, 2, 10)), utc(2027, 2, 20, 23, 23)) < 12);
  assert.ok(hoursOff(M.nextNewMoon(utc(2027, 2, 1)), utc(2027, 2, 6, 15, 56)) < 12);
});

test('a month of phases takes about 29.5 days', () => {
  const a = M.nextNewMoon(utc(2027, 1, 1)), b = M.nextNewMoon(a + 2);
  assert.ok(Math.abs(b - a - 29.53) < 0.7, (b - a).toFixed(2));
});

test('phase names and lit fraction follow the elongation', () => {
  assert.strictEqual(M.phaseName(0), 'New Moon');
  assert.strictEqual(M.phaseName(45), 'Waxing crescent');
  assert.strictEqual(M.phaseName(90), 'First quarter');
  assert.strictEqual(M.phaseName(135), 'Waxing gibbous');
  assert.strictEqual(M.phaseName(180), 'Full Moon');
  assert.strictEqual(M.phaseName(300), 'Waning crescent');
  assert.ok(Math.abs(M.litFraction(90) - 0.5) < 1e-9);
  assert.ok(M.litFraction(180) > 0.999 && M.litFraction(0) < 0.001);
});

test('real eclipses are found, and the 2027 near-misses are not', () => {
  const want = [['solar', utc(2026, 2, 17, 12)], ['lunar', utc(2026, 3, 3, 11, 33)], ['solar', utc(2026, 8, 12, 17, 46)], ['lunar', utc(2026, 8, 28, 4, 13)],
    ['solar', utc(2027, 2, 6, 16)], ['solar', utc(2027, 8, 2, 10, 7)], ['solar', utc(2028, 1, 26, 15, 8)]];
  let d = utc(2026, 1, 1);
  for (const [type, at] of want) {
    const e = M.nextEclipse(d);
    assert.strictEqual(e.type, type, 'expected ' + type + ' near ' + new Date(M.msFromD(at)).toISOString());
    assert.ok(hoursOff(e.d, at) < 12, e.type + ' ' + new Date(M.msFromD(e.d)).toISOString());
    d = e.d + 2;
  }
});

test("Sydney's total solar eclipse: new Moon on 22 July 2028 near the orbit crossing", () => {
  const n = M.nextNewMoon(utc(2028, 7, 15));
  assert.ok(hoursOff(n, utc(2028, 7, 22, 2, 56)) < 6);
  const e = M.eclipseAt(n);
  assert.ok(e && e.type === 'solar');
  const k = M.sky(utc(2028, 7, 22, 2, 55), S);
  const sep = Math.hypot(k.sun.alt - k.moon.alt, (k.sun.az - k.moon.az) * Math.cos(k.sun.alt * M.RAD));
  assert.ok(sep < 1, 'Sun and Moon within 1 degree in Sydney\'s sky: ' + sep.toFixed(2));
});

test('a lunar eclipse puts the Moon deep in the shadow; an ordinary full Moon misses it', () => {
  assert.ok(M.shadowDepth(utc(2026, 3, 3, 11, 33)) > 0.8);
  assert.strictEqual(M.shadowDepth(M.nextFullMoon(utc(2027, 1, 15))), 0);
});

test("seasons in Sydney: noon Sun height and day length match almanac values", () => {
  const dec = M.dAt(2026, 12, 21, 12, S), jun = M.dAt(2027, 6, 21, 12, S);
  assert.ok(Math.abs(M.noonAltitude(dec, S) - 79.6) < 0.5);
  assert.ok(Math.abs(M.noonAltitude(jun, S) - 32.7) < 0.5);
  assert.ok(Math.abs(M.dayLength(dec, S) - 14.4) < 0.15, M.dayLength(dec, S)); // 14 h 25 min
  assert.ok(Math.abs(M.dayLength(jun, S) - 9.9) < 0.15, M.dayLength(jun, S)); // 9 h 54 min
  assert.strictEqual(M.season(dec, S), 'Summer');
  assert.strictEqual(M.season(jun, S), 'Winter');
  assert.strictEqual(M.season(dec, M.LONDON), 'Winter');
  assert.ok(M.dayLength(dec, M.LONDON) < 8);
});

test('Earth is closest to the Sun in early January and furthest in early July', () => {
  const jan = M.sun(M.dAt(2027, 1, 3, 12)).distKm / 1e6, jul = M.sun(M.dAt(2027, 7, 5, 12)).distKm / 1e6;
  assert.ok(Math.abs(jan - 147.1) < 0.3 && Math.abs(jul - 152.1) < 0.3, jan + ' ' + jul);
});

test('the Sun is due north at noon in Sydney, and rises in the east', () => {
  const noon = M.altAz(M.sun(M.dAt(2027, 3, 20, 12, S)), M.dAt(2027, 3, 20, 12, S), S);
  assert.ok(Math.abs(((noon.az + 180) % 360) - 180) < 5, noon.az);
  const dawn = M.altAz(M.sun(M.dAt(2027, 3, 20, 6, S)), M.dAt(2027, 3, 20, 6, S), S);
  assert.ok(Math.abs(dawn.alt) < 3 && Math.abs(dawn.az - 90) < 5, JSON.stringify(dawn));
});

test('a full Moon rises at sunset and is highest near midnight', () => {
  const f = M.nextFullMoon(utc(2027, 1, 15));
  const dates = new Date(M.msFromD(f) + S.lon / 15 * 3600000);
  const y = dates.getUTCFullYear(), m = dates.getUTCMonth() + 1, d = dates.getUTCDate();
  let best = null;
  for (let h = 18; h <= 30; h += 0.25) { const k = M.sky(M.dAt(y, m, d, h, S), S); if (!best || k.moon.alt > best.alt) best = { h, alt: k.moon.alt }; }
  assert.ok(Math.abs(best.h - 24) < 1.5, 'highest at ' + best.h);
  const dusk = M.sky(M.dAt(y, m, d, 19.2, S), S);
  assert.ok(dusk.moon.alt > -8 && dusk.moon.alt < 12, 'moon near the horizon at sunset ' + dusk.moon.alt.toFixed(1));
});

test('tides: two highs a day, about 50 minutes later each day, spring bigger than neap', () => {
  const d0 = M.dAt(2027, 3, 3, 6, S), h1 = M.nextHighTide(d0, S), h2 = M.nextHighTide(h1 + 0.1, S), h3 = M.nextHighTide(h2 + 0.1, S);
  assert.ok(h2 - h1 > 0.45 && h2 - h1 < 0.58, (h2 - h1) * 24);
  const later = (h3 - h1 - 1) * 1440;
  assert.ok(later > 30 && later < 60, later.toFixed(0) + ' minutes');
  assert.ok(M.tideRange(0) > 1.6 && M.tideRange(90) < 0.8);
  assert.strictEqual(M.tideKind(180), 'Spring tides');
  assert.strictEqual(M.tideKind(90), 'Neap tides');
});

test('time words', () => {
  assert.strictEqual(M.timeText(18.75), '6:45 pm');
  assert.strictEqual(M.timeText(12), '12 noon');
  assert.strictEqual(M.timeText(0.5), '12:30 am');
  assert.strictEqual(M.hoursText(9.9), '9 h 54 min');
  assert.strictEqual(M.dateText(M.dAt(2028, 7, 22, 13, S), S), '22 July 2028');
});

console.log(passed + ' tests passed');
