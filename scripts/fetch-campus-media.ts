import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { openLicense, type CampusMediaEvidence } from '../lib/campus-media-evidence';
import { createCampusVariants } from '../lib/campus-media-files';
import { syncCollectedMedia } from './import-campus-media';

type University = { slug: string; nameEn: string; nameUz: string; nameRu: string; city: string; media?: Array<{ kind: string; approved: boolean; sourceUrl: string }> };
type ImageInfo = {
  url: string; descriptionurl: string; width: number; height: number; sha1: string; size: number;
  extmetadata?: Record<string, { value: string }>;
};
type CommonsFile = { title: string; imageinfo?: ImageInfo[] };
type Candidate = CampusMediaEvidence & {
  assetKey: string; imageUrl: string; retrievedAt: string; altTextEn: string; altTextUz: string; altTextRu: string;
  caption: string; width: number; height: number; blurDataURL: string; hash: string; approved: false;
};
type SearchResult = { candidate: Omit<Candidate, 'width' | 'height' | 'blurDataURL' | 'hash'>; type: string; score: number };

const universityDirectory = path.resolve('data', 'universities');
const manifestDirectory = path.resolve('data', 'campus-media');
const agent = 'UniPathCampusMedia/1.0 (https://unipath.uz; campus campus-photo licensing audit)';
const cap = 24 * 1024 * 1024;
const target = Number(process.env.MEDIA_TARGET || '3');
const limit = Number(process.env.MEDIA_LIMIT || '116');
const requested = new Set(process.argv.slice(2));
const excluded = /\b(?:map|logo|emblem|coat of arms|crest|seal|signature|diagram|portrait|headshot|screenshot|flag|ticket|poster|diploma|stamp|meme|student group|selfie|scanned|scanner|trophy|press conference|podiumsdiskussion|speaking|sculpture|mural|plaque|high school)\b/i;
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function plain(value = '') {
  return value.replace(/<[^>]*>/g, ' ').replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => {
    const point = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code);
    return point <= 0x10ffff ? String.fromCodePoint(point) : '';
  }).replace(/&(?:amp|quot|nbsp|lt|gt|apos);/g, (entity) => ({
    '&amp;': '&', '&quot;': '"', '&nbsp;': ' ', '&lt;': '<', '&gt;': '>', '&apos;': "'",
  })[entity] ?? entity).replace(/\s+/g, ' ').trim();
}

async function request(url: URL) {
  for (let attempt = 0; attempt < 3; attempt++) {
    await pause(attempt ? 2000 * attempt : 400);
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { 'User-Agent': agent } });
    if (response.ok) return response;
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      const seconds = retryAfter && Number.isFinite(Number(retryAfter)) ? Number(retryAfter) : 20;
      await response.body?.cancel();
      if (seconds > 60 || attempt === 2) throw new Error('Commons rate limit reached. Resume the collection later.');
      await pause(Math.max(5, seconds) * 1000);
    } else {
      await response.body?.cancel();
      if (response.status < 500 || attempt === 2) throw new Error(`Commons returned HTTP ${response.status}`);
    }
  }
  throw new Error('Commons request could not be completed');
}

async function search(query: string) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: query, gsrnamespace: '6', gsrlimit: '24',
    prop: 'imageinfo', iiprop: 'url|size|sha1|extmetadata', iiextmetadatafilter:
      'Artist|LicenseShortName|LicenseUrl|Restrictions|UsageTerms|Attribution|AttributionRequired|ObjectName|ImageDescription',
    format: 'json', formatversion: '2', maxlag: '5', iilimit: '1',
  }).toString();
  const json = await (await request(url)).json();
  if (json.error) throw new Error(`Commons API: ${json.error.code}`);
  return (json.query?.pages ?? []) as CommonsFile[];
}

function classify(name: string) {
  if (/\b(?:aerial|bird.s.eye|drone|overhead)\b/i.test(name)) return 'aerial';
  if (/\b(?:library|biblioth[eè]que|bibliothek)\b/i.test(name)) return 'library';
  if (/\b(?:quadrangle|quad|courtyard|garden|grounds|plaza)\b/i.test(name)) return 'grounds';
  if (/\b(?:building|entrance|facade|façade|hall|gate|exterior|tower|main)\b/i.test(name)) return 'building';
  return 'campus';
}

