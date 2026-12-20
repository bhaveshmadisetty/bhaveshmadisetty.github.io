// Original caricature of Bhavesh, drawn procedurally from his photo:
// wavy dark hair with a messy fringe, thick brows, smiling eyes, a big toothy grin,
// thin moustache + light stubble, warm brown skin.
// One square texture per face part, per variant (raw pencil / cut colour), per state.
// Coordinates: each part's box spans -1..1 (k = half the canvas size), y DOWN.

const INK = '#1A1410';
const PENCIL = '#2a211b';
const RED = '#B0202A';
const SKIN = '#B97A52';
const SKIN_D = '#9A6142';
const HAIR = '#18110d';
const HAIR_HI = '#1F5E5B';
const MUSTARD = '#D4A017';
const CREAM = '#F2E3C6';
const PAPER = '#F0E0C2';
const TEETH = '#FFF6E2';

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function canvas(S) {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d');
  ctx.translate(S / 2, S / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return [c, ctx, S / 2];
}

function paperFill(ctx, build) { ctx.fillStyle = PAPER; ctx.beginPath(); build(ctx); ctx.fill(); }

// pencil: stroke a path builder twice with jitter, like two passes of a 2B
function pencil(ctx, k, r, build, w = 0.022, color = PENCIL) {
  ctx.strokeStyle = color;
  for (let p = 0; p < 2; p++) {
    ctx.save();
    ctx.translate((r() - 0.5) * k * 0.012, (r() - 0.5) * k * 0.012);
    ctx.lineWidth = k * w * (p ? 0.6 : 1);
    ctx.beginPath();
    build(ctx, r);
    ctx.stroke();
    ctx.restore();
  }
}

function wobblyEllipse(ctx, r, k, cx, cy, rx, ry, amt = 0.015) {
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const j = 1 + (r() - 0.5) * amt * 2;
    const x = (cx + Math.cos(a) * rx * j) * k;
    const y = (cy + Math.sin(a) * ry * j) * k;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
}

function hatch(ctx, k, r, clipBuild, angle, gap, color, w) {
  ctx.save();
  ctx.beginPath();
  clipBuild(ctx);
  ctx.clip();
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = k * w;
  for (let x = -1.6; x < 1.6; x += gap) {
    ctx.beginPath();
    ctx.moveTo((x + (r() - 0.5) * 0.02) * k, -1.6 * k);
    ctx.lineTo((x + (r() - 0.5) * 0.02) * k, 1.6 * k);
    ctx.stroke();
  }
  ctx.restore();
}

function stipple(ctx, k, r, clipBuild, n, color, size) {
  ctx.save();
  ctx.beginPath();
  clipBuild(ctx);
  ctx.clip();
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = (r() * 2 - 1) * k, y = (r() * 2 - 1) * k;
    ctx.beginPath(); ctx.arc(x, y, k * size * (0.6 + r() * 0.8), 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ head */
// slim oval that narrows into a soft chin
const headPath = (k) => (ctx) => {
  ctx.moveTo(-0.64 * k, -0.02 * k);
  ctx.ellipse(0, -0.02 * k, 0.64 * k, 0.8 * k, 0, Math.PI, 0);
  ctx.bezierCurveTo(0.64 * k, 0.46 * k, 0.34 * k, 0.88 * k, 0, 0.9 * k);
  ctx.bezierCurveTo(-0.34 * k, 0.88 * k, -0.64 * k, 0.46 * k, -0.64 * k, -0.02 * k);
  ctx.closePath();
};

function head(variant) {
  const [c, ctx, k] = canvas(512);
  const r = rng(11);
  if (variant === 'cut') {
    ctx.fillStyle = SKIN;
    ctx.beginPath(); headPath(k)(ctx); ctx.fill();
    ctx.save();
    ctx.beginPath(); headPath(k)(ctx); ctx.clip();
    ctx.fillStyle = SKIN_D;
    ctx.beginPath(); ctx.ellipse(0.5 * k, 0.15 * k, 0.42 * k, 1.0 * k, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(176,32,42,0.16)';
    ctx.beginPath(); ctx.ellipse(-0.38 * k, 0.24 * k, 0.14 * k, 0.08 * k, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.38 * k, 0.24 * k, 0.14 * k, 0.08 * k, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = k * 0.032;
    ctx.beginPath(); headPath(k)(ctx); ctx.stroke();
  } else {
    paperFill(ctx, headPath(k));
    pencil(ctx, k, r, headPath(k));
    hatch(ctx, k, r, (ctx) => ctx.ellipse(0.52 * k, 0.2 * k, 0.2 * k, 0.6 * k, -0.15, 0, 7), 0.6, 0.06, 'rgba(42,33,27,0.4)', 0.008);
  }
  return c;
}

/* ------------------------------------------------------------------ hair */
// voluminous wavy mass: a big dome plus a ring of curls
const CURLS = [[-0.66, -0.1, 0.19], [-0.62, -0.4, 0.22], [-0.46, -0.64, 0.23], [-0.18, -0.76, 0.22], [0.12, -0.77, 0.22], [0.4, -0.66, 0.23], [0.6, -0.42, 0.22], [0.68, -0.14, 0.18]];
const hairBackPath = (k) => (ctx) => {
  ctx.ellipse(0, -0.34 * k, 0.72 * k, 0.56 * k, 0, 0, Math.PI * 2);
  for (const [x, y, rr] of CURLS) { ctx.moveTo((x + rr) * k, y * k); ctx.arc(x * k, y * k, rr * k, 0, Math.PI * 2); }
};

function hairBack(variant) {
  const [c, ctx, k] = canvas(512);
  const r = rng(23);
  if (variant === 'cut') {
    ctx.fillStyle = HAIR;
    ctx.beginPath(); hairBackPath(k)(ctx); ctx.fill();
  } else {
    paperFill(ctx, hairBackPath(k));
    for (const [x, y, rr] of CURLS) pencil(ctx, k, r, (ctx, r) => wobblyEllipse(ctx, r, k, x, y, rr, rr, 0.04), 0.018);
    hatch(ctx, k, r, hairBackPath(k), -0.5, 0.05, 'rgba(42,33,27,0.55)', 0.009);
  }
  return c;
}

// messy fringe falling onto the forehead, swept to his right (our left)
function fringePath(k, r) {
  return (ctx) => {
    ctx.moveTo(-0.7 * k, -0.18 * k);
    ctx.bezierCurveTo(-0.8 * k, -0.95 * k, 0.55 * k, -1.1 * k, 0.72 * k, -0.28 * k);
    // scalloped lower edge: curl tips hanging over the brow, right → left
    const tips = [[0.6, -0.4, 0.52, -0.3], [0.4, -0.46, 0.3, -0.33], [0.18, -0.5, 0.06, -0.3], [-0.04, -0.48, -0.16, -0.26], [-0.28, -0.44, -0.4, -0.27], [-0.5, -0.4, -0.62, -0.22]];
    for (const [cx, cy, x, y] of tips) {
      ctx.quadraticCurveTo((cx + (r() - 0.5) * 0.03) * k, (cy + 0.2) * k, (x + (r() - 0.5) * 0.02) * k, y * k);
      ctx.quadraticCurveTo((x - 0.02) * k, (y - 0.14) * k, (x - 0.05) * k, (y - 0.12) * k);
    }
    ctx.closePath();
  };
}

function hairFront(variant) {
  const [c, ctx, k] = canvas(512);
  const r = rng(37);
  const path = fringePath(k, rng(5));
  if (variant === 'cut') {
    ctx.fillStyle = HAIR;
    ctx.beginPath(); path(ctx); ctx.fill();
    // wave highlights
    ctx.strokeStyle = HAIR_HI;
    ctx.lineWidth = k * 0.026;
    for (const [x, y, s] of [[-0.35, -0.72, 1], [0.05, -0.82, 1], [0.38, -0.66, -1], [-0.55, -0.5, 1]]) {
      ctx.beginPath(); ctx.arc(x * k, y * k, 0.1 * k, s > 0 ? 3.6 : 0.4, s > 0 ? 5.6 : 2.4); ctx.stroke();
    }
  } else {
    paperFill(ctx, path);
    pencil(ctx, k, r, path);
    hatch(ctx, k, r, path, 0.7, 0.045, 'rgba(42,33,27,0.6)', 0.009);
    for (const [x, y] of [[-0.35, -0.72], [0.05, -0.82], [0.38, -0.66]]) pencil(ctx, k, r, (ctx) => ctx.arc(x * k, y * k, 0.1 * k, 3.6, 5.6), 0.016);
  }
  return c;
}

/* ------------------------------------------------------------------ ears */
function ear(variant, side) {
  const [c, ctx, k] = canvas(192);
  const r = rng(side > 0 ? 41 : 43);
  ctx.scale(side, 1);
  const path = (ctx) => ctx.ellipse(0, 0, 0.55 * k, 0.82 * k, 0, 0, Math.PI * 2);
  if (variant === 'cut') {
    ctx.fillStyle = SKIN;
    ctx.beginPath(); path(ctx); ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = k * 0.1;
    ctx.beginPath(); path(ctx); ctx.stroke();
    ctx.lineWidth = k * 0.08;
    ctx.beginPath(); ctx.arc(0.08 * k, 0, 0.3 * k, -1.2, 1.2); ctx.stroke();
  } else {
    paperFill(ctx, path);
    pencil(ctx, k, r, (ctx, r) => wobblyEllipse(ctx, r, k, 0, 0, 0.55, 0.82, 0.03), 0.08);
    pencil(ctx, k, r, (ctx) => ctx.arc(0.08 * k, 0, 0.3 * k, -1.2, 1.2), 0.06);
  }
  return c;
}

/* ------------------------------------------------------------------ brows */
// box half = .5 local units → eyes at ±.27 local sit at ±.54 box
function brows(variant, state) {
  const [c, ctx, k] = canvas(256);
  const r = rng(81 + state.length);
  const lift = state === 'up' ? -0.16 : state === 'down' ? 0.06 : 0;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 0.54 * k, lift * k);
    ctx.scale(side, 1);
    // inner end at x<0 (towards the nose)
    const tilt = state === 'down' ? 0.2 : state === 'up' ? -0.12 : 0;
    ctx.rotate(tilt);
    const path = (ctx) => {
      ctx.moveTo(-0.22 * k, 0.04 * k);
      ctx.quadraticCurveTo(0.0, -0.12 * k, 0.22 * k, -0.02 * k);
      ctx.quadraticCurveTo(0.24 * k, 0.02 * k, 0.2 * k, 0.03 * k);
      ctx.quadraticCurveTo(0.0, -0.04 * k, -0.2 * k, 0.12 * k);
      ctx.closePath();
    };
    if (variant === 'cut') {
      ctx.fillStyle = HAIR; ctx.beginPath(); path(ctx); ctx.fill();
    } else {
      pencil(ctx, k, r, path, 0.03);
      hatch(ctx, k, r, path, 0.9, 0.04, PENCIL, 0.025);
    }
    ctx.restore();
  }
  return c;
}

/* ------------------------------------------------------------------ eyes */
function eye(variant, state) {
  const [c, ctx, k] = canvas(160);
  const r = rng(state === 'closed' ? 51 : 53);
  if (state === 'closed') {
    const build = (ctx) => { ctx.moveTo(-0.6 * k, -0.05 * k); ctx.quadraticCurveTo(0, 0.42 * k, 0.6 * k, -0.05 * k); };
    if (variant === 'cut') { ctx.strokeStyle = INK; ctx.lineWidth = k * 0.2; ctx.beginPath(); build(ctx); ctx.stroke(); }
    else pencil(ctx, k, r, build, 0.14);
    return c;
  }
  // smiling eye: an oval with its lower edge pushed up by the cheek
  const path = (ctx) => {
    ctx.moveTo(-0.55 * k, 0.12 * k);
    ctx.bezierCurveTo(-0.5 * k, -0.62 * k, 0.5 * k, -0.62 * k, 0.55 * k, 0.12 * k);
    ctx.quadraticCurveTo(0, -0.08 * k, -0.55 * k, 0.12 * k);
    ctx.closePath();
  };
  if (variant === 'cut') {
    ctx.fillStyle = INK; ctx.beginPath(); path(ctx); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(-0.14 * k, -0.24 * k, 0.13 * k, 0, 7); ctx.fill();
  } else {
    pencil(ctx, k, r, path, 0.11);
    hatch(ctx, k, r, path, 0.4, 0.12, PENCIL, 0.07);
  }
  return c;
}

/* ------------------------------------------------------------------ nose */
function nose(variant) {
  const [c, ctx, k] = canvas(128);
  const r = rng(61);
  const build = (ctx) => {
    ctx.moveTo(-0.08 * k, -0.8 * k);
    ctx.quadraticCurveTo(-0.3 * k, 0.1 * k, -0.42 * k, 0.4 * k);
    ctx.quadraticCurveTo(-0.3 * k, 0.62 * k, 0, 0.55 * k);
    ctx.quadraticCurveTo(0.3 * k, 0.62 * k, 0.42 * k, 0.4 * k);
  };
  if (variant === 'cut') {
    ctx.strokeStyle = INK; ctx.lineWidth = k * 0.16;
    ctx.beginPath(); build(ctx); ctx.stroke();
  } else pencil(ctx, k, r, build, 0.12);
  return c;
}

/* ------------------------------------------------------------------ mouth */
function mouth(variant, state) {
  const [c, ctx, k] = canvas(320);
  const r = rng(71 + state.length);
  const cut = variant === 'cut';
  const line = (build, w = 0.07) => {
    if (cut) { ctx.strokeStyle = INK; ctx.lineWidth = k * w; ctx.beginPath(); build(ctx); ctx.stroke(); }
    else pencil(ctx, k, r, build, w * 0.7);
  };
  const teethRow = (shape, top, bottom, n) => {
    ctx.save(); ctx.beginPath(); shape(ctx); ctx.clip();
    ctx.fillStyle = TEETH;
    ctx.fillRect(-0.8 * k, top * k, 1.6 * k, (bottom - top) * k);
    ctx.strokeStyle = cut ? 'rgba(26,20,16,0.35)' : 'rgba(42,33,27,0.55)';
    ctx.lineWidth = k * 0.02;
    for (let i = 1; i < n; i++) {
      const x = (-0.6 + (1.2 * i) / n) * k;
      ctx.beginPath(); ctx.moveTo(x, top * k); ctx.lineTo(x, bottom * k); ctx.stroke();
    }
    ctx.restore();
  };
  if (state === 'default' || state === 'laugh') {
    // his signature: a wide, open, toothy grin
    const open = state === 'laugh' ? 0.92 : 0.5;
    const shape = (ctx) => {
      ctx.moveTo(-0.7 * k, -0.18 * k);
      ctx.quadraticCurveTo(0, -0.02 * k, 0.7 * k, -0.18 * k);
      ctx.quadraticCurveTo(0.42 * k, open * k, 0, open * k);
      ctx.quadraticCurveTo(-0.42 * k, open * k, -0.7 * k, -0.18 * k);
      ctx.closePath();
    };
    if (cut) {
      ctx.fillStyle = INK; ctx.beginPath(); shape(ctx); ctx.fill();
      // warm mouth interior so it reads apart from the stubble
      ctx.save(); ctx.beginPath(); shape(ctx); ctx.clip();
      ctx.fillStyle = '#6E2424'; ctx.fillRect(-0.8 * k, 0.04 * k, 1.6 * k, 1 * k);
      ctx.restore();
    } else paperFill(ctx, shape);
    teethRow(shape, -0.2, state === 'laugh' ? 0.08 : 0.1, 8);
    if (state === 'laugh') {
      ctx.save(); ctx.beginPath(); shape(ctx); ctx.clip();
      ctx.fillStyle = cut ? '#C94A45' : 'rgba(176,32,42,0.35)';
      ctx.beginPath(); ctx.ellipse(0.04 * k, 0.8 * k, 0.34 * k, 0.24 * k, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    if (!cut) pencil(ctx, k, r, shape, 0.04);
    else { ctx.strokeStyle = INK; ctx.lineWidth = k * 0.05; ctx.beginPath(); shape(ctx); ctx.stroke(); }
    // smile creases
    line((ctx) => { ctx.moveTo(-0.8 * k, -0.3 * k); ctx.quadraticCurveTo(-0.74 * k, -0.12 * k, -0.66 * k, -0.08 * k); }, 0.04);
    line((ctx) => { ctx.moveTo(0.8 * k, -0.3 * k); ctx.quadraticCurveTo(0.74 * k, -0.12 * k, 0.66 * k, -0.08 * k); }, 0.04);
  } else if (state === 'meh') {
    line((ctx) => {
      ctx.moveTo(-0.5 * k, 0.05 * k);
      ctx.bezierCurveTo(-0.22 * k, -0.1 * k, 0.15 * k, 0.18 * k, 0.5 * k, -0.02 * k);
    });
  } else if (state === 'wow') {
    const o = (ctx) => ctx.ellipse(0.02 * k, 0.12 * k, 0.2 * k, 0.28 * k, 0, 0, Math.PI * 2);
    if (cut) { ctx.fillStyle = INK; ctx.beginPath(); o(ctx); ctx.fill(); }
    else pencil(ctx, k, r, (ctx, r) => wobblyEllipse(ctx, r, k, 0.02, 0.12, 0.2, 0.28, 0.05), 0.06);
  }
  return c;
}

/* ------------------------------------------------------------- moustache */
function stache(variant) {
  const [c, ctx, k] = canvas(256);
  const r = rng(91);
  const path = (ctx) => {
    ctx.moveTo(0, -0.12 * k);
    ctx.quadraticCurveTo(-0.45 * k, -0.24 * k, -0.86 * k, 0.12 * k);
    ctx.quadraticCurveTo(-0.45 * k, -0.04 * k, 0, 0.06 * k);
    ctx.quadraticCurveTo(0.45 * k, -0.04 * k, 0.86 * k, 0.12 * k);
    ctx.quadraticCurveTo(0.45 * k, -0.24 * k, 0, -0.12 * k);
    ctx.closePath();
  };
  if (variant === 'cut') {
    ctx.fillStyle = 'rgba(24,17,13,0.92)';
    ctx.beginPath(); path(ctx); ctx.fill();
  } else {
    hatch(ctx, k, r, path, 0.25, 0.05, PENCIL, 0.03);
    pencil(ctx, k, r, path, 0.02);
  }
  return c;
}

/* ----------------------------------------------------------------- beard */
// light stubble along the jaw + under the lip; same box as the head
const beardPath = (k) => (ctx) => {
  ctx.moveTo(-0.62 * k, 0.18 * k);
  ctx.bezierCurveTo(-0.6 * k, 0.5 * k, -0.34 * k, 0.88 * k, 0, 0.9 * k);
  ctx.bezierCurveTo(0.34 * k, 0.88 * k, 0.6 * k, 0.5 * k, 0.62 * k, 0.18 * k);
  ctx.bezierCurveTo(0.5 * k, 0.42 * k, 0.36 * k, 0.7 * k, 0.12 * k, 0.72 * k);
  ctx.quadraticCurveTo(0, 0.64 * k, -0.12 * k, 0.72 * k);
  ctx.bezierCurveTo(-0.36 * k, 0.7 * k, -0.5 * k, 0.42 * k, -0.62 * k, 0.18 * k);
  ctx.closePath();
};

function beard(variant) {
  const [c, ctx, k] = canvas(512);
  const r = rng(97);
  if (variant === 'cut') {
    ctx.fillStyle = 'rgba(60,38,26,0.3)';
    ctx.beginPath(); beardPath(k)(ctx); ctx.fill();
    stipple(ctx, k, r, beardPath(k), 300, 'rgba(24,17,13,0.8)', 0.006);
  } else {
    stipple(ctx, k, r, beardPath(k), 520, 'rgba(42,33,27,0.75)', 0.006);
  }
  return c;
}

/* ============================================================== doodles */
// creative-tool doodles that orbit the face: clapper, film, code, pencil, wave, spark, play
function doodleCanvas() { return canvas(256); }

const DOODLES = {
  clapper(ctx, k, cut, r) {
    const body = (c) => c.rect(-0.62 * k, -0.18 * k, 1.24 * k, 0.8 * k);
    const arm = (c) => { c.save(); c.translate(-0.62 * k, -0.22 * k); c.rotate(-0.32); c.rect(0, -0.22 * k, 1.26 * k, 0.22 * k); c.restore(); };
    if (cut) {
      ctx.fillStyle = INK; ctx.beginPath(); body(ctx); ctx.fill();
      ctx.beginPath(); arm(ctx); ctx.fill();
      ctx.fillStyle = CREAM;
      for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-0.62 * k, -0.22 * k); ctx.rotate(-0.32); ctx.fillRect((0.08 + i * 0.3) * k, -0.2 * k, 0.13 * k, 0.18 * k); ctx.restore(); }
      ctx.fillStyle = MUSTARD; ctx.fillRect(-0.5 * k, 0.05 * k, 1.0 * k, 0.08 * k); ctx.fillRect(-0.5 * k, 0.28 * k, 0.6 * k, 0.08 * k);
    } else {
      pencil(ctx, k, r, body, 0.03); pencil(ctx, k, r, arm, 0.03);
      for (let i = 0; i < 4; i++) pencil(ctx, k, r, (c) => { c.save(); c.translate(-0.62 * k, -0.22 * k); c.rotate(-0.32); c.moveTo((0.12 + i * 0.3) * k, 0); c.lineTo((0.26 + i * 0.3) * k, -0.22 * k); c.restore(); }, 0.025);
      pencil(ctx, k, r, (c) => { c.moveTo(-0.5 * k, 0.1 * k); c.lineTo(0.5 * k, 0.1 * k); c.moveTo(-0.5 * k, 0.32 * k); c.lineTo(0.1 * k, 0.32 * k); }, 0.02);
    }
  },
  film(ctx, k, cut, r) {
    ctx.rotate(-0.25);
    const strip = (c) => c.rect(-0.82 * k, -0.34 * k, 1.64 * k, 0.68 * k);
    if (cut) {
      ctx.fillStyle = INK; ctx.beginPath(); strip(ctx); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.fillStyle = [HAIR_HI, MUSTARD, RED][i]; ctx.fillRect((-0.7 + i * 0.5) * k, -0.18 * k, 0.4 * k, 0.36 * k); }
      ctx.fillStyle = CREAM;
      for (let i = 0; i < 7; i++) { ctx.fillRect((-0.76 + i * 0.23) * k, -0.3 * k, 0.1 * k, 0.07 * k); ctx.fillRect((-0.76 + i * 0.23) * k, 0.23 * k, 0.1 * k, 0.07 * k); }
    } else {
      pencil(ctx, k, r, strip, 0.03);
      for (let i = 0; i < 3; i++) pencil(ctx, k, r, (c) => c.rect((-0.7 + i * 0.5) * k, -0.18 * k, 0.4 * k, 0.36 * k), 0.02);
      for (let i = 0; i < 7; i++) pencil(ctx, k, r, (c) => { c.rect((-0.76 + i * 0.23) * k, -0.3 * k, 0.1 * k, 0.07 * k); c.rect((-0.76 + i * 0.23) * k, 0.23 * k, 0.1 * k, 0.07 * k); }, 0.012);
    }
  },
  code(ctx, k, cut, r) {
    ctx.font = `700 ${k * 0.9}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (cut) { ctx.fillStyle = INK; ctx.fillText('</>', k * 0.05, k * 0.07); ctx.fillStyle = MUSTARD; ctx.fillText('</>', 0, 0); }
    else { ctx.strokeStyle = PENCIL; ctx.lineWidth = k * 0.025; ctx.strokeText('</>', 0, 0); ctx.strokeText('</>', k * 0.01, k * 0.012); }
  },
  pencil(ctx, k, cut, r) {
    ctx.rotate(-0.7);
    const body = (c) => c.rect(-0.62 * k, -0.13 * k, 1.0 * k, 0.26 * k);
    const tip = (c) => { c.moveTo(0.38 * k, -0.13 * k); c.lineTo(0.72 * k, 0); c.lineTo(0.38 * k, 0.13 * k); c.closePath(); };
    if (cut) {
      ctx.fillStyle = MUSTARD; ctx.beginPath(); body(ctx); ctx.fill();
      ctx.fillStyle = '#E9C9A0'; ctx.beginPath(); tip(ctx); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0.6 * k, -0.055 * k); ctx.lineTo(0.72 * k, 0); ctx.lineTo(0.6 * k, 0.055 * k); ctx.fill();
      ctx.fillStyle = RED; ctx.fillRect(-0.78 * k, -0.13 * k, 0.16 * k, 0.26 * k);
      ctx.strokeStyle = INK; ctx.lineWidth = k * 0.03; ctx.beginPath(); body(ctx); tip(ctx); ctx.stroke();
    } else {
      pencil(ctx, k, r, body, 0.03); pencil(ctx, k, r, tip, 0.03);
      pencil(ctx, k, r, (c) => c.rect(-0.78 * k, -0.13 * k, 0.16 * k, 0.26 * k), 0.03);
      // a scribble trail it just drew
      pencil(ctx, k, r, (c) => { c.moveTo(0.75 * k, 0.05 * k); c.quadraticCurveTo(0.9 * k, 0.35 * k, 0.7 * k, 0.4 * k); }, 0.02, RED);
    }
  },
  wave(ctx, k, cut, r) {
    const bars = [0.2, 0.45, 0.8, 0.55, 0.95, 0.4, 0.7, 0.3, 0.5, 0.18];
    bars.forEach((h, i) => {
      const x = (-0.72 + i * 0.16) * k;
      if (cut) { ctx.fillStyle = i % 3 === 1 ? MUSTARD : CREAM; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 0.045 * k, -h * 0.6 * k, 0.09 * k, h * 1.2 * k, 0.045 * k) : ctx.rect(x - 0.045 * k, -h * 0.6 * k, 0.09 * k, h * 1.2 * k); ctx.fill(); }
      else pencil(ctx, k, r, (c) => { c.moveTo(x, -h * 0.6 * k); c.lineTo(x, h * 0.6 * k); }, 0.04);
    });
  },
  spark(ctx, k, cut, r) {
    const star = (c, s, ox, oy) => {
      c.moveTo(ox * k, (oy - s) * k);
      c.quadraticCurveTo(ox * k, oy * k, (ox + s) * k, oy * k);
      c.quadraticCurveTo(ox * k, oy * k, ox * k, (oy + s) * k);
      c.quadraticCurveTo(ox * k, oy * k, (ox - s) * k, oy * k);
      c.quadraticCurveTo(ox * k, oy * k, ox * k, (oy - s) * k);
    };
    if (cut) {
      ctx.fillStyle = MUSTARD; ctx.beginPath(); star(ctx, 0.62, -0.12, 0.06); ctx.fill();
      ctx.fillStyle = CREAM; ctx.beginPath(); star(ctx, 0.28, 0.5, -0.5); ctx.fill();
    } else {
      pencil(ctx, k, r, (c) => star(c, 0.62, -0.12, 0.06), 0.03);
      pencil(ctx, k, r, (c) => star(c, 0.28, 0.5, -0.5), 0.025);
    }
  },
  play(ctx, k, cut, r) {
    const box = (c) => (c.roundRect ? c.roundRect(-0.6 * k, -0.45 * k, 1.2 * k, 0.9 * k, 0.22 * k) : c.rect(-0.6 * k, -0.45 * k, 1.2 * k, 0.9 * k));
    const tri = (c) => { c.moveTo(-0.15 * k, -0.22 * k); c.lineTo(0.25 * k, 0); c.lineTo(-0.15 * k, 0.22 * k); c.closePath(); };
    if (cut) {
      ctx.fillStyle = RED; ctx.beginPath(); box(ctx); ctx.fill();
      ctx.fillStyle = CREAM; ctx.beginPath(); tri(ctx); ctx.fill();
    } else { pencil(ctx, k, r, box, 0.03); pencil(ctx, k, r, tri, 0.03); }
  }
};

export function doodle(name, variant) {
  const [c, ctx, k] = doodleCanvas();
  DOODLES[name](ctx, k, variant === 'cut', rng(name.length * 977));
  return c;
}
export const DOODLE_NAMES = Object.keys(DOODLES);

/* -------------------------------------------------- scribble labels */
export function scribble(text, variant, { size = 64, arrow = null } = {}) {
  const pad = size * 0.5;
  const m = document.createElement('canvas').getContext('2d');
  const font = `500 ${size}px Caveat, "Comic Sans MS", cursive`;
  m.font = font;
  const tw = m.measureText(text).width;
  const aw = arrow ? size * 1.6 : 0;
  const w = Math.ceil(tw + pad * 2 + aw);
  const h = Math.ceil(size * 1.5 + pad);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.font = font;
  ctx.textBaseline = 'middle';
  const tx = arrow === 'left' ? pad + aw : pad;
  if (variant === 'cut') {
    ctx.fillStyle = INK; ctx.fillText(text, tx + size * 0.04, h / 2 + size * 0.05);
    ctx.fillStyle = MUSTARD;
  } else ctx.fillStyle = PENCIL;
  ctx.fillText(text, tx, h / 2);
  if (arrow) {
    ctx.strokeStyle = variant === 'cut' ? MUSTARD : RED;
    ctx.lineWidth = size * 0.06;
    ctx.lineCap = 'round';
    const y = h / 2;
    const [x1, x2] = arrow === 'left' ? [pad + aw - size * 0.2, pad] : [w - pad - aw + size * 0.2, w - pad];
    const dir = Math.sign(x2 - x1);
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.quadraticCurveTo((x1 + x2) / 2, y - size * 0.35, x2, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - dir * size * 0.3, y - size * 0.25); ctx.moveTo(x2, y); ctx.lineTo(x2 - dir * size * 0.28, y + size * 0.18); ctx.stroke();
  }
  return c;
}

/* ------------------------------------------------------------------ build */
// Notion-style take for the RAW face: the inked drawing, flattened to two tones —
// dark values become solid ink, everything else clean off-white. Edges keep their antialiasing.
function notion(src) {
  const ctx = src.getContext('2d');
  const img = ctx.getImageData(0, 0, src.width, src.height), d = img.data;
  const ink = [17, 15, 14], paper = [255, 253, 248];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    const t = Math.min(1, Math.max(0, (l - 0.24) / 0.1)); // 0 = ink, 1 = paper
    for (let c = 0; c < 3; c++) d[i + c] = ink[c] + (paper[c] - ink[c]) * t;
  }
  ctx.putImageData(img, 0, 0);
  return src;
}

export function buildFaceArt() {
  const v = (fn, ...a) => ({ raw: notion(fn('cut', ...a)), cut: fn('cut', ...a) });
  return {
    hairBack: { default: v(hairBack) },
    earLeft: { default: v(ear, -1) },
    earRight: { default: v(ear, 1) },
    head: { default: v(head) },
    beard: { default: v(beard) },
    brows: { default: v(brows, 'default'), up: v(brows, 'up'), down: v(brows, 'down') },
    eyeLeft: { default: v(eye, 'default'), closed: v(eye, 'closed') },
    eyeRight: { default: v(eye, 'default'), closed: v(eye, 'closed') },
    nose: { default: v(nose) },
    mouth: { default: v(mouth, 'default'), laugh: v(mouth, 'laugh'), meh: v(mouth, 'meh'), wow: v(mouth, 'wow') },
    stache: { default: v(stache) },
    hairFront: { default: v(hairFront) }
  };
}

/* ================================================================ hand */
// Bhavesh's arm reaching in from the right edge: grey-brown shirt cuff (from his photo),
// a loose fist with the thumb up. The index finger is a separate sprite so it can stretch.
const SHIRT = '#5E5452';
const SHIRT_D = '#4A4240';

function rectCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.translate(w / 2, h / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return [c, ctx, w / 2, h / 2];
}

// palm sprite: 512×256, x −1..1 (left = towards the screen), y −1..1
export function handPalm(variant) {
  const [c, ctx, kx, ky] = rectCanvas(512, 256);
  const r = rng(131);
  const cut = variant === 'cut';
  const X = (v) => v * kx, Y = (v) => v * ky;
  const sleeve = (g) => { g.rect(X(0.1), Y(-0.62), X(0.9), Y(1.3)); };
  const cuff = (g) => { g.rect(X(0.02), Y(-0.66), X(0.16), Y(1.38)); };
  const fist = (g) => {
    g.moveTo(X(0.08), Y(-0.42));
    g.bezierCurveTo(X(-0.12), Y(-0.6), X(-0.42), Y(-0.48), X(-0.48), Y(-0.16));
    g.bezierCurveTo(X(-0.52), Y(0.24), X(-0.34), Y(0.64), X(-0.02), Y(0.62));
    g.lineTo(X(0.1), Y(0.56));
    g.closePath();
  };
  const thumb = (g) => {
    g.moveTo(X(-0.08), Y(-0.46));
    g.bezierCurveTo(X(-0.12), Y(-0.98), X(-0.3), Y(-1.0), X(-0.3), Y(-0.86));
    g.bezierCurveTo(X(-0.3), Y(-0.66), X(-0.34), Y(-0.52), X(-0.36), Y(-0.4));
  };
  // curled fingers under the pointing one
  const knuckles = (g) => {
    for (const yy of [0.02, 0.3]) { g.moveTo(X(-0.47), Y(yy)); g.quadraticCurveTo(X(-0.3), Y(yy + 0.12), X(-0.12), Y(yy + 0.04)); }
  };
  if (cut) {
    ctx.fillStyle = SHIRT; ctx.beginPath(); sleeve(ctx); ctx.fill();
    ctx.fillStyle = SHIRT_D; ctx.beginPath(); cuff(ctx); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(X(0.09), Y(0.3), ky * 0.06, 0, 7); ctx.fill(); // cuff button
    ctx.fillStyle = SKIN; ctx.beginPath(); fist(ctx); ctx.fill();
    ctx.beginPath(); thumb(ctx); ctx.lineTo(X(-0.08), Y(-0.4)); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = ky * 0.07;
    ctx.beginPath(); fist(ctx); ctx.stroke();
    ctx.beginPath(); thumb(ctx); ctx.stroke();
    ctx.lineWidth = ky * 0.05; ctx.beginPath(); knuckles(ctx); ctx.stroke();
    ctx.strokeStyle = 'rgba(26,20,16,0.5)'; ctx.lineWidth = ky * 0.04;
    ctx.beginPath(); ctx.moveTo(X(0.3), Y(-0.62)); ctx.lineTo(X(0.36), Y(0.68)); ctx.stroke(); // sleeve fold
  } else {
    paperFill(ctx, sleeve); paperFill(ctx, fist);
    pencil(ctx, kx, r, sleeve, 0.012); pencil(ctx, kx, r, cuff, 0.012);
    hatch(ctx, kx, r, sleeve, 0.5, 0.06, 'rgba(42,33,27,0.45)', 0.006);
    pencil(ctx, kx, r, fist, 0.014); pencil(ctx, kx, r, thumb, 0.014); pencil(ctx, kx, r, knuckles, 0.01);
  }
  return c;
}

// finger sprite: 512×128; tip at the LEFT edge, knuckle at the right (its pivot)
export function handFinger(variant) {
  const [c, ctx, kx, ky] = rectCanvas(512, 128);
  const r = rng(137);
  const X = (v) => v * kx, Y = (v) => v * ky;
  const shape = (g) => {
    g.moveTo(X(1.0), Y(-0.62));
    g.lineTo(X(-0.82), Y(-0.66));
    g.bezierCurveTo(X(-1.0), Y(-0.66), X(-1.0), Y(0.66), X(-0.82), Y(0.66));
    g.lineTo(X(1.0), Y(0.62));
  };
  const nail = (g) => { g.moveTo(X(-0.62), Y(-0.6)); g.quadraticCurveTo(X(-0.86), Y(-0.6), X(-0.9), Y(-0.1)); g.lineTo(X(-0.62), Y(-0.1)); g.closePath(); };
  if (variant === 'cut') {
    ctx.fillStyle = SKIN; ctx.beginPath(); shape(ctx); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E2B190'; ctx.beginPath(); nail(ctx); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = ky * 0.16;
    ctx.beginPath(); shape(ctx); ctx.stroke();
    ctx.lineWidth = ky * 0.1;
    for (const x of [-0.18, 0.4]) { ctx.beginPath(); ctx.moveTo(X(x), Y(-0.3)); ctx.quadraticCurveTo(X(x + 0.03), Y(0), X(x), Y(0.3)); ctx.stroke(); }
  } else {
    paperFill(ctx, (g) => { shape(g); g.closePath(); });
    pencil(ctx, ky, r, shape, 0.1);
    pencil(ctx, ky, r, nail, 0.06);
    for (const x of [-0.18, 0.4]) pencil(ctx, ky, r, (g) => { g.moveTo(X(x), Y(-0.3)); g.quadraticCurveTo(X(x + 0.03), Y(0), X(x), Y(0.3)); }, 0.06);
  }
  return c;
}

/* ================================================== stick-figure helpers */
// tiny people acting out each instruction, with a hand-lettered caption
function stickman(ctx, k, x, y, s, pose, color) {
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = k * 0.035 * s;
  const P = (a, b) => [(x + a * s) * k, (y + b * s) * k];
  const line = (a, b) => { ctx.beginPath(); ctx.moveTo(...P(...a)); ctx.lineTo(...P(...b)); ctx.stroke(); };
  ctx.beginPath(); ctx.arc(...P(0, -0.42), 0.12 * s * k, 0, 7); ctx.stroke();
  // face: two dots + mouth
  ctx.beginPath(); ctx.arc(...P(-0.04, -0.44), 0.012 * s * k, 0, 7); ctx.arc(...P(0.04, -0.44), 0.012 * s * k, 0, 7); ctx.fill();
  if (pose === 'pull') {
    line([0, -0.3], [0.04, 0.02]);
    line([0.02, -0.2], [0.3, -0.24]); line([0.02, -0.18], [0.28, -0.14]);
    line([0.04, 0.02], [-0.1, 0.3]); line([0.04, 0.02], [0.14, 0.3]);
    ctx.beginPath(); ctx.arc(...P(0, -0.38), 0.04 * s * k, 0, Math.PI); ctx.stroke();
  } else if (pose === 'drag') {
    line([0, -0.3], [-0.08, 0.0]);
    line([-0.02, -0.22], [-0.3, -0.44]); line([-0.02, -0.2], [-0.24, -0.5]);
    line([-0.08, 0.0], [-0.26, 0.2]); line([-0.08, 0.0], [0.12, 0.28]);
  } else if (pose === 'grab') {
    line([0, -0.3], [0, 0.02]);
    line([0, -0.22], [0.26, -0.3]); line([0, -0.18], [0.26, -0.12]);
    line([0, 0.02], [-0.1, 0.3]); line([0, 0.02], [0.1, 0.3]);
  }
}

export function helper(pose, label, variant) {
  const [c, ctx, k] = canvas(256);
  const cut = variant === 'cut';
  const col = cut ? MUSTARD : 'rgba(42,33,27,0.85)';
  const acc = cut ? CREAM : RED;
  const r = rng(pose.length * 313);
  if (pose === 'pull') {
    stickman(ctx, k, -0.1, -0.05, 1, 'pull', col);
    ctx.strokeStyle = acc; ctx.lineWidth = k * 0.03;
    // a little "?" over the head
    ctx.font = `500 ${k * 0.3}px Caveat, cursive`; ctx.fillStyle = acc; ctx.fillText('?', -0.42 * k, -0.62 * k);
    // motion ticks towards the finger
    for (const yy of [-0.3, -0.18]) { ctx.beginPath(); ctx.moveTo(0.3 * k, yy * k); ctx.lineTo(0.42 * k, yy * k); ctx.stroke(); }
  } else if (pose === 'drag') {
    stickman(ctx, k, 0.15, -0.02, 1, 'drag', col);
    // a big cursor arrow being pushed
    ctx.save(); ctx.translate(-0.42 * k, -0.62 * k); ctx.rotate(-0.5);
    ctx.fillStyle = acc; ctx.strokeStyle = acc; ctx.lineWidth = k * 0.03;
    ctx.beginPath(); ctx.moveTo(0, -0.2 * k); ctx.lineTo(0.13 * k, 0.08 * k); ctx.lineTo(0.03 * k, 0.05 * k); ctx.lineTo(0.08 * k, 0.2 * k); ctx.lineTo(0.02 * k, 0.22 * k); ctx.lineTo(-0.03 * k, 0.07 * k); ctx.lineTo(-0.12 * k, 0.12 * k); ctx.closePath();
    cut ? ctx.fill() : ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = k * 0.02;
    for (const [a, b] of [[-0.62, -0.32], [-0.6, -0.86]]) { ctx.beginPath(); ctx.moveTo(a * k, b * k); ctx.lineTo((a - 0.08) * k, (b - 0.05) * k); ctx.stroke(); }
  } else if (pose === 'grab') {
    stickman(ctx, k, -0.28, -0.02, 1, 'grab', col);
    // hugging a tiny version of the curly head
    ctx.strokeStyle = acc; ctx.lineWidth = k * 0.03;
    ctx.beginPath(); ctx.arc(0.22 * k, -0.18 * k, 0.2 * k, 0, 7); ctx.stroke();
    for (const [a, b] of [[0.08, -0.36], [0.22, -0.42], [0.36, -0.34]]) { ctx.beginPath(); ctx.arc(a * k, b * k, 0.07 * k, Math.PI, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0.22 * k, -0.12 * k, 0.08 * k, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath(); ctx.arc(0.15 * k, -0.22 * k, 0.018 * k, 0, 7); ctx.arc(0.29 * k, -0.22 * k, 0.018 * k, 0, 7); ctx.fill();
  }
  ctx.font = `500 ${k * 0.36}px Caveat, "Comic Sans MS", cursive`;
  ctx.textAlign = 'center';
  ctx.fillStyle = col;
  ctx.fillText(label, 0, 0.72 * k + (r() - 0.5) * 2);
  return c;
}

/* ======================================================= close sign */
// a hand-lettered "✕ close" placard on a stick, gripped by a small fist (raised when the panel is open)
export function closeSign(variant) {
  // Notion-style: flat white shapes, one bold even black line, no shading
  const [c, ctx, k] = canvas(256);
  const X = (v) => v * k;
  const cut = variant === 'cut';
  const LINE = k * 0.055, BLACK = '#111', WHITE = '#FFFDF8';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.rotate(-0.06);
  // stick
  ctx.fillStyle = BLACK; ctx.beginPath(); ctx.roundRect(X(-0.055), X(-0.1), X(0.11), X(0.95), X(0.05)); ctx.fill();
  // board
  ctx.fillStyle = cut ? '#F4E9D2' : WHITE; ctx.strokeStyle = BLACK; ctx.lineWidth = LINE;
  ctx.beginPath(); ctx.roundRect(X(-0.62), X(-0.88), X(1.24), X(0.92), X(0.12)); ctx.fill(); ctx.stroke();
  // ✕
  ctx.lineWidth = k * 0.085;
  ctx.beginPath(); ctx.moveTo(X(-0.17), X(-0.72)); ctx.lineTo(X(0.17), X(-0.42)); ctx.moveTo(X(0.17), X(-0.72)); ctx.lineTo(X(-0.17), X(-0.42)); ctx.stroke();
  // label
  ctx.fillStyle = BLACK;
  ctx.font = `700 ${k * 0.22}px Inter, "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('close', 0, X(-0.19));
  // mitten fist round the stick: one blob plus a thumb, two finger lines
  ctx.fillStyle = WHITE; ctx.lineWidth = LINE;
  ctx.beginPath(); ctx.roundRect(X(-0.21), X(0.22), X(0.42), X(0.42), X(0.16)); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(X(0.16), X(0.3), X(0.1), X(0.075), -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.lineWidth = LINE * 0.7;
  for (const y of [0.38, 0.5]) { ctx.beginPath(); ctx.moveTo(X(-0.21), X(y)); ctx.lineTo(X(0.02), X(y)); ctx.stroke(); }
  ctx.restore();
  return c;
}

/** give a RAW/CUT label pair one shared canvas size so the reveal can swap the text */
export function padPair(a, b, align = 'center') {
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  const fit = (src) => {
    if (src.width === w && src.height === h) return src;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = align === 'left' ? 0 : (w - src.width) / 2;
    c.getContext('2d').drawImage(src, x, (h - src.height) / 2);
    return c;
  };
  return [fit(a), fit(b)];
}

/* ======================================================= open hand */
// palm-up hand reaching in from the right — "give me the brief". 512×256, sleeve on the right.
export function handOpen(variant) {
  const [c, ctx, kx, ky] = rectCanvas(512, 256);
  const r = rng(149);
  const cut = variant === 'cut';
  const X = (v) => v * kx, Y = (v) => v * ky;
  const sleeve = (g) => { g.rect(X(0.36), Y(-0.5), X(0.66), Y(1.16)); };
  const cuff = (g) => { g.rect(X(0.28), Y(-0.54), X(0.12), Y(1.24)); };
  const palm = (g) => { g.ellipse(X(-0.02), Y(0.14), X(0.34), Y(0.36), 0, 0, Math.PI * 2); };
  const fingers = [0, 1, 2, 3].map((i) => {
    const y0 = -0.06 + i * 0.16;
    return [X(-0.2), Y(y0), X(-0.8 + i * 0.07), Y(y0 - 0.2 + i * 0.05)];
  });
  const thumb = [X(0.08), Y(-0.12), X(-0.16), Y(-0.7)];
  const capsule = (seg, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(seg[0], seg[1]); ctx.lineTo(seg[2], seg[3]); ctx.stroke(); };
  const ink = cut ? INK : PENCIL, fill = cut ? SKIN : PAPER;
  // sleeve + cuff
  if (cut) {
    ctx.fillStyle = SHIRT; ctx.beginPath(); sleeve(ctx); ctx.fill();
    ctx.fillStyle = SHIRT_D; ctx.beginPath(); cuff(ctx); ctx.fill();
  } else {
    paperFill(ctx, sleeve); pencil(ctx, kx, r, sleeve, 0.012); pencil(ctx, kx, r, cuff, 0.012);
    hatch(ctx, kx, r, sleeve, 0.5, 0.06, 'rgba(42,33,27,0.45)', 0.006);
  }
  // fingers + thumb: an ink capsule, then a skin/paper capsule on top → outlined, chunky cartoon digits
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink;
  for (const f of fingers) capsule(f, ky * 0.27);
  capsule(thumb, ky * 0.3);
  ctx.fillStyle = ink; ctx.beginPath(); palm(ctx); ctx.lineWidth = ky * 0.06; ctx.strokeStyle = ink; ctx.stroke();
  ctx.strokeStyle = fill;
  for (const f of fingers) capsule(f, ky * 0.19);
  capsule(thumb, ky * 0.22);
  ctx.fillStyle = fill; ctx.beginPath(); palm(ctx); ctx.fill();
  // palm crease + knuckle lines
  ctx.strokeStyle = cut ? 'rgba(26,20,16,0.55)' : 'rgba(42,33,27,0.7)';
  ctx.lineWidth = ky * 0.035;
  ctx.beginPath(); ctx.moveTo(X(-0.22), Y(0.02)); ctx.quadraticCurveTo(X(-0.02), Y(0.22), X(0.2), Y(0.06)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X(-0.18), Y(0.3)); ctx.quadraticCurveTo(X(0.0), Y(0.4), X(0.16), Y(0.3)); ctx.stroke();
  if (!cut) hatch(ctx, kx, r, (g) => { g.ellipse(X(0.12), Y(0.26), X(0.16), Y(0.2), 0, 0, Math.PI * 2); }, 0.7, 0.05, 'rgba(42,33,27,0.35)', 0.005);
  return c;
}

/* ===================================================== stretchy sleeve */
// a short length of his shirt sleeve; drawn stretched between the screen edge and his wrist
export function armSleeve(variant) {
  const [c, ctx, kx, ky] = rectCanvas(256, 64);
  const r = rng(173);
  const cut = variant === 'cut';
  const band = (g) => { g.rect(-kx, -ky * 0.78, kx * 2, ky * 1.56); };
  if (cut) {
    ctx.fillStyle = SHIRT; ctx.beginPath(); band(ctx); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = ky * 0.16;
    for (const y of [-0.78, 0.78]) { ctx.beginPath(); ctx.moveTo(-kx, y * ky); ctx.lineTo(kx, y * ky); ctx.stroke(); }
    ctx.strokeStyle = SHIRT_D; ctx.lineWidth = ky * 0.12;
    for (const x of [-0.55, 0.05, 0.6]) { ctx.beginPath(); ctx.moveTo(x * kx, -ky * 0.5); ctx.quadraticCurveTo((x + 0.08) * kx, 0, x * kx, ky * 0.5); ctx.stroke(); }
  } else {
    paperFill(ctx, band);
    for (const y of [-0.78, 0.78]) pencil(ctx, ky, r, (g) => { g.moveTo(-kx, y * ky); g.lineTo(kx, y * ky); }, 0.09);
    hatch(ctx, ky, r, band, 0.5, 0.22, 'rgba(42,33,27,0.4)', 0.025);
  }
  return c;
}

/* ===================================================== grabbing fist */
// same framing as handOpen (512×256, sleeve on the right), but the fingers clench over the note,
// whose yellow corner pokes out between thumb and knuckles
export function handGrab(variant) {
  const [c, ctx, kx, ky] = rectCanvas(512, 256);
  const r = rng(151);
  const cut = variant === 'cut';
  const X = (v) => v * kx, Y = (v) => v * ky;
  const ink = cut ? INK : PENCIL, fill = cut ? SKIN : PAPER;
  const sleeve = (g) => { g.rect(X(0.36), Y(-0.5), X(0.66), Y(1.16)); };
  const cuff = (g) => { g.rect(X(0.28), Y(-0.54), X(0.12), Y(1.24)); };
  if (cut) {
    ctx.fillStyle = SHIRT; ctx.beginPath(); sleeve(ctx); ctx.fill();
    ctx.fillStyle = SHIRT_D; ctx.beginPath(); cuff(ctx); ctx.fill();
  } else {
    paperFill(ctx, sleeve); pencil(ctx, kx, r, sleeve, 0.012); pencil(ctx, kx, r, cuff, 0.012);
    hatch(ctx, kx, r, sleeve, 0.5, 0.06, 'rgba(42,33,27,0.45)', 0.006);
  }
  // the crumpled note, behind the fist
  ctx.save();
  ctx.translate(X(-0.36), Y(-0.36)); ctx.rotate(-0.5);
  ctx.fillStyle = '#FFE680'; ctx.strokeStyle = ink; ctx.lineWidth = ky * 0.04;
  ctx.beginPath(); ctx.moveTo(X(-0.12), Y(-0.3)); ctx.lineTo(X(0.12), Y(-0.36)); ctx.lineTo(X(0.16), Y(0.3)); ctx.lineTo(X(-0.1), Y(0.34)); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.lineWidth = ky * 0.02;
  for (const yy of [-0.12, 0.04]) { ctx.beginPath(); ctx.moveTo(X(-0.06), Y(yy)); ctx.lineTo(X(0.08), Y(yy - 0.02)); ctx.stroke(); }
  ctx.restore();
  // fist: a chunky rounded block with four knuckle bumps and a thumb wrapped across
  const fist = (g) => {
    g.moveTo(X(0.26), Y(-0.42));
    g.bezierCurveTo(X(0.0), Y(-0.6), X(-0.4), Y(-0.52), X(-0.46), Y(-0.16));
    g.bezierCurveTo(X(-0.52), Y(0.3), X(-0.3), Y(0.62), X(0.02), Y(0.6));
    g.lineTo(X(0.28), Y(0.5)); g.closePath();
  };
  ctx.fillStyle = fill; ctx.beginPath(); fist(ctx); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = ky * 0.06; ctx.beginPath(); fist(ctx); ctx.stroke();
  ctx.lineWidth = ky * 0.04;
  for (let i = 0; i < 3; i++) { // finger creases
    const y = -0.18 + i * 0.22;
    ctx.beginPath(); ctx.moveTo(X(-0.47), Y(y)); ctx.quadraticCurveTo(X(-0.3), Y(y + 0.1), X(-0.12), Y(y + 0.02)); ctx.stroke();
  }
  // thumb over the top
  ctx.fillStyle = fill; ctx.lineWidth = ky * 0.05;
  ctx.beginPath(); ctx.ellipse(X(-0.12), Y(-0.34), X(0.24), Y(0.13), -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (!cut) hatch(ctx, kx, r, fist, 0.7, 0.05, 'rgba(42,33,27,0.3)', 0.005);
  return c;
}

// comic impact burst: radiating strokes + a few sparks (256²)
export function impactBurst(variant) {
  const [c, ctx, k] = canvas(256);
  const r = rng(77);
  ctx.strokeStyle = variant === 'cut' ? '#D4A017' : INK;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (r() - 0.5) * 0.2, a0 = 0.5 + r() * 0.12, a1 = 0.86 + r() * 0.12;
    ctx.lineWidth = k * (i % 2 ? 0.035 : 0.06);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * a0 * k, Math.sin(a) * a0 * k); ctx.lineTo(Math.cos(a) * a1 * k, Math.sin(a) * a1 * k); ctx.stroke();
  }
  return c;
}

/* ===================================================== closing hand (drawn in-betweens) */
// Same framing and drawing style as handOpen. t = 0.5 → fingers half-curled, t = 1 → clenched fist
// with the note trapped under the thumb (its yellow corner pokes out above).
export function handClose(variant, t = 1) {
  const [c, ctx, kx, ky] = rectCanvas(512, 256);
  const r = rng(149);
  const cut = variant === 'cut';
  const X = (v) => v * kx, Y = (v) => v * ky;
  const lerp = (a, b, u) => a + (b - a) * u;
  const ink = cut ? INK : PENCIL, fill = cut ? SKIN : PAPER;
  const sleeve = (g) => { g.rect(X(0.36), Y(-0.5), X(0.66), Y(1.16)); };
  const cuff = (g) => { g.rect(X(0.28), Y(-0.54), X(0.12), Y(1.24)); };
  const palm = (g) => { g.ellipse(X(-0.02), Y(0.14), X(0.34), Y(0.36), 0, 0, Math.PI * 2); };
  if (cut) {
    ctx.fillStyle = SHIRT; ctx.beginPath(); sleeve(ctx); ctx.fill();
    ctx.fillStyle = SHIRT_D; ctx.beginPath(); cuff(ctx); ctx.fill();
  } else {
    paperFill(ctx, sleeve); pencil(ctx, kx, r, sleeve, 0.012); pencil(ctx, kx, r, cuff, 0.012);
    hatch(ctx, kx, r, sleeve, 0.5, 0.06, 'rgba(42,33,27,0.45)', 0.006);
  }
  // fingers: base → knuckle → tip. Open tips point left; closing, the knuckle pulls in and the tip folds back.
  const fingers = [0, 1, 2, 3].map((i) => {
    const y0 = -0.06 + i * 0.16;
    const base = [-0.2, y0];
    const openTip = [-0.8 + i * 0.07, y0 - 0.2 + i * 0.05];
    const knuckle = [lerp(openTip[0] * 0.75, -0.5 + i * 0.02, t), lerp(openTip[1], y0 - 0.04, t)];
    const tip = [lerp(openTip[0], -0.3 + i * 0.01, t), lerp(openTip[1], y0 + 0.13, t)];
    return [base, knuckle, tip];
  });
  const thumbOpen = [[0.08, -0.12], [-0.16, -0.7]], thumbFist = [[0.06, -0.2], [-0.38, -0.24]];
  const thumb = thumbOpen.map((p, i) => [lerp(p[0], thumbFist[i][0], t), lerp(p[1], thumbFist[i][1], t)]);
  const chain = (pts, w) => {
    ctx.lineWidth = w; ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // the note, squeezed between thumb and fingers (only once the hand has closed on it)
  if (t >= 0.5) {
    ctx.save();
    ctx.translate(X(-0.3), Y(-0.3)); ctx.rotate(-0.35 - (1 - t) * 0.4);
    ctx.fillStyle = cut ? '#E8B92E' : '#FFF2BF'; ctx.strokeStyle = ink; ctx.lineWidth = ky * 0.045;
    ctx.beginPath(); ctx.moveTo(X(-0.15), Y(-0.34)); ctx.lineTo(X(0.13), Y(-0.4)); ctx.lineTo(X(0.18), Y(0.26)); ctx.lineTo(X(-0.12), Y(0.3)); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = ky * 0.025;
    for (const yy of [-0.2, -0.06]) { ctx.beginPath(); ctx.moveTo(X(-0.08), Y(yy)); ctx.lineTo(X(0.09), Y(yy - 0.03)); ctx.stroke(); }
    ctx.restore();
  }
  // ink pass: outlines of everything, then the fill pass on top → chunky outlined cartoon digits
  ctx.strokeStyle = ink;
  for (const f of fingers) chain(f, ky * 0.27);
  chain(thumb, ky * 0.3);
  ctx.beginPath(); palm(ctx); ctx.lineWidth = ky * 0.06; ctx.stroke();
  ctx.fillStyle = fill; ctx.beginPath(); palm(ctx); ctx.fill();
  ctx.strokeStyle = fill;
  // back-to-front so each lower finger tucks under the one above
  for (let i = fingers.length - 1; i >= 0; i--) chain(fingers[i], ky * (t > 0.6 ? 0.16 : 0.19));
  // thumb last, over the note
  ctx.strokeStyle = ink; chain(thumb, ky * 0.3);
  ctx.strokeStyle = fill; chain(thumb, ky * 0.22);
  if (!cut) hatch(ctx, kx, r, (g) => { g.ellipse(X(0.12), Y(0.26), X(0.16), Y(0.2), 0, 0, Math.PI * 2); }, 0.7, 0.05, 'rgba(42,33,27,0.35)', 0.005);
  return c;
}

/* ===================================================== a note resting on the open palm */
// Notion-style: flat pale sticky note, bold even ink outline, two scribbled lines and a strip of tape.
export function heldNote(variant) {
  const [c, ctx, kx, ky] = rectCanvas(256, 192);
  const cut = variant === 'cut';
  const X = (v) => v * kx, Y = (v) => v * ky;
  const w = ky * 0.075;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = cut ? '#E8B92E' : '#FFF2BF';
  ctx.strokeStyle = '#111';
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.roundRect(X(-0.82), Y(-0.7), X(1.64), Y(1.5), ky * 0.1); ctx.fill(); ctx.stroke();
  ctx.lineWidth = w * 0.7;
  for (const [y, l] of [[-0.15, 0.5], [0.22, 0.3]]) {
    ctx.beginPath(); ctx.moveTo(X(-0.55), Y(y));
    ctx.bezierCurveTo(X(-0.3), Y(y - 0.08), X(0), Y(y + 0.08), X(l), Y(y)); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,253,248,0.9)'; ctx.lineWidth = w * 0.6;
  ctx.save(); ctx.translate(0, Y(-0.72)); ctx.rotate(-0.06);
  ctx.beginPath(); ctx.rect(X(-0.3), Y(-0.14), X(0.6), Y(0.28)); ctx.fill(); ctx.stroke(); ctx.restore();
  return c;
}
