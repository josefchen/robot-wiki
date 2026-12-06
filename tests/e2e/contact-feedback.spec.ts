import { expect, test } from '@playwright/test';

const dexterity = '/frontier/dexterity/';

test('the glass continues down at steady speed before braking to rest', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(dexterity + '#tactile-slip');
  const figure = page.locator('#tactile-slip');
  const readout = figure.getByTestId('motion-readout');
  await expect(readout).toContainText('Stopped 3.1 mm lower');
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  await figure.getByRole('button', { name: 'Step back one beat' }).press('Enter');
  await expect(readout).toContainText('Steady speed · 4.68 N per pad · 2.8 mm down · 45 mm/s');
  const timeline = figure.getByTestId('motion-scrubber');
  const left = figure.locator('[data-scene-part="slip-dial"] g[transform^="rotate"]');
  const right = figure.locator('[data-scene-part="grip-dial"] g[transform^="rotate"]');
  const endDistance = await left.getAttribute('transform');
  const balancedGrip = await right.getAttribute('transform');
  await timeline.fill('3250');
  await expect(readout).toContainText('Steady speed · 4.68 N per pad · 1.1 mm down · 45 mm/s');
  await expect(left).not.toHaveAttribute('transform', endDistance!);
  await expect(right).toHaveAttribute('transform', balancedGrip!);
  await figure.getByTestId('motion-step-back').press('Enter');
  await expect(readout).toContainText('Speeding up · 4 N per pad');
  await figure.getByTestId('motion-step-back').press('Enter');
  await expect(readout).toContainText('4 N per pad');
  for (let i = 0; i < 3; i++) await figure.getByTestId('motion-step-forward').press('Enter');
  await expect(readout).toContainText('Stopped 3.1 mm lower · 6 N per pad');
  await timeline.fill('4250');
  await expect(readout).toContainText('Braking · 6 N per pad · 3.0 mm down · 23 mm/s');
  await expect(figure.getByTestId('motion-play')).toHaveAccessibleName('Play the scene');
});

test('active-motion order agrees with the sources when reversed on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(dexterity);
  const figure = page.getByTestId('hand-comparison');
  const active = figure.getByRole('button', { name: 'Active motions' });
  await active.press('Enter');
  const cards = figure.locator('[data-testid^="hand-card-"]');
  await expect(cards.nth(0)).toContainText('20 active, 24 joints');
  await expect(cards.nth(1)).toContainText('17 active, including wrist');
  await expect(cards.nth(2)).toContainText('17 active, including wrist');
  await expect(cards.nth(3)).toContainText('16 active, 20 total');
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  await figure.getByRole('button', { name: 'Reverse the order' }).press('Enter');
  await expect(active).toHaveAttribute('aria-pressed', 'true');
  await expect(cards.nth(0)).toContainText('16 active, 20 total');
  await expect(cards.nth(1)).toContainText('17 active, including wrist');
  await expect(cards.nth(2)).toContainText('17 active, including wrist');
  await expect(cards.nth(3)).toContainText('20 active, 24 joints');
  await expect(cards.nth(4)).toContainText('22 proposed');
  await expect(figure.getByTestId('hand-card-figure-02-03')).toContainText('16 on Figure 02');
  await expect(figure.getByTestId('hand-card-figure-02-03')).toContainText('29 mN on Figure 03');
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('a data buyer can follow the sensor reading into the physical trials', async ({ page }) => {
    await page.goto('/data-hardware/data-market/#which-recording-would-tell-a-buyer-why-a-task-failed');
    await page.getByRole('link', { name: 'Inspect the contact map recorded by SeeingTouch' }).press('Enter');
    await expect(page.getByRole('heading', { name: 'What does the camera see when the fingertip changes?' })).toBeInViewport();
    await expect(page.getByRole('row', { name: 'GelSight Mini, new to the policy 14 of 20 13 of 20' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Physical trials, table V', exact: true })).toHaveAttribute('href', /2612\.06044v1#S5.T5$/);
  });

  test('the hand data, trade-offs and both hardware outcomes are readable', async ({ page }) => {
    await page.goto(dexterity);
    const figure = page.getByTestId('hand-comparison');
    await expect(figure.getByRole('button')).toHaveCount(0);
    await figure.locator('[data-figure-fold="method"] > summary').press('Enter');
    await expect(figure.getByTestId('hand-row-tesla-optimus-gen3')).toContainText('Musk later said the design failed');
    await expect(figure.getByRole('link', { name: 'Figure 03 fingertips' })).toHaveAttribute('href', /introducing-figure-03/);
    await expect(figure.getByTestId('hand-row-orca-v21-base')).toContainText('No fingertip sensors');
    await expect(figure.getByTestId('hand-row-orca-v21-touch')).toContainText('0.1 N (100 mN)');
    await expect(figure.getByRole('link', { name: 'Touch datasheet' })).toHaveAttribute('href', /v2.1-touch-datasheet.pdf/);
    const trials = page.getByRole('table').filter({ hasText: 'What guided the grasp' });
    await expect(trials.getByRole('row', { name: 'Vision with predicted-contact guidance 15 of 20 14 of 20' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Read the scoring rule at 1:25' })).toHaveAttribute('href', /mp4#t=85$/);
  });

  test('the news paths open the exact digital-twin and recorded-action comparisons', async ({ page }) => {
    for (const [id, heading, rowName] of [
      ['dexfaith-replay', 'Did the simulated object follow the filmed object?', 'Measured motion 3 cm 6 of 224'],
      ['robotzero-contact', 'What did RobotZero select?', '590 recorded attempts'],
    ]) {
      await page.goto('/now/#what-changed');
      const row = page.locator(`[data-now-row="${id}"]`);
      const closed = page.locator('#what-changed details:not([open])').filter({ has: row });
      if (await closed.count()) await closed.locator('summary').press('Enter');
      await row.getByRole('link', { name: /^Compare / }).press('Enter');
      await expect(page.getByRole('heading', { name: heading })).toBeInViewport();
      if (id === 'robotzero-contact') await expect(page.getByText(rowName, { exact: true })).toBeVisible();
      else await expect(page.getByRole('row', { name: rowName })).toBeVisible();
    }
  });
});

test('the workcell compares a modeled impact with the study and settles an active replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/frontier/safety-and-assurance/#four-ways-to-share-a-workspace');
  const figure = page.locator('[data-figure-frame="collaborative-operation-modes"]');
  const mode = figure.getByRole('button', { name: 'Estimates impact force' });
  await expect(mode).toBeEnabled();
  await mode.press('Enter');
  await expect(mode).toHaveAttribute('aria-pressed', 'true');
  const slider = figure.getByRole('slider', { name: /^Robot speed/ });
  await slider.press('Home');
  for (let step = 0; step < 16; step++) await slider.press('ArrowRight');
  await expect(figure.getByTestId('safety-plain-readout')).toContainText('253 newtons, at or below the study reference');
  await slider.press('ArrowRight');
  await expect(figure.getByTestId('safety-plain-readout')).toContainText('269 newtons, above the study reference');
  await expect(figure.getByTestId('force-limit-label')).toContainText('brief impact on the thigh with a wedge-shaped tip');
  const run = figure.getByTestId('cell-run');
  // The system preference can change while the browser is withholding animation frames.
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await run.press('Enter');
  await expect(run).toHaveText('Stop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(run).toHaveText('Play the run');
  await expect(figure.getByTestId('cobot-cell-stage')).toHaveAttribute('data-source-phase', 'bump');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(run).toHaveText('Play the run');
});
