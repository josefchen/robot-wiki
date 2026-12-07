import { expect, test } from '@playwright/test';

const section = '/data-hardware/datasets/#open-x-embodiment-pools-many-labs-in-one-format';
const file = '/images/open-x-embodiment-overview-2023.jpg';

test('Back returns to the paper link even when it opened before the application loaded', async ({ page }) => {
  const guide = '/manipulation/pi-line/';
  const scripts = '**/_next/static/**/*.js';
  // Some browsers put keyboard focus back on the photo link while restoring
  // the viewport near the start of a long article.
  await page.addInitScript(() => {
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navigation?.type === 'back_forward') {
      window.addEventListener('pageshow', () => window.scrollTo({ top: 0, behavior: 'instant' }), { once: true });
    }
  });
  await page.route(scripts, route => route.abort());
  await page.goto(guide, { waitUntil: 'domcontentloaded' });
  const figure = page.locator('[data-image-id="pi0-fast-laundry-folding-2025"]');
  const link = figure.getByRole('link', { name: 'Open both laundry setups at full size' });
  await link.press('Enter');
  await expect(page).toHaveURL(/\/images\/pi0-fast-laundry-folding-2025\.jpg$/);
  await page.unroute(scripts);
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(figure.locator('[data-image-credit] a').first()).toBeFocused();
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? 'with scripts' : 'without scripts', () => {
    test.use({ javaScriptEnabled });

    test('read the two bowl instructions and open the original collage', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(section);
      const figure = page.locator('[data-image-id="open-x-embodiment-overview-2023"]');
      const link = figure.getByRole('link', { name: 'Open the task collage at full size' });
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await figure.scrollIntoViewIfNeeded();
        await expect(figure.getByRole('img')).toHaveCount(width < 640 ? 2 : 1);
        await expect(figure.locator('figcaption')).toContainText('Jaco Play asks for a black bowl in a dish rack.');
        if (width < 640) {
          await expect(figure.getByText('Jaco Play', { exact: true })).toBeVisible();
          await expect(figure.getByText('Bridge', { exact: true })).toBeVisible();
          const crops = await figure.getByRole('img').evaluateAll(images => images.map(image => {
            const frame = image.parentElement!.getBoundingClientRect();
            const photo = image.getBoundingClientRect();
            const ratio = 1600 / photo.width;
            return { x: Math.round((frame.left - photo.left) * ratio), y: Math.round((frame.top - photo.top) * ratio) };
          }));
          expect(crops).toEqual([{ x: 82, y: 297 }, { x: 1103, y: 271 }]);
        }
        await link.press('Enter');
        await expect(page).toHaveURL(new RegExp(file + '$'));
        await expect.poll(() => page.evaluate(() => document.images[0]?.naturalWidth)).toBe(1600);
        await page.goBack();
        await expect(page).toHaveURL(new RegExp(section + '$'));
        await expect(link).toBeInViewport();
        if (javaScriptEnabled) {
          await expect(link).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(figure.locator('[data-image-credit] a').first()).toBeFocused();
        }
      }
    });
  });
}
