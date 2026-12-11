export const campusAssetUrl = (assetKey: string, variant: string) => `/api/campus-media/${assetKey}/${variant}`;

export const campusMediaPaths = (assetKey: string) => ({
  storagePath: campusAssetUrl(assetKey, '1600.webp'),
  cardPath: campusAssetUrl(assetKey, '960.webp'),
  thumbPath: campusAssetUrl(assetKey, '480.webp'),
});

export function campusPictureSources(assetKey: string) {
  return {
    avif: [480, 960, 1600].map((width) => `${campusAssetUrl(assetKey, `${width}.avif`)} ${width}w`).join(', '),
    webp: [480, 960, 1600].map((width) => `${campusAssetUrl(assetKey, `${width}.webp`)} ${width}w`).join(', '),
  };
}
