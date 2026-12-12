import { expect, test, type Page } from '@playwright/test';
import { setSlider } from './slider';

const articles = {
  reaching: '/classical/kinematics/',
  path: '/classical/motion-planning/',
  puppeteer: '/data-hardware/teleop-rigs/',
} as const;

async function openScene(page: Page, id: keyof typeof articles, article: boolean) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(article ? articles[id] : '/how-robots-work/#' + id);
  await page.waitForFunction((scene) => {
    const hook = (window as Window & { __explainer?: { id: string } }).__explainer;
    return hook?.id === scene;
  }, id);
  await page.locator('[data-x="start"]').press('Enter');
  await expect(page.locator('[data-x="stage"] canvas')).toBeVisible();
  await expect(page.locator('[data-x="status"]')).toBeHidden();
}

for (const article of [false, true]) {
  test.describe(article ? 'phone article embed' : 'desktop guided lesson', () => {
    test.use({
      viewport: article ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      hasTouch: article,
    });
    test.setTimeout(90_000);

    test('cup distance and angle operate the reaching experiment', async ({ page }) => {
      await openScene(page, 'reaching', article);
      await page.getByRole('button', { name: 'Step 2', exact: true }).press('Enter');
      const distance = page.getByRole('slider', { name: 'Cup distance' });
      const angle = page.getByRole('slider', { name: 'Cup angle' });
      const reading = page.locator('.explainers [data-readout]');
      await expect(distance).toHaveAttribute('aria-valuetext', '22 cm');
      await expect(reading).toContainText('Reached within 1 cm.');
      await distance.press('End');
      await expect(distance).toBeFocused();
      await expect(distance).toHaveAttribute('aria-valuetext', '60 cm');
      await expect(reading).toContainText('cm from the target');
      await angle.press('Home');
      await expect(angle).toHaveAttribute('aria-valuetext', '-180°');
      await angle.press('End');
      await expect(angle).toHaveAttribute('aria-valuetext', '180°');
      await page.getByRole('button', { name: 'Step 3', exact: true }).press('Enter');
      await expect(angle).toBeHidden();
      await page.locator('.explainers [data-predict]').getByRole('button', { name: 'No', exact: true }).press('Enter');
      await expect(distance).toHaveAttribute('aria-valuetext', '56 cm');
      await expect(page.locator('.explainers [data-predict] .explain')).toContainText('less than 48 cm');
      await page.getByRole('button', { name: 'Step 4', exact: true }).press('Enter');
      await expect(distance).toBeHidden();
    });

    test('moving either shelf coordinate checks the route before growing a new tree', async ({ page }) => {
      await openScene(page, 'path', article);
      await page.getByRole('button', { name: 'Step 5', exact: true }).press('Enter');
      const side = page.getByRole('slider', { name: 'Shelf sideways' });
      const depth = page.getByRole('slider', { name: 'Shelf depth' });
      const reading = page.locator('.explainers [data-readout]');
      await expect(side).toHaveAttribute('aria-valuetext', '2 cm');
      await expect(depth).toHaveAttribute('aria-valuetext', '22 cm');
      for (const [control, key, value] of [[side, 'Home', '-20 cm'], [depth, 'End', '28 cm'], [side, 'End', '20 cm'], [depth, 'Home', '-18 cm']] as const) {
        await control.press(key);
        await expect(control).toHaveAttribute('aria-valuetext', value);
        await expect(reading).toContainText(/The previous path (hits the moved shelf|stays clear)/);
        await expect(reading).toContainText(/New tree|No path found/);
      }
      await page.getByRole('button', { name: 'Step 4', exact: true }).press('Enter');
      await expect(depth).toBeHidden();
    });

    test('a reader can pick up the block, place it and control a recording', async ({ page }) => {
      await openScene(page, 'puppeteer', article);
      const reach = page.getByRole('slider', { name: 'Hand reach' });
      const height = page.getByRole('slider', { name: 'Hand height' });
      const reading = page.locator('.explainers [data-readout]');
      await height.press('Home');
      await expect(height).toHaveAttribute('aria-valuetext', '1.3 cm');
      await setSlider(reach, 15);
      await setSlider(height, 1.7);
      await expect(reading).toContainText('Block held.');
      await setSlider(height, 14);
      await expect(reading).toContainText(/Follower tip 1[4-7] cm out, 1[3-5] cm high/);
      await setSlider(reach, 27.5);
      await expect(reading).toContainText(/Follower tip 2[6-9] cm out, 1[3-5] cm high/);
      await setSlider(height, 1.7);
      await expect(reading).toContainText('Block on its mark.');
      await page.getByRole('button', { name: 'Step 2', exact: true }).press('Enter');
      await page.getByRole('button', { name: 'Record again' }).press('Enter');
      await reach.press('ArrowRight');
      await expect(reading).toContainText(/Recording [1-9]\d* modeled samples/);
      await page.getByRole('button', { name: 'Stop', exact: true }).press('Enter');
      const saved = (await reading.innerText()).match(/Recorded (\d+) modeled samples/);
      expect(Number(saved?.[1])).toBeGreaterThan(0);
      expect(Number(saved?.[1])).toBeLessThan(150);
      await expect(reading).toContainText('Recorded ' + saved![1] + ' modeled samples');
    });
  });
}
