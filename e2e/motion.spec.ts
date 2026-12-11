import { expect, test } from '@playwright/test';

test('desktop carousel and card flip stay within the motion budget', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'The cylinder is desktop only');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const featured = page.locator('[data-featured]');
  await featured.scrollIntoViewIfNeeded();
  await expect(featured).toHaveAttribute('data-cylinder-ready', '');
  await expect(featured.locator('[data-carousel-status]')).toHaveText('1 / 8');
  await page.evaluate(() => {
    const measurements = { cls: 0, longTasks: [] as number[] };
    Object.assign(window, { motionMeasurements: measurements });
    const shifts = new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries() as Array<PerformanceEntry & { hadRecentInput?: boolean; value?: number }>) {
        if (!entry.hadRecentInput) measurements.cls += entry.value ?? 0;
      }
    });
    shifts.observe({ type: 'layout-shift' });
    const tasks = new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries()) measurements.longTasks.push(entry.duration);
    });
    tasks.observe({ type: 'longtask' });
  });
  await featured.locator('[data-carousel-step="1"]').click();
  await expect(featured.locator('[data-carousel-status]')).toHaveText('2 / 8');
  const flip = featured.locator('[data-featured-card]:not([inert]) [data-featured-flip]');
  await flip.focus();
  await flip.press('Enter');
  await expect(flip).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(500);
  const data = await page.evaluate(() => (window as Window & {
    motionMeasurements: { cls: number; longTasks: number[] };
  }).motionMeasurements);
  expect(data.cls).toBeLessThan(0.05);
  expect(data.longTasks.filter((duration) => duration > 50)).toEqual([]);
});

test('OS and saved motion preferences use the scroll row and complete text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const featured = page.locator('[data-featured]');
  await featured.scrollIntoViewIfNeeded();
  await expect(featured.locator('[data-featured-card]')).toHaveCount(8);
  await expect(featured.locator('[data-carousel-step="1"]')).not.toBeVisible();
  await page.goto('/settings');
  const control = page.locator('[data-motion-preference]');
  await control.check();
  await expect(page.locator('html')).toHaveAttribute('data-reduce-motion', '');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await expect(control).toBeChecked();
  await page.goto('/assistant');
  await page.locator('main [aria-expanded="false"]').first().click();
  await page.locator('main section button').nth(1).click();
  const spoken = await page.locator('main [role="status"]').textContent();
  await expect(page.locator('[data-assistant-stream]')).toHaveText(spoken ?? '');
  await expect(page.locator('.motion-caret')).toHaveCount(0);
});
