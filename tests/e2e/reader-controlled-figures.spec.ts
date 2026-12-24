import { expect, test, type Locator } from '@playwright/test';
import { waitForHydration } from './interaction-ready';
import { setSlider } from './slider';

const figures = [
  ['adjacent/space', 'free-floating-arm'],
  ['data-hardware/hardware-taxonomy', 'gear-ratio-bench'],
  ['data-hardware/evaluation-crisis', 'trial-tally'],
  ['rl-sim2real/legged-locomotion', 'terrain-curriculum'],
  ['rl-sim2real/rl-for-robotics', 'replay-reuse'],
  ['rl-sim2real/sim2real-transfer', 'friction-transfer'],
  ['rl-sim2real/sim2real-transfer', 'teacher-student'],
] as const;

test('the floor readout agrees with both poses at the tipping threshold', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/rl-sim2real/sim2real-transfer/');
  const figure = page.locator('[data-figure-frame="friction-transfer"]');
  const floor = figure.getByRole('slider', { name: /real floor/i });
  await expect(floor).toBeEnabled();
  await setSlider(floor, 69);
  await floor.press('ArrowRight');
  await expect(floor).toHaveAttribute('aria-valuetext', /friction 0.70: one-floor robot 52%, many-floor robot 74%/);
  await expect(figure.getByTestId('friction-note')).toContainText('Both robots stand.');
  await expect(figure.getByTestId('friction-note')).toBeVisible();
  for (const walker of ['back', 'front']) {
    await expect(figure.getByTestId('walker-' + walker)).toHaveAttribute('data-pose', 'standing');
  }
  await figure.getByText('Adjust more', { exact: true }).press('Enter');
  await setSlider(figure.getByRole('slider', { name: /range of practice floors/i }), 20);
  await setSlider(floor, 50);
  await figure.getByText('How this was made', { exact: true }).press('Enter');
  await expect(figure.getByTestId('dr-readout')).toHaveText('just under 50%');
  await expect(figure.getByTestId('friction-note')).toContainText('Both robots topple.');
  await expect(figure.getByTestId('walker-front')).toHaveAttribute('data-pose', 'toppled');
});

test('switching simulators draws the selected measurement at the next paint', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/rl-sim2real/sim2real-transfer/');
  const figure = page.locator('[data-figure-frame="scanned-twin-check"]');
  const plot = figure.getByTestId('twin-stage');
  for (const [id, value] of [['tuned', 0.844], ['scanned', 0.18]] as const) {
    const button = figure.getByTestId('twin-sim-' + id);
    await expect(button).toBeEnabled();
    const measurement = await plot.evaluateHandle(svg => ({
      next: new Promise<number[]>(resolve => {
        svg.closest('figure')!.addEventListener('click', () => requestAnimationFrame(() => {
          // Painted lengths: the bar against the axis from 0 to 1 below it.
          const bar = svg.querySelector('[data-testid="twin-bar"]')!.getBoundingClientRect();
          const axis = svg.querySelector('[data-chart-axes] line')!.getBoundingClientRect();
          resolve([Number(svg.getAttribute('data-correlation')), bar.width / axis.width]);
        }), { once: true });
      }),
    }));
    await button.press('Enter');
    const [label, fraction] = await measurement.evaluate(reading => reading.next);
    await measurement.dispose();
    expect(label).toBe(value);
    expect(fraction).toBeCloseTo(value, 3);
  }
});

test('changing the EgoScale preset updates the accessible measurement and projection', async ({ page }) => {
  await page.goto('/frontier/generalization/');
  const figure = page.locator('[data-figure-frame="egoscale-scaling"]');
  const measured = figure.getByTestId('egoscale-preset-measured');
  const chart = figure.getByRole('img');
  await waitForHydration(measured);
  await expect(chart).toHaveAccessibleDescription(/250,000 hours.*exceeds 100%/);
  await measured.press('Enter');
  await expect(chart).toHaveAccessibleDescription('At 20,000 hours the measured average task completion was 71%.');
  await figure.getByTestId('egoscale-preset-five').press('Enter');
  await expect(chart).toHaveAccessibleDescription(/100,000 hours.*predicts 89%/);
});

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

test('the gear bench distinguishes static load and unloaded speed with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/data-hardware/hardware-taxonomy/');
  const gear = page.locator('[data-figure-frame="gear-ratio-bench"]');
  const run = gear.getByRole('button', { name: 'Turn the empty joint' });
  await waitForHydration(run);
  await run.press('Enter');
  await expect(gear.locator('[data-readout]')).toContainText('Unloaded speed 517 turns a minute');
  await gear.getByRole('button', { name: 'Show the loaded lever' }).press('Enter');
  await expect(gear.locator('[data-readout]')).toContainText('Holding 5 kg at rest');
});

