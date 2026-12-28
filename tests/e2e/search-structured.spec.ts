import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startStaticExportServer, type StaticExportServer } from './static-export-server';

/**
 * Structured-entity search against the shipped artifact. The MiniSearch
 * index lives in public/search-index.json and is copied into out/ by the
 * static export; the dev server never proves the postbuild check.
 */

let server: StaticExportServer | null = null;
let BASE: string;

test.beforeAll(async () => {
  const outDir = join(process.cwd(), 'out');
  expect(
    existsSync(join(outDir, 'pagefind', 'pagefind.js')),
    'out/ is missing or stale: run `npm run build` before the search-structured spec',
  ).toBe(true);
  expect(
    existsSync(join(outDir, 'search-index.json')),
    'out/search-index.json is missing: the structured MiniSearch index was not exported',
  ).toBe(true);
  server = await startStaticExportServer(outDir);
  BASE = `http://localhost:${server.port}`;
});

test.afterAll(async () => {
  await server?.stop();
});

async function typeQuery(page: Page, query: string) {
  const box = page.getByRole('searchbox', { name: 'Search the wiki' });
  await box.fill('');
  await box.pressSequentially(query, { delay: 15 });
}

async function waitForSettled(page: Page) {
  await expect(page.getByRole('status').first()).not.toHaveText(/searching/i, {
    timeout: 15_000,
  });
}

