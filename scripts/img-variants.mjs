// Makes smaller copies of every photo so phones download only what they need (owner, Dec 2026: images must load super fast).
// Run: node scripts/img-variants.mjs  → writes name-w480.webp / name-w960.webp next to each picture and src/data/img-variants.json.
import sharp from 'sharp';
import { readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PUB = 'public';
const DIRS = ['photos', 'renders', 'brand'];
const STEPS = [480, 960];
const manifest = {};
for (const dir of DIRS) {
  for (const f of readdirSync(join(PUB, dir)).sort()) {
    if (!/\.(webp|png|jpe?g)$/i.test(f) || /-w\d+\.webp$/.test(f)) continue;
    const src = join(PUB, dir, f);
    const { width } = await sharp(src).metadata();
    if (!width || width <= 560) continue;
    const base = f.replace(/\.(webp|png|jpe?g)$/i, '');
    const widths = [];
    for (const w of STEPS) {
      if (width < w * 1.15) continue;
      const out = join(PUB, dir, `${base}-w${w}.webp`);
      if (!existsSync(out)) await sharp(src).resize({ width: w }).webp({ quality: 74, effort: 6, smartSubsample: true }).toFile(out);
      widths.push(w);
    }
    if (widths.length) manifest[`/${dir}/${f}`] = [...widths, width];
  }
}
writeFileSync('src/data/img-variants.json', JSON.stringify(manifest) + '\n');
console.log(Object.keys(manifest).length, 'pictures have smaller copies');
