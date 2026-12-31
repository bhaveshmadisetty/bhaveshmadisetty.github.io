// Easter egg: three minutes on the site → a slate offers the blooper reel → one click plays a
// short letterboxed montage (take 1 … take 4, hard cuts between) that ends on "that's a wrap".
// Only active time counts: the tab must be visible and the visitor must have touched something in the
// last 30 s (so reading counts, walking away doesn't). The offer shows by itself once per session; typing "blooper" anywhere brings
// it up at any time.
import { gsap } from 'gsap';

const ACTIVE_NEEDED = 180; // seconds
const IDLE_AFTER = 30000; // ms without input before the clock stops
const KEY = 'cut-reel';
const WORD = 'blooper';

export function initEgg({ face, sound, reducedMotion }) {
  let offered = false;
  try { offered = sessionStorage.getItem(KEY) === '1'; } catch {}

  let active = 0, lastInput = performance.now(), playing = false, clock = 0;
  const poke = () => { lastInput = performance.now(); };
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, poke, { passive: true });

  if (!offered) {
    clock = setInterval(() => {
      if (document.hidden || performance.now() - lastInput > IDLE_AFTER) return;
      active += 0.25;
      if (active >= ACTIVE_NEEDED) offer(true);
    }, 250);
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? Math.min(ms, 900) : ms));

  /* ---------------- 1. the offer: a slate drops in at 03:00 ---------------- */
  function offer(timed) {
    clearInterval(clock);
    if (playing || document.querySelector('.slate')) return;
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    const slate = document.createElement('div');
    slate.className = 'slate';
    slate.setAttribute('role', 'dialog');
    slate.setAttribute('aria-label', 'Blooper reel');
    slate.innerHTML = `
      <div class="slate-stick" aria-hidden="true"></div>
      <div class="slate-body">
        <div class="slate-grid"><span><b>reel</b>bloopers</span><span><b>scene</b>01</span><span><b>runtime</b>${timed ? '03:00' : '??:??'}</span></div>
        <p class="slate-line">${timed ? "You've been here three whole minutes." : 'You found the outtakes.'}</p>
        <p class="slate-sub">${timed ? 'Every good edit has outtakes. Want to see mine?' : 'Want to see them?'}</p>
        <div class="slate-actions">
          <button class="slate-btn" type="button">▶ Roll the bloopers</button>
          <button class="slate-no" type="button">not now</button>
        </div>
      </div>`;
    document.body.appendChild(slate);
    const stick = slate.querySelector('.slate-stick');

    if (reducedMotion) { gsap.set(slate, { autoAlpha: 1 }); sound.play('snap'); }
    else {
      gsap.timeline()
        .fromTo(slate, { autoAlpha: 0, y: -260, rotation: -8 }, { autoAlpha: 1, y: 0, rotation: -2, duration: 0.55, ease: 'back.out(1.6)' })
        .fromTo(stick, { rotation: -28 }, { rotation: 0, duration: 0.12, ease: 'power4.in' }, '+=0.3')
        .call(() => sound.play('snap'))
        .to(slate, { rotation: 0, duration: 0.3, ease: 'elastic.out(1, 0.4)' });
    }
    face.express({ mouth: 'wow', brows: 'up', title: 'psst… bloopers?' });
    setTimeout(() => !playing && face.express({ mouth: 'default', brows: 'default', title: ':D' }), 1500);

    let hovering = false;
    slate.addEventListener('pointerenter', () => { hovering = true; });
    slate.addEventListener('pointerleave', () => { hovering = false; });
    const close = () => {
      clearInterval(autoClose);
      gsap.to(slate, { autoAlpha: 0, y: -40, duration: reducedMotion ? 0 : 0.3, ease: 'power2.in', onComplete: () => slate.remove() });
    };
    // ignored offers leave on their own after ~15 s (not while the pointer is on the slate)
    let left = 15;
    const autoClose = setInterval(() => { if (!hovering && --left <= 0) close(); }, 1000);
    slate.querySelector('.slate-no').addEventListener('click', close);
    slate.querySelector('.slate-btn').addEventListener('click', () => { close(); roll(); });
    slate.querySelector('.slate-btn').focus({ preventScroll: true });
  }

  /* ---------------- 2. the reel ---------------- */
  // each take: what goes wrong, and the caption for it
  const TAKES = [
    {
      label: 'take 1', note: 'sneezed on camera',
      async play() {
        face.express({ mouth: 'wow', brows: 'up', title: 'ah… ah…' });
        await wait(650);
        sound.play('sneeze');
        face.express({ mouth: 'meh', eyes: 'closed', title: 'ACHOO' });
        shake(10);
        await wait(700);
        face.express({ mouth: 'laugh', eyes: 'default', title: 'sorry :D' });
      }
    },
    {
      label: 'take 2', note: 'forgot the line',
      async play() {
        face.express({ mouth: 'default', title: "hi, i'm…" });
        await wait(700);
        face.express({ mouth: 'meh', brows: 'down', title: '…uh' });
        await wait(800);
        face.express({ mouth: 'wow', brows: 'up', title: 'line?' });
      }
    },
    {
      label: 'take 3', note: 'the boom mic dipped into frame',
      async play() {
        face.express({ mouth: 'default', title: ':)' });
        await boom();
        sound.play('boing');
        face.express({ mouth: 'wow', eyes: 'closed', title: 'ow!' });
        shake(14);
        await wait(800);
        face.express({ mouth: 'meh', eyes: 'default', title: 'x/' });
      }
    },
    {
      label: 'take 4', note: 'nailed it',
      async play() {
        face.express({ mouth: 'laugh', brows: 'up', eyes: 'default', title: 'nailed it :D' });
        sound.play('done');
        await wait(1100);
      }
    }
  ];

  async function roll() {
    if (playing) return;
    playing = true;
    // an open content card would cover him: close it and let him walk back to centre first
    if (document.documentElement.classList.contains('drawer-open')) { document.getElementById('sign-hit').click(); await wait(900); }
    const film = document.createElement('div');
    film.className = 'reel';
    film.setAttribute('aria-live', 'polite');
    film.innerHTML = `<i class="reel-bar reel-top"></i><i class="reel-bar reel-bot"></i>
      <div class="reel-cap"><b></b><span></span></div><i class="reel-flash"></i>
      <button class="reel-skip" type="button">skip ✕</button>`;
    document.body.appendChild(film);
    const cap = film.querySelector('.reel-cap'), capB = cap.querySelector('b'), capS = cap.querySelector('span');
    const flash = film.querySelector('.reel-flash');
    let skipped = false;
    film.querySelector('.reel-skip').addEventListener('click', () => { skipped = true; });
    const onKey = (e) => { if (e.key === 'Escape') skipped = true; };
    addEventListener('keydown', onKey);

    gsap.set(film, { autoAlpha: 1 });
    if (!reducedMotion) gsap.from(film.querySelectorAll('.reel-bar'), { scaleY: 0, duration: 0.45, ease: 'power3.out' });
    await wait(450);

    for (const take of TAKES) {
      if (skipped) break;
      cut(flash);
      capB.textContent = take.label;
      capS.textContent = take.note;
      gsap.fromTo(cap, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: reducedMotion ? 0 : 0.25 });
      await take.play();
      await wait(650);
    }

    // the wrap
    cut(flash);
    capB.textContent = "that's a wrap";
    capS.textContent = replayHint();
    cap.classList.add('reel-wrap');
    face.express({ mouth: 'laugh', brows: 'up', eyes: 'default', title: "that's a wrap! 🎬" });
    sound.play('snap');
    burst(innerWidth / 2, innerHeight - 120);
    await wait(skipped ? 900 : 2200);

    removeEventListener('keydown', onKey);
    gsap.to(film, {
      autoAlpha: 0, duration: reducedMotion ? 0 : 0.4,
      onComplete: () => { film.remove(); playing = false; face.express({ mouth: 'default', brows: 'default', eyes: 'default', title: ':D' }); }
    });
  }
  const replayHint = () => (matchMedia('(hover: hover) and (pointer: fine)').matches ? 'type “blooper” to watch it again' : 'thanks for watching');

  /* ---------------- bits ---------------- */
  function cut(flash) {
    sound.play('cut');
    if (reducedMotion) return;
    gsap.fromTo(flash, { opacity: 0.85 }, { opacity: 0, duration: 0.25, ease: 'power2.out' });
  }
  function shake(px) {
    if (reducedMotion) return;
    gsap.fromTo('#stage', { x: -px }, { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)' });
  }
  // a boom mic swings down from the top of the frame and bonks him on the head
  function boom() {
    const h = face.head;
    const mic = document.createElement('div');
    mic.className = 'boom';
    mic.innerHTML = '<i class="boom-pole"></i><i class="boom-fuzz"></i>';
    document.body.appendChild(mic);
    const topOfHead = h.y - h.half * 0.9; // the drawn hair line (the head sprite's box is taller than the hair)
    // .boom is 80 × 250: the fuzz's bottom edge sits 250 px below the element's top
    gsap.set(mic, { x: h.x - 40, y: -300 });
    return new Promise((resolve) => {
      gsap.timeline({ onComplete: () => { gsap.to(mic, { y: -300, duration: reducedMotion ? 0 : 0.5, delay: 0.5, ease: 'power2.in', onComplete: () => mic.remove() }); } })
        .to(mic, { y: topOfHead - 300, duration: reducedMotion ? 0 : 0.7, ease: 'power1.inOut' })
        .to(mic, { y: topOfHead - 222, duration: reducedMotion ? 0 : 0.14, ease: 'power3.in', onComplete: resolve })
        .to(mic, { y: topOfHead - 330, duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : 0.18, ease: 'back.out(2)' });
    });
  }
  // film frames fly out of the clap
  function burst(cx, cy) {
    if (reducedMotion) return;
    for (let i = 0; i < 22; i++) {
      const f = document.createElement('i');
      f.className = 'slate-frame';
      document.body.appendChild(f);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, d = 180 + Math.random() * 300;
      gsap.fromTo(f, { x: cx, y: cy, rotation: 0, scale: 0.6 }, {
        x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, rotation: (Math.random() - 0.5) * 540, scale: 1,
        duration: 1 + Math.random() * 0.5, ease: 'power2.out', onComplete: () => f.remove()
      });
      gsap.to(f, { autoAlpha: 0, duration: 0.4, delay: 0.9 + Math.random() * 0.4 });
    }
  }

  // typed anywhere: b-l-o-o-p-e-r. Capture phase, so once the word is under way its letters don't also
  // fire the page's own shortcuts (L scrubs the timeline)
  let typed = '', typedAt = 0;
  addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    const el = document.activeElement;
    if (el && (/textarea|select/i.test(el.tagName) || (el.tagName === 'INPUT' && el.type !== 'range'))) return;
    const now = performance.now(), k = e.key.toLowerCase();
    if (now - typedAt > 2000) typed = '';
    typedAt = now;
    typed = WORD.startsWith(typed + k) ? typed + k : k === WORD[0] ? k : '';
    if (typed.length > 1) e.stopImmediatePropagation();
    if (typed === WORD) { typed = ''; offer(); }
  }, true);
}
