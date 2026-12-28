import { expect, test } from '@playwright/test';
import { pressSelectKey } from './helpers/select-keys';

const comparisons = [
  ['/adjacent/drones/', 'Compare control families by'],
  ['/adjacent/autonomous-vehicles/', 'Compare driving stages by'],
  ['/classical/motion-planning/', 'Compare arm planners by'],
  ['/classical/motion-planning/', 'Compare full-body planners by'],
  ['/data-hardware/data-bottleneck/', 'Compare scaling results by'],
  ['/data-hardware/research-arms-compared/', 'Compare arm specifications by'],
  ['/data-hardware/research-arms-compared/', 'Compare arm interfaces and prices by'],
  ['/data-hardware/teleop-rigs/', 'Show rig column'],
  ['/frontier/competing-theses/', 'Compare the evidence by'],
  ['/rl-sim2real/motion-retargeting/', 'Compare tools by'],
  ['/classical/kinematics/', 'Compare solvers by'],
  ['/classical/perception/', 'Compare depth sensors by'],
  ['/classical/state-estimation/', 'Compare learned estimators by'],
  ['/data-hardware/data-bottleneck/', 'Compare training approaches by'],
  ['/manipulation/pi-line/', 'Compare π models by'],
  ['/world-models/model-based-robot-learning/', 'Compare robot training studies by'],
  ['/manipulation/deformable-objects/', 'Compare hardware tests by'],
  ['/manipulation/deformable-objects/', 'Compare commercial machines by'],
  ['/manipulation/contact-rich-assembly/', 'Compare insertion results by'],
  ['/adjacent/agricultural-robots/', 'Compare harvesting trials by'],
  ['/adjacent/construction-robots/', 'Compare construction robots by'],
  ['/data-hardware/robot-computers/', 'Compare robot computers by'],
  ['/data-hardware/lerobot/', 'Compare LeRobot releases by'],
  ['/data-hardware/robot-hands-and-grippers/', 'Compare grippers by'],
  ['/data-hardware/egocentric-video/', 'Compare video collections by'],
  ['/adjacent/home-robots/', 'Compare home robots by'],
  ['/adjacent/underwater-robots/', 'Compare underwater vehicles by'],
  ['/adjacent/collaborative-robots/', 'Compare cobots by'],
  ['/data-hardware/robot-benchmarks/', 'Compare benchmarks by'],
  ['/frontier/robotics-in-2026/', 'Compare 2026 counts by'],
  ['/frontier/robotics-in-2026/', 'Compare robots with hands by'],
  ['/frontier/robotics-in-2026/', 'Compare outside tests by'],
  ['/frontier/robotics-in-2026/', 'Compare rules by'],
  ['/frontier/robotics-in-2026/', 'Compare promises by'],
  ['/data-hardware/robot-data-formats/', 'Compare formats by'],
  ['/manipulation/gpt-6-3-astra/', 'Compare GPT-6.3 Astra tests by'],
  ['/manipulation/gpt-6-3-astra/', 'Compare Astra versions by'],
  ['/world-models/nvidia-cosmos/', 'Compare Cosmos releases by'],
  ['/world-models/nvidia-cosmos/', 'Compare Cosmos speeds by'],
] as const;

test.describe('Reading comparative results on a phone without scripting', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 844 }, contextOptions: { reducedMotion: 'reduce' } });

  for (const [route, label] of comparisons) {
    test(label, async ({ page }) => {
      await page.goto(route);
      const regions = page.locator('[data-reading-fields]').filter({ has: page.locator('label', { hasText: label }) });
      await expect(regions).toHaveCount(1);
      for (const region of await regions.all()) {
        const selector = region.getByRole('combobox', { name: label, exact: true });
        const table = region.getByRole('table');
        const headers = await table.locator('thead th').allTextContents();
        const fields = await selector.locator('option').allTextContents();
        expect(fields).toEqual([...headers.slice(1), 'All columns']);
        const rowCount = await table.getByRole('row').count();

        await selector.focus();
        await pressSelectKey(selector, 'Home');
        for (const [i, field] of fields.slice(0, -1).entries()) {
          if (i > 0) await pressSelectKey(selector, 'ArrowDown');
          await expect(table.getByRole('columnheader')).toHaveCount(2);
          await expect(table.getByRole('columnheader').last()).toHaveText(field);
          expect(await table.evaluate(el => el.scrollWidth <= el.parentElement!.clientWidth + 1)).toBe(true);
          await expect(table.getByRole('row')).toHaveCount(rowCount);
        }

        await pressSelectKey(selector, 'End');
        await expect(table.getByRole('columnheader')).toHaveCount(headers.length);
        await pressSelectKey(selector, 'Home');
        await page.emulateMedia({ media: 'print' });
        await expect(selector).toBeHidden();
        await expect(table.getByRole('columnheader')).toHaveCount(headers.length);
        await page.emulateMedia({ media: 'screen' });
      }
    });
  }
});

test('the rig comparison keeps its active sort when a different column is shown', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/data-hardware/teleop-rigs/');
  const region = page.locator('[data-reading-fields]');
  const selector = region.getByRole('combobox', { name: 'Show rig column' });
  await region.getByRole('button', { name: 'Sort by Cost' }).press('Enter');
  const row = region.getByRole('row').nth(1);
  await expect(row).toContainText('ALOHA-class');
  await selector.selectOption('Sources');
  await expect(region.locator('caption')).toContainText('Sorted by cost, descending');
  await expect(row.getByRole('link', { name: 'ACT recording setup' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset', exact: true }).first().press('Enter');
  await expect(selector).toHaveValue('Cost');
  await expect(row).toContainText('GELLO');
});
