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
      const visible = frame.locator('img:visible');
      await expect(visible).toHaveCount(width < 640 ? 2 : 1);
      await visible.evaluateAll(images => Promise.all(images.map(image => (image as HTMLImageElement).decode())));
      const geometry = await frame.evaluate(element => {
        const box = element.getBoundingClientRect();
        const [start, finish] = Array.from(element.querySelectorAll('img'), img => img.getBoundingClientRect());
        return {
          width: box.width,
          firstWidth: start.width,
          startsAtLeft: Math.abs(start.left - box.left) < 1,
          endsAtRight: Math.abs(finish.right - box.right) < 1,
          secondBelowFirst: finish.top >= start.bottom,
        };
      });
      expect(geometry.startsAtLeft).toBe(true);
      expect(geometry.firstWidth).toBeCloseTo(geometry.width * (width < 640 ? 2 : 1), 0);
      if (width < 640) {
        expect(geometry.endsAtRight).toBe(true);
        expect(geometry.secondBelowFirst).toBe(true);
      }
    }
  });
});
