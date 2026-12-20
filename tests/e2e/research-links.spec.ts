import { expect, test } from '@playwright/test';
import { developmentsNewestFirst } from '../../lib/now';

const rows = developmentsNewestFirst();

for (const width of [390, 1280]) {
  test(`a shared research result opens in place at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const archived = rows.at(-1)!;
    const fragment = '#news-' + archived.id;
    await page.goto('/now/' + fragment);
    const result = page.locator(fragment);
    await expect(result).toBeInViewport();
    await expect(result).toContainText(archived.what);
    await expect(result.locator('a[href="' + fragment + '"]')).toBeVisible();
    await expect(page.locator('details').filter({ has: result })).toHaveAttribute('open', '');
    const recent = '#news-' + rows[0].id;
    const link = page.locator(recent + ' a[href="' + recent + '"]');
    await link.focus();
    await link.press('Enter');
    await expect(page).toHaveURL('/now/' + recent);
    await expect(page.locator(recent)).toBeInViewport();
    await expect(page.locator('#what-changed a[download]')).toHaveAttribute('href', '/now/developments.csv');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
