import { PROFILE, EXPERIENCE, EDUCATION, PROJECTS, CREDITS, NOTES, SKILLS, PENDING } from './data.js';

const $ = (s, r = document) => r.querySelector(s);

const P = {
  chat: 'M8 12h32v20H22l-8 7v-7H8z M15 20h18 M15 26h12',
  book: 'M24 12c-5-3-11-3-16 0v26c5-3 11-3 16 0 5-3 11-3 16 0V12c-5-3-11-3-16 0z M24 12v26',
  shield: 'M24 7l15 6v10c0 9-6 15-15 18C15 38 9 32 9 23V13z M17 24l5 5 9-10',
  rocket: 'M24 6c7 5 9 13 7 22H17c-2-9 0-17 7-22z M24 18a3 3 0 1 0 .1 0 M17 28l-6 6 7 1 M31 28l6 6-7 1 M21 36l3 6 3-6',
  lock: 'M14 22h20v18H14z M18 22v-6a6 6 0 0 1 12 0v6 M24 29v5',
  mic: 'M19 10a5 5 0 0 1 10 0v12a5 5 0 0 1-10 0z M13 21c0 7 5 11 11 11s11-4 11-11 M24 32v7 M18 40h12',
  bolt: 'M27 5L12 27h11l-3 16 16-23H25z',
  cursor: 'M8 10h32v24H8z M14 20h12 M14 26h6 M28 18v12 M25 18h6 M25 30h6',
  editor: 'M7 9h34v30H7z M7 16h34 M12 13h1 M16 13h1 M13 22l-3 3 3 3 M21 22l3 3-3 3 M28 22h8 M28 28h5',
  play: 'M10 9h28v30H10z M20 17v14l11-7z',
  bulb: 'M24 7a11 11 0 0 0-6 20v5h12v-5a11 11 0 0 0-6-20z M19 36h10 M21 40h6 M24 15v8',
  pages: 'M12 8h18l6 6v26H12z M30 8v6h6 M17 22h14 M17 28h14 M17 34h9',
  key: 'M17 30a7 7 0 1 1 5-5l16 0v5h-4v4h-4v-4h-8 M14 28h.1',
  send: 'M6 24l36-16-10 34-9-12z M23 30l19-22',
  bell: 'M24 8c-7 0-10 6-10 12v8l-4 5h28l-4-5v-8c0-6-3-12-10-12z M20 37a4 4 0 0 0 8 0',
  regex: 'M10 14c-4 6-4 14 0 20 M38 14c4 6 4 14 0 20 M18 20l4 4-4 4 M26 28h6',
  phone: 'M15 7h18v34H15z M15 12h18 M15 34h18 M23 38h2',
  chart: 'M8 8v32h32 M14 32l7-9 6 5 10-14 M32 14h5v5',
  users: 'M17 13a5 5 0 1 0 .1 0 M31 13a5 5 0 1 0 .1 0 M8 37c0-7 4-11 9-11s9 4 9 11 M22 37c0-7 4-11 9-11s9 4 9 11',
  check: 'M8 8h32v32H8z M15 24l6 6 12-13',
  coin: 'M24 24m-15 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0 M28 17c-1-2-3-2-4-2-3 0-5 2-5 4 0 5 10 3 10 8 0 3-2 4-5 4-2 0-4-1-5-3 M24 12v3 M24 31v4',
  radar: 'M24 24m-16 0a16 16 0 1 0 32 0a16 16 0 1 0-32 0 M24 24m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M24 24L36 12',
  gem: 'M15 10h18l8 10-17 20L7 20z M7 20h34 M20 10l-4 10 8 20 8-20-4-10',
  route: 'M12 34a4 4 0 1 0 .1 0 M36 10a4 4 0 1 0 .1 0 M12 34V26c0-4 3-6 6-6h12c3 0 6-2 6-6',
  quiz: 'M10 8h28v32H10z M15 16l2 2 4-4 M24 16h9 M15 25l2 2 4-4 M24 25h9 M16 33h4 M24 33h9',
  scale: 'M24 8v32 M15 40h18 M10 14h28 M10 14l-5 12h10z M38 14l-5 12h10z',
  calendar: 'M8 12h32v28H8z M8 20h32 M16 8v8 M32 8v8 M15 27h4 M23 27h4 M31 27h4 M15 34h4 M23 34h4',
  film: 'M8 10h32v28H8z M15 10v28 M33 10v28 M8 17h7 M8 24h7 M8 31h7 M33 17h7 M33 24h7 M33 31h7',
  layers: 'M24 8l16 8-16 8-16-8z M8 24l16 8 16-8 M8 32l16 8 16-8',
  truck: 'M5 14h23v18H5z M28 20h8l6 7v5H28z M13 36a3 3 0 1 0 .1 0 M35 36a3 3 0 1 0 .1 0'
};
const icon = (k) =>
  `<svg class="pic" viewBox="0 0 48 48" aria-hidden="true"><path d="${P[k] || P.play}" filter="url(#pencil)"/><path d="${P[k] || P.play}" class="pic-2"/></svg>`;
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* ---------------- content ---------------- */
export function renderContent() {
  document.documentElement.classList.toggle('is-pending', PENDING);
  document.title = `${PROFILE.name} — Creative Developer`;
  $('#hero-title').textContent = `${PROFILE.name} — creative developer`;
  const h = $('#about-headline');
  h.textContent = PROFILE.headline;
  if (PROFILE.headlineEm) { h.append(document.createElement('br')); h.append(el('em', null, PROFILE.headlineEm)); }
  $('#about-text').textContent = PROFILE.about;
  $('#about-loc').textContent = PROFILE.location;
  $('#year').textContent = new Date().getFullYear();
  $('#foot-name').textContent = PROFILE.name;

  const timeline = (list, box) => list.forEach((x, i) => {
    const li = el('li', 'row');
    li.style.setProperty('--i', i);
    const hit = el('div', 'row-hit');
    hit.append(
      el('span', 'row-n', String(i + 1).padStart(2, '0')),
      el('span', 'row-brand', x.org),
      el('span', 'row-rule'),
      (() => { const s = el('span', 'row-meta', x.role); s.append(el('span', 'sep', ' · ')); s.append(el('span', 'nowrap', x.period)); return s; })()
    );
    li.append(hit);
    if (x.blurb) li.append(el('p', 'row-blurb', x.blurb));
    box.append(li);
  });
  timeline(EXPERIENCE, $('#xp'));
  timeline(EDUCATION, $('#edu'));

  // projects → storyboards: a scene per project, a paper frame per shot, a playhead that sweeps through
  const pj = $('#projects');
  PROJECTS.forEach((p, i) => {
    const li = el('li', 'row board');
    li.style.setProperty('--i', i);
    li.style.setProperty('--n', p.shots.length);
    const head = el('div', 'board-head');
    head.append(
      el('span', 'row-n', `SC ${String(i + 1).padStart(2, '0')}`),
      el('h3', 'row-brand', p.title),
      el('span', 'board-note', p.note)
    );
    const ln = el('span', 'board-links');
    for (const l of p.links) {
      const a = el('a', 'row-cta', `${l.label} ↗`);
      Object.assign(a, { href: l.href, target: '_blank', rel: 'noopener' });
      a.setAttribute('aria-label', `${p.title} — ${l.label} (opens in a new tab)`);
      ln.append(a);
    }
    head.append(ln);
    const strip = el('ol', 'strip');
    strip.setAttribute('aria-label', `${p.title} storyboard`);
    p.shots.forEach((s, k) => {
      const item = el('li', 'shot-li');
      const shot = s.href ? el('a', 'shot') : el('div', 'shot');
      if (s.href) Object.assign(shot, { href: s.href, target: '_blank', rel: 'noopener' });
      shot.style.setProperty('--k', k);
      const frame = el('div', 'shot-frame');
      frame.innerHTML = icon(s.icon);
      if (s.href) shot.setAttribute('aria-label', `${p.title}, ${s.head} — ${s.text} (opens in a new tab)`);
      frame.append(el('span', 'shot-no', `SH ${String(k + 1).padStart(2, '0')}`), el('span', 'shot-tc', `00:00:${String(k * 2).padStart(2, '0')}:00`));
      frame.querySelectorAll('.shot-no, .shot-tc').forEach((n) => n.setAttribute('aria-hidden', 'true'));
      shot.append(frame, el('span', 'shot-head', s.head + (s.href ? ' ↗' : '')), el('span', 'shot-text', s.text));
      item.append(shot);
      strip.append(item);
    });
    const ph = el('span', 'ph');
    ph.setAttribute('aria-hidden', 'true');
    const wrap = el('div', 'strip-wrap');
    wrap.append(strip, ph);
    li.append(head, wrap);
    pj.append(li);
  });

  // roll the playhead through each storyboard the first time it comes into view
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.35 });
  pj.querySelectorAll('.board').forEach((b) => io.observe(b));

  // end credits: award on the left, where/for on the right, like a film's closing roll
  const cr = $('#credits-list');
  CREDITS.forEach((c, i) => {
    const li = el('li', i === 0 ? 'row credit credit-top' : 'row credit'); // top billing for the biggest one
    li.style.setProperty('--i', i);
    const hit = el('div', 'row-hit');
    hit.append(
      el('span', 'row-n', String(i + 1).padStart(2, '0')),
      el('span', 'row-brand', c.award),
      el('span', 'row-rule'),
      (() => { const s = el('span', 'row-meta', c.where); s.append(el('span', 'sep', ' · ')); s.append(el('span', 'nowrap', c.for)); return s; })()
    );
    li.append(hit);
    cr.append(li);
  });

  // notes from the edit: his own write-ups, each opens the original post
  const nt = $('#notes');
  NOTES.forEach((n, i) => {
    const li = el('li', 'row note-row');
    li.style.setProperty('--i', i);
    const a = el('a', 'row-hit');
    Object.assign(a, { href: n.href, target: '_blank', rel: 'noopener' });
    a.setAttribute('aria-label', `${n.title} — read on ${n.where} (opens in a new tab)`);
    a.append(
      el('span', 'row-n', String(i + 1).padStart(2, '0')),
      el('span', 'row-brand', n.title),
      el('span', 'row-rule'),
      el('span', 'row-cta', `${n.where} ↗`)
    );
    li.append(a);
    nt.append(li);
  });

  const sk = $('#skills');
  SKILLS.forEach((s, i) => {
    const c = el('li', 'chip', s);
    c.style.setProperty('--i', i);
    sk.append(c);
  });

  const links = $('#links');
  if (PROFILE.linkedin) {
    const a = el('a', 'pill pill-red pill-big', 'LinkedIn →');
    Object.assign(a, { href: PROFILE.linkedin, target: '_blank', rel: 'noopener' });
    links.append(a);
  }
  if (PROFILE.resume) {
    const a = el('a', 'pill pill-ghost pill-big', 'Resume ↓');
    Object.assign(a, { href: PROFILE.resume, download: '' });
    a.setAttribute('aria-label', 'Download resume (PDF)');
    links.append(a);
  }
  if (PROFILE.github) {
    const a = el('a', 'pill pill-ghost pill-big', 'GitHub ↗');
    Object.assign(a, { href: PROFILE.github, target: '_blank', rel: 'noopener' });
    links.append(a);
  }
  if (PROFILE.email) {
    const b = el('button', 'pill pill-ghost pill-big');
    b.type = 'button';
    b.id = 'copy-email';
    const tip = el('span', 'tip');
    tip.setAttribute('role', 'status');
    b.append(el('span', null, PROFILE.email), tip);
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(PROFILE.email); tip.textContent = 'Copied ✓'; }
      catch { location.href = `mailto:${PROFILE.email}`; return; }
      b.classList.add('copied');
      clearTimeout(b._t);
      b._t = setTimeout(() => b.classList.remove('copied'), 1600);
    });
    links.append(b);
  }
  if (!links.children.length) links.append(el('p', 'aside', '[Contact links — from LinkedIn]'));
}

