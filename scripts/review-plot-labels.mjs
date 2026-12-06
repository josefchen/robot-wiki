import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';

// CSS font-size in an SVG is measured in drawing units. Apply its screen
// transform before comparing the result with the wiki's reading sizes.
function measureFrames() {
  return [...document.querySelectorAll('[data-figure-frame]')].map(frame => {
    let labels = 0, smallest = null;
    const findings = [];
    for (const node of frame.querySelectorAll('svg text')) {
      if (node.closest('[data-figure-frame]') !== frame || node.closest('details:not([open])') ||
          !node.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const text = node.textContent.trim();
      const bounds = node.getBoundingClientRect(), svg = node.ownerSVGElement.getBoundingClientRect();
      const transform = node.getScreenCTM();
      if (!text || !transform || !bounds.width || !bounds.height || !svg.width || !svg.height) continue;
      const size = Number((parseFloat(getComputedStyle(node).fontSize) * Math.hypot(transform.c, transform.d)).toFixed(2));
      const outside = Math.max(0, svg.left - bounds.left, bounds.right - svg.right, svg.top - bounds.top, bounds.bottom - svg.bottom);
      labels++;
      smallest = smallest === null ? size : Math.min(smallest, size);
      // Ten pixels is an editorial triage threshold. A glyph box can also
      // extend fractionally beyond the drawing because of font rounding.
      if (size < 10 || outside > 1) findings.push({ text, size, pixelsOutside: Number(outside.toFixed(2)) });
    }
    return { figure: frame.dataset.figureFrame, labels, smallest, findings };
  });
}

export async function reviewPlotLabels(widths = [320, 360, 390, 1280]) {
  if (!existsSync('out/index.html')) return { status: 'unverified', detail: 'Static export missing' };
  const routes = globSync('**/index.html', { cwd: 'out' }).sort()
    .filter(file => readFileSync(join('out', file), 'utf8').includes('data-figure-frame='))
    .map(file => '/' + file.slice(0, -'index.html'.length));
  if (!routes.length) return { status: 'unverified', detail: 'The export contains no figure routes' };
  const server = await startStaticExportServer('out', 0);
  let browser;
  try {
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const viewports = [];
    for (const width of widths) {
      const phone = width < 600;
      const context = await browser.newContext({
        viewport: { width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const figures = new Set(), withText = new Set(), findings = [];
      let placements = 0, labels = 0, smallest = null;
      for (const route of routes) {
        await page.goto(`http://127.0.0.1:${server.port}${route}`, { waitUntil: 'load' });
        await page.waitForFunction(() => {
          const control = document.querySelector('main button, main input, main summary');
          return !control || Object.keys(control).some(key => key.startsWith('__reactFiber$'));
        });
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const frame of document.querySelectorAll('[data-figure-frame]')) {
            frame.scrollIntoView({ block: 'center', behavior: 'instant' });
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          }
        });
        for (const frame of await page.evaluate(measureFrames)) {
          placements++;
          figures.add(frame.figure);
          if (!frame.labels) continue;
          withText.add(frame.figure);
          labels += frame.labels;
          smallest = smallest === null ? frame.smallest : Math.min(smallest, frame.smallest);
          for (const finding of frame.findings) findings.push({ route, figure: frame.figure, ...finding });
        }
      }
      viewports.push({ width, placements, distinctFigures: figures.size, figuresWithVisibleSvgText: withText.size, labels, smallest, findings });
      await context.close();
    }
    return { status: 'checked', routes: routes.length, viewports };
  } catch (error) {
    return { status: 'unverified', detail: error.message };
  } finally {
    await browser?.close();
    await server.stop();
  }
}

if (import.meta.main) {
  const [destination] = process.argv.slice(2);
  if (!destination) throw new Error('Usage: node scripts/review-plot-labels.mjs OUTPUT.json');
  const result = await reviewPlotLabels();
  writeFileSync(destination, JSON.stringify(result, null, 2) + '\n');
  if (result.status !== 'checked' || result.viewports.some(view => view.findings.length)) process.exitCode = 1;
}
