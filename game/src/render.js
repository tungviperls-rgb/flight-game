// Vale Courier: Ring Run — all drawing. One renderer for the browser canvas
// and for the staged screenshot scenes, so a screenshot is the game itself.
// Text is a small stroke font drawn with lines: it stays crisp at HUD sizes
// and needs no font file, which keeps the game fully offline.

import { COURSE_RINGS, RUNWAY_AT, hash, ringAt, terrainHeight, valleyCentre } from './world.js';

// ---- stroke font: glyphs on a 4x6 grid, strokes separated by ';' ----
const GLYPH = {
  A: '0,6 2,0 4,6;1,4 3,4', B: '0,0 0,6;0,0 3,0 4,1.5 3,3 0,3;3,3 4,4.5 3,6 0,6',
  C: '4,1 2.5,0 1,0 0,1.5 0,4.5 1,6 2.5,6 4,5', D: '0,0 0,6;0,0 2.5,0 4,2 4,4 2.5,6 0,6',
  E: '4,0 0,0 0,6 4,6;0,3 3,3', F: '4,0 0,0 0,6;0,3 3,3',
  G: '4,1 2.5,0 1,0 0,1.5 0,4.5 1,6 3,6 4,4.5 4,3.4 2.4,3.4',
  H: '0,0 0,6;4,0 4,6;0,3 4,3', I: '2,0 2,6;0.8,0 3.2,0;0.8,6 3.2,6',
  J: '4,0 4,4.5 3,6 1,6 0,5', K: '0,0 0,6;4,0 0.4,3.2;1.2,2.6 4,6',
  L: '0,0 0,6 4,6', M: '0,6 0,0 2,3 4,0 4,6', N: '0,6 0,0 4,6 4,0',
  O: '1,0 3,0 4,1.5 4,4.5 3,6 1,6 0,4.5 0,1.5 1,0',
  P: '0,6 0,0 3,0 4,1.5 3,3 0,3', Q: '1,0 3,0 4,1.5 4,4.5 3,6 1,6 0,4.5 0,1.5 1,0;2.6,4.2 4.2,6.2',
  R: '0,6 0,0 3,0 4,1.5 3,3 0,3;2,3 4,6',
  S: '4,1 3,0 1,0 0,1.2 1,2.8 3,3.4 4,4.6 3,6 1,6 0,5',
  T: '0,0 4,0;2,0 2,6', U: '0,0 0,4.5 1,6 3,6 4,4.5 4,0',
  V: '0,0 2,6 4,0', W: '0,0 1,6 2,2.5 3,6 4,0', X: '0,0 4,6;4,0 0,6',
  Y: '0,0 2,2.6 4,0;2,2.6 2,6', Z: '0,0 4,0 0,6 4,6',
  0: '1,0 3,0 4,1.5 4,4.5 3,6 1,6 0,4.5 0,1.5 1,0;0.8,4.8 3.2,1.2',
  1: '1.2,1.2 2.4,0 2.4,6;0.8,6 3.6,6', 2: '0,1.2 1,0 3,0 4,1.4 0,6 4,6',
  3: '0,1 1.2,0 3,0 4,1.5 3,3 1.6,3;3,3 4,4.5 3,6 1,6 0,5',
  4: '3,6 3,0 0,4.2 4.2,4.2', 5: '4,0 0.4,0 0.4,2.8 3,2.6 4,4 3,6 1,6 0,5',
  6: '4,1 2.6,0 1,1 0,3 0,4.8 1,6 3,6 4,4.8 3.4,3.4 1.4,3.2 0,4',
  7: '0,0 4,0 1.8,6', 8: '1.2,0 2.8,0 3.6,1.4 2,3 0.6,1.6 1.2,0;2,3 3.8,4.4 3,6 1,6 0.2,4.4 2,3',
  9: '0,5 1.4,6 3,5 4,3 4,1.2 3,0 1,0 0,1.2 0.6,2.6 2.6,2.8 4,2',
  ' ': '', '.': '2,5.8 2,6', ',': '2.4,5.4 1.8,6.4', ':': '2,1.4 2,1.8;2,4.4 2,4.8',
  '-': '0.6,3 3.4,3', '+': '2,1 2,5;0.6,3 3.4,3', '/': '3.6,0 0.4,6',
  '%': '0.4,0.6 1.6,0.6 1.6,2 0.4,2 0.4,0.6;3.8,0 0.2,6;2.4,4 3.6,4 3.6,5.4 2.4,5.4 2.4,4',
  '!': '2,0 2,4.2;2,5.6 2,6', '?': '0.4,1.2 1.4,0 3,0 4,1.4 2,3 2,4.2;2,5.6 2,6',
  "'": '2,0 1.8,1.4', '(': '3,0 1.4,1.5 1.4,4.5 3,6', ')': '1,0 2.6,1.5 2.6,4.5 1,6',
  '<': '3.6,0.6 0.6,3 3.6,5.4', '>': '0.4,0.6 3.4,3 0.4,5.4',
  '=': '0.6,2.2 3.4,2.2;0.6,3.8 3.4,3.8', '*': '2,0.6 2,5.4;0.4,1.6 3.6,4.4;3.6,1.6 0.4,4.4',
  '#': '1.4,0 1,6;3.2,0 2.8,6;0.2,2 4,2;0,4.2 3.8,4.2',
};

export function textWidth(str, size) { return String(str).length * size * 0.72; }