test.describe('structured search on the static export', () => {
  test('the full LEGATO title opens the physical trials', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/search/`);
    const box = page.getByRole('searchbox', { name: 'Search the wiki' });
    const first = page.locator('a[data-search-result]').first();
    const path = '/manipulation/cross-embodiment/';
    await box.fill('cross embodiment learning');
    await expect(first).toHaveAttribute('href', path);
    await box.fill('LEGATO: Cross-Embodiment Imitation Using a Grasping Tool');
    const anchor = '#how-legato-works';
    await expect(first).toHaveAttribute('href', path + '#ref-legato-2025');
    await expect(first).toContainText('16 of 20');
    const answer = page.getByRole('link', { name: 'What did LEGATO transfer between robots?' });
    await expect(answer).toHaveAttribute('href', path + anchor);
    await first.focus();
    await page.keyboard.press('Tab');
    await expect(answer).toBeFocused();
    await answer.press('Enter');
    await expect(page.locator(anchor)).toBeInViewport();
  });

  test('the LIBERO comparison keeps camera and arm changes in separate rows on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/search/`);
    const box = page.getByRole('searchbox', { name: 'Search the wiki' });
    const first = page.locator('a[data-search-result]').first();
    await box.fill('VLA models');
    await expect(first).toHaveAttribute('href', '/manipulation/vla-models/');
    await box.fill('robot policy evaluation');
    const article = '/data-hardware/evaluation-crisis/';
    await expect(first).toHaveAttribute('href', article);
    await box.fill('libero plus camera');
    const id = '#what-happens-when-the-camera-moves';
    await expect(first).toHaveAttribute('href', article + id);
    await expect(page.getByRole('link', { name: 'LIBERO-Plus results in Table 2' }))
      .toHaveAttribute('href', 'https://openaccess.thecvf.com/content/CVPR2026/papers/Fei_LIBERO-Plus_A_Progressive_Robustness_Benchmark_for_Visual-Language-Action_Models_CVPR_2026_paper.pdf#page=5');
    await first.press('Enter');
    await expect(page.locator(id)).toBeInViewport();
    const table = page.getByRole('table').filter({ hasText: 'New camera view' });
    const rows = table.getByRole('row');
    for (const [i, cells] of [
      ['Simulated test', 'OpenVLA-OFT', 'UniVLA'],
      ['Original setup', '97.1%', '95.2%'],
      ['New camera view', '56.4%', '1.8%'],
      ['New arm pose', '31.9%', '46.2%'],
    ].entries()) {
      await expect(rows.nth(i).locator('th, td')).toHaveText(cells);
    }
    await expect(page.locator('#clean-benchmarks-overstate')).toHaveCount(1);
  });

  test('the execution horizon result links to the tool-hanging study on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/search/?q=prediction%20horizon%20vs%20execution%20horizon`);
    const lead = page.locator('a[data-search-result]').first();
    await expect(lead).toHaveAttribute('href', '/manipulation/action-chunking/#can-chunks-limit-error');
    await expect(lead).toContainText('execute just one');
    const source = 'https://arxiv.org/html/2507.09061v5#S3.F5';
    await expect(page.getByRole('link', { name: 'Tool-hanging results in Figure 5' })).toHaveAttribute('href', source);
    await lead.press('Enter');
    await expect(page.locator('#can-chunks-limit-error')).toBeInViewport();
  });

  test('robot-use agents and benchmark comparisons reach different passages on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/search/`);
    const box = page.getByRole('searchbox', { name: 'Search the wiki' });
    const first = page.locator('a[data-search-result]').first();
    await box.fill('robot-use agents');
    await expect(first).toHaveAttribute('href', '/frontier/agentic-robotics/#agents-write-programs-call-skills-or-train-controllers');
    await expect(first).toContainText('movement program');
    await box.fill('AA-Robotics vs Six Easy Tasks');
    const anchor = '#scores-depend-on-how-each-attempt-is-counted';
    await expect(first).toHaveAttribute('href', '/frontier/agentic-robotics/' + anchor);
    await expect(first).toContainText('passed 2 of 120 attempts');
    await first.press('Enter');
    await expect(page.locator(anchor)).toBeInViewport();
    const scores = page.getByRole('table').filter({ hasText: 'AA-Robotics' });
    await expect(scores).toContainText('96 of 100 points');
    await expect(scores).toContainText('2 passes in 120 attempts');
  });

  test('a wiki lookup leads to the subject and pi0.5 weights lead to the base model source', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/search/`);
    const box = page.getByRole('searchbox', { name: 'Search the wiki' });
    const first = page.locator('a[data-search-result]').first();
    for (const [query, path] of [
      ['learn robotics at home', '/how-robots-work/'],
      ['unitree wiki', '/companies/unitree/'],
      ['jepa wiki', '/world-models/jepa/'],
      ['intuitive surgical wiki', '/adjacent/surgical/'],
      ['physical intelligence wiki', '/companies/physical-intelligence/'],
    ]) {
      await box.fill(query);
      await expect(first).toHaveAttribute('href', path);
    }
    await box.fill('pi0.5 weights');
    const anchor = '#which-checkpoints-does-openpi-list';
    await expect(first).toHaveAttribute('href', '/manipulation/pi-line/' + anchor);
    await expect(first).toContainText('pi05_base');
    await expect(page.getByRole('link', { name: /Base model checkpoints in openpi/ }))
      .toHaveAttribute('href', 'https://github.com/Physical-Intelligence/openpi#base-models');
    await first.press('Enter');
    await expect(page.locator(anchor)).toBeInViewport();
    await expect(page.locator(anchor + ' + p')).toContainText('gs://openpi-assets/checkpoints/pi05_base');
  });

  test('the named open projects and S1 lead to their evidence on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const entries = [
      ['ORCA hand', '/data-hardware/open-source-robotics/', 'article', 'ORCA Dexterity publishes STEP parts'],
      ['OpenPhysGraspGen', '/data-hardware/open-source-robotics/', 'article', '6,733 successful simulated grasps'],
      ['Skild S1', '/manipulation/comparison-matrix/#method-skild', '[data-method-card="skild"]', 'one demonstration video'],
    ] as const;
    for (const [query, href, selector, observation] of entries) {
      await page.goto(`${BASE}/search/`);
      await page.getByRole('searchbox', { name: 'Search the wiki' }).fill(query);
      const result = page.locator(`a[data-search-result][href^="${href}"]`).first();
      await result.focus();
      await result.press('Enter');
      await page.waitForURL(url => (url.pathname + url.hash).startsWith(href));
      await expect(page.locator(selector).first()).toContainText(observation);
    }
  });

  test('robotics startups leads to the sourced company directory', async ({ page }) => {
    await page.goto(`${BASE}/search/`);
    await page.getByRole('searchbox', { name: 'Search the wiki' }).fill('robotics startups');
    const pages = page.getByRole('region', { name: 'Wiki pages' });
    await pages.locator('[data-search-result][href="/market-map/"]').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Market Map' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'file of all sources (JSON)' })).toBeVisible();
  });

  test('the cup search opens the elbow-up and elbow-down passage by keyboard', async ({page}) => {
    await page.goto(`${BASE}/search/?q=two%20elbow%20poses%20reach%20the%20same%20cup`);
    const box = page.getByRole('searchbox');
    const lead = page.getByRole('region', {name: 'Wiki pages'}).locator('[data-search-result]').first();
    await expect(lead).toHaveAttribute('href', '/classical/kinematics/#inverse-kinematics-has-many-answers-or-none');
    await box.press('ArrowDown');
    await expect(lead).toBeFocused();
    await lead.press('Enter');
    await expect(page.getByRole('heading', {name: 'Inverse kinematics has many answers, or none'})).toBeInViewport();
  });

  test('a company query produces a typed structured group', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'Figure AI');
    await waitForSettled(page);

    const structured = page.getByRole('region', { name: 'Companies, methods and datasets' });
    await expect(structured).toBeVisible();
    const figure = structured.getByRole('link', { name: /^Figure AI/ });
    await expect(figure).toBeVisible();
    await expect(figure).toHaveAttribute('href', /\/market-map\/#company-figure-ai/);
    await expect(structured.getByText(/^company$/i).first()).toBeVisible();
    await expect(page.getByRole('region', { name: 'Wiki pages' })).toBeVisible();
  });

  test('a query matching both layers shows both groups', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'ACT');
    await waitForSettled(page);

    const prose = page.getByRole('region', { name: 'Wiki pages' });
    const structured = page.getByRole('region', { name: 'Companies, methods and datasets' });
    await expect(prose).toBeVisible();
    await expect(structured).toBeVisible();
    // Selected by destination, not by title text. The query "ACT" also
    // matches the manipulation landing route and the home page, both of
    // which list this article by name, so a name-only locator resolves to
    // three elements. The assertion is about the article route being in
    // the prose group, so the href is the identity to select on.
    await expect(
      prose.locator('a[data-search-result][href^="/manipulation/action-chunking"]'),
    ).toBeVisible();
    await expect(structured.getByRole('link', { name: /^ACT/ })).toBeVisible();
    await expect(structured.getByText(/^method$/i).first()).toBeVisible();
  });

  test('clicking a company result lands on that company', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'Figure AI');
    await waitForSettled(page);
    await page
      .getByRole('region', { name: 'Companies, methods and datasets' })
      .getByRole('link', { name: /^Figure AI/ })
      .click();
    await expect(page).toHaveURL(/\/market-map\/#company-figure-ai/);
    // The company's tile is on the map and marked, and its details are open.
    const card = page.locator('[data-company-id="figure-ai"]');
    await expect(card).toBeVisible();
    await expect(card.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    await expect(
      page.getByRole('dialog', { name: 'Figure AI' }).getByRole('heading', { name: 'Figure AI' }),
    ).toBeVisible();
  });

  test('a funding search opens the dated row and its source from the keyboard', async ({page}) => {
    await page.goto(`${BASE}/search/?q=O-ID%20funding`);
    const group = page.getByRole('region', {name: 'Companies, methods and datasets'});
    const result = group.getByRole('link', {name: /^O-ID funding/});
    await expect(result).toHaveCount(1);
    await expect(result).toContainText('Pre-seed · Closed');
    await expect(page.locator('a[data-search-result]').first()).toHaveAttribute('href', '/market-map/rounds/#round-o-id-2026-09-24');
    await expect(result).not.toContainText('Reported');
    await result.focus();
    await result.press('Enter');
    const row = page.locator('#round-o-id-2026-09-24');
    await expect(row).toBeVisible();
    await expect(row).toContainText('$1.2M');
    await expect(row.locator('[data-source-link]')).toHaveAttribute('href', /techstars\.com\//);
  });

  test('a named lookup keeps an older round and identifies its period', async ({page}) => {
    await page.goto(`${BASE}/search/?q=Hadrian%20funding`);
    const result = page.getByRole('link', {name: /^Hadrian funding/}).filter({hasText: 'Earlier round'});
    await result.press('Enter');
    await page.waitForURL('**/market-map/rounds/#round-hadrian-2026-08-06');
    const target = page.locator('#round-hadrian-2026-08-06');
    await expect(target).toBeInViewport({timeout: 20_000});
    await expect(target.locator('[data-source-link]')).toBeVisible();
  });

  test('a reader already focused on a source keeps it through hydration', async ({page}) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/_next/static/chunks/*.js', async route => {
      await gate;
      await route.continue();
    });
    const source = page.locator('#round-o-id-2026-09-24 a[data-source-link]');
    try {
      await page.goto(`${BASE}/market-map/rounds/`, {waitUntil: 'commit'});
      await source.focus();
      await expect(source).toBeFocused();
    } finally { release(); }
    const toggle = page.getByRole('button', {name: 'Show the 30 newest'});
    await expect(toggle).toHaveAttribute('aria-expanded', 'true', {timeout: 20_000});
    await expect(source).toBeFocused();
    await expect(source).toBeVisible();
  });

  /** Without scripts nothing is folded: no control, and every row of each table shows its source. */
  async function expectEveryRowReadable(page: Page, bodies: string[]) {
    await expect(page.locator('[data-rows-fold-control] button:visible')).toHaveCount(0);
    for (const id of bodies) {
      const sources = page.locator(`tbody#${id} a[data-source-link]`);
      const count = await sources.count();
      expect(count, id).toBeGreaterThan(0);
      await expect(page.locator(`tbody#${id} a[data-source-link]:visible`), id).toHaveCount(count);
    }
  }

  test('all funding sources and investor deep links work with scripts disabled', async ({browser}) => {
    const context = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
    try {
      const page = await context.newPage();
      await page.goto(`${BASE}/market-map/rounds/`);
      await expectEveryRowReadable(page, ['rounds-folded-shown', 'rounds-folded', 'earlier-rounds-folded', 'corporate-folded', 'uk-europe-folded']);
      const source = page.locator('#round-o-id-2026-09-24 a[data-source-link]');
      await page.goto(`${BASE}/market-map/rounds/#round-o-id-2026-09-24`);
      await expect(source).toBeVisible();
      await source.focus();
      await expect(source).toBeFocused();
    } finally { await context.close(); }
  });

  test('every public company row and source is readable with scripts disabled', async ({browser}) => {
    const context = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
    try {
      const page = await context.newPage();
      await page.goto(`${BASE}/market-map/public/`);
      await expectEveryRowReadable(page, ['listed-companies-folded', 'left-out-folded', 'ipo-watch-folded', 'since-listing-folded']);
    } finally { await context.close(); }
  });

  for (const {route, table, total} of [
    {route: '/market-map/rounds/', table: 'rounds-table-caption', total: /^Show all \d+ rounds$/},
    {route: '/market-map/public/', table: 'listed-companies-caption', total: /^Show all \d+ companies$/},
  ]) {
    test(`a phone reads every field of ${route} without scrolling sideways, ten rows at a time`, async ({page}) => {
      await page.setViewportSize({width: 390, height: 844});
      await page.goto(`${BASE}${route}`);
      const rows = page.locator(`table:has(> caption#${table}) > tbody:not([data-rows-fold-control]) > tr:not([data-rows-fold-control])`);
      const all = await rows.count();
      const open = page.locator(`table:has(> caption#${table})`).getByRole('button', {name: total});
      await expect(open).toBeVisible({timeout: 20_000});
      await expect(rows.filter({visible: true})).toHaveCount(10);
      await open.focus();
      await page.keyboard.press('Enter');
      await expect(rows.filter({visible: true})).toHaveCount(all);
      const cut = await page.locator('table.booktabs').evaluateAll(tables => tables.flatMap(table => {
        const frame = table.parentElement!;
        const edge = frame.getBoundingClientRect().right + 1;
        const wide = frame.scrollWidth > frame.clientWidth + 1 ? [table.querySelector('caption')!.id] : [];
        const cells = [...table.querySelectorAll('tbody td')].filter(cell => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          return range.getBoundingClientRect().right > edge;
        });
        return [...wide, ...cells.map(cell => cell.textContent)];
      }));
      expect(cut).toEqual([]);
    });
  }

  for (const chart of [
    {name: 'Funding timeline', route: '/market-map/rounds/', plot: 'rounds-figure-plot', labels: '[data-chart-label]'},
    {name: 'Public company map', route: '/market-map/public/', plot: 'public-market-map-plot', labels: 'text'},
  ]) {
    test(`${chart.name} labels fit before the browser measures the chart`, async ({browser}) => {
      const context = await browser.newContext({javaScriptEnabled: false});
      try {
        const page = await context.newPage();
        for (const width of [320, 390, 1280]) {
          await page.setViewportSize({width, height: 844});
          await page.goto(`${BASE}${chart.route}`);
          await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loaded');
          const problems = await page.getByTestId(chart.plot).evaluate((svg, selector) => {
            const bounds = svg.getBoundingClientRect();
            const labels = Array.from(svg.querySelectorAll(selector));
            const boxes = labels.map(label => label.getBoundingClientRect());
            if (!labels.length) return ['No company labels'];
            return labels.flatMap((label, index) => {
              const box = boxes[index];
              const clipped = box.left < bounds.left - 1 || box.right > bounds.right + 1;
              // Adjacent lines can share a fractional CSS pixel after SVG scaling.
              const overlaps = boxes.slice(index + 1).some(other =>
                Math.min(box.right, other.right) - Math.max(box.left, other.left) > 0.5 &&
                Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 0.5,
              );
              return clipped || overlaps ? [label.textContent] : [];
            });
          }, chart.labels);
          expect(problems, `${chart.name} at ${width}px`).toEqual([]);
        }
      } finally { await context.close(); }
    });
  }

  test('financial questions identify the whole company being asked about', async ({page}) => {
    await page.goto(`${BASE}/search`);
    const group = page.getByRole('region', {name: 'Companies, methods and datasets'});
    for (const [query, expected] of [
      ['How much did 1X raise?', 1],
      ['How high can 1X raise its arms?', 0],
      ['Who invested in Motion?', 1],
      ['Who invested in motion planning research?', 0],
      ['How do I raise the sample rate for Physical Intelligence controllers?', 0],
    ] as const) {
      await typeQuery(page, query);
      await waitForSettled(page);
      await expect(group.locator('a[href^="/market-map/rounds/#round-"]')).toHaveCount(expected);
    }
  });

  test('clicking a method result lands on that row', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'Diffusion Policy');
    await waitForSettled(page);
    await page
      .getByRole('region', { name: 'Companies, methods and datasets' })
      .getByRole('link', { name: /^Diffusion Policy/ })
      .click();
    await expect(page).toHaveURL(
      /\/manipulation\/comparison-matrix\/#method-diffusion-policy/,
    );
    const row = page.locator('[data-entity-id="method-diffusion-policy"]');
    await expect(row).toBeVisible();
    await expect(row).toContainText('Diffusion Policy');
  });

  test('clicking a dataset result lands on that row', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'DROID');
    await waitForSettled(page);
    await page
      .getByRole('region', { name: 'Companies, methods and datasets' })
      .getByRole('link', { name: /^DROID/ })
      .click();
    await expect(page).toHaveURL(/\/data-hardware\/datasets\/#dataset-droid/);
    const row = page.locator('[data-entity-id="dataset-droid"]');
    await expect(row).toBeVisible();
    await expect(row).toContainText('DROID');
  });

  test('a study name or a specific field question excludes unrelated directory entries', async ({ page }) => {
    await page.goto(`${BASE}/search/?q=RoboLINE`);
    await expect(page.locator('[data-search-result]')).toHaveCount(1);
    await expect(page.locator('[data-search-result]')).toHaveAttribute('href', '/now/#news-roboline-speaker-turn');
    await page.getByRole('searchbox', { name: 'Search the wiki' }).fill('Waymo school bus');
    await expect(page.locator('[href="/now/#news-nhtsa-rq26006-waymo"]')).toBeVisible();
    await expect(page.locator('[data-search-result][href*="company-abb-robotics"]')).toHaveCount(0);
    await expect(page.locator('[data-search-result][href*="company-booster-robotics"]')).toHaveCount(0);
  });

  test('a named research result opens directly in the archive', async ({ page }) => {
    await page.goto(`${BASE}/search/?q=RoboHome`);
    const finding = page.getByRole('link', { name: /RoboHome released code/ });
    await expect(finding).toHaveAttribute('href', '/now/#news-robohome-scenes');
    await expect(page.locator('[data-search-empty]')).toHaveCount(0);
    await finding.press('Enter');
    const row = page.locator('#news-robohome-scenes');
    await expect(row).toBeInViewport();
    await expect(row).toContainText('7 of 20');
  });

  test('no-match query offers recovery without duplicate empty groups', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'zzqxzzqxzz');
    await waitForSettled(page);
    const empty = page.locator('main [data-search-empty]');
    await expect(empty).toContainText('zzqxzzqxzz');
    await expect(empty.getByRole('link', { name: /A–Z index/i })).toBeVisible();
    await expect(page.getByText(/no matching wiki pages|no matching companies/i)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'All types' })).toHaveCount(0);
    await expect(page.getByText(/searching/i)).toHaveCount(0);
    await expect(page.locator('[data-search-result]')).toHaveCount(0);
  });

  test('mixed query shows results in one group and an explicit empty note in the other', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'compounding');
    await waitForSettled(page);

    const prose = page.getByRole('region', { name: 'Wiki pages' });
    const structured = page.getByRole('region', { name: 'Companies, methods and datasets' });
    await expect(prose).toBeVisible();
    await expect(structured).toBeVisible();
    const proseCount = await prose.locator('[data-search-result]').count();
    expect(proseCount).toBeGreaterThan(0);
    await expect(
      structured.getByText(/no matching companies, methods or datasets/i),
    ).toBeVisible();
    expect(await structured.locator('[data-search-result]').count()).toBe(0);
    await expect(page.getByText(/searching/i)).toHaveCount(0);
  });

  test('type facet narrows structured results and leaves prose', async ({
    page,
  }) => {
    await page.goto(`${BASE}/search`);
    await typeQuery(page, 'open');
    await waitForSettled(page);

    const structured = page.getByRole('region', { name: 'Companies, methods and datasets' });
    const prose = page.getByRole('region', { name: 'Wiki pages' });
    const beforeStructured = await structured
      .locator('[data-search-result]')
      .count();
    expect(beforeStructured).toBeGreaterThan(1);
    const proseBefore = await prose.locator('[data-search-result]').allTextContents();

    await page.getByRole('button', { name: /^Companies$/i }).click();
    const after = structured.locator('[data-search-result]');
    await expect(after.first()).toBeVisible();
    const types = await structured.locator('[data-entity-type]').allTextContents();
    expect(types.every((label) => /company/i.test(label))).toBe(true);
    expect(await after.count()).toBeLessThan(beforeStructured);

    const proseAfter = await prose.locator('[data-search-result]').allTextContents();
    expect(proseAfter).toEqual(proseBefore);

    await page.getByRole('button', { name: /^All types$/i }).click();
    expect(await structured.locator('[data-search-result]').count()).toBe(
      beforeStructured,
    );
    expect(await prose.locator('[data-search-result]').allTextContents()).toEqual(
      proseBefore,
    );
  });

  test('zero axe violations in empty, both-groups, no-results, and facet states', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto(`${BASE}/search`);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await typeQuery(page, 'ACT');
    await waitForSettled(page);
    await expect(page.getByRole('region', { name: 'Companies, methods and datasets' })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByRole('button', { name: /^Methods$/i }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await typeQuery(page, 'zzqxzzqxzz');
    await waitForSettled(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('the exported index is valid JSON covering every shipped entity', () => {
    const raw = readFileSync(
      join(process.cwd(), 'out', 'search-index.json'),
      'utf8',
    );
    const parsed = JSON.parse(raw) as { documentCount?: number };
    expect(parsed.documentCount).toBeGreaterThanOrEqual(111 + 18 + 6);
  });
});

test('paste a DOI or project URL to find the passage without requesting the original site', async ({page}) => {
  const traffic: string[] = [];
  page.on('request', request => traffic.push(request.url()));
  await page.goto(`${BASE}/search/`);
  const input = page.getByRole('searchbox', { name: 'Search the wiki' });
  await page.getByRole('button', { name: 'Kalman’s 1960 paper' }).click();
  await expect(input).toBeFocused();
  const passage = page.getByRole('link', { name: 'Read the passage in State Estimation', exact: true });
  await expect(passage).toHaveAttribute('href', '/classical/state-estimation/#cite-kalman-1960-filter');
  await expect(page.getByRole('link', { name: /^Open source, A New Approach/ }))
    .toHaveAttribute('href', 'https://doi.org/10.1115/1.3662552');
  await input.fill('https://github.com/NVIDIA/Isaac-GR00T/?utm_source=newsletter#readme');
  await expect(page.getByRole('link', { name: 'Open source, NVIDIA Isaac GR00T' }))
    .toHaveAttribute('href', 'https://github.com/NVIDIA/Isaac-GR00T');
  await input.fill('https://unknown.example/123');
  await expect(page.getByRole('status')).toHaveText('No articles cite this source');
  await expect(page.getByRole('link', { name: /^Open source,/ })).toHaveCount(0);
  await input.fill('doi:10.1115/1.3662552');
  await expect(passage).toBeVisible();
  expect(traffic.some(url => /^https?:\/\/(?:doi\.org|github\.com|unknown\.example)\//.test(url))).toBe(false);
  await passage.press('Enter');
  await expect(page.locator('#cite-kalman-1960-filter')).toBeFocused();
  await expect(page.locator('#cite-kalman-1960-filter')).toBeInViewport();
});

test('an exact paper ID opens the cited reference with the keyboard', async ({page}) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(new URL(request.url()).pathname));
  const query = 'https://arxiv.org/pdf/2111.08933v3.pdf#page=2';
  await page.goto(`${BASE}/search/?q=${encodeURIComponent(query)}`);
  const result = page.getByRole('region', { name: 'Citing articles' }).getByRole('link').first();
  await expect(result).toHaveAttribute('href', '/classical/kinematics/#ref-ikflow-2021');
  await expect(page.getByRole('region', { name: 'Citing articles' })).toContainText('IKFlow');
  expect(requested).toContain('/paper-citations.json');
  expect(requested).not.toContain('/search-index.json');
  expect(requested).not.toContain('/pagefind/pagefind.js');
  const input = page.getByRole('searchbox', { name: 'Search the wiki' });
  await input.press('ArrowDown');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(/\/classical\/kinematics\/#ref-ikflow-2021$/);
  const source = page.locator(':target [data-reference-source-link]');
  await expect(source).toBeInViewport();
  await expect(source).toHaveAttribute('href', /arxiv\.org\/abs\/2111\.08933/);
});

test('paper search distinguishes unavailable, uncited and ordinary queries', async ({page}) => {
  let requests = 0;
  await page.route('**/paper-citations.json', async (route) => {
    if (++requests === 1) await route.fulfill({ status: 503, body: 'Unavailable' });
    else await route.continue();
  });
  await page.goto(`${BASE}/search/?q=arXiv%3A2304.13705`);
  const retry = page.getByRole('button', { name: 'Try again' });
  await expect(retry).toBeVisible();
  await expect(page.locator('[data-search-empty]')).toHaveCount(0);
  await retry.press('Enter');
  await expect(page.getByRole('link', { name: /^Action Chunking/ }).first()).toBeVisible();
  const citations = page.getByRole('region', { name: 'Citing articles' }).locator('a[data-search-result]');
  const count = await citations.count();
  expect(count).toBeGreaterThan(1);
  await expect(page.getByRole('status')).toHaveText(`${count} technical chapters cite arXiv:2304.13705`);
  const input = page.getByRole('searchbox', { name: 'Search the wiki' });
  await input.fill('2403.99999');
  await expect(page.getByRole('status')).toHaveText('No technical chapters cite arXiv:2403.99999');
  await expect(page.locator('[data-search-empty]')).toContainText('Try the paper title');
  await input.fill('DROID dataset');
  await expect(page.getByRole('region', { name: 'Wiki pages', exact: true }).getByRole('link').first()).toContainText('Datasets');
  expect(requests).toBe(2);
});

test('a full paper title opens the citing chapters and preserves an unquoted subject search', async ({ page }) => {
  const title = 'Action Chunking and Exploratory Data Collection Yield Exponential Improvements in Behavior Cloning for Continuous Control';
  await page.goto(`${BASE}/search/?q=${encodeURIComponent(title.toLowerCase())}`);
  const citing = page.getByRole('region', { name: 'Citing articles' });
  const original = page.getByRole('link', { name: 'Read on arXiv, ' + title });
  await expect(original).toHaveText('Read on arXiv');
  await expect(original).toHaveAttribute('href', 'https://arxiv.org/abs/2507.09061');
  const chapters = citing.locator('a[data-search-result]');
  await expect(chapters).toHaveCount(2);
  const input = page.getByRole('searchbox', { name: 'Search the wiki' });
  await input.press('ArrowDown');
  await expect(chapters.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/manipulation\/action-chunking\/#ref-zhang-chunking-exploration-2025$/);
  await expect(page.locator(':target a[href*="2507.09061"]').first()).toBeVisible();

  await page.goto(`${BASE}/search/?q=world%20models`);
  await expect(page.getByRole('region', { name: 'Wiki pages', exact: true }).getByRole('link').first()).toBeVisible();
  await input.fill('"world models"');
  await expect(page.getByRole('status')).toContainText('arXiv:1803.10122');
});

test('a known paper title can answer while the ordinary directory is still loading', async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/search-index.json', async route => {
    await waiting;
    await route.continue();
  });
  try {
    await page.goto(`${BASE}/search/?q=real-time%20execution%20of%20action%20chunking%20flow%20policies`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('status')).toContainText('arXiv:2506.07339');
  } finally {
    release();
  }
});

test('ordinary results remain available when the paper catalogue needs a retry', async ({ page }) => {
  let attempts = 0;
  await page.route('**/paper-citations.json', route => ++attempts === 1
    ? route.fulfill({ json: { temporary: 'unavailable' } }) : route.continue());
  await page.goto(`${BASE}/search/?q=real-time%20execution%20of%20action%20chunking%20flow%20policies`);
  await expect(page.getByRole('region', { name: 'Wiki pages', exact: true }).getByRole('link').first()).toBeVisible();
  await expect(page.getByRole('note').filter({ hasText: 'Paper titles could not be checked' })).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('status')).toContainText('arXiv:2506.07339');
  expect(attempts).toBe(2);
});

test('a paper linked only from a company profile has no technical chapter matches', async ({ page }) => {
  await page.goto(`${BASE}/search/?q=arxiv%3A2509.14139`);
  await expect(page.getByRole('status')).toHaveText('No technical chapters cite arXiv:2509.14139');
  await page.goto(`${BASE}/companies/unitree/`);
  await expect(page.locator('a[href*="arxiv.org/"][href*="2509.14139"]').first()).toBeAttached();
});

for (const width of [390, 1440]) {
  test(`a lesson from search shows the question and controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const query of ['How do robots learn new tasks?', 'Learning from a puppeteer']) {
      await page.goto(`${BASE}/search/?q=${encodeURIComponent(query)}`);
      const link = page.locator('main li a').first();
      await expect(link).toHaveAttribute('href', '/how-robots-work/#puppeteer');
      await link.click();
      const question = page.locator('h2#puppeteer');
      await expect(question).toBeInViewport();
      await expect(page.locator('[data-x="start"]')).toBeInViewport();
      await expect.poll(() => question.evaluate((heading) => {
        const { top, left } = heading.getBoundingClientRect();
        return document.elementFromPoint(left + 5, top + 5) === heading;
      })).toBe(true);
    }
  });
}
