const root = document.documentElement, themeBtn = document.getElementById('theme');
function paintTheme() {
  if (!themeBtn) return;
  const light = root.dataset.theme === 'light';
  themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = light ? '#f6f2ff' : '#140e26';
  dispatchEvent(new Event('themechange'));
}
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    try { localStorage.theme = root.dataset.theme || 'dark'; } catch {}
    paintTheme();
  });
  paintTheme();
}

// Mark a paper with data-first to include it under "First author".
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(b => b.addEventListener('click', () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.lead, .papers li').forEach(el => {
    el.hidden = b.dataset.filter === 'first' && !('first' in el.dataset);
  });
}));

document.getElementById('bib')?.addEventListener('click', async e => {
  const bib = `@article{ng2027predicting,
  title   = {Predicting representations, modeling worlds, recovering causes: A critical review of {JEPA}, world models, and causal representation learning},
  author  = {Ng, Wei Chen and Xie, Qiyi and Lee, Yan Kang and Tee, Wei Hown and Abdulrab, Hakim Qaid Abdullah and Hii, Tony Chang Soon and Tan, Jian Ding},
  journal = {Neurocomputing},
  volume  = {708},
  pages   = {135279},
  year    = {2027},
  doi     = {10.1016/j.neucom.2026.135279}
}`;
  const b = e.currentTarget, old = b.dataset.html || (b.dataset.html = b.innerHTML);
  try { await navigator.clipboard.writeText(bib); b.textContent = 'BibTeX copied'; }
  catch { prompt('Copy the BibTeX entry:', bib); }
  setTimeout(() => { b.innerHTML = old; }, 2000);
});
