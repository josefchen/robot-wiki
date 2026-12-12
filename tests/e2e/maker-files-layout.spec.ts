import { expect, test } from '@playwright/test';
import { UR3E_STEP } from '../../data/maker-model-sources';

test.use({ javaScriptEnabled: false });

for (const width of [320, 640, 768, 1024]) {
  test(`maker files and their terms fit the reading column at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/robots-in-3d/#maker-files');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const regions = page.locator('[data-register-table] [role="region"]');
    await expect(regions).toHaveCount(4);
    const overflow = await regions.evaluateAll(elements => elements.map(el => el.scrollWidth - el.clientWidth));
    expect(overflow).toEqual([0, 0, 0, 0]);

    const row = page.locator('[data-register-row="ur3e-step"]');
    const source = row.getByRole('link', { name: 'Universal Robots UR3e STEP download' });
    const details = width < 1024 ? page.locator('[data-register-detail="ur3e-step"]') : row;
    await expect(details.getByText(/no one is allowed to use the Graphical Documentation/)).toBeVisible();
    await source.focus();
    await page.keyboard.press('Tab');
    await expect(details.locator('a:focus')).toHaveAttribute('href', UR3E_STEP.terms);
    await expect(page.locator('[data-register-row="orca-hardware"]').getByRole('link', { name: 'CC BY 4.0', exact: true })).toBeVisible();
    await expect(page.locator('[data-register-row="orca-description"]').getByRole('link', { name: 'MIT', exact: true })).toBeVisible();
  });
}
