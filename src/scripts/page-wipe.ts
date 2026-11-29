// The transition to the About page (components/PageWipe.astro): covers the
// screen when a link to it is clicked, then opens the page. Leaves a note
// (sessionStorage) that tells the About page to play the second half.
const KEY = 'wipe-to-about';
const root = document.documentElement;
const isAbout = (path: string) => /\/about\/?$/.test(path);

/** a CSS time in milliseconds. The build writes e.g. 650ms as .65s. */
const ms = (name: string) => {
  const value = getComputedStyle(root).getPropertyValue(name).trim();
  return (parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000);
};
/** how long until all columns are in place */
const coverTime = () => ms('--wipe-move') + (document.querySelectorAll('.page-wipe span').length - 1) * ms('--wipe-stagger');

export function startPageWipe() {
  let leaving = false;
  let reset = 0;

  const aboutLink = (target: EventTarget | null) => {
    const a = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!a || a.origin !== location.origin || !isAbout(a.pathname) || isAbout(location.pathname)) return null;
    return a.hash || a.hasAttribute('download') || (a.target && a.target !== '_self') ? null : a;
  };

  // get the page ready when someone is about to click
  const prefetch = (e: Event) => {
    const a = aboutLink(e.target);
    if (!a || document.querySelector('link[data-about-prefetch]')) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = a.href;
    link.dataset.aboutPrefetch = '';
    document.head.append(link);
  };
  document.addEventListener('pointerover', prefetch, { passive: true });
  document.addEventListener('focusin', prefetch);

  document.addEventListener('click', (e) => {
    const a = aboutLink(e.target);
    // leave new tabs, other buttons and reduced motion alone
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (leaving) return e.preventDefault();
    try {
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      return; // the About page couldn't play its half: just follow the link
    }
    e.preventDefault();
    leaving = true;
    root.classList.add('wipe-cover');
    setTimeout(() => {
      try {
        sessionStorage.setItem(KEY, String(Date.now()));
      } catch {}
      location.href = a.href;
    }, coverTime() + 30);
    // if the page doesn't open (e.g. no connection), don't stay blue
    reset = window.setTimeout(uncover, coverTime() + 8000);
  });

  const uncover = () => {
    clearTimeout(reset);
    leaving = false;
    root.classList.remove('wipe-cover');
  };
  // coming back with the Back button can restore this page as it was left
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    uncover();
    root.classList.remove('wipe-open');
  });

  // second half: tidy up once the last column is gone
  if (root.classList.contains('wipe-open')) {
    const last = document.querySelector('.page-wipe span:last-child');
    const done = () => root.classList.remove('wipe-open');
    last?.addEventListener('animationend', done, { once: true });
    setTimeout(done, 4000);
  }
}
