// Vale Courier: Ring Run — deterministic flight model.
// The valley is a function of distance travelled, so the browser game and the
// staged screenshot scenes fly exactly the same course. No assets, no network.

export const COURSE_RINGS = 12;
export const RUNWAY_AT = 11100; // metres from takeoff to the home strip

/** Small deterministic hash -> [0,1). Terrain dressing keys off this. */
export function hash(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** Centre line of the river/valley at distance d (metres), in lateral units. */
export function valleyCentre(d) {
  return Math.sin(d * 0.0016) * 0.55 + Math.sin(d * 0.00043 + 1.7) * 0.35;
}

/** Height of the valley floor / ridge profile at lateral offset x, distance d. */
export function terrainHeight(x, d) {
  const c = valleyCentre(d);
  const off = Math.abs(x - c);
  const ridge = Math.max(0, off - 1.85);
  return Math.min(330, ridge * ridge * 150) + Math.sin(d * 0.004 + x * 2.1) * 6;
}

/** The ring course: alternating banks and climbs, then home to the runway. */
export function ringAt(i) {
  const d = 900 + i * 850;
  return {
    index: i,
    dist: d,
    x: valleyCentre(d) + Math.sin(i * 2.35) * 0.62,
    alt: 150 + ((i * 137) % 190),
    radius: 46,
  };
}

export function createWorld(seed = 7) {
  const state = {
    seed,
    mode: 'title', // title | play | paused | over | landed
    time: 0,
    dist: 0,
    x: valleyCentre(0),
    alt: 210, // feet-ish display units, treated as metres internally
    speed: 118, // knots
    heading: 42, // degrees
    bank: 0, // -1..1
    pitch: 0, // -1..1, positive = climbing
    throttle: 0.62,
    score: 0,
    rings: 0,
    nextRing: 0,
    fuel: 100,
    hull: 100,
    lives: 3,
    message: '',
    messageT: 0,
    flash: 0,
    shake: 0,
    theme: 0, // 0 golden morning, 1 bright noon, 2 dusk
    wind: 0,
  };

  function reset(toTitle = false) {
    Object.assign(state, {
      mode: toTitle ? 'title' : 'play', time: 0, dist: 0, x: valleyCentre(0),
      alt: 210, speed: 118, heading: 42, bank: 0, pitch: 0, throttle: 0.62,
      score: 0, rings: 0, nextRing: 0, fuel: 100, hull: 100, lives: 3,
      message: '', messageT: 0, flash: 0, shake: 0,
    });
  }

  function say(text) { state.message = text; state.messageT = 2.6; }

  /**
   * Advance the flight. input: {roll, pitch, throttleDelta, boost} each -1..1
   * (roll/pitch may be fractional from the mouse). Returns an event string.
   */
  function step(dt, input = {}) {
    if (state.mode === 'title') {
      // Attract mode: the courier cruises the valley behind the title card.
      state.time += dt;
      state.dist += 42 * dt;
      state.x += (valleyCentre(state.dist + 500) - state.x) * Math.min(1, dt * 0.7);
      state.bank = Math.max(-0.6, Math.min(0.6, (valleyCentre(state.dist + 700) - state.x) * 0.8));
      state.alt = 225 + Math.sin(state.time * 0.35) * 26;
      state.heading = 42 + Math.sin(state.time * 0.11) * 18;
      if (state.dist > 5200) { state.dist = 0; state.x = valleyCentre(0); }
      return '';
    }
    if (state.mode !== 'play') return '';

    state.time += dt;
    if (state.messageT > 0) state.messageT -= dt;
    state.flash = Math.max(0, state.flash - dt * 2.2);
    state.shake = Math.max(0, state.shake - dt * 1.8);

    const roll = Math.max(-1, Math.min(1, input.roll || 0));
    const pitchIn = Math.max(-1, Math.min(1, input.pitch || 0));
    state.bank += (roll - state.bank) * Math.min(1, dt * 5);
    state.pitch += (pitchIn - state.pitch) * Math.min(1, dt * 4);
    state.throttle = Math.max(0.12, Math.min(1, state.throttle + (input.throttleDelta || 0) * dt * 0.55));

    // Airspeed chases throttle, trades against climb, boost burns fuel fast.
    const boost = input.boost && state.fuel > 0 ? 34 : 0;
    const targetSpeed = 62 + state.throttle * 96 + boost - state.pitch * 26;
    state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.9);
    const stall = state.speed < 68;
    const climb = state.pitch * 34 - (stall ? 26 : 0);
    state.alt += climb * dt;
    state.heading = (state.heading + state.bank * 26 * dt + 360) % 360;
    state.wind = Math.sin(state.time * 0.23) * 0.12;
    state.x += (state.bank * 0.85 + state.wind) * dt * (state.speed / 118);
    state.dist += state.speed * 0.92 * dt;
    state.fuel -= dt * (0.45 + state.throttle * 0.62 + (boost ? 1.5 : 0));

    let event = '';
    // Ring gate: crossing the ring plane close to its centre scores.
    if (state.nextRing < COURSE_RINGS) {
      const ring = ringAt(state.nextRing);
      if (state.dist >= ring.dist) {
        const dx = (state.x - ring.x) * 130;
        const dy = state.alt - ring.alt;
        const miss = Math.hypot(dx, dy);
        if (miss < ring.radius) {
          const centred = miss < ring.radius * 0.42;
          state.rings += 1;
          state.score += centred ? 300 : 150;
          state.fuel = Math.min(100, state.fuel + 7);
          state.flash = 1;
          say(centred ? 'DEAD CENTRE  +300' : 'RING CLEAR  +150');
          event = 'ring';
        } else if (miss < ring.radius + 26) {
          state.hull -= 14; state.shake = 1; say('CLIPPED THE RING!'); event = 'hit';
        } else {
          say('RING MISSED'); event = 'miss';
        }
        state.nextRing += 1;
        if (state.nextRing === COURSE_RINGS) say('ALL RINGS DONE - LAND ON THE STRIP');
      }
    }

    // Touchdown: low over the strip, roughly on the centreline, course done
    // or not — a courier who brings the parcel home early still delivers.
    if (state.dist > RUNWAY_AT - 380 && state.dist < RUNWAY_AT + 340 &&
        Math.abs(state.x - valleyCentre(RUNWAY_AT)) < 0.44 && state.alt < 96) {
      state.mode = 'landed';
      state.score += Math.round(state.fuel) * 5 + state.hull * 4;
      say('TOUCHDOWN - PARCEL DELIVERED');
      return 'landed';
    }

    // Terrain and valley walls.
    const ground = terrainHeight(state.x, state.dist);
    if (state.alt < ground + 16) {
      state.hull -= 26; state.shake = 1; state.alt = ground + 52; state.pitch = 0.4;
      say(state.hull > 0 ? 'TERRAIN! PULL UP' : 'AIRFRAME LOST');
      event = 'hit';
    }
    state.alt = Math.min(560, state.alt);
    state.x = Math.max(-2.5, Math.min(2.5, state.x));

    if (state.hull <= 0 || state.fuel <= 0) {
      state.lives -= 1;
      if (state.lives > 0 && state.hull > 0) {
        state.fuel = 55; state.alt = Math.max(state.alt, 240); say('RESERVE TANK - KEEP FLYING');
      } else if (state.lives > 0) {
        state.hull = 70; state.fuel = Math.max(state.fuel, 45);
        state.alt = 280; state.x = valleyCentre(state.dist); say('BACK IN THE AIR');
      } else {
        state.mode = 'over';
        say(state.fuel <= 0 ? 'OUT OF FUEL OVER THE VALE' : 'THE VALE CLAIMS ANOTHER COURIER');
        return 'over';
      }
    }
    if (state.dist > RUNWAY_AT + 1400) { // flew past home: turn the course around
      state.dist = RUNWAY_AT - 1600; say('CIRCLING BACK TO THE STRIP');
    }
    return event;
  }

  return { state, step, reset, say };
}