export function drawText(ctx, str, x, y, size, color, align = 'left', weight = 0.16) {
  const s = String(str).toUpperCase();
  const w = textWidth(s, size);
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, size * weight);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const ch of s) {
    const glyph = GLYPH[ch];
    if (glyph) {
      for (const stroke of glyph.split(';')) {
        const pts = stroke.trim().split(/\s+/).map((p) => p.split(',').map(Number));
        ctx.beginPath();
        pts.forEach(([gx, gy], i) => {
          const px = cx + (gx / 4) * size * 0.60;
          const py = y + (gy / 6) * size;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
    }
    cx += size * 0.72;
  }
  return w;
}

// ---- colour helpers ----
function rgb(hex) {
  if (hex[0] !== '#') return hex.match(/\d+/g).slice(0, 3).map(Number);
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}

const THEMES = [
  { // golden morning: low sun from the right, long warm shadows
    skyTop: '#2a63c8', skyMid: '#74bdf0', skyLow: '#ffe9b8', sun: '#fff3c4', sunX: 0.80, sunY: 0.15,
    far: '#7d9cc4', near: '#4d7296', fog: '#d8eaf4', cloud: '#ffffff', cloudShade: '#c9dff2',
    sunTint: '#ffdf9e', shadow: '#1d3a2a', rayAlpha: 0.10, warm: 0.10,
  },
  { // bright noon
    skyTop: '#1c78dc', skyMid: '#5db4f2', skyLow: '#dcf4ff', sun: '#ffffff', sunX: 0.18, sunY: 0.11,
    far: '#86aacd', near: '#527a9c', fog: '#d6ecfa', cloud: '#ffffff', cloudShade: '#d4e8f8',
    sunTint: '#ffffff', shadow: '#1d3a2a', rayAlpha: 0.05, warm: 0.03,
  },
  { // dusk: sun sitting on the ridge, everything rim-lit orange
    skyTop: '#241f5e', skyMid: '#7e4396', skyLow: '#ff8f4d', sun: '#ffd9a0', sunX: 0.52, sunY: 0.33,
    far: '#5d4a7d', near: '#3c3358', fog: '#cf9478', cloud: '#f9cdb4', cloudShade: '#96688e', tint: '#4a3560',
    sunTint: '#ffb37a', shadow: '#241a33', rayAlpha: 0.14, warm: 0.16,
  },
];

const FIELDS = ['#4da33a', '#79c24a', '#a5d84f', '#e3bc45', '#d18a35', '#3e9a5e', '#c9d64f', '#8a5a30', '#67b84e', '#e8d06a'];

export function drawScene(ctx, W, H, s) {
  const th = THEMES[s.theme % THEMES.length];
  const u = H / 720;
  const shakeX = s.shake > 0 ? Math.sin(s.time * 71) * 7 * s.shake * u : 0;
  const shakeY = s.shake > 0 ? Math.cos(s.time * 83) * 5 * s.shake * u : 0;
  const cx = W / 2 + shakeX;
  const horizon = H * 0.365 + s.pitch * H * 0.045 + shakeY;
  const focal = H * 0.82;
  const camAlt = s.alt + 30;

  // Project a world point: lateral x (valley units, 1 = 130 m), altitude, metres ahead.
  const proj = (x, alt, z) => [
    cx + ((x - s.x) * 130 * focal) / z,
    horizon + ((camAlt - alt) * focal) / z,
    focal / z,
  ];

  const poly = (pts, fill) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  };
  const circle = (x, y, r, fill) => {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.6, r), 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
  };
  const line = (x1, y1, x2, y2, color, w) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
  };

  // ---------- sky ----------
  const sky = ctx.createLinearGradient(0, 0, 0, horizon * 1.25);
  sky.addColorStop(0, th.skyTop); sky.addColorStop(0.55, th.skyMid); sky.addColorStop(1, th.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  // sun with halo rings and soft god-ray wedges fanning across the sky
  const sunX = W * th.sunX, sunY = H * th.sunY;
  for (let i = 0; i < 7; i++) {
    const a0 = (i / 7) * Math.PI * 2 + 0.35 + Math.sin(s.time * 0.05) * 0.03;
    const spread = 0.055 + hash(i * 13) * 0.05;
    const len = H * 1.35;
    ctx.globalAlpha = th.rayAlpha * (0.55 + hash(i * 7) * 0.7);
    poly([[sunX, sunY],
      [sunX + Math.cos(a0 - spread) * len, sunY + Math.sin(a0 - spread) * len],
      [sunX + Math.cos(a0 + spread) * len, sunY + Math.sin(a0 + spread) * len]], th.sunTint);
  }
  ctx.globalAlpha = 1;
  for (let i = 5; i >= 1; i--) {
    ctx.globalAlpha = 0.09;
    circle(sunX, sunY, H * 0.05 * i, th.sun);
  }
  ctx.globalAlpha = 1;
  circle(sunX, sunY, H * 0.048, th.sun);
  circle(sunX, sunY, H * 0.036, '#ffffff');

  // clouds: smaller, translucent puffs with a shaded belly and sunlit rim,
  // kept high so they never swallow the HUD or the course ahead
  for (let i = 0; i < 13; i++) {
    const seed = hash(i * 17 + 3);
    const drift = ((seed * 1.6 + s.dist * 0.000012 * (0.4 + seed)) % 1.35) - 0.18;
    const px = drift * W;
    const py = H * (0.045 + hash(i * 29) * 0.20);
    const sc = (0.34 + hash(i * 41) * 0.62) * u;
    const puffs = [[-52, 10, 26], [-24, -4, 36], [8, -12, 42], [40, -2, 32], [64, 10, 22], [2, 12, 38]];
    ctx.globalAlpha = 0.55;
    for (const [ox, oy, r] of puffs) circle(px + ox * sc, py + (oy + 13) * sc, r * sc, th.cloudShade);
    ctx.globalAlpha = 0.88;
    for (const [ox, oy, r] of puffs) circle(px + ox * sc, py + oy * sc, r * sc, th.cloud);
    ctx.globalAlpha = 0.35; // warm rim on the sun side
    const rimDir = th.sunX > 0.5 ? 1 : -1;
    for (const [ox, oy, r] of puffs) circle(px + (ox + rimDir * 9) * sc, py + (oy - 8) * sc, r * 0.55 * sc, th.sunTint);
    ctx.globalAlpha = 1;
  }

  // birds
  ctx.strokeStyle = 'rgba(30,40,60,0.75)'; ctx.lineWidth = 2.2 * u; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = ((hash(i * 53) + s.time * 0.006 * (1 + i * 0.1)) % 1.1) * W;
    const by = H * (0.14 + hash(i * 61) * 0.16) + Math.sin(s.time * 2 + i) * 4 * u;
    const flap = Math.sin(s.time * 9 + i * 1.7) * 5 * u;
    ctx.beginPath();
    ctx.moveTo(bx - 11 * u, by + flap); ctx.lineTo(bx, by); ctx.lineTo(bx + 11 * u, by + flap);
    ctx.stroke();
  }

  // distant ridge silhouettes with snow caps
  for (const [base, amp, col, snow] of [
    [horizon + 4 * u, H * 0.17, th.far, true],
    [horizon + 14 * u, H * 0.11, th.near, false],
  ]) {
    const pts = [[-40, base + 60 * u]];
    const peaks = [];
    for (let i = 0; i <= 24; i++) {
      const px = (i / 24) * (W + 80) - 40;
      const hgt = amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.93 + amp)) * (0.5 + hash(i * 7 + amp) * 0.7));
      pts.push([px, base - hgt]);
      if (i % 2 === 0) peaks.push([px, base - hgt]);
      pts.push([px + W / 48, base - hgt * 0.38]);
    }
    pts.push([W + 40, base + 60 * u]);
    poly(pts, col);
    if (snow) for (const [px, py] of peaks) {
      poly([[px - 17 * u, py + 22 * u], [px, py], [px + 17 * u, py + 22 * u], [px + 6 * u, py + 15 * u], [px, py + 21 * u], [px - 7 * u, py + 14 * u]], '#f4faff');
    }
  }

  // hot-air balloon, off to the left
  {
    const bx = W * 0.262 + Math.sin(s.time * 0.07) * 14 * u;
    const by = H * 0.215 + Math.sin(s.time * 0.16) * 9 * u;
    const r = 34 * u;
    const stripes = ['#e8452c', '#f6f0e2', '#f2a71b', '#f6f0e2', '#2e7fc2'];
    stripes.forEach((c, i) => {
      ctx.save(); ctx.translate(bx, by); ctx.scale(1 - Math.abs(i - 2) * 0.30, 1.18);
      circle((i - 2) * r * 0.42, 0, r * 0.62, c); ctx.restore();
    });
    line(bx - 12 * u, by + r * 1.05, bx - 8 * u, by + r * 1.5, '#5a4632', 2 * u);
    line(bx + 12 * u, by + r * 1.05, bx + 8 * u, by + r * 1.5, '#5a4632', 2 * u);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(bx - 11 * u, by + r * 1.5, 22 * u, 15 * u);
  }

  // ---------- terrain slices, far to near ----------
  const SLICES = 46, Z_NEAR = 120, Z_FAR = 2800;
  const zs = [];
  for (let i = 0; i <= SLICES; i++) zs.push(Z_NEAR * Math.pow(Z_FAR / Z_NEAR, i / SLICES));
  const COLS = 64, X0 = -5.2, X1 = 5.2;
  for (let i = SLICES - 1; i >= 0; i--) {
    const zFar = zs[i + 1], zNear = zs[i];
    const dFar = s.dist + zFar, dNear = s.dist + zNear;
    const fog = Math.min(0.82, Math.pow(zFar / Z_FAR, 1.6) * 0.9);
    for (let c = 0; c < COLS; c++) {
      const xa = X0 + ((X1 - X0) * c) / COLS;
      const xb = X0 + ((X1 - X0) * (c + 1)) / COLS;
      const xm = (xa + xb) / 2, dm = (dFar + dNear) / 2;
      const centre = valleyCentre(dm);
      const hgt = terrainHeight(xm, dm);
      const riverOff = Math.abs(xm - centre);
      let col;
      if (riverOff < 0.17) {
        // river: deep centre, pale shallows, sun glints that shimmer as you pass
        const glint = hash(Math.floor(dm / 46) * 3 + c * 7 + Math.floor(s.time * 2.2));
        col = riverOff < 0.07 ? '#1f7fc4' : '#3aa8dc';
        if (glint > 0.86) col = '#c9f2ff';
        else if (glint > 0.74) col = '#7fd4f2';
      } else if (riverOff < 0.225) {
        col = '#e2cf9e'; // sandy bank
      } else if (Math.abs(xm - (centre + 0.44)) < 0.075) {
        // valley road with a dashed centreline
        col = Math.abs(xm - (centre + 0.44)) < 0.018 && Math.floor(dm / 42) % 2 === 0 ? '#f2ecd8' : '#7e776b';
      } else if (hgt > 240) {
        // high ridge: rock strata bands by altitude, snow only on the tops
        const band = Math.floor(hgt / 34) % 3;
        const mosaic = hash(Math.floor(dm / 260) * 13 + Math.floor((xm + 4) * 2.1) * 3);
        col = hgt > 300 && mosaic > 0.45 ? '#f2f8fd'
          : band === 0 ? '#71879b' : band === 1 ? '#637b8a' : '#55755f';
      } else if (hgt > 70) {
        const mosaic = hash(Math.floor(dm / 230) * 7 + Math.floor((xm + 4) * 2.3) * 5);
        col = mosaic > 0.84 ? '#6d8091' : mosaic > 0.38 ? '#3d7c45' : '#2c6b3c';
      } else if (hgt > 34) col = hash(Math.floor(dm / 210) * 3 + Math.floor((xm + 4) * 2)) > 0.5 ? '#4c8a4a' : '#57a848';
      else {
        const town = dm % 3600 > 2400 && dm % 3600 < 3400;
        if (town && Math.abs(xm - centre) > 0.34 && Math.abs(xm - centre) < 1.65) {
          // town ground: streets on a grid, gardens between; lamplit at dusk
          const street = Math.floor(dm / 150) % 2 === 0 || Math.floor((xm + 4) * 3.4) % 2 === 0;
          col = street ? (s.theme === 2 ? '#8a7a72' : '#9aa3a8') : '#6fae56';
        } else {
          const patch = hash(Math.floor(dm / 125) * 31 + Math.floor((xm + 4) * 3.0) * 7);
          col = FIELDS[Math.floor(patch * FIELDS.length) % FIELDS.length];
          if (patch > 0.9) col = '#2f6e3e'; // copse
          // crop rows in the near fields: alternating light/dark furrows
          if (zFar < 900 && Math.floor(dm / 26) % 2 === 0) col = mix(col, '#000000', 0.13);
        }
      }
      // directional sun: slopes facing the sun lift warm, away-slopes fall
      // into cool shadow — this is what gives the valley its relief
      const slope = (terrainHeight(xb, dm) - terrainHeight(xa, dm)) / 40;
      const sunSide = th.sunX > 0.5 ? 1 : -1;
      const lit = Math.max(-1, Math.min(1, slope * sunSide * -1));
      col = lit > 0 ? mix(col, th.sunTint, lit * 0.30) : mix(col, '#16324a', -lit * 0.34);
      // per-cell shade jitter breaks the slices into a patchwork, not stripes
      const jitter = hash(Math.floor(dm / 130) * 17 + Math.floor((xm + 4) * 3.1) * 11);
      col = mix(col, jitter > 0.5 ? '#ffffff' : '#000000', Math.abs(jitter - 0.5) * 0.16);
      const p1 = proj(xa, terrainHeight(xa, dFar), zFar);
      const p2 = proj(xb, terrainHeight(xb, dFar), zFar);
      const p3 = proj(xb, terrainHeight(xb, dNear), zNear);
      const p4 = proj(xa, terrainHeight(xa, dNear), zNear);
      let cell = mix(col, th.fog, fog);
      if (th.tint) cell = mix(cell, th.tint, 0.22);
      poly([[p1[0], p1[1]], [p2[0], p2[1]], [p3[0], p3[1]], [p4[0], p4[1]]], cell);
    }
  }

  // ---------- ground objects, far to near ----------
  const segLen = 78;
  const firstSeg = Math.floor((s.dist + 90) / segLen);
  const lastSeg = Math.floor((s.dist + 2500) / segLen);
  for (let seg = lastSeg; seg >= firstSeg; seg--) {
    const d = seg * segLen;
    const z = d - s.dist;
    if (z < 70) continue;
    const centre = valleyCentre(d);
    const town = d % 3600 > 2400 && d % 3600 < 3400;
    const fog = Math.min(0.75, Math.pow(z / 2800, 1.5));
    const tint = (col) => mix(col, th.fog, fog);
    for (let k = 0; k < 3; k++) {
      const h1 = hash(seg * 101 + k * 37);
      const side = h1 > 0.5 ? 1 : -1;
      const x = centre + side * (0.55 + hash(seg * 57 + k * 13) * 1.7);
      const groundAlt = terrainHeight(x, d);
      const [px, py, sc] = proj(x, groundAlt, z);
      if (px < -160 || px > W + 160 || py > H + 80 || sc > 1.45) continue;
      const kind = hash(seg * 71 + k * 19);
      // cast shadow: a soft slab thrown away from the sun, grounds every object
      {
        const shDir = th.sunX > 0.5 ? -1 : 1;
        const shLen = (town ? 64 : 40) * sc;
        ctx.globalAlpha = 0.20;
        poly([[px - 16 * sc, py], [px + 16 * sc, py],
          [px + 16 * sc + shDir * shLen, py + 9 * sc],
          [px - 16 * sc + shDir * shLen, py + 9 * sc]], th.shadow);
        ctx.globalAlpha = 1;
      }
      if (town && Math.abs(x - centre) < 1.7 && kind > 0.93 && k === 0) {
        // church: nave, tall spire, clock face, warm windows
        const bw = 40 * sc, bh = 52 * sc;
        poly([[px - bw, py - bh], [px, py - bh - 16 * sc], [px + bw, py - bh], [px + bw, py], [px - bw, py]], tint('#e8dcc2'));
        poly([[px - bw * 1.08, py - bh], [px, py - bh - 24 * sc], [px + bw * 1.08, py - bh]], tint('#5d4a42'));
        const tw = 17 * sc, thgt = 128 * sc;
        ctx.fillStyle = tint('#d9c8a8'); ctx.fillRect(px - tw / 2, py - thgt, tw, thgt);
        poly([[px - tw * 0.72, py - thgt], [px, py - thgt - 58 * sc], [px + tw * 0.72, py - thgt]], tint('#3c5a6e'));
        circle(px, py - thgt - 62 * sc, Math.max(1.4, 3.6 * sc), '#ffd23e');
        circle(px, py - thgt + 22 * sc, Math.max(2, 8.5 * sc), '#fff8e8');
        line(px, py - thgt + 22 * sc, px, py - thgt + 15 * sc, '#274b63', Math.max(1, 2 * sc));
        line(px, py - thgt + 22 * sc, px + 5 * sc, py - thgt + 24 * sc, '#274b63', Math.max(1, 2 * sc));
        ctx.fillStyle = s.theme === 2 ? '#ffd97a' : '#9fd8f2';
        for (const wx of [-0.62, -0.3, 0.3, 0.62]) ctx.fillRect(px + wx * bw - 3 * sc, py - bh * 0.66, 6 * sc, 15 * sc);
      } else if (town && Math.abs(x - centre) < 1.7 && kind > 0.86 && k === 1) {
        // water tower on stilts at the town edge
        const thgt = 104 * sc;
        for (const lx of [-16, 16]) line(px + lx * sc, py, px + lx * 0.45 * sc, py - thgt, tint('#7a6a58'), Math.max(1.2, 3.4 * sc));
        line(px - 15 * sc, py - thgt * 0.45, px + 15 * sc, py - thgt * 0.7, tint('#7a6a58'), Math.max(1, 2.2 * sc));
        line(px + 15 * sc, py - thgt * 0.45, px - 15 * sc, py - thgt * 0.7, tint('#7a6a58'), Math.max(1, 2.2 * sc));
        ctx.fillStyle = tint('#9fb4c4'); ctx.fillRect(px - 24 * sc, py - thgt - 30 * sc, 48 * sc, 32 * sc);
        poly([[px - 27 * sc, py - thgt - 30 * sc], [px, py - thgt - 50 * sc], [px + 27 * sc, py - thgt - 30 * sc]], tint('#b8574d'));
        drawText(ctx, 'VALE', px, py - thgt - 24 * sc, Math.max(7, 13 * sc), '#274b63', 'center', 0.2);
      } else if (town && Math.abs(x - centre) < 1.7) {
        // city block: front + side faces, lit windows, rooftop clutter
        if (z < 300) continue; // never let a near block swallow the frame
        const bw = (30 + kind * 30) * sc, bh = (58 + hash(seg + k) * 104) * sc;
        const wall = ['#c96f4a', '#d9c8a8', '#9fb4c4', '#b8574d', '#e3d7bd'][Math.floor(kind * 5) % 5];
        poly([[px, py - bh], [px + bw, py - bh - bw * 0.24], [px + bw, py - bw * 0.24], [px, py]], tint(mix(wall, '#000000', 0.18)));
        poly([[px - bw, py - bh + bw * 0.2], [px, py - bh], [px, py], [px - bw, py + bw * 0.2]], tint(wall));
        poly([[px - bw, py - bh + bw * 0.2], [px, py - bh], [px + bw, py - bh - bw * 0.24], [px, py - bh - bw * 0.44]], tint('#5d4a42'));
        if (sc > 0.16) {
          const rows = Math.min(7, Math.floor(bh / (15 * sc))), cols = 3;
          for (let r = 0; r < rows; r++) for (let cc = 0; cc < cols; cc++) {
            if (hash(seg * 9 + r * 3 + cc + k) > 0.42) {
              ctx.fillStyle = s.theme === 2 ? '#ffd97a' : '#cfeaf7';
              ctx.fillRect(px - bw + 5 * sc + cc * bw * 0.3, py - bh + 8 * sc + r * 15 * sc, 6 * sc, 8 * sc);
            }
          }
          // rooftop water tank / AC box and a striped shop awning at street level
          if (hash(seg * 5 + k) > 0.5) {
            ctx.fillStyle = tint('#8a6a4a');
            ctx.fillRect(px - bw * 0.34, py - bh - bw * 0.30, bw * 0.30, bw * 0.26);
            poly([[px - bw * 0.38, py - bh - bw * 0.30], [px - bw * 0.19, py - bh - bw * 0.46],
              [px, py - bh - bw * 0.30]], tint('#6b4a30'));
          }
          const awn = ['#d63a2a', '#2e7fc2', '#3e8f3f'][Math.floor(kind * 9) % 3];
          for (let aIdx = 0; aIdx < 4; aIdx++) {
            ctx.fillStyle = tint(aIdx % 2 ? '#f6ead2' : awn);
            ctx.fillRect(px - bw + aIdx * bw * 0.25, py - 17 * sc, bw * 0.25, 6 * sc);
          }
        }
      } else if (kind < 0.16) {
        // farmhouse / barn
        const bw = 34 * sc, bh = 24 * sc;
        const wall = kind < 0.07 ? '#b23a2e' : '#f2e6cc';
        ctx.fillStyle = tint(wall); ctx.fillRect(px - bw / 2, py - bh, bw, bh);
        poly([[px - bw * 0.62, py - bh], [px, py - bh - 17 * sc], [px + bw * 0.62, py - bh]], tint('#7a4632'));
        ctx.fillStyle = '#ffd97a';
        ctx.fillRect(px - bw * 0.3, py - bh * 0.72, 7 * sc, 8 * sc);
        ctx.fillRect(px + bw * 0.14, py - bh * 0.72, 7 * sc, 8 * sc);
        ctx.fillStyle = tint('#5a3d28'); ctx.fillRect(px - 4 * sc, py - bh * 0.5, 8 * sc, bh * 0.5);
      } else if (kind < 0.20 && k === 0) {
        // windmill
        const thgt = 74 * sc;
        poly([[px - 13 * sc, py], [px - 6 * sc, py - thgt], [px + 6 * sc, py - thgt], [px + 13 * sc, py]], tint('#e8dcc2'));
        poly([[px - 9 * sc, py - thgt], [px, py - thgt - 14 * sc], [px + 9 * sc, py - thgt]], tint('#8a4a34'));
        const hubY = py - thgt + 4 * sc;
        for (let bIdx = 0; bIdx < 4; bIdx++) {
          const ang = s.time * 0.9 + bIdx * Math.PI / 2 + seg;
          line(px, hubY, px + Math.cos(ang) * 40 * sc, hubY + Math.sin(ang) * 40 * sc, tint('#f6efdc'), Math.max(1, 5 * sc));
        }
        circle(px, hubY, Math.max(1.4, 4 * sc), '#6b4a30');
      } else {
        // pine / round tree
        const thgt = (34 + kind * 34) * sc;
        ctx.fillStyle = tint('#6b4a30'); ctx.fillRect(px - 2.4 * sc, py - thgt * 0.24, 4.8 * sc, thgt * 0.24);
        if (kind > 0.62) {
          circle(px, py - thgt * 0.62, thgt * 0.34, tint('#3e8f3f'));
          circle(px - thgt * 0.22, py - thgt * 0.45, thgt * 0.24, tint('#57a848'));
          circle(px + thgt * 0.22, py - thgt * 0.45, thgt * 0.24, tint('#2f7d3a'));
        } else {
          for (let t = 0; t < 3; t++) {
            const wdt = thgt * (0.42 - t * 0.1), yb = py - thgt * (0.18 + t * 0.26);
            poly([[px - wdt, yb], [px, yb - thgt * 0.42], [px + wdt, yb]], tint(t === 1 ? '#2f7d46' : '#256b3c'));
          }
        }
      }
    }
  }

  // ---------- landmarks: bridges, ridge turbines, road traffic, hay bales ----------
  for (let seg = lastSeg; seg >= firstSeg; seg--) {
    const d = seg * segLen;
    const z = d - s.dist;
    if (z < 90) continue;
    const centre = valleyCentre(d);
    const fog = Math.min(0.75, Math.pow(z / 2800, 1.5));
    const tint = (col) => mix(col, th.fog, fog);

    // arched stone bridge where the road crosses the river, every ~1.4 km
    if (seg % 18 === 9) {
      const [lx, ly, lsc] = proj(centre - 0.34, 4, z);
      const [rx2, ry2] = proj(centre + 0.58, 4, z);
      const deckY = Math.min(ly, ry2) - 26 * lsc;
      ctx.globalAlpha = 0.22;
      poly([[lx, ly + 6 * lsc], [rx2, ry2 + 6 * lsc], [rx2, ry2 + 16 * lsc], [lx, ly + 16 * lsc]], th.shadow);
      ctx.globalAlpha = 1;
      poly([[lx, ly], [lx, deckY], [rx2, deckY], [rx2, ry2]], tint('#b8a888'));
      // arch cut-outs read as dark river showing through
      for (const t of [0.24, 0.5, 0.76]) {
        const ax = lx + (rx2 - lx) * t, ay = ly + (ry2 - ly) * t;
        ctx.save(); ctx.translate(ax, ay); ctx.scale(1, 0.72);
        circle(0, 0, Math.max(2, 17 * lsc), tint('#1f6f9e')); ctx.restore();
      }
      line(lx, deckY, rx2, deckY, tint('#8a7a5e'), Math.max(1.4, 5 * lsc));
      for (let pIdx = 0; pIdx <= 6; pIdx++) { // balustrade posts + lamps
        const t = pIdx / 6, ax = lx + (rx2 - lx) * t;
        line(ax, deckY, ax, deckY - 11 * lsc, tint('#8a7a5e'), Math.max(1, 2.6 * lsc));
        if (pIdx % 2 === 0) circle(ax, deckY - 14 * lsc, Math.max(1.2, 3.4 * lsc), s.theme === 2 ? '#ffd97a' : '#f6efdc');
      }
    }

    // wind turbines turning on the ridge crests
    if (seg % 11 === 4) {
      for (const side of [-1, 1]) {
        if (hash(seg * 3 + side) < 0.35) continue;
        const tx = centre + side * (2.95 + hash(seg + side * 7) * 0.55);
        const [px, py, sc] = proj(tx, terrainHeight(tx, d), z);
        if (px < -80 || px > W + 80 || sc > 1.2) continue;
        const mastH = 84 * sc;
        line(px, py, px, py - mastH, tint('#eef2f4'), Math.max(1.2, 4.4 * sc));
        const hubY = py - mastH;
        for (let b = 0; b < 3; b++) {
          const ang = s.time * 1.5 + (b * Math.PI * 2) / 3 + seg;
          line(px, hubY, px + Math.cos(ang) * 33 * sc, hubY + Math.sin(ang) * 33 * sc,
            tint('#f8fbfc'), Math.max(1, 4 * sc));
        }
        circle(px, hubY, Math.max(1.2, 4.6 * sc), tint('#d8e2e8'));
        if (Math.floor(s.time * 1.3 + seg) % 2 === 0) circle(px, hubY - 8 * sc, Math.max(1.2, 3 * sc), '#ff5147');
      }
    }

    // cars running the valley road, headlights on at dusk
    if (seg % 3 === 0) {
      const carD = d + ((s.time * 26 + hash(seg * 31) * 220) % 234);
      const cz = carD - s.dist;
      if (cz > 90 && cz < 2400) {
        const cxRoad = valleyCentre(carD) + 0.44 + (hash(seg * 17) > 0.5 ? 0.022 : -0.022);
        const [px, py, sc] = proj(cxRoad, 3, cz);
        if (px > -40 && px < W + 40 && sc < 1.3) {
          const carCol = ['#d63a2a', '#2e7fc2', '#f2f2f2', '#f2a71b', '#3e8f3f'][seg % 5];
          ctx.fillStyle = tint(carCol);
          ctx.fillRect(px - 9 * sc, py - 9 * sc, 18 * sc, 8 * sc);
          ctx.fillStyle = tint('#274b63');
          ctx.fillRect(px - 5.5 * sc, py - 13 * sc, 11 * sc, 5 * sc);
          if (s.theme === 2) {
            ctx.globalAlpha = 0.5; circle(px, py - 4 * sc, 9 * sc, '#ffe9a8'); ctx.globalAlpha = 1;
          }
        }
      }
    }

    // round hay bales dotted through the near fields
    if (seg % 2 === 0 && hash(seg * 43) > 0.45) {
      const hx = centre + (hash(seg * 47) > 0.5 ? 1 : -1) * (0.85 + hash(seg * 53) * 0.8);
      const [px, py, sc] = proj(hx, terrainHeight(hx, d), z);
      if (px > -40 && px < W + 40 && sc < 1.2) {
        ctx.globalAlpha = 0.2;
        ctx.save(); ctx.translate(px + 10 * sc, py + 3 * sc); ctx.scale(1, 0.3);
        circle(0, 0, 13 * sc, th.shadow); ctx.restore(); ctx.globalAlpha = 1;
        circle(px, py - 8 * sc, 10 * sc, tint('#e3bc45'));
        ctx.beginPath(); ctx.arc(px, py - 8 * sc, 6.4 * sc, 0, Math.PI * 2);
        ctx.strokeStyle = tint('#b98f2e'); ctx.lineWidth = Math.max(1, 2 * sc); ctx.stroke();
        ctx.beginPath(); ctx.arc(px, py - 8 * sc, 3 * sc, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  // ---------- runway ----------
  const runwayZ = RUNWAY_AT - s.dist;
  if (runwayZ > -500 && runwayZ < 2800) {
    const rx = valleyCentre(RUNWAY_AT);
    const zA = Math.max(60, runwayZ - 60), zB = runwayZ + 720;
    const a = proj(rx - 0.42, 2, zA), b = proj(rx + 0.42, 2, zA);
    const c2 = proj(rx + 0.42, 2, zB), d2 = proj(rx - 0.42, 2, zB);
    poly([[a[0], a[1]], [b[0], b[1]], [c2[0], c2[1]], [d2[0], d2[1]]], '#2b2f36');
    line(a[0], a[1], d2[0], d2[1], '#f5f7f7', Math.max(1.6, a[2] * 3));
    line(b[0], b[1], c2[0], c2[1], '#f5f7f7', Math.max(1.6, a[2] * 3));
    // threshold stripes + centreline dashes + edge lights
    for (let i = 0; i < 6; i++) {
      const off = -0.24 + i * 0.096;
      const p1 = proj(rx + off, 3, zA + 26), p2 = proj(rx + off, 3, zA + 150);
      line(p1[0], p1[1], p2[0], p2[1], '#f5f7f7', Math.max(1.5, p1[2] * 3.2));
    }
    for (let z = zA + 210; z < zB - 40; z += 110) {
      const p1 = proj(rx, 3, z), p2 = proj(rx, 3, z + 55);
      line(p1[0], p1[1], p2[0], p2[1], '#ffffff', Math.max(1.2, p1[2] * 2.6));
    }
    for (let z = zA; z <= zB; z += 120) {
      for (const off of [-0.47, 0.47]) {
        const p = proj(rx + off, 4, z);
        ctx.globalAlpha = 0.35; circle(p[0], p[1], Math.max(2, p[2] * 7), '#ffb84d'); ctx.globalAlpha = 1;
        circle(p[0], p[1], Math.max(1.2, p[2] * 3), '#ffe1a0');
      }
    }
    const num = proj(rx, 3, zA + 190);
    if (num[2] > 0.12) drawText(ctx, '09', num[0], num[1], Math.min(54 * u, 90 * num[2]), '#ffffff', 'center', 0.2);
    // PAPI glidepath lights beside the threshold: two white, two red = on slope
    for (let i = 0; i < 4; i++) {
      const p = proj(rx - 0.58 - i * 0.055, 5, zA + 120);
      ctx.globalAlpha = 0.4; circle(p[0], p[1], Math.max(2.4, p[2] * 8), i < 2 ? '#ffffff' : '#ff3b30');
      ctx.globalAlpha = 1; circle(p[0], p[1], Math.max(1.4, p[2] * 3.6), i < 2 ? '#ffffff' : '#ff3b30');
    }
    // approach strobes marching in toward the threshold
    for (let i = 1; i <= 5; i++) {
      const p = proj(rx, 4, zA - i * 95);
      const on = Math.floor(s.time * 2.4 - i * 0.55) % 5 === 0;
      ctx.globalAlpha = on ? 0.85 : 0.18;
      circle(p[0], p[1], Math.max(1.6, p[2] * (on ? 6 : 3)), '#ffffff');
      ctx.globalAlpha = 1;
    }
    // hangar, control tower and windsock beside the strip
    {
      const [hx, hy, hsc] = proj(rx + 0.95, 2, runwayZ + 330);
      if (hsc < 1.6 && hx < W + 200) {
        ctx.globalAlpha = 0.2;
        poly([[hx - 70 * hsc, hy], [hx + 70 * hsc, hy], [hx + 40 * hsc, hy + 12 * hsc], [hx - 100 * hsc, hy + 12 * hsc]], th.shadow);
        ctx.globalAlpha = 1;
        poly([[hx - 66 * hsc, hy], [hx - 66 * hsc, hy - 34 * hsc], [hx - 30 * hsc, hy - 58 * hsc],
          [hx + 30 * hsc, hy - 58 * hsc], [hx + 66 * hsc, hy - 34 * hsc], [hx + 66 * hsc, hy]], '#7d94a6');
        poly([[hx - 46 * hsc, hy], [hx - 46 * hsc, hy - 30 * hsc], [hx - 22 * hsc, hy - 46 * hsc],
          [hx + 22 * hsc, hy - 46 * hsc], [hx + 46 * hsc, hy - 30 * hsc], [hx + 46 * hsc, hy]], '#5d7488');
        line(hx, hy - 46 * hsc, hx, hy, '#42586a', Math.max(1.2, 3 * hsc));
        drawText(ctx, 'VALE AIR', hx, hy - 66 * hsc, Math.max(8, 17 * hsc), '#fff3c4', 'center', 0.2);
      }
      const [tx, ty, tsc] = proj(rx - 0.92, 2, runwayZ + 470);
      if (tsc < 1.6 && tx > -200) {
        ctx.fillStyle = '#e8dcc2'; ctx.fillRect(tx - 13 * tsc, ty - 96 * tsc, 26 * tsc, 96 * tsc);
        ctx.fillStyle = '#274b63'; ctx.fillRect(tx - 21 * tsc, ty - 122 * tsc, 42 * tsc, 28 * tsc);
        ctx.fillStyle = '#9fd8f2'; ctx.fillRect(tx - 18 * tsc, ty - 118 * tsc, 36 * tsc, 15 * tsc);
        poly([[tx - 25 * tsc, ty - 122 * tsc], [tx, ty - 140 * tsc], [tx + 25 * tsc, ty - 122 * tsc]], '#b8574d');
        if (Math.floor(s.time * 1.3) % 2 === 0) circle(tx, ty - 144 * tsc, Math.max(1.6, 4 * tsc), '#30e05a');
        else circle(tx, ty - 144 * tsc, Math.max(1.6, 4 * tsc), '#ffffff');
      }
      const [wx, wy, wsc] = proj(rx + 0.66, 2, runwayZ + 60);
      if (wsc < 1.8) {
        line(wx, wy, wx, wy - 52 * wsc, '#eef2f4', Math.max(1.2, 3 * wsc));
        const flap = Math.sin(s.time * 6) * 4 * wsc;
        for (let i = 0; i < 4; i++) {
          const sx = wx + i * 13 * wsc, sy = wy - 52 * wsc + i * 2.4 * wsc + flap * (i / 3);
          poly([[sx, sy - (7 - i) * wsc], [sx + 13 * wsc, sy - (6 - i) * wsc],
            [sx + 13 * wsc, sy + (6 - i) * wsc], [sx, sy + (7 - i) * wsc]], i % 2 ? '#f6f0e2' : '#f2762e');
        }
      }
    }
  }

  // ---------- rings ahead (next three), far to near ----------
  for (let i = Math.min(COURSE_RINGS - 1, s.nextRing + 2); i >= s.nextRing; i--) {
    const ring = ringAt(i);
    const z = ring.dist - s.dist;
    if (z < 40 || z > 2800) continue;
    const [px, py, sc] = proj(ring.x, ring.alt, z);
    const r = ring.radius * sc;
    const isNext = i === s.nextRing;
    // light pillar dropping from the ring to the valley floor
    if (isNext) {
      const [, gy] = proj(ring.x, terrainHeight(ring.x, ring.dist), z);
      const pillar = ctx.createLinearGradient(0, py, 0, gy);
      pillar.addColorStop(0, 'rgba(255,210,62,0.34)');
      pillar.addColorStop(1, 'rgba(255,210,62,0)');
      ctx.fillStyle = pillar;
      ctx.fillRect(px - r * 0.16, py, r * 0.32, Math.max(0, gy - py));
      ctx.globalAlpha = 0.30;
      ctx.save(); ctx.translate(px, gy); ctx.scale(1, 0.24);
      circle(0, 0, r * 0.85, '#ffd23e'); ctx.restore(); ctx.globalAlpha = 1;
    }
    // breathing radial halo so the target ring reads from a kilometre out
    const pulse = 1 + Math.sin(s.time * 3.2) * 0.07;
    const halo = ctx.createRadialGradient(px, py, r * 0.55, px, py, r * 1.75 * pulse);
    halo.addColorStop(0, isNext ? 'rgba(255,196,40,0.42)' : 'rgba(255,210,62,0.16)');
    halo.addColorStop(0.62, 'rgba(255,180,0,0.13)');
    halo.addColorStop(1, 'rgba(255,180,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(px, py, r * 1.75 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = isNext ? 0.30 : 0.14;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = Math.max(3, r * 0.30); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.strokeStyle = isNext ? '#ffb400' : '#e8c96a'; ctx.lineWidth = Math.max(2.4, r * 0.13); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, r * 0.86, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = Math.max(1.2, r * 0.045); ctx.stroke();
    // rotating chevron ticks + number flag
    for (let t = 0; t < 8; t++) {
      const ang = s.time * (isNext ? 1.1 : 0.5) + (t * Math.PI) / 4;
      const x1 = px + Math.cos(ang) * r * 1.06, y1 = py + Math.sin(ang) * r * 1.06;
      const x2 = px + Math.cos(ang) * r * 1.24, y2 = py + Math.sin(ang) * r * 1.24;
      line(x1, y1, x2, y2, isNext ? '#ffdf6b' : '#d8bd76', Math.max(1.6, r * 0.07));
    }
    if (isNext && r > 26) {
      drawText(ctx, String(i + 1), px, py - r - 32 * u, 25 * u, '#fff7d6', 'center', 0.22);
    }
  }

  // dotted guide path: chevrons streaming from the nose toward the next ring
  if (s.mode === 'play' && s.nextRing < COURSE_RINGS) {
    const ring = ringAt(s.nextRing);
    const z = ring.dist - s.dist;
    if (z > 60 && z < 2800) {
      const [tx, ty] = proj(ring.x, ring.alt, z);
      const sx = cx, sy = H * 0.575;
      for (let i = 0; i < 7; i++) {
        const t = ((i / 7) + (s.time * 0.55) % (1 / 7)) % 1;
        const gx = sx + (tx - sx) * t;
        const gy = sy + (ty - sy) * t - Math.sin(t * Math.PI) * 26 * u;
        const gs = (5 + t * 9) * u;
        ctx.globalAlpha = 0.16 + t * 0.62;
        poly([[gx, gy - gs], [gx + gs * 0.85, gy + gs * 0.55], [gx, gy + gs * 0.12], [gx - gs * 0.85, gy + gs * 0.55]], '#ffd23e');
      }
      ctx.globalAlpha = 1;
    }
  }

  // low cloud puffs sliding past the wingtips
  for (let i = 0; i < 5; i++) {
    const cyc = ((s.dist * 0.0011 + hash(i * 97)) % 1);
    const z = 140 + cyc * 900;
    const side = i % 2 === 0 ? -1 : 1;
    const [px, py, sc] = proj(s.x + side * (1.9 + hash(i * 31) * 0.9), s.alt + 30 - hash(i * 43) * 70, z);
    ctx.globalAlpha = 0.13 * (1 - cyc * 0.5);
    for (const [ox, oy, r] of [[-52, 6, 26], [0, -10, 34], [54, 8, 28]]) {
      circle(px + ox * sc * 0.85, py + oy * sc * 0.85, r * sc * 0.85, th.cloud);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- the courier plane (chase view) ----------
  const planeX = cx + s.bank * W * 0.018;
  const planeY = H * 0.665 - s.pitch * H * 0.02 + Math.sin(s.time * 2.1) * 3 * u;
  // plane-shaped shadow racing over the fields, thrown away from the sun and
  // shrinking/fading with altitude — the oldest altitude cue there is
  {
    const shDir = th.sunX > 0.5 ? -1 : 1;
    const shScale = Math.max(0.42, 1 - s.alt / 900);
    ctx.globalAlpha = 0.30 * shScale;
    ctx.save();
    ctx.translate(planeX + shDir * (60 + s.alt * 0.22) * u, H * 0.895);
    ctx.rotate(s.bank * 0.30); ctx.scale(shScale, shScale * 0.30);
    const sw = W * 0.20;
    poly([[-sw, 20 * u], [-sw * 0.14, -8 * u], [sw * 0.14, -8 * u], [sw, 20 * u],
      [sw * 0.92, 42 * u], [-sw * 0.92, 42 * u]], th.shadow);
    poly([[-20 * u, -105 * u], [20 * u, -105 * u], [15 * u, 96 * u], [-15 * u, 96 * u]], th.shadow);
    poly([[-78 * u, 88 * u], [78 * u, 88 * u], [72 * u, 104 * u], [-72 * u, 104 * u]], th.shadow);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(planeX, planeY);
  ctx.rotate(s.bank * 0.46);
  const pw = W * 0.235; // half wingspan
  const pu = u;
  // exhaust smoke trail curling back and down past the tail
  for (let i = 0; i < 9; i++) {
    const t = (s.time * 1.7 + i / 9) % 1;
    ctx.globalAlpha = 0.34 * (1 - t) * (0.4 + s.throttle * 0.6);
    circle((-16 - t * 34 + Math.sin(t * 9 + i) * 7) * pu, (52 + t * 128) * pu,
      (6 + t * 30) * pu, s.theme === 2 ? '#e8c9b8' : '#ffffff');
  }
  ctx.globalAlpha = 1;
  // wingtip contrails when she is banked hard or boosting
  if (Math.abs(s.bank) > 0.24 || s.speed > 150) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const t = i / 8;
        ctx.globalAlpha = 0.30 * (1 - t);
        circle(side * (pw - t * 26 * pu), (34 + t * 96) * pu, (4 + t * 15) * pu, '#ffffff');
      }
    }
    ctx.globalAlpha = 1;
  }
  // main wing (behind fuselage): sun-side gradient, red, cream tips, roundels
  {
    const wingGrad = ctx.createLinearGradient(-pw, 0, pw, 0);
    const litSide = th.sunX > 0.5;
    wingGrad.addColorStop(0, litSide ? '#b02a1e' : '#f0563e');
    wingGrad.addColorStop(0.5, '#d63a2a');
    wingGrad.addColorStop(1, litSide ? '#f0563e' : '#b02a1e');
    poly([[-pw, 26 * pu], [-pw * 0.16, -6 * pu], [pw * 0.16, -6 * pu], [pw, 26 * pu], [pw * 0.94, 48 * pu], [-pw * 0.94, 48 * pu]], wingGrad);
    // leading-edge highlight + aileron hinge lines + rib stitching
    line(-pw, 26 * pu, -pw * 0.16, -6 * pu, 'rgba(255,220,190,0.85)', 3.4 * pu);
    line(pw * 0.16, -6 * pu, pw, 26 * pu, 'rgba(255,220,190,0.85)', 3.4 * pu);
    line(-pw * 0.94, 38 * pu, -pw * 0.30, 30 * pu, 'rgba(120,20,12,0.75)', 2.6 * pu);
    line(pw * 0.30, 30 * pu, pw * 0.94, 38 * pu, 'rgba(120,20,12,0.75)', 2.6 * pu);
    for (let i = 1; i <= 5; i++) {
      const fx = pw * (0.24 + i * 0.13);
      line(-fx, (2 + i * 4.4) * pu, -fx, (34 + i * 1.8) * pu, 'rgba(120,20,12,0.35)', 1.8 * pu);
      line(fx, (2 + i * 4.4) * pu, fx, (34 + i * 1.8) * pu, 'rgba(120,20,12,0.35)', 1.8 * pu);
    }
  }
  poly([[-pw, 26 * pu], [-pw * 0.78, 17 * pu], [-pw * 0.78, 44 * pu], [-pw * 0.94, 48 * pu]], '#f6ead2');
  poly([[pw, 26 * pu], [pw * 0.78, 17 * pu], [pw * 0.78, 44 * pu], [pw * 0.94, 48 * pu]], '#f6ead2');
  line(-pw * 0.94, 42 * pu, pw * 0.94, 42 * pu, '#a32418', 4 * pu);
  for (const sx of [-0.52, 0.52]) { // envelope emblems
    const ex = pw * sx, ey = 24 * pu;
    ctx.fillStyle = '#fff8e8'; ctx.fillRect(ex - 25 * pu, ey - 14 * pu, 50 * pu, 28 * pu);
    line(ex - 25 * pu, ey - 14 * pu, ex, ey + 4 * pu, '#d63a2a', 3.4 * pu);
    line(ex + 25 * pu, ey - 14 * pu, ex, ey + 4 * pu, '#d63a2a', 3.4 * pu);
    line(ex - 25 * pu, ey + 14 * pu, ex - 4 * pu, ey, '#d63a2a', 2.6 * pu);
    line(ex + 25 * pu, ey + 14 * pu, ex + 4 * pu, ey, '#d63a2a', 2.6 * pu);
  }
  // struts
  line(-pw * 0.55, 34 * pu, -20 * pu, 74 * pu, '#7a2a20', 5 * pu);
  line(pw * 0.55, 34 * pu, 20 * pu, 74 * pu, '#7a2a20', 5 * pu);
  // fixed landing gear with spatted wheels, tucked under the wing roots
  for (const side of [-1, 1]) {
    line(side * 30 * pu, 44 * pu, side * 66 * pu, 104 * pu, '#7a2a20', 6 * pu);
    line(side * 12 * pu, 58 * pu, side * 66 * pu, 104 * pu, '#7a2a20', 4.4 * pu);
    ctx.save(); ctx.translate(side * 68 * pu, 112 * pu); ctx.scale(0.52, 1);
    circle(0, 0, 19 * pu, '#22262c'); ctx.restore();
    ctx.save(); ctx.translate(side * 68 * pu, 108 * pu); ctx.scale(0.52, 1);
    circle(0, 0, 13 * pu, '#d63a2a'); ctx.restore();
    circle(side * 68 * pu, 112 * pu, 4.4 * pu, '#e8dcc2');
  }
  // fuselage: nose up-screen, tail toward viewer, shaded round its spine
  {
    const bodyGrad = ctx.createLinearGradient(-34 * pu, 0, 34 * pu, 0);
    const litSide = th.sunX > 0.5;
    bodyGrad.addColorStop(0, litSide ? '#c9b48f' : '#fffaf0');
    bodyGrad.addColorStop(0.5, '#f3e9d2');
    bodyGrad.addColorStop(1, litSide ? '#fffaf0' : '#c9b48f');
    poly([[-21 * pu, -118 * pu], [21 * pu, -118 * pu], [34 * pu, -30 * pu], [30 * pu, 66 * pu], [13 * pu, 104 * pu], [-13 * pu, 104 * pu], [-30 * pu, 66 * pu], [-34 * pu, -30 * pu]], bodyGrad);
  }
  poly([[-21 * pu, -118 * pu], [0, -128 * pu], [21 * pu, -118 * pu], [26 * pu, -74 * pu], [-26 * pu, -74 * pu]], '#d63a2a'); // cowling
  // cowling vents + exhaust stubs
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) line(side * 14 * pu, (-104 + i * 9) * pu, side * 23 * pu, (-100 + i * 9) * pu, 'rgba(90,16,10,0.8)', 2.6 * pu);
    line(side * 24 * pu, -72 * pu, side * 30 * pu, -56 * pu, '#4a3524', 5 * pu);
  }
  line(-29 * pu, 40 * pu, 29 * pu, 40 * pu, '#d63a2a', 9 * pu); // cheatline
  line(-27 * pu, 58 * pu, 27 * pu, 58 * pu, '#2e7fc2', 6 * pu);
  // canopy with sky glint + pilot silhouette
  ctx.save(); ctx.translate(0, -46 * pu); ctx.scale(0.62, 1);
  circle(0, 0, 34 * pu, '#274b63'); ctx.restore();
  ctx.save(); ctx.translate(-7 * pu, -58 * pu); ctx.scale(0.5, 1);
  circle(0, 0, 24 * pu, '#9fd8f2'); ctx.restore();
  circle(0, -40 * pu, 11 * pu, '#3a2c22'); // pilot head
  poly([[-13 * pu, -18 * pu], [13 * pu, -18 * pu], [9 * pu, -30 * pu], [-9 * pu, -30 * pu]], '#7a4a2a'); // shoulders
  // parcel crate strapped behind the canopy
  ctx.fillStyle = '#b9824e'; ctx.fillRect(-19 * pu, 6 * pu, 38 * pu, 30 * pu);
  line(-19 * pu, 6 * pu, 19 * pu, 36 * pu, '#7a5228', 3.4 * pu);
  line(19 * pu, 6 * pu, -19 * pu, 36 * pu, '#7a5228', 3.4 * pu);
  ctx.fillStyle = '#fff8e8'; ctx.fillRect(-9 * pu, 14 * pu, 18 * pu, 12 * pu);
  // tailplane + fin
  poly([[-86 * pu, 96 * pu], [-16 * pu, 82 * pu], [16 * pu, 82 * pu], [86 * pu, 96 * pu], [80 * pu, 112 * pu], [-80 * pu, 112 * pu]], '#d63a2a');
  poly([[-7 * pu, 108 * pu], [0, 52 * pu], [12 * pu, 66 * pu], [10 * pu, 108 * pu]], '#2e7fc2');
  drawText(ctx, 'VC', 1 * pu, 74 * pu, 17 * pu, '#ffffff', 'center', 0.2);
  // propeller: translucent blur disc, three ghost blades, yellow tip arc
  ctx.save(); ctx.translate(0, -126 * pu); ctx.scale(1, 0.30);
  const disc = ctx.createRadialGradient(0, 0, 8 * pu, 0, 0, 68 * pu);
  disc.addColorStop(0, 'rgba(238,244,248,0.05)');
  disc.addColorStop(0.8, 'rgba(238,244,248,0.16)');
  disc.addColorStop(1, 'rgba(255,210,62,0.38)');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(0, 0, 68 * pu, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const propAng = s.time * 38;
  for (let gIdx = 0; gIdx < 3; gIdx++) {
    const a = propAng + gIdx * 0.42;
    ctx.globalAlpha = 0.75 - gIdx * 0.24;
    line(Math.cos(a) * -70 * pu, -126 * pu + Math.sin(a) * -20 * pu,
         Math.cos(a) * 70 * pu, -126 * pu + Math.sin(a) * 20 * pu, '#4a3524', 7 * pu);
    circle(Math.cos(a) * 66 * pu, -126 * pu + Math.sin(a) * 19 * pu, 5 * pu, '#ffd23e');
    circle(Math.cos(a) * -66 * pu, -126 * pu + Math.sin(a) * -19 * pu, 5 * pu, '#ffd23e');
  }
  ctx.globalAlpha = 1;
  circle(0, -126 * pu, 10 * pu, '#8a8f96');
  circle(-3 * pu, -129 * pu, 4 * pu, '#e8edf0');
  // nav lights with halos, white tail strobe double-flashing
  const strobe = (s.time * 1.3) % 1 < 0.10 || ((s.time * 1.3) % 1 > 0.18 && (s.time * 1.3) % 1 < 0.26);
  ctx.globalAlpha = 0.42; circle(-pw, 34 * pu, 17 * pu, '#ff3b30'); circle(pw, 34 * pu, 17 * pu, '#30e05a'); ctx.globalAlpha = 1;
  circle(-pw, 34 * pu, 6.5 * pu, '#ff3b30'); circle(pw, 34 * pu, 6.5 * pu, '#30e05a');
  circle(-pw, 34 * pu, 2.6 * pu, '#ffd9d4'); circle(pw, 34 * pu, 2.6 * pu, '#d8ffd9');
  if (strobe) {
    ctx.globalAlpha = 0.55; circle(0, 112 * pu, 20 * pu, '#ffffff'); ctx.globalAlpha = 1;
    circle(0, 112 * pu, 6 * pu, '#ffffff');
  }
  ctx.restore();

  // speed streaks when fast / boosting
  if (s.speed > 138 && s.mode === 'play') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4 * u; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const ang = hash(i * 83) * Math.PI * 2;
      const r0 = H * (0.30 + hash(i * 89) * 0.22);
      const x1 = cx + Math.cos(ang) * r0 * 1.5, y1 = H * 0.52 + Math.sin(ang) * r0;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + Math.cos(ang) * 46 * u, y1 + Math.sin(ang) * 30 * u); ctx.stroke();
    }
  }

  if (s.flash > 0) {
    ctx.globalAlpha = s.flash * 0.20;
    ctx.fillStyle = '#ffe98a'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // photographic grade: warm wash from the sun side, gentle vignette
  {
    const wash = ctx.createLinearGradient(th.sunX > 0.5 ? W : 0, 0, th.sunX > 0.5 ? 0 : W, H);
    wash.addColorStop(0, th.sunTint); wash.addColorStop(0.55, 'rgba(0,0,0,0)');
    ctx.globalAlpha = th.warm; ctx.fillStyle = wash; ctx.fillRect(0, 0, W, H);
    const vig = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.42, W / 2, H * 0.52, H * 0.98);
    vig.addColorStop(0, 'rgba(6,14,24,0)'); vig.addColorStop(1, 'rgba(6,14,24,0.34)');
    ctx.globalAlpha = 1; ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  }

  if (s.mode !== 'title') drawHud(ctx, W, H, s, proj);
  if (s.mode === 'title') drawTitle(ctx, W, H, s);
  if (s.mode === 'paused') overlay(ctx, W, H, 'PAUSED', ['P OR CLICK TO KEEP FLYING']);
  if (s.mode === 'over') overlay(ctx, W, H, 'FLIGHT OVER', [s.message, `SCORE ${s.score}   RINGS ${s.rings}/${COURSE_RINGS}`, 'ENTER TO FLY AGAIN']);
  if (s.mode === 'landed') overlay(ctx, W, H, 'PARCEL DELIVERED!', [`SCORE ${s.score}   RINGS ${s.rings}/${COURSE_RINGS}`, `FUEL LEFT ${Math.max(0, Math.round(s.fuel))}%   HULL ${Math.max(0, Math.round(s.hull))}%`, 'ENTER TO FLY THE VALE AGAIN']);
}

