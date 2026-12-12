// Measure whether each chart's row name and final value can be read together.
// Run after a static export. The TSV goes to stdout.
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';

const args = process.argv.slice(2);
const widths = args.length ? args.map(Number) : [320, 390, 1280];
if (widths.some(width => !Number.isInteger(width) || width <= 0)) {
  throw new Error('Usage: node scripts/review-chart-tables.mjs [WIDTH ...]');
}
const routes = globSync('**/index.html', { cwd: 'out' }).sort()
  .filter(file => readFileSync(join('out', file), 'utf8').includes('data-chart-form="table"'))
  .map(file => '/' + file.slice(0, -'index.html'.length));
if (!routes.length) throw new Error('Build the static export before measuring the chart tables.');

function measureTables(disclosures) {
  function textBounds(cell) {
    const range = document.createRange();
    range.selectNodeContents(cell);
    return range.getBoundingClientRect();
  }
  return disclosures.map(disclosure => {
    const table = disclosure.querySelector('table');
    const region = table.closest('[role="region"]');
    const viewport = region.getBoundingClientRect();
    const rows = [...table.tBodies[0].rows];
    function pairedRowsAt(left) {
      region.scrollLeft = left;
      return rows.filter(row => {
        const label = row.cells[0], first = textBounds(label);
        const last = textBounds(row.cells[row.cells.length - 1]);
        return first.left >= viewport.left - 1 && first.right <= viewport.right + 1
          && last.left >= Math.max(viewport.left, label.getBoundingClientRect().right) - 1
          && last.right <= viewport.right + 1;
      }).length;
    }
    const start = pairedRowsAt(0), end = pairedRowsAt(region.scrollWidth);
    region.scrollLeft = 0;
    return [
      disclosure.closest('[data-figure-frame]').dataset.figureFrame,
      disclosure.querySelector('summary').textContent.trim().replace(/\s+/g, ' '),
      table.tHead.rows[0].cells.length, rows.length, region.clientWidth, region.scrollWidth,
      start, end, Math.ceil(Math.max(...rows.map(row => row.getBoundingClientRect().height))),
      document.documentElement.scrollWidth > innerWidth + 1,
    ];
  });
}

const server = await startStaticExportServer('out');
try {
  const browser = await chromium.launch();
  try {
    console.log('viewport_px\troute\tfigure\ttable\tcolumns\trows\tport_px\tcontent_px\tpaired_at_start\tpaired_at_end\ttallest_row_px\tpage_overflow');
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 850 }, javaScriptEnabled: false, reducedMotion: 'reduce' });
      for (const route of routes) {
        const response = await page.goto(`http://localhost:${server.port}${route}`);
        if (!response?.ok()) throw new Error(`Failed to load ${route}: ${response?.status()}`);
        // This sweep measures layout independent of hydration. Keyboard access
        // through the closed disclosures is exercised in chart-coverage-sweep.
        await page.evaluate(async () => {
          for (const fold of document.querySelectorAll('details')) fold.open = true;
          await document.fonts.ready;
        });
        const results = await page.locator('[data-chart-form="table"]').evaluateAll(measureTables);
        for (const result of results) console.log([width, route, ...result].join('\t'));
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  await server.stop();
}
