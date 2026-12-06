import { expect, test } from '@playwright/test';

for (const width of [320, 390, 1280]) {
  test(`the recording chart distinguishes physical runs from human recordings at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 860 });
    await page.goto('/data-hardware/data-bottleneck/');
    const tokenTitle = page.getByTestId('token-ruler').locator('text').first();
    await tokenTitle.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const topInset = await tokenTitle.evaluate(node => {
      const svg = (node as SVGTextElement).ownerSVGElement!;
      return node.getBoundingClientRect().top - svg.getBoundingClientRect().top;
    });
    expect(topInset).toBeGreaterThanOrEqual(1);
    const ruler = page.getByTestId('hours-ruler');
    const figure = page.locator('figure').filter({ has: ruler });
    await figure.getByText('Adjust more', { exact: true }).press('Enter');
    const physical = figure.getByRole('button', { name: 'Physical robot runs' });
    await expect(physical).toBeEnabled();
    await physical.press('Space');
    const selected = ruler.locator('[data-picked="true"]');
    await expect(selected).toHaveCount(3);
    await expect(selected).toHaveText(['DROID350', 'TRI lab arms468', 'AgiBot World2,976']);
    await figure.getByRole('button', { name: 'Human recordings' }).press('Enter');
    await expect(selected).toHaveCount(7);
    await expect(ruler.getByTestId('robot-marker-gen-1')).toHaveAttribute('data-picked', 'true');
    const label = ruler.getByTestId('robot-marker-gen-1').locator('text').first();
    const printedSize = await label.evaluate(node => {
      const text = node as SVGTextElement;
      return parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM()!.a;
    });
    expect(printedSize).toBeGreaterThanOrEqual(13.9);
    await figure.getByRole('button', { name: 'Private collections' }).press('Space');
    await expect(selected).toHaveText(['Xiaomiover 100,000', 'GEN-0over 270,000', 'GEN-1over 500,000']);
    await figure.getByRole('button', { name: 'Reset' }).press('Enter');
    await expect(selected).toHaveCount(10);
  });
}

test.describe('Reading the sources without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('the market example leads to the timed recording and the HEIR annotations', async ({ page }) => {
    await page.goto('/data-hardware/data-market/');
    await page.getByRole('link', { name: 'Compare a narration time with the action on camera' }).press('Enter');
    await expect(page).toHaveURL(/data-bottleneck\/#when-did-the-action-happen$/);
    await expect(page.getByRole('link', { name: 'Watch the wash' })).toHaveAttribute('href', /\/clips\/P01\/P01_102_8\.mp4$/);
    await expect(page.getByRole('link', { name: 'Full recording' })).toHaveAttribute('href', /P01_102\.MP4#t=16\.95,29\.36$/);
    await page.getByRole('link', { name: 'Follow one spoken request through five robot subtasks' }).press('Enter');
    await expect(page.getByRole('heading', { name: 'What comes with a spoken request?' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Download the annotations' })).toHaveAttribute('href', /[0-9a-f]{40}\/heir_annotations\.zip$/);
  });
});
