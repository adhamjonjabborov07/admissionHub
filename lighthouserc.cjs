const port = process.env.PERF_PORT || 3110;
const origin = `http://localhost:${port}`;
const paths = ['/', '/universities', '/universities/mit', '/calculator', '/compare', '/scholarships'];
const thresholds = (home) => ({
  'categories:performance': ['error', { minScore: home ? 0.95 : 0.90 }],
  ...(home && {
    'categories:accessibility': ['error', { minScore: 0.95 }],
    'categories:seo': ['error', { minScore: 0.95 }],
  }),
  'largest-contentful-paint': ['error', { maxNumericValue: home ? 1799 : 1999 }],
  'cumulative-layout-shift': ['error', { maxNumericValue: 0.049 }],
  'server-response-time': ['error', { maxNumericValue: 399 }],
  'resource-summary:script:size': ['error', { maxNumericValue: home ? 100000 : 150000 }],
});

module.exports = {
  ci: {
    collect: {
      startServerCommand: process.env.PERF_EXTERNAL_SERVER ? undefined : `npm run start -- -p ${port}`,
      startServerReadyPattern: 'Ready in',
      url: paths.map((path) => origin + path),
      numberOfRuns: Number(process.env.PERF_RUNS || 3),
      settings: {
        onlyCategories: ['performance', 'accessibility', 'seo'],
        chromeFlags: '--headless --disable-dev-shm-usage',
        throttlingMethod: 'simulate',
      },
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: '^https?://[^/]+/?$', assertions: thresholds(true) },
        { matchingUrlPattern: '^https?://[^/]+/.+', assertions: thresholds(false) },
      ],
    },
  },
};
