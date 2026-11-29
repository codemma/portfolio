// Numbers with data-count count up the first time they come into view (not
// with reduced motion). Used by the case studies' project overview.
export function startCountUps() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const to = Number((e.target as HTMLElement).dataset.count);
        const start = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, Math.max(0, (t - start) / 1200));
          e.target.textContent = String(Math.round(to * (1 - (1 - p) ** 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  document.querySelectorAll('[data-count]').forEach((el) => io.observe(el));
}
