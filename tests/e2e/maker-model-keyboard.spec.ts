import { expect, test } from '@playwright/test';

const placements = [
  { route: '/robots-in-3d/', id: 'so-101', width: 390 },
  { route: '/robots-in-3d/', id: 'unitree-g1', width: 1280 },
  { route: '/companies/unitree/', id: 'unitree-g1', width: 390 },
] as const;

for (const { route, id, width } of placements) {
  test(`a keyboard reader can turn ${id} after loading it on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    const viewer = page.locator(`[data-model-viewer="${id}"]`);
    await viewer.getByRole('button', { name: 'Load model' }).press('Enter');
    const canvas = viewer.locator('canvas');
    await expect(canvas).toBeFocused({ timeout: 20000 });
    await expect(viewer.getByText('Arrow keys turn the view. + and − zoom.')).toBeVisible();

    const pixels = () => canvas.evaluate(surface => (surface as HTMLCanvasElement).toDataURL());
    const home = await pixels();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await pixels()) !== home).toBe(true);
    await page.keyboard.press('Tab');
    const reset = viewer.getByRole('button', { name: 'Reset view' });
    await expect(reset).toBeFocused();
    await reset.press('Enter');
    await expect.poll(async () => (await pixels()) === home).toBe(true);
  });
}
