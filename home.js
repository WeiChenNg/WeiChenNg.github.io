// Hero surface: a rolling "world" that the visitor can intervene on.
(() => {
  const cv = document.getElementById('world'), g = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NX = 56, NZ = 30;
  let W, H, pulses = [], visible = true, raf = 0, pts = [];
  const smooth = (x, z, t) =>
    .30 * Math.sin(x * 1.5 + t * .5) * Math.cos(z * 1.1 - t * .35) + .16 * Math.sin(x * 3.1 - z * 1.7 + t * .7);
  function project(x, y, z) {
    const d = 1.15 + z * .62, s = Math.max(W * .62, 520) / d;
    return [W * .5 + x * s * .55, H * .04 + (1 - y * .62) * H * .84 / d, d];
  }
  function draw(ms) {
    const t = ms / 1000;
    pulses = pulses.filter(p => t - p.t < 5);
    g.clearRect(0, 0, W, H);
    pts = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x = (i / (NX - 1) - .5) * 7, z = j / (NZ - 1) * 5;
      let k = 0;
      for (const p of pulses) {
        const age = t - p.t, r = Math.hypot(x - p.x, z - p.z) - age * 1.1;
        k += Math.exp(-r * r * 7) * Math.exp(-age * .7);
      }
      const q = project(x, smooth(x, z, t) + k * .75, z);
      pts.push({ x: q[0], y: q[1], wx: x, wz: z, k });
    }
    const seg = (a, b, fade) => {
      const k = Math.max(a.k, b.k);
      g.strokeStyle = k > .12 ? `rgba(${pulseRGB},${Math.min(1, .45 + k)})` : `rgba(${meshRGB},${Math.min(1, fade * 1.5)})`;
      g.lineWidth = k > .12 ? 2 : 1;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    };
    for (let j = NZ - 1; j >= 0; j--) for (let i = 0; i < NX; i++) {
      const a = pts[j * NX + i], fade = .55 * (1 - j / NZ) + .05;
      if (i < NX - 1) seg(a, pts[j * NX + i + 1], fade);
      if (j < NZ - 1) seg(a, pts[(j + 1) * NX + i], fade * .6);
    }
    raf = visible && (!still || pulses.length) ? requestAnimationFrame(draw) : 0;
  }
  let meshRGB, pulseRGB;
  function colours() { const s = getComputedStyle(document.documentElement); meshRGB = s.getPropertyValue('--mesh'); pulseRGB = s.getPropertyValue('--pulse'); }
  colours();
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0); wake();
  }
  function act(px, py) {
    let best = null, bd = 1e9;
    for (const p of pts) { const d = (p.x - px) ** 2 + (p.y - py) ** 2; if (d < bd) { bd = d; best = p; } }
    if (best) { pulses.push({ x: best.wx, z: best.wz, t: performance.now() / 1000 }); if (pulses.length > 6) pulses.shift(); wake(); }
  }
  addEventListener('themechange', () => { colours(); wake(); });
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); act(e.clientX - r.left, e.clientY - r.top); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(cv);
  new ResizeObserver(size).observe(cv);
  size();
  if (!still) setTimeout(() => act(W * .7, H * .6), 1100);
})();

// Avatar: the paw reaches up, takes the sunglasses and pushes them onto the forehead.
(() => {
  const el = document.getElementById('avatar'), q = c => el.querySelector(c);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = { duration: 1000, fill: 'both' };
  const down = 'none', up = 'translate(1.07%,-16.4%) rotate(.9deg) scale(.94)';
  const moves = [
    q('.arm').animate([
      { offset: 0, opacity: 0, transform: 'translate(6%,70%)' },
      { offset: .04, opacity: 1, transform: 'translate(6%,68%)', easing: 'cubic-bezier(.2,.7,.3,1)' },
      { offset: .45, opacity: 1, transform: 'translate(.8%,16.1%)' },
      { offset: .54, opacity: 1, transform: 'translate(.8%,16.1%)', easing: 'cubic-bezier(.5,0,.2,1)' },
      { offset: .9, opacity: 1, transform: 'none' }, { offset: 1, opacity: 1, transform: 'none' }], o),
    q('.glasses').animate([
      { offset: 0, transform: down }, { offset: .54, transform: down, easing: 'cubic-bezier(.5,0,.2,1)' },
      { offset: .9, transform: up }, { offset: 1, transform: up }], o),
    q('.lifted').animate([{ offset: 0, opacity: 0 }, { offset: .88, opacity: 0 }, { offset: 1, opacity: 1 }], o)
  ];
  moves.forEach(m => { m.pause(); m.currentTime = 0; });
  let on = false, mouse = false;
  function set(v) {
    if (v === on) return;
    on = v; el.setAttribute('aria-pressed', v);
    moves.forEach(m => { if (still) { m.currentTime = v ? o.duration : 0; return; } m.playbackRate = v ? 1 : -1.4; if (v ? m.currentTime < o.duration : m.currentTime > 0) m.play(); });
  }
  el.addEventListener('pointerenter', e => { mouse = e.pointerType === 'mouse'; if (mouse) set(true); });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { mouse = false; set(false); } });
  el.addEventListener('click', () => { if (!mouse) set(!on); });
})();
