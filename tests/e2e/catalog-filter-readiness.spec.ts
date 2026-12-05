import { expect, test } from '@playwright/test';

const catalogs = [
  { route: '/data-hardware/datasets/', filters: 'Dataset filters', widget: 'DatasetTable', choices: ['100k to 1M episodes', 'Single platform'] },
  { route: '/data-hardware/hardware-taxonomy/', filters: 'Hardware filters', widget: 'HardwareGuide', choices: ['Compute', 'Under $1k'] },
];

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