test('a shallow stiff press stays intact and the next depth step crosses the vial threshold', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/control/');
  const lab = page.getByTestId('impedance-lab');
  const torque = lab.getByTestId('impedance-hardware-torque');
  await waitForHydration(torque);
  await torque.press('ArrowLeft');
  await expect(lab.getByTestId('impedance-hardware-position')).toBeChecked();
  await expect(lab.getByTestId('impedance-stiffness-slider')).toBeDisabled();
  const depth = lab.getByTestId('impedance-depth-slider');
  await expect(depth).toBeVisible();
  await depth.press('Home');
  await expect(depth).toHaveAttribute('aria-valuetext', '0.05 millimeters');
  await expect(lab.getByTestId('impedance-peak-readout')).toHaveText('20.0 N');
  await expect(lab.getByTestId('impedance-crack')).toHaveCSS('opacity', '0');
  await depth.press('ArrowRight');
  await expect(lab.getByTestId('impedance-peak-readout')).toHaveText('40.0 N');
  await expect(lab.getByTestId('impedance-crack')).toHaveCSS('opacity', '1');
});

test('changing motion preference during the press reveals the final reading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/classical/control/');
  const lab = page.getByTestId('impedance-lab');
  const stiffness = lab.getByTestId('impedance-stiffness-slider');
  await waitForHydration(stiffness);
  await stiffness.press('End');
  await expect(lab.locator('[data-readout]')).toContainText('Pressing');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(lab.locator('[data-readout]')).toContainText('Peak push 166.2');
  await expect(lab.locator('[data-anatomy-hint]')).toContainText('Change a setting');
});

const replayComparisons = [
  ['manipulation/hierarchical', 'hierarchy-timescales'],
  ['data-hardware/evaluation-crisis', 'reliability-compounding'],
  ['world-models/world-models-vs-simulators', 'planner-exploit'],
  ['manipulation/rl-finetuning', 'noise-or-edit'],
  ['frontier/generalization', 'scene-split'],
  ['manipulation/robot-learning-roadmap', 'delta-frame'],
  ['classical/ros2-for-ml-engineers', 'ros2-interfaces'],
] as const;

