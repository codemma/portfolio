// Turns the Centi logo clip into an animated image with a see-through
// background, for the homepage card: node scripts/make-card-logo.mjs
// (iPhones don't blend a video with the colour behind it, and block videos in
// Low Power Mode; an image has neither problem.)
import { execFileSync } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

const dir = 'public/work/centi-brand/';
const SIZE = 480; // the clip is 848x480; the card shows its middle square
const INK = [20, 20, 32]; // the clip's dark grey, a bit closer to black
const DARK = 50; // brightness that counts as solid ink
const LIGHT = 248; // and as background

const raw = execFileSync(
  ffmpeg,
  ['-v', 'error', '-i', `${dir}jM9P4Wv0nsChpssld25NqFPACjQ.mp4`, '-vf', `crop=${SIZE}:${SIZE}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
  { maxBuffer: 1 << 28 },
);
const px = SIZE * SIZE;
const frames = [];
for (let f = 0; f + px <= raw.length; f += px) {
  const out = Buffer.alloc(px * 4);
  for (let i = 0; i < px; i++) {
    const alpha = Math.min(1, Math.max(0, (LIGHT - raw[f + i]) / (LIGHT - DARK)));
    out.set([...INK, Math.round(alpha * 255)], i * 4);
  }
  frames.push(await sharp(out, { raw: { width: SIZE, height: SIZE, channels: 4 } }).png({ compressionLevel: 1 }).toBuffer());
}
await sharp(frames, { join: { animated: true } })
  .webp({ quality: 80, alphaQuality: 90, effort: 4, loop: 0, delay: frames.map(() => 33) })
  .toFile(`${dir}logo-card.webp`);
await sharp(frames.at(-1)).webp({ quality: 90 }).toFile(`${dir}logo-card-still.webp`);
console.log(frames.length, 'frames');
