// Two-box step carousel (components/work/Stage.astro).
// - chevron buttons (and ←/→ while a button has focus) go back and forth
// - while the carousel is on screen it moves on by itself every few seconds,
//   pausing while the pointer is over it or something in it has focus, and
//   stopping for good once someone uses the buttons
// - no auto-advance with reduced motion
// Only on wide screens; narrower ones keep the stacked layout.
import { pauseClip, playClip } from './autoplay';
import { replayIn } from './replay';

const WIDE = matchMedia('(min-width: 810px)');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
const STEP_MS = 9000;

export function startStages() {
  document.querySelectorAll<HTMLElement>('[data-stage]').forEach(setupStage);
}

function setupStage(stage: HTMLElement) {
  const steps = [...stage.querySelectorAll<HTMLElement>(':scope > .stage-view > .step')];
  if (!steps.length) return;
  // a single step needs no buttons or progress
  stage.classList.toggle('is-single', steps.length < 2);
  const bars = stage.querySelector<HTMLElement>('[data-stage-bars]')!;
  bars.innerHTML = steps.map(() => '<span></span>').join('');
  const segs = [...bars.children] as HTMLElement[];
  stage.querySelector('[data-stage-total]')!.textContent = String(steps.length).padStart(2, '0');

  let index = 0;
  let inView = false;
  let held = false; // pointer over it / focus inside
  // no (more) auto-advance
  let stopped = REDUCED.matches || steps.length < 2 || stage.dataset.autoplay === 'off';
  let elapsed = 0;
  let last = 0;
  let raf = 0;

  const playClips = () => {
    // stacked on narrow screens: the script in [slug].astro plays the clips
    if (!WIDE.matches) return;
    steps.forEach((s, n) =>
      s.querySelectorAll<HTMLVideoElement>('video[data-clip]').forEach((v) => {
        if (n === index && inView && !REDUCED.matches) playClip(v);
        else pauseClip(v);
      }),
    );
  };

  const show = (i: number) => {
    index = (i + steps.length) % steps.length;
    steps.forEach((s, n) => s.classList.toggle('is-active', n === index));
    stage.querySelector('[data-stage-index]')!.textContent = String(index + 1).padStart(2, '0');
    elapsed = 0;
    paint();
    // a step's recording starts from the beginning
    steps[index].querySelectorAll<HTMLVideoElement>('video[data-clip]').forEach((v) => (v.currentTime = 0));
    playClips();
    replayIn(steps, index);
  };

  // the steps up to and including the current one are blue
  const paint = () => {
    segs.forEach((seg, n) => seg.style.setProperty('--fill', n <= index ? '1' : '0'));
  };

  const tick = (now: number) => {
    raf = 0;
    if (stopped || !WIDE.matches || !inView || held || document.hidden) return;
    elapsed += Math.min(now - last, 100);
    last = now;
    if (elapsed >= STEP_MS) show(index + 1);
    else paint();
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    if (raf || stopped) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const takeOver = (dir: number) => {
    stopped = true;
    show(index + dir);
  };
  stage.querySelector('[data-stage-prev]')!.addEventListener('click', () => takeOver(-1));
  stage.querySelector('[data-stage-next]')!.addEventListener('click', () => takeOver(1));
  stage.querySelector('.stage-buttons')!.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
      takeOver(k === 'ArrowLeft' ? -1 : 1);
    }
  });

  const hold = (on: boolean) => {
    held = on;
    if (!on) run();
  };
  stage.addEventListener('pointerenter', () => hold(true));
  stage.addEventListener('pointerleave', () => hold(false));
  stage.addEventListener('focusin', () => hold(true));
  stage.addEventListener('focusout', () => hold(stage.matches(':focus-within')));
  document.addEventListener('visibilitychange', run);

  new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting;
      playClips();
      run();
    },
    { threshold: 0.5 },
  ).observe(stage);

  const layout = () => {
    const on = WIDE.matches;
    stage.classList.toggle('is-carousel', on);
    if (on) show(index);
    else steps.forEach((s) => s.classList.remove('is-active'));
  };
  WIDE.addEventListener('change', layout);
  layout();
}
