import { expect, test } from '@playwright/test';

const article = '/manipulation/testing-a-student-policy/';

test('follow the transfer news and find the untested hardware checkpoint', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/now/#what-changed');
  const row = page.locator('[data-now-row="neso-student-transfer"]');
  const archive = page.locator('#what-changed details:not([open])').filter({ has: row });
  if (await archive.count()) await archive.locator('summary').press('Enter');
  await row.getByRole('link', { name: 'Compare the two policies on three arms' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(article + '#what-transferred-to-a-second-robot$'));
  const hardware = page.getByRole('row').filter({ hasText: 'Physical OpenArm' });
  await expect(hardware.getByRole('cell')).toHaveText(['Physical OpenArm, four tasks', 'No result reported', '12 finishes in 40 attempts']);

  const question = page.locator('[data-self-check]');
  await question.getByRole('radio', { name: /teacher’s five finishes/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('larger policy');
  await question.getByRole('radio', { name: /physical stacking attempts/i }).press('Space');
  await question.getByRole('link', { name: 'Read the hardware score sheet' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(article + '#run-the-missing-comparison$'));
});

test('parked pins contribute no height estimate', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/rl-sim2real/sim2real-transfer/#teacher-student-distillation-privilege-in-proprioception-out');
  const figure = page.locator('[data-figure-frame="teacher-student"]');
  const noisy = figure.getByRole('button', { name: 'Very noisy' });
  await expect(noisy).toBeEnabled();
  await noisy.press('Enter');
  await expect(figure.locator('[data-readout]')).toContainText('7 of 24 pins · average height error 2.8 cm');
  await figure.locator('details[data-figure-fold="adjust"] > summary').press('Enter');
  const slider = figure.getByRole('slider', { name: 'Sensor degradation' });
  await slider.press('End');
  await expect(figure.locator('[data-readout]')).toHaveText('All 24 readings are missing. No height error can be calculated.');
  await expect(figure.getByRole('img')).toHaveAccessibleDescription(/mean height error is unavailable/i);
  await expect(figure.locator('[data-pin][data-missing]')).toHaveCount(24);
  await expect(figure.locator('[data-pin] [data-lit]')).toHaveCount(0);
  await slider.press('Home');
  await expect(figure.locator('[data-readout]')).toHaveText('All 24 readings match the ground.');
  await expect(figure.locator('[data-pin] [data-lit]')).toHaveCount(24);
});
