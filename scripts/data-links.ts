import fs from 'node:fs';
import path from 'node:path';
import { summerPrograms } from '../lib/summer-programs';

const DATA_DIR = path.join(process.cwd(), 'data', 'universities');
const CONCURRENCY = 8;
const TIMEOUT_MS = 10000;

interface UrlCheck {
  slug: string;
  field: string;
  url: string;
}

async function checkUrl(url: string): Promise<{ ok: boolean; status: number | string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'UniPath-LinkChecker/1.0 (+https://unipath.uz)' },
    });
    if (res.status >= 400) {
      res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': 'UniPath-LinkChecker/1.0 (+https://unipath.uz)' },
      });
    }
    // 200-399 or 403 (some university WAFs block automated user agents but URL is valid) -> report status clearly
    return { ok: res.status >= 200 && res.status < 400, status: res.status };
  } catch (err) {
    return { ok: false, status: (err as Error).name === 'AbortError' ? 'TIMEOUT' : (err as Error).message };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(`Missing ${DATA_DIR}`);
  }

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
  const uniqueChecks = new Map<string, UrlCheck[]>();

  const register = (slug: string, field: string, url?: string | null) => {
    if (!url || !url.startsWith('http')) return;
    const list = uniqueChecks.get(url) ?? [];
    list.push({ slug, field, url });
    uniqueChecks.set(url, list);
  };

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    register(data.slug, 'sourceUrl', data.sourceUrl);
    register(data.slug, 'website', data.website);
    register(data.slug, 'rankingSourceUrl', data.rankingSourceUrl);
    register(data.slug, 'requirement.sourceUrl', data.requirement?.sourceUrl);
    register(data.slug, 'officialInfo.sourceUrl', data.officialInfo?.sourceUrl);
    register(data.slug, 'officialInfo.internationalOfficeUrl', data.officialInfo?.internationalOfficeUrl);
    for (const deadline of data.deadlines ?? []) {
      register(data.slug, `deadline.${deadline.roundName}`, deadline.sourceUrl);
    }
    for (const award of data.scholarships ?? []) register(data.slug, `scholarship.${award.name}`, award.sourceUrl);
    for (const [k, v] of Object.entries(data.fieldGroupsMeta ?? {})) {
      register(data.slug, `fieldGroupsMeta.${k}`, (v as { sourceUrl?: string }).sourceUrl);
    }
    for (const r of data.scoreRules ?? []) {
      register(data.slug, `scoreRule.${r.criterion}`, r.sourceUrl);
    }
    for (const p of data.programs ?? []) {
      register(data.slug, `program.${p.name}`, p.programUrl);
    }
  }

  for (const program of summerPrograms) {
    register(program.universitySlug, `summer.${program.id}`, program.url);
    register(program.universitySlug, `summer.${program.id}.eligibility`, program.eligibilityUrl);
    register(program.universitySlug, `summer.${program.id}.deadline`, program.deadlineUrl);
  }

  const urls = Array.from(uniqueChecks.keys());
  console.log(`Checking ${urls.length} unique URLs across ${files.length} universities...`);

  const broken: Array<{ url: string; status: number | string; refs: UrlCheck[] }> = [];
  const warnings: Array<{ url: string; status: number | string; refs: UrlCheck[] }> = [];
  let okCount = 0;

  let cursor = 0;
  async function worker() {
    while (cursor < urls.length) {
      const idx = cursor++;
      const url = urls[idx];
      const res = await checkUrl(url);
      if (res.ok) {
        okCount++;
      } else if (res.status === 403 || res.status === 429) {
        warnings.push({ url, status: res.status, refs: uniqueChecks.get(url) ?? [] });
      } else {
        broken.push({ url, status: res.status, refs: uniqueChecks.get(url) ?? [] });
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  console.log(`\nLink check summary: OK=${okCount}, WAF/403/429=${warnings.length}, Broken=${broken.length}`);
  if (warnings.length > 0) {
    console.log('\n[WAF / Rate-limited URLs]:');
    for (const w of warnings) {
      console.log(`  (${w.status}) ${w.url} [${w.refs.map((r) => `${r.slug}:${r.field}`).join(', ')}]`);
    }
  }
  if (broken.length > 0) {
    console.log('\n[BROKEN URLs]:');
    for (const b of broken) {
      console.log(`  (${b.status}) ${b.url} [${b.refs.map((r) => `${r.slug}:${r.field}`).join(', ')}]`);
    }
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
