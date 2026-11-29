// Keeps the silent, looping clips playing by themselves, also on phones.
// Phones can refuse to start a video (Low Power Mode, data saving, a tab in
// the background). Instead of giving up, remember which clips should be
// playing and try again when the clip has loaded, when the page is shown
// again, and on the visitor's next tap (which phones accept as permission).
const wanted = new Set<HTMLVideoElement>();
const prepared = new WeakSet<HTMLVideoElement>();

function attempt(v: HTMLVideoElement) {
  if (wanted.has(v) && v.paused) v.play().catch(() => {}); // stays in `wanted`
}

function prepare(v: HTMLVideoElement) {
  if (prepared.has(v)) return;
  prepared.add(v);
  // phones only autoplay muted, inline videos; set it on the element too,
  // because Safari doesn't always pick it up from the HTML
  v.muted = true;
  v.defaultMuted = true;
  v.playsInline = true;
  v.addEventListener('canplay', () => attempt(v));
}

export function playClip(v: HTMLVideoElement) {
  prepare(v);
  wanted.add(v);
  attempt(v);
}

export function pauseClip(v: HTMLVideoElement) {
  wanted.delete(v);
  v.pause();
}

/** videos with the autoplay attribute: help them start while on screen */
export function startAutoplay() {
  const videos = document.querySelectorAll<HTMLVideoElement>('video[autoplay]');
  if (!videos.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) playClip(v);
      else wanted.delete(v);
    }
  });
  videos.forEach((v) => io.observe(v));
}

const retry = () => {
  if (!document.hidden) wanted.forEach(attempt);
};
for (const type of ['touchend', 'pointerup', 'click', 'keydown']) {
  document.addEventListener(type, retry, { passive: true });
}
document.addEventListener('visibilitychange', retry);
addEventListener('pageshow', retry);
