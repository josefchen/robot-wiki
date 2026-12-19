import { expect, test } from '@playwright/test';

test('the copy link shares a line with its section title on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/frontier/agentic-robotics/');
  const links = page.locator('[data-article-body] [data-heading-permalink]');
  await expect(links.first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const detached = await links.evaluateAll((buttons) =>
      buttons.filter((button) => {
        const title = button.parentElement?.querySelector('a');
        if (!title) return true;
        const { top, height } = button.getBoundingClientRect();
        const middle = top + height / 2;
        return !Array.from(title.getClientRects()).some((line) => line.top <= middle && middle <= line.bottom);
      }).map((button) => button.getAttribute('data-heading-permalink')),
    );
    expect(detached, `Section links at ${width}px`).toEqual([]);
  }
});
