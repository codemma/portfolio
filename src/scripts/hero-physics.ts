// Hero "gravity pile": the tags and circles fall slowly from above the
// screen, tumble, stack on each other and come to rest on top of the name
// (like Framer's physics component). On desktop they can be grabbed and
// thrown with the mouse.
//
// The objects are the existing HTML elements; this script only moves them
// with CSS transforms. Without JavaScript, or with reduced motion, they keep
// their fixed CSS positions.
import Matter from 'matter-js';

const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Query, Sleeping } = Matter;

// ---- tuning --------------------------------------------------------------
const GRAVITY = 0.00065; // Matter's default is 0.001 – lower = slower fall
const BODY = { restitution: 0.18, friction: 0.55, frictionAir: 0.014, density: 0.0016 };
const DROP_GAP = 170; // vertical spacing between objects when they start
const FIRST_WAIT = 1000; // ms before the first fall, so the name has changed from italics when they land
const JITTER = 0.05; // random sideways offset, as a share of the width

type Item = { el: HTMLElement; body: Matter.Body; w: number; h: number };

function simulate(hero: HTMLElement, stage: HTMLElement, pile: HTMLElement, name: HTMLElement, wait: number) {
  const centred = pile.classList.contains('hero-pile--phone'); // phone items use centre positions
  const els = [...pile.children] as HTMLElement[];
  const W = stage.clientWidth;
  const floorY = 0; // the top of the name's small letters
  // drop from just above the top of the screen (at least 300px above the name,
  // also when the page loads already scrolled down)
  const stageTop = Math.max(stage.getBoundingClientRect().top, 300);

  pile.classList.add('is-physics');

  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1;
  engine.gravity.scale = GRAVITY;

  // floor and side walls
  const wall = { isStatic: true, friction: 0.6, restitution: 0.1 };
  Composite.add(engine.world, [
    Bodies.rectangle(W / 2, floorY + 500, W * 4, 1000, wall),
    Bodies.rectangle(-500, floorY - 2000, 1000, 6000, wall),
    Bodies.rectangle(W + 500, floorY - 2000, 1000, 6000, wall),
  ]);
  // the parts of the t and k above that line (on phones they're on the second
  // line of the name, so out of reach)
  const s = stage.getBoundingClientRect();
  for (const bump of name.querySelectorAll('[data-bump]')) {
    const b = bump.getBoundingClientRect();
    if (b.top - s.top >= floorY) continue;
    Composite.add(engine.world, Bodies.rectangle(b.left - s.left + b.width / 2, b.top - s.top + b.height / 2, b.width, b.height, wall));
  }

  // shuffle the drop order so the pile is different every visit
  const order = els.map((_, i) => i).sort(() => Math.random() - 0.5);

  const items: Item[] = els.map((el, i) => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const xPct = parseFloat(el.style.getPropertyValue('--x')) || 50;
    let cx = (xPct / 100) * W + (centred ? 0 : w / 2);
    cx += (Math.random() - 0.5) * 2 * JITTER * W;
    cx = Math.min(Math.max(cx, w / 2 + 2), W - w / 2 - 2);
    // start above the top of the screen, one after another
    const cy = -stageTop - h - order.indexOf(i) * DROP_GAP - Math.random() * 60;
    const round = el.classList.contains('hero-circle') || el.classList.contains('p-circle');
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const body = round
      ? Bodies.circle(cx, cy, w / 2, BODY)
      : Bodies.rectangle(cx, cy, w, h, { ...BODY, chamfer: { radius: Math.min(radius, h / 2 - 0.5) } });
    Body.setAngle(body, (Math.random() - 0.5) * 0.8);
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.025);
    return { el, body, w, h };
  });
  Composite.add(
    engine.world,
    items.map((it) => it.body),
  );

  const draw = () => {
    for (const { el, body, w, h } of items) {
      el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
    }
  };
  draw();

  // ---- drag & throw (mouse/trackpad only, so touch scrolling still works)
  let dragging = false;
  let mouse: Matter.Mouse | null = null;
  const canDrag = matchMedia('(pointer: fine)').matches;
  const onDown = (e: MouseEvent) => {
    if (!mouse) return;
    const h = hero.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    Mouse.setOffset(mouse, { x: h.left - s.left, y: h.top - s.top });
    const p = { x: e.clientX - s.left, y: e.clientY - s.top };
    if (Query.point(items.map((i) => i.body), p).length) {
      e.preventDefault();
      wake();
      // let Matter see the press on the next physics step
      Engine.update(engine, 1);
    }
  };
  const onMove = () => {
    if (!mouse || dragging) return;
    const hit = Query.point(
      items.map((i) => i.body),
      mouse.position,
    ).length;
    hero.style.cursor = hit ? 'grab' : '';
  };
  if (canDrag) {
    mouse = Mouse.create(hero);
    // Matter listens to the wheel and touch events; drop those so the page
    // keeps scrolling normally
    const m = mouse as any;
    hero.removeEventListener('wheel', m.mousewheel);
    hero.removeEventListener('mousewheel', m.mousewheel);
    hero.removeEventListener('DOMMouseScroll', m.mousewheel);
    hero.removeEventListener('touchstart', m.mousedown);
    hero.removeEventListener('touchmove', m.mousemove);
    hero.removeEventListener('touchend', m.mouseup);
    // world coordinates are relative to the name's box
    const h = hero.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    Mouse.setOffset(mouse, { x: h.left - s.left, y: h.top - s.top });
    const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, damping: 0.1 } });
    Composite.add(engine.world, mc);
    Matter.Events.on(mc, 'startdrag', () => {
      dragging = true;
      hero.style.cursor = 'grabbing';
      hero.style.userSelect = 'none';
      wake();
    });
    Matter.Events.on(mc, 'enddrag', () => {
      dragging = false;
      hero.style.cursor = 'grab';
      hero.style.userSelect = '';
    });
    hero.addEventListener('mousemove', onMove);
    // the loop pauses once everything has settled; restart it on press so the
    // grab is picked up, and don't start a text selection when grabbing
    hero.addEventListener('mousedown', onDown, true);
  }

  // ---- loop: runs until everything has settled, then sleeps
  let raf = 0;
  let last = performance.now();
  const startAt = last + wait;
  let visible = true;
  const tick = (now: number) => {
    if (now < startAt) {
      last = now;
      raf = visible ? requestAnimationFrame(tick) : 0;
      return;
    }
    const dt = Math.min(now - last, 32);
    last = now;
    Engine.update(engine, dt);
    draw();
    const settled = !dragging && items.every((i) => i.body.isSleeping);
    raf = settled || !visible ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => {
    items.forEach((i) => Sleeping.set(i.body, false));
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  io.observe(hero);
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    hero.removeEventListener('mousemove', onMove);
    hero.removeEventListener('mousedown', onDown, true);
    if (mouse) Mouse.clearSourceEvents(mouse);
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    hero.style.cursor = '';
    pile.classList.remove('is-physics');
    els.forEach((el) => (el.style.transform = ''));
  };
}

export function startHeroPhysics() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hero = document.querySelector<HTMLElement>('.hero');
  const stage = document.querySelector<HTMLElement>('.hero-stage');
  const name = document.querySelector<HTMLElement>('.hero-name');
  if (!hero || !stage || !name) return;

  let stop: (() => void) | undefined;
  const run = () => {
    stop?.();
    const pile = [...stage.querySelectorAll<HTMLElement>('.hero-pile')].find((p) => getComputedStyle(p).display !== 'none');
    if (pile) stop = simulate(hero, stage, pile, name, stop ? 0 : FIRST_WAIT);
  };

  // wait for the fonts, so the objects have their final sizes
  document.fonts.ready.then(run);

  // Coming back with the browser's Back/Forward buttons can restore the page
  // from memory (no reload), which would show the old, settled pile. Drop
  // the objects again in that case too.
  addEventListener('pageshow', (e) => {
    if (e.persisted) run();
  });

  // on a real width change (not the phone's address bar), drop them again
  let lastW = innerWidth;
  let t: number | undefined;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      if (Math.abs(innerWidth - lastW) < 40) return;
      lastW = innerWidth;
      run();
    }, 250);
  });
}
