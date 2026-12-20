// "Hand him the brief" — the signature interaction.
// Visitors drag a pencil sticky note into Bhavesh's open palm. He takes it, reads it,
// thinks, fires a few tool calls (chips over his head) which drop onto the timeline's
// agent track as clips, the playhead renders across them, and the answer cuts in.
// Everything is scripted client-side; the steps only name facts already on the page.

import { gsap } from 'gsap';
import { BRIEFS, CHAPTERS } from './data.js';
import { sound } from './sound.js';

const $ = (s) => document.querySelector(s);

export function createBrief({ face, reducedMotion, palm, takeNote, returnHand, setReach, openDrawer, aim = () => {}, grip = () => {} }) {
  const host = $('#briefs');
  const track = $('#tl-a1');
  const v1 = $('#tl-v1');
  const head = $('#tl-head');
  const tl = $('#tl');
  const rec = $('.hud .rec');
  const live = $('#agent-live');
  let running = null; // { brief, note, timeline, chips[] }
  let seen = sessionStorage.getItem('briefSeen') === '1';
  let cursor = 0; // V1 chapter under the playhead (J/L)
  const notes = [];

  /* ---------------- V1: chapters as clips (real buttons = navigation) ---------------- */
  v1.innerHTML = '';
  CHAPTERS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'clip';
    b.textContent = c.label;
    b.addEventListener('click', () => { setCursor(i); openDrawer(c.id); });
    v1.appendChild(b);
  });
  function setCursor(i) {
    cursor = (i + CHAPTERS.length) % CHAPTERS.length;
    const clips = [...v1.children];
    clips.forEach((c, j) => c.classList.toggle('on', j === cursor));
    const r = clips[cursor].getBoundingClientRect(), t = tl.getBoundingClientRect();
    gsap.to(head, { x: r.left - t.left + r.width / 2, duration: reducedMotion ? 0 : 0.35, ease: 'power3.out', overwrite: true });
  }

  /* ---------------- sticky notes ---------------- */
  host.innerHTML = '';
  BRIEFS.forEach((b, i) => {
    const n = document.createElement('button');
    n.type = 'button';
    n.className = 'note';
    n.dataset.i = i;
    n.style.setProperty('--tilt', `${[-6, 4, 3, -4][i % 4]}deg`);
    n.innerHTML = `<span class="note-k">brief #${i + 1}</span><span class="note-t">${b.prompt}</span>`;
    n.setAttribute('aria-label', `Brief #${i + 1}: ${b.prompt} — hand it to him`);
    host.appendChild(n);
    notes.push(n);
    wireDrag(n, b);
  });

  // a pencilled cue by his palm, so the drop target is obvious before anyone tries
  const tag = document.createElement('div');
  tag.className = 'palm-tag';
  tag.setAttribute('aria-hidden', 'true');
  tag.innerHTML = '<span>drop a note<br>in my hand</span><svg viewBox="0 0 60 60"><path d="M6 50c20-2 34-16 40-40m-12 6l12-8 5 13"/></svg>';
  host.appendChild(tag);
  const html = document.documentElement;

  // how far the arm stretches toward a note: further the closer it gets, so it meets you halfway
  function reachFor(n, base) {
    const p = palm(), [cx, cy] = center(n);
    const near = Math.max(0, 1 - Math.hypot(cx - p.x, cy - p.y) / (innerWidth * 0.75));
    aim({ x: cx, y: cy }, Math.min(0.9, base + near * near * 0.8));
  }

  let L = null;
  function layout(geo) {
    L = geo;
    const w = Math.round(geo.hh * 0.86);
    host.style.setProperty('--note-w', `${w}px`);
    host.style.setProperty('--note-f', `${Math.round(geo.hh * 0.135)}px`);
    const spots = [[-2.5, 0.18], [-1.48, 0.36], [-2.4, 1.06], [-1.4, 1.2]];
    notes.forEach((n, i) => {
      const [sx, sy] = spots[i % spots.length];
      n.style.left = `${geo.cx + sx * geo.hh - w / 2}px`;
      n.style.top = `${geo.cy + sy * geo.hh - w * 0.32}px`;
    });
    const p = palm();
    tag.style.left = `${p.x - geo.hh * 0.95}px`;
    tag.style.top = `${p.y + geo.hh * 0.42}px`;
    tag.style.setProperty('--f', `${Math.round(geo.hh * 0.13)}px`);
    host.classList.toggle('tried', tried);
    requestAnimationFrame(() => setCursor(cursor));
  }

  function center(n) {
    const r = n.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  function wireDrag(n, brief) {
    let drag = null, moved = false;
    const rot = gsap.quickTo(n, 'rotation', { duration: 0.5, ease: 'power3' });
    n.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || n.classList.contains('used')) return;
      e.preventDefault();
      n.setPointerCapture(e.pointerId);
      gsap.killTweensOf(n);
      const x0 = gsap.getProperty(n, 'x'), y0 = gsap.getProperty(n, 'y');
      drag = { sx: e.clientX - x0, sy: e.clientY - y0, lx: e.clientX };
      moved = false;
      n.classList.add('lifted');
      html.classList.add('note-lifted');
      sound.play('pickup');
      face.express({ title: 'ooh, for me?' });
    });
    n.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (!moved && Math.hypot(e.clientX - drag.sx - gsap.getProperty(n, 'x'), e.clientY - drag.sy - gsap.getProperty(n, 'y')) < 4) return;
      moved = true;
      gsap.set(n, { x: e.clientX - drag.sx, y: e.clientY - drag.sy });
      // paper swings with the drag direction
      rot(Math.max(-24, Math.min(24, (e.clientX - drag.lx) * 1.4)));
      drag.lx = e.clientX;
      // the hand gets grabby as the note comes close
      const p = palm(), [cx, cy] = center(n);
      setReach(Math.max(0, 1 - Math.hypot(cx - p.x, cy - p.y) / (p.r * 4)));
      reachFor(n, 0.2);
    });
    // hover: he leans out for it a little
    n.addEventListener('pointerenter', () => { if (!running && !drag && !n.classList.contains('used')) reachFor(n, 0.12); });
    n.addEventListener('pointerleave', () => { if (!drag) aim(null); });
    const up = () => {
      if (!drag) return;
      drag = null;
      n.classList.remove('lifted');
      html.classList.remove('note-lifted');
      setReach(0);
      if (!moved) return; // a plain click is handled by the click event
      const p = palm(), [cx, cy] = center(n);
      if (Math.hypot(cx - p.x, cy - p.y) < p.r * 1.7) give(n, brief);
      else {
        aim(null); // missed: the arm twangs back
        if (face.hitTest(cx, cy)) sneeze(n);
        else { sound.play('drop'); face.express({ title: 'aw :(' }); setTimeout(() => face.express({ title: ':D' }), 800); home(n); }
      }
    };
    n.addEventListener('pointerup', up);
    n.addEventListener('pointercancel', up);
    n.addEventListener('click', (e) => {
      if (moved) { moved = false; return; }
      e.preventDefault();
      give(n, brief); // keyboard / click: he reaches for it anyway
    });
  }

  function home(n, kick = 1) {
    gsap.to(n, { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: reducedMotion ? 0 : 0.9 * kick, ease: 'elastic.out(1,0.45)', overwrite: true });
  }

  // dropped on his face instead of his hand → he sneezes it off
  function sneeze(n) {
    sound.play('sneeze');
    face.express({ mouth: 'meh', eyes: 'closed', title: '(>_<)' });
    setTimeout(() => { face.express({ mouth: 'laugh', eyes: 'default', title: 'achoo :D' }); }, 260);
    setTimeout(() => face.express({ mouth: 'default', title: ':D' }), 1100);
    gsap.to(n, { x: '-=140', y: '+=60', rotation: '-=40', duration: reducedMotion ? 0 : 0.25, ease: 'power2.out', onComplete: () => home(n, 1.2) });
  }

  // busy: he holds up one finger (well, the tab does) and the note floats back
  function busy(n) {
    face.express({ title: '☝ one sec…' });
    home(n);
  }

  /* ---------------- the agent run ---------------- */
  function give(n, brief) {
    if (running) { busy(n); return; }
    tried = true;
    host.classList.add('tried');
    const d = reducedMotion ? 0 : 1;
    reachFor(n, 0.55); // he stretches out to take it
    sound.play('whoosh', true);
    const [cx, cy] = center(n);
    const tlx = gsap.timeline({ onComplete: finish });
    running = { brief, note: n, timeline: tlx, chips: [] };
    n.classList.add('used');
    notes.forEach((o) => o !== n && o.setAttribute('aria-disabled', 'true'));
    rec.lastChild.textContent = 'AGENT RUNNING';
    rec.classList.add('agent');
    announce(`Brief: ${brief.prompt}. Working…`);
    if (!seen) tlx.timeScale(1); else tlx.timeScale(1.7);

    // 1 · the note lands in his palm and the hand pulls back with it
    // homing: the note chases the palm while the arm is still stretching out to meet it
    const x0 = gsap.getProperty(n, 'x'), y0 = gsap.getProperty(n, 'y'), r0 = gsap.getProperty(n, 'rotation'), st = { t: 0 };
    tlx.to(st, {
      t: 1, duration: 0.5 * d, ease: 'power2.in',
      onUpdate: () => { const q = palm(); gsap.set(n, { x: x0 + (q.x - cx) * st.t, y: y0 + (q.y - cy) * st.t, scale: 1 - 0.58 * st.t, rotation: r0 + (-14 - r0) * st.t }); }
    });
    // CLENCH → hold the beat → SNAP away with it
    tlx.call(() => { gsap.set(n, { autoAlpha: 0 }); grip(); face.express({ mouth: 'wow', brows: 'up', title: 'GOT IT!' }); });
    tlx.to({}, { duration: 0.92 * d }); // hold the clench — let the impact land
    tlx.call(() => { aim(null); takeNote(); face.express({ mouth: 'default', title: ':o' }); });
    tlx.to({}, { duration: 0.25 * d });

    // 2 · reads it (eyes scan), then thinks
    tlx.call(() => face.express({ mouth: 'default', brows: 'down', title: '(._.)' }));
    for (let i = 0; i < 5; i++) tlx.call(() => face.look([i % 2 ? 0.45 : -0.15, 0.05]), null, `+=${0.2 * d}`);
    tlx.call(() => { face.express({ mouth: 'wow', brows: 'up', title: '(o_o)…' }); face.look([0.35, 0.85]); }, null, `+=${0.2 * d}`);

    // 3 · tool calls pop over his head, tick, and drop onto the agent track as clips
    track.innerHTML = '';
    const slots = brief.steps.map((s) => {
      const c = document.createElement('div');
      c.className = 'clip agent';
      c.textContent = s;
      track.appendChild(c);
      return c;
    });
    brief.steps.forEach((step, i) => {
      tlx.call(() => {
        const h = face.head;
        const chip = document.createElement('div');
        chip.className = 'tool';
        const [fn, args] = [step.slice(0, step.indexOf('(')), step.slice(step.indexOf('('))];
        chip.innerHTML = `<b>${fn}</b>${args}<i>…</i>`;
        document.body.appendChild(chip);
        running.chips.push(chip);
        const t0 = performance.now();
        const x = h.x + (i % 2 ? 0.62 : -0.62) * h.half, y = h.y - h.half * (i % 2 ? 1.12 : 1.3);
        gsap.set(chip, { left: x, top: y, xPercent: -50, yPercent: -50 });
        sound.play('chip', i);
        gsap.fromTo(chip, { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5 * d, ease: 'elastic.out(1,0.45)' });
        setTimeout(() => {
          if (!chip.isConnected) return;
          chip.querySelector('i').textContent = `✓ ${Math.round(performance.now() - t0)}ms`;
          const r = slots[i].getBoundingClientRect();
          gsap.to(chip, {
            left: r.left + r.width / 2, top: r.top + r.height / 2, scale: 0.6, duration: 0.42 * d, delay: 0.12 * d, ease: 'power3.in',
            onComplete: () => { chip.remove(); slots[i].classList.add('in'); sound.play('clip'); }
          });
        }, 330 * d / (seen ? 1.7 : 1));
      }, null, `+=${i ? 0.48 * d : 0.3 * d}`);
    });

    // 4 · render: the playhead sweeps the agent track, clips turn green as it passes
    tlx.call(() => { face.look(null); face.express({ mouth: 'default', title: 'rendering…' }); tl.classList.add('rendering'); }, null, `+=${0.75 * d}`);
    tlx.addLabel('render');
    tlx.fromTo(head, { x: 34 }, { x: () => tl.getBoundingClientRect().width - 2, duration: 0.8 * d, ease: 'none' });
    slots.forEach((s, i) => tlx.call(() => s.classList.add('done'), null, `render+=${((i + 1) / slots.length) * 0.8 * d}`));

    // 5 · cut in the answer
    tlx.call(() => { sound.play('done'); tl.classList.remove('rendering'); openDrawer(brief.section); face.express({ title: ':D' }); }, null, `render+=${0.9 * d}`);
  }

  function finish() {
    seen = true;
    sessionStorage.setItem('briefSeen', '1');
    rec.lastChild.textContent = 'REC';
    rec.classList.remove('agent');
    if (running) announce(`Done: ${running.brief.prompt}.`);
    const i = CHAPTERS.findIndex((c) => c.id === running?.brief.section);
    if (i >= 0) cursor = i;
  }

  function announce(t) { if (live) live.textContent = t; }

  /** stop a run midway (Esc) — everything goes back where it was */
  function cancel() {
    if (!running) return false;
    running.timeline.kill();
    running.chips.forEach((c) => c.remove());
    face.look(null);
    face.express({ mouth: 'default', brows: 'default', title: ':D' });
    finish();
    reset();
    returnHand();
    return true;
  }

  /** after the card closes: the used note pops back, the agent track clears */
  function reset() {
    tl.classList.remove('rendering');
    [...track.children].forEach((c, i) => gsap.to(c, { autoAlpha: 0, duration: 0.2, delay: i * 0.04, onComplete: () => c.remove() }));
    if (running) {
      const n = running.note;
      n.classList.remove('used');
      gsap.set(n, { x: 0, y: 0, rotation: 0 });
      gsap.fromTo(n, { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: reducedMotion ? 0 : 0.9, delay: 0.5, ease: 'elastic.out(1,0.4)' });
    }
    notes.forEach((o) => o.removeAttribute('aria-disabled'));
    running = null;
    setCursor(cursor);
  }

  /** J / K / L scrub the chapters */
  function scrub(k, drawerOpen) {
    if (running) return true;
    if (k === 'j') { setCursor(cursor - 1); if (drawerOpen) openDrawer(CHAPTERS[cursor].id); }
    else if (k === 'l') { setCursor(cursor + 1); if (drawerOpen) openDrawer(CHAPTERS[cursor].id); }
    else if (k === 'k') { if (!drawerOpen) openDrawer(CHAPTERS[cursor].id); else return 'close'; }
    return true;
  }

  let tried = seen, lastPoke = performance.now(), nudgeI = 0;
  addEventListener('pointermove', () => (lastPoke = performance.now()), { passive: true });
  if (!reducedMotion) setInterval(() => {
    if (tried || running || document.hidden || document.documentElement.classList.contains('drawer-open')) return;
    if (performance.now() - lastPoke < 3500) return;
    const n = notes[nudgeI++ % notes.length];
    gsap.timeline()
      .to(n, { y: -14, rotation: -5, duration: 0.18, ease: 'power2.out' })
      .to(n, { y: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1.2,0.3)' });
    setReach(0.8);
    aim((() => { const [x, y] = center(n); return { x, y }; })(), 0.2);
    face.express({ title: 'psst… hand me one' });
    setTimeout(() => { setReach(0); aim(null); face.express({ title: ':D' }); }, 750);
  }, 2600);

  return {
    layout, cancel, reset, scrub, setCursor,
    get running() { return !!running; }
  };
}
