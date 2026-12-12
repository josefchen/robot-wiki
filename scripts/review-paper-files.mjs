// Open each paper figure from its article, read the original image, and return to the passage.
import assert from 'node:assert/strict';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { getImage } from '../data/images.ts';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';

const [destination, widthArg = '390'] = process.argv.slice(2);
const width = Number(widthArg);
if (!destination || !Number.isInteger(width) || width <= 0) {
  throw new Error('Usage: node scripts/review-paper-files.mjs OUTPUT.json [WIDTH]');
}
const phone = width < 640;
const server = await startStaticExportServer('out', 0);
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:' + server.port,
    viewport: { width, height: phone ? 844 : 900 },
    hasTouch: phone,
    isMobile: phone,
    javaScriptEnabled: false,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const placements = [];
  const files = new Set();
  for (const file of globSync('*/*/index.html', { cwd: 'out' }).sort()) {
    if (!readFileSync(join('out', file), 'utf8').includes('data-figure-kind="paper-figure"')) continue;
    const route = '/' + file.slice(0, -'index.html'.length);
    await page.goto(route);
    const figures = page.locator('[data-article-body] figure[data-figure-kind="paper-figure"]');
    const count = await figures.count();
    for (let index = 0; index < count; index++) {
      const figure = figures.nth(index);
      const id = await figure.getAttribute('data-image-id');
      const entry = getImage(id);
      assert(entry, route + ' has no registered image for ' + id);
      const link = figure.getByRole('link', { name: entry.fullSizeLabel, exact: true });
      assert.equal(await link.getAttribute('href'), entry.file, route + ' ' + id);
      const navigation = page.waitForURL(url => url.pathname === entry.file);
      if (phone) await link.tap();
      else await link.press('Enter');
      await navigation;
      const dimensions = await page.locator('img').evaluate(img => [img.naturalWidth, img.naturalHeight]);
      assert.deepEqual(dimensions, [entry.width, entry.height], entry.file);
      if (!files.has(entry.file)) {
        const response = await context.request.get(entry.file);
        assert.equal(response.status(), 200, entry.file);
        assert.deepEqual(await response.body(), readFileSync(join('public', entry.file)), entry.file);
        files.add(entry.file);
      }
      await page.goBack();
      assert.equal(new URL(page.url()).pathname, route);
      placements.push({ route, id, label: entry.fullSizeLabel, file: entry.file, dimensions });
    }
  }
  assert(placements.length > 0, 'Build the static site before reviewing its paper figures');
  writeFileSync(destination, JSON.stringify({ width, files: files.size, placements }, null, 2) + '\n');
  console.log(placements.length, 'article links opened,', files.size, 'original image files matched');
} finally {
  await browser.close();
  await server.stop();
}
