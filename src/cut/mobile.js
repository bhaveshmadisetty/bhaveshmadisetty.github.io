// Phones and tablets have no drawer: the page scrolls. Once the hero is gone, a timeline strip docks at
// the bottom: one clip per section, a playhead for how far you've scrolled, and the resume.
export function initMobileNav() {
  const nav = document.getElementById('mnav'), root = document.documentElement;
  const rail = nav.querySelector('.mnav-rail');
  const clips = [...nav.querySelectorAll('a[href^="#"]')].map((a) => ({ a, sec: document.getElementById(a.hash.slice(1)) }));
  const last = clips.length - 1;
  let on = null, queued = false;
  function update() {
    queued = false;
    const H = innerHeight, max = root.scrollHeight - H;
    const show = scrollY > H * 0.6;
    if (root.classList.contains('mnav-on') !== show) { root.classList.toggle('mnav-on', show); nav.inert = !show; }
    if (!show) return;
    nav.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
    let at = 0;
    clips.forEach((c, i) => { if (c.sec.getBoundingClientRect().top < H * 0.45) at = i; });
    if (scrollY > max - 4) at = last; // the last section is too short to reach the line
    if (at === on) return;
    on = at;
    clips.forEach((c, i) => { if (i === at) c.a.setAttribute('aria-current', 'true'); else c.a.removeAttribute('aria-current'); });
    const a = clips[at].a;
    rail.scrollTo({ left: a.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  nav.inert = true;
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}
