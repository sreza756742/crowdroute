import { expect, test } from '@playwright/test';

test('driver can inspect an event and return', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Week ahead' })).toBeVisible();
  const eventCard = page.locator('.event-card').first();
  await expect(eventCard).toBeVisible();
  await eventCard.click();
  await expect(page.getByText('ESTIMATED FINISH')).toBeVisible();
  await expect(page.getByRole('link', { name: /Open in Maps/ })).toHaveAttribute('href', /google\.com\/maps/);
  await expect(page).toHaveURL(/#\/event\//);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'Week ahead' })).toBeVisible();
});

test('event links open directly and back returns home', async ({ page }) => {
  await page.goto('/');
  await page.locator('.event-card').first().click();
  const url = page.url();
  await page.goto('about:blank');
  await page.goto(url);
  await expect(page.getByText('ESTIMATED FINISH')).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'Week ahead' })).toBeVisible();
});

test('search narrows the event list', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.event-card');
  await expect(cards.first()).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search events or venues' }).fill('zzzz-no-match');
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('No matching events')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(cards.first()).toBeVisible();
});

test('filter sheet closes with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Filters/ }).click();
  await expect(page.getByRole('dialog', { name: 'Filter events' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('filter sheet applies a category filter', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Filters/ }).click();
  await expect(page.getByRole('dialog', { name: 'Filter events' })).toBeVisible();
  await page.getByRole('button', { name: 'Concerts', exact: true }).click();
  await page.getByRole('button', { name: 'Show events' }).click();
  await expect(page.getByRole('button', { name: /Filters 1/ })).toBeVisible();
});

test('last loaded dashboard opens offline', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Week ahead' })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Week ahead' })).toBeVisible();
});

test('warns when the published data is over 24 hours old', async ({ page }) => {
  await page.route('**/data/meta.json', async (route) => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({ last_successful_run_at: '2026-10-01T00:00:00.000Z', source_counts: {}, run_id: 'stale-test', schema_version: 1 })
  }));
  await page.goto('/');
  await expect(page.getByText('Data may be out of date')).toBeVisible();
});

test('persists dark, light and system theme choices', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: /Theme:/ });
  await expect(button).toHaveAttribute('aria-label', /Theme: dark/);
  await button.click();
  await expect(button).toHaveAttribute('aria-label', /Theme: light/);
  await button.click();
  await expect(button).toHaveAttribute('aria-label', /Theme: system/);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('system');
});

test('finish time stays inside its panel on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const panel = page.locator('.event-time').first();
  const finishTime = panel.locator('strong');
  await expect(finishTime).toBeVisible();

  const [panelBox, timeBox] = await Promise.all([panel.boundingBox(), finishTime.boundingBox()]);
  expect(panelBox).not.toBeNull();
  expect(timeBox).not.toBeNull();
  expect(timeBox!.x + timeBox!.width).toBeLessThanOrEqual(panelBox!.x + panelBox!.width);
});
