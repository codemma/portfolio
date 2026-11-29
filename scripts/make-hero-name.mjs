// Draws the home page's name as shapes, from the site's own fonts:
//   node scripts/make-hero-name.mjs
// Writes src/components/hero-name.json (used by HeroName.astro). Run it again
// after changing the fonts, weight or spacing below.
// Units: 1000 = the font size. y = 0 is the top of the small letters, where
// the falling shapes land; taller letters go above it (negative y).
import { readFileSync, writeFileSync } from 'node:fs';
import { create } from 'fontkitten'; // comes with Astro

const load = (f) => create(readFileSync(`node_modules/@fontsource/${f}`));
const grotesk = load('space-grotesk/files/space-grotesk-latin-600-normal.woff');
const italic = load('xanh-mono/files/xanh-mono-latin-400-italic.woff');

const GAP = 42; // between letters
// the name starts all in italics, set closer together
const ITALIC_GAP = 56;
const ITALIC_WORD_GAP = 230;
const WORD_GAP = 180;
const KERN = { y: -30 }; // extra space before a letter
const WORDS = [
  [['e', 'italic'], ['m', 'bold'], ['m', 'bold'], ['a', 'bold']],
  [['t', 'bold'], ['y', 'italic'], ['s', 'bold'], ['k', 'bold']],
];

const glyph = (font, c) => font.glyphForCodePoint(c.codePointAt(0)).path;
const X = Math.round((glyph(grotesk, 'x').bbox.maxY / grotesk.unitsPerEm) * 1000);
const scaleOf = (font) => X / glyph(font, 'x').bbox.maxY; // same height for both fonts
const r = (n) => Math.round(n * 10) / 10;

/** the letter's shape, with its left edge at x (or centred on `centre`) */
function draw(c, font, { x, centre }) {
  const s = scaleOf(font);
  const path = glyph(font, c);
  const b = path.bbox;
  const w = (b.maxX - b.minX) * s;
  const left = centre === undefined ? x : centre - w / 2;
  const fx = (v) => left + (v - b.minX) * s;
  const fy = (v) => X - v * s;
  const letters = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' };
  const points = [];
  const d = path.commands
    .map(({ command, args }) => {
      const out = [];
      for (let i = 0; i < args.length; i += 2) {
        out.push(r(fx(args[i])), r(fy(args[i + 1])));
        points.push([fx(args[i]), fy(args[i + 1])]);
      }
      return letters[command] + out.join(' ');
    })
    .join('');
  return { d, w, top: fy(b.maxY), bottom: fy(b.minY), points };
}

const words = WORDS.map((word) => {
  let x = 0;
  let italicX = 0;
  const bumps = [];
  let top = 0;
  let bottom = X;
  let rollBottom = X; // also counting the letters they roll from
  const letters = word.map(([c, look], i) => {
    if (i) {
      x += GAP + (KERN[c] ?? 0);
      italicX += ITALIC_GAP + (KERN[c] ?? 0);
    }
    const main = draw(c, look === 'italic' ? italic : grotesk, { x });
    // the other font: what a bold letter rolls from, and all roll to on hover
    const other = draw(c, look === 'italic' ? grotesk : italic, { centre: x + main.w / 2 });
    // the part that's taller than the small letters (t and k)
    const tall = main.points.filter(([, y]) => y < -40).map(([px]) => px);
    if (tall.length) bumps.push({ x: r(Math.min(...tall)), w: r(Math.max(...tall) - Math.min(...tall)), h: r(-main.top) });
    top = Math.min(top, main.top, other.top);
    bottom = Math.max(bottom, main.bottom);
    rollBottom = Math.max(rollBottom, main.bottom, other.bottom);
    // how far the italic letter starts from its final place
    const italicW = look === 'italic' ? main.w : other.w;
    const shift = italicX - (x + (main.w - italicW) / 2);
    italicX += italicW;
    const letter = { look, d: main.d, other: other.d, x: r(x), w: r(main.w), shift: r(shift) };
    x += main.w;
    return letter;
  });
  return { width: r(x), italicWidth: r(italicX), bottom: r(bottom), rollBottom: r(rollBottom), top: r(top), bumps, letters };
});

writeFileSync('src/components/hero-name.json', JSON.stringify({ xHeight: X, wordGap: WORD_GAP, italicWordGap: ITALIC_WORD_GAP, words }, null, 1) + '\n');
console.log(X, words.map(({ letters, ...w }) => JSON.stringify(w) + letters.map((l) => ` ${l.look}:${l.w}`)).join('\n'));