for (const [route, id] of replayComparisons) {
  test(`${id} keeps the comparison selectable when motion is reduced mid-replay`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/${route}/`);
    const figure = page.locator(`[data-figure-frame="${id}"]`).first();
    const replay = figure.locator('[data-replay-motion]');
    await waitForHydration(replay);
    await replay.press('Enter');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(replay).toBeHidden();
    const choice = figure.locator('button[aria-pressed="false"]').first();
    await expect(choice).toBeVisible();
    const name = await choice.textContent();
    await choice.press('Space');
    await expect(figure.getByRole('button', { name: name!, exact: true })).toHaveAttribute('aria-pressed', 'true');
    const scene = figure.locator('[data-figure-stage] svg').first();
    const drawing = await scene.innerHTML();
    await page.waitForTimeout(200);
    expect(await scene.innerHTML()).toBe(drawing);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(replay).toBeVisible();
  });
}

const staticReplays = [
  ['adjacent/drones', 'perception-latency'],
  ['classical/calibration', 'time-offset-miss'],
  ['classical/grasp-planning', 'grasp-wrench-lab'],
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

test('switching to reduced motion stops a grasp replay already in progress', async ({ page }) => {
  await page.goto('/classical/grasp-planning/');
  const replay = page.getByTestId('grasp-run');
  await waitForHydration(replay);
  await replay.press('Enter');
  await expect(replay).toHaveText('Stop the pull test');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(replay).toHaveText('Run the pull test');
  await expect(replay).toBeHidden();
});

test('a reader can change the backlog and capacity independently by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/ros2-for-ml-engineers/');
  const figure = page.locator('[data-figure-frame="qos-queue-age"]');
  const arrivals = figure.getByRole('slider', { name: 'Frames since the queue was empty' });
  const reading = figure.locator('[data-figure-readout]');
  await waitForHydration(arrivals);
  const source = figure.getByRole('link', { name: 'ROS 2 queue settings' });
  await expect(source).toBeVisible();
  expect(await source.evaluate(a => a.getBoundingClientRect().height)).toBeGreaterThanOrEqual(24);
  await expect(reading).toContainText('Frame 1 is 300 milliseconds old');
  await arrivals.press('Home');
  await expect(reading).toHaveText('No frame to read yet.');
  await arrivals.press('ArrowRight');
  await expect(reading).toContainText('Frame 1 is 0 milliseconds old');
  await arrivals.press('End');
  await expect(reading).toContainText('Frame 3 is 300 milliseconds old');
  await figure.getByRole('button', { name: 'Keep newest' }).press('Enter');
  await expect(reading).toContainText('Frame 12 is 0 milliseconds old');
  await expect(arrivals).toHaveValue('12');
  await figure.locator('[data-figure-fold="method"] > summary').press('Enter');
  const table = figure.getByRole('table');
  await expect(table.getByRole('row', { name: 'Keep last 10 3 300' })).toBeVisible();
  await expect(table.getByRole('row', { name: 'Keep newest 12 0' })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await table.evaluate(t => t.getBoundingClientRect().width - t.parentElement!.clientWidth)).toBeLessThanOrEqual(1);
});

test('each displayed action command predicts its word, decoded centre and signed change', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/manipulation/vla-models/');
  const figure = page.locator('[data-figure-frame="action-tokenization"]');
  const moment = figure.getByRole('slider');
  await waitForHydration(moment);
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  await figure.locator('[data-figure-fold="method"] > summary').press('Enter');
  const data = figure.locator('[data-chart-form="state"]');
  await expect(data.locator('dl')).toBeVisible();
  const sample = figure.getByRole('table', { name: 'Sampled commands for the selected motion' });
  await expect(sample.getByRole('rowheader', { name: '8 (selected)' })).toBeVisible();
  expect(await sample.locator('..').evaluate(region => region.scrollWidth - region.clientWidth)).toBeLessThanOrEqual(1);
  const motions = figure.getByRole('group', { name: 'Action dimension' }).getByRole('button');
  await expect(motions).toHaveCount(7);
  for (const motion of await motions.all()) {
    await motion.press('Enter');
    await moment.press('Home');
    for (let index = 0; index < 16; index++) {
      if (index) await moment.press('ArrowRight');
      const command = await figure.getByTestId('tok-value-readout').innerText();
      const word = Math.min(255, Math.floor((Number(command) + 1) * 128));
      const centre = (word + 0.5) / 128 - 1;
      const change = centre - Number(command);
      await expect(figure.getByTestId('tok-token-readout')).toHaveText(`word ${word}`);
      await expect(data.locator('dd')).toHaveText([
        `${index + 1} of 16`, await motion.innerText(), command,
        String(word), centre.toFixed(4), `${change >= 0 ? '+' : ''}${change.toFixed(4)}`,
      ]);
    }
  }
});

test('reducing motion during a seven-word write completes exactly one move and keeps focus', async ({ page }) => {
  const time = Date.UTC(2026, 0, 1);
  await page.clock.install({ time: new Date(time) });
  await page.goto('/manipulation/vla-models/');
  const figure = page.locator('[data-figure-frame="action-tokenization"]');
  const write = figure.getByTestId('tok-write');
  const slider = figure.getByRole('slider');
  await waitForHydration(write);
  await expect(write).toBeEnabled();
  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', '16 of 16');
  await page.clock.pauseAt(new Date(time + 60_000));
  await write.press('Enter');
  await page.clock.runFor(640);
  await expect(figure.locator('[data-tok-phase]')).toHaveText(/Writing moment 1, word 2 of 7/);
  await expect(figure.locator('[data-readout]')).toContainText('Last complete move, moment 16');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(64);
  await expect(write).toHaveText('Write the next moment');
  await expect(slider).toHaveAttribute('aria-valuetext', '1 of 16');
  await expect(write).toBeFocused();
  await page.clock.runFor(4_000);
  await expect(slider).toHaveAttribute('aria-valuetext', '1 of 16');
  await write.press('Enter');
  await expect(slider).toHaveAttribute('aria-valuetext', '2 of 16');
});

test('the action rack explains a complete move with JavaScript disabled', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto('/manipulation/vla-models/');
    const figure = page.locator('[data-figure-frame="action-tokenization"]');
    await expect(figure.locator('[data-figure-still]')).toBeVisible();
    await expect(figure.getByTestId('tok-write')).toBeHidden();
    await figure.locator('[data-figure-fold="method"] > summary').press('Enter');
    const data = figure.locator('[data-chart-form="state"]');
    await expect(data.locator('dl')).toBeVisible();
    await expect(data.locator('dd')).toHaveText(['8 of 16', 'forward/back', '-0.0561', '120', '-0.0586', '-0.0025']);
  } finally {
    await page.close();
  }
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
