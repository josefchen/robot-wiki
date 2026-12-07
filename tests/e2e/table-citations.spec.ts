import { expect, test } from '@playwright/test';
import { waitForHydration } from './interaction-ready';

for (const scripted of [true, false]) {
  test(`a reader can compare every policy field on a phone with scripting ${scripted ? 'on' : 'off'}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: scripted, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.goto('/manipulation/comparison-matrix/');
      const fold = page.locator('[data-figure-frame="comparison-matrix"] details[data-figure-fold="adjust"]');
      await fold.locator(':scope > summary').press('Enter');
      const picker = fold.getByRole('combobox', { name: 'Compare policies by' });
      const table = fold.getByRole('table');
      const region = table.locator('..');
      await expect(picker).toHaveValue('actionHorizon');
      const fields = await picker.locator('option').allTextContents();
      expect(fields).toHaveLength(11);
      const rows = table.locator('tbody tr');
      const total = await rows.count();
      expect(total).toBeGreaterThan(1);
      for (const field of fields.filter(text => text !== 'All columns')) {
        await picker.selectOption({ label: field });
        await expect(table.getByRole('columnheader')).toHaveCount(2);
        await expect(table.getByRole('columnheader').nth(1)).toContainText(field);
        await expect(rows).toHaveCount(total);
        await expect(table.getByRole('rowheader')).toHaveCount(total);
        await expect(rows.first().getByRole('rowheader')).toHaveText('RT-1');
        await expect(rows.first().getByRole('cell')).toHaveCount(1);
        expect(await region.evaluate(box => box.scrollWidth <= box.clientWidth)).toBe(true);
        if (scripted) await expect(region).toHaveAttribute('tabindex', '-1');
      }
      await expect(rows.first().getByRole('link').first()).toHaveAttribute('href', /^https:/);
      await picker.selectOption({ label: 'All columns' });
      await expect(table.getByRole('columnheader')).toHaveCount(11);
      await expect(region).toHaveAttribute('tabindex', '0');
      await picker.focus();
      await page.keyboard.press('Tab');
      await expect(region).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => region.evaluate(box => box.scrollLeft)).toBeGreaterThan(0);
      const search = fold.getByRole('searchbox');
      if (scripted) {
        await search.fill('no matching policy');
        await expect(table).toHaveCount(0);
        await page.getByRole('button', { name: 'Clear filters' }).press('Enter');
        await expect(rows).toHaveCount(total);
        await expect(picker).toHaveValue('actionHorizon');
      } else {
        await expect(search).toBeDisabled();
      }
    } finally {
      await context.close();
    }
  });
}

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

test('each RL study and release can be read by method on a phone before scripts load', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/manipulation/rl-finetuning/');
    const methods = page.locator('[data-article-interactive="RlMethodsTable"]');
    const toggle = methods.getByRole('checkbox', { name: 'Compare methods side by side' });
    const compact = methods.getByRole('region', { name: 'Results and releases by training method' });
    const rows = methods.locator('tbody tr');
    await expect(compact).toBeVisible();
    await expect(compact.locator('details')).toHaveCount(8);
    await toggle.press('Space');
    await expect(methods.getByRole('table')).toBeVisible();
    const desktop = await rows.evaluateAll(entries => entries.map(row => ({
      cells: Array.from(row.querySelectorAll('td'), cell => cell.textContent ?? ''),
      links: Array.from(row.querySelectorAll('a'), link => link.href).sort(),
    })));
    await toggle.press('Space');
    for (const { cells: [method, year, ...detail], links } of desktop) {
      const summary = compact.locator('summary').filter({ hasText: method + ' · ' + year });
      await summary.press('Enter');
      const entry = summary.locator('..');
      await expect(entry.locator('dd')).toHaveText(detail);
      expect(await entry.getByRole('link').evaluateAll(anchors => anchors.map(a => (a as HTMLAnchorElement).href).sort())).toEqual(links);
      await summary.press('Space');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const field of ['Reach', 'all']) {
  test(`arm datasheets stay reachable while comparing ${field === 'all' ? 'all columns' : 'reach'}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/data-hardware/research-arms-compared/#mechanics');

    const picker = page.getByRole('combobox', { name: 'Compare arm specifications by' });
    const row = page.getByRole('row').filter({ hasText: '700 mm (store), 769 mm (docs)' });
    const region = row.locator('xpath=ancestor::*[@role="region"][1]');
    const pageOverflows = () => page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth);

    for (const id of ['trossen-widowx-ai-2026', 'trossen-wxai-docs-2026']) {
      await picker.selectOption(field);
      await expect(row.getByRole('cell', { name: /700 mm.*769 mm/ })).toBeVisible();
      expect(await region.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(field === 'all');
      await expect(region).toHaveAttribute('tabindex', field === 'all' ? '0' : '-1');
      const cite = row.getByRole('rowheader').locator(`[data-cite-id="${id}"]`);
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
}
