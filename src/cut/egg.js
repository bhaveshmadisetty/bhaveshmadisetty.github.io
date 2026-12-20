// Easter egg: one minute of actually exploring → "that's a wrap" clapperboard + a blooper reel (B).
// Only active time counts: the tab must be visible and the visitor must have touched something in the
// last 10 s. Fires once per session.
import { gsap } from 'gsap';

const ACTIVE_NEEDED = 60; // seconds
const IDLE_AFTER = 10000; // ms without input before the clock stops
const KEY = 'cut-wrap';

export function initEgg({ face, sound, reducedMotion }) {
  let fired = false;
  try { fired = sessionStorage.getItem(KEY) === '1'; } catch {}

  let active = 0, lastInput = performance.now(), unlocked = false;
  const poke = () => { lastInput = performance.now(); };
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, poke, { passive: true });

  if (!fired) {
    const clock = setInterval(() => {
      if (document.hidden || performance.now() - lastInput > IDLE_AFTER) return;
      active += 0.25;
      if (active >= ACTIVE_NEEDED) { clearInterval(clock); wrap(); }
    }, 250);
  } else unlocked = true; // already seen this session: the blooper reel stays unlocked

  /* ---------------- the slate ---------------- */
  function wrap() {
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    unlocked = true;
    const touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
    const slate = document.createElement('div');
    slate.className = 'slate';
    slate.setAttribute('role', 'status');
    slate.innerHTML = `
      <div class="slate-stick" aria-hidden="true"></div>
      <div class="slate-body">
        <div class="slate-grid">
          <span><b>prod.</b>the portfolio</span><span><b>scene</b>01</span><span><b>take</b>60s</span>
        </div>
        <p class="slate-line">That's a wrap on minute one.</p>
        <p class="slate-sub">You stayed for the whole take, so here's the <b>director's cut</b>:</p>
        <button class="slate-btn" type="button">${touch ? 'tap for' : 'press <kbd>B</kbd> for'} the blooper reel</button>
      </div>
      <button class="slate-x" type="button" aria-label="Close">×</button>`;
    document.body.appendChild(slate);
    const stick = slate.querySelector('.slate-stick');

    const tl = gsap.timeline();
    if (reducedMotion) gsap.set(slate, { autoAlpha: 1, y: 0 });
    else {
      tl.fromTo(slate, { autoAlpha: 0, y: -260, rotation: -8 }, { autoAlpha: 1, y: 0, rotation: -2, duration: 0.55, ease: 'back.out(1.6)' })
        .fromTo(stick, { rotation: -28 }, { rotation: 0, duration: 0.12, ease: 'power4.in' }, '+=0.35')
        .call(() => {
          sound.play('snap');
          burst();
          face.express({ mouth: 'laugh', title: "that's a wrap! 🎬" });
          setTimeout(() => face.express({ mouth: 'default', title: ':D' }), 1600);
        })
        .to(slate, { rotation: 0, duration: 0.3, ease: 'elastic.out(1, 0.4)' });
    }
    if (reducedMotion) { sound.play('snap'); face.express({ mouth: 'laugh', title: "that's a wrap! 🎬" }); }

    const close = () => {
      clearTimeout(auto);
      gsap.to(slate, { autoAlpha: 0, y: -40, duration: reducedMotion ? 0 : 0.35, ease: 'power2.in', onComplete: () => slate.remove() });
    };
    const auto = setTimeout(close, 12000);
    slate.querySelector('.slate-x').addEventListener('click', close);
    slate.querySelector('.slate-btn').addEventListener('click', () => blooper());
  }

  // film frames fly out of the clap
  function burst() {
    if (reducedMotion) return;
    const r = document.querySelector('.slate')?.getBoundingClientRect();
    if (!r) return;
    const cx = r.left + r.width / 2, cy = r.top + 30;
    for (let i = 0; i < 22; i++) {
      const f = document.createElement('i');
      f.className = 'slate-frame';
      document.body.appendChild(f);
      const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 280;
      gsap.fromTo(f, { x: cx, y: cy, rotation: 0, scale: 0.6 }, {
        x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.7 + 140, rotation: (Math.random() - 0.5) * 540, scale: 1,
        duration: 0.9 + Math.random() * 0.5, ease: 'power2.out', onComplete: () => f.remove()
      });
      gsap.to(f, { autoAlpha: 0, duration: 0.4, delay: 0.8 + Math.random() * 0.4 });
    }
  }

  /* ---------------- the blooper reel ---------------- */
  const BLOOPERS = [
    () => { // sneezes mid-take
      sound.play('sneeze');
      face.express({ mouth: 'meh', eyes: 'closed', title: '(>_<)' });
      setTimeout(() => face.express({ mouth: 'laugh', eyes: 'default', title: 'achoo :D' }), 280);
      return 'take 2: sneezed on camera';
    },
    () => { // forgets the line
      face.express({ mouth: 'meh', brows: 'down', title: '…line?' });
      setTimeout(() => face.express({ mouth: 'wow', brows: 'up', title: 'oh right!' }), 900);
      return 'take 3: forgot the line';
    },
    () => { // walks into the boom mic
      sound.play('boing');
      face.express({ mouth: 'wow', eyes: 'closed', title: 'ow :o' });
      setTimeout(() => face.express({ mouth: 'laugh', eyes: 'default', title: ':D' }), 700);
      return 'take 4: hit the boom mic';
    }
  ];
  let reel = 0, busy = false;
  function blooper() {
    if (!unlocked || busy) return;
    busy = true;
    const label = BLOOPERS[reel++ % BLOOPERS.length]();
    const stamp = document.createElement('div');
    stamp.className = 'blooper';
    stamp.innerHTML = `<b>blooper</b><span>${label}</span>`;
    document.body.appendChild(stamp);
    if (!reducedMotion) {
      gsap.fromTo(stamp, { scale: 2.2, rotation: -14, autoAlpha: 0 }, { scale: 1, rotation: -6, autoAlpha: 1, duration: 0.28, ease: 'power4.in' });
      gsap.fromTo('#stage', { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
    }
    setTimeout(() => {
      gsap.to(stamp, { autoAlpha: 0, duration: reducedMotion ? 0 : 0.3, onComplete: () => stamp.remove() });
      face.express({ mouth: 'default', brows: 'default', eyes: 'default', title: ':D' });
      busy = false;
    }, 1700);
  }
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'b' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/input|textarea|select/i.test(document.activeElement?.tagName)) return;
    blooper();
  });
}