/* ---------------- HUD: timecode + J/K/L shuttle + C final cut ---------------- */
export function initHud({ onSpeed, onCut, onScrub, reducedMotion }) {
  const tc = $('#tc');
  const sh = $('#shuttle');
  const toggle = $('#toggle');
  const speeds = [1, 2, 4];
  let speed = 1, frames = 0, last = performance.now(), cut = false;

  const fmt = (n) => String(Math.floor(n)).padStart(2, '0');
  function tickTc(now) {
    requestAnimationFrame(tickTc);
    const dt = (now - last) / 1000;
    last = now;
    frames = Math.max(0, frames + dt * 24 * speed);
    const f = Math.floor(frames), s = Math.floor(f / 24);
    tc.textContent = `${fmt(s / 3600)}:${fmt((s / 60) % 60)}:${fmt(s % 60)}:${fmt(f % 24)}`;
  }
  if (!reducedMotion) requestAnimationFrame(tickTc);

  function setSpeed(s) {
    speed = s;
    sh.textContent = s === 0 ? '❚❚ paused' : `${s < 0 ? '◀' : '▶'} ${Math.abs(s)}×`;
    document.documentElement.classList.toggle('is-paused', s === 0);
    onSpeed(s);
  }
  function setCut(v, at) {
    cut = v;
    toggle.setAttribute('aria-pressed', String(v));
    document.documentElement.classList.toggle('is-cut', v);
    onCut(v, at);
  }

  toggle.addEventListener('click', (e) => {
    const r = toggle.getBoundingClientRect();
    const x = (e.clientX || r.left + r.width / 2) / innerWidth;
    const y = 1 - (e.clientY || r.top + r.height / 2) / innerHeight;
    setCut(!cut, [x, y]);
  });

  let lastPointer = [0.5, 0.5];
  addEventListener('pointermove', (e) => (lastPointer = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]), { passive: true });

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/input|textarea|select/i.test(document.activeElement?.tagName)) return;
    if (scrollY > innerHeight * 0.6) return;
    const k = e.key.toLowerCase();
    if (onScrub && (k === 'j' || k === 'k' || k === 'l')) onScrub(k);
    else if (k === 'k') setSpeed(0);
    else if (k === 'l') setSpeed(speed > 0 ? speeds[Math.min(speeds.indexOf(speed) + 1, 2)] : 1);
    else if (k === 'j') setSpeed(speed < 0 ? -speeds[Math.min(speeds.indexOf(-speed) + 1, 2)] : -1);
    else if (k === 'c') setCut(!cut, lastPointer);
    else return;
    $('#hint').classList.add('used');
  });
}
