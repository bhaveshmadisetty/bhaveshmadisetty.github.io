// Face motion model — a numeric re-implementation of the reference site's face
// behaviour (adrienlamy.fr), applied to our own character art.
//   • parts pop in from the head centre: elastic.out(1.0,0.35), 1.15s, stagger .035
//   • one shared eased cursor (.075/frame @144fps), per-part parallax + feedback term
//   • idle 1:2 Lissajous wobble, ±2° roll
//   • hover: scale +.15 (power3.out .5), mouth "wow"
//   • drag: dragFactor → 1 (power4.out .5), eyes closed + "meh", trailing features, tremble
//     release: elastic.out(1.75,0.3) 1.5s, "laugh" then default after .35s
//   • blink every 2800ms for 140ms, right eye +70ms
//   • panel open/close: features fly left/back with a 1.5×/.9 squash then elastic settle
// Our own addition: the whole face is a jelly — it stretches along the drag and
// wobbles back on an under-damped spring when released.
// Units: "world" units where the viewport height = 4.142 (fov 45 @ z 5), y up.

import { gsap } from 'gsap';

const VIEW_H = 4.142;
const BASE_SCALE = 0.825;

// Front-facing caricature layout. Parallax factors + z-order follow the reference.
export const PARTS = [
  { name: 'hairBack', z: 1, pos: [0, 0], scale: 1, parallax: 0.06 },
  { name: 'earLeft', z: 2, pos: [-0.68, -0.02], scale: 0.28, parallax: 0.075 },
  { name: 'earRight', z: 2, pos: [0.68, -0.02], scale: 0.28, parallax: 0.075 },
  { name: 'head', z: 3, pos: [0, 0], scale: 1, parallax: 0.1 },
  { name: 'beard', z: 3.5, pos: [0, 0], scale: 1, parallax: 0.11 },
  { name: 'brows', z: 4, pos: [0, 0.2], scale: 0.5, parallax: 0.135 },
  { name: 'eyeLeft', z: 4, pos: [-0.25, 0.02], scale: 0.13, parallax: 0.135, blinkDelay: 0 },
  { name: 'eyeRight', z: 4, pos: [0.25, 0.02], scale: 0.13, parallax: 0.135, blinkDelay: 70 },
  { name: 'nose', z: 4, pos: [0.0, -0.16], scale: 0.15, parallax: 0.13 },
  { name: 'mouth', z: 4, pos: [0.0, -0.43], scale: 0.4, parallax: 0.125 },
  { name: 'stache', z: 4.5, pos: [0.0, -0.33], scale: 0.3, parallax: 0.125 },
  { name: 'hairFront', z: 5, pos: [0, 0], scale: 1, parallax: 0.125 }
];
const STAGGER = ['head', 'hairBack', 'hairFront', 'earLeft', 'earRight', 'beard', 'nose', 'brows', 'eyeLeft', 'eyeRight', 'mouth', 'stache'];
const BROWS_FOR = { default: 'default', wow: 'up', laugh: 'up', meh: 'down' };
// the tab title doubles as the face's mood, like the reference
const TITLE_FOR = { default: ':D', wow: ':o', meh: 'x/', laugh: ':D' };

