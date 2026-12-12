import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { getCitation } from '../data/citations.ts';
import { publishedModules } from '../data/modules.ts';

const [output, widthArg, mode = 'hydrated'] = process.argv.slice(2);
const width = Number(widthArg);
if (!output || !Number.isInteger(width) || width < 1 || !['hydrated', 'noscript'].includes(mode)) {
  throw new Error('Usage: node scripts/review-bibliographies.mjs OUTPUT WIDTH hydrated|noscript');
}
const base = process.env.ROBOT_REVIEW_URL ?? 'http://127.0.0.1:3200';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    javaScriptEnabled: mode === 'hydrated',
    viewport: { width, height: 844 },
    reducedMotion: 'reduce',
  });
  const report = [];
  for (const { domain, slug } of publishedModules()) {
    const route = `/${domain}/${slug}/`;
    await page.goto(new URL(route, base).href);
    await page.locator('[data-article-meta] a[href="#references-heading"]').press('Enter');
    await page.evaluate(() => document.fonts.ready);
    const entries = page.locator('li[id^="ref-"]');
    const count = await entries.count();
    const addresses = page.getByRole('checkbox', { name: 'Show all web addresses in full' });
    await expect(addresses).not.toBeChecked();
    await expect(entries.locator('[data-reference-host]:visible')).toHaveCount(count);
    await expect(entries.locator('[data-reference-url]:visible')).toHaveCount(0);
    await addresses.press('Space');
    await expect(addresses).toBeFocused();
    await expect(entries.locator('[data-reference-host]:visible')).toHaveCount(0);
    await expect(entries.locator('[data-reference-url]:visible')).toHaveCount(count);
    const references = await entries.evaluateAll(entries => entries.map(entry => {
      const link = entry.querySelector('[data-reference-source-link]');
      const url = entry.querySelector('[data-reference-url]');
      const passage = entry.querySelector('[data-reference-passage]');
      return {
        id: entry.id.slice(4),
        link: link.getAttribute('href'),
        host: entry.querySelector('[data-reference-host]').textContent,
        titleSize: parseFloat(getComputedStyle(link).fontSize),
        furtherReading: entry.dataset.furtherReading === 'true',
        passage: passage?.hash ?? null,
        passageSources: passage ? [...document.querySelectorAll(passage.hash)].map(mark => mark.closest('[data-cite-id]')?.dataset.citeId) : [],
        url: url.textContent,
        font: parseFloat(getComputedStyle(url).fontSize),
        overflow: url.scrollWidth - url.clientWidth,
        preview: entry.querySelector('[data-author-names]').textContent,
        hasToggle: Boolean(entry.querySelector('[data-author-toggle]')),
      };
    }));
    assert(references.length > 0, route);
    await addresses.press('Space');
    await page.emulateMedia({ media: 'print' });
    await expect(addresses).toBeHidden();
    await expect(entries.locator('[data-reference-url]:visible')).toHaveCount(count);
    await expect(entries.locator('[data-reference-host]:visible')).toHaveCount(0);
    await page.emulateMedia({ media: 'screen' });
    let expanded = 0;
    for (const ref of references) {
      const citation = getCitation(ref.id);
      const location = `${route}#ref-${ref.id}`;
      assert(citation, location);
      assert.equal(ref.link, citation.url, location);
      assert.equal(ref.host, new URL(citation.url).host, location);
      assert(ref.titleSize >= 16, location);
      assert.equal(ref.passage, ref.furtherReading ? null : '#cite-' + ref.id, location);
      assert.deepEqual(ref.passageSources, ref.furtherReading ? [] : [ref.id], location);
      assert.equal(ref.url, citation.url, location);
      assert(ref.font >= 14 && ref.overflow <= 1, location);
      if (!ref.hasToggle) {
        assert.equal(ref.preview, citation.authors.join(', '), location);
        continue;
      }
      const hidden = Number(/, and (\d+) more$/.exec(ref.preview)?.[1]);
      assert(hidden > 0 && hidden < citation.authors.length, location);
      const visible = citation.authors.length - hidden;
      assert.equal(ref.preview, `${citation.authors.slice(0, visible).join(', ')}, and ${hidden} more`, location);
      const entry = page.locator(`#ref-${ref.id}`);
      const toggle = entry.locator('[data-author-toggle]');
      if (mode === 'hydrated') {
        await toggle.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(entry.locator('[data-author-names]')).toHaveText(citation.authors.join(', '));
        await toggle.press('Space');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(entry.locator('[data-author-names]')).toHaveText(ref.preview);
        await expect(toggle).toBeFocused();
      } else {
        await expect(toggle).toBeHidden();
        const disclosure = entry.locator('details');
        const summary = disclosure.locator('summary');
        await expect(summary).toHaveText(`${hidden} remaining ${hidden === 1 ? 'author' : 'authors'}`);
        await summary.press('Enter');
        const names = disclosure.locator('span');
        await expect(names).toBeVisible();
        await expect(names).toHaveText(citation.authors.slice(visible).join(', '));
        await summary.press('Space');
        await expect(names).toBeHidden();
        await expect(summary).toBeFocused();
      }
      expanded++;
    }
    report.push({ route, sources: references.length, passages: references.filter(ref => ref.passage).length, expanded });
  }
  writeFileSync(output, JSON.stringify({ width, mode, routes: report }, null, 2) + '\n');
  const total = key => report.reduce((n, row) => n + row[key], 0);
  console.log(`${mode} at ${width}px: ${report.length} articles, ${total('sources')} source links, ${total('expanded')} bylines opened and closed`);
} finally {
  await browser.close();
}
