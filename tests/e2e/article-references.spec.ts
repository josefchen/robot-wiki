import { expect, test } from '@playwright/test';
import { waitForHydration } from './interaction-ready';

for (const width of [390, 1280]) {
  test(`Back from a full reference returns to the citation used at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/data-hardware/data-market/');
    // The price table cites Huxiu repeatedly. Returning to its first use
    // would put the reader on a different price, even on the same page.
    const id = width === 390 ? 'huxiu-collection-centers-2026' : 'sun-robot-data-economics-2026';
    const cite = page.locator(`[data-article-body] [data-cite-id="${id}"]`).nth(width === 390 ? 1 : 0);
    const mark = cite.locator('.cite-mark a');
    await waitForHydration(mark);
    await mark.press('Enter');
    if (width === 390) await cite.locator('[data-cite-reference-link]').press('Enter');
    const entry = page.locator(`#ref-${id}`);
    await expect(entry).toBeFocused();
    await expect(entry).toBeInViewport();
    await expect(entry.locator('[data-reference-url]')).toBeVisible();
    await expect(page.locator('.article-toc a[href="#references-heading"]')).toHaveAttribute('aria-current', 'location');
    await page.keyboard.press('Tab');
    await expect(entry.locator('[data-reference-source-link]')).toBeFocused();
    await page.goBack();
    await expect(mark).toBeFocused();
    await expect(mark).toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(cite.locator('[data-sidenote] a').first()).toBeFocused();
  });
}

test('a deep source keeps References visible in a long desktop outline', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto('/frontier/competing-theses/#references-heading');
  const nav = page.getByRole('navigation', { name: 'Contents' });
  const current = nav.getByRole('link', { name: 'References' });
  await expect(current).toHaveAttribute('aria-current', 'location');
  await expect(current).toBeInViewport({ ratio: 0.99 });
  const heading = page.getByRole('heading', { name: 'References' });
  await expect.poll(() => heading.evaluate(node =>
    node.getBoundingClientRect().top >= (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0),
  )).toBe(true);
});

test('the full desktop table keeps its headings above a linked measurement', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto('/data-hardware/research-arms-compared/#ref-koch-v1-1-repo-2026');
  await page.getByRole('link', { name: 'First citation in the text' }).press('Enter');
  const mark = page.locator('#cite-koch-v1-1-repo-2026');
  await expect(mark).toBeFocused();
  const table = page.getByRole('table').filter({ has: mark });
  const field = table.getByRole('columnheader', { name: 'Degrees of freedom' });
  await expect(field).toBeInViewport({ ratio: 0.99 });
  await expect.poll(() => field.evaluate(node => {
    const heading = node.getBoundingClientRect();
    const topbar = document.querySelector('header')!.getBoundingClientRect();
    const citation = document.querySelector(':target')!.getBoundingClientRect();
    return heading.top >= topbar.bottom - 1 && heading.bottom <= citation.top;
  })).toBe(true);
});

for (const scripting of [true, false]) {
  test(`a source opens Koch’s cited specification in a phone table with scripting ${scripting}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: scripting, viewport: { width: 390, height: 844 } });
    try {
      const page = await context.newPage();
      await page.goto('/data-hardware/research-arms-compared/#ref-koch-v1-1-repo-2026');
      await page.getByRole('link', { name: 'First citation in the text' }).press('Enter');
      const table = page.getByRole('table').filter({ has: page.locator('#cite-koch-v1-1-repo-2026') });
      const field = table.getByRole('columnheader', { name: 'Degrees of freedom' });
      await expect(table.getByRole('columnheader')).toHaveText(['Arm', 'Degrees of freedom']);
      await expect(field).toBeInViewport();
      await expect(page.getByRole('link', { name: 'Choose another column' })).toBeInViewport();
      await expect(table.getByRole('row', { name: /Koch/ })).toContainText('6 motors, gripper included');
      await expect(page.locator('#cite-koch-v1-1-repo-2026')).toBeFocused();
      await page.getByRole('link', { name: 'Choose another column' }).press('Enter');
      const picker = page.getByRole('combobox', { name: 'Compare arm specifications by' });
      await expect(picker).toBeFocused();
      await expect(picker).toHaveValue('Payload');
      await picker.selectOption({ label: 'Reach' });
      await expect(table.getByRole('columnheader')).toHaveText(['Arm', 'Reach']);
    } finally {
      await context.close();
    }
  });
}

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
    const addresses = page.getByRole('checkbox', { name: 'Show all web addresses in full' });
    await addresses.press('Space');
    await expect(addresses).toBeChecked();
    const entry = page.locator('#ref-manipscope-2026');
    await expect(entry.locator('[data-reference-url]')).toBeVisible();
    await addresses.press('Space');
    await expect(entry.locator('[data-reference-host]')).toHaveText('arxiv.org');
    await expect(entry.locator('[data-reference-url]')).toBeHidden();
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
    await page.goto('/manipulation/instruction-following/#ref-manipscope-2026');
    await entry.getByRole('link', { name: 'First citation in the text' }).press('Enter');
    const passage = page.locator('[data-article-body] #cite-manipscope-2026');
    await expect(passage).toBeFocused();
    await expect(passage).toBeInViewport();
  } finally {
    await context.close();
  }
});
