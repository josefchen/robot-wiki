import { expect, test } from '@playwright/test';

const catalogs = [
  { route: '/data-hardware/datasets/', filters: 'Dataset filters', widget: 'DatasetTable', choices: ['100k to under 1M episodes', 'Single platform'] },
  { route: '/data-hardware/hardware-taxonomy/', filters: 'Hardware filters', widget: 'HardwareGuide', choices: ['Compute', 'Under $1k'] },
];

for (const javaScriptEnabled of [true, false]) {
  test(`a phone keeps each hardware source beside the selected fact with scripting ${javaScriptEnabled ? 'on' : 'off'}`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 760 } });
    try {
      await page.goto('/data-hardware/hardware-taxonomy/');
      const guide = page.locator('[data-article-interactive="HardwareGuide"]');
      const field = guide.getByRole('combobox', { name: 'Compare hardware by' });
      const row = guide.getByRole('row').filter({ has: page.getByRole('link', { name: 'WidowX AI', exact: true }) });
      const source = row.getByRole('link', { name: 'WidowX AI', exact: true });
      for (const [key, expected] of Object.entries({
        priceUsd: '$4,545.95', category: 'Arm', dof: '6', availability: 'Orderable', highlight: 'teleoperation',
      })) {
        await field.selectOption(key);
        await source.scrollIntoViewIfNeeded();
        await expect(source).toBeInViewport();
        await expect(source).toHaveAttribute('href', 'https://store.trossenrobotics.com/products/widowx-ai');
        await expect(row.locator(`[data-table-column="${key}"]`)).toBeVisible();
        await expect(row.locator(`[data-table-column="${key}"]`)).toContainText(expected);
        await expect(row.getByRole('rowheader')).toContainText('WidowX AI');
        await expect(row.getByRole('cell')).toHaveCount(1);
      }
      const fits = await guide.locator('table').evaluate(t =>
        t instanceof HTMLTableElement &&
        t.getBoundingClientRect().width <= t.parentElement!.clientWidth + 1 &&
        t.caption!.getBoundingClientRect().bottom <= t.tHead!.getBoundingClientRect().top + 1,
      );
      expect(fits).toBe(true);
    } finally {
      await page.close();
    }
  });

  test(`dataset names stay beside each selected field with scripting ${javaScriptEnabled ? 'on' : 'off'}`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 760 } });
    try {
      await page.goto('/data-hardware/datasets/#dataset-droid');
      const table = page.locator('[data-article-interactive="DatasetTable"]');
      const field = table.getByRole('combobox', { name: 'Compare datasets by' });
      const row = table.locator('#dataset-droid');
      for (const [key, value] of Object.entries({
        year: '2024', episodes: '76,000', hours: '350', tasks: '86', scenes: '564', embodimentCount: 'Franka Panda', license: 'CC BY 4.0',
      })) {
        await field.selectOption(key);
        await expect(row.getByRole('link', { name: 'DROID' })).toHaveAttribute('href', 'https://droid-dataset.github.io');
        await expect(row.getByRole('rowheader')).toContainText('DROID');
        await expect(row.getByRole('cell')).toHaveCount(1);
        await expect(row.getByRole('cell')).toContainText(value);
        expect(await row.evaluate(tr => {
          const region = tr.closest('[role="region"]')!;
          return region.scrollWidth <= region.clientWidth + 1;
        })).toBe(true);
      }
    } finally {
      await page.close();
    }
  });
}

for (const catalog of catalogs) {
  test.describe(catalog.filters, () => {
    test('the static table can be read without landing on inactive controls', async ({ browser, baseURL }) => {
      const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
      try {
        await page.goto(catalog.route);
        const widget = page.locator(`[data-article-interactive="${catalog.widget}"]`);
        await expect(widget.getByRole('table')).toBeVisible();
        await expect(widget.locator('fieldset')).toHaveAttribute('aria-label', catalog.filters);
        await expect(widget.locator('fieldset')).toBeHidden();
        await expect(widget.locator('thead button')).toHaveCount(0);
        await expect(widget.locator('tbody tr').first().getByRole('link').first()).toHaveAttribute('href', /^https:/);
      } finally {
        await page.close();
      }
    });

    test('keyboard filters can empty the table and restore every row', async ({ page }) => {
      await page.goto(catalog.route);
      const widget = page.locator(`[data-article-interactive="${catalog.widget}"]`);
      const group = widget.getByRole('group', { name: catalog.filters, exact: true });
      await expect(group.locator('button').first()).toBeEnabled();
      const rows = widget.locator('tbody tr');
      const count = await rows.count();
      expect(count).toBeGreaterThan(1);
      for (const name of catalog.choices) await group.getByRole('button', { name, exact: true }).press('Enter');
      await expect(widget.getByRole('table')).toHaveCount(0);
      await widget.getByRole('status').getByRole('button', { name: 'Clear filters' }).press('Enter');
      await expect(rows).toHaveCount(count);
    });
  });
}
