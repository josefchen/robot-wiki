import { expect, test } from '@playwright/test';

const article = '/data-hardware/scoring-task-progress/';
const packing = '#recover-the-missing-trial';
const source = 'https://arxiv.org/html/2612.05268v1#S4.T2';

test('a reader follows the hardware news, scores a run and recovers its missing points', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/now/#what-changed');
  const simulation = page.locator('[data-now-row="sagevla-stage-score"]');
  const simulationArchive = page.locator('#what-changed details:not([open])').filter({ has: simulation });
  if (await simulationArchive.count()) await simulationArchive.locator('summary').press('Enter');
  const model = simulation.getByRole('link', { name: /^SageVLA-A2 results/ });
  const rules = simulation.getByRole('link', { name: /^WET-OP scoring rules/ });
  await expect(model).toBeVisible();
  await expect(rules).toHaveAttribute('href', 'https://arxiv.org/html/2612.05836v1#S3.SS4');
  const row = page.locator('[data-now-row="crosswam-progress"]');
  const archive = page.locator('#what-changed details:not([open])').filter({ has: row });
  if (await archive.count()) await archive.locator('summary').press('Enter');
  await row.getByRole('link', { name: 'Recover the score of an unfinished run' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(article + packing + '$'));
  await expect(page.getByRole('row', { name: 'The one unfinished run 75' })).toBeVisible();

  const question = page.locator('[data-self-check]');
  await question.getByRole('radio', { name: '75 points and three finishes' }).press('Space');
  await expect(question.getByRole('status')).toContainText('counts entire runs');
  await question.getByRole('radio', { name: '75 points and zero finishes' }).press('Space');
  await expect(question.getByRole('status')).toContainText('All four must reach the box');
  await question.getByRole('link', { name: 'Check it against ten physical trials' }).first().press('Enter');
  await expect(page.locator(packing)).toBeInViewport();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('readers can compare all choices and both possible whiteboard score sheets', async ({ page }) => {
    await page.goto(article);
    const question = page.locator('[data-self-check]');
    await question.locator('summary').press('Enter');
    await expect(question.locator('[data-reason]:visible')).toHaveCount(3);
    const summary = page.getByText('Could three unfinished runs have scored zero?', { exact: true });
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('0, 0, 0, 75, 75, 75');
    await expect(example).toContainText('25, 25, 25, 50, 50, 50');
    await expect(example.getByRole('link', { name: 'Authors’ whiteboard results' })).toHaveAttribute('href', source);
    await summary.press('Enter');
    await expect(example.getByRole('link', { name: 'Authors’ whiteboard results' })).toHaveCount(0);
  });
});
