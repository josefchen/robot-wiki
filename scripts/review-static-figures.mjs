// Inventory the native controls a reader can reach when the wiki cannot run scripts.
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, firefox } from 'playwright';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';

const [destination, widthArg = '390', engine = 'chromium'] = process.argv.slice(2);
const width = Number(widthArg);
if (!destination || !Number.isInteger(width) || width <= 0 || !['chromium', 'firefox'].includes(engine)) {
  throw new Error('Usage: node scripts/review-static-figures.mjs OUTPUT.json [WIDTH] [chromium|firefox]');
}
const server = await startStaticExportServer('out', 0);
const browser = await ({ chromium, firefox })[engine].launch();
try {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width, height: 844 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const frames = [];
  for (const file of globSync('**/index.html', { cwd: 'out' }).sort()) {
    if (!readFileSync(join('out', file), 'utf8').includes('data-figure-frame=')) continue;
    const route = '/' + file.slice(0, -'index.html'.length);
    await page.goto(new URL(route, `http://127.0.0.1:${server.port}`).href);
    const readings = await page.evaluate(() => {
      // Include secondary controls inside closed folds in the count.
      for (const fold of document.querySelectorAll('[data-figure-frame] details')) fold.open = true;
      return [...document.querySelectorAll('[data-figure-frame]')].map(frame => {
        const own = node => node.closest('[data-figure-frame]') === frame;
        const controls = [...frame.querySelectorAll('button, input, select')].filter(node =>
          own(node) && node.checkVisibility({ visibilityProperty: true }) && node.getClientRects().length,
        );
        return {
          id: frame.dataset.figureFrame,
          controls: controls.map(node => ({
            type: node.type,
            name: node.getAttribute('aria-label') || node.labels?.[0]?.innerText || node.innerText,
            disabled: node.matches(':disabled'),
            formAction: node.form?.getAttribute('action') ?? null,
          })),
          disclosures: [...frame.querySelectorAll('details > summary')].filter(own).map(node => node.textContent.trim()),
        };
      });
    });
    frames.push(...readings.map(reading => ({ route, ...reading })));
  }
  writeFileSync(destination, JSON.stringify({ engine, width, frames }, null, 2) + '\n');
  const controls = frames.flatMap(frame => frame.controls);
  console.log(`${frames.length} framed placements, ${controls.length} visible native form controls, ${controls.filter(control => !control.disabled).length} enabled`);
} finally {
  await browser.close();
  await server.stop();
}
