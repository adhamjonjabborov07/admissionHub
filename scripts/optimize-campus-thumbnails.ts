import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createCampusThumbnail, THUMBNAIL_LIMIT } from '../lib/media-thumbnail';

async function main() {
  const root = path.join(process.cwd(), 'public', 'media', 'universities');
  let changed = 0;
  for (const directory of await readdir(root, { withFileTypes: true })) {
    if (!directory.isDirectory()) continue;
    const folder = path.join(root, directory.name);
    const files = await readdir(folder);
    for (const file of files.filter((name) => name.endsWith('-thumb.webp'))) {
      const thumbnail = path.join(folder, file);
      const current = await readFile(thumbnail);
      if (current.length < THUMBNAIL_LIMIT) continue;
      const full = file.replace(/-thumb\.webp$/, '-full.webp');
      const input = files.includes(full) ? await readFile(path.join(folder, full)) : current;
      await writeFile(thumbnail, await createCampusThumbnail(input));
      changed++;
    }
  }
  console.log(`Optimized ${changed} campus thumbnails below ${THUMBNAIL_LIMIT} bytes.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
