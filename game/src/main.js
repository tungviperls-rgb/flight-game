// Vale Courier: Ring Run — browser shell: canvas, keyboard/mouse/touch input,
// and a fully synthesised WebAudio soundscape (engine, wind, chimes). The
// flight model lives in world.js, every pixel in render.js; nothing loads
// from the network.
import { createWorld } from './world.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();
const s = world.state;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, world);
else world.reset(true);

let W = 1280, H = 720;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// ---------- input ----------
const keys = new Set();
let mouse = null; // {x, y} in 0..1 while steering with the pointer
let pointerDown = false;

function startFlight() {
  if (s.mode === 'title' || s.mode === 'over' || s.mode === 'landed') {
    world.reset(false);
    s.theme = (s.theme + 1) % 3;
    status.textContent = 'Takeoff. Thread the golden rings, then land on runway 09.';
    audio.start();
  } else if (s.mode === 'paused') {
    s.mode = 'play';
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (k === 'enter') startFlight();
  if (k === 'r' && s.mode !== 'title') { world.reset(false); audio.start(); }
  if (k === 'p') s.mode = s.mode === 'play' ? 'paused' : s.mode === 'paused' ? 'play' : s.mode;
  if (k === 'm') audio.toggleMute();
  if (k === 't') s.theme = (s.theme + 1) % 3; // time of day
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointermove', (e) => {
  mouse = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
});
canvas.addEventListener('pointerdown', (e) => {
  pointerDown = true;
  mouse = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
  if (s.mode !== 'play') startFlight();
});
window.addEventListener('pointerup', () => { pointerDown = false; });
canvas.addEventListener('pointerleave', () => { mouse = null; });

function readInput() {
  let roll = 0, pitch = 0, throttleDelta = 0;
  if (keys.has('arrowleft') || keys.has('a')) roll -= 1;
  if (keys.has('arrowright') || keys.has('d')) roll += 1;
  if (keys.has('arrowup') || keys.has('w')) pitch += 1;
  if (keys.has('arrowdown') || keys.has('s')) pitch -= 1;
  if (keys.has('shift')) throttleDelta += 1;
  if (keys.has('control')) throttleDelta -= 1;
  if (roll === 0 && pitch === 0 && mouse && s.mode === 'play') {
    roll = Math.max(-1, Math.min(1, (mouse.x - 0.5) * 2.6));
    pitch = Math.max(-1, Math.min(1, (0.46 - mouse.y) * 2.6));
  }
  return { roll, pitch, throttleDelta, boost: keys.has(' ') || pointerDown };
}

// ---------- synthesised audio ----------
const audio = (() => {
  let ac = null, engineOsc = null, engineGain = null, windGain = null, muted = false;
  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    // engine: two detuned saws through a lowpass, pitch follows throttle
    engineOsc = ac.createOscillator(); engineOsc.type = 'sawtooth';
    const sub = ac.createOscillator(); sub.type = 'square';
    const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ac.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(filter); sub.connect(filter); filter.connect(engineGain);
    engineGain.connect(ac.destination);
    engineOsc.start(); sub.start();
    engineOsc._sub = sub; engineOsc._filter = filter;
    // wind: looped filtered noise, level follows airspeed
    const len = ac.sampleRate * 2;
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.04 * white) / 1.04; data[i] = last * 3.2; }
    const noise = ac.createBufferSource(); noise.buffer = buffer; noise.loop = true;
    const band = ac.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 700; band.Q.value = 0.6;
    windGain = ac.createGain(); windGain.gain.value = 0;
    noise.connect(band); band.connect(windGain); windGain.connect(ac.destination);
    noise.start();
  }
  function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
    if (!ac || muted) return;
    const t = ac.currentTime + when;
    const osc = ac.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  return {
    start,
    toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; if (windGain) windGain.gain.value = 0; },
    update() {
      if (!ac || muted) return;
      const flying = s.mode === 'play';
      const rpm = 55 + s.throttle * 85 + (s.speed - 100) * 0.22;
      engineOsc.frequency.setTargetAtTime(rpm, ac.currentTime, 0.08);
      engineOsc._sub.frequency.setTargetAtTime(rpm / 2, ac.currentTime, 0.08);
      engineOsc._filter.frequency.setTargetAtTime(300 + s.throttle * 650, ac.currentTime, 0.1);
      engineGain.gain.setTargetAtTime(flying ? 0.055 : 0.0, ac.currentTime, 0.15);
      windGain.gain.setTargetAtTime(flying ? Math.max(0, (s.speed - 80)) * 0.00045 : 0, ac.currentTime, 0.2);
    },
    event(name) {
      if (name === 'ring') { tone(880, 0.35, 'sine', 0.18); tone(1318, 0.5, 'sine', 0.14, 0.09); tone(1760, 0.6, 'triangle', 0.10, 0.18); }
      if (name === 'miss') tone(330, 0.4, 'triangle', 0.12, 0, 220);
      if (name === 'hit') { tone(90, 0.5, 'sawtooth', 0.22, 0, 45); tone(1400, 0.18, 'square', 0.05); }
      if (name === 'landed') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, i * 0.14));
      if (name === 'over') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.14, i * 0.2));
    },
  };
})();

// ---------- main loop (fixed-step flight, free-running render) ----------
let last = performance.now();
let acc = 0;
const STEP = 1 / 120;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (shot) { drawScene(ctx, W, H, s); return; } // staged scene holds still
  acc += dt;
  const input = readInput();
  while (acc >= STEP) {
    const event = world.step(STEP, input);
    if (event) {
      audio.event(event);
      status.textContent = s.message;
    }
    acc -= STEP;
  }
  audio.update();
  drawScene(ctx, W, H, s);
}
requestAnimationFrame(frame);
