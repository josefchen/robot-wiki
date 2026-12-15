import { expect, test } from '@playwright/test';
import { waitForHydration } from './interaction-ready';

test.describe('a phone before scripts load', () => {
  test.use({ javaScriptEnabled: false });

  test('a result keeps its robot, task and source on a small screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('/rl-sim2real/sim2real-transfer/');
    const table = page.locator('table[data-row-comparison]').first();
    const row = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'RialTo (2024)' }) });
    const finding = row.getByRole('cell').last();
    await expect(finding).toContainText('15 real demonstrations');
    for (const width of [320, 369, 375, 384, 385, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(finding).toHaveCSS('display', width <= 384 ? 'grid' : 'table-cell');
      expect(await table.evaluate(el => el.scrollWidth <= el.parentElement!.clientWidth + 1)).toBe(true);
    }
    await page.setViewportSize({ width: 320, height: 844 });
    const label = finding.locator('[data-field-label]');
    await expect(label).toHaveAttribute('data-field-label', 'Reported result');
    await expect(table.getByRole('columnheader', { name: 'Reported result' })).toHaveCount(1);
    await expect(label).toHaveAttribute('aria-hidden', 'true');
    const citation = finding.getByRole('link').first();
    await citation.press('Enter');
    await expect(page).toHaveURL(/#ref-rialto-2024$/);
    await expect(page.locator('#ref-rialto-2024 a[href^="https://"]').first()).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(finding).toHaveCSS('display', 'table-cell');
    await page.emulateMedia({ media: 'screen' });
    await page.setViewportSize({ width: 1280, height: 844 });
    await expect(finding).toHaveCSS('display', 'table-cell');
  });
});

test('the three pick settings announce the corresponding Apollo task average', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const scripts = Promise.withResolvers<void>();
  await page.route('**/*', async route => {
    if (route.request().resourceType() === 'script') await scripts.promise;
    await route.continue();
  });
  await page.goto('/rl-sim2real/humanoid-wbc/', { waitUntil: 'commit' });
  const figure = page.locator('[data-figure-frame="humanoid-pick-height"]');
  try {
    await expect(figure.getByRole('button', { name: 'A shelf' })).toBeDisabled();
    await expect(figure.getByText('The figure shows its starting settings.')).toBeVisible();
  } finally {
    scripts.resolve();
  }
  const table = page.getByRole('table', { name: 'Gemini Robotics 2 published success rates' });
  await expect(table.locator('tbody [scope="rowgroup"]')).toHaveCount(3);
  await expect(table.locator('tbody [scope="row"]')).toHaveCount(11);
  for (const [control, place, rate] of [['A shelf', 'shelf', '76.3%'], ['A table', 'table', '68.4%'], ['The floor', 'floor', '45.7%']]) {
    const preset = figure.getByRole('button', { name: control, exact: true });
    await expect(preset).toBeEnabled();
    await preset.press('Enter');
    await expect(figure.getByRole('status')).toContainText(rate);
    await expect(figure.getByTestId('pick-bar-' + place)).toHaveAttribute('data-chosen', 'yes');
    const cell = table.getByTestId('gr2-row-pick-from-' + place).getByRole('cell');
    await expect(cell).toHaveText(rate);
    const heads = (await cell.getAttribute('headers'))!.split(' ');
    expect(await cell.evaluate((el, ids) => ids.map(id => el.ownerDocument.getElementById(id)?.textContent || ''), heads))
      .toEqual(expect.arrayContaining(['Success', expect.stringContaining('Inspire')]));
  }
  await expect(figure.locator('[data-testid^="pick-bar-"]')).toHaveCount(3);
});

