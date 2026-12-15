import { expect, test } from '@playwright/test';

const guide = '/classical/active-perception-in-clutter/';
const optics = '/classical/perception/';

for (const scripts of [true, false]) {
  test.describe(scripts ? 'Scripted reading' : 'Static reading', () => {
    test.use({ javaScriptEnabled: scripts, contextOptions: { reducedMotion: 'reduce' } });

    test('the news leads to the two methods with identical finish counts', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/now/#what-changed');
      const row = page.locator('[data-now-row="post-grasp-retrieval"]');
      const archive = page.locator('#what-changed details:not([open])').filter({ has: row });
      if (await archive.count()) await archive.locator(':scope > summary').press('Enter');
      await row.getByRole('link', { name: 'Compare what moved around the gripper', exact: true }).press('Enter');
      await expect(page).toHaveURL(/active-perception-in-clutter\/#which-way-out-moves-the-pile-less$/);
      const table = page.getByRole('table').filter({ has: page.getByRole('columnheader', { name: 'Neighbour movement' }) });
      await expect(table.getByRole('row').nth(2)).toHaveText(/10\/10.*17\.50 cm/);
      await expect(table.getByRole('row').last()).toHaveText(/10\/10.*9\.39 cm/);
      const question = page.locator('[data-self-check]');
      if (scripts) {
        await question.getByRole('radio', { name: 'Selected views and geometry, at 9.39 cm' }).press('Space');
        await expect(question.getByRole('status')).toContainText('9.39 cm and 17.50 cm');
        await question.getByRole('radio', { name: 'Selected views and geometry, at 9.39 cm' }).press('Tab');
        const result = question.getByRole('link', { name: 'Read the two physical results' });
        await expect(result).toBeFocused();
        await result.press('Enter');
        await expect(page.locator('#which-way-out-moves-the-pile-less')).toBeInViewport();
      } else {
        await question.locator('summary').press('Enter');
        await expect(question.locator('[data-reason][data-correct]').getByText(/9.39 cm and 17.50 cm/)).toBeVisible();
      }
    });

    test('the photographs show the two original panels with readable labels and a full-size source', async ({ page }) => {
      await page.goto(guide);
      const figure = page.locator('figure[data-image-id="claro-cherry-can"]');
      const photographs = figure.getByRole('img');
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        await photographs.first().scrollIntoViewIfNeeded();
        await expect(photographs).toHaveCount(2);
        const frames = await photographs.evaluateAll((images) => images.map((image) => {
          const frame = image.parentElement!.getBoundingClientRect();
          const photo = image.getBoundingClientRect();
          return {
            left: frame.left, top: frame.top, right: frame.right,
            x: (frame.left - photo.left) * 2868 / photo.width,
            y: (frame.top - photo.top) * 1884 / photo.height,
          };
        }));
        expect(Math.abs(frames[0].x - 1590)).toBeLessThan(1);
        expect(Math.abs(frames[1].y - 1200)).toBeLessThan(1);
        if (width === 1280) expect(frames[0].top).toEqual(frames[1].top);
        else expect(frames[1].top).toBeGreaterThan(frames[0].top);
        expect(frames.every((frame) => frame.left >= 0 && frame.right <= width)).toBe(true);
      }
      const original = page.getByRole('link', { name: 'Inspect all seven actions in the original figure' });
      await original.press('Enter');
      await expect(page).toHaveURL(/\/images\/claro-cherry-can\.png$/);
    });

    test('the optics lesson explains the miss with or without live controls', async ({ page }) => {
      await page.goto(optics);
      const figure = page.locator('[data-figure-frame="perception-error-budget"]');
      if (scripts) {
        const distance = figure.getByTestId('perception-distance-slider');
        await distance.press('End');
        await expect(figure.locator('[data-readout]')).toContainText('13.1 millimeters');
        await distance.press('Home');
        await expect(figure.locator('[data-readout]')).toContainText('1.3 millimeters');
      } else {
        await expect(figure.locator('input,button')).toHaveCount(0);
        await expect(figure.locator('[data-perception-comparison]')).toContainText('13.1 millimeters at 1.50 meters');
        await figure.getByText('Adjust more', { exact: true }).press('Enter');
        await expect(figure.getByTestId('perception-total-readout')).toBeVisible();
      }
      const transfer = page.getByRole('link', { name: 'Follow a robot looking for a can of cherries' });
      await transfer.press('Enter');
      await expect(page).toHaveURL(/active-perception-in-clutter\/#find-the-can-of-cherries$/);
    });
  });
}

test('choosing reduced motion during a camera move settles at the selected distance', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(optics);
  await page.clock.install();
  const figure = page.locator('[data-figure-frame="perception-error-budget"]');
  const reading = figure.locator('[data-readout]');
  await figure.getByTestId('perception-distance-slider').press('End');
  await page.clock.runFor(32);
  await expect(reading).not.toHaveText(/at 1\.50 meters/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(50);
  await expect(reading).toHaveText('0.5 degrees at 1.50 meters · misses by 13.1 millimeters');
});
