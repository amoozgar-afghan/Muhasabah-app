// Renders the app icons from the Muhasabah star + crescent motif.
// Usage: node scripts/make-icons.mjs   (writes assets/source/icon.svg and assets/images/*.png)
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BG = '#0E2420';
const BRASS = '#E2B66B';
const STAR = '12,0.5 15.37,3.87 20.13,3.87 20.13,8.63 23.5,12 20.13,15.37 20.13,20.13 15.37,20.13 12,23.5 8.63,20.13 3.87,20.13 3.87,15.37 0.5,12 3.87,8.63 3.87,3.87 8.63,3.87';

/** scale: px per star unit (star is 23 units wide). bg: background fill or null for transparent. */
function svg(scale, bg) {
  const o = 512 - 12 * scale;
  const R = 5.4 * scale; // crescent disc radius, inside the star body
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
${bg ? `  <rect width="1024" height="1024" fill="${bg}"/>\n` : ''}  <g transform="translate(${o} ${o}) scale(${scale})">
    <polygon fill="${BRASS}" points="${STAR}"/>
  </g>
  <circle cx="512" cy="512" r="${R}" fill="${BG}"/>
  <circle cx="${512 + R * 0.38}" cy="${512 - R * 0.08}" r="${R * 0.82}" fill="${BRASS}"/>
</svg>
`;
}

const out = join(root, 'assets/images');
mkdirSync(out, { recursive: true });
mkdirSync(join(root, 'assets/source'), { recursive: true });

const full = svg(30, BG); // star ~690px wide
writeFileSync(join(root, 'assets/source/icon.svg'), full);

const targets = {
  'icon.png': full,
  // Android adaptive foreground: transparent, star inside the 66% safe zone (676px).
  'adaptive-icon.png': svg(24, null),
  // Splash: transparent, shown on #0E2420 by expo-splash-screen.
  'splash-icon.png': svg(36, null),
};
for (const [name, s] of Object.entries(targets)) {
  const png = new Resvg(s, { fitTo: { mode: 'width', value: 1024 } }).render().asPng();
  writeFileSync(join(out, name), png);
  console.log('wrote assets/images/' + name);
}
