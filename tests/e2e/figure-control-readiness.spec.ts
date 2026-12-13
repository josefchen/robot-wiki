import { expect, test } from '@playwright/test';

const calibration = '/classical/calibration/';

test('reversing two pushes announces the wrong directions when the score stays fixed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/world-models/generative-video/#compare-predicted-pushes');
  const figure = page.locator('[data-figure-frame="action-conditioning"]');
  const status = figure.locator('[data-anatomy-announcer]');
  const reverse = figure.getByRole('button', { name: 'Reverses pushes' });
  await expect(reverse).toBeEnabled();
  await expect(status).toHaveText('');
  await reverse.press('Enter');
  await expect(reverse).toHaveAttribute('aria-pressed', 'true');
  await expect(status).toContainText('Both blocks move opposite to their commands.');
  await expect(status).toContainText('action sensitivity 0.375');
  await figure.getByRole('button', { name: 'Follows commands' }).press('Space');
  await expect(status).toContainText('The movements match both commands.');
  await expect(status).toContainText('action sensitivity 0.375');
});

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
  await expect(poses).toHaveAttribute('aria-valuetext', '20 level poses leave the camera height unknown.');
  await figure.getByRole('button', { name: 'Turn and tilt' }).press('Space');
  await expect(poses).toHaveAttribute('aria-valuetext', '20 poses with turns about different axes locate the mount.');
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

test('the wrist reaches the same recorded pose if reduced motion is requested mid-turn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(calibration);
  const figure = page.locator('[data-figure-frame="hand-eye-poses"]');
  const slider = figure.getByRole('slider');
  await expect(slider).toBeEnabled();
  const blades = figure.getByTestId('hand-eye-blades');
  await slider.press('End');
  const endpoint = await blades.getAttribute('d');
  expect(endpoint).toBeTruthy();
  await slider.press('Home');
  const start = await blades.getAttribute('d');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const time = new Date(2026, 0, 1);
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await slider.press('End');
  await page.clock.runFor(130);
  const moving = await blades.getAttribute('d');
  expect(moving).not.toBe(start);
  expect(moving).not.toBe(endpoint);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(40);
  await expect(blades).toHaveAttribute('d', endpoint!);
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

test('the next claim stays in view when the previous evidence closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/frontier/competing-theses/');
  const claims = page.getByTestId('thesis-cards').getByRole('button');
  await expect(claims).toHaveCount(7);
  await claims.first().scrollIntoViewIfNeeded();
  await expect(claims.first()).toBeEnabled();
  await claims.first().press('Enter');
  await expect(page.getByTestId('thesis-detail')).toBeVisible();
  for (let i = 1; i < 7; i++) {
    await claims.nth(i - 1).press('ArrowDown');
    const next = claims.nth(i);
    await expect(next).toBeFocused();
    await expect(next).toHaveAttribute('aria-expanded', 'true');
    await expect(next).toBeInViewport({ ratio: 0.99 });
    await expect.poll(() => next.evaluate((button) => {
      const top = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      return button.getBoundingClientRect().top >= top;
    })).toBe(true);
  }
  await claims.last().press('Space');
  await expect(page.getByTestId('thesis-detail')).toHaveCount(0);
  await expect(claims.last()).toBeFocused();
});