test('the right-angle example predicts both hand positions on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/kinematics/#how-do-you-calculate-the-hand-position');
  const arm = page.locator('[data-figure-frame="planar-fk-arm"]');
  const rightAngle = arm.getByRole('button', { name: 'Right angle' });
  await waitForHydration(rightAngle);
  await rightAngle.press('Enter');
  await expect(rightAngle).toHaveAttribute('aria-pressed', 'true');
  await expect(arm.locator('[data-readout]')).toContainText('1.30 right, 1.00 ahead');
  await arm.locator('#fk-joint-1').press('Home');
  await expect(arm.locator('[data-readout]')).toContainText('1.00 right, 1.30 back');
  await expect(rightAngle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('link', { name: /Hauser’s derivation/ })).toHaveAttribute('href', 'https://motion.cs.illinois.edu/RoboticSystems/Kinematics.html#Canonical-examples');
});

test('joint angles reproduce both positions given beside the parameter table', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/kinematics/');
  const figure = page.locator('[data-figure-frame="planar-fk-arm"]');
  const reachOut = figure.getByRole('button', { name: 'Reach out' });
  await waitForHydration(reachOut);
  await reachOut.press('Enter');
  const fold = figure.locator('details').filter({ has: page.locator('#fk-joint-2') });
  if (await fold.getAttribute('open') === null) await fold.locator('summary').press('Enter');
  const shoulder = figure.locator('#fk-joint-1');
  await shoulder.press('Home');
  for (const [id, steps] of [['#fk-joint-2', 20], ['#fk-joint-3', 10]] as const) {
    const joint = figure.locator(id);
    for (let i = 0; i < steps; i++) await joint.press('ArrowRight');
    await expect(joint).toHaveValue('0');
  }
  const table = page.getByRole('table', { name: 'Denavit-Hartenberg parameters of the planar 3R arm' });
  const lengths = await table.locator('tbody tr td:nth-child(4)').allTextContents();
  const reach = lengths.reduce((sum, cell) => sum + Number(cell), 0);
  expect(reach).toBeCloseTo(2.30);
  const x = figure.getByTestId('fk-ee-x'), y = figure.getByTestId('fk-ee-y');
  await expect(x).toHaveText('+' + reach.toFixed(2));
  expect(Number(await y.textContent())).toBeCloseTo(0);
  for (let degree = 0; degree < 90; degree++) await shoulder.press('ArrowRight');
  expect(Number(await x.textContent())).toBeCloseTo(0);
  await expect(y).toHaveText('+' + reach.toFixed(2));
});

for (const width of [320, 1280]) {
  test(`cube tallies compare the same two sensor setups at both thresholds at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/rl-sim2real/why-rl-locomotion/');
    const figure = page.locator('[data-figure-frame="cube-trials"]');
    const sensors = figure.locator('[data-cube-setup="Cube sensors and cameras"]');
    const cameras = figure.locator('[data-cube-setup="Cameras alone"]');
    for (const [target, steps, first, second] of [
      ['Half sequence', 22, 6, 2], ['Full sequence', 43, 2, 0],
    ] as const) {
      const button = figure.getByRole('button', { name: target });
      await expect(button).toBeEnabled();
      await button.press('Enter');
      await expect(button).toBeFocused();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(figure.getByRole('status')).toContainText(`at least ${steps} steps`);
      await expect(sensors.locator('[data-reached="true"]')).toHaveCount(first);
      await expect(cameras.locator('[data-reached="true"]')).toHaveCount(second);
    }
  });
}

test.describe('cube trial results without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  test('the native disclosure contains both thresholds and sensor setups', async ({ page }) => {
    await page.goto('/rl-sim2real/why-rl-locomotion/');
    const figure = page.locator('[data-figure-frame="cube-trials"]');
    await expect(figure.getByRole('button', { name: 'Half sequence' })).toBeDisabled();
    await figure.locator('[data-figure-fold="method"] > summary').press('Enter');
    const table = figure.getByRole('table', { name: 'Physical trials at both thresholds' });
    await expect(table.getByRole('columnheader', { name: 'At least 22 steps' })).toBeVisible();
    await expect(table.getByRole('row', { name: 'Cameras alone 2 of 10 0 of 10' })).toBeVisible();
  });
});
