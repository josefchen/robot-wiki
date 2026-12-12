import { expect, test } from '@playwright/test';

const taxonomy = '/world-models/taxonomy/';
const fields = ['Prediction', 'Representation', 'Training data', 'Example use', 'Systems'];

for (const javaScriptEnabled of [true, false]) {
  test('a phone can compare all five fields and follow a family with scripting ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 760 } });
    try {
      await page.goto(taxonomy + '#six-families-differ-in-what-they-predict');
      const table = page.getByRole('table', { name: 'World-model families' });
      const selector = page.getByLabel('Compare world models by');
      await selector.focus();
      for (const [index, field] of fields.entries()) {
        if (index) await selector.press('ArrowDown');
        await expect(table.getByRole('columnheader')).toHaveCount(2);
        await expect(table.getByRole('columnheader', { name: field, exact: true })).toBeVisible();
        await expect(table.getByRole('rowheader')).toHaveCount(6);
        expect(await table.evaluate(node => node.scrollWidth <= node.parentElement!.clientWidth + 1)).toBe(true);
      }
      await page.emulateMedia({ media: 'print' });
      await expect(selector).toBeHidden();
      await expect(table.getByRole('columnheader')).toHaveCount(6);
      await page.emulateMedia({ media: 'screen' });
      await table.getByRole('link', { name: 'Generative video' }).press('Enter');
      await expect(page.getByRole('heading', { name: 'Generative video: predict the pixels' })).toBeInViewport();
    } finally {
      await page.close();
    }
  });
}

test('the two comparisons keep both sides and their labels together on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  for (const [route, label] of [
    ['/rl-sim2real/why-rl-locomotion/', 'Six differences between walking and grasping as learning problems'],
    ['/rl-sim2real/reward-design-mpc/', 'Model-based and learned control comparison'],
  ]) {
    await page.goto(route);
    const table = page.getByRole('table', { name: label });
    await table.locator('tbody').nth(3).scrollIntoViewIfNeeded();
    for (const heading of await table.getByRole('columnheader').all()) {
      await expect(heading).toBeInViewport();
    }
    expect(await table.evaluate((node: HTMLTableElement) => {
      const bounds = node.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth && [...node.querySelectorAll('td')].every(cell =>
        cell.headers.split(' ').map(id => document.getElementById(id)?.getAttribute('scope')).join(' ') === 'rowgroup col');
    })).toBe(true);
  }
});

test('the 4 December market entry takes a keyboard reader to the original thesis and a documented factory', async ({ page }) => {
  await page.goto('/now/#what-changed');
  const story = page.locator('[data-now-row="rechtman-incidental-data"]');
  const closed = page.locator('#what-changed details:not([open])').filter({ has: story });
  if (await closed.count()) await closed.locator('summary').press('Enter');
  await expect(story.getByRole('link', { name: /Yoni Rechtman on incidental data producers/ })).toHaveAttribute('href', 'https://99d.substack.com/p/building-an-incidental-producer');
  await story.getByRole('link', { name: 'Follow a recording from a working car factory' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Can a factory earn money from footage it already records?' })).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Compare a buyer’s acceptance of 28,000 hours' })).toBeVisible();
});
