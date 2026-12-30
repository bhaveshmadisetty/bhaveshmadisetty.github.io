import './cut.css';
import { gsap } from 'gsap';
import { drawRaw, drawCut } from './posters.js';
import { createRenderer } from './gl.js';
import { createFace } from './face.js';
import { buildFaceArt, scribble, doodle, DOODLE_NAMES, handOpen, impactBurst, heldNote, armSleeve, helper, closeSign, padPair } from './art.js';
import { createBrief } from './brief.js';
import { sound } from './sound.js';
import { initEgg } from './egg.js';
import { initPress } from './press.js';
import { initMobileNav } from './mobile.js';
import handOpenUrl from './assets/hand-open.webp';
import handFistUrl from './assets/hand-fist.webp';
import signUrl from './assets/close-sign.webp';

// geometry of the hand drawings (sprite space: x −1..1 across, y −1..1 down; sleeve exits at x = 1)
const HAND = {
  palm: [-0.3, 0.17],  // centre of the open palm — where a dropped note lands
  sleeveY: 0.18,       // sleeve centre line
  sleeveH: 0.46,       // sleeve half-height
  wrist: 0.54,         // hand / cuff boundary (fraction of width)
  sleeveX: 0.9         // where the stretchy sleeve takes over from the drawing
};
import { PROFILE } from './data.js';
import { renderContent, initHud } from './ui.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches;
const canvas = document.getElementById('stage');
const root = document.documentElement;
const VIEW_H = 4.142;
const BASE = 0.825;
// quality: 'gpu' always starts at the screen's full sharpness; 'soft' is software WebGL (no GPU at all)
//  dpr: render-resolution cap · idleSkip: only draw when something on screen changed · fps: frame cap
const TIERS = {
  gpu: { dpr: 2, idleSkip: false, fps: 0 },
  soft: { dpr: 0.75, idleSkip: true, fps: 30 }
};
// a GPU that truly can't keep up drops through these, but never below 1 canvas pixel per CSS pixel
const SCALES = [1, 0.75, 0.5];
let tier = TIERS.gpu, scaleAt = 0;
const dprAt = (i) => {
  const native = Math.min(devicePixelRatio || 1, tier.dpr);
  return tier === TIERS.soft ? native : Math.max(Math.min(1, native), native * SCALES[i]);
};
function setTier(name) { tier = TIERS[name]; scaleAt = 0; root.dataset.gpu = name; }