// ---------- HUD ----------
function panel(ctx, x, y, w, h, u) {
  const r = 10 * u;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, 'rgba(24,48,66,0.86)');
  grad.addColorStop(1, 'rgba(8,22,34,0.88)');
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.60)'; ctx.lineWidth = 1.6 * u; ctx.stroke();
  // top glass sheen
  ctx.save(); ctx.clip();
  ctx.globalAlpha = 0.10; ctx.fillStyle = '#bfe9ff';
  ctx.fillRect(x, y, w, h * 0.34); ctx.globalAlpha = 1;
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, u) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.2 * u;
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.stroke();
}

function drawHud(ctx, W, H, s, proj) {
  const u = H / 720;
  const ink = '#eaf7ff', dim = '#9fd0e8', amber = '#ffd23e';

  // top-left: score / rings / fuel / hull
  panel(ctx, 18 * u, 16 * u, 252 * u, 140 * u, u);
  drawText(ctx, 'SCORE', 32 * u, 26 * u, 19 * u, dim);
  drawText(ctx, String(s.score).padStart(6, '0'), 258 * u, 24 * u, 27 * u, ink, 'right', 0.2);
  drawText(ctx, `RINGS ${s.rings}/${COURSE_RINGS}`, 32 * u, 58 * u, 20 * u, amber);
  for (let i = 0; i < COURSE_RINGS; i++) {
    ctx.beginPath(); ctx.arc((40 + i * 18.4) * u, 140 * u, 5.2 * u, 0, Math.PI * 2);
    ctx.strokeStyle = i < s.rings ? amber : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.4 * u; ctx.stroke();
  }
  drawText(ctx, 'FUEL', 32 * u, 86 * u, 16 * u, dim);
  bar(ctx, 92 * u, 88 * u, 164 * u, 11 * u, s.fuel / 100, s.fuel < 22 ? '#ff5147' : '#ffb400', u);
  drawText(ctx, 'HULL', 32 * u, 108 * u, 16 * u, dim);
  bar(ctx, 92 * u, 110 * u, 164 * u, 11 * u, s.hull / 100, s.hull < 30 ? '#ff5147' : '#3ed97a', u);

  // top-right: the three numbers a pilot lives by
  panel(ctx, W - 270 * u, 16 * u, 252 * u, 118 * u, u);
  const rows = [
    ['ALT', `${Math.round(s.alt * 3.28)} FT`],
    ['SPD', `${Math.round(s.speed)} KT`],
    ['HDG', `${String(Math.round(s.heading) % 360).padStart(3, '0')} DEG`],
  ];
  rows.forEach(([label, value], i) => {
    drawText(ctx, label, W - 256 * u, (26 + i * 38) * u, 20 * u, dim);
    drawText(ctx, value, W - 34 * u, (22 + i * 38) * u, 29 * u, i === 2 ? amber : ink, 'right', 0.2);
  });

  // compass tape, top centre
  const tapeW = 380 * u, tapeX = W / 2 - tapeW / 2, tapeY = 16 * u;
  panel(ctx, tapeX, tapeY, tapeW, 46 * u, u);
  const pxPerDeg = tapeW / 90;
  for (let d = -50; d <= 50; d += 5) {
    const heading = ((Math.round(s.heading / 5) * 5 + d) % 360 + 360) % 360;
    const x = W / 2 + (heading - s.heading > 180 ? heading - s.heading - 360 : heading - s.heading < -180 ? heading - s.heading + 360 : heading - s.heading) * pxPerDeg;
    if (x < tapeX + 8 * u || x > tapeX + tapeW - 8 * u) continue;
    const major = heading % 30 === 0;
    ctx.strokeStyle = major ? ink : dim; ctx.lineWidth = (major ? 2.4 : 1.4) * u;
    ctx.beginPath(); ctx.moveTo(x, tapeY + 30 * u); ctx.lineTo(x, tapeY + (major ? 18 : 24) * u); ctx.stroke();
    if (major) {
      const label = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[heading] || String(heading / 10);
      drawText(ctx, label, x, tapeY + 4 * u, 15 * u, heading % 90 === 0 ? amber : ink, 'center');
    }
  }
  poly2(ctx, [[W / 2 - 8 * u, tapeY + 46 * u], [W / 2 + 8 * u, tapeY + 46 * u], [W / 2, tapeY + 34 * u]], amber);
  // heading bug: where the next ring sits relative to the nose
  if (s.nextRing < COURSE_RINGS) {
    const ring = ringAt(s.nextRing);
    const bugDeg = Math.max(-44, Math.min(44, (ring.x - s.x) * 30));
    const bx = W / 2 + bugDeg * pxPerDeg;
    poly2(ctx, [[bx, tapeY + 33 * u], [bx + 7 * u, tapeY + 43 * u], [bx - 7 * u, tapeY + 43 * u]], '#3ed97a');
  }

  // altitude + speed tapes flanking the view
  tape(ctx, 18 * u, H * 0.30, H * 0.34, s.alt * 3.28, 200, 'ALT', u);
  tape(ctx, W - 92 * u, H * 0.30, H * 0.34, s.speed, 20, 'KT', u);

  // centre reticle + next-ring marker
  const rx = W / 2, ry = H * 0.44;
  ctx.strokeStyle = 'rgba(234,247,255,0.9)'; ctx.lineWidth = 2.2 * u;
  ctx.beginPath(); ctx.arc(rx, ry, 17 * u, 0, Math.PI * 2); ctx.stroke();
  for (const [dx, dy] of [[-30, 0], [30, 0], [0, -30], [0, 30]]) {
    ctx.beginPath(); ctx.moveTo(rx + dx * u * 0.62, ry + dy * u * 0.62);
    ctx.lineTo(rx + dx * u, ry + dy * u); ctx.stroke();
  }
  if (s.mode === 'play' && s.nextRing < COURSE_RINGS) {
    const ring = ringAt(s.nextRing);
    const z = Math.max(40, ring.dist - s.dist);
    const [px, py] = proj(ring.x, ring.alt, z);
    const mx = Math.max(70 * u, Math.min(W - 70 * u, px));
    const my = Math.max(90 * u, Math.min(H - 150 * u, py));
    poly2(ctx, [[mx, my - 13 * u], [mx + 10 * u, my], [mx, my + 13 * u], [mx - 10 * u, my]], amber);
    drawText(ctx, `${Math.round(z)}M`, mx + 16 * u, my - 8 * u, 17 * u, '#fff7d6', 'left');
  } else if (s.mode === 'play') {
    drawText(ctx, 'LAND ON RUNWAY 09', W / 2, H * 0.52, 24 * u, amber, 'center', 0.2);
  }

  // bottom instrument cluster: attitude, altimeter, airspeed — lit dials
  const gy = H - 70 * u;
  panel(ctx, 18 * u, H - 148 * u, 330 * u, 132 * u, u);
  gaugeAttitude(ctx, 82 * u, gy, 48 * u, s);
  gaugeNeedle(ctx, 196 * u, gy, 48 * u, (s.alt / 560) * 0.85, 'ALT', u);
  gaugeNeedle(ctx, 296 * u, gy, 42 * u, s.speed / 200, 'KT', u);
  // throttle lever readout
  drawText(ctx, 'THR', 30 * u, H - 140 * u, 15 * u, dim);
  bar(ctx, 72 * u, H - 138 * u, 96 * u, 10 * u, s.throttle, '#5fc6e8', u);
  drawText(ctx, `LIVES ${'*'.repeat(Math.max(0, s.lives))}`, 330 * u, H - 140 * u, 16 * u, ink, 'right');

  // bottom-right: moving-map of the vale — river, town, rings, strip, you
  {
    const mx = W - 362 * u, my = H - 236 * u, mw = 344 * u, mh = 132 * u;
    panel(ctx, mx, my, mw, mh, u);
    drawText(ctx, 'VALE MAP', mx + 14 * u, my + 8 * u, 15 * u, dim);
    drawText(ctx, `${Math.max(0, Math.round((RUNWAY_AT - s.dist) / 100) / 10)} KM TO STRIP`,
      mx + mw - 14 * u, my + 8 * u, 15 * u, amber, 'right');
    const mapX = (x) => mx + mw / 2 + x * 46 * u;
    const mapY = (d) => my + mh - 16 * u - ((d - (s.dist - 500)) / 4300) * (mh - 48 * u);
    // town band + river + road, sampled along the course
    for (let d = s.dist - 500; d < s.dist + 3800; d += 130) {
      const yy = mapY(d);
      if (yy < my + 30 * u || yy > my + mh - 8 * u) continue;
      if (d % 3600 > 2400 && d % 3600 < 3400) {
        ctx.fillStyle = 'rgba(255,210,122,0.20)';
        ctx.fillRect(mapX(valleyCentre(d) - 1.5), yy - 3 * u, 138 * u, 6 * u);
      }
      ctx.fillStyle = '#3aa8dc';
      ctx.fillRect(mapX(valleyCentre(d)) - 2.4 * u, yy - 3 * u, 4.8 * u, 6 * u);
      ctx.fillStyle = 'rgba(242,236,216,0.65)';
      ctx.fillRect(mapX(valleyCentre(d) + 0.44) - 1.2 * u, yy - 3 * u, 2.4 * u, 6 * u);
    }
    for (let i = 0; i < COURSE_RINGS; i++) {
      const ring = ringAt(i);
      const yy = mapY(ring.dist);
      if (yy < my + 30 * u || yy > my + mh - 8 * u) continue;
      ctx.beginPath(); ctx.arc(mapX(ring.x), yy, (i === s.nextRing ? 6 : 4.2) * u, 0, Math.PI * 2);
      ctx.strokeStyle = i < s.rings ? '#3ed97a' : i === s.nextRing ? amber : 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2.2 * u; ctx.stroke();
      if (i === s.nextRing) drawText(ctx, String(i + 1), mapX(ring.x) - 22 * u, yy - 7 * u, 14 * u, amber);
    }
    const ry = mapY(RUNWAY_AT);
    if (ry > my + 30 * u && ry < my + mh - 8 * u) {
      ctx.fillStyle = '#f5f7f7';
      ctx.fillRect(mapX(valleyCentre(RUNWAY_AT)) - 15 * u, ry - 3 * u, 30 * u, 6 * u);
      drawText(ctx, '09', mapX(valleyCentre(RUNWAY_AT)) + 20 * u, ry - 7 * u, 14 * u, ink);
    }
    // you: amber triangle with heading tick
    const pxm = mapX(s.x), pym = mapY(s.dist);
    poly2(ctx, [[pxm, pym - 10 * u], [pxm + 7 * u, pym + 7 * u], [pxm, pym + 3 * u], [pxm - 7 * u, pym + 7 * u]], amber);
  }

  // bottom-right: controls crib
  panel(ctx, W - 362 * u, H - 92 * u, 344 * u, 76 * u, u);
  drawText(ctx, 'ARROWS/WASD OR MOUSE STEER', W - 346 * u, H - 82 * u, 14.5 * u, ink);
  drawText(ctx, 'SHIFT/CTRL THROTTLE  SPACE BOOST', W - 346 * u, H - 58 * u, 14.5 * u, dim);
  drawText(ctx, 'P PAUSE   M SOUND   R RESTART', W - 346 * u, H - 34 * u, 14.5 * u, dim);

  if (s.messageT > 0 && s.mode === 'play') {
    const wdt = textWidth(s.message, 30 * u) + 44 * u;
    panel(ctx, W / 2 - wdt / 2, H * 0.185, wdt, 48 * u, u);
    drawText(ctx, s.message, W / 2, H * 0.185 + 10 * u, 30 * u, amber, 'center', 0.2);
  }
  if (s.speed < 68 && s.mode === 'play' && Math.floor(s.time * 3) % 2 === 0) {
    drawText(ctx, 'STALL - NOSE DOWN', W / 2, H * 0.27, 27 * u, '#ff5147', 'center', 0.22);
  }
}

