// Avatar interaction: the paw reaches up and pushes the sunglasses onto the forehead.
(() => {
  const el = document.getElementById('avatar');
  if (!el) return;
  const q = c => el.querySelector(c);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = { duration: 1000, fill: 'both' };
  const down = 'none', up = 'translate(1.07%,-16.4%) rotate(.9deg) scale(.94)';
  const moves = [
    q('.arm').animate([
      { offset: 0, opacity: 0, transform: 'translate(6%,70%)' },
      { offset: .04, opacity: 1, transform: 'translate(6%,68%)', easing: 'cubic-bezier(.2,.7,.3,1)' },
      { offset: .45, opacity: 1, transform: 'translate(.8%,16.1%)' },
      { offset: .54, opacity: 1, transform: 'translate(.8%,16.1%)', easing: 'cubic-bezier(.5,0,.2,1)' },
      { offset: .9, opacity: 1, transform: 'none' },
      { offset: 1, opacity: 1, transform: 'none' }
    ], o),
    q('.glasses').animate([
      { offset: 0, transform: down },
      { offset: .54, transform: down, easing: 'cubic-bezier(.5,0,.2,1)' },
      { offset: .9, transform: up },
      { offset: 1, transform: up }
    ], o),
    q('.lifted').animate([
      { offset: 0, opacity: 0 },
      { offset: .88, opacity: 0 },
      { offset: 1, opacity: 1 }
    ], o)
  ];
  moves.forEach(m => { m.pause(); m.currentTime = 0; });
  let on = false, mouse = false;
  function set(v) {
    if (v === on) return;
    on = v;
    el.setAttribute('aria-pressed', v);
    moves.forEach(m => {
      if (still) { m.currentTime = v ? o.duration : 0; return; }
      m.playbackRate = v ? 1 : -1.4;
      if (v ? m.currentTime < o.duration : m.currentTime > 0) m.play();
    });
  }
  el.addEventListener('pointerenter', e => { mouse = e.pointerType === 'mouse'; if (mouse) set(true); });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { mouse = false; set(false); } });
  el.addEventListener('click', () => { if (!mouse) set(!on); });
})();

// Scroll-spy active state for single-page navigation.
(() => {
  const links = new Map(
    [...document.querySelectorAll('nav a[data-nav]')].map(a => [a.dataset.nav, a])
  );
  const sections = [...links.keys()].map(id => document.getElementById(id)).filter(Boolean);
  if (!sections.length) return;
  const activate = id => {
    links.forEach((a, key) => a.classList.toggle('active', key === id));
  };
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) activate(e.target.id);
    }
  }, { rootMargin: '-20% 0px -65% 0px' });
  sections.forEach(s => io.observe(s));
})();