function mapResult(file: CommonsFile, university: University, category: boolean): SearchResult | null {
  const info = file.imageinfo?.[0];
  if (!info || info.width < 1600 || info.size > cap || info.width / info.height > 3.5 ||
      !/\.(?:jpe?g|png|webp)$/i.test(new URL(info.url).pathname) ||
      new URL(info.url).hostname !== 'upload.wikimedia.org' ||
      new URL(info.descriptionurl).hostname !== 'commons.wikimedia.org') return null;
  const meta = info.extmetadata ?? {};
  const title = plain(meta.ObjectName?.value) || file.title.replace(/^File:/, '').replace(/\.(jpe?g|png|webp)$/i, '');
  const description = plain(meta.ImageDescription?.value);
  if (excluded.test(file.title + ' ' + title) || (meta.Restrictions?.value ?? '').trim() ||
      /non[ -]?free|non[ -]?commercial|fair use|no[ -]?derivatives/i.test(meta.UsageTerms?.value ?? '')) return null;
  const type = classify(file.title + ' ' + title);
  const signal = type !== 'campus' || /campus|university|college|institute|universit|universidad|universität|üniversite/i.test(file.title + ' ' + title);
  if (!signal) return null;
  const licenseUrl = (meta.LicenseUrl?.value ?? '').replace(/^http:/, 'https:');
  const license = openLicense(meta.LicenseShortName?.value?.trim() ?? '', licenseUrl);
  const authorCredit = plain(meta.Attribution?.value) || plain(meta.Artist?.value);
  if (!license || !authorCredit || /^(unknown|anonymous|own work)$/i.test(authorCredit)) return null;
  const hash = createHash('sha256').update(info.sha1 || info.url).digest('hex').slice(0, 16);
  const campusTerms = type === 'campus' ? ['Campus photograph', 'Kampus surati', 'Фотография кампуса'] :
    type === 'aerial' ? ['Aerial campus view', 'Kampusning yuqoridan ko‘rinishi', 'Кампус с высоты'] :
      type === 'library' ? ['Campus library', 'Kampus kutubxonasi', 'Библиотека кампуса'] :
        type === 'grounds' ? ['Campus grounds', 'Kampus hududi', 'Территория кампуса'] :
          ['Campus building', 'Kampus binosi', 'Здание кампуса'];
  const [en, uz, ru] = campusTerms;
  return {
    type, score: (category ? 12 : 0) + (type === 'campus' ? 0 : 5) +
      (description.toLowerCase().includes(university.nameEn.toLowerCase()) ? 5 : 0) + Math.min(6, info.width / 1000),
    candidate: {
      assetKey: `${university.slug}/${hash}`, title, sourceUrl: info.descriptionurl,
      imageUrl: info.url, authorCredit, licenseName: license.name, licenseUrl,
      attributionRequired: license.attributionRequired, retrievedAt: new Date().toISOString().slice(0, 10),
      altTextEn: `${en} — ${university.nameEn}`, altTextUz: `${uz} — ${university.nameUz}`,
      altTextRu: `${ru} — ${university.nameRu}`, caption: title, approved: false,
    },
  };
}

async function hashImage(input: Buffer) {
  const pixels = await sharp(input, { limitInputPixels: 65_000_000 }).rotate()
    .resize(9, 8, { fit: 'fill' }).grayscale().raw().toBuffer();
  return Array.from({ length: 64 }, (_, index) => {
    const offset = index + Math.floor(index / 8);
    return pixels[offset] > pixels[offset + 1] ? '1' : '0';
  }).join('');
}

