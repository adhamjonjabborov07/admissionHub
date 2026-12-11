import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const campusMediaRoot = path.resolve(process.cwd(), 'media', 'campus');
export const campusWidths = [480, 960, 1600] as const;
export const campusFormats = ['avif', 'webp'] as const;
export const campusKeyPattern = /^[a-z0-9-]+\/[a-f0-9]{16}$/;

export function campusMediaFile(assetKey: string, variant: string) {
  if (!campusKeyPattern.test(assetKey) || !/^(480|960|1600)\.(avif|webp)$/.test(variant)) return null;
  return path.join(campusMediaRoot, assetKey, variant);
}

export async function readCampusVariant(assetKey: string, variant: string) {
  const file = campusMediaFile(assetKey, variant);
  return file ? readFile(file).catch(() => null) : null;
}

export async function readLegacyCampusPhoto(source: string) {
  if (!/^\/media\/universities\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/i.test(source)) return null;
  return readFile(path.join(process.cwd(), 'public', source.slice(1))).catch(() => null);
}

export async function createCampusVariants(input: Buffer, assetKey: string, minWidth = 1600) {
  if (!campusKeyPattern.test(assetKey)) throw new Error('Invalid campus asset key');
  const image = sharp(input, { limitInputPixels: 65_000_000 });
  const { width, height, orientation } = await image.metadata();
  const turned = (orientation ?? 1) >= 5;
  const actualWidth = turned ? height : width;
  const actualHeight = turned ? width : height;
  if (!actualWidth || !actualHeight || actualWidth < minWidth || actualWidth / actualHeight < 0.65 ||
      actualWidth / actualHeight > 3.5) throw new Error('Campus image dimensions do not meet the photo requirements');
  const directory = path.join(campusMediaRoot, assetKey);
  await mkdir(directory, { recursive: true });
  for (const width of campusWidths) {
    const resized = image.clone().rotate().resize({ width, withoutEnlargement: true });
    for (const format of campusFormats) {
      let quality = width === 480 ? 64 : 77;
      for (;;) {
        const output = await (format === 'webp' ? resized.clone().webp({ quality, effort: 4 }) :
          resized.clone().avif({ quality: Math.round(quality * 0.73), effort: 2 })).toBuffer();
        if (width !== 480 || output.length < 20_000) {
          await writeFile(path.join(directory, `${width}.${format}`), output);
          break;
        }
        quality -= 9;
        if (quality < 9) throw new Error('Campus thumbnail exceeds 20 KB');
      }
    }
  }
  const blur = await image.clone().rotate().resize({ width: 24 }).webp({ quality: 35 }).toBuffer();
  return {
    width: Math.min(1600, actualWidth),
    height: Math.round(actualHeight * Math.min(1600, actualWidth) / actualWidth),
    blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
  };
}
