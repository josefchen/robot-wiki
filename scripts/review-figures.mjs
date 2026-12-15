// Run after the static export. Supply an output directory outside the checkout.
// Keep one JSON record per route and one screenshot per figure placement.
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';
import { setSlider } from '../tests/e2e/slider.ts';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';
import { decodeFigureImages, modelStillPainted, waitForFigureLayout, waitForFigurePaint } from './review-figure-layout.mjs';

const [destination, widthArg = '1280', routeFilter = '', resume] = process.argv.slice(2);
const width = Number(widthArg);
if (!destination || !Number.isInteger(width) || width <= 0) {
  throw new Error('Usage: node scripts/review-figures.mjs OUTPUT [WIDTH] [ROUTE-SUBSTRING] [--resume]');
}
const output = join(destination, String(width));
mkdirSync(output, { recursive: true });
const routes = globSync('**/index.html', { cwd: 'out' }).sort().filter(file =>
  file.includes(routeFilter) && /data-figure-frame=|data-self-check=|<section data-predict=/.test(readFileSync(join('out', file), 'utf8')),
).map(file => '/' + file.slice(0, -'index.html'.length));
const server = await startStaticExportServer('out', 0);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

function textUnder(root, selector) {
  return root.locator(selector).allTextContents().then(texts => texts.join(' / ').replace(/\s+/g, ' ').trim());
}
async function readFigure(figure) {
  const result = await textUnder(figure, '[data-figure-readout],[data-figure-status],[data-scene-status]');
  return result || (await textUnder(figure, '[data-figure-stage]')).slice(0, 500);
}
function readStateLists(figure) {
  return figure.locator('[data-chart-form="state"]').evaluateAll(lists => lists.map(list => ({
    name: list.querySelector('summary').textContent.trim(),
    pairs: [...list.querySelectorAll('dt')].map(term => ({
      label: term.textContent.trim(),
      value: term.nextElementSibling.textContent.trim(),
    })),
  })));
}
async function capture(cdp, figure, file, isModel) {
  const clip = await figure.evaluate(node => {
    const r = node.getBoundingClientRect();
    return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 };
  });
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 78, captureBeyondViewport: true, clip });
    if (!isModel || await figure.evaluate(modelStillPainted, data)) {
      writeFileSync(file, Buffer.from(data, 'base64'));
      return;
    }
    await waitForFigurePaint(figure.page());
  }
  throw new Error('Blank model preview in ' + file);
}
async function exercise(control, figure, hasStateList) {
  const meta = await control.evaluate(node => ({
    type: node.type || node.getAttribute('role') || node.localName,
    tag: node.localName,
    label: (node.getAttribute('aria-label') || [...(node.labels || [])].map(l => l.innerText).join(' ') || node.innerText || node.title || '').trim().replace(/\s+/g, ' '),
    min: node.min, max: node.max, initial: node.value,
  }));
  if (!await control.isEnabled()) return { ...meta, disabled: true };
  const states = [];
  const sample = async value => {
    await waitForFigurePaint(figure.page());
    const reading = { value, readout: await readFigure(figure), description: await textUnder(figure, '[data-chart-description]') };
    if (meta.type === 'range') reading.valueText = await control.getAttribute('aria-valuetext');
    if (hasStateList) reading.stateLists = await readStateLists(figure);
    states.push(reading);
  };
  try {
    if (meta.type === 'range') {
      // Matching endpoints can hide a change in the middle of a range.
      for (const key of ['Home', 'End']) {
        await control.press(key);
        await sample(await control.inputValue());
      }
      const midpoint = (Number(meta.min || 0) + Number(meta.max || 100)) / 2;
      await setSlider(control, midpoint);
      const actual = await control.inputValue();
      if (!states.some(state => state.value === actual)) await sample(actual);
      // Some controls recreate the slider on change, or move its minimum
      // to avoid another contact point. Restoring with the native input
      // event lets React apply the same constraints as it does on a drag.
      await setSlider(control, Number(meta.initial));
    } else if (meta.tag === 'select') {
      for (const value of await control.locator('option').evaluateAll(opts => opts.map(o => o.value))) {
        await control.selectOption(value);
        await sample(value);
      }
      await control.selectOption(meta.initial);
    } else if (['text', 'search'].includes(meta.type)) {
      for (const value of ['zzzznomatch', meta.initial]) {
        await control.fill(value);
        await sample(value);
      }
    } else {
      await control.press(['radio', 'checkbox'].includes(meta.type) ? 'Space' : 'Enter');
      await sample('activated');
    }
    return { ...meta, states };
  } catch (error) {
    return { ...meta, states, issue: error.message.split('\n')[0] };
  }
}
async function review(route, exportDigest) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 600 ? 844 : 900 },
    isMobile: width < 600, hasTouch: width < 600, reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  const cdp = await ctx.newCDPSession(page);
  const report = { route, width, exportDigest, sampledAfterPaint: true, frames: [], questions: [], errors: [] };
  page.on('pageerror', err => report.errors.push(String(err)));
  try {
    await page.goto('http://127.0.0.1:' + server.port + route, { waitUntil: 'load', timeout: 30000 });
    await waitForFigureLayout(page);
    for (const figure of await page.locator('[data-figure-frame]').all()) {
      const id = await figure.getAttribute('data-figure-frame');
      const file = (route + id).replace(/[^a-z0-9-]+/gi, '_') + '.jpg';
      await figure.evaluate(node => {
        const header = document.querySelector('header');
        const inset = header ? Math.max(header.getBoundingClientRect().height, 0) : 0;
        window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - inset - 12, behavior: 'instant' });
      });
      const decodedImages = await decodeFigureImages(figure);
      await waitForFigurePaint(page);
      const row = { id, file, decodedImages, title: await textUnder(figure, '[data-figure-title]'), initial: await readFigure(figure), description: await textUnder(figure, '[data-chart-description]'), controls: [] };
      report.frames.push(row);
      const isModel = decodedImages.some(path => path.startsWith('/models/'));
      await capture(cdp, figure, join(output, file), isModel);
      if (isModel) row.modelStillPainted = true;
      for (const summary of await figure.locator('summary').all()) {
        if (await summary.isVisible() && !await summary.evaluate(n => n.parentElement.open)) await summary.press('Enter');
      }
      row.method = await textUnder(figure, '[data-figure-fold="method"]');
      row.stateLists = await readStateLists(figure);
      if (await figure.evaluate(node => node.matches('[data-model-viewer]') || !!node.querySelector('[data-explainers], .explainer [data-x="stage"]'))) {
        row.viewer = 'Use the dedicated 3D walkthrough for loaded controls.';
        continue;
      }
      // Playwright's indexed locators follow the current DOM. In this timeline a
      // filter removes buttons from the track. Restore the full list before the
      // next control so the captured index still points to its original model.
      const allReleases = id === 'generalist-release-timeline'
        ? figure.getByRole('group', { name: 'Filter by weight availability' }).getByRole('button', { name: 'All', exact: true })
        : null;
      const disabledControls = [];
      for (const control of await figure.locator('button, input, select, [role=button]:not(button), [role=slider]:not(input), [role=tab]:not(button)').all()) {
        if (allReleases && await allReleases.getAttribute('aria-pressed') === 'false') {
          await allReleases.press('Enter');
        }
        if (!await control.isVisible()) continue;
        const result = await exercise(control, figure, row.stateLists.length > 0);
        if (result.disabled) disabledControls.push({ control, index: row.controls.length });
        row.controls.push(result);
      }
      // A later mode change or Reset can enable a control such as the episode playhead.
      for (const { control, index } of disabledControls) {
        if (await control.isVisible() && await control.isEnabled()) {
          row.controls[index] = {
            ...await exercise(control, figure, row.stateLists.length > 0),
            disabledAtFirstVisit: true,
          };
        } else {
          row.controls[index].recheckedAfterControls = true;
        }
      }
    }
    for (const quiz of await page.locator('section[data-self-check],section[data-predict]').all()) {
      const choices = [];
      for (const input of await quiz.locator('fieldset input[type=radio]').all()) {
        await input.press('Space');
        choices.push({
          label: await input.evaluate(n => n.labels[0].innerText),
          checked: await input.isChecked(),
          reason: await quiz.locator('[data-choice-feedback]').innerText(),
        });
      }
      await quiz.locator('details[data-reveal] > summary').press('Enter');
      const prompt = await quiz.locator('legend').innerText();
      const takeaway = await textUnder(quiz, '[data-takeaway]');
      if (!choices.length || !takeaway.trim() || choices.some(c => !c.checked || !c.reason.trim())) {
        report.errors.push(`Missing answer, feedback or takeaway for “${prompt}”`);
      }
      if (new Set(choices.map(c => c.reason.trim())).size !== choices.length) {
        report.errors.push(`Repeated feedback for different answers to “${prompt}”`);
      }
      report.questions.push({ prompt, choices, takeaway });
    }
  } catch (error) {
    report.errors.push(error.message.split('\n')[0]);
  } finally {
    writeFileSync(join(output, route.replaceAll('/', '_') + '.json'), JSON.stringify(report, null, 2) + '\n');
    await ctx.close();
  }
  console.log(width, route, report.frames.length, ...report.errors);
  return report;
}
try {
  for (const route of routes) {
    const exportDigest = createHash('sha256').update(readFileSync(join('out', route.slice(1), 'index.html'))).digest('hex');
    const saved = join(output, route.replaceAll('/', '_') + '.json');
    if (resume === '--resume' && existsSync(saved)) {
      const previous = JSON.parse(readFileSync(saved, 'utf8'));
      if (previous.sampledAfterPaint && previous.exportDigest === exportDigest && !previous.errors.length && previous.frames.every(f =>
        Array.isArray(f.decodedImages) && (!f.decodedImages.some(path => path.startsWith('/models/')) || f.modelStillPainted) &&
        f.stateLists && f.controls.every(c => !c.issue && (!c.disabled || c.recheckedAfterControls)) && existsSync(join(output, f.file)),
      )) continue;
    }
    const result = await review(route, exportDigest);
    if (result.errors.length || result.frames.some(f => f.controls.some(c => c.issue))) process.exitCode = 1;
  }
} finally {
  await browser.close();
  await server.stop();
}