function poly2(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function tape(ctx, x, y, h, value, step, label, u) {
  panel(ctx, x, y, 74 * u, h, u);
  const mid = y + h / 2;
  for (let d = -3; d <= 2; d++) {
    const v = Math.round(value / step) * step + d * step;
    if (v < 0) continue;
    const yy = mid - (v - value) * (h / (step * 6.4));
    ctx.strokeStyle = '#9fd0e8'; ctx.lineWidth = 1.6 * u;
    ctx.beginPath(); ctx.moveTo(x + 56 * u, yy); ctx.lineTo(x + 69 * u, yy); ctx.stroke();
    drawText(ctx, String(v), x + 52 * u, yy - 8 * u, 15 * u, '#cfeaf7', 'right');
  }
  poly2(ctx, [[x + 72 * u, mid - 9 * u], [x + 72 * u, mid + 9 * u], [x + 57 * u, mid]], '#ffd23e');
  drawText(ctx, label, x + 37 * u, y + 6 * u, 15 * u, '#ffd23e', 'center');
}

function gaugeAttitude(ctx, x, y, r, s) {
  const u = r / 52;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#101c26'; ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(-s.bank * 0.7);
  const off = s.pitch * r * 0.45;
  ctx.beginPath(); ctx.arc(0, off, r * 0.88, Math.PI, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = '#3f9be0'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, off, r * 0.88, 0, Math.PI); ctx.closePath();
  ctx.fillStyle = '#8a5a33'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4 * u;
  ctx.beginPath(); ctx.moveTo(-r * 0.88, off); ctx.lineTo(r * 0.88, off); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3.4 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - r * 0.55, y); ctx.lineTo(x - r * 0.16, y);
  ctx.lineTo(x, y + r * 0.14); ctx.lineTo(x + r * 0.16, y); ctx.lineTo(x + r * 0.55, y); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(160,225,255,0.8)'; ctx.lineWidth = 2.4 * u; ctx.stroke();
}

