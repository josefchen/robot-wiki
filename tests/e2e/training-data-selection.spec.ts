import { expect, test, type Page } from '@playwright/test';

const article = '/rl-sim2real/choosing-robot-training-data/';
const results = '#test-the-trained-policy';

async function openNewsRow(page: Page, id: string) {
  await page.goto('/now/#what-changed');
  const row = page.locator(`[data-now-row="${id}"]`);
  const archive = page.locator('#what-changed details:not([open])').filter({ has: row });
  if (await archive.count()) await archive.locator('summary').press('Enter');
  return row;
}

test('a phone reader can tell the selected policy from the full-data policy and the recorded replays', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const news = await openNewsRow(page, 'cast-cube-selection');
  await news.getByRole('link', { name: 'Compare the two sets of 600 examples' }).press('Enter');
  await expect(page).toHaveURL(new RegExp(article + results + '$'));
  const table = page.getByRole('table').filter({ has: page.getByRole('columnheader', { name: 'Training examples' }) });
  await expect(table.getByRole('row', { name: 'All 1,200 7' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'Random half 8' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'Replay scores and coverage 21' })).toBeVisible();
  expect(await table.locator('..').evaluate(region => region.scrollWidth <= region.clientWidth + 1)).toBe(true);

  const question = page.locator('[data-self-check]');
  await question.getByRole('radio', { name: /45 of 64/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('fixed commands');
  await question.getByRole('radio', { name: /7 of 30/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('all 1,200');
  await question.getByRole('radio', { name: /21 of 30/ }).press('Space');
  await expect(question.getByRole('status')).toContainText('own actions on hardware');
  await page.keyboard.press('Tab');
  const evidence = question.getByRole('link', { name: 'Check the physical policy results' });
  await expect(evidence).toBeFocused();
  await evidence.press('Enter');
  await expect(page.locator(results)).toBeInViewport();
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('the scene release leads to the simulated box trials and the original cube photograph', async ({ page }) => {
    const news = await openNewsRow(page, 'robohome-scenes');
    await news.getByRole('link', { name: 'Follow the box-carrying example' }).press('Enter');
    await expect(page.locator('#follow-a-box-through-a-simulated-home')).toBeInViewport();
    await expect(page.locator('article')).toContainText('ACT carried the box successfully once, π0.5 four times and GR00T N1.7 seven times');
    await expect(page.getByRole('link', { name: 'Compare generation and policy success' })).toHaveAttribute('href', 'https://arxiv.org/html/2611.37700v1#S6.T6');
    const question = page.locator('[data-self-check]');
    await question.locator('summary').press('Enter');
    await expect(question.locator('[data-reason]:visible')).toHaveCount(3);
    await question.getByRole('link', { name: 'Check the physical policy results' }).press('Enter');
    await expect(page.locator(results)).toBeInViewport();
    await page.getByRole('link', { name: 'See the simulated stack and the fallen cube at full size' }).press('Enter');
    await expect(page).toHaveURL(/\/images\/cube-stack-replay-2026\.png$/);
    expect(await page.locator('img').evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([1994, 484]);
  });

  test('the original paper figure shows both complete pairs on a phone and one strip on desktop', async ({ page }) => {
    await page.goto(article);
    const figure = page.locator('figure[data-image-id="cube-stack-replay-2026"]');
    await expect(figure.getByRole('img')).toHaveCount(1);
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      const frame = figure.locator('[data-paper-figure-frame]');
      await frame.scrollIntoViewIfNeeded();
      const image = frame.getByRole('img');
      await image.evaluate(element => (element as HTMLImageElement).decode());
      const outcomes = frame.locator('[data-paper-second-pair]');
      await expect(outcomes).toHaveCSS('display', width < 640 ? 'block' : 'none');
      const geometry = await frame.evaluate(element => {
        const box = element.getBoundingClientRect();
        const original = element.querySelector('img')!;
        const start = original.getBoundingClientRect();
        const secondPair = element.querySelector('[data-paper-second-pair]')!;
        const finish = secondPair.getBoundingClientRect();
        const paint = getComputedStyle(secondPair);
        return {
          width: box.width,
          firstWidth: start.width,
          leftCrop: getComputedStyle(original).objectFit === 'cover' && getComputedStyle(original).objectPosition === '0% 50%',
          startsAtLeft: Math.abs(start.left - box.left) < 1,
          secondPairHeight: finish.height,
          firstPairHeight: start.height,
          secondBelowFirst: finish.top >= start.bottom,
          showsRightHalf: paint.objectFit === 'cover' && paint.objectPosition === '100% 50%' && secondPair.getAttribute('src') === original.getAttribute('src'),
        };
      });
      expect(geometry.startsAtLeft).toBe(true);
      expect(geometry.firstWidth).toBeCloseTo(geometry.width, 0);
      if (width < 640) {
        expect(geometry.leftCrop).toBe(true);
        expect(geometry.showsRightHalf).toBe(true);
        expect(Math.abs(geometry.secondPairHeight - geometry.firstPairHeight)).toBeLessThanOrEqual(2);
        expect(geometry.secondBelowFirst).toBe(true);
      }
    }
  });

  test('a missing original leaves its whole description and caption readable at phone width', async ({ page }) => {
    await page.route('**/cube-stack-replay-2026.png', route => route.fulfill({ status: 404, body: 'Missing' }));
    await page.goto(article);
    const figure = page.locator('figure[data-image-id="cube-stack-replay-2026"]');
    await figure.scrollIntoViewIfNeeded();
    const image = figure.getByRole('img');
    await expect(image).toHaveAccessibleName(/The real cube lies on the mat/);
    await expect(figure.locator('figcaption')).toContainText('physical cube has dropped');
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete)).toBe(true);
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(0);
    const fits = await image.evaluate(img => img.getBoundingClientRect().width <= img.parentElement!.getBoundingClientRect().width);
    expect(fits).toBe(true);
  });
});
