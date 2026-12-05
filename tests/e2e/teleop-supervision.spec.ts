import { expect, test } from '@playwright/test';

const lesson = '/data-hardware/teleop-rigs/';

test('a note opened while scripts load stays open when sorting becomes available', async ({ page }) => {
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => { resume = resolve; });
  await page.route('**/*', async (request) => {
    if (request.request().resourceType() === 'script') await gate;
    await request.continue();
  });
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(lesson, { waitUntil: 'commit' });
    const matrix = page.locator('[data-article-interactive="TeleopRigMatrix"]');
    const note = matrix.locator('details[data-rig-field="dataQuality"]');
    const sort = matrix.getByRole('button', { name: 'Sort by Cost' });
    await note.locator('summary').press('Enter');
    await expect(note.locator('dd').first()).toBeVisible();
    await expect(sort).toHaveCount(0);
    resume();
    await expect(sort).toBeVisible();
    await expect(note).toHaveAttribute('open', '');
    await expect(matrix.locator('td.rig-dataQuality').first()).toHaveCSS('font-weight', '500');
  } finally {
    resume();
  }
});

for (const scripts of [true, false]) {
  test.describe(scripts ? 'With scripting' : 'Without scripting', () => {
    test.use({ javaScriptEnabled: scripts, contextOptions: { reducedMotion: 'reduce' } });

    test('each rig note opens from the keyboard and marks the corresponding table column', async ({ page }) => {
      await page.goto(lesson);
      const matrix = page.locator('[data-article-interactive="TeleopRigMatrix"]');
      const sort = matrix.getByRole('button', { name: 'Sort by Cost', exact: true });
      if (scripts) await expect(sort).toBeVisible();
      else await expect(sort).toHaveCount(0);

      for (const field of ['cost', 'dataQuality', 'throughput', 'embodimentGap']) {
        const panel = matrix.locator(`details[data-rig-field="${field}"]`);
        const summary = panel.locator('summary');
        await summary.press('Enter');
        await expect(matrix.locator('details[open]')).toHaveCount(1);
        await expect(panel.locator('dd')).toHaveCount(4);
        await expect(panel.locator('dd').first()).toBeVisible();
        await expect(matrix.locator(`tbody td.rig-${field}`).first()).toHaveCSS('font-weight', '500');
      }
      await expect(matrix.locator('details[open]')).toContainText('18 of 20 attempts on a Franka FR2');
      await expect(matrix.getByRole('link', { name: 'Franka cup trials' })).toHaveAttribute('href', 'https://arxiv.org/html/2402.10329v1#S5.SS1.p4.1');

      if (scripts) {
        await sort.press('Enter');
        await expect(matrix.getByRole('columnheader', { name: /cost/i })).toHaveAttribute('aria-sort', 'descending');
        await matrix.getByRole('button', { name: 'Reset' }).press('Enter');
        await expect(matrix.getByRole('columnheader', { name: /cost/i })).toHaveAttribute('aria-sort', 'ascending');
      } else {
        await matrix.locator('details[open] summary').press('Space');
      }
      await expect(matrix.locator('details[open]')).toHaveCount(0);
    });

    test('the study result leads to the observed waits and the full explanation', async ({ page }) => {
      await page.goto('/now/');
      const link = page.getByRole('link', { name: 'Compare which robots got help' });
      const archive = page.locator('details').filter({ has: page.locator('a', { hasText: 'Compare which robots got help' }) }).first();
      if (!(await link.isVisible()) && await archive.count()) await archive.locator('summary').first().press('Enter');
      await link.press('Enter');
      await expect(page).toHaveURL(/teleop-rigs\/#which-robots-got-help$/);
      const table = page.getByRole('table').filter({ has: page.getByRole('columnheader', { name: 'Needs reached' }) });
      await expect(table.getByRole('row').last()).toHaveText(/9\s*15\.6%\s*21\.1 s/);
      const question = page.locator('section[data-self-check]');
      if (scripts) {
        await question.getByRole('radio', { name: 'Six arms' }).press('Space');
        await expect(question.getByRole('status')).toContainText('23.4%');
        await question.getByRole('radio', { name: 'Six arms' }).press('Tab');
        const evidence = question.getByRole('link', { name: 'Compare the coverage estimates' });
        await expect(evidence).toBeFocused();
        await evidence.press('Enter');
        await expect(page.locator('#which-robots-got-help')).toBeInViewport();
      } else {
        const written = question.locator('details');
        await written.locator('summary').press('Enter');
        await expect(written.getByText(/Both percentages include/)).toBeVisible();
      }
    });
  });
}