async function readCandidateFile(slug: string): Promise<Candidate[]> {
  try { return JSON.parse(await readFile(path.join(manifestDirectory, slug + '.json'), 'utf8')); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function main() {
  if (!Number.isInteger(target) || target < 1 || target > 6 || !Number.isInteger(limit) || limit < 1) {
    throw new Error('MEDIA_TARGET must be between 1 and 6. MEDIA_LIMIT must be positive.');
  }
  await mkdir(manifestDirectory, { recursive: true });
  const universities: University[] = await Promise.all((await readdir(universityDirectory))
    .filter((file) => file.endsWith('.json')).map(async (file) => JSON.parse(await readFile(path.join(universityDirectory, file), 'utf8'))));
  const approved = (university: University) => university.media?.filter((item) => item.approved && item.kind === 'PHOTO').length ?? 0;
  const selected = universities.filter((university) => !requested.size || requested.has(university.slug))
    .sort((a, b) => approved(a) - approved(b) || a.slug.localeCompare(b.slug)).slice(0, limit);
  const progress = new Map<string, string>();
  const saveProgress = async () => {
    const rows = await Promise.all(universities.map(async (university) =>
      `| ${university.slug} | ${approved(university)} | ${(await readCandidateFile(university.slug)).length} | ${progress.get(university.slug) ?? '—'} |`));
    await writeFile('MEDIA_PROGRESS.md', [
      '# Campus photo collection', '', 'Candidates stay private pending review. Existing approved seed photos are counted separately.',
      '', '| University | Approved seed photos | Downloaded candidates | Latest run |', '|---|---:|---:|---|', ...rows, '',
    ].join('\n'));
  };
  for (const university of selected) {
    const manifest = await readCandidateFile(university.slug);
    const missing = target - approved(university) - manifest.length;
    if (missing <= 0) continue;
    try {
      const name = university.nameEn.replace(/\s*\([^)]*\)/g, '').replace(/"/g, '').trim();
      const legacy = new Set(university.media?.map((item) => item.sourceUrl) ?? []);
      const names = [name, university.nameUz !== name ? university.nameUz : '', university.city].filter(Boolean);
      const category = requested.size === 1 && process.env.MEDIA_COMMONS_CATEGORY
        ? process.env.MEDIA_COMMONS_CATEGORY.replace(/"/g, '')
        : university.slug === 'lse' ? 'Old Building, London School of Economics' : name;
      const searches = [`incategory:"${category}" filetype:bitmap`, `"${names[0]}" campus filetype:bitmap`,
        ...names.slice(1).map((alternate) => `"${alternate.replace(/"/g, '')}" "${name}" filetype:bitmap`)];
      const inventory = new Map<string, SearchResult>();
      for (const [index, query] of Array.from(searches.entries())) {
        for (const result of await search(query)) {
          const mapped = mapResult(result, university, index === 0);
          if (mapped && !legacy.has(mapped.candidate.sourceUrl) && !inventory.has(mapped.candidate.assetKey)) {
            inventory.set(mapped.candidate.assetKey, mapped);
          }
        }
        if (inventory.size >= missing * 3 && index > 0) break;
      }
      const kinds = new Set<string>();
      const pool = Array.from(inventory.values()).filter(({ candidate }) => !manifest.some((item) => item.assetKey === candidate.assetKey));
      const wanted = manifest.length + missing;
      while (manifest.length < wanted && pool.length) {
        pool.sort((a, b) => (b.score - (kinds.has(b.type) ? 9 : 0)) - (a.score - (kinds.has(a.type) ? 9 : 0)));
        const { candidate, type } = pool.shift()!;
        try {
          const response = await request(new URL(candidate.imageUrl));
          if (Number(response.headers.get('content-length')) > cap) { await response.body?.cancel(); continue; }
          const input = Buffer.from(await response.arrayBuffer());
          if (input.length > cap) continue;
          const hash = await hashImage(input);
          if (manifest.some((item) => Array.from(hash).filter((bit, index) => item.hash[index] !== bit).length <= 5)) continue;
          const metadata = await createCampusVariants(input, candidate.assetKey);
          manifest.push({ ...candidate, ...metadata, hash });
          kinds.add(type);
          const file = path.join(manifestDirectory, university.slug + '.json');
          const temporary = `${file}.${process.pid}.tmp`;
          await writeFile(temporary, JSON.stringify(manifest, null, 2) + '\n');
          await rename(temporary, file);
        } catch (error) {
          if (/rate limit/i.test(String(error))) throw error;
          console.warn(university.slug, candidate.title, String(error).slice(0, 160));
        }
      }
      progress.set(university.slug, manifest.length >= wanted ? 'Candidates collected' : 'Fewer candidates met source and size criteria');
      console.log(university.slug, manifest.length, 'candidates');
    } catch (error) {
      progress.set(university.slug, String(error).replace(/\|/g, '/'));
      console.warn(university.slug, String(error));
      if (/rate limit/i.test(String(error))) { await saveProgress(); throw error; }
    }
    await saveProgress();
  }
  await saveProgress();
}

main().then(() => process.env.MEDIA_FETCH_ONLY === '1' ? undefined : syncCollectedMedia())
  .catch((error) => { console.error(error); process.exitCode = 1; });
