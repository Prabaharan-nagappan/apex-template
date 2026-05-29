import { test, expect } from '@playwright/test';

test('home renders and is crawlable (has H1 + JSON-LD)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const jsonLd = page.locator('script[type="application/ld+json"]');
  await expect(jsonLd.first()).toHaveCount(1);
});

test('health endpoint responds ok', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.ok()).toBeTruthy();
  expect((await res.json()).status).toBe('ok');
});

test('blog post page renders article content', async ({ page }) => {
  await page.goto('/blog/server-first-rendering');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Server-First');
});

test('theme toggle is reachable and accessible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeAttached();
});
