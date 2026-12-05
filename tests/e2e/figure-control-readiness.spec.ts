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
  const level = figure.getByRole('button', { name: 'Turn about one axis' });
  try {
    await expect(poses).toBeDisabled();
    await expect(level).toBeDisabled();
    const summary = figure.locator('details[data-figure-fold="method"] > summary');
    await summary.press('Enter');
    await expect(summary.locator('..')).toHaveAttribute('open', '');
  } finally {
    releaseScripts();
  }
  await expect(poses).toBeEnabled();
  await poses.press('End');
  await expect(poses).toHaveValue(await poses.getAttribute('max') as string);
  await level.press('Enter');
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  await expect(poses).toHaveAttribute('aria-valuetext', '20 poses leave the offset along the turn axis unknown.');
  await figure.getByRole('button', { name: 'Turn and tilt' }).press('Space');
  await expect(poses).toHaveAttribute('aria-valuetext', '20 poses give two turn axes. The camera mount can be located.');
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
    await expect(figure.getByRole('cell', { name: 'Offset along axis unknown' })).toBeVisible();

    await page.goto('/manipulation/action-spaces/');
    const press = page.locator('[data-figure-frame="impedance-press"]');
    await expect(press.getByRole('slider')).toBeDisabled();
    await expect(press.getByRole('button', { name: 'Run the press' })).toBeDisabled();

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

test('the spring press finishes its current run when the reader chooses reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/manipulation/action-spaces/');
  const press = page.locator('[data-figure-frame="impedance-press"]');
  const run = press.getByTestId('press-run');
  await expect(run).toBeEnabled();
  const start = new Date(2026, 0, 1);
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await run.press('Enter');
  await page.clock.runFor(64);
  await expect(run).toHaveText('Stop the press');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(50);
  await expect(run).toHaveText('Run the press');
  const target = press.getByRole('slider');
  await expect(target).toHaveValue(await target.getAttribute('max') as string);
});
