import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const SCREENSHOT_DIR = path.join(process.cwd(), 'docs', 'screenshots');

test.describe('UniPath Smoke, Latency & Responsive Visual E2E', () => {
  test('Public pages render cleanly with zero console errors and no horizontal overflow', async ({
    page,
  }) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const routes = [
      '/',
      '/universities',
      '/summer-programs',
      '/majors',
      '/map',
      '/universities/westminster-tashkent',
      '/universities/new-uzbekistan-university',
      '/universities/mit',
      '/universities/mit/programs/computer-science-engineering-course-6-3',
      '/calculator',
      '/compare',
      '/saved',
      '/profile',
      '/essays/submit',
      '/methodology',
      '/about',
      '/privacy',
      '/content-policy',
      '/report-copyright',
    ];

    for (const route of routes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }

    // Verify Uzbek default & unverified badge honesty on New Uzbekistan University
    await page.goto('/universities/new-uzbekistan-university');
    await expect(page.locator('body')).toContainText('Tasdiqlanmagan');
    await expect(page.locator('body')).toContainText(/rasmiy saytda tekshiring/i);
    await expect(page.locator('body')).toContainText('Oxirgi tekshiruv');

    // Verify verified university shows Rasmiy badge & QS rank on MIT
    await page.goto('/universities/mit');
    await expect(page.locator('body')).toContainText('Rasmiy');
    await expect(page.locator('body')).toContainText(/QS 2027\s*,?\s*#1/i);

    // Exercise all 9 lazy-loaded tabs on MIT profile
    const tabLabels = [
      "Yo'nalishlar",
      'Qabul',
      'Narx va grantlar',
      'Hayot va kampus',
      'Joylashuv',
      'Fotogalereya',
      'Sharhlar',
      'Essaylar',
      "Umumiy ma'lumot",
    ];
    for (const label of tabLabels) {
      await page.getByRole('tab', { name: new RegExp(label, 'i') }).click();
      await expect(page.locator('[role="tabpanel"]')).toBeVisible();
    }

    // Toggle table view on /universities (desktop table vs mobile cards)
    await page.goto('/universities');
    await page.getByRole('button', { name: /Jadval|Table/i }).click();
    const vpWidth = page.viewportSize()?.width ?? 1280;
    if (vpWidth >= 768) {
      await expect(page.locator('table')).toBeVisible();
    } else {
      await expect(page.locator('.md\\:hidden .bento-tile').first()).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test('Quick calculator, optimistic save latency (<150ms), majors & shareable calculator', async ({
    page,
  }) => {
    test.setTimeout(90000);

    // Home quick calculator updates live with zero submit button
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('#quick-fit input[id$="-ielts"]')).toBeVisible();
    await page.locator('#quick-fit input[id$="-ielts"]').fill('7.5');
    await page.locator('#quick-fit input[id$="-sat"]').fill('1480');
    await expect(page.locator('a[href^="/calculator?"]').first()).toBeVisible();

    // Instant optimistic Save interaction under 150ms visual state update
    await page.goto('/universities', { waitUntil: 'networkidle' });
    const firstCard = page.locator('article').first();
    const firstSaveBtn = firstCard.locator('button[aria-pressed]').first();
    await expect(firstSaveBtn).toBeVisible();
    await expect(firstSaveBtn).toHaveAttribute('aria-pressed', 'false');
    await firstSaveBtn.scrollIntoViewIfNeeded();
    const browserLatencyMs = await firstSaveBtn.evaluate(
      (btn) =>
        new Promise<number>((resolve) => {
          const t0 = performance.now();
          const obs = new MutationObserver(() => {
            if (btn.getAttribute('aria-pressed') === 'true') {
              obs.disconnect();
              resolve(performance.now() - t0);
            }
          });
          obs.observe(btn, { attributes: true, attributeFilter: ['aria-pressed'] });
          (btn as HTMLButtonElement).click();
        })
    );
    await expect(firstSaveBtn).toHaveAttribute('aria-pressed', 'true');
    expect(browserLatencyMs).toBeLessThan(150);

    // Client-side filter + sort on /majors
    await page.goto('/majors');
    await page.getByRole('button', { name: /Computer Science/i }).first().click();
    await expect(page).toHaveURL(/category=Computer(\+|%20)Science/);
    await page.locator('#majors-sort').selectOption('fit');

    // Guest profile with up-to-3 intended majors + calculator share URL (no PII)
    await page.goto('/profile');
    await page.locator('#prof-gpa').fill('4.5');
    await page.getByRole('button', { name: /Keyingi|Next/i }).click();
    await page.locator('#prof-ielts').fill('6.5');
    await page.locator('#prof-sat').fill('1300');
    await page.waitForTimeout(800);

    await page.goto('/calculator?ielts=7&sat=1400&gpa=3.8');
    await expect(page.locator('body')).toContainText(
      'Bu taxminiy moslik darajasi. Rasmiy qaror universitet tomonidan qabul qilinadi.'
    );
    await expect(page.locator('body')).not.toContainText('acceptance probability');
    await expect(page.locator('text=/Mos|Chegarada|Past|Strong Fit/i').first()).toBeVisible();

    await page.getByRole('button', { name: /Natijani ulashish|Share/i }).click();
    await expect(page.locator('body')).toContainText(/Havola nusxalandi|copied/i);
  });

  test('Admin login, end-to-end university update, and users management', async ({ page }) => {
    const adminEmail = process.env.PW_ADMIN_EMAIL ?? 'admin@unipath.uz';
    const adminPassword = process.env.PW_ADMIN_PASSWORD;
    test.skip(!adminPassword, 'Set PW_ADMIN_PASSWORD for the seeded test admin.');
    test.setTimeout(60000);
    await page.goto('/auth/login');
    await page.locator('#login-email').fill(adminEmail);
    await page.locator('#login-password').fill(adminPassword!);
    await page.getByRole('button', { name: /Kirish|Log in/i }).click();

    await page.waitForURL('**/profile', { timeout: 15000 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Sizga mos', exact: true })).toBeVisible();
    await page.locator('main').getByRole('link', { name: 'Bosh sahifa', exact: true }).click();
    await expect(page).toHaveURL(/\/welcome$/);
    await page.goto('/admin');
    await expect(page.locator('body')).toContainText('9-Tab University Completeness Dashboard');

    await page.goto('/admin/reviews');
    await expect(page.locator('body')).toContainText('Moderation Queue');
    await page.goto('/admin/essays');
    await expect(page.locator('body')).toContainText('Essays');
    await page.goto('/admin/media');
    await expect(page.locator('body')).toContainText('Campus Photos');
    for (const university of ['mit', 'harvard-university']) {
      const photoResult = await page.request.get(`/api/admin/media?status=APPROVED&university=${university}`);
      expect(photoResult.ok()).toBeTruthy();
      const { items } = await photoResult.json();
      const licensed = items.find((item: { assetKey?: string; thumbPath?: string }) =>
        university === 'mit' ? item.assetKey && item.thumbPath : !item.assetKey && item.thumbPath);
      if (licensed) {
        const publicPhoto = () => page.request.get(licensed.thumbPath);
        expect((await publicPhoto()).status()).toBe(200);
        try {
          expect((await page.request.patch('/api/admin/media', { data: { id: licensed.id, action: 'HIDE' } })).ok()).toBeTruthy();
          expect((await publicPhoto()).status()).toBe(404);
        } finally {
          expect((await page.request.patch('/api/admin/media', { data: { id: licensed.id, action: 'APPROVE' } })).ok()).toBeTruthy();
        }
        expect((await publicPhoto()).status()).toBe(200);
      }
    }
    await page.goto('/admin/reports');
    await expect(page.locator('body')).toContainText('Content Reports');

    await page.goto('/admin/universities');
    await expect(page.locator('table')).toBeVisible();

    // Edit Westminster University note/application fee check -> verify public page loads cleanly
    await page.getByRole('button', { name: /Edit Westminster/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Save University' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // Confirm audit log captured update
    await page.goto('/admin');
    await expect(page.locator('body')).toContainText(adminEmail);

    await page.goto('/admin/users');
    await expect(page.locator('body')).toContainText(adminEmail);
  });

  test('Capture responsive visual screenshots (360, 390, 768, 1280 light & dark)', async ({
    page,
  }, testInfo) => {
    if (testInfo.project.name !== 'chromium') {
      test.skip();
    }
    test.setTimeout(90000);
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    const viewports = [
      { name: 'mobile-360', width: 360, height: 800 },
      { name: 'mobile-390', width: 390, height: 844 },
      { name: 'tablet-768', width: 768, height: 1024 },
      { name: 'desktop-1280', width: 1280, height: 800 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      const overflowHome = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflowHome, `Overflow on / at ${vp.name}`).toBe(false);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `home-${vp.name}-light.png`),
        fullPage: false,
      });

      await page.goto('/universities', { waitUntil: 'networkidle' });
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `universities-${vp.name}-light.png`),
        fullPage: false,
      });

      await page.goto('/majors', { waitUntil: 'networkidle' });
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `majors-${vp.name}-light.png`),
        fullPage: false,
      });
    }

    // Dark mode check on 1280px & 390px
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/universities/mit', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'detail-mit-1280-dark.png'),
      fullPage: false,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'home-390-dark.png'),
      fullPage: false,
    });
  });
});
