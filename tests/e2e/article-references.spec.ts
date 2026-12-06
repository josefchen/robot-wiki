import { expect, test } from '@playwright/test';

test('a reader can open the rest of a byline with scripts disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 320, height: 720 },
  });
  try {
    const page = await context.newPage();
    await page.goto('/manipulation/instruction-following/');
    await page.locator('[data-article-meta] a[href="#references-heading"]').press('Enter');
    await expect(page).toHaveURL(/#references-heading$/);
    const entry = page.locator('#ref-manipscope-2026');
    await expect(entry.locator('[data-author-toggle]')).toBeHidden();
    const disclosure = entry.locator('summary');
    const finalAuthor = entry.getByText('Jiahu Qin', { exact: true });
    await expect(disclosure).toHaveText('1 remaining author');
    await expect(finalAuthor).toBeHidden();
    await disclosure.press('Enter');
    await expect(finalAuthor).toBeVisible();
    await expect(disclosure).toBeFocused();
    await disclosure.press('Space');
    await expect(finalAuthor).toBeHidden();
    await expect(entry.locator('[data-reference-source-link]')).toHaveAttribute('href', 'https://arxiv.org/abs/2611.27305');
  } finally {
    await context.close();
  }
});
