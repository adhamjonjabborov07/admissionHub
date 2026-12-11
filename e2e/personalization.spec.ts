import { expect, test } from '@playwright/test';

test('guest onboarding sets default fit sorting and reset clears the answers', async ({ page }) => {
  await page.goto('/');
  await page.locator('#start summary').click();
  await page.locator('#onboarding-answer').selectOption('Computer Science');
  await page.locator('#start button[type=submit]').click();
  await page.locator('#onboarding-answer').fill('15000');
  await page.locator('#start button[type=submit]').click();
  await page.locator('#onboarding-answer').selectOption('USA');
  await page.locator('#start button[type=submit]').click();
  await page.locator('#onboarding-answer').fill('7');
  await page.locator('#start button[type=submit]').click();
  await page.locator('#onboarding-answer').selectOption('true');
  await page.locator('#start button[type=submit]').click();
  await expect(page.locator('#start [role=status]')).toBeVisible();
  await page.goto('/universities');
  await expect(page.locator('#uni-sort')).toHaveValue('fit');
  await page.goto('/privacy');
  await page.getByRole('button', { name: /Shaxsiy sozlamalarni tiklash|Reset personalization/ }).click();
  await expect(page.getByRole('status').filter({ hasText: /sozlamalar tozalandi|Personalization reset/ })).toBeVisible();
  await page.goto('/universities');
  await expect(page.locator('#uni-sort')).toHaveValue('rank');
});

test('compare button reflects its pressed state within 150 ms', async ({ page }) => {
  await page.goto('/universities');
  const compare = page.locator('article').first().locator('button[aria-pressed]').last();
  await expect(compare).toHaveAttribute('aria-pressed', 'false');
  await page.waitForFunction(() => document.readyState === 'complete');
  const ms = await compare.evaluate((button) => new Promise<number>((resolve, reject) => {
    const start = performance.now();
    const observer = new MutationObserver(() => {
      if (button.getAttribute('aria-pressed') === 'true') {
        observer.disconnect();
        resolve(performance.now() - start);
      }
    });
    observer.observe(button, { attributes: true, attributeFilter: ['aria-pressed'] });
    setTimeout(() => { observer.disconnect(); reject(new Error('No pressed feedback')); }, 2500);
    (button as HTMLButtonElement).click();
  }));
  expect(ms).toBeLessThan(150);
  await page.goto('/compare');
  await expect(page.locator('table')).toBeVisible();
});

test('public catalog stays available offline and navigation shows the offline page', async ({ page, context }) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 10_000 });
  const count = () => page.evaluate(async () => (await (await fetch('/api/catalog')).json()).total);
  expect(await count()).toBe(116);
  await context.setOffline(true);
  expect(await count()).toBe(116);
  await page.goto('/universities');
  await expect(page.getByRole('heading', { name: 'Internet aloqasi yo‘q' })).toBeVisible();
});
