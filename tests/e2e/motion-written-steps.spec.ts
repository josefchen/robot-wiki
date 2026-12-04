import { expect, test } from '@playwright/test';

const scenes = [
  ['kalman-predict-update', '/classical/state-estimation/'],
  ['diffusion-denoising', '/manipulation/diffusion-policy/'],
  ['tactile-slip', '/frontier/dexterity/'],
  ['gait-support', '/rl-sim2real/legged-locomotion/'],
  ['batch-scale', '/rl-sim2real/parallel-sim-rl/'],
  ['jam-overhead', '/data-hardware/industrial-deployment/'],
] as const;

test.describe('written motion scenes', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('the former corridor player link opens the fixed-speed comparison without scripts', async ({ page }) => {
    await page.goto('/adjacent/drones/#sense-avoid');
    const figure = page.locator('[data-figure-frame="perception-latency"]');
    await expect(figure.getByRole('button')).toHaveCount(0);
    await expect(figure.locator('input[type=range]')).toHaveCount(0);
    await expect(figure.getByTestId('latency-plain-readout')).toContainText('1.3 m forward');
    const comparison = page.getByRole('region', { name: 'What if speed stays fixed?' });
    await expect(comparison.getByRole('heading', { level: 2 })).toBeInViewport();
    const table = comparison.getByRole('table');
    await expect(table.getByRole('row', { name: '70 ms 430 ms 84 ms to spare' })).toBeVisible();
    await expect(table.getByRole('row', { name: '200 ms 300 ms 46 ms short' })).toBeVisible();
  });

  test('every poster leads directly to its numbered explanation', async ({ page }) => {
    for (const [id, route] of scenes) {
      await page.goto(route);
      const frame = page.locator(`[data-motion-scene="${id}"]`);
      const link = frame.getByRole('link', { name: /^Read the \d+ steps$/ });
      const count = Number((await link.innerText()).match(/\d+/)?.[0]);
      await expect(frame.getByRole('button')).toHaveCount(0);
      await expect(frame.getByText('Scene timeline', { exact: true })).toHaveCount(0);
      await link.press('Enter');
      const steps = frame.getByRole('list', { name: /written steps$/ });
      await expect(steps).toBeInViewport();
      await expect(steps).toBeFocused();
      await expect(steps.getByRole('listitem')).toHaveCount(count);
    }
  });
});

test('reduced-motion activation keeps keyboard focus on the paused player', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/state-estimation/');
  const frame = page.locator('[data-motion-scene="kalman-predict-update"]');
  await frame.getByRole('button', { name: /^Open player for the motion scene/ }).press('Enter');
  const play = frame.getByRole('button', { name: 'Play the scene', exact: true });
  await expect(play).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(frame.getByTestId('motion-beat-readout')).toHaveText('4 / 5');
  await expect(play).toBeFocused();
});

test('written steps stay open and focused when delayed scripts arrive', async ({ page }) => {
  const downloads = Promise.withResolvers<void>();
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'script') await downloads.promise;
    await route.continue();
  });
  await page.goto('/classical/state-estimation/', { waitUntil: 'commit' });
  const frame = page.locator('[data-motion-scene="kalman-predict-update"]');
  const steps = frame.getByRole('list', { name: /written steps$/ });
  try {
    await frame.getByRole('link', { name: 'Read the 5 steps' }).press('Enter');
    await expect(steps).toBeFocused();
  } finally {
    downloads.resolve();
  }
  await expect(frame.getByTestId('motion-poster')).toBeVisible();
  await expect(steps).toBeFocused();
  await expect(steps).toBeInViewport();
  await expect(steps.getByRole('listitem')).toHaveCount(5);
});

test('each live scene shows its written captions in order', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [id, route] of scenes) {
    await page.goto(route);
    const frame = page.locator(`[data-motion-scene="${id}"]`);
    await frame.getByTestId('motion-poster').press('Enter');
    const play = frame.getByRole('button', { name: 'Play the scene', exact: true });
    await expect(play).toBeFocused();
    const method = frame.locator('[data-figure-fold="method"] > summary');
    await method.press('Enter');
    const list = frame.getByRole('list', { name: /written steps$/ });
    const captions = await list.getByRole('listitem').allTextContents();
    expect(captions.length).toBeGreaterThan(1);
    await method.press('Enter');
    await play.press('Home');
    for (const caption of captions) {
      // From Home the first arrow completes step one and presents its end state.
      await play.press('ArrowRight');
      await expect(frame.getByTestId('motion-caption')).toHaveText(caption);
    }
    await play.press('ArrowRight');
    await expect(frame.getByTestId('motion-caption')).toHaveText(captions.at(-1)!);
  }
});

test('the flight comparison links to all recorded checks by flight', async ({ page, request }) => {
  await page.goto('/classical/state-estimation/#does-a-95-region-contain-the-aircraft');
  const heading = page.getByRole('heading', { name: 'Does a 95% region contain the aircraft?' });
  await expect(heading).toBeInViewport();
  const table = page.getByRole('table', { name: 'Position checks across 18 flights' });
  await expect(table.getByRole('row')).toHaveCount(3);
  await expect(table.getByRole('cell', { name: '0.37 m' })).toHaveCount(2);
  const link = page.getByRole('link', { name: 'Download the 18 flight results (TSV)' });
  const response = await request.get((await link.getAttribute('href'))!);
  expect(response.ok()).toBe(true);
  const lines = (await response.text()).trim().split('\n');
  const columns = lines[0].split('\t');
  const rows = lines.slice(1).map((line) => line.split('\t'));
  expect(rows).toHaveLength(18);
  const total = (key: string) => rows.reduce((sum, row) => sum + Number(row[columns.indexOf(key)]), 0);
  expect(total('scheduled')).toBe(2256);
  for (const key of ['inside_original', 'inside_doubled_radii']) {
    const number = (field: string) => total(field).toLocaleString('en-US');
    await expect(table.getByText(new RegExp(`${number(key)} of ${number('matched')}`))).toBeVisible();
  }
});
