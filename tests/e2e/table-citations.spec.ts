import { expect, test } from '@playwright/test';
import { waitForHydration } from './interaction-ready';

test('each model cost is available on a phone without script and agrees with the desktop comparison', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  try {
    const page = await context.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/world-models/world-models-vs-simulators/');
    const region = page.getByRole('region', { name: 'What a text model and three kinds of world model cost to run' });
    const headers = (await region.getByRole('columnheader').allTextContents()).slice(1);
    const rows = await region.locator('tbody tr').evaluateAll(tableRows =>
      tableRows.map(row => Array.from(row.querySelectorAll('th, td'), cell => cell.textContent ?? '')));
    expect(headers).toHaveLength(4);
    await page.setViewportSize({ width: 320, height: 780 });
    await expect(region.getByRole('table')).toHaveCount(0);
    for (const [measure, ...desktop] of rows) {
      const entry = region.locator('details').filter({ has: page.getByText(measure, { exact: true }) });
      const summary = entry.locator('summary');
      if (await entry.getAttribute('open') === null) await summary.press('Enter');
      await expect(entry.locator('dt')).toHaveText(headers);
      await expect(entry.locator('dd')).toHaveText(desktop);
      await expect(entry.locator('dd').last()).toBeVisible();
      await summary.press('Enter');
    }
  } finally {
    await context.close();
  }
});

test('opening citations keeps horizontal scrolling inside the comparison table', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/data-hardware/research-arms-compared/#mechanics');

  const row = page.getByRole('row').filter({ hasText: '700 mm (store), 769 mm (docs)' });
  const region = row.locator('xpath=ancestor::*[@role="region"][1]');
  const pageOverflows = () => page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth);

  await expect(row).toHaveCount(1);
  expect(await region.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  for (const id of ['trossen-widowx-ai-2026', 'trossen-wxai-docs-2026']) {
    const cite = row.locator(`[data-cite-id="${id}"]`);
    const marker = cite.locator('sup a');
    const note = cite.locator('[data-sidenote]');
    await waitForHydration(marker);
    await marker.focus();
    await marker.press('Enter');
    await expect(note).toBeVisible();
    await expect(marker).toBeFocused();
    expect(await pageOverflows()).toBe(false);
    await marker.press('Enter');
    await expect(note).toBeHidden();

    await marker.press('Enter');
    await note.getByRole('link', { name: /Jump to the full reference/ }).press('Enter');
    await expect(page).toHaveURL(new RegExp(`#ref-${id}$`));
    await page.goBack();
    await expect(page).toHaveURL(/#mechanics$/);
    expect(await pageOverflows()).toBe(false);
  }
});
