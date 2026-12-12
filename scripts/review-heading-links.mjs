import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { publishedModules } from '../data/modules.ts';

const [output, widthArg = '390'] = process.argv.slice(2);
const width = Number(widthArg);
if (!output || !Number.isInteger(width) || width < 1) {
  throw new Error('Usage: node scripts/review-heading-links.mjs OUTPUT [WIDTH]');
}
const base = process.env.ROBOT_REVIEW_URL ?? 'http://127.0.0.1:3200';
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width, height: 844 },
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const rows = [];
  for (const { domain, slug } of publishedModules()) {
    const route = `/${domain}/${slug}/`;
    await page.goto(new URL(route, base).href);
    const headings = page.locator('article :is(h2, h3)[id]').filter({ has: page.locator('a[href^="#"]') });
    const ids = await headings.evaluateAll(nodes => nodes.map(node => node.id));
    assert(ids.length > 0, route);
    for (const id of ids) {
      const heading = page.locator(`article [id="${id}"]`);
      const nativeLink = heading.locator('a[href^="#"]').first();
      await expect(nativeLink).toHaveAttribute('href', `#${id}`);
      const copy = heading.locator('[data-heading-permalink]');
      await copy.press('Enter');
      await expect(heading.getByRole('status')).toHaveText('Copied');
      const address = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(new URL(address).href, new URL(`#${id}`, page.url()).href);
    }
    rows.push({ route, ids });
  }
  writeFileSync(output, JSON.stringify(rows, null, 2) + '\n');
  console.log(`${rows.length} articles, ${rows.reduce((n, row) => n + row.ids.length, 0)} section addresses copied at ${width}px`);
} finally {
  await browser.close();
}
