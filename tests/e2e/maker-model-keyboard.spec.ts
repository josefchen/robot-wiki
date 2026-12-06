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

    // Focus can arrive during Fiber's first fitted frame, before WebGL has painted it.
    const pixels = () => canvas.evaluate(async surface => {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return (surface as HTMLCanvasElement).toDataURL();
    });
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

test('a reader can inspect the SO-101 and retry when one file needed in five places fails', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const motor = '**/models/so101/assets/sts3215_03a_v1.glb';
  await page.route(motor, route => route.abort());
  await page.goto('/robots-in-3d/');
  const viewer = page.locator('[data-model-viewer="so-101"]');
  const still = viewer.locator('[data-model-still]');
  const original = await still.evaluate(async img => { await (img as HTMLImageElement).decode(); return (img as HTMLImageElement).currentSrc; });
  await expect(viewer.getByText('13 mesh files, 0.97 MB')).toBeVisible();
  await viewer.getByRole('button', { name: 'Load model' }).press('Enter');
  const retry = viewer.getByRole('button', { name: 'Try again' });
  await expect(retry).toBeFocused({ timeout: 20000 });
  await expect(retry).toHaveAccessibleDescription('Failed to load 5 of 17 parts.');
  await expect(still).toBeVisible();
  expect(await still.evaluate(img => (img as HTMLImageElement).currentSrc)).toBe(original);
  await page.unroute(motor);
  await retry.press('Enter');
  await expect(viewer.locator('canvas')).toBeFocused({ timeout: 20000 });
  await expect(still).toHaveCount(0);
});

test('a failed drawing surface keeps the still and offers a keyboard reload', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(getContext, canvas, args) {
        if (args[0] === 'webgl2' && canvas.closest('[data-model-viewer]')) return null;
        return Reflect.apply(getContext, canvas, args);
      },
    });
  });
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') pageErrors.push(message.text()); });
  await page.goto('/robots-in-3d/');
  const viewer = page.locator('[data-model-viewer="so-101"]');
  await viewer.getByRole('button', { name: 'Load model' }).press('Enter');
  const reload = viewer.getByRole('button', { name: 'Reload page' });
  await expect(reload).toBeFocused({ timeout: 20000 });
  await expect(reload).toHaveAccessibleDescription('The 3D viewer could not start.');
  await expect(viewer.locator('[data-model-still]')).toBeVisible();
  await expect(viewer.locator('canvas')).toHaveCount(0);
  await reload.press('Enter');
  await expect(viewer.getByRole('button', { name: 'Load model' })).toBeVisible();
  expect(pageErrors).toEqual([]);
});
