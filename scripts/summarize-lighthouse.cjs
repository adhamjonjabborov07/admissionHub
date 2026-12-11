const fs = require('node:fs');
const path = require('node:path');
const reports = process.argv[2] || '.lighthouseci';
const rows = fs.readdirSync(reports).filter((name) => /^lhr-.*\.json$/.test(name)).map((name) => {
  const { audits, categories, requestedUrl } = JSON.parse(fs.readFileSync(path.join(reports, name)));
  return {
    route: new URL(requestedUrl).pathname,
    lcp: Math.round(audits['largest-contentful-paint'].numericValue),
    cls: Number(audits['cumulative-layout-shift'].numericValue.toFixed(3)),
    ttfb: Math.round(audits['server-response-time'].numericValue || 0),
    scripts: audits['resource-summary'].details.items.find((item) => item.resourceType === 'script').transferSize,
    performance: Math.round(categories.performance.score * 100),
    accessibility: Math.round(categories.accessibility.score * 100),
    seo: Math.round(categories.seo.score * 100),
    inp: null,
  };
});
process.stdout.write(JSON.stringify(rows, null, 2) + '\n');
