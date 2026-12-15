import { expect, test } from '@playwright/test';

const route = '/world-models/latent-dynamics/';

test('a reader can inspect every imagined step with reduced motion and compare the drawing with the written state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const figure = page.locator('[data-figure-frame="latent-imagination"]');
  const button = figure.getByTestId('lay-track');
  const readout = figure.locator('[data-readout]');
  const label = figure.getByRole('img', { name: /imagined track/ });
  await expect(button).toHaveAccessibleName('Show step 1 of 15');
  await page.clock.install();
  for (let step = 1; step < 15; step++) {
    await button.press('Enter');
    await expect(readout).toContainText(`Step ${step} of 15`);
    await expect(button).toBeFocused();
    await page.clock.fastForward(500);
    await expect(readout).toContainText(`Step ${step} of 15`);
    await expect(label).toHaveAccessibleName(new RegExp(`track ${step} steps? ahead`));
    await expect(figure.getByTestId('drift-note')).toContainText(`${step} ${step === 1 ? 'step' : 'steps'} ahead`);
  }
  await button.press('Space');
  await expect(readout).toContainText('15 steps ahead · 0.301');
  await expect(button).toHaveAccessibleName('Show step 1 of 15');

  const horizon = figure.getByRole('slider', { name: /how far ahead/i });
  await horizon.press('Home');
  await expect(button).toBeDisabled();
  await expect(readout).toContainText('1 step ahead · 0.020');
  await horizon.press('End');
  await expect(button).toHaveAccessibleName('Show step 1 of 50');
});

test('changing the motion preference holds the timed track at its displayed step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(route);
  const figure = page.locator('[data-figure-frame="latent-imagination"]');
  const button = figure.getByTestId('lay-track');
  const readout = figure.locator('[data-readout]');
  // The exported fieldset stays disabled until the animation can accept a key.
  await expect(button).toBeEnabled();
  await expect(button).toHaveAccessibleName('Lay the track');
  const start = new Date('2026-12-04T14:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await button.press('Enter');
  await expect(readout).toContainText('laying step 1 of 15');
  await page.clock.runFor(140);
  await expect(readout).toContainText('laying step 2 of 15');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(button).toHaveAccessibleName('Show step 3 of 15');
  await page.clock.runFor(700);
  await expect(readout).toContainText('Step 2 of 15');
  await button.press('Enter');
  await expect(readout).toContainText('Step 3 of 15');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(button).toHaveAccessibleName('Lay the track');
  await page.clock.runFor(700);
  await expect(readout).toContainText('Step 3 of 15');
  await button.press('Enter');
  await expect(button).toHaveAccessibleName('Stop laying');
  await button.press('Enter');
  await expect(readout).toContainText('15 steps ahead · 0.301');
});
