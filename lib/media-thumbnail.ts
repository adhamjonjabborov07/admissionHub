import sharp from 'sharp';

export const THUMBNAIL_LIMIT = 20_000;

export async function createCampusThumbnail(input: Buffer) {
  for (const [width, quality] of [[400, 68], [400, 55], [360, 48], [300, 40], [240, 35], [160, 30]]) {
    const output = await sharp(input).rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 }).toBuffer();
    if (output.length < THUMBNAIL_LIMIT) return output;
  }
  throw new Error('Campus thumbnail exceeds 20 KB');
}
