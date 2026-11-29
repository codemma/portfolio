// Records short clips of gocenti.com for the Centi rebrand case study.
//
//   node scripts/record-gocenti.mjs            # all scenes
//   node scripts/record-gocenti.mjs hero nav   # only some
//
// Uses your installed Google Chrome (in a fresh temporary profile), captures
// frames straight from Chrome's renderer, then turns them into MP4 + WebM
// clips and a poster image in public/work/centi-brand/clips/.
import { chromium } from 'playwright';
import ffmpegPath from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SITE = 'https://gocenti.com/';
const VIEW = { width: 1440, height: 900 };
const SCALE = 2; // render at 2x for sharp text
const OUT_W = 1600; // width of the final clips
const OUT = path.resolve('public/work/centi-brand/clips');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'gocenti-'));
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// A visible cursor drawn into the page (real cursors aren't captured)
const CURSOR = () => {
  const add = () => {
    if (document.getElementById('__rec-cursor')) return;
    const c = document.createElement('div');
    c.id = '__rec-cursor';
    c.innerHTML =
      '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 9.5-6.4 1.3 3.9 7.6-2.9 1.5-3.9-7.6L4 19z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, {
      position: 'fixed', left: '0', top: '0', zIndex: '2147483647', pointerEvents: 'none',
      transform: 'translate(-100px,-100px)', transition: 'scale .12s', transformOrigin: '4px 2px',
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,.25))',
    });
    document.documentElement.appendChild(c);
    addEventListener('mousemove', (e) => (c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 2}px)`), true);
    addEventListener('mousedown', () => (c.style.scale = '0.85'), true);
    addEventListener('mouseup', () => (c.style.scale = '1'), true);
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', add) : add();
};

// Both helpers follow the clock rather than a step count, because each input
// event takes a variable amount of time to go through.
async function moveMouse(page, from, to, ms = 900) {
  const t0 = Date.now();
  for (;;) {
    const t = Math.min((Date.now() - t0) / ms, 1);
    await page.mouse.move(from.x + (to.x - from.x) * ease(t), from.y + (to.y - from.y) * ease(t));
    if (t === 1) return to;
    await sleep(12);
  }
}

/** smooth scroll with the mouse wheel, so scroll-linked animations react */
async function scrollBy(page, dy, ms) {
  const t0 = Date.now();
  let done = 0;
  for (;;) {
    const t = Math.min((Date.now() - t0) / ms, 1);
    const target = Math.round(dy * ease(t));
    if (target !== done) await page.mouse.wheel(0, target - done);
    done = target;
    if (t === 1) return;
    await sleep(12);
  }
}

async function yOf(page, text) {
  return page.evaluate((t) => {
    const el = [...document.querySelectorAll('p,h1,h2,h3,h4,span,div')].find(
      (e) => e.children.length < 40 && e.textContent && e.textContent.replace(/\s+/g, ' ').trim().startsWith(t) && e.getBoundingClientRect().height > 0,
    );
    return el ? el.getBoundingClientRect().top + scrollY : null;
  }, text);
}

async function record(page, name, run) {
  const dir = path.join(TMP, name);
  fs.mkdirSync(dir);
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const file = path.join(dir, String(frames.length).padStart(5, '0') + '.jpg');
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    frames.push({ file, t: metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VIEW.width * SCALE, maxHeight: VIEW.height * SCALE });
  const start = Date.now();
  await run();
  await sleep(200);
  await cdp.send('Page.stopScreencast');
  await cdp.detach();
  console.log(`  ${name}: ${frames.length} frames in ${((Date.now() - start) / 1000).toFixed(1)}s`);
  encode(name, frames);
}

function encode(name, frames) {
  if (frames.length < 2) throw new Error(`no frames for ${name}`);
  // the renderer only sends frames when something changes, so give every
  // frame its real duration, then resample to a steady 30 fps
  const list = path.join(TMP, `${name}.txt`);
  const lines = [];
  frames.forEach((f, i) => {
    const next = frames[i + 1]?.t ?? f.t + 1 / 30;
    lines.push(`file '${f.file}'`, `duration ${Math.max(next - f.t, 0.001).toFixed(4)}`);
  });
  lines.push(`file '${frames.at(-1).file}'`);
  fs.writeFileSync(list, lines.join('\n'));
  const vf = `fps=30,scale=${OUT_W}:-2:flags=lanczos`;
  const base = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', vf, '-an'];
  execFileSync(ffmpegPath, [...base, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, `${name}.mp4`)]);
  execFileSync(ffmpegPath, [...base, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-row-mt', '1', path.join(OUT, `${name}.webm`)]);
  // poster: a frame from 1 second in
  execFileSync(ffmpegPath, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', '1', '-i', path.join(OUT, `${name}.mp4`), '-frames:v', '1', '-q:v', '3', path.join(OUT, `${name}.jpg`)]);
  const size = (f) => (fs.statSync(path.join(OUT, f)).size / 1e6).toFixed(1) + ' MB';
  console.log(`    → ${name}.mp4 ${size(`${name}.mp4`)}, ${name}.webm ${size(`${name}.webm`)}`);
}

// ---------------------------------------------------------------- scenes
const scenes = {
  // the page loading in: intro animation of the hero, then a short scroll to
  // the product preview below it
  async hero(page) {
    await page.goto('about:blank');
    await page.evaluate(() => (document.documentElement.style.background = '#fff'));
    await record(page, 'hero', async () => {
      await page.goto(SITE, { waitUntil: 'load' });
      await sleep(4500);
      await page.mouse.move(720, 600);
      await scrollBy(page, 620, 2200);
      await sleep(2500);
    });
  },

  // the "from the first email to the final share register" flow animating
  async flow(page) {
    await page.goto(SITE, { waitUntil: 'networkidle' });
    const y = (await yOf(page, 'From the first email')) ?? 3286;
    await scrollBy(page, y - 120, 1500); // get there before recording
    await sleep(300);
    await page.evaluate(() => scrollBy(0, -400)); // reset so it animates in
    await sleep(500);
    await record(page, 'flow', async () => {
      await scrollBy(page, 400, 1200);
      await sleep(6500);
    });
  },

  // the quote whose words light up as you scroll
  async quote(page) {
    await page.goto(SITE, { waitUntil: 'networkidle' });
    const y = (await yOf(page, 'Our equity structure')) ?? 4600;
    await scrollBy(page, y - 800, 1500);
    await sleep(600);
    await record(page, 'quote', async () => {
      await scrollBy(page, 1100, 6000);
      await sleep(800);
    });
  },

  // a steady scroll down the whole homepage
  async scroll(page) {
    await page.goto(SITE, { waitUntil: 'networkidle' });
    await record(page, 'scroll', async () => {
      await sleep(1500);
      await scrollBy(page, 8900, 32000);
      await sleep(800);
    });
  },

  // someone navigating: open the Product menu, go to a feature page, look around
  async nav(page) {
    await page.goto(SITE, { waitUntil: 'networkidle' });
    let pos = { x: 720, y: 520 };
    await page.mouse.move(pos.x, pos.y);
    const productBox = await page.getByText('Product', { exact: true }).filter({ visible: true }).first().boundingBox();
    await record(page, 'nav', async () => {
      await sleep(800);
      // hover "Product" to open the menu
      pos = await moveMouse(page, pos, { x: productBox.x + productBox.width / 2, y: productBox.y + productBox.height / 2 }, 1100);
      await sleep(900);
      // move to the first feature link in the menu and click it
      // (the page also has a Compliance card further down; take the one in the open menu)
      const box = await page.evaluate(() => {
        const a = [...document.querySelectorAll('a[href*="features/compliance"]')]
          .map((a) => a.getBoundingClientRect())
          .find((r) => r.width && r.top > 50 && r.top < 300);
        return a && { x: a.x, y: a.y, width: a.width, height: a.height };
      });
      if (!box) throw new Error('Compliance link not visible in the Product menu');
      // go down first, then across, so the pointer stays inside the menu
      pos = await moveMouse(page, pos, { x: pos.x, y: box.y + 14 }, 450);
      pos = await moveMouse(page, pos, { x: box.x + 60, y: box.y + 14 }, 500);
      await sleep(500);
      await page.mouse.down();
      await sleep(90);
      await page.mouse.up();
      await page.waitForURL(/features\/compliance/, { timeout: 8000 });
      await page.waitForLoadState('networkidle').catch(() => {});
      await sleep(1200);
      // look around the feature page
      pos = await moveMouse(page, pos, { x: 900, y: 560 }, 800);
      await scrollBy(page, 900, 2600);
      await sleep(700);
      await scrollBy(page, 900, 2600);
      await sleep(1200);
    });
  },
};

// ---------------------------------------------------------------- run
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scenes);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const name of wanted) {
    if (!scenes[name]) throw new Error(`unknown scene "${name}"`);
    console.log(`recording ${name}…`);
    const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE, reducedMotion: 'no-preference' });
    await context.addInitScript(CURSOR);
    const page = await context.newPage();
    await scenes[name](page);
    await context.close();
  }
} finally {
  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
}
console.log(`done → ${path.relative(process.cwd(), OUT)}/`);