export function createFace({ desktop, reducedMotion, titleBase = '' }) {
  const parts = Object.fromEntries(
    PARTS.map((p) => [p.name, {
      ...p, anim: { x: 0, y: 0 }, sq: { x: 1, y: 1 },
      s: { v: reducedMotion ? 1 : 0 }, state: 'default', blink: -(p.blinkDelay || 0)
    }])
  );
  const drawOrder = [...PARTS].sort((a, b) => a.z - b.z).map((p) => parts[p.name]);
  const ordered = STAGGER.map((n) => parts[n]);

  const m = {
    rel: [0, 0], eased: [0, 0], hasMoved: false,
    hoverFactor: 0, dragFactor: 0, hovering: false, dragging: false,
    dragStart: [0, 0], dragRel: [0, 0],
    visible: true, interactive: true,
    look: null // scripted gaze (screen -1..1, y up) — overrides the cursor while the agent works
  };
  // jelly spring (screen fractions, y up) + the axis it stretches along
  const jelly = { x: 0, y: 0, vx: 0, vy: 0, ax: 1, ay: 0 };
  let geo = { W: 1, H: 1, cx: 0.5, cy: 0.5, px: 1 };
  let restoreT = null;

  // the tab wears the face's mood, but only once someone plays: search engines must see the plain name
  let played = false;
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { played = true; }, { once: true, capture: true });
  const tab = (s) => { if (titleBase && played) document.title = `${titleBase} ${s}`; };
  function setTitle(mood) { tab(TITLE_FOR[mood] || ':D'); }
  function setMouth(s) {
    parts.mouth.state = s;
    parts.brows.state = BROWS_FOR[s] || 'default';
    setTitle(s);
  }
  function setEyes(s) { parts.eyeLeft.state = s; parts.eyeRight.state = s; }

  /* ---------- show / hide ---------- */
  function animateShow(delay = 0) {
    if (reducedMotion) { ordered.forEach((p) => (p.s.v = 1)); return; }
    gsap.fromTo(ordered.map((p) => p.s), { v: 0 }, { v: 1, duration: 1.15, stagger: 0.035, ease: 'elastic.out(1.0,0.35)', delay, overwrite: true });
  }
  function animateHide() {
    if (reducedMotion) { ordered.forEach((p) => (p.s.v = 0)); return; }
    gsap.to(ordered.map((p) => p.s), { v: 0, duration: 0.85, stagger: 0.015, ease: 'elastic.out(1.0,0.75)', overwrite: true });
  }

  /* ---------- panel choreography (reference: animateMoveLeft / animateMoveCenter) ---------- */
  function moveTo(targetPx, settleScale, settleAt) {
    const local = (targetPx - geo.cx) / (BASE_SCALE * geo.px);
    const pos = ordered.map((p) => p.anim);
    const sq = ordered.map((p) => p.sq);
    const d = reducedMotion ? 0 : 1;
    // smear: kick the jelly along the direction of travel so the whole head stretches, then wobbles
    const from = geo.cx + ordered[0].anim.x * BASE_SCALE * geo.px;
    const dir = Math.sign(targetPx - from) || 1;
    if (d) { jelly.ax = dir; jelly.ay = 0; jelly.x = 0; jelly.vx = dir * 6; }
    gsap.to(pos, { x: local, y: 0, duration: 1.3 * d, stagger: 0.02 * d, ease: 'elastic.out(1.0,0.5)', overwrite: true });
    gsap.to(sq, { x: 1.5, y: 0.9, duration: 0.15 * d, ease: 'power3.out', overwrite: true });
    gsap.to(sq, { x: settleScale, y: settleScale, duration: 1.3 * d, stagger: 0.02 * d, ease: 'elastic.out(0.8,0.75)', delay: settleAt * d, overwrite: false });
  }
  function moveLeft(targetPx) {
    m.interactive = false;
    if (m.hovering) { m.hovering = false; gsap.to(m, { hoverFactor: 0, duration: 0.5, ease: 'power3.out' }); setMouth('default'); }
    moveTo(targetPx, 1.2, 0.15);
  }
  function moveCenter() {
    m.interactive = true;
    moveTo(geo.cx, 1, 0);
  }

  /* ---------- geometry ---------- */
  function resize(W, H, cx, cy, U) { geo = { W, H, cx, cy, px: U || H / VIEW_H }; }

  /* ---------- input ---------- */
  function pointerMove(x, y) {
    m.rel = [(x / geo.W) * 2 - 1, -((y / geo.H) * 2 - 1)];
    m.hasMoved = true;
    if (m.dragging) m.dragRel = [(x - m.dragStart[0]) / geo.W, -(y - m.dragStart[1]) / geo.H];
  }

  let lastHead = { x: 0, y: 0, half: 0 };
  function hitTest(x, y) {
    return Math.abs(x - lastHead.x) < lastHead.half && Math.abs(y - lastHead.y) < lastHead.half;
  }

  function updateHover(x, y, blocked = false) {
    if (!desktop || m.dragging || !m.hasMoved || !m.visible || !m.interactive) return false;
    const over = !blocked && hitTest(x, y);
    if (over && !m.hovering) {
      m.hovering = true;
      gsap.to(m, { hoverFactor: 1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      setMouth('wow');
    } else if (!over && m.hovering) {
      m.hovering = false;
      gsap.to(m, { hoverFactor: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      setMouth('default');
    }
    return m.hovering;
  }

  function pointerDown(x, y) {
    if (!desktop || !m.hovering || !m.interactive) return false;
    m.dragging = true;
    m.dragStart = [x, y];
    m.dragRel = [0, 0];
    clearTimeout(restoreT);
    gsap.to(m, { dragFactor: 1, hoverFactor: 0, duration: 0.5, ease: 'power4.out', overwrite: 'auto' });
    setEyes('closed');
    setMouth('meh');
    // press squish: a little vertical squash kick
    jelly.ax = 0; jelly.ay = 1; jelly.vy -= 1.2;
    return true;
  }

  function pointerUp(x, y) {
    if (!m.dragging) return;
    m.dragging = false;
    m.dragRel = [0, 0];
    gsap.to(m, { dragFactor: 0, duration: 1.5, ease: 'elastic.out(1.75,0.3)', overwrite: 'auto' });
    setMouth('laugh');
    parts.eyeLeft.blink = -parts.eyeLeft.blinkDelay;
    parts.eyeRight.blink = -parts.eyeRight.blinkDelay;
    restoreT = setTimeout(() => {
      setEyes('default');
      m.hovering = hitTest(x, y);
      setMouth(m.hovering ? 'wow' : 'default');
      if (!m.hovering) gsap.to(m, { hoverFactor: 0, duration: 0.5, ease: 'power3.out' });
    }, 350);
  }

  /** scripted gaze; null hands the eyes back to the cursor */
  function look(v) { m.look = v; }
  /** full expression override: mouth / brows / eyes / tab-title emoticon */
  function express({ mouth, brows, eyes, title } = {}) {
    if (m.dragging) return;
    if (mouth) setMouth(mouth);
    if (brows) parts.brows.state = brows;
    if (eyes) setEyes(eyes);
    if (title) tab(title);
  }

  /** external reactions */
  function react(mood) {
    if (m.dragging) return;
    setMouth(mood);
  }

  /* ---------- jelly ---------- */
  function stepJelly(dt) {
    const h = Math.min(dt, 32) / 1000;
    const tx = m.dragging ? m.dragRel[0] : 0;
    const ty = m.dragging ? m.dragRel[1] : 0;
    if (m.dragging) {
      const L = Math.hypot(tx, ty);
      if (L > 0.01) { jelly.ax = tx / L; jelly.ay = ty / L; }
    }
    const K = 210, C = 9; // under-damped → visible wobble on release
    jelly.vx += (K * (tx - jelly.x) - C * jelly.vx) * h;
    jelly.vy += (K * (ty - jelly.y) - C * jelly.vy) * h;
    jelly.x += jelly.vx * h;
    jelly.y += jelly.vy * h;
    // signed stretch along the last drag axis: + = stretch, − = squash
    const s = Math.max(-0.3, Math.min(0.55, (jelly.x * jelly.ax + jelly.y * jelly.ay) * 1.6));
    // axis in screen space (y down)
    const ux = jelly.ax, uy = -jelly.ay;
    const sa = 1 + s, sb = 1 / Math.sqrt(Math.max(0.4, 1 + s));
    // S = R · diag(sa, sb) · Rᵀ
    return [ux * ux * sa + uy * uy * sb, ux * uy * (sa - sb), ux * uy * (sa - sb), uy * uy * sa + ux * ux * sb];
  }

  /* ---------- per frame ---------- */
  function update(e, dt) {
    const k = 1 - Math.pow(1 - 0.075, dt / (1000 / 144));
    const aim = m.look || m.rel;
    m.eased[0] += (aim[0] - m.eased[0]) * k * (m.look ? 2.2 : 1);
    m.eased[1] += (aim[1] - m.eased[1]) * k * (m.look ? 2.2 : 1);

    if (!m.dragging && !reducedMotion) {
      for (const eye of [parts.eyeLeft, parts.eyeRight]) {
        eye.blink += dt;
        if (eye.blink >= 2800) {
          eye.state = 'closed';
          setTimeout(() => { if (!m.dragging) eye.state = 'default'; }, 140);
          eye.blink %= 2800;
        }
      }
    }

    const target = desktop ? [m.eased[0], m.eased[1]] : [0, 0];
    let px = 0, py = 0, rot = 0;
    let r = BASE_SCALE;
    px += target[0] * 0.05;
    py += target[1] * 0.035;
    r += m.hoverFactor * 0.15;
    const a = Math.abs(m.dragRel[0]) + Math.abs(m.dragRel[1]);
    const d = m.dragFactor;
    px += target[0] * 0.8 * d;
    py += target[1] * 0.55 * d;
    r += -d * (0.15 + 0.1 * a);
    px += Math.cos(e * 0.075) * d * (0.0035 + a * 0.005);
    py += Math.sin(e * 0.075 + 0.1) * d * (0.0035 + a * 0.005);
    if (!reducedMotion) {
      const l = 1 - d, c = e * 0.0125;
      px += Math.sin(c * 0.5) * l * 0.035;
      py += Math.cos(c) * l * 0.025;
      rot -= Math.sin(c * 0.5) * l * 0.035;
    }
    const tx = target[0] - px * 5;
    const ty = target[1] - py * 5;

    const S = reducedMotion ? null : stepJelly(dt);
    const U = geo.px;
    const gx = geo.cx + px * U;
    const gy = geo.cy - py * U;
    const cos = Math.cos(rot), sin = Math.sin(rot);
    lastHead = { x: gx + ordered[0].anim.x * r * U, y: gy, half: r * U };

    const out = [];
    for (const p of drawOrder) {
      const s = p.s.v;
      if (Math.abs(s) < 0.001) continue;
      const lx = (p.anim.x + tx * p.parallax + s * p.sq.x * p.pos[0]) * r;
      const ly = (p.anim.y + ty * p.parallax + s * p.sq.y * p.pos[1]) * r;
      // jelly stretch is applied around the head centre (offset from anim position)
      const hx = (lx - p.anim.x * r), hy = (ly - p.anim.y * r);
      let ox = hx * cos - hy * sin, oy = hx * sin + hy * cos; // world, y up
      let sx = ox * U, sy = -oy * U; // px, y down
      if (S) { const nx = S[0] * sx + S[1] * sy; sy = S[2] * sx + S[3] * sy; sx = nx; }
      out.push({
        key: p.name,
        state: p.state,
        x: gx + p.anim.x * r * U + sx,
        y: gy - p.anim.y * r * U + sy,
        hw: s * p.sq.x * p.scale * r * U,
        hh: s * p.sq.y * p.scale * r * U,
        rot: -rot,
        S
      });
    }
    return out;
  }

  return {
    animateShow, animateHide, moveLeft, moveCenter, resize, update, react, look, express,
    pointerMove, pointerDown, pointerUp, updateHover, hitTest,
    get dragging() { return m.dragging; },
    get eased() { return m.eased; },
    get hovering() { return m.hovering; },
    get head() { return lastHead; },
    setVisible(v) { m.visible = v; },
    setTitle
  };
}
