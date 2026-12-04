import { expect, test } from '@playwright/test';

const guide = '/rl-sim2real/testing-a-digital-twin/';
const comparison = '#compare-the-held-out-pulls';
const photo = '/images/apple-picking-proxy-2026.png';

test('the news leads to the measurements, and the reader can change which one they trust', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/now/#what-changed');
  const news = page.locator('[data-now-row="apple-picking-twin"]');
  const archive = page.locator('#what-changed details:not([open])').filter({ has: news });
  if (await archive.count()) await archive.locator('summary').press('Enter');
  await news.getByRole('link', { name: 'Compare force with branch movement' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(guide + comparison + '$'));

  const table = page.getByRole('table').filter({ has: page.getByRole('columnheader', { name: 'Held-out measure' }) });
  await expect(table.getByRole('row', { name: 'Force error 7.86 N 1.52 N' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'Junction motion error 4.2 mm 5.0 mm' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'Force correlation 0.36 0.62' })).toBeVisible();
  expect(await table.locator('..').evaluate(region => region.scrollWidth <= region.clientWidth + 1)).toBe(true);
  const numericCells = table.locator('tbody td:not(:first-child)');
  const lineCounts = await numericCells.evaluateAll(cells => cells.map(cell => {
    const range = document.createRange();
    range.selectNodeContents(cell);
    return new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size;
  }));
  expect(lineCounts).toEqual([1, 1, 1, 1, 1, 1]);

  const question = page.locator('[data-self-check]');
  await question.getByRole('radio', { name: /force error fell/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('load during a pull');
  await question.getByRole('radio', { name: /picked faster/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('Fast detachment');
  await question.getByRole('radio', { name: /Motion errors/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('camera measurements');
  await page.keyboard.press('Tab');
  const evidence = question.getByRole('link', { name: 'Check the two motion errors' });
  await expect(evidence).toBeFocused();
  await evidence.press('Enter');
  await expect(page.locator(comparison)).toBeInViewport();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('the startup announcement links to the real calibration and two different demonstrations', async ({ page }) => {
    await page.goto('/now/#what-changed');
    const row = page.locator('[data-now-row="sydekick-sym1"]');
    const archive = page.locator('#what-changed details:not([open])').filter({ has: row });
    if (await archive.count()) await archive.locator('summary').press('Enter');
    await expect(row.getByRole('link', { name: /Robert Lee on training/ })).toHaveAttribute('href', 'https://x.com/roblee_rl/status/2127762241986707579');
    await row.getByRole('link', { name: 'Trace what came from the real cable' }).press('Enter');
    await expect(page.locator('#where-did-the-real-cable-enter-training')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Cable simulator', exact: true })).toHaveAttribute('href', /sydekickrobotics.com\/research\/sims\/cable\//);
    await expect(page.getByRole('link', { name: 'Physical cable demonstration' })).toHaveAttribute('href', /training-robots-for-the-factory-floor#cable-title$/);
    await expect(page.locator('article')).toContainText('no total number of hardware attempts');
  });

  test('readers can inspect the real joints and trace the laboratory and orchard results', async ({ page }) => {
    await page.goto(guide);
    const rig = page.locator('figure[data-image-id="apple-picking-proxy-2026"]');
    await expect(rig.getByRole('img')).toHaveAttribute('alt', /detachable connections/);
    await expect(rig.locator('[data-image-credit]')).toContainText('Abhinav Jain, Stefan Lee and Cindy Grimm');
    await expect(rig.getByRole('link', { name: 'arXiv' })).toHaveAttribute('href', 'https://arxiv.org/html/2612.03552v1#S2.F3');
    await expect(rig.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', /creativecommons.org\/licenses\/by\/4\.0/);
    await page.getByRole('link', { name: 'Inspect the marked joints at full size' }).press('Enter');
    await expect(page).toHaveURL(new RegExp(photo + '$'));
    await expect.poll(() => page.locator('img').evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([1300, 931]);
    await page.goBack();
    await expect(page.getByText('66 attempts per policy', { exact: true })).toBeVisible();
    await expect(page.locator('article')).toContainText('396 indoor trials, followed by 24 trials in a commercial orchard');
    await expect(page.getByRole('link', { name: 'Physical test and its limits' })).toHaveAttribute('href', 'https://arxiv.org/html/2612.03552v1#S8.SS4');
    const question = page.locator('[data-self-check]');
    await question.locator('summary').press('Enter');
    await expect(question.locator('[data-reason]:visible')).toHaveCount(3);
    await question.getByRole('link', { name: 'Check the two motion errors' }).press('Enter');
    await expect(page.locator(comparison)).toBeInViewport();
  });
});
