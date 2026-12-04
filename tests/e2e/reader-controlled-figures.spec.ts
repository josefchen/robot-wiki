import { expect, test, type Locator } from '@playwright/test';
import { waitForHydration } from './interaction-ready';

const figures = [
  ['adjacent/space', 'free-floating-arm'],
  ['data-hardware/hardware-taxonomy', 'gear-ratio-bench'],
  ['data-hardware/evaluation-crisis', 'trial-tally'],
  ['rl-sim2real/legged-locomotion', 'terrain-curriculum'],
  ['rl-sim2real/rl-for-robotics', 'replay-reuse'],
  ['rl-sim2real/sim2real-transfer', 'friction-transfer'],
  ['rl-sim2real/sim2real-transfer', 'teacher-student'],
] as const;

async function readerSees(figure: Locator) {
  return figure.evaluate((root) => ({
    controls: [...root.querySelectorAll('input, [aria-pressed="true"]')].map((control) =>
      control instanceof HTMLInputElement ? control.value : control.textContent),
    readout: root.querySelector('[data-figure-readout]')?.textContent,
    drawing: root.querySelector('[data-figure-stage] svg')?.innerHTML,
  }));
}

// An idle reader must have time to compare the drawing with its explanation.
// All seven previously had independent timers. Observation includes the
// drawing because two of the timers replayed it without changing the controls.
for (const [route, id] of figures) {
  test(`${id} holds the experiment still while the reader looks`, async ({ page }) => {
    await page.goto(`/${route}/`);
    const figure = page.locator(`[data-figure-frame="${id}"]`);
    await waitForHydration(figure.locator('button, input').first());
    await figure.scrollIntoViewIfNeeded();
    // Let the initial render and any in-view layout finish before sampling.
    await page.waitForTimeout(500);
    const initial = await readerSees(figure);
    for (const delay of [1700, 2400, 2600]) {
      await page.waitForTimeout(delay);
      const { drawing, controls, readout } = await readerSees(figure);
      expect(drawing === initial.drawing, 'drawing stays put').toBe(true);
      expect({ controls, readout }).toEqual({ controls: initial.controls, readout: initial.readout });
    }
  });
}

test('the gear bench gives the load result with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/data-hardware/hardware-taxonomy/');
  const gear = page.locator('[data-figure-frame="gear-ratio-bench"]');
  const run = gear.getByRole('button', { name: 'Run the lift' });
  await waitForHydration(run);
  await run.press('Enter');
  await expect(gear.locator('[data-figure-status]')).toContainText(/Model load limit: about [\d,]+ kg at 25 cm/);
});

const staticReplays = [
  ['adjacent/drones', 'perception-latency'],
  ['classical/calibration', 'time-offset-miss'],
  ['classical/grasp-planning', 'grasp-wrench-lab'],
  ['classical/ros2-for-ml-engineers', 'qos-queue-age'],
  ['classical/state-estimation', 'linearization-gap'],
  ['manipulation/action-chunking', 'latency-comparison'],
  ['manipulation/bc-foundations', 'compounding-error'],
  ['manipulation/diffusion-policy', 'receding-horizon'],
  ['manipulation/pi-line', 'flow-matching-trajectory'],
  ['manipulation/realtime-execution', 'execution-modes'],
  ['world-models/evaluation', 'action-conditioning'],
] as const;

for (const [route, id] of staticReplays) {
  test(`${id} explains its still when reduced motion is requested`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/${route}/`);
    const figure = page.locator(`[data-figure-frame="${id}"]`);
    await expect(figure.locator('[data-replay-motion]')).toBeHidden();
    await expect(figure.locator('[data-replay-still]')).toBeVisible();
    await expect(figure.locator('[data-replay-still]')).not.toHaveText('');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(figure.locator('[data-replay-motion]')).toBeVisible();
    await expect(figure.locator('[data-replay-still]')).toBeHidden();
  });
}

test('switching to reduced motion stops a queue replay already in progress', async ({ page }) => {
  await page.goto('/classical/ros2-for-ml-engineers/');
  const replay = page.getByTestId('qos-run');
  await waitForHydration(replay);
  await replay.press('Enter');
  await expect(replay).toHaveText('Stop the queue');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(replay).toHaveText('Run the queue');
  await expect(replay).toBeHidden();
});

test('arm labels wait for their joint positions on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/how-robots-work/#arm');
  await page.locator('[data-x="start"]').click();
  const stage = page.locator('[data-x="stage"]');
  await expect(stage.locator('canvas')).toBeVisible();
  await stage.evaluate(root => {
    new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement && node.matches('.tag') &&
              !node.style.transform && getComputedStyle(node).visibility === 'visible') {
            root.setAttribute('data-unplaced-label', node.textContent ?? '');
          }
        }
      }
    }).observe(root, { childList: true, subtree: true });
  });
  const next = page.locator('[data-next]');
  await next.click();
  await next.click();
  await page.getByRole('button', { name: 'Shoulder lift', exact: true }).click();
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator('.tag').filter({ hasText: 'Shoulder lift:' })).toBeVisible();
  await expect(stage).not.toHaveAttribute('data-unplaced-label', /./);
});