function gaugeNeedle(ctx, x, y, r, frac, label, u) {
  const bezel = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.2, x, y, r);
  bezel.addColorStop(0, '#22384a'); bezel.addColorStop(1, '#0a1620');
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = bezel; ctx.fill();
  // coloured operating arc: green band, amber, redline
  for (const [from, to, col] of [[0.08, 0.62, '#3ed97a'], [0.62, 0.84, '#ffb400'], [0.84, 1, '#ff5147']]) {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.90, Math.PI * 0.75 + from * Math.PI * 1.5, Math.PI * 0.75 + to * Math.PI * 1.5);
    ctx.strokeStyle = col; ctx.lineWidth = 3.4 * u; ctx.stroke();
  }
  for (let i = 0; i <= 10; i++) {
    const ang = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const inner = i % 5 === 0 ? 0.74 : 0.84;
    ctx.strokeStyle = i > 8 ? '#ff5147' : '#cfeaf7'; ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * r * inner, y + Math.sin(ang) * r * inner);
    ctx.lineTo(x + Math.cos(ang) * r * 0.93, y + Math.sin(ang) * r * 0.93);
    ctx.stroke();
  }
  const ang = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3.6 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(ang) * r * 0.82, y + Math.sin(ang) * r * 0.82); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 5 * u, 0, Math.PI * 2); ctx.fillStyle = '#eaf7ff'; ctx.fill();
  drawText(ctx, label, x, y + r * 0.42, 16 * u, '#9fd0e8', 'center');
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(160,225,255,0.8)'; ctx.lineWidth = 2.4 * u; ctx.stroke();
  // glass glint across the dial face
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r * 0.96, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.13; ctx.fillStyle = '#dff4ff';
  ctx.beginPath(); ctx.ellipse(x - r * 0.34, y - r * 0.52, r * 0.62, r * 0.30, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
}

