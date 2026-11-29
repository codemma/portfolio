// Before/after toggles (components/work/Compare.astro).
// Starts on "before" and wipes to "after" by itself a moment after it comes
// into view (once). Clicking "before" / "after" wipes back and forth, and
// stops the automatic wipe if it hasn't happened yet.
// With reduced motion: starts on "after", switches instantly, no auto-wipe.
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
// ---- timing (ms)
const AUTO_DELAY = 1000; // how long "before" shows first
const WIPE = 1500; // the wipe itself (also used by Compare.astro, as --wipe-time)
const TIPS_AT = WIPE - 200; // the annotations start just before it ends

export function startCompares() {
  document.querySelectorAll<HTMLElement>('[data-compare]').forEach(setup);
}

function setup(el: HTMLElement) {
  el.style.setProperty('--wipe-time', `${WIPE}ms`);
  const buttons = [...el.querySelectorAll<HTMLButtonElement>('[data-show-btn]')];
  let timer = 0;
  let wipeEnd = 0;
  let tipsTimer = 0;
  // annotations over "after" come in once the wipe has (nearly) finished
  const tips = (on: boolean, delay = 0) => {
    clearTimeout(tipsTimer);
    if (!on) return el.classList.remove('tips-in');
    tipsTimer = window.setTimeout(() => el.classList.add('tips-in'), delay);
  };

  const show = (which: 'before' | 'after', animate = true) => {
    if (el.dataset.show === which) return;
    if (!animate) {
      el.classList.add('no-anim');
      el.dataset.show = which;
      void el.offsetWidth;
      el.classList.remove('no-anim');
    } else {
      el.dataset.show = which;
      el.classList.add('is-wiping');
      clearTimeout(wipeEnd);
      wipeEnd = window.setTimeout(() => el.classList.remove('is-wiping'), WIPE);
    }
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.showBtn === which)));
    tips(which === 'after', animate ? TIPS_AT : 0);
  };

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      clearTimeout(timer);
      io?.disconnect();
      show(b.dataset.showBtn as 'before' | 'after', !REDUCED.matches);
    }),
  );
  el.classList.add('is-ready', 'tips-wait');
  if (el.dataset.show === 'after') tips(true);

  let io: IntersectionObserver | undefined;
  if (REDUCED.matches || !('IntersectionObserver' in window)) return;

  // start on "before", then wipe to "after" once it has been on screen a moment
  show('before', false);
  io = new IntersectionObserver(
    ([e]) => {
      clearTimeout(timer);
      if (!e.isIntersecting) return;
      timer = window.setTimeout(() => {
        io?.disconnect();
        show('after');
      }, AUTO_DELAY);
    },
    { threshold: 0.6 },
  );
  io.observe(el);
}
