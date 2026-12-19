// Staged screenshot scenes (?shot=cover|title|city|landed). Each one flies the
// real world model forward with a simple autopilot, then poses the courier for
// the frame, so every screenshot is a frame the game itself can produce.
import { ringAt, valleyCentre } from './world.js';

function autopilot(world) {
  const s = world.state;
  const ring = s.nextRing < 12 ? ringAt(s.nextRing) : null;
  const tx = ring ? ring.x : valleyCentre(11100);
  const tAlt = ring ? ring.alt : 120;
  return {
    roll: Math.max(-1, Math.min(1, (tx - s.x) * 1.6)),
    pitch: Math.max(-1, Math.min(1, (tAlt - s.alt) / 90)),
    throttleDelta: s.speed < 128 ? 1 : 0,
    boost: false,
  };
}

function fly(world, seconds) {
  const step = 1 / 60;
  for (let t = 0; t < seconds; t += step) world.step(step, autopilot(world));
}

export function stageShot(name, world) {
  const s = world.state;
  world.reset(false);
  if (name === 'title') {
    s.mode = 'title'; s.theme = 0; s.time = 2.6;
    // three rings already threaded, so ring 4 hangs at a readable distance
    // behind the title card instead of filling the frame
    s.dist = 2350; s.x = valleyCentre(2850); s.alt = 205; s.bank = 0.34;
    s.speed = 124; s.heading = 58; s.score = 0; s.rings = 3; s.nextRing = 3;
    return;
  }
  if (name === 'city') {
    // Dusk over the town stretch, banking toward ring 7.
    fly(world, 46);
    const ring = ringAt(Math.min(11, s.nextRing));
    s.theme = 2; s.dist = ring.dist - 620; s.x = ring.x - 0.34;
    s.alt = ring.alt + 34; s.bank = 0.52; s.pitch = -0.12;
    s.speed = 146; s.heading = 96; s.fuel = 63; s.hull = 86;
    s.message = 'RING CLEAR  +150'; s.messageT = 2.4;
    return;
  }
  if (name === 'landed') {
    fly(world, 70);
    s.theme = 1; s.mode = 'landed';
    s.dist = 11480; s.x = valleyCentre(11100); s.alt = 86; s.bank = 0.06;
    s.speed = 84; s.heading = 90; s.rings = 11; s.nextRing = 12;
    s.score = 3425; s.fuel = 38; s.hull = 92; s.messageT = 0;
    return;
  }
  // cover: golden morning, dead ahead of the last ring with runway 09 beyond,
  // town below, full HUD lit.
  fly(world, 58);
  const ring = ringAt(11);
  s.theme = 0; s.mode = 'play';
  s.dist = ring.dist - 460; s.nextRing = 11; s.rings = 11;
  // Offset right of the valley so the ring hangs ahead-left and runway 09
  // shows beyond it, clear of the fuselage; a touch below the ring so the
  // town, river and fields fill the lower frame.
  s.x = ring.x + 0.48; s.alt = ring.alt - 42;
  s.bank = -0.34; s.pitch = 0.16; s.speed = 132; s.heading = 88;
  s.score = 2875; s.fuel = 71; s.hull = 94; s.throttle = 0.78;
  s.message = ''; s.messageT = 0; s.time = 74.5;
}
