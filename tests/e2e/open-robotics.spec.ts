import { expect, test } from '@playwright/test';

const guide = '/data-hardware/open-source-robotics/';
const judge = '/data-hardware/robojev-success-detection/';
const dexterity = '/frontier/dexterity/#compare-hand-configurations';

test('the project guide takes a reader to the video judge and its recorded failure', async ({ page }) => {
  await page.goto('/data-hardware/');
  await page.getByRole('main').getByRole('link', { name: 'Open-Source Robotics Projects', exact: true }).first().press('Enter');
  await expect(page).toHaveURL(new RegExp(guide + '$'));
  await expect(page.getByRole('link', { name: 'Adapter', exact: true })).toHaveAttribute('href', /Steerix-org\/robo-jev-2b-lora/);
  await expect(page.getByRole('link', { name: 'Gate trials and failure records' })).toHaveAttribute('href', /lykycy123\/RoboJEV/);
  await page.getByRole('link', { name: 'RoboJev video-judge lesson' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(judge + '$'));
  await expect(page.getByRole('row', { name: 'SO-101 benchmark 106 of 111 149 of 157' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download the exact episode records' })).toHaveAttribute('href', /josefchen\/RoboJev-evals\/resolve\/.+\/benchmark\.jsonl$/);
  const check = page.locator('[data-self-check]');
  for (const [answer, feedback] of [
    ['The physical attempt becomes a failure', 'already happened'],
    ['The higher cutoff improves every decision', 'would now be rejected'],
    ['The judge now correctly rejects the attempt', 'decision agrees with the label'],
  ]) {
    await check.getByRole('radio', { name: answer }).press('Space');
    await expect(check.getByRole('status')).toContainText(feedback);
  }
});

test('two hands with the same motion count separate on touch and price', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(guide);
  await page.getByRole('link', { name: 'Compare the hands', exact: true }).press('Enter');
  await expect(page).toHaveURL(new RegExp(dexterity + '$'));
  const figure = page.getByTestId('hand-comparison');
  const cards = figure.locator('[data-testid^="hand-card-"]');
  await figure.getByRole('button', { name: 'Lightest touch felt' }).press('Enter');
  await expect(cards.nth(2)).toContainText('ORCA v2.1 Touch');
  await expect(cards.nth(2)).toContainText('0.1 N (100 mN)');
  await figure.getByRole('button', { name: 'Lowest price' }).press('Enter');
  await expect(cards.nth(0)).toContainText('No fingertip sensors');
  await expect(cards.nth(1)).toContainText('from $6,100');
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  for (const name of ['ORCA v2.1 Base', 'ORCA v2.1 Touch']) {
    await figure.getByRole('button', { name: 'Select ' + name + ' for comparison' }).press('Enter');
  }
  await expect(figure.getByTestId('hand-comparison-selection')).toContainText('proprietary hardware and firmware');
  await expect(figure.getByTestId('hand-comparison-readout')).toContainText('2 selected');
  await figure.getByRole('button', { name: /reset/i }).press('Enter');
  await expect(figure.getByTestId('hand-comparison-readout')).not.toContainText('selected');
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the OpenCaP release leads to both the failed programs and the working reference', async ({ page }) => {
    await page.goto(guide);
    await page.getByRole('link', { name: 'Read the three scores' }).press('Enter');
    const results = page.getByRole('region', { name: /Table .*What information did the program get/ });
    await expect(results.getByRole('row', { name: 'Sensors and a worked example 71 of 2,520 0 of 630' })).toBeVisible();
    const check = page.locator('[data-self-check]').filter({ has: page.getByText(/generated programs never stacked/) });
    await check.getByRole('radio', { name: /hand-written stacker/ }).press('Space');
    await expect(check.locator('[data-native-choice-feedback]:visible')).toContainText('enough information');
    await check.locator('summary').press('Enter');
    await expect(check.locator('[data-takeaway]')).toContainText('90 of 90 simulated runs');
    await expect(page.getByRole('link', { name: 'Outcomes by starting scene' })).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\/paper\/figures\/data\/cells\.json$/);
  });

  test('the video outcomes and reasons are readable from the dated news item', async ({ page }) => {
    await page.goto('/now/#what-changed');
    const row = page.locator('[data-now-row="robojev-video-judge"]');
    const archive = page.locator('#what-changed details:not([open])').filter({ has: row });
    if (await archive.count()) await archive.locator('summary').press('Enter');
    await row.getByRole('link', { name: 'Recount the video judge’s mistakes' }).press('Enter');
    await expect(page.getByRole('heading', { name: 'Recount the SO-101 decisions' })).toBeInViewport();
    const check = page.locator('[data-self-check]');
    await check.locator('summary').press('Enter');
    await expect(check.locator('[data-reason]:visible')).toHaveCount(3);
    await expect(page.getByRole('row', { name: 'Unseen lab and robot setups 183 of 263 170 of 196' })).toBeVisible();
  });
});
