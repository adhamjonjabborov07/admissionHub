const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
const { chromium } = require('@playwright/test');

const origin = process.env.PERF_ORIGIN || 'http://localhost:3110';
const screenshots = path.join('docs', 'screenshots');
const routes = ['/', '/universities', '/universities/mit', '/calculator', '/compare', '/scholarships'];
const publicPages = [...routes, '/profile', '/welcome', '/settings', '/deadlines', '/assistant', '/majors', '/map', '/saved',
  '/essays/submit', '/methodology', '/about', '/privacy', '/content-policy', '/report-copyright',
  '/auth/login', '/auth/register', '/auth/forgot', '/design', '/universities/mit/programs/computer-science-engineering-course-6-3'];
const viewport = (width) => ({ width, height: width <= 390 ? 844 : 900 });
const slug = (route) => route === '/' ? 'home' : route.slice(1).replaceAll('/', '-');
const requested = process.argv.slice(2);
const screenshotRoutes = requested.length ? publicPages.filter((route) => requested.includes(route)) : publicPages;
const issuesPath = 'docs/motion-performance-browser-issues.json';

async function main() {
  fs.mkdirSync(screenshots, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.PERF_BROWSER || 'chrome' });
  const rows = [];
  const issues = [];
  try {
    for (const route of requested.length ? [] : routes) {
      const context = await browser.newContext({ viewport: viewport(390), serviceWorkers: 'block' });
      await context.addInitScript(() => {
        window.interactions = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.interactionId) window.interactions.push(entry.duration);
          }
        }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
      });
      const page = await context.newPage();
      const scriptResponses = new Map();
      const collectScript = (response) => {
        const url = new URL(response.url());
        if (url.origin === origin && url.pathname.startsWith('/_next/static/') && url.pathname.endsWith('.js')) {
          scriptResponses.set(url.pathname, response.body().catch(() => null));
        }
      };
      page.on('response', collectScript);
      const response = await page.goto(origin + route, { waitUntil: 'load' });
      page.off('response', collectScript);
      const scripts = await Promise.all(Array.from(scriptResponses.values()));
      const gzipJS = scripts.reduce((sum, bytes) => sum + (bytes ? gzipSync(bytes).length : 0), 0);
      const actionable = page.locator('main button:visible').first();
      if (await actionable.count()) {
        await actionable.click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(130);
      }
      const diagnostics = await page.evaluate(() => ({
        ttfb: Math.round(performance.getEntriesByType('navigation')[0]?.responseStart || 0),
        interactionSample: window.interactions.length ? Math.max(...window.interactions) : null,
      }));
      rows.push({ route, status: response.status(), gzipJS, ...diagnostics });
      await context.close();
    }
    if (!requested.length) fs.writeFileSync('docs/motion-performance-browser.json', JSON.stringify(rows, null, 2) + '\n');

    for (const width of [360, 390, 768, 1280]) {
      const context = await browser.newContext({ viewport: viewport(width), serviceWorkers: 'block', reducedMotion: 'reduce' });
      const page = await context.newPage();
      let current = '';
      page.on('pageerror', (error) => issues.push({ route: current, width, issue: error.message }));
      for (const route of screenshotRoutes) {
        current = route;
        const response = await page.goto(origin + route, { waitUntil: 'load', timeout: 20000 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (response.status() !== 200 || overflow > 2) issues.push({ route, width, status: response.status(), overflow });
        await page.screenshot({ path: path.join(screenshots, `${slug(route)}-${width}-light.png`), timeout: 15000 });
      }
      await context.close();
    }
    const dark = await browser.newContext({ colorScheme: 'dark', viewport: viewport(390), reducedMotion: 'reduce' });
    const page = await dark.newPage();
    for (const route of requested.length ? screenshotRoutes : [...routes, '/profile', '/deadlines']) {
      await page.goto(origin + route, { waitUntil: 'load' });
      await page.locator('html.dark').waitFor({ timeout: 4000 });
      await page.screenshot({ path: path.join(screenshots, `${slug(route)}-390-dark.png`) });
    }
    await dark.close();
  } finally {
    const previous = requested.length && fs.existsSync(issuesPath) ? JSON.parse(fs.readFileSync(issuesPath, 'utf8')) : [];
    const remaining = previous.filter((issue) => !requested.includes(issue.route));
    fs.writeFileSync(issuesPath, JSON.stringify([...remaining, ...issues], null, 2) + '\n');
    await browser.close();
  }
  if (issues.length) process.exitCode = 1;
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
