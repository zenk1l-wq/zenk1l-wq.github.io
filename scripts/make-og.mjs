// Generates public/og.png (1200x630 share card) with sharp.
// Run: node scripts/make-og.mjs   (re-run after changing name/role)
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const p = JSON.parse(readFileSync(new URL('src/data/profile.json', root), 'utf8'))[0];
// Pango can't read WOFF, so unpack fontsource's WOFF 1.0 files into plain TTF in a temp folder.
function woffToTtf(buf) {
  const numTables = buf.readUInt16BE(12);
  const flavor = buf.readUInt32BE(4);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const o = 44 + i * 20;
    const t = { tag: buf.readUInt32BE(o), offset: buf.readUInt32BE(o + 4), compLength: buf.readUInt32BE(o + 8), origLength: buf.readUInt32BE(o + 12), checksum: buf.readUInt32BE(o + 16) };
    const raw = buf.subarray(t.offset, t.offset + t.compLength);
    t.data = t.compLength < t.origLength ? inflateSync(raw) : raw;
    tables.push(t);
  }
  let entrySelector = 0; while ((1 << (entrySelector + 1)) <= numTables) entrySelector++;
  const searchRange = (1 << entrySelector) * 16;
  const header = Buffer.alloc(12 + numTables * 16);
  header.writeUInt32BE(flavor, 0); header.writeUInt16BE(numTables, 4); header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8); header.writeUInt16BE(numTables * 16 - searchRange, 10);
  let offset = header.length; const chunks = [header];
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    header.writeUInt32BE(t.tag, o); header.writeUInt32BE(t.checksum, o + 4); header.writeUInt32BE(offset, o + 8); header.writeUInt32BE(t.origLength, o + 12);
    const pad = (4 - (t.data.length % 4)) % 4;
    chunks.push(t.data, Buffer.alloc(pad)); offset += t.data.length + pad;
  });
  return Buffer.concat(chunks);
}
const fontDir = join(tmpdir(), 'portfolio-og-fonts'); mkdirSync(fontDir, { recursive: true });
const font = (pkg, w) => {
  const src = fileURLToPath(new URL(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff`, root));
  const out = join(fontDir, `${pkg}-${w}.ttf`);
  writeFileSync(out, woffToTtf(readFileSync(src)));
  return out;
};
const mono500 = font('ibm-plex-mono', 500);
const sans400 = font('ibm-plex-sans', 400);
const mono400 = font('ibm-plex-mono', 400);

const W = 1200, H = 630;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Background: space, sun glow, a few orbit rings and stars (pure SVG, no text).
let stars = '';
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 160; i++) {
  const r = 0.5 + rnd() * 1.1;
  stars += `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * H).toFixed(1)}" r="${r.toFixed(2)}" fill="rgb(214,226,246)" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
}
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="sun" cx="900" cy="300" r="420" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFF2CC" stop-opacity="1"/>
      <stop offset=".03" stop-color="#FFF2CC" stop-opacity=".55"/>
      <stop offset=".18" stop-color="#FFD68C" stop-opacity=".10"/>
      <stop offset="1" stop-color="#05070D" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#05070D"/>
  ${stars}
  <rect width="100%" height="100%" fill="url(#sun)"/>
  <g fill="none" stroke="rgb(196,215,242)" stroke-opacity=".22" transform="rotate(-18 900 300)">
    <ellipse cx="900" cy="300" rx="120" ry="44"/>
    <ellipse cx="900" cy="300" rx="210" ry="78"/>
    <ellipse cx="900" cy="300" rx="320" ry="118"/>
  </g>
  <circle cx="1020" cy="300" r="7" fill="#8EF0CF" transform="rotate(-18 900 300)"/>
  <circle cx="690" cy="300" r="5" fill="#DCD3FF" transform="rotate(-18 900 300)"/>
  <circle cx="1220" cy="300" r="9" fill="#F2A27A" transform="rotate(-18 900 300)"/>
  <rect x="0" y="0" width="760" height="630" fill="url(#veil)" opacity="0"/>
</svg>`;

const text = async (markup, fontfile, family, width, dpi = 72) =>
  sharp({ text: { text: markup, fontfile, font: family, rgba: true, width, dpi } }).png().toBuffer();

const [first, ...rest] = p.name.split(' ');
const layers = [
  { input: await text(`<span foreground="#7E78A3" letter_spacing="1800">${esc(p.location.toUpperCase())}  ·  ${esc(new URL(p.github).pathname.slice(1))}.github.io</span>`, mono400, 'IBM Plex Mono 18', 900), left: 72, top: 92 },
  { input: await text(`<span foreground="#DCD3FF" letter_spacing="-4600">${esc(first)}</span>`, mono500, 'IBM Plex Mono Medium, 104', 900), left: 66, top: 150 },
  { input: await text(`<span foreground="#8EF0CF" letter_spacing="-4600">${esc(rest.join(' '))}</span>`, mono500, 'IBM Plex Mono Medium, 104', 900), left: 66, top: 262 },
  { input: await text(`<span foreground="#DCD3FF">${esc(p.role)}</span>`, sans400, 'IBM Plex Sans 30', 900), left: 72, top: 410 },
  { input: await text(`<span foreground="#A9A4C7">${esc(p.pitch)}</span>`, sans400, 'IBM Plex Sans 24', 620), left: 72, top: 462 },
];

await sharp(Buffer.from(bg)).composite(layers).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL('public/og.png', root)));
console.log('wrote public/og.png');
