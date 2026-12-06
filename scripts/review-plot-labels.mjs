import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';
import { waitForFigureLayout } from './review-figure-layout.mjs';

// CSS font-size in an SVG is measured in drawing units. Apply its screen
// transform before comparing the result with the wiki's reading sizes.
function measureFrames() {
  const bands = '[data-anatomy-hint], [data-figure-readout], [data-figure-status], [data-scene-status], [data-figure-legend], [data-instrument-legend], [data-slider-ends]';
  function bandText(frame) {
    const bounds = frame.getBoundingClientRect();
    const findings = [];
    let count = 0, smallest = null;
    for (const band of frame.querySelectorAll(bands)) {
      if (band.closest('[data-figure-frame]') !== frame || band.closest('svg, details:not([open])')) continue;
      const walk = document.createTreeWalker(band, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const el = node.parentElement;
        const text = node.textContent.trim();
        if (!text || el.closest(bands) !== band || el.closest('svg, .sr-only') ||
            !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        range.selectNodeContents(node);
        const box = range.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        const outside = Math.max(0, bounds.left - box.left, box.right - bounds.right);
        count++;
        smallest = smallest === null ? size : Math.min(smallest, size);
        if (size < 13 || outside > 1) findings.push({ kind: 'figure explanation', text, size, pixelsOutside: Number(outside.toFixed(2)) });
      }
    }
    return { count, smallest, findings };
  }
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
    return { figure: frame.dataset.figureFrame, labels, smallest, findings, bands: bandText(frame) };
  });
}

// Measure the words that tell readers what each large article number counts.
function measureStatLabels() {
  const findings = [];
  let fields = 0;
  const stats = [...document.querySelectorAll('article [data-stat]')];
  for (const stat of stats) {
    const bounds = stat.getBoundingClientRect();
    if (!bounds.width || !stat.checkVisibility({ visibilityProperty: true })) continue;
    for (const field of [...stat.children].slice(1)) {
      const size = parseFloat(getComputedStyle(field).fontSize);
      const range = document.createRange();
      range.selectNodeContents(field);
      const box = range.getBoundingClientRect();
      if (!box.width) continue;
      fields++;
      const outside = Math.max(0, bounds.left - box.left, box.right - bounds.right);
      if (size < 13 || outside > 1) findings.push({
        kind: 'article statistic', text: field.textContent.trim(), size, pixelsOutside: Number(outside.toFixed(2)),
      });
    }
  }
  return { stats: stats.length, fields, findings };
}

function measureTableNavigation() {
  const findings = [];
  let regions = 0, scrolling = 0;
  for (const table of document.querySelectorAll('table')) {
    if (!table.getBoundingClientRect().width || !table.checkVisibility({ visibilityProperty: true })) continue;
    const box = table.parentElement;
    if (!['auto', 'scroll'].includes(getComputedStyle(box).overflowX)) continue;
    const overflows = box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight;
    const named = box.getAttribute('aria-label') || document.getElementById(box.getAttribute('aria-labelledby'))?.textContent;
    regions++;
    if (overflows) scrolling++;
    if (overflows ? box.tabIndex < 0 || !named?.trim() : box.tabIndex >= 0) {
      findings.push({ kind: 'table keyboard navigation', name: named?.trim(), overflows, tabIndex: box.tabIndex });
    }
  }
  return { regions, scrolling, findings };
}

export async function reviewPlotLabels(widths = [320, 360, 390, 1280]) {
  if (!existsSync('out/index.html')) return { status: 'unverified', detail: 'Static export missing' };
  const routes = globSync('**/index.html', { cwd: 'out' }).sort()
    .filter(file => /data-figure-frame=|data-stat=|<table[\s>]/.test(readFileSync(join('out', file), 'utf8')))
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
      let placements = 0, labels = 0, smallest = null, bandTexts = 0, smallestBand = null;
      let articleStats = 0, statFields = 0;
      let tableRegions = 0, scrollingTables = 0;
      for (const route of routes) {
        await page.goto(`http://127.0.0.1:${server.port}${route}`, { waitUntil: 'load' });
        await waitForFigureLayout(page);
        // The first figure can hydrate before a later article table. Wait for
        // the table wrappers themselves before testing their keyboard behavior.
        await page.waitForFunction(() => {
          const boxes = [...document.querySelectorAll('table')].filter(table =>
            table.checkVisibility({ visibilityProperty: true }) && table.parentElement.matches('[role="region"][tabindex]'),
          ).map(table => table.parentElement);
          return !boxes.length || (history.state !== null && boxes.every(box =>
            Object.keys(box).some(key => key.startsWith('__reactFiber$'))));
        }, undefined, { timeout: 20000 }).catch(() => { throw new Error('Table regions did not hydrate on ' + route); });
        const tables = await page.evaluate(measureTableNavigation);
        tableRegions += tables.regions;
        scrollingTables += tables.scrolling;
        for (const finding of tables.findings) findings.push({ route, ...finding });
        const stats = await page.evaluate(measureStatLabels);
        articleStats += stats.stats;
        statFields += stats.fields;
        for (const finding of stats.findings) findings.push({ route, ...finding });
        await page.evaluate(async () => {
          for (const frame of document.querySelectorAll('[data-figure-frame]')) {
            frame.scrollIntoView({ block: 'center', behavior: 'instant' });
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          }
        });
        for (const frame of await page.evaluate(measureFrames)) {
          placements++;
          figures.add(frame.figure);
          bandTexts += frame.bands.count;
          if (frame.bands.smallest !== null) smallestBand = smallestBand === null ? frame.bands.smallest : Math.min(smallestBand, frame.bands.smallest);
          for (const finding of frame.bands.findings) findings.push({ route, figure: frame.figure, ...finding });
          if (!frame.labels) continue;
          withText.add(frame.figure);
          labels += frame.labels;
          smallest = smallest === null ? frame.smallest : Math.min(smallest, frame.smallest);
          for (const finding of frame.findings) findings.push({ route, figure: frame.figure, ...finding });
        }
      }
      viewports.push({ width, placements, distinctFigures: figures.size, figuresWithVisibleSvgText: withText.size, labels, smallest, bandTexts, smallestBand, articleStats, statFields, tableRegions, scrollingTables, findings });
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
