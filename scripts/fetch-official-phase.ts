import fs from 'node:fs';
import path from 'node:path';

interface TargetSite {
  slug: string;
  urls: string[];
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchText(url: string): Promise<{ url: string; finalUrl: string; status: number | string; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    const html = res.ok ? await res.text() : '';
    const text = stripHtml(html).slice(0, 12000);
    return { url, finalUrl: res.url || url, status: res.status, text };
  } catch (err) {
    return { url, finalUrl: url, status: (err as Error).message, text: '' };
  } finally {
    clearTimeout(timer);
  }
}

export async function runFetchBatch(targets: TargetSite[], outFile: string) {
  const results: Record<string, Array<{ url: string; finalUrl: string; status: number | string; text: string }>> = {};
  const CONCURRENCY = 6;
  let idx = 0;

  async function worker() {
    while (idx < targets.length) {
      const item = targets[idx++];
      const pages = [];
      for (const u of item.urls) {
        pages.push(await fetchText(u));
      }
      results[item.slug] = pages;
      const okCount = pages.filter((p) => typeof p.status === 'number' && p.status >= 200 && p.status < 400).length;
      console.log(`[${item.slug}] ${okCount}/${pages.length} pages fetched`);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(results, null, 2));
  console.log(`Saved batch output to ${outFile}`);
}

if (require.main === module) {
  const phaseFile = process.argv[2];
  const outFile = process.argv[3];
  const targets = JSON.parse(fs.readFileSync(phaseFile, 'utf8')) as TargetSite[];
  runFetchBatch(targets, outFile);
}
