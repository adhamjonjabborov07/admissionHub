import fs from 'node:fs';
import path from 'node:path';
import { universityJsonSchema } from '../lib/university-data-schema';

const DATA_DIR = path.join(process.cwd(), 'data', 'universities');

function main() {
  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(`Missing data directory: ${DATA_DIR}`);
  }

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
  if (files.length === 0) {
    throw new Error(`No university JSON files found in ${DATA_DIR}`);
  }

  const seenSlugs = new Set<string>();
  let errors = 0;

  for (const file of files) {
    const fullPath = path.join(DATA_DIR, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch (err) {
      console.error(`[INVALID JSON] ${file}: ${(err as Error).message}`);
      errors++;
      continue;
    }

    const res = universityJsonSchema.safeParse(parsedJson);
    if (!res.success) {
      console.error(`[SCHEMA ERROR] ${file}:`);
      for (const issue of res.error.issues) {
        console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
      }
      errors++;
      continue;
    }

    const expectedSlug = file.replace(/\.json$/, '');
    if (res.data.slug !== expectedSlug) {
      console.error(`[SLUG MISMATCH] ${file} has slug="${res.data.slug}"`);
      errors++;
    }
    if (seenSlugs.has(res.data.slug)) {
      console.error(`[DUPLICATE SLUG] ${res.data.slug}`);
      errors++;
    }
    seenSlugs.add(res.data.slug);
  }

  if (errors > 0) {
    console.error(`\nData validation failed with ${errors} error(s).`);
    process.exit(1);
  }

  console.log(`Validated ${files.length} university JSON files cleanly.`);
}

main();
