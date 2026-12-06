import { expect, test } from '@playwright/test';

const guide = '/frontier/zero-shot-and-one-shot/';
const trials = '#one-video-three-held-out-tasks';

test('the news leads to readable physical counts and a keyboard-operated task breakdown', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/now/#what-changed');
  const row = page.locator('[data-now-row="demoprior-one-video"]');
  const archive = page.locator('#what-changed details').filter({ has: row });
  if (await archive.count()) await archive.locator('summary').press('Enter');
  await row.getByRole('link', { name: 'Compare the four video sources' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(guide + trials + '$'));

  const totals = page.getByRole('table').filter({ has: page.getByRole('columnheader', { name: 'Physical finishes' }) });
  await expect(totals.getByRole('row', { name: 'Human 19/30' })).toBeVisible();
  const dimensions = await totals.locator('..').evaluate(region => [region.scrollWidth, region.clientWidth]);
  expect(dimensions[0]).toBeLessThanOrEqual(dimensions[1] + 1);

  const question = page.locator('[data-self-check]');
  await question.getByRole('radio', { name: 'Ten' }).press('Space');
  await expect(question.getByRole('status')).toContainText('number of scored attempts');
  await question.getByRole('radio', { name: 'One', exact: true }).press('Space');
  await expect(question.getByRole('status')).toContainText('The video is the one example');
  const summary = page.getByText('Compare the three tasks', { exact: true });
  await summary.press('Enter');
  const breakdown = summary.locator('..').getByRole('table');
  await expect(breakdown.getByRole('row', { name: 'Human 6/10 6/10 7/10' })).toBeVisible();
  const detailFits = await breakdown.locator('..').evaluate(region => region.scrollWidth <= region.clientWidth + 1);
  expect(detailFits).toBe(true);
  await summary.press('Enter');
  await expect(breakdown).toBeHidden();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('the comparison links to the physical evidence and the original result', async ({ page }) => {
    await page.goto(guide);
    const choices = page.locator('[data-self-check]');
    await choices.locator('summary').press('Enter');
    await expect(choices.locator('[data-reason]:visible')).toHaveCount(3);
    await choices.getByRole('link', { name: 'Check the physical trials' }).press('Enter');
    await expect(page.locator(trials)).toBeInViewport();
    await page.getByText('Compare the three tasks', { exact: true }).press('Enter');
    await expect(page.getByRole('row', { name: 'Simulated 3/10 5/10 6/10' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Authors' trial counts/ })).toHaveAttribute('href', 'https://arxiv.org/html/2612.06043v1#A3.T5');
  });
});
