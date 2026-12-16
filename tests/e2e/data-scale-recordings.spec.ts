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

