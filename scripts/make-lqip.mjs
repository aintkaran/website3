#!/usr/bin/env node
/* DRAFT for review (not wired into any pipeline).
   Builds public/assets/projects/lqip.json: one tiny blurred-preview JPEG per
   photo, as a data URI, keyed "<slug>/<file>" to match manifest.json.

   Run it where the exports already exist and `sharp` is installed (the
   originals pipeline, after it writes the WebP/JXL exports and manifest):
     node scripts/make-lqip.mjs [projectsDir]

   - Source: the smallest WebP export of each photo (so nothing is re-decoded
     from the originals).
   - Output: 24px wide, JPEG q40, about 0.6 KB per photo.
   - Missing or failing photo: it is skipped with a warning and left out of the
     file. The gallery then simply shows that photo without a placeholder.
   - Exit code is 0 even when photos are skipped; pass --strict to fail instead. */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const dir = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || 'public/assets/projects';
const strict = process.argv.includes('--strict');
const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'));
const out = {};
let skipped = 0;
for (const m of manifest) {
  for (const i of m.images) {
    const key = `${m.slug}/${i.file}`;
    const base = path.join(dir, m.slug, 'web', i.file);
    const src = [`${base}-600.webp`, `${base}-1200.webp`, `${base}-2400.webp`].find(existsSync);
    if (!src) { console.warn(`lqip: no WebP export for ${key}, skipped`); skipped++; continue; }
    try {
      const buf = await sharp(src).resize({ width: 24 }).jpeg({ quality: 40 }).toBuffer();
      out[key] = `data:image/jpeg;base64,${buf.toString('base64')}`;
    } catch (e) { console.warn(`lqip: ${key} failed (${e.message}), skipped`); skipped++; }
  }
}
await writeFile(path.join(dir, 'lqip.json'), JSON.stringify(out));
console.log(`lqip: ${Object.keys(out).length} previews, ${skipped} skipped`);
if (strict && skipped) process.exit(1);
