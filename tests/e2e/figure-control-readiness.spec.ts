import { expect, test } from '@playwright/test';

const calibration = '/classical/calibration/';

test('a reader can open the method while script loads and adjust the figure afterwards', async ({ page }) => {
  let releaseScripts!: () => void;
  const scriptsReady = new Promise<void>((resolve) => { releaseScripts = resolve; });
  await page.route('**/_next/static/**/*.js', async (route) => {
    await scriptsReady;
    await route.continue();
  });
  await page.goto(calibration, { waitUntil: 'commit' });
  const figure = page.locator('[data-figure-frame="hand-eye-poses"]');
  const poses = figure.getByRole('slider');
  try {
    await expect(poses).toBeDisabled();
    const summary = figure.locator('details[data-figure-fold="method"] > summary');
    await summary.press('Enter');
    await expect(summary.locator('..')).toHaveAttribute('open', '');
  } finally {
    releaseScripts();
  }
  await expect(poses).toBeEnabled();
  await poses.press('End');
  await expect(poses).toHaveValue(await poses.getAttribute('max') as string);
  await expect(figure.locator('details[data-figure-fold="method"]')).toHaveAttribute('open', '');
});

test.describe('Figure reading without script', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('source disclosures work while simulation controls are disabled', async ({ page }) => {
    await page.goto(calibration);
    const figure = page.locator('[data-figure-frame="hand-eye-poses"]');
    await expect(figure.getByRole('slider')).toBeDisabled();
    await expect(figure.getByText('The figure shows its starting settings.')).toBeVisible();
    await figure.getByText('How this was made', { exact: true }).press('Enter');
    await expect(figure.locator('[data-figure-fold="method"] [data-figure-fold-body]')).toBeVisible();

    await page.goto('/frontier/competing-theses/');
    const theses = page.locator('[data-figure-frame="thesis-explorer"]');
    await theses.getByText('How this was made', { exact: true }).press('Enter');
    const sources = theses.locator('tbody details');
    await expect(sources).toHaveCount(7);
    for (const entry of await sources.all()) {
      await entry.locator('summary').press('Enter');
      await expect(entry.getByText('Evidence for', { exact: true })).toBeVisible();
      await expect(entry.getByText('Evidence against', { exact: true })).toBeVisible();
      await expect(entry.locator('a[href^="#ref-"]').first()).toBeVisible();
    }
  });
});
