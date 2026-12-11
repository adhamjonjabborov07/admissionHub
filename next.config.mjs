import createBundleAnalyzer from '@next/bundle-analyzer';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.UNIPATH_DIST_DIR || '.next',
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'], minimumCacheTTL: 604800,
    deviceSizes: [360, 480, 640, 768, 960, 1280, 1600, 1920],
    imageSizes: [24, 32, 48, 64, 96, 160, 240],
  },
  async rewrites() {
    return { beforeFiles: [
      { source: '/media/universities/:slug/:file', destination: '/api/legacy-campus-media/:slug/:file' },
    ] };
  },
  async headers() {
    return [
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }, { key: 'Service-Worker-Allowed', value: '/' }] },
    ];
  },
};

export default createBundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })(withNextIntl(nextConfig));
