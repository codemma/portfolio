// Entrance animations that replay (e.g. components/work/LogoCompare.astro).
// Elements with [data-replay] get .will-play (hidden start state), then
// .is-play when they come into view; leaving the screen resets them so they
// play again next time. Inside a carousel step they also replay each time
// that step is shown (scripts/stage.ts calls replayIn).
// With reduced motion nothing is added, so everything is simply shown.
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');

const hiddenStep = (el: Element) => !!el.closest('.is-carousel .step:not(.is-active)');

function play(el: Element) {
  el.classList.remove('is-play');
  void (el as HTMLElement).offsetWidth; // restart the CSS animations
  el.classList.add('is-play');
}

let io: IntersectionObserver | undefined;
const visible = new WeakSet<Element>();

export function startReplays() {
  if (REDUCED.matches || !('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('[data-replay]');
  if (!els.length) return;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          visible.add(e.target);
          if (!hiddenStep(e.target) && !e.target.classList.contains('is-play')) play(e.target);
        } else {
          visible.delete(e.target);
          e.target.classList.remove('is-play');
        }
      }
    },
    { threshold: 0.4 },
  );
  els.forEach((el) => {
    el.classList.add('will-play');
    io!.observe(el);
  });
}

/** a carousel step was shown: replay what's in it, reset the rest */
export function replayIn(steps: HTMLElement[], active: number) {
  if (!io) return;
  steps.forEach((s, n) =>
    s.querySelectorAll('[data-replay]').forEach((el) => {
      if (n !== active) el.classList.remove('is-play');
      else if (visible.has(el)) play(el);
    }),
  );
}