function drawTitle(ctx, W, H, s) {
  const u = H / 720;
  ctx.globalAlpha = 0.34; ctx.fillStyle = '#08131e'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  drawText(ctx, 'VALE COURIER', W / 2 + 4 * u, H * 0.12 + 4 * u, 84 * u, '#123a5e', 'center', 0.24);
  drawText(ctx, 'VALE COURIER', W / 2, H * 0.12, 84 * u, '#fff3c4', 'center', 0.24);
  drawText(ctx, '- RING RUN -', W / 2, H * 0.12 + 96 * u, 38 * u, '#ffd23e', 'center', 0.22);
  const bw = 690 * u, bx = W / 2 - bw / 2, by = H * 0.46;
  panel(ctx, bx, by, bw, 168 * u, u);
  const lines = [
    'FLY THE MAIL PLANE DOWN THE VALLEY.',
    'THREAD ALL 12 GOLDEN RINGS, MIND THE',
    'FUEL AND THE MOUNTAINS, THEN LAND',
    'ON RUNWAY 09 TO DELIVER THE PARCEL.',
  ];
  lines.forEach((l, i) => drawText(ctx, l, W / 2, by + (18 + i * 30) * u, 21 * u, '#eaf7ff', 'center'));
  drawText(ctx, 'ARROWS / WASD / MOUSE - STEER', W / 2, by + 140 * u, 19 * u, '#9fd0e8', 'center');
  if (Math.floor(s.time * 1.6) % 2 === 0) {
    drawText(ctx, 'PRESS ENTER OR CLICK TO TAKE OFF', W / 2, H * 0.80, 32 * u, '#ffffff', 'center', 0.22);
  }
}

function overlay(ctx, W, H, title, lines) {
  const u = H / 720;
  ctx.globalAlpha = 0.45; ctx.fillStyle = '#08131e'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  const bw = 700 * u, bh = (150 + lines.length * 42) * u;
  panel(ctx, W / 2 - bw / 2, H / 2 - bh / 2, bw, bh, u);
  drawText(ctx, title, W / 2, H / 2 - bh / 2 + 30 * u, 52 * u, '#ffd23e', 'center', 0.24);
  lines.forEach((l, i) => drawText(ctx, l, W / 2, H / 2 - bh / 2 + (108 + i * 42) * u, 25 * u, '#eaf7ff', 'center'));
}
