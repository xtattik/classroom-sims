// Sun, Earth and Moon Lab: the astronomy behind the pictures.
//
// Time is counted in days since 1 January 2000, 12:00 UTC (J2000), so the sim can show any real date.
// The Sun and Moon positions use short versions of the standard formulas (good to well under a degree),
// which is plenty for phases, seasons, tides and eclipse dates. Plain JavaScript, works in the browser
// (window.SkyModel) and in Node (module.exports) for the tests.
(function (root) {
  const RAD = Math.PI / 180;
  const SYNODIC = 29.530589; // days from one new Moon to the next
  const TILT = 23.44; // Earth's axis, degrees
  const MOON_ORBIT_TILT = 5.14; // the Moon's orbit compared with Earth's, degrees
  const SYDNEY = { name: 'Sydney', lat: -33.87, lon: 151.21 };
  const LONDON = { name: 'London', lat: 51.5, lon: -0.13 };
  const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

  const norm = a => ((a % 360) + 360) % 360;
  const sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD);
  const asin = x => Math.asin(Math.max(-1, Math.min(1, x))) / RAD;
  const atan2 = (y, x) => Math.atan2(y, x) / RAD;

  function dFromMs(ms) { return (ms - J2000_MS) / 86400000; }
  function msFromD(d) { return J2000_MS + d * 86400000; }

  // ── Sun (as seen from Earth) ─────────────────────────────────────────────────
  function sun(d) {
    const L = norm(280.460 + 0.9856474 * d);
    const g = norm(357.528 + 0.9856003 * d);
    const lon = norm(L + 1.915 * sin(g) + 0.020 * sin(2 * g));
    const dist = 1.00014 - 0.01671 * cos(g) - 0.00014 * cos(2 * g); // AU
    return Object.assign({ lon, lat: 0, dist, distKm: dist * 149.598e6 }, toEquatorial(lon, 0));
  }

  // ── Moon (as seen from the centre of Earth) ───────────────────────────────────
  function moon(d) {
    const Lp = 218.316 + 13.176396 * d;
    const Mp = 134.963 + 13.064993 * d;
    const F = 93.272 + 13.229350 * d;
    const D = 297.850 + 12.190749 * d;
    const g = 357.528 + 0.9856003 * d;
    const lon = norm(Lp + 6.289 * sin(Mp) + 1.274 * sin(2 * D - Mp) + 0.658 * sin(2 * D) + 0.214 * sin(2 * Mp) - 0.186 * sin(g) - 0.114 * sin(2 * F));
    const lat = 5.128 * sin(F) + 0.281 * sin(Mp + F) + 0.278 * sin(Mp - F) + 0.173 * sin(2 * D - F);
    const distKm = 385001 - 20905 * cos(Mp);
    return Object.assign({ lon, lat, distKm }, toEquatorial(lon, lat));
  }

  function toEquatorial(lon, lat) {
    const x = cos(lat) * cos(lon), y = cos(lat) * sin(lon), z = sin(lat);
    const ye = y * cos(TILT) - z * sin(TILT), ze = y * sin(TILT) + z * cos(TILT);
    return { ra: norm(atan2(ye, x)), dec: asin(ze) };
  }

  // Elongation: how far round its orbit the Moon is from the Sun, as seen from Earth.
  // 0 = new Moon, 90 = first quarter, 180 = full Moon, 270 = last quarter.
  function elongation(d) { return norm(moon(d).lon - sun(d).lon); }
  function litFraction(E) { return (1 - cos(E)) / 2; }

  const PHASES = [
    { id: 'new', name: 'New Moon', at: 0 },
    { id: 'waxcres', name: 'Waxing crescent', at: 45 },
    { id: 'first', name: 'First quarter', at: 90 },
    { id: 'waxgib', name: 'Waxing gibbous', at: 135 },
    { id: 'full', name: 'Full Moon', at: 180 },
    { id: 'wangib', name: 'Waning gibbous', at: 225 },
    { id: 'last', name: 'Last quarter', at: 270 },
    { id: 'wancres', name: 'Waning crescent', at: 315 }
  ];
  function phaseIndex(E) { return Math.round(norm(E) / 45) % 8; }
  function phase(E) { return PHASES[phaseIndex(E)]; }
  // Narrower names for the four main moments: within about a day of them counts as that phase.
  function phaseName(E) {
    E = norm(E);
    const near = (a, w) => Math.abs(((E - a + 540) % 360) - 180) <= w;
    if (near(0, 8)) return 'New Moon';
    if (near(90, 8)) return 'First quarter';
    if (near(180, 8)) return 'Full Moon';
    if (near(270, 8)) return 'Last quarter';
    if (E < 90) return 'Waxing crescent';
    if (E < 180) return 'Waxing gibbous';
    if (E < 270) return 'Waning gibbous';
    return 'Waning crescent';
  }

  // ── Time and place ─────────────────────────────────────────────────────────────
  // Sun time: noon is when the Sun is highest. Sydney's clocks are within about 10 minutes of this
  // in winter, and an hour ahead in summer (daylight saving).
  function solarHours(d, site) { return norm((d * 24 + 12 + site.lon / 15) * 15) / 15; }
  // The d for a calendar date (year, month 1-12, day) at a Sun-time hour in a place.
  function dAt(year, month, day, hour, site) {
    site = site || SYDNEY;
    return dFromMs(Date.UTC(year, month - 1, day, 0, 0, 0)) + (hour - site.lon / 15) / 24;
  }
  function gmst(d) { return norm(280.46061837 + 360.98564736629 * d); }

  // Altitude and azimuth (degrees; azimuth from north through east) of a body with ra/dec.
  function altAz(body, d, site) {
    const H = norm(gmst(d) + site.lon - body.ra);
    const alt = asin(sin(site.lat) * sin(body.dec) + cos(site.lat) * cos(body.dec) * cos(H));
    const az = norm(atan2(-cos(body.dec) * sin(H), sin(body.dec) * cos(site.lat) - cos(body.dec) * cos(H) * sin(site.lat)));
    return { alt, az };
  }
  // The Moon seen from a place on Earth's surface (topocentric): parallax lowers it by up to 1 degree.
  function moonAltAz(d, site) {
    const m = moon(d), p = altAz(m, d, site);
    const par = asin(6378 / m.distKm) * cos(p.alt);
    return { alt: p.alt - par, az: p.az };
  }
  function sky(d, site) {
    site = site || SYDNEY;
    const s = sun(d), m = moon(d), E = norm(m.lon - s.lon);
    return { d, sun: Object.assign({}, s, altAz(s, d, site)), moon: Object.assign({}, m, moonAltAz(d, site)), E, lit: litFraction(E), hours: solarHours(d, site) };
  }

  // ── Seasons ──────────────────────────────────────────────────────────────────────
  function declination(d) { return sun(d).dec; }
  function noonAltitude(d, site) { site = site || SYDNEY; return 90 - Math.abs(site.lat - declination(d)); }
  // Hours of daylight (the Sun's centre 0.83 degrees below the horizon counts as sunrise, like almanacs).
  function dayLength(d, site) {
    site = site || SYDNEY;
    const dec = declination(d);
    const c = (sin(-0.833) - sin(site.lat) * sin(dec)) / (cos(site.lat) * cos(dec));
    if (c <= -1) return 24;
    if (c >= 1) return 0;
    return 2 * Math.acos(c) / RAD / 15;
  }
  // Sunlight energy on flat ground compared with the Sun straight overhead (the "torch" spread).
  function sunlightStrength(alt) { return Math.max(0, sin(alt)); }
  function monthOf(d) { return new Date(msFromD(d)).getUTCMonth(); } // 0-11
  function season(d, site) {
    site = site || SYDNEY;
    const m = monthOf(d);
    const south = ['Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter', 'Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer'];
    const north = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter'];
    return (site.lat < 0 ? south : north)[m];
  }
  // Earth's position seen from the Sun (heliocentric longitude) and its distance.
  function earthOrbit(d) { const s = sun(d); return { lon: norm(s.lon + 180), dist: s.dist, distKm: s.distKm }; }

  // ── Tides (a simple "two bulge" model) ─────────────────────────────────────────────
  // The Moon raises two bulges (towards it and away from it); the Sun raises two smaller ones.
  // Sizes are set so Sydney's range is about 1.7 m at spring tides and 0.7 m at neap tides.
  // Real tides arrive some hours after the Moon passes, because water takes time to move: ignored here.
  const TIDE = { mean: 1.0, moon: 0.6, sun: 0.25 };
  // The angle of a place around Earth, in the "Earth and Moon" picture (Sun to the right, 0 = noon).
  function placeAngle(d, site) { return (solarHours(d, site || SYDNEY) - 12) * 15; }
  function tideAt(angle, E, sizes) {
    sizes = sizes || TIDE;
    return sizes.mean + sizes.moon * cos(2 * (angle - E)) + sizes.sun * cos(2 * angle);
  }
  function tide(d, site) { return tideAt(placeAngle(d, site), elongation(d)); }
  function tideRange(E) { return 2 * Math.sqrt(TIDE.moon ** 2 + TIDE.sun ** 2 + 2 * TIDE.moon * TIDE.sun * cos(2 * E)); }
  function tideKind(E) {
    const c = cos(2 * E);
    if (c > 0.7) return 'Spring tides';
    if (c < -0.7) return 'Neap tides';
    return 'In between';
  }
  // The next high tide after d (searching in 5-minute steps).
  function nextHighTide(d, site) {
    let prev = tide(d, site), t = d, rising = tide(d + 1 / 288, site) > prev;
    for (let i = 1; i < 2000; i++) {
      t = d + i / 288;
      const h = tide(t, site);
      if (rising && h < prev) return t - 1 / 288;
      rising = h > prev; prev = h;
    }
    return null;
  }

  // ── Finding moments ───────────────────────────────────────────────────────────────
  // The next time after d that the elongation reaches target (degrees).
  function nextElongation(d, target) {
    const off = t => ((elongation(t) - target + 540) % 360) - 180; // -180..180
    let t = d, prev = off(t);
    for (let i = 0; i < 80; i++) {
      const t2 = t + 0.5, o2 = off(t2);
      if (prev < 0 && o2 >= 0 && o2 - prev < 90) {
        let a = t, b = t2;
        for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (off(m) < 0) a = m; else b = m; }
        return (a + b) / 2;
      }
      t = t2; prev = o2;
    }
    return null;
  }
  const nextNewMoon = d => nextElongation(d, 0);
  const nextFullMoon = d => nextElongation(d, 180);

  // Eclipses happen at a new or full Moon that is close to the line of Earth's orbit.
  // Limits (degrees of the Moon's latitude): solar eclipse somewhere on Earth within about 1.5;
  // lunar eclipse in Earth's dark shadow (umbra) within about 1.0.
  const ECLIPSE_LIMIT = { solar: 1.5, lunar: 1.0 };
  function eclipseAt(dSyzygy) {
    const E = elongation(dSyzygy), lat = moon(dSyzygy).lat;
    const isNew = Math.abs(((E + 540) % 360) - 180) < 20;
    if (isNew) return Math.abs(lat) < ECLIPSE_LIMIT.solar ? { type: 'solar', d: dSyzygy, lat } : null;
    return Math.abs(lat) < ECLIPSE_LIMIT.lunar ? { type: 'lunar', d: dSyzygy, lat } : null;
  }
  function nextEclipse(d, type) {
    let t = d;
    for (let i = 0; i < 60; i++) {
      const n = nextNewMoon(t), f = nextFullMoon(t);
      const first = Math.min(n, f), second = Math.max(n, f);
      for (const s of [first, second]) {
        const e = eclipseAt(s);
        if (e && (!type || e.type === type)) return e;
      }
      t = second + 1;
    }
    return null;
  }
  // How deep the Moon is in Earth's shadow at a full Moon (1 = middle of the umbra, 0 = outside).
  function shadowDepth(d) {
    const E = elongation(d), lat = moon(d).lat;
    const sep = Math.hypot(lat, ((E - 180 + 540) % 360) - 180);
    const umbra = 0.72, moonR = 0.26;
    if (sep >= umbra + moonR) return 0;
    if (sep <= umbra - moonR) return 1;
    return (umbra + moonR - sep) / (2 * moonR);
  }

  // ── Words and numbers for the page ──────────────────────────────────────────────────
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dateText(d, site) {
    site = site || SYDNEY;
    // The calendar date in the place (Sun time).
    const dt = new Date(msFromD(d) + site.lon / 15 * 3600000);
    return dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear();
  }
  function timeText(hours) {
    let h = Math.floor(hours + 1e-9), m = Math.round((hours - h) * 60);
    if (m === 60) { h += 1; m = 0; }
    h = h % 24;
    const ap = h < 12 ? 'am' : 'pm', h12 = h % 12 === 0 ? 12 : h % 12;
    if (h === 12 && m === 0) return '12 noon';
    if (h === 0 && m === 0) return '12 midnight';
    return h12 + ':' + String(m).padStart(2, '0') + ' ' + ap;
  }
  function hoursText(h) {
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return mm === 60 ? (hh + 1) + ' h 0 min' : hh + ' h ' + mm + ' min';
  }
  // Compass direction for an azimuth.
  function compass(az) { return ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(norm(az) / 45) % 8]; }

  const api = {
    RAD, SYNODIC, TILT, MOON_ORBIT_TILT, SYDNEY, LONDON, PHASES, TIDE, ECLIPSE_LIMIT, MONTHS,
    norm, dFromMs, msFromD, sun, moon, elongation, litFraction, phaseIndex, phase, phaseName,
    solarHours, dAt, gmst, altAz, moonAltAz, sky, declination, noonAltitude, dayLength, sunlightStrength,
    season, earthOrbit, placeAngle, tideAt, tide, tideRange, tideKind, nextHighTide,
    nextElongation, nextNewMoon, nextFullMoon, eclipseAt, nextEclipse, shadowDepth,
    dateText, timeText, hoursText, compass
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SkyModel = api;
})(typeof window !== 'undefined' ? window : this);