async function fontsReady() {
  const want = ['400 40px Rye', 'italic 400 20px Fraunces', '400 14px "JetBrains Mono"', '500 30px Caveat'];
  await Promise.race([Promise.all(want.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]);
}

/* ---------------- layout ---------------- */
function layout() {
  const W = innerWidth;
  const H = canvas.clientHeight || innerHeight;
  const dpr = dprAt(scaleAt);
  const landscape = W / H > 1.05;
  const cx = W * 0.5;
  let cy = H * 0.5;
  let U = H / VIEW_H; // px per world unit
  // keep the head inside narrow portrait screens
  const headHalf = BASE * U;
  const maxHalf = W * 0.36;
  if (headHalf > maxHalf) U = maxHalf / BASE;
  if (!landscape) {
    // portrait (phones): the stack "hi, i'm…" → face → "(that's me)" is 3.22 head-halves tall, its middle
    // 0.18 above the face centre. Fit it between the top bar and the scroll cue near the foot of the
    // *visible* screen (innerHeight: the canvas runs under the mobile URL bar), then centre it there.
    const cueTop = document.getElementById('down-cue').offsetTop; // the scribbled "scroll down" sits under the stack
    const top = 84, bottom = cueTop ? cueTop - 6 : Math.min(H, innerHeight) - 120;
    if (3.22 * BASE * U > bottom - top) U = Math.max(0, bottom - top) / (3.22 * BASE);
    cy = (top + bottom) / 2 + 0.18 * BASE * U;
  }
  return { W, H, dpr, landscape, cx, cy, U, hh: BASE * U };
}

/* ---------------- scribbles (dithered labels around the face) ---------------- */
function scribbleSpecs(L) {
  const first = PROFILE.first || PROFILE.name.split(' ')[0];
  const hh = L.hh;
  // what the face says in RAW → in FINAL CUT, the same on every screen
  const title = { id: 'title', text: `hi, i'm ${first}`, cutText: '(ig) creative dev' };
  const role = { id: 'role', text: `— ${PROFILE.tagline}`, cutText: '— who still edits video' };
  if (L.landscape) {
    return [
      { ...title, font: hh * 0.34, x: L.cx - hh * 2.05, y: L.cy - hh * 1.05 },
      { ...role, font: hh * 0.22, x: L.cx - hh * 1.95, y: L.cy - hh * 0.62 },
      { id: 'me', text: "that's me", cutText: 'still me', arrow: 'left', font: hh * 0.24, x: L.cx + hh * 1.75, y: L.cy - hh * 0.55 }
    ];
  }
  return [
    { ...title, font: Math.min(hh * 0.4, L.W * 0.095), x: L.cx, y: L.cy - hh * 1.59 },
    { ...role, font: hh * 0.24, x: L.cx, y: L.cy - hh * 1.26 },
    { id: 'me', text: "(that's me)", cutText: '(still me)', font: hh * 0.24, x: L.cx, y: L.cy + hh * 1.31 }
  ];
}

/* ---------------- doodles: creative tools orbiting the face ---------------- */
function doodleSpecs(L) {
  const D = L.landscape
    ? [
        ['code', 1.3, -1.3, 0.27, 1.2], ['spark', -1.6, -1.62, 0.2, 1.6], ['clapper', -0.78, -1.42, 0.28, 0.9],
        ['play', 1.35, 0.18, 0.24, 1.1], ['film', 2.3, -1.15, 0.28, 0.7], ['wave', 1.3, 1.35, 0.28, 0.8]
      ]
    : [['spark', -1.02, -0.98, 0.17, 1.6], ['code', 1.02, -0.98, 0.18, 1.2], ['clapper', -1.02, 0.8, 0.19, 0.9], ['play', 1.02, 0.74, 0.17, 1.1]];
  return D.filter(([n]) => DOODLE_NAMES.includes(n)).map(([name, x, y, s, depth]) => ({
    id: 'dd-' + name, doodle: name, x: L.cx + x * L.hh, y: L.cy + y * L.hh, half: s * L.hh, depth
  }));
}

// loader (inline in index.html): report progress, and yield a frame so the countdown can repaint
// between the heavy synchronous steps
const lead = (p, msg) => window.__leader && window.__leader.step(p, msg);
const leadDone = () => window.__leader && window.__leader.done();
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

async function boot() {
  lead(0.32, 'syncing fonts');
  renderContent();
  let liveFace = null;
  initPress({ sound, reducedMotion, getFace: () => liveFace });
  await fontsReady();
  lead(0.45, 'warming up the gpu');
  await nextFrame();

  let renderer = null;
  try { renderer = createRenderer(canvas); } catch (err) { console.warn('[cut] WebGL2 failed', err); }
  if (!renderer) {
    root.classList.add('no-webgl');
    root.classList.add('is-ready');
    initMobileNav();
    leadDone();
    return;
  }
  {
    // ?gpu=gpu|soft forces a tier (for testing)
    const forced = new URLSearchParams(location.search).get('gpu');
    setTier(TIERS[forced] ? forced : renderer.tier);
  }

  // the drawer interaction (finger → panel) is a desktop, landscape thing; touch keeps the scrolling page
  const drawerMode = desktop && layout().landscape;

  /* ----- art → sprite textures ----- */
  lead(0.55, 'drawing the face');
  await nextFrame();
  const art = buildFaceArt();
  for (const [part, states] of Object.entries(art)) {
    for (const [state, v] of Object.entries(states)) renderer.setSprite(`${part}:${state}`, v.raw, v.cut);
  }
  lead(0.72, 'inking the doodles');
  await nextFrame();
  // doodle icons live only in the FINAL CUT: the RAW take gets an empty (transparent) canvas of the same size
  for (const n of DOODLE_NAMES) {
    const cut = doodle(n, 'cut'), blank = document.createElement('canvas');
    blank.width = cut.width; blank.height = cut.height;
    renderer.setSprite(`sc:dd-${n}`, blank, cut);
  }
  // stick-figure helpers acting out each instruction
  const HELPERS = { drag: 'drag', grab: 'grab', pull: 'brief me →' };
  for (const [pose, label] of Object.entries(HELPERS)) renderer.setSprite(`sc:hp-${pose}`, helper(pose, label, 'raw'), helper(pose, label, 'cut'));
  renderer.setSprite('hand:open', handOpen('raw'), handOpen('cut'));
  renderer.setSprite('fx:burst', impactBurst('raw'), impactBurst('cut'));
  renderer.setSprite('arm:sleeve', armSleeve('raw'), armSleeve('cut'));
  renderer.setSprite('note:held', heldNote('raw'), heldNote('cut'));
  // the hand-drawn reference hands replace the procedural ones as soon as they load
  // (drawer mode only: phones never show the hand, so they skip the download and the pixel work)
  if (drawerMode) {
    const load = (u) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const canvasOf = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c; };
    // Notion-style: two tones only — bold, even black outlines (thickened, plus the silhouette edge),
    // clean white fill with all pencil shading dropped, and a solid black sleeve past the cuff.
    const notionize = (cv, isPaper, coloured = true) => {
      const g = cv.getContext('2d'), W = cv.width, H = cv.height, N = W * H;
      const im = g.getImageData(0, 0, W, H), d = im.data;
      const ink = new Uint8Array(N), op = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        op[i] = d[i * 4 + 3] > 40 ? 1 : 0;
        const l = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
        ink[i] = op[i] && l < 0.36 ? 1 : 0;
      }
      // drop the small pencil marks (creases, nails, hatching): keep only long connected strokes
      const lab = new Int32Array(N), stack = new Int32Array(N), minSize = Math.round(N * 0.0012);
      for (let i = 0; i < N; i++) {
        if (!ink[i] || lab[i]) continue;
        let sp = 0, n = 0; stack[sp++] = i; lab[i] = 1; const members = [];
        while (sp) {
          const p = stack[--sp]; members.push(p); n++;
          const x = p % W;
          for (const q of [p - 1, p + 1, p - W, p + W, p - W - 1, p - W + 1, p + W - 1, p + W + 1]) {
            if (q < 0 || q >= N || lab[q] || !ink[q]) continue;
            const qx = q % W; if (Math.abs(qx - x) > 1) continue;
            lab[q] = 1; stack[sp++] = q;
          }
        }
        if (n < minSize) for (const p of members) ink[p] = 0;
      }
      // one even, chunky line: the silhouette edge plus the kept strokes, thickened
      const edge = new Uint8Array(N);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (op[i] && (ink[i] || !op[i - 1] || !op[i + 1] || !op[i - W] || !op[i + W])) edge[i] = 1;
      }
      const R = Math.max(2, Math.round(W / 320)), line = new Uint8Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!edge[y * W + x]) continue;
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          if (dx * dx + dy * dy > R * R) continue;
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          line[yy * W + xx] = 1;
        }
      }
      const cuffEnd = Math.round(W * 0.7), wrist = Math.round(W * HAND.wrist);
      // colour: every white patch left of the cuff is skin, unless it is paper (the crumpled note)
      const comp = new Int32Array(N).fill(-1), skin = [];
      for (let i = 0; i < N; i++) {
        if (comp[i] >= 0 || !op[i] || line[i] || (i % W) > cuffEnd) continue;
        const id = skin.length, st = [i], px = []; comp[i] = id; let sx = 0, sy = 0;
        while (st.length) {
          const p = st.pop(); px.push(p); sx += p % W; sy += (p / W) | 0;
          const x = p % W;
          for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) {
            if (q < 0 || q >= N || comp[q] >= 0 || !op[q] || line[q] || (q % W) > cuffEnd) continue;
            comp[q] = id; st.push(q);
          }
        }
        const cx = sx / px.length / W, cy = sy / px.length / H;
        skin.push(cx < HAND.wrist && !(isPaper && isPaper(cx, cy, px.length / N)));
      }
      const SK = [0xB9, 0x7A, 0x52];
      for (let i = 0; i < N; i++) {
        if (!op[i]) { d[i * 4 + 3] = 0; continue; }
        let c3 = (i % W) > cuffEnd || line[i] ? [17, 17, 17] : [255, 253, 248];
        if (coloured && !line[i] && comp[i] >= 0 && skin[comp[i]]) c3 = SK;
        d[i * 4] = c3[0]; d[i * 4 + 1] = c3[1]; d[i * 4 + 2] = c3[2]; d[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      return cv;
    };
    Promise.all([load(handOpenUrl), load(handFistUrl)]).then(([open, fist]) => {
      const W = open.width, H = open.height;
      // RAW (normal) mode: black ink on white only. FINAL CUT: skin-toned hands.
      const oRaw = notionize(canvasOf(W, H, (g) => g.drawImage(open, 0, 0)), null, false);
      const o = notionize(canvasOf(W, H, (g) => g.drawImage(open, 0, 0)));
      // patches up top-left are the crumpled note, not fingers
      const paper = (cx, cy) => cy < 0.32 || (cx < 0.16 && cy > 0.62);
      const fRaw = notionize(canvasOf(W, H, (g) => g.drawImage(fist, 0, 0)), paper, false);
      const f = notionize(canvasOf(W, H, (g) => g.drawImage(fist, 0, 0)), paper);
      // in-between smear: half open, half closed
      const mix = (a, b) => canvasOf(W, H, (g) => { g.globalAlpha = 0.5; g.drawImage(a, 0, 0); g.globalAlpha = 0.8; g.drawImage(b, 0, 0); });
      const half = mix(o, f), halfRaw = mix(oRaw, fRaw);
      // the stretchy arm: a thin slice of the drawn sleeve, stretched along its length
      const sx = Math.round(W * (1 + 0.86) / 2), sw = Math.round(W * 0.06);
      const sy = Math.round(H * (1 + HAND.sleeveY - HAND.sleeveH) / 2), sh = Math.round(H * HAND.sleeveH);
      const sleeve = canvasOf(256, 64, (g) => g.drawImage(o, sx, sy, sw, sh, 0, 0, 256, 64));
      renderer.setSprite('hand:open', oRaw, o);
      renderer.setSprite('hand:half', halfRaw, half);
      renderer.setSprite('hand:grab', fRaw, f);
      renderer.setSprite('arm:sleeve', sleeve, sleeve);
    }).catch(() => {}); // keep the drawn fallback
  }
  renderer.setSprite('sign', closeSign('raw'), closeSign('cut'));
  if (drawerMode) { // the close sign only appears on the desktop drawer
    const i = new Image();
    i.onload = () => {
      // RAW copy: the skin-toned hand goes back to plain white (ink outlines untouched)
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
      for (let p = 0; p < d.length; p += 4) {
        if (d[p] - d[p + 2] < 25) continue; // neutral pixel: ink or white board
        const t = Math.min(1, Math.max(0, (d[p] - 17) / (0xB9 - 17))); // how far from ink toward skin
        d[p] = 17 + (255 - 17) * t; d[p + 1] = 17 + (253 - 17) * t; d[p + 2] = 17 + (248 - 17) * t;
      }
      g.putImageData(im, 0, 0);
      renderer.setSprite('sign', c, i);
    };
    i.src = signUrl;
  }

  const face = createFace({ desktop, reducedMotion, titleBase: `${PROFILE.name} — Creative Developer` });
  face.setTitle('default');
  liveFace = face;
  if (!drawerMode) initMobileNav();
  initEgg({ face, sound, reducedMotion });
  let L = layout();
  let scribbles = [];
  if (drawerMode) { root.classList.add('drawer-mode'); gsap.set(document.getElementById('panel'), { xPercent: 115 }); }

  function helperSpecs(L) {
    if (!drawerMode) return [];
    const s = L.hh * 0.3, low = L.H < 820 ? 1.36 : 1.5;
    return [
      { id: 'hp-drag', x: L.cx - L.hh * 0.42, y: L.cy + L.hh * low, half: s },
      { id: 'hp-grab', x: L.cx + L.hh * 0.42, y: L.cy + L.hh * low, half: s },
      { id: 'hp-pull', x: L.W - L.hh * 0.95, y: L.cy + L.hh * 1.5, half: s }
    ];
  }

  function paint() {
    L = layout();
    const faceGeo = { x: L.cx, y: L.cy, r: L.hh * 0.84 };
    renderer.setSize(L.W, L.H, L.dpr, drawRaw(L.W, L.H, L.dpr, faceGeo), drawCut(L.W, L.H, L.dpr, faceGeo));
    face.resize(L.W, L.H, L.cx, L.cy, L.U);
    const prev = Object.fromEntries(scribbles.map((s) => [s.id, s]));
    scribbles = scribbleSpecs(L).map((spec) => {
      const RES = 72;
      // RAW says one thing, the CUT layer underneath says another (pad both to one size)
      const [raw, cut] = padPair(
        scribble(spec.text, 'raw', { size: RES, arrow: spec.arrow }),
        scribble(spec.cutText || spec.text, 'cut', { size: RES, arrow: spec.arrow }),
        spec.arrow === 'left' ? 'left' : 'center'
      );
      renderer.setSprite(`sc:${spec.id}`, raw, cut);
      const k = spec.font / RES;
      const old = prev[spec.id];
      return {
        ...spec,
        hw: (raw.width * k) / 2,
        hh: (raw.height * k) / 2,
        // the arrow end should sit at x for arrowed labels
        ox: spec.arrow === 'left' ? (raw.width * k) / 2 - spec.font * 0.4 : 0,
        anim: old ? old.anim : { s: reducedMotion ? 1 : 0.5, vis: reducedMotion ? 1 : 0 }
      };
    });
    // doodles join the same show/hide choreography, interleaved after the labels
    for (const d of [...helperSpecs(L), ...doodleSpecs(L)]) {
      const old = prev[d.id];
      scribbles.push({ ...d, hw: d.half, hh: d.half, ox: 0, anim: old ? old.anim : { s: reducedMotion ? 1 : 0.5, vis: reducedMotion ? 1 : 0 } });
    }
  }
  lead(0.88, 'cutting the reel');
  await nextFrame();
  paint();

  /* ----- intro: delay .5 → face at .1, scribbles at .1 (vis) ----- */
  function scribblesShow(delay = 0) {
    if (reducedMotion) return;
    const a = scribbles.map((s) => s.anim);
    gsap.fromTo(a, { s: 0.5 }, { s: 1, duration: 1, stagger: 0.035, ease: 'elastic.out(1.0,0.3)', delay: delay + 0.1, overwrite: true });
    gsap.fromTo(a, { vis: 0 }, { vis: 1, duration: 0.3, stagger: 0.035, ease: 'steps(12)', delay, overwrite: false });
  }
  function scribblesHide() {
    if (reducedMotion) return;
    const a = scribbles.map((s) => s.anim);
    gsap.to(a, { s: 0.75, duration: 0.25, stagger: 0.02, ease: 'elastic.in(1.0,0.3)', overwrite: true });
    gsap.to(a, { vis: 0, duration: 0.2, stagger: 0.02, ease: 'steps(10)', delay: 0.1, overwrite: false });
  }
  face.animateShow(0.6);
  scribblesShow(0.6);

  /* ----- the hand: Bhavesh's arm reaches in from the right, palm up — "give me the brief" ----- */
  const hand = { out: 0, reach: 0, curl: 0, hit: 0, squash: 0 };
  // the arm is a spring: it stretches out of the right edge towards whatever it wants (a note, your cursor)
  const arm = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, grab: null, aimT: 0 };
  function handRest() {
    const phw = L.hh * 1.0, phh = phw / 2;
    return { phw, phh, rx: L.W - phw * 0.6, ry: L.cy + L.hh * 0.3 };
  }
  function handGeo() {
    const { phw, phh, rx, ry } = handRest();
    const slide = hand.out * (phw * 2.6) - hand.reach * phw * 0.4;
    return { phw, phh, px: rx + slide + arm.x, py: ry + arm.y, slide };
  }
  // rubber band: small pulls follow 1:1, long ones get harder and harder
  function band(dx, dy) {
    const len = Math.hypot(dx, dy), max = L.W * 0.5;
    if (len < 1) return [0, 0];
    const k = (max * (1 - Math.exp(-len / max))) / len;
    return [dx * k, dy * k];
  }
  // aim the palm at a screen point; f = how much of the way the arm stretches (0..1)
  function aim(pt, f = 1) {
    if (arm.grab) return;
    if (!pt) { arm.tx = 0; arm.ty = 0; return; }
    const { phw, phh, rx, ry } = handRest();
    const p0x = rx + phw * HAND.palm[0], p0y = ry + phh * HAND.palm[1];
    [arm.tx, arm.ty] = band((pt.x - p0x) * f, (pt.y - p0y) * f);
  }
  function handHit(x, y) {
    if (!drawerMode || drawerOpen || hand.out > 0.3) return false;
    const g = handGeo();
    return Math.abs(x - g.px) < g.phw * 0.85 && Math.abs(y - g.py) < g.phh * 0.9;
  }
  // where a dropped note should land: the middle of the palm
  function palm() {
    const g = handGeo();
    return { x: g.px + g.phw * HAND.palm[0], y: g.py + g.phh * HAND.palm[1], r: g.phw * 0.5 };
  }

  /* ----- drawer (the content card) ----- */
  const panel = document.getElementById('panel');
  const signBtn = document.getElementById('sign-hit');
  const sign = { s: 0 };
  let drawerOpen = false;
  let opener = null;
  const behind = [document.getElementById('briefs'), document.getElementById('tl'), document.getElementById('toggle'), document.querySelector('.hud')];
  let brief = null;
  function openDrawer(targetId) {
    if (!drawerMode) return false;
    const jump = () => {
      const el = targetId && document.getElementById(targetId);
      panel.scrollTo({ top: el ? el.offsetTop - 28 : 0, behavior: drawerOpen && !reducedMotion ? 'smooth' : 'auto' });
    };
    if (drawerOpen) { jump(); return true; }
    drawerOpen = true;
    opener = document.activeElement;
    root.classList.add('drawer-open');
    behind.forEach((el) => el && (el.inert = true)); // hidden controls leave the tab order
    jump();
    const d = reducedMotion ? 0 : 1;
    sound.play('open');
    gsap.fromTo(panel, { xPercent: 115 }, { xPercent: 0, duration: 0.6 * d, ease: 'power4.out', overwrite: true });
    gsap.to(hand, { out: 1, duration: 0.45 * d, ease: 'power3.in', overwrite: true });
    scribblesHide();
    face.moveLeft(L.W * 0.03);
    face.react('laugh');
    setTimeout(() => drawerOpen && face.react('default'), 650);
    gsap.fromTo(sign, { s: 0 }, { s: 1, duration: 1 * d, delay: 0.45 * d, ease: 'elastic.out(1.0,0.35)', overwrite: true });
    panel.focus({ preventScroll: true });
    return true;
  }
  function closeDrawer() {
    if (!drawerOpen) return;
    drawerOpen = false;
    behind.forEach((el) => el && (el.inert = false));
    // hand focus back to whatever opened the card (or the first note still on the desk)
    const back = opener && opener.isConnected && opener !== document.body && !opener.classList.contains('used') ? opener
      : document.querySelector('.note:not(.used)') || document.querySelector('.nav a');
    back && back.focus({ preventScroll: true });
    const d = reducedMotion ? 0 : 1;
    sound.play('close');
    gsap.to(sign, { s: 0, duration: 0.25 * d, ease: 'power2.in', overwrite: true });
    gsap.to(panel, {
      xPercent: 115, duration: 0.45 * d, ease: 'power3.in', overwrite: true,
      onComplete: () => root.classList.remove('drawer-open')
    });
    face.moveCenter();
    face.express({ title: 'T_T' });
    setTimeout(() => !drawerOpen && face.express({ title: ':D' }), 900);
    returnHand(0.35);
    scribblesShow(0.35);
    brief && brief.reset();
  }
  function returnHand(delay = 0) {
    const d = reducedMotion ? 0 : 1;
    // it comes back as an open hand again, ready for the next note
    gsap.killTweensOf(hand, 'curl');
    hand.curl = 0;
    gsap.to(hand, { out: 0, duration: 0.9 * d, delay: delay * d, ease: 'elastic.out(1.0,0.5)', overwrite: true });
  }
  signBtn.addEventListener('click', closeDrawer);
  // the name card is a link to '/': on this page a click would reload and reset the whole take, so it
  // closes the card instead (or just stays put); ctrl/cmd/middle-click still open a new tab
  const markEl = document.querySelector('.mark');
  markEl.addEventListener('click', (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (drawerOpen) closeDrawer();
    else if (!drawerMode) scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }); // phones: back to the top
    else { face.react('laugh'); setTimeout(() => !drawerOpen && face.react('default'), 600); }
  });
  // sound: off by default, remembered; the button shows a little level meter while it's on
  const snd = document.getElementById('snd');
  const sndSync = (v) => { snd.setAttribute('aria-pressed', String(v)); snd.querySelector('.snd-l').textContent = v ? 'sound on' : 'sound off'; };
  sndSync(sound.on);
  sound.onChange(sndSync);
  snd.addEventListener('click', () => sound.toggle());

  // volume slider: pops out on hover, briefly after sound turns on, while dragging, or on keyboard focus
  const dock = document.getElementById('snd-dock'), volR = document.getElementById('vol-r'), volV = document.getElementById('vol-v');
  let peekT = 0;
  const peek = (ms = 2200) => { dock.classList.add('peek'); clearTimeout(peekT); peekT = setTimeout(() => dock.classList.remove('peek'), ms); };
  const volSync = (v) => {
    const p = Math.round(v * 100);
    volR.value = p; volR.style.setProperty('--p', p + '%'); volV.textContent = p;
    volR.setAttribute('aria-valuetext', p + '%');
  };
  volSync(sound.volume);
  dock.classList.toggle('is-on', sound.on);
  sound.onChange((v) => { dock.classList.toggle('is-on', v); if (v) peek(); });
  volR.addEventListener('input', () => { sound.setVolume(volR.value / 100); volSync(sound.volume); peek(); });
  volR.addEventListener('pointerdown', () => { clearTimeout(peekT); dock.classList.add('peek'); });
  volR.addEventListener('pointerup', () => peek(1800));
  dock.addEventListener('wheel', (e) => {
    if (!sound.on) return;
    e.preventDefault();
    sound.setVolume(sound.volume + (e.deltaY < 0 ? 0.03 : -0.03)); volSync(sound.volume); peek(1600);
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawerOpen) closeDrawer();
    else brief && brief.cancel();
  });
  // header links open the card at their section instead of scrolling the page
  document.querySelectorAll('.nav a[href^="#"], .skip').forEach((a) => a.addEventListener('click', (e) => {
    if (openDrawer(a.getAttribute('href').slice(1))) e.preventDefault();
  }));

  if (drawerMode) {
    brief = createBrief({
      face, reducedMotion, palm, openDrawer,
      // CLENCH: the palm snaps into a fist on the note — squash, burst lines, a little camera shake
      grip: () => {
        // CLENCH: open → smear → fist around the note, and the impact lands on the fist frame
        if (reducedMotion) { hand.curl = 1; return; }
        gsap.timeline()
          .to(hand, { curl: 0.5, duration: 0.06, ease: 'steps(1)' })
          .to(hand, { curl: 1, duration: 0.06, ease: 'steps(1)' })
          .call(() => {
            sound.play('impact');
            gsap.fromTo(hand, { squash: 1 }, { squash: 0, duration: 0.55, ease: 'elastic.out(1.2,0.32)', overwrite: 'auto' });
            gsap.fromTo(hand, { hit: 1 }, { hit: 0, duration: 0.34, ease: 'steps(4)', overwrite: 'auto' });
            arm.vx += 420; arm.vy += 120; // recoil
            gsap.to(canvas, { keyframes: [{ x: -8, y: 5 }, { x: 6, y: -4 }, { x: -4, y: 2 }, { x: 2, y: -1 }, { x: 0, y: 0 }], duration: 0.3, ease: 'none', clearProps: 'transform' });
          });
      },
      // SNAP: after the beat, the fist yanks the note off-screen
      takeNote: () => {
        sound.play('snap');
        gsap.to(hand, {
          out: 1, duration: reducedMotion ? 0 : 0.22, ease: 'back.in(2.4)', overwrite: 'auto',
          // it slams into the edge of the screen: the whole site takes the hit from the right
          onComplete: () => {
            if (reducedMotion) return;
            sound.play('impact');
            gsap.fromTo(document.body, { x: 0, y: 0, rotation: 0 }, {
              keyframes: [{ x: -26, y: 4, rotation: -0.6 }, { x: 14, y: -3, rotation: 0.35 }, { x: -7, y: 2, rotation: -0.15 }, { x: 3, y: -1, rotation: 0.05 }, { x: 0, y: 0, rotation: 0 }],
              duration: 0.42, ease: 'none', clearProps: 'transform', transformOrigin: '100% 50%'
            });
          }
        });
      },
      returnHand: () => returnHand(0.1),
      setReach: (v) => gsap.to(hand, { reach: v, duration: 0.25, ease: 'power2.out', overwrite: true }),
      aim
    });
    brief.layout(L);
  }

  /* ----- input ----- */
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, uv: [0.5, 0.5], smooth: [0.5, 0.5], last: 0 };
  let holding = false;
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY;
    ptr.uv = [e.clientX / L.W, 1 - e.clientY / L.H];
    ptr.last = performance.now();
    if (arm.grab) {
      const { rx, ry } = handRest();
      [arm.tx, arm.ty] = band(e.clientX - arm.grab.ox - rx, e.clientY - arm.grab.oy - ry);
      canvas.style.cursor = 'grabbing';
      return;
    }
    face.pointerMove(e.clientX, e.clientY);
    if (heroOnScreen) face.updateHover(e.clientX, e.clientY, !!(brief && brief.running));
    canvas.style.cursor = face.dragging ? 'grabbing' : face.hovering || handHit(e.clientX, e.clientY) ? 'grab' : '';
  }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault(); // no text selection while dragging
    if (handHit(e.clientX, e.clientY) && !(brief && brief.running)) {
      const g = handGeo();
      arm.grab = { ox: e.clientX - g.px + arm.x, oy: e.clientY - g.py + arm.y };
      face.express({ title: 'hey! :o' });
      sound.play('grab');
      canvas.style.cursor = 'grabbing';
      return;
    }
    if (!face.pointerDown(e.clientX, e.clientY)) { holding = true; sound.play('hold'); } // not on the face → razor
    else sound.play('grab');
    canvas.style.cursor = face.dragging ? 'grabbing' : '';
  });
  const release = (e) => {
    if (face.dragging) sound.play('boing');
    holding = false;
    if (arm.grab) {
      const far = Math.hypot(arm.x, arm.y) > L.W * 0.18;
      arm.grab = null; arm.tx = 0; arm.ty = 0; // let go → it twangs back
      face.express({ title: far ? 'boing x/' : ':D' });
      sound.play('boing');
      setTimeout(() => face.express({ title: ':D' }), 900);
      return;
    }
    face.pointerUp(e.clientX ?? ptr.x, e.clientY ?? ptr.y);
    canvas.style.cursor = face.hovering ? 'grab' : '';
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  /* ----- toggle / shuttle ----- */
  // the FINAL CUT cue: a scribbled note + arrow into the switch, until the visitor has flipped it once
  const cue = document.getElementById('cut-cue'), toggleEl = document.getElementById('toggle');
  let flipped = false;
  try { flipped = localStorage.getItem('cut-flipped') === '1'; } catch {}
  const placeCue = () => {
    const r = toggleEl.getBoundingClientRect();
    if (r.width) cue.style.setProperty('--cue-r', `${Math.round(innerWidth - r.left + 34)}px`);
  };
  const retireCue = () => {
    if (flipped) return;
    flipped = true;
    try { localStorage.setItem('cut-flipped', '1'); } catch {}
    root.classList.remove('cue-on', 'cue-drawn');
  };
  if (!flipped && drawerMode) {
    placeCue();
    addEventListener('resize', placeCue);
    root.classList.add('cue-on');
    setTimeout(() => { if (!flipped) { placeCue(); root.classList.add('cue-drawn'); } }, 3500);
  }
  cue.addEventListener('click', () => toggleEl.click());
  let speed = 1;
  const wipe = { v: 0, at: [0.5, 0.5] };
  initHud({
    reducedMotion,
    onSpeed: (s) => (speed = s),
    // on desktop J / K / L scrub the timeline's chapters instead of the boil speed
    onScrub: brief ? (k) => { const r = brief.scrub(k, drawerOpen); if (r === 'close') closeDrawer(); return true; } : null,
    onCut: (v, at) => {
      retireCue();
      wipe.at = at || [0.5, 0.5];
      sound.play('cut', v);
      // 1.3 s: the tabs sweep in, then their gaps fill and the screen settles seamless (see the seal in gl.js)
      gsap.to(wipe, { v: v ? 1 : 0, duration: reducedMotion ? 0 : 1.3, ease: 'power3.out', overwrite: true });
    }
  });

  /* ----- mobile: hide the face once scrolled past 25% (reference behaviour) ----- */
  let shown = true;
  addEventListener('scroll', () => {
    if (desktop) return;
    const t = scrollY / innerHeight;
    if (t > 0.25 && shown) { shown = false; face.animateHide(); scribblesHide(); }
    else if (t <= 0.25 && !shown) { shown = true; face.animateShow(); scribblesShow(); }
  }, { passive: true });

  /* ----- resize ----- */
  let lastW = innerWidth, rt;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - lastW) < 2 && !desktop) return; // mobile URL bar jitter
    lastW = innerWidth;
    clearTimeout(rt);
    rt = setTimeout(() => { paint(); brief && brief.layout(L); }, 150);
  });

  /* ----- visibility ----- */
  let heroOnScreen = true;
  new IntersectionObserver(([e]) => { heroOnScreen = e.isIntersecting; face.setVisible(heroOnScreen); }, { threshold: 0 })
    .observe(document.querySelector('.hero'));

  /* ----- loop ----- */
  const onion = { frames: [], tick: -1, fade: 0 };
  const dropRing = document.getElementById('drop-ring');
  let last = performance.now(), frames = 0, tick = 0, time = 0, hold = 0;
  // adaptive quality: average frame time, how long it has been slow / smooth, and failed climbs back up
  let ema = 0, slowFor = 0, smoothFor = 0, settleUntil = performance.now() + 3000, climbs = 0;
  function setScale(i, now) {
    scaleAt = i;
    paint(); brief && brief.layout(L);
    ema = slowFor = smoothFor = 0; settleUntil = now + 2000;
  }
  // low tier: skip drawing when nothing changed (the reveal trail keeps fading for ~1.2 s after a change)
  let lastSig = '', activeUntil = 0, lastTick = -1;
  function loop(now) {
    requestAnimationFrame(loop);
    if (tier.fps && now - last < 1000 / tier.fps - 2) return;
    const rawDt = now - last;
    const dt = Math.min(50, rawDt);
    last = now;
    if (!heroOnScreen || document.hidden) return;
    if (rawDt > 250) {
      // a gap, not a slow frame: the tab was in the background, the laptop slept, a dialog was open…
      ema = slowFor = smoothFor = 0; settleUntil = now + 2000;
    } else if (!tier.fps && now > settleUntil) {
      // 30 fps (battery saver) is fine; only a sustained < 22 fps costs sharpness
      ema = ema ? ema + (rawDt - ema) * 0.1 : rawDt;
      slowFor = ema > 45 ? slowFor + rawDt : 0;
      smoothFor = ema < 24 ? smoothFor + rawDt : 0;
      if (slowFor > 3000 && scaleAt < SCALES.length - 1 && dprAt(scaleAt + 1) < dprAt(scaleAt)) setScale(scaleAt + 1, now);
      // smooth again: climb back towards full sharpness (each retry waits twice as long)
      else if (scaleAt > 0 && smoothFor > 10000 * 2 ** climbs) { climbs++; setScale(scaleAt - 1, now); }
    }
    time += dt / 1000;
    frames++;
    // stepped tick every 16 rendered frames at 1×; J/L shuttle speeds it up, K freezes it
    const every = speed === 0 ? Infinity : Math.max(1, Math.round(16 / Math.abs(speed)));
    if (!reducedMotion && frames % every === 0) tick++;

    const px = ptr.smooth[0], py = ptr.smooth[1];
    ptr.smooth[0] += (ptr.uv[0] - px) * 0.35;
    ptr.smooth[1] += (ptr.uv[1] - py) * 0.35;
    const vel = [ptr.smooth[0] - px, ptr.smooth[1] - py];
    hold += ((holding && !reducedMotion ? 1 : 0) - hold) * (holding ? 0.06 : 0.12);

    const list = [];
    for (const s of scribbles) {
      if (s.anim.vis <= 0.001) continue;
      let x = s.x + s.ox, y = s.y, rot = 0;
      if (s.doodle) {
        // gentle depth parallax with the shared eased cursor + a wiggle that only moves on the stepped tick
        const e = face.eased;
        x += e[0] * L.hh * 0.12 * s.depth;
        y -= e[1] * L.hh * 0.12 * s.depth;
        rot = reducedMotion ? 0 : Math.sin(tick * 1.7 + s.depth * 9) * 0.06;
      }
      list.push({ id: `sc:${s.id}`, x, y, hw: s.hw * s.anim.s, hh: s.hh * s.anim.s, rot, vis: s.anim.vis });
    }
    {
      // arm spring (stiffer while you hold it, bouncy when it lets go)
      const K = arm.grab ? 420 : 150, C = arm.grab ? 30 : 9, h = Math.min(dt, 34) / 1000;
      arm.vx += (K * (arm.tx - arm.x) - C * arm.vx) * h;
      arm.vy += (K * (arm.ty - arm.y) - C * arm.vy) * h;
      arm.x += arm.vx * h; arm.y += arm.vy * h;
      if (reducedMotion) { arm.x = arm.tx; arm.y = arm.ty; arm.vx = arm.vy = 0; }
    }
    if (drawerMode && hand.out < 0.999) {
      const g = handGeo();
      // the arm's direction: from the hand back to where the sleeve leaves the screen
      const ax = L.W + g.phw * 0.6 + g.slide, ay = handRest().ry + g.phh * HAND.sleeveY;
      const th = Math.atan2(ay - g.py - g.phh * HAND.sleeveY, ax - g.px);
      const c = Math.cos(th), s = Math.sin(th);
      // sleeve: stretched from the wrist to the screen edge
      const sx = g.px + c * g.phw * HAND.sleeveX - s * g.phh * HAND.sleeveY, sy = g.py + s * g.phw * HAND.sleeveX + c * g.phh * HAND.sleeveY;
      const slen = Math.hypot(ax - sx, ay - sy);
      if (ax - sx > 2) list.push({ id: 'arm:sleeve', x: (sx + ax) / 2, y: (sy + ay) / 2, hw: slen / 2 + g.phw * 0.06, hh: g.phh * HAND.sleeveH, rot: Math.atan2(ay - sy, ax - sx), vis: 1 });
      // jelly: the hand stretches along its velocity, and along the arm when pulled taut
      const sp = Math.hypot(arm.vx, arm.vy);
      const kv = 1 + Math.min(0.35, sp / 2600), dv = sp > 1 ? [arm.vx / sp, arm.vy / sp] : [1, 0];
      const ka = 1 + Math.min(0.28, Math.hypot(arm.x, arm.y) / (L.W * 1.6));
      const st = (d, k) => { const q = 1 / Math.sqrt(k), e = k - q; return [q + e * d[0] * d[0], e * d[0] * d[1], e * d[0] * d[1], q + e * d[1] * d[1]]; };
      const A = st(dv, kv), B = st([c, s], ka);
      const S = [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
      // grabby fingers: a stepped wiggle (on the boil tick), faster when a note is close
      const wig = reducedMotion ? 0 : Math.sin(tick * (1.9 + hand.reach * 2.5)) * (0.03 + hand.reach * 0.05);
      // impact squash: wider + shorter for a beat
      const q = 1 + hand.squash * 0.28;
      const S2 = [S[0] * q, S[1] / q, S[2] * q, S[3] / q];
      list.push({ id: hand.curl >= 0.99 ? 'hand:grab' : hand.curl >= 0.4 ? 'hand:half' : 'hand:open', x: g.px, y: g.py, hw: g.phw, hh: g.phh, rot: th + (hand.curl > 0 ? 0 : wig) - hand.reach * 0.08, S: S2, vis: 1 });
      if (hand.hit > 0.01) list.push({ id: 'fx:burst', x: g.px - g.phw * 0.15, y: g.py, hw: g.phw * (0.7 + (1 - hand.hit) * 0.5), hh: g.phw * (0.7 + (1 - hand.hit) * 0.5), rot: 0, vis: hand.hit });
      // drop target ring follows the palm while a note is lifted
      if (dropRing) { const p = palm(); dropRing.style.transform = `translate(${p.x}px, ${p.y}px)`; }
    }
    const faceList = face.update(now, dt).map((p) => ({ id: `${p.key}:${p.state}`, x: p.x, y: p.y, hw: p.hw, hh: p.hh, rot: p.rot, S: p.S, vis: 1 }));
    // onion skin: while dragged, the last few stepped frames trail behind as dithered ghosts
    if (face.dragging && !reducedMotion) {
      if (tick !== onion.tick) { onion.tick = tick; onion.frames.unshift(faceList); onion.frames.length = Math.min(onion.frames.length, 3); }
      onion.fade = 1;
    } else onion.fade = Math.max(0, onion.fade - dt / 350);
    if (onion.fade > 0) {
      for (let i = onion.frames.length - 1; i >= 1; i--) {
        const v = onion.fade * (0.42 - i * 0.12);
        for (const s of onion.frames[i]) list.push({ ...s, vis: v });
      }
    } else onion.frames.length = 0;
    list.push(...faceList);
    if (sign.s > 0.001) {
      // the placard hangs beside the name card (top-left), where people reach for a way back
      const m = markEl.getBoundingClientRect();
      const sh = Math.max(54, m.height * 1.5);
      const sx = m.right + sh * 0.75, sy = Math.max(m.top + m.height * 0.5 + sh * 0.2, sh * 0.9 + 10);
      list.push({ id: 'sign', x: sx, y: sy, hw: sh * sign.s, hh: sh * sign.s, rot: reducedMotion ? 0 : Math.sin(tick * 1.3) * 0.05, vis: 1 });
      Object.assign(signBtn.style, { left: `${sx - sh * 0.62}px`, top: `${sy - sh * 0.9}px`, width: `${sh * 1.24}px`, height: `${sh * 1.7}px` });
    }

    const stamp = reducedMotion || drawerOpen || !holding ? 0 : 1;
    if (tier.idleSkip) {
      let sig = `${stamp}|${hold.toFixed(3)}|${wipe.v.toFixed(3)}|${ptr.smooth[0].toFixed(3)},${ptr.smooth[1].toFixed(3)}`;
      for (const s of list) sig += `|${s.id}${s.x.toFixed(1)},${s.y.toFixed(1)},${s.hw.toFixed(1)},${s.hh.toFixed(1)},${(s.vis ?? 1).toFixed(2)}${s.S ? s.S.map((v) => v.toFixed(3)).join() : ''}`;
      // motion keeps drawing for 1.2 s (the reveal trail fades out); the stepped boil tick draws one frame
      if (sig !== lastSig) { lastSig = sig; activeUntil = now + 1200; }
      else if (now > activeUntil && tick === lastTick) return;
      lastTick = tick;
    }

    renderer.frame({
      list, tick, time,
      mouse: ptr.smooth, vel,
      // the face itself shouldn't smear the reveal while it's being dragged
      // the reveal only paints while the button is held (click + drag); plain hovering changes nothing
      stamp,
      hold, wipe: wipe.v, wipeAt: wipe.at,
      face: { x: face.head.x, y: face.head.y, r: face.head.half * 1.3 },
      boil: reducedMotion ? 0 : 1
    });
  }
  requestAnimationFrame(loop);

  // stepped reveals for the panel content
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.sec-head, .row, .chip, .talk > *').forEach((n) => { n.classList.add('reveal'); io.observe(n); });

  root.classList.add('is-ready');
  leadDone();
}

boot().catch((err) => { console.error('[cut] boot failed', err); leadDone(); });
