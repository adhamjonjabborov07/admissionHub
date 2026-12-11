import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createCampusThumbnail } from '../lib/media-thumbnail';

const DATA_DIR = path.join(process.cwd(), 'data', 'universities');
const MEDIA_ROOT = path.join(process.cwd(), 'public', 'media', 'universities');
const USER_AGENT = 'UniPath-DataEnricher/1.0 (+https://unipath.uz)';

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function stripHtml(raw: string): string {
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeSafeLicense(rawLicense: string, rawUrl: string): { name: string; url: string } | null {
  const lic = stripHtml(rawLicense);
  const lower = lic.toLowerCase();
  if (lower.includes('cc0') || lower.includes('public domain') || lower === 'pd') {
    return {
      name: lower.includes('cc0') ? 'CC0 1.0' : 'Public Domain',
      url: rawUrl || 'https://creativecommons.org/publicdomain/zero/1.0/',
    };
  }
  if (/cc[\s-]*by[\s-]*sa/i.test(lic)) {
    return {
      name: lic.slice(0, 60),
      url: rawUrl || 'https://creativecommons.org/licenses/by-sa/4.0/',
    };
  }
  if (/cc[\s-]*by/i.test(lic) && !/nc|nd/i.test(lower)) {
    return {
      name: lic.slice(0, 60),
      url: rawUrl || 'https://creativecommons.org/licenses/by/4.0/',
    };
  }
  return null;
}

async function geocodeUniversity(nameEn: string, city: string, country: string) {
  const queries = [`${nameEn}, ${city}, ${country}`, `${city}, ${country}`];
  for (const q of queries) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) continue;
      const arr = (await res.json()) as Array<{
        lat?: string;
        lon?: string;
        display_name?: string;
      }>;
      if (arr.length > 0 && arr[0].lat && arr[0].lon) {
        return {
          latitude: Number(Number(arr[0].lat).toFixed(6)),
          longitude: Number(Number(arr[0].lon).toFixed(6)),
          address: arr[0].display_name ? arr[0].display_name.slice(0, 260) : null,
          sourceUrl: 'https://www.openstreetmap.org/',
        };
      }
    } catch {
      // retry fallback query
    }
    await sleep(1050);
  }
  return null;
}

async function fetchCommonsPhoto(slug: string, nameEn: string, city: string) {
  try {
    const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch=${encodeURIComponent(`${nameEn} ${city}`)}&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1280&format=json`;
    const res = await fetch(searchUrl, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              mime?: string;
              descriptionurl?: string;
              extmetadata?: Record<string, { value?: string }>;
            }>;
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages ?? {});
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (!info.mime || !['image/jpeg', 'image/png', 'image/webp'].includes(info.mime)) {
        continue;
      }
      const meta = info.extmetadata ?? {};
      const licenseShort = meta.LicenseShortName?.value ?? '';
      const licenseUrl = stripHtml(meta.LicenseUrl?.value ?? '');
      const normalized = normalizeSafeLicense(licenseShort, licenseUrl);
      if (!normalized) continue;

      const artist = stripHtml(meta.Artist?.value ?? '') || 'Wikimedia Commons contributor';
      const downloadUrl = info.thumburl || info.url;
      if (!downloadUrl) continue;

      const imgRes = await fetch(downloadUrl, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(15000),
      });
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.byteLength < 8000) continue;

      const outDir = path.join(MEDIA_ROOT, slug);
      fs.mkdirSync(outDir, { recursive: true });

      const fullFile = 'campus-1-full.webp';
      const cardFile = 'campus-1-card.webp';
      const thumbFile = 'campus-1-thumb.webp';

      await sharp(buf).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(outDir, fullFile));
      await sharp(buf).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(outDir, cardFile));
      fs.writeFileSync(path.join(outDir, thumbFile), await createCampusThumbnail(buf));

      return {
        kind: 'PHOTO' as const,
        storagePath: `/media/universities/${slug}/${fullFile}`,
        cardPath: `/media/universities/${slug}/${cardFile}`,
        thumbPath: `/media/universities/${slug}/${thumbFile}`,
        embedUrl: null,
        altTextUz: `${nameEn} kampusi ko'rinishi`,
        altTextRu: `Кампус ${nameEn}`,
        altTextEn: `${nameEn} campus view`,
        caption: stripHtml(meta.ImageDescription?.value ?? '').slice(0, 220) || `${nameEn}, ${city}`,
        sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || '')}`,
        licenseName: normalized.name,
        licenseUrl: normalized.url,
        authorCredit: artist.slice(0, 140),
        retrievedAt: '2026-12-02T00:00:00.000Z',
        approved: true,
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function main() {
  const limit = Number(process.argv[2] || '116');
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort().slice(0, limit);
  let geoAdded = 0;
  let photoAdded = 0;

  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    let changed = false;

    if (!json.location || json.location.latitude == null || json.location.longitude == null) {
      const geo = await geocodeUniversity(json.nameEn, json.city, json.country);
      if (geo) {
        json.location = {
          address: json.location?.address ?? geo.address,
          city: json.city,
          country: json.country,
          latitude: geo.latitude,
          longitude: geo.longitude,
          nearestAirport: json.location?.nearestAirport ?? null,
          gettingThereNotes: json.location?.gettingThereNotes ?? null,
          campusType: json.location?.campusType ?? null,
          sourceUrl: json.website,
          retrievedAt: '2026-12-02T00:00:00.000Z',
        };
        geoAdded++;
        changed = true;
      }
      await sleep(1050);
    }

    if (!Array.isArray(json.media) || json.media.length === 0) {
      const photo = await fetchCommonsPhoto(json.slug, json.nameEn, json.city);
      if (photo) {
        json.media = [photo];
        photoAdded++;
        changed = true;
      }
      await sleep(250);
    }

    if (changed) {
      fs.writeFileSync(filePath, JSON.stringify(json, null, 2) + '\n', 'utf8');
      console.log(`Updated ${json.slug} (geo=${Boolean(json.location?.latitude)}, media=${json.media?.length ?? 0})`);
    }
  }

  console.log(`Done! Added geo to ${geoAdded} universities, licensed photos to ${photoAdded} universities.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
