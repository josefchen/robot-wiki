/**
 * Captures pages for a design review and measures them against docs/design.md.
 *
 *   node scripts/review-page.mjs --out <dir> [--base http://localhost:3200] [--webgl] /route [/route ...]
 *
 * Each route gets <dir>/<name>/: desktop-N.png (1440 px, top to bottom),
 * phone-N.png (390 px, three screens side by side) and measure.json with the
 * type, spacing, color, radius, table and overflow facts a screenshot hides.
 * It reports what it sees and judges nothing; it fails only when a page cannot load.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { waitForFigureLayout } from './review-figure-layout.mjs';

const args = process.argv.slice(2);
const routes = [];
let base = 'http://localhost:3200';
let out = '';
let webgl = false;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--base') base = args[(i += 1)];
  else if (args[i] === '--out') out = args[(i += 1)];
  else if (args[i] === '--webgl') webgl = true;
  else routes.push(args[i]);
}
if (!out || routes.length === 0) {
  console.error('usage: node scripts/review-page.mjs --out <dir> [--base <url>] [--webgl] /route [/route ...]');
  process.exit(1);
}

const VIEWS = [
  { name: 'desktop', width: 1440, height: 900, tile: 1500, across: 1 },
  { name: 'phone', width: 390, height: 844, tile: 1500, across: 3 },
];

/** Runs in the page. Every row carries a sample so a reviewer can find it. */
function measure() {
  const LADDER = new Set([0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128]);
  const root = document.querySelector('main') ?? document.body;
  const seen = { type: {}, spacing: {}, color: {}, radius: {}, smallTargets: [], tables: [], headings: [] };
  const name = (el) =>
    `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}.${String(el.getAttribute('class') ?? '').split(/\s+/).slice(0, 3).join('.')}`;
  const text = (el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50);
  const add = (group, key, el) => {
    const row = (seen[group][key] ??= { count: 0, sample: `${name(el)} "${text(el)}"` });
    row.count += 1;
  };
  for (const el of root.querySelectorAll('*')) {
    const box = el.getBoundingClientRect();
    if (box.width === 0 || box.height === 0 || el.closest('.sr-only, .katex')) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden') continue;
    const inSvg = !!el.closest('svg');
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const family = style.fontFamily.split(',')[0].replace(/["']/g, '');
      add('type', `${family} ${style.fontWeight} ${Math.round(parseFloat(style.fontSize) * 100) / 100}px`, el);
      add('color', style.color, el);
    }
    if (inSvg) continue;
    if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') add('color', `ground ${style.backgroundColor}`, el);
    if (parseFloat(style.borderTopLeftRadius) > 0) add('radius', style.borderTopLeftRadius, el);
    for (const property of ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'rowGap', 'columnGap']) {
      const value = Math.abs(parseFloat(style[property]));
      if (Number.isFinite(value) && value > 2 && !LADDER.has(value)) add('spacing', `${property} ${Math.round(value * 100) / 100}`, el);
    }
    if (el.matches('button, input:not([type="hidden"]), select, summary, a[class]') && Math.min(box.width, box.height) < 24) {
      seen.smallTargets.push(`${name(el)} "${text(el)}" ${Math.round(box.width)}x${Math.round(box.height)}`);
    }
  }
  for (const table of root.querySelectorAll('table')) {
    const box = table.getBoundingClientRect();
    if (!box.width) continue;
    const t = getComputedStyle(table);
    const head = table.querySelector('thead th');
    const cell = table.querySelector('tbody td');
    const h = head && getComputedStyle(head);
    const c = cell && getComputedStyle(cell);
    seen.tables.push({
      name: text(table.querySelector('caption') ?? head ?? table),
      rules: `${t.borderTopWidth}/${t.borderBottomWidth}`,
      head: h && `${h.fontFamily.split(',')[0]} ${h.fontWeight} ${h.fontSize} ${h.textTransform}`,
      cell: c && `${c.fontSize} pad ${c.paddingTop} ${c.paddingRight}`,
      rowRule: c && `${getComputedStyle(cell.parentElement).borderBottomWidth}`,
      width: Math.round(box.width),
      room: Math.round(table.parentElement.getBoundingClientRect().width),
    });
  }
  for (const h of root.querySelectorAll('h1, h2, h3, h4')) {
    const s = getComputedStyle(h);
    if (!h.getBoundingClientRect().height || h.closest('.sr-only')) continue;
    seen.headings.push(`${h.tagName} ${s.fontFamily.split(',')[0]} ${s.fontWeight} ${s.fontSize} ${s.textTransform} mt${s.marginTop} mb${s.marginBottom} "${text(h)}"`);
  }
  seen.overflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  seen.height = document.documentElement.scrollHeight;
  return seen;
}

const browser = await chromium.launch({
  channel: process.env.REVIEW_BROWSER_CHANNEL ?? 'chrome',
  // Software WebGL slows every page down, and only the playground needs it.
  args: ['--font-render-hinting=none', ...(webgl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu'])],
});

async function capture(route, directory, view) {
  const page = await browser.newPage({ viewport: { width: view.width, height: view.height }, reducedMotion: 'reduce' });
  await page.goto(new URL(route, base).href, { waitUntil: 'load', timeout: 120_000 });
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important }' });
  // Lazy figures mount as they near the screen, so walk the page once.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
  await waitForFigureLayout(page).catch(() => console.warn(`${route} ${view.name}: a chart had not settled`));
  await page.waitForTimeout(300);
  const facts = await page.evaluate(measure);
  // A single full-page shot repeats itself past the renderer's 8192 px
  // texture limit, so the page is taken in chunks under it, then sliced.
  const width = view.width;
  const height = facts.height;
  const chunk = view.tile * 5;
  const strips = [];
  for (let top = 0; top < height; top += chunk) {
    const clip = { x: 0, y: top, width, height: Math.min(chunk, height - top) };
    const shot = await page.screenshot({ fullPage: true, clip, timeout: 90_000 });
    // The page may have settled a little shorter since it was measured.
    const { height: taken } = await sharp(shot).metadata();
    for (let y = 0; y < taken; y += view.tile) {
      strips.push(await sharp(shot).extract({ left: 0, top: y, width, height: Math.min(view.tile, taken - y) }).png().toBuffer());
    }
  }
  await page.close();
  for (let i = 0; i < strips.length; i += view.across) {
    const group = strips.slice(i, i + view.across);
    await sharp({ create: { width: group.length * (width + 24) - 24, height: view.tile, channels: 3, background: '#808080' } })
      .composite(group.map((input, n) => ({ input, left: n * (width + 24), top: 0 })))
      .png()
      .toFile(join(directory, `${view.name}-${i / view.across + 1}.png`));
  }
  return facts;
}

// A few pages at a time: more than this starves the software renderer.
const PARALLEL = 3;
const results = new Map(routes.map((route) => [route, { route }]));
const jobs = routes.flatMap((route) => {
  const directory = join(out, route.replace(/^\/|\/$/g, '').replace(/[/?=&#%]+/g, '_') || 'home');
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  return VIEWS.map((view) => ({ route, directory, view }));
});
let failed = 0;
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { route, directory, view } = job;
    try {
      const facts = results.get(route);
      facts[view.name] = await capture(route, directory, view);
      writeFileSync(join(directory, 'measure.json'), `${JSON.stringify(facts, null, 1)}\n`);
      console.log(`${route} ${view.name} -> ${directory}`);
    } catch (error) {
      failed += 1;
      console.error(`${route} ${view.name}: ${error.message.split('\n')[0]}`);
    }
  }
}));
await browser.close();
process.exitCode = failed ? 1 : 0;
