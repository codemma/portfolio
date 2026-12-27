// Turns the coloured tool logos in src/assets/about into the site's blue, for
// the stack on the About page: node scripts/make-stack-icons.mjs
// Logos with several colours keep their inner shapes as lighter tints.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const BLUE = [0, 30, 203]; // --blue
const SIZE = 256;
const dir = 'src/assets/about/';
const out = dir + 'blue/';
mkdirSync(out, { recursive: true });

// [darkest, lightest] brightness in the logo: darkest is solid blue, lightest
// is the palest tint. null: one colour, so only the logo's shape is used.
const logos = {
  figma: [0.48, 0.64],
  vscode: [0.38, 0.6],
  protopie: [0.55, 0.85],
  framer: null,
  lottie: null,
  claude: null,
  github: null,
  linear: null,
};
const PALEST = 0.45;

for (const [name, range] of Object.entries(logos)) {
  const { data, info } = await sharp(`${dir}${name}.png`)
    .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = data.subarray(i, i + 3);
    let a = data[i + 3] / 255;
    if (range) {
      const light = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const t = Math.min(1, Math.max(0, (light - range[0]) / (range[1] - range[0])));
      a *= 1 - t * (1 - PALEST);
    } else if (name === 'lottie' || name === 'github') {
      // white parts become see-through (Lottie's green has no red in it)
      a *= 1 - Math.min(r, g, b) / 255;
    }
    data.set([...BLUE, Math.round(a * 255)], i);
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(`${out}${name}.png`);
}
