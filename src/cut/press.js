// The resume download, as a bit of theatre: a small press prints the real page line by line (tap the
// machine to hurry it), then you pull the page down and tear it off. The tear IS the download.
// Any link to a file with a `download` attribute goes through here. Nobody is ever made to play:
// "just save it" is there from the first frame, an untouched page tears itself off after a few seconds,
// and with reduced motion, a modified click or no <dialog> support the browser's plain download runs.
import { gsap } from 'gsap';

const PREVIEW = '/resume-preview.png'; // written next to the PDF by resume/build.mjs
const LINES = 30;       // the page advances in this many jerky steps
const PULL = 70;        // px of pull that rips the perforation
const SELF_TEAR = 6;    // seconds

export function initPress({ sound, reducedMotion, getFace }) {
  if (reducedMotion || typeof HTMLDialogElement !== 'function') return;
  let open = false, runs = 0;

  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[download]');
    if (!a || a.dataset.raw || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!open) run(a.getAttribute('href'));
  });

  function run(href) {
    open = true;
    runs++;
    const face = getFace();
    const mood = (m) => face && face.express(m);
    const file = href.split('/').pop();
    const d = document.createElement('dialog');
    d.className = 'press';
    d.setAttribute('aria-label', 'Download resume');
    d.innerHTML = `
      <div class="press-in">
        <div class="press-rig">
          <button class="press-box" type="button" aria-label="Print faster">
            <span class="press-top"><span class="press-rec"><i></i><b>printing</b></span><span class="press-pc">0%</span></span>
            <span class="press-file"></span>
            <span class="press-bar"><i></i></span>
            <span class="press-slot"><i></i></span>
          </button>
          <div class="press-mouth">
            <div class="press-paper"><img alt="Preview of the resume" draggable="false"><span class="press-stamp" aria-hidden="true">final cut</span></div>
            <i class="press-stub" aria-hidden="true"></i>
          </div>
        </div>
        <div class="press-side">
          <p class="press-line" role="status"></p>
          <p class="press-sub"></p>
          <div class="press-acts">
            <button class="press-go" type="button">Print faster</button>
            <a class="press-raw" data-raw="1" download>just save it</a>
          </div>
        </div>
        <button class="press-x" type="button" aria-label="Close">✕</button>
      </div>`;
    const $ = (s) => d.querySelector(s);
    const box = $('.press-box'), paper = $('.press-paper'), mouth = $('.press-mouth'), img = $('img'), head = $('.press-slot i');
    const line = $('.press-line'), sub = $('.press-sub'), go = $('.press-go'), raw = $('.press-raw');
    $('.press-file').textContent = file;
    raw.href = href;
    const say = (a, b) => { line.textContent = a; sub.textContent = b; };
    document.body.appendChild(d);
    d.showModal();
    go.focus({ preventScroll: true });
    sound.play('open');
    mood({ mouth: 'wow', brows: 'up', title: 'printing…' });
    say('Hot off the press…', 'Tap the machine to hurry it up.');
    gsap.fromTo($('.press-in'), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.5)' });

    /* ---- 1. print: only as far as the real file has arrived ---- */
    let state = 'print', p = 0, boost = 0, step = -1, ready = 0, alive = true, last = performance.now();
    const arrived = Promise.all([
      // same URL as the link, so the save itself then comes straight from the browser's cache
      fetch(href).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }),
      new Promise((res) => { img.onload = res; img.onerror = () => { paper.classList.add('blank'); res(); }; img.src = PREVIEW; setTimeout(res, 4000); })
    ]);
    arrived.then(() => { ready = 1; }, () => {
      if (!alive || state !== 'print') return;
      state = 'fail';
      d.classList.add('is-ready');
      $('.press-rec b').textContent = 'paper jam';
      say('Paper jam.', 'The file didn’t come through. Check your connection and try the direct link.');
      go.hidden = true;
      mood({ mouth: 'meh', brows: 'down', title: 'paper jam x/' });
    });

    function tick() {
      const now = performance.now(), dt = Math.min(60, now - last) / 1000;
      last = now;
      if (state !== 'print') return;
      boost *= Math.exp(-dt * 2.2);
      p += dt * ((runs > 1 ? 0.75 : 0.42) + boost);
      p = Math.min(p, ready ? 1 : 0.6);
      const s = Math.floor(p * LINES);
      if (s === step) return;
      step = s;
      const k = s / LINES;
      gsap.set(paper, { yPercent: -100 + 100 * k });
      $('.press-pc').textContent = `${Math.round(k * 100)}%`;
      box.style.setProperty('--p', k);
      head.style.left = s % 2 ? '78%' : '4%'; // the print head shuttles once per line
      gsap.fromTo(box, { y: 1.5 }, { y: 0, duration: 0.08 });
      sound.play('press', s);
      if (k >= 1) printed();
    }
    gsap.set(paper, { y: 0, yPercent: -100 }); // px and % are separate in gsap: clear the px half of the CSS start position
    gsap.ticker.add(tick);

    const hurry = () => {
      if (state !== 'print') return;
      boost = Math.min(2.4, boost + 0.7);
      sound.play('clip');
      buzz(8);
      gsap.fromTo(box, { scale: 0.97, rotation: (Math.random() - 0.5) * 3 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'elastic.out(1.2, 0.35)' });
      const r = box.getBoundingClientRect();
      frames(r.left + r.width * (0.2 + Math.random() * 0.6), r.top + 6, 4, 90);
    };
    // the same button means hurry → tear → done: someone tapping fast must not run through all three
    let calmUntil = 0;
    const settle = () => { calmUntil = performance.now() + 500; };
    const tooSoon = () => performance.now() < calmUntil;
    box.addEventListener('click', () => { if (tooSoon()) return; if (state === 'ready') tear(); else hurry(); });

    /* ---- 2. ready: pull it off ---- */
    let selfT = 0;
    function printed() {
      state = 'ready';
      settle();
      d.classList.add('is-ready');
      $('.press-rec b').textContent = 'ready';
      box.setAttribute('aria-label', 'Tear it off');
      go.textContent = 'Tear it off';
      sound.play('done');
      mood({ mouth: 'laugh', brows: 'up', title: 'take it!' });
      gsap.to(paper, { y: 14, duration: 0.45, repeat: 5, yoyo: true, ease: 'sine.inOut' }); // "pull me" (a plain tween: killTweensOf does not stop a keyframes one)
      countdown();
    }
    function countdown() {
      clearInterval(selfT);
      let left = SELF_TEAR;
      const text = () => say('Pull it down to tear it off.', `Or it tears itself in ${left}.`);
      text();
      selfT = setInterval(() => { if (--left <= 0) tear(); else text(); }, 1000);
    }

    let drag = null, ripped = false;
    paper.addEventListener('pointerdown', (e) => {
      if (state === 'print') { hurry(); return; }
      if (state !== 'ready') return;
      clearInterval(selfT);
      gsap.killTweensOf(paper);
      drag = { x: e.clientX, y: e.clientY };
      paper.setPointerCapture(e.pointerId);
      d.classList.add('is-held');
      sound.play('pickup');
    });
    paper.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = Math.max(-6, e.clientY - drag.y);
      // it resists, then gives once the perforation goes
      const y = ripped ? dy : dy * 0.55, side = ripped ? 1 : 0.12;
      gsap.set(paper, { y, x: dx * side, rotation: Math.max(-14, Math.min(14, dx * (ripped ? 0.06 : 0.025))) });
      if (!ripped && dy > PULL) {
        ripped = true;
        rip();
        say('Got it. Now let go.', 'It’s all yours.');
      }
    });
    const letGo = () => {
      if (!drag) return;
      drag = null;
      d.classList.remove('is-held');
      if (ripped) { tear(); return; }
      sound.play('boing');
      gsap.to(paper, { x: 0, y: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1.1, 0.35)' });
      countdown();
    };
    paper.addEventListener('pointerup', letGo);
    paper.addEventListener('pointercancel', () => {
      if (!drag) return;
      drag = null; d.classList.remove('is-held');
      if (ripped) tear(); else { gsap.to(paper, { x: 0, y: 0, rotation: 0, duration: 0.4 }); countdown(); }
    });

    function rip() {
      ripped = true;
      d.classList.add('is-torn');
      sound.play('tear');
      buzz([12, 30, 18]);
      const r = mouth.getBoundingClientRect();
      frames(r.left + r.width / 2, r.top + 4, 8, 130);
    }

    /* ---- 3. torn: the file is saved, the page gets its stamp ---- */
    // it lands a touch smaller, so the tilted corner stays clear of the text underneath
    function save() {
      const a = document.createElement('a');
      a.href = href; a.download = ''; a.dataset.raw = '1';
      d.appendChild(a); a.click(); a.remove();
    }
    function tear() {
      if (state !== 'ready') return;
      state = 'done';
      settle();
      clearInterval(selfT);
      save(); // first, while this is still the visitor's own tap
      gsap.killTweensOf(paper);
      if (!ripped) rip();
      d.classList.add('is-done');
      $('.press-rec b').textContent = 'delivered';
      box.setAttribute('aria-label', 'Resume delivered');
      say('Cut. Print. It’s yours.', 'Check your downloads.');
      go.textContent = 'Done';
      raw.textContent = 'open it instead';
      raw.removeAttribute('download');
      raw.target = '_blank'; raw.rel = 'noopener';
      mood({ mouth: 'laugh', eyes: 'closed', title: 'it’s a wrap :D' });
      setTimeout(() => mood({ mouth: 'default', brows: 'default', eyes: 'default', title: ':D' }), 1600);
      gsap.timeline()
        .to(paper, { x: 0, y: 26, rotation: -3, scale: 0.93, duration: 0.5, ease: 'back.out(1.8)' })
        .fromTo('.press-stamp', { autoAlpha: 0, scale: 2.6, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -14, duration: 0.18, ease: 'power4.in' }, '-=0.1')
        .call(() => {
          if (!alive) return;
          sound.play('impact'); buzz(25);
          const r = paper.getBoundingClientRect();
          frames(r.left + r.width / 2, r.top + r.height * 0.45, 20, 260);
        })
        .set(paper, { scale: 0.89 })
        .to(paper, { scale: 0.93, duration: 0.5, ease: 'elastic.out(1.2, 0.35)' });
    }

    go.addEventListener('click', () => { if (tooSoon()) return; if (state === 'print') hurry(); else if (state === 'ready') tear(); else close(); });
    raw.addEventListener('click', () => { if (state !== 'done') setTimeout(close, 350); });

    /* ---- leaving ---- */
    function close() {
      if (!alive) return;
      alive = false;
      clearInterval(selfT);
      gsap.ticker.remove(tick);
      mood({ mouth: 'default', brows: 'default', eyes: 'default', title: ':D' });
      sound.play('close');
      d.classList.add('is-leaving');
      gsap.killTweensOf(paper);
      gsap.to(paper, { y: '+=160', autoAlpha: 0, rotation: 8, duration: 0.3, ease: 'power2.in' });
      gsap.to($('.press-in'), { y: -30, autoAlpha: 0, duration: 0.3, delay: 0.08, ease: 'power2.in', onComplete: () => { d.close(); d.remove(); open = false; } });
    }
    $('.press-x').addEventListener('click', close);
    d.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    d.addEventListener('keydown', (e) => e.stopPropagation()); // Esc must not also close the content card behind
    d.addEventListener('click', (e) => { if (e.target === d) close(); });

    // film frames; they live inside the dialog, because it sits in the browser's top layer
    function frames(cx, cy, n, reach) {
      for (let i = 0; i < n; i++) {
        const f = document.createElement('i');
        f.className = 'slate-frame';
        d.appendChild(f);
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 3, r = reach * (0.5 + Math.random() * 0.7);
        gsap.fromTo(f, { x: cx, y: cy, scale: 0.5 }, { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, rotation: (Math.random() - 0.5) * 540, scale: 0.9, duration: 0.7 + Math.random() * 0.4, ease: 'power2.out', onComplete: () => f.remove() });
        gsap.to(f, { autoAlpha: 0, duration: 0.3, delay: 0.5 + Math.random() * 0.3 });
      }
    }
  }
  const buzz = (v) => { try { navigator.vibrate && navigator.vibrate(v); } catch {} };
}
