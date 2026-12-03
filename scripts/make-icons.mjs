// Makes the site's icons and link preview from the "e" and "t" of the home
// page's name (src/components/hero-name.json), so they need no fonts:
//   node scripts/make-icons.mjs
// public/favicon.svg     the browser tab icon: "et" in a blue box
// public/apple-touch-icon.png   the same, for a phone's home screen
// public/og.png          shown when the site is shared (1200 x 630)
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const BLUE = '#001ecb';
const CREAM = '#f4f1ea';
const name = JSON.parse(readFileSync('src/components/hero-name.json', 'utf8'));
const e = name.words[0].letters[0]; // italic e
const t = name.words[1].letters[0]; // bold t
const GAP = 70;

// both letters side by side; y = 0 is the top of the small letters
const tx = e.w + GAP - t.x;
const top = name.words[1].top; // the t is taller
const bottom = Math.max(name.words[0].bottom, 508);
const width = e.w + GAP + t.w;
const height = bottom - top;

/** "et" centred in a blue box `size` units wide, the letters `share` of it */
function box(size, share, x = 0, y = 0) {
  const scale = (size * share) / Math.max(width, height);
  const ox = x + (size - width * scale) / 2;
  const oy = y + (size - height * scale) / 2 - top * scale;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${BLUE}"/>
<g fill="${CREAM}" transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${scale.toFixed(5)})">
<path d="${e.d}"/><path transform="translate(${tx.toFixed(1)} 0)" d="${t.d}"/>
</g>`;
}

const icon = (size, share) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${box(size, share)}</svg>`;
writeFileSync('public/favicon.svg', icon(64, 0.84) + '\n');
await sharp(Buffer.from(icon(180, 0.66))).png().toFile('public/apple-touch-icon.png');

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${CREAM}"/>${box(300, 0.66, 450, 165)}</svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og.png');
console.log('made public/favicon.svg, apple-touch-icon.png and og.png');
