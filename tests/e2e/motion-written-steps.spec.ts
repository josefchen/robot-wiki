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
    await expect(comparison.getByRole('button', { name: /Copy link/ })).toHaveCount(0);
    const headingLink = comparison.getByRole('link', { name: 'What if speed stays fixed?' });
    await expect(headingLink).toHaveAttribute('href', '#what-if-speed-stays-fixed');
    const table = comparison.getByRole('table');
    await expect(table.getByRole('row', { name: '70 ms 430 ms 84 ms to spare' })).toBeVisible();
    await expect(table.getByRole('row', { name: '200 ms 300 ms 46 ms short' })).toBeVisible();
  });

  test('the espresso trace explains the two moments before scripts run', async ({ page }) => {
    await page.goto('/manipulation/rl-finetuning/');
    const frame = page.locator('[data-figure-frame="advantage-scrubber"]');
    await expect(frame.locator('figcaption')).toContainText('crooked at 12 s and fails to lock at 32 s');
    await expect(frame.getByRole('button')).toHaveCount(0);
    await frame.locator('[data-figure-fold=method] > summary').press('Enter');
    await expect(frame.getByText(/score at the end of the step minus the score at its start/)).toBeVisible();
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

test('the reduced-motion espresso comparison moves between the grip and the failed lock', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/manipulation/rl-finetuning/');
  const frame = page.locator('[data-figure-frame="advantage-scrubber"]');
  const grip = frame.getByRole('button', { name: 'Show grip at 12 s' });
  const failure = frame.getByRole('button', { name: 'Show failure at 32 s' });
  await grip.press('Enter');
  await expect(failure).toBeFocused();
  await expect(frame.getByRole('img')).toHaveAccessibleName(/12.0 seconds in the Grasp segment/);
  await failure.press('Space');
  await expect(grip).toBeFocused();
  await expect(frame.getByRole('img')).toHaveAccessibleName(/32.0 seconds in the Insert and lock segment/);
});

test('the corridor keeps its written result until the camera controls can change it', async ({ page }) => {
  const scripts = Promise.withResolvers<void>();
  await page.route('**/*.js*', async (route) => {
    await scripts.promise;
    await route.continue();
  });
  await page.goto('/adjacent/drones/', { waitUntil: 'commit' });
  const figure = page.locator('[data-figure-frame="perception-latency"]');
  try {
    await expect(figure.getByTestId('latency-plain-readout')).toContainText('1.3 m forward');
    await expect(figure.getByRole('button')).toHaveCount(0);
    await figure.locator('[data-figure-fold=method] > summary').press('Enter');
  } finally {
    scripts.resolve();
  }
  const event = figure.getByRole('button', { name: 'Event camera' });
  await expect(event).toBeVisible();
  await expect(figure.getByTestId('max-speed-readout')).toBeVisible();
  await event.press('Enter');
  await expect(figure.getByTestId('max-speed-readout')).toHaveText('21.94 m/s');
  await figure.getByRole('button', { name: '10 m/s²' }).press('Enter');
  await expect(figure.getByTestId('max-speed-readout')).toHaveText('13.88 m/s');
});

test('a section address remains copyable when the clipboard is unavailable', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/adjacent/drones/#sense-avoid');
  const heading = page.getByRole('heading', { name: 'What if speed stays fixed?' });
  const copy = heading.getByRole('button', { name: /Copy link/ });
  const address = new URL('#what-if-speed-stays-fixed', page.url()).href;
  await copy.press('Enter');
  await expect(heading.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await copy.press('Enter');
  const field = heading.getByRole('textbox', { name: 'Copy this section address' });
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(address);
  expect(await field.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd])).toEqual([0, address.length]);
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

test('native clip playback survives scripts arriving after the reader starts it', async ({ page }) => {
  const scripts = Promise.withResolvers<void>();
  await page.route('**/*', async route => {
    if (route.request().resourceType() === 'script') await scripts.promise;
    await route.continue();
  });
  const clip = page.locator('[data-motion-clip="kalman-episode"]');
  const video = clip.locator('video');
  try {
    await page.goto('/classical/state-estimation/', { waitUntil: 'commit' });
    await expect(video).toHaveAttribute('controls', '');
    await expect(clip.getByTestId('motion-clip-play')).toHaveCount(0);
    await expect(clip.locator('[data-motion-clip-poster]')).toHaveCount(0);
    await video.focus();
    await video.press('Space');
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0.2);
  } finally {
    scripts.resolve();
  }
  const pause = clip.getByRole('button', { name: 'Pause the run' });
  await expect(pause).toBeVisible();
  await expect(clip.locator('[data-motion-clip-poster]')).toHaveCount(0);
  await pause.press('Enter');
  await expect(video).toHaveJSProperty('paused', true);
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
