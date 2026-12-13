import { expect, test } from '@playwright/test';

test('a finite squeeze can drop a load even inside the cones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/grasp-planning/');
  const figure = page.locator('[data-explainer-mount="grip"]');
  const button = (name: string) => figure.getByRole('button', { name, exact: true });
  await button('Start in 3D').press('Enter');
  await expect(figure.locator('canvas')).toBeVisible();
  await expect(figure.locator('[data-x="status"]')).toBeHidden();
  await button('Step 5').press('Enter');
  const reading = figure.locator('[data-readout]');
  const tilt = figure.getByRole('slider', { name: 'Tilt' });
  const squeeze = figure.getByRole('slider', { name: 'Squeeze per finger' });
  await expect(reading).toHaveRole('status');
  await expect(reading).toContainText('Holds. Each finger needs 1.00 N');
  for (let i = 0; i < 12; i++) await tilt.press('ArrowRight');
  await expect(tilt).toHaveAttribute('aria-valuetext', '12°');
  await expect(reading).toContainText('Slips. The lower finger needs 2.32 N');
  await expect(reading).toContainText('1.50 N');
  await expect(reading).toContainText('inside the cones');
  await tilt.press('Home');
  await expect(tilt).toHaveAttribute('aria-valuetext', '-40°');
  await expect(reading).toContainText('outside the cones');
  await squeeze.press('Home');
  await expect(reading).toContainText('Each can supply 0.00 N');
  await expect(squeeze).toBeFocused();

  // At this setting, rounding both forces to hundredths would hide the overload.
  await button('Step 5').press('Enter');
  await button('Rubber').press('Enter');
  for (let i = 0; i < 3; i++) await squeeze.press('ArrowLeft');
  for (let i = 0; i < 22; i++) await tilt.press('ArrowRight');
  await expect(reading).toContainText('Slips. The lower finger needs 2.0020 N');
  await expect(reading).toContainText('Each can supply 2.0000 N');
});

test('the reader keeps the chosen surface and can find a marginal lift', async ({ page }) => {
  await page.goto('/how-robots-work/#grip');
  const lesson = page.locator('[data-x="explainer"]');
  const button = (name: string) => lesson.getByRole('button', { name, exact: true });
  await button('Step 4, Change surfaces').press('Enter');
  const ice = button('Ice');
  const tilt = lesson.getByRole('slider', { name: 'Tilt' });
  const squeeze = lesson.getByRole('slider', { name: 'Squeeze per finger' });
  const reading = lesson.locator('[data-readout]');
  await ice.press('Enter');
  // Let the step's original timed demonstration finish while this choice is active.
  await expect(lesson.locator('[data-x="status"]')).toBeHidden();
  await page.waitForTimeout(1800);
  await expect(ice).toHaveAttribute('aria-pressed', 'true');
  await expect(reading).toContainText('0.50 N');
  await button('Rubber').press('Enter');
  await expect(reading).toContainText('Holds.');
  await button('Step 5, Test the load').press('Enter');
  await expect(tilt).toHaveValue('0');
  await ice.press('Enter');
  await squeeze.press('End');
  await expect(squeeze).toHaveAttribute('aria-valuetext', '10 N');
  await expect(reading).toContainText('At limit.');
  await expect(reading).toContainText('No friction to spare.');
  await squeeze.press('ArrowLeft');
  await expect(reading).toContainText('Slips.');
});
