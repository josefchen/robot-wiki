import { expect, test, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { publishedModules } from '../../data/modules';
import { forEachInOwnContext } from './helpers/per-route-context';
import { COMPANIES } from '../../data/companies';
import { formatLongDate } from '../../lib/dates';
import { MARKET_MAP_AS_OF } from '../../lib/market-map';

const COMPANY_COUNT = COMPANIES.length;
const countWhere = (keep: (company: (typeof COMPANIES)[number]) => boolean) => COMPANIES.filter(keep).length;

const ROUTE = '/market-map/';

async function noOverflow(page: Page) {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );
}

function segmentTab(page: Page, name: RegExp) {
  return page.getByRole('group', { name: 'Segment' }).getByRole('button', { name });
}

/**
 * The ancestors whose overflow cuts off part of a control's focus ring (its
 * border box grown by outline offset and width) or its bottom rule. A scroll
 * container clips at its padding box, so neither shows past it.
 */
function clippedBy(target: Locator, part: 'ring' | 'rule') {
  return target.evaluate((el, part) => {
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const grow = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
    const box =
      part === 'ring'
        ? { left: r.left - grow, top: r.top - grow, right: r.right + grow, bottom: r.bottom + grow }
        : { left: r.left, top: r.bottom - parseFloat(style.borderBottomWidth), right: r.right, bottom: r.bottom };
    const cut: string[] = [];
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const b = a.getBoundingClientRect();
      const left = b.left + a.clientLeft;
      const top = b.top + a.clientTop;
      if (
        box.left < left - 0.5 ||
        box.top < top - 0.5 ||
        box.right > left + a.clientWidth + 0.5 ||
        box.bottom > top + a.clientHeight + 0.5
      ) {
        cut.push(`${a.tagName.toLowerCase()}[${a.getAttribute('aria-label') ?? a.className.slice(0, 48)}]`);
      }
    }
    return cut;
  }, part);
}

function statusSelect(page: Page) {
  return page.locator('#filter-status');
}

function tiles(page: Page) {
  return page.locator('button[data-map-tile]');
}

function tile(page: Page, id: string) {
  return page.locator(`button[data-map-tile="${id}"]`);
}

/** The open company's details: a side sheet, or a bottom sheet on phones. */
function sheet(page: Page, name: string | RegExp) {
  return page.getByRole('dialog', { name });
}

async function openMoreFilters(page: Page) {
  const toggle = page.getByRole('button', { name: /More filters/ });
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  await expect(page.locator('#filter-country')).toBeVisible();
}

test.describe('market map visualization', () => {
  test('maps every company in six segments', async ({
    page,
  }) => {
    const response = await page.goto(ROUTE);
    expect(response?.ok()).toBe(true);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Market Map' }),
    ).toBeVisible();
    await expect(page.getByText(`${COMPANY_COUNT} of ${COMPANY_COUNT} companies`)).toBeVisible();
    await expect(tiles(page)).toHaveCount(COMPANY_COUNT);
    await expect(
      page.getByRole('heading', { name: /Foundation models/ }),
    ).toContainText(String(countWhere((c) => c.segment === 'foundation-models')));
    await expect(page.getByRole('heading', { name: /^Humanoids/ })).toContainText(
      String(countWhere((c) => c.segment === 'humanoids')),
    );
    await expect(
      page.getByRole('heading', { name: /Industrial \/ logistics/ }),
    ).toContainText(String(countWhere((c) => c.segment === 'industrial-logistics')));
    await expect(
      page.getByRole('heading', { name: /Vertical applications/ }),
    ).toContainText(String(countWhere((c) => c.segment === 'vertical-applications')));
    await expect(
      page.getByRole('heading', { name: /Simulation \/ tooling/ }),
    ).toContainText(String(countWhere((c) => c.segment === 'simulation-tooling')));
    await expect(page.getByRole('heading', { name: /^Components/ })).toContainText(
      String(countWhere((c) => c.segment === 'components-hardware')),
    );
    // The date shows under the filters and says what it dates: the end of the
    // rounds that the map was compared with. The records were read on many
    // days, so the page lead gives none.
    await expect(page.locator('[data-as-of]')).toBeVisible();
    await expect(page.locator('[data-as-of]')).toContainText(
      `Latest rounds were compared with Recent rounds, which run to ${formatLongDate(MARKET_MAP_AS_OF)}. Each record gives the day its own sources were read.`,
    );
    const lead = page.locator('header[data-page-header] [data-page-lead]');
    await expect(lead).toBeVisible();
    await expect(lead).toHaveText(
      `Find the latest disclosed funding round or status for ${COMPANY_COUNT} robotics startups and established companies in six segments.`,
    );
    await expect(lead.locator('time')).toHaveCount(0);
    // The Market section's five pages: this one marked, the other four linked.
    const section = page.getByRole('navigation', { name: 'Market' });
    await expect(section.locator('[aria-current="page"]')).toHaveText('Market map');
    await expect(section.getByRole('link')).toHaveCount(4);
    await expect(section.getByRole('link', { name: 'Investors' })).toHaveAttribute('href', '/market-map/investors/');
    await expect(section.getByRole('link', { name: 'Companies', exact: true })).toHaveAttribute('href', '/companies/');
    await expect(section.getByRole('link', { name: 'Public companies' })).toHaveAttribute(
      'href',
      '/market-map/public/',
    );
    await expect(section.getByRole('link', { name: 'Recent rounds' })).toHaveAttribute(
      'href',
      '/market-map/rounds/',
    );
    // At desktop width the six segments sit side by side: every segment
    // heading starts on the same line, so the whole landscape reads at once.
    const tops = await page.locator('[data-segment] > h2').evaluateAll((headings) =>
      headings.map((heading) => Math.round(heading.getBoundingClientRect().top)),
    );
    expect(tops).toHaveLength(6);
    // Simulation / tooling and Components share the last column.
    expect(new Set(tops.slice(0, 5)).size).toBe(1);
    expect(tops[5]).toBeGreaterThan(tops[4]);
  });

  test('links to the sales chart and its sample without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    try {
      await page.goto(ROUTE);
      const sales = page.getByRole('link', { name: 'unit sales chart (PDF)' });
      const scope = page.getByRole('link', { name: 'survey coverage (PDF)' });
      await expect(sales).toBeVisible();
      await expect(sales).toHaveAttribute(
        'href',
        'https://ifr.org/img/worldrobotics/Executive_Summary_WR_2026_-_Service_Robots.pdf#page=4',
      );
      await expect(scope).toHaveAttribute(
        'href',
        'https://ifr.org/img/worldrobotics/Sources___Methods_WR_2026_-_Service_Robots.pdf#page=17',
      );
      await sales.focus();
      await page.keyboard.press('Tab');
      await expect(scope).toBeFocused();
    } finally {
      await page.close();
    }
  });

  test('filters compose, deep-link, and clear', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await segmentTab(page, /^Humanoids/).click();
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids')} of ${COMPANY_COUNT} companies`)).toBeVisible();
    // 34 tiles for the 34-row humanoids segment (see the heading count
    // above; both oracles must agree).
    await expect(tiles(page)).toHaveCount(countWhere((c) => c.segment === 'humanoids'));
    expect(page.url()).toContain('segment=humanoids');

    await openMoreFilters(page);
    await page.getByLabel('Country', { exact: true }).selectOption('US');
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US')} of ${COMPANY_COUNT} companies`)).toBeVisible();

    await page.getByLabel('Stage / status', { exact: true }).selectOption('private');
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US' && c.status === 'private')} of ${COMPANY_COUNT} companies`)).toBeVisible();

    const filteredUrl = page.url();
    await page.goto(filteredUrl);
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US' && c.status === 'private')} of ${COMPANY_COUNT} companies`)).toBeVisible();
    await expect(tiles(page)).toHaveCount(countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US' && c.status === 'private'));
    // Filters arriving with the URL open the fold that holds them.
    await expect(page.locator('#filter-country')).toHaveValue('US');

    await page.getByRole('button', { name: 'Bubble' }).click();
    await expect(page.getByRole('group', { name: /bubble chart/i })).toBeVisible();
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US' && c.status === 'private')} of ${COMPANY_COUNT} companies`)).toBeVisible();

    await page.getByRole('button', { name: 'Timeline' }).click();
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US' && c.status === 'private')} of ${COMPANY_COUNT} companies`)).toBeVisible();

    await page.getByRole('button', { name: 'Grid' }).click();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByText(`${COMPANY_COUNT} of ${COMPANY_COUNT} companies`)).toBeVisible();
    expect(new URL(page.url()).search).toBe('');
  });

  test('name search narrows the map and lives in the URL', async ({ page }) => {
    await page.goto(ROUTE);
    await page.getByRole('searchbox', { name: 'Company or lead investor' }).fill('dyn');
    await expect(page.getByText(`3 of ${COMPANY_COUNT} companies`)).toBeVisible();
    await expect(tiles(page)).toHaveCount(3);
    expect(new URL(page.url()).searchParams.get('q')).toBe('dyn');
    await page.reload();
    await expect(page.getByRole('searchbox', { name: 'Company or lead investor' })).toHaveValue('dyn');
    await expect(tiles(page)).toHaveCount(3);
  });

  test('invalid params fall back to the full set', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto(`${ROUTE}?segment=bogus&status=999`);
    await expect(page.getByText(`${COMPANY_COUNT} of ${COMPANY_COUNT} companies`)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('dependent facets hide zero-count sub-segments', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    const sub = page.locator('#filter-subsegment');
    await expect(sub.locator('option[value="warehouse-automation"]')).toHaveCount(
      1,
    );
    await segmentTab(page, /^Humanoids/).click();
    await expect(sub.locator('option[value="industrial-humanoids"]')).toHaveCount(
      1,
    );
    await expect(sub.locator('option[value="warehouse-automation"]')).toHaveCount(
      0,
    );
  });

  test('company details open in a sheet and keep unknown funding honest', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await tile(page, 'physical-intelligence').click();
    const pi = sheet(page, 'Physical Intelligence');
    await expect(pi).toBeVisible();
    await expect(pi.getByRole('heading', { name: 'Physical Intelligence' })).toBeFocused();
    await expect(page).toHaveURL(/#company-physical-intelligence$/);
    await expect(pi.getByText(/openpi repository includes weights for π0, π0-FAST and π0.5/)).toBeVisible();
    // The sourced 2026 valuation displaced the earlier Series B in the latest
    // fields. The caveat keeps the closed round distinct from later talks.
    for (const field of ['amount', 'date', 'round-type', 'leads']) {
      await expect(pi.locator(`[data-field="${field}"]`)).toHaveText('not disclosed');
    }
    await expect(pi.locator('[data-field="valuation"]')).toHaveText('$11.5B');
    const roundNote = pi.locator('[data-round-caveat]');
    await expect(roundNote).toContainText('a $600M Series B at $5.6B led by CapitalG');
    await expect(roundNote).toContainText('talks to raise at least $1B at about $20B, not yet closed');
    await expect(pi.getByRole('link', { name: 'Physical Intelligence is seeking a valuation of about $20 billion' }))
      .toHaveAttribute('href', 'https://qz.com/physical-intelligence-funding-talks-20-billion-valuation-102726');
    // Readers need the current base models as well as the original release.
    const piRelease = 'openpi (code and weights for π0, π0-FAST and π0.5)';
    await expect(pi.getByRole('link', { name: /openpi base model checkpoints/ }))
      .toHaveAttribute('href', 'https://github.com/Physical-Intelligence/openpi#base-models');
    const piOpenSource = pi.locator('[data-field="open-source"]');
    await expect(piOpenSource).toBeVisible();
    await expect(piOpenSource).toHaveText(piRelease);
    await pi.getByRole('button', { name: 'Close Physical Intelligence details' }).click();
    await expect(page.getByText(piRelease)).toHaveCount(0);
    await expect(tile(page, 'physical-intelligence')).toBeFocused();

    const chefTile = tile(page, 'chef-robotics');
    await expect(chefTile).toHaveAccessibleName(/latest round \$43\.1M/);
    await expect(chefTile).toContainText('$43.1M');
    await chefTile.click();
    const chef = sheet(page, 'Chef Robotics');
    await expect(chef.locator('[data-field="amount"]')).toHaveText('$43.1M with debt');
    await expect(chef.locator('[data-field="total-raised"]')).toHaveText('$65.6M');

    await tile(page, 'unitree-robotics').click();
    const unitree = sheet(page, 'Unitree Robotics');
    await expect(unitree.locator('[data-field="status"]')).toHaveText('IPO');
    // The card gives the prospectus's own counts. The rounded press figures
    // (5,500 humanoids, 30,000+ quadrupeds, about 33% share) stay out.
    await expect(
      unitree.getByText(/5,511 humanoids shipped and 23,037 quadrupeds sold in 2025 \(prospectus\)/).first(),
    ).toBeVisible();
    await expect(unitree.getByText(/5,500/)).toHaveCount(0);
    await expect(unitree.getByText(/30,000\+/)).toHaveCount(0);
    await expect(unitree.getByText(/33%/)).toHaveCount(0);
    await expect(unitree.getByText(/profitable since 2025/)).toHaveCount(0);

    await tile(page, 'covariant').click();
    const covariant = sheet(page, 'Covariant');
    await expect(covariant.getByText('not disclosed').first()).toBeVisible();
    await expect(covariant).not.toContainText('$0');
  });

  test('timeline renders the 2023-2026 anchors', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await page.getByRole('button', { name: 'Timeline' }).click();
    await expect(page.getByText('Figure AI')).toBeVisible();
    // Both anchors lost a floor on 2026-10-19 (market-map field audit):
    // Figure's release says the Series C "exceeds $1B" and TechCrunch says
    // Skild's round "values it at more than $14 billion". Neither floor is
    // a figure, so the row prints the bound in words and each card carries
    // the floor as a sourced caveat.
    const chefRow = page.locator('[data-timeline-id][data-company-id="chef-robotics"]');
    await expect(chefRow).toContainText('$43.1M');
    const figureRow = page.locator('[data-timeline-id][data-company-id="figure-ai"]');
    await expect(figureRow).toContainText('over $1B at $39B');
    const skildRow = page.locator('[data-timeline-id][data-company-id="skild-ai"]');
    await expect(skildRow).toContainText('$1.4B');
    await expect(skildRow).toContainText('at over $14B');
    await expect(page.getByText('Unitree Robotics')).toBeVisible();

    const unitree = page.locator('[data-company-id="unitree-robotics"]');
    await expect(unitree).toContainText('IPO');

    const figure = page.locator('[data-company-id="figure-ai"]');
    await figure.getByRole('button').click();
    const details = sheet(page, 'Figure AI');
    // The round line names its source by number, dated, without a second
    // link; that entry of the Sources list links the page.
    const roundLine = details.locator('[data-round-source]');
    await expect(roundLine).toContainText(/, source \d+ below, as of /);
    await expect(roundLine.locator('a')).toHaveCount(0);
    const number = Number(/, source (\d+) below/.exec(await roundLine.innerText())![1]);
    const entry = details.getByRole('region', { name: 'Sources' }).getByRole('listitem').nth(number - 1);
    await expect(entry.locator('[data-source-number]')).toHaveText(String(number));
    await expect(entry.getByRole('link')).toHaveAttribute('href', /^https:\/\//);

    const covariant = page.locator('[data-company-id="covariant"]');
    await covariant.getByRole('button').click();
    await expect(sheet(page, 'Covariant').getByText('not disclosed').first()).toBeVisible();
  });

  test('bubble view excludes null funding and labels axes', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await page.getByRole('button', { name: 'Bubble' }).click();
    const marks = page.locator('circle[data-company-id]');
    const markCount = await marks.count();
    expect(markCount).toBeGreaterThan(0);
    expect(markCount).toBeLessThan(COMPANY_COUNT);
    await expect(page.getByText('Founding year', { exact: true })).toBeVisible();
    await expect(page.getByText(/left off, not drawn at zero/)).toBeVisible();
    await expect(page.locator('circle[data-company-id="covariant"]')).toHaveCount(
      0,
    );
    const piMark = page.locator('circle[data-company-id="physical-intelligence"]');
    await expect(piMark).toHaveAccessibleName('Physical Intelligence, founded 2024, valuation $11.5B');
    await piMark.focus();
    await expect(page.locator('[data-bubble-label]')).toContainText('valuation $11.5B');
    await page.locator('circle[data-company-id="figure-ai"]').click();
    await expect(sheet(page, 'Figure AI')).toBeVisible();
    await expect(sheet(page, 'Figure AI').locator('[data-field="valuation"]')).toHaveText('$39B');
  });

  test('empty filter state is recoverable', async ({ page }) => {
    await page.goto(ROUTE);
    await segmentTab(page, /^Components/).click();
    await openMoreFilters(page);
    await statusSelect(page).selectOption('shut-down');
    await expect(
      page.getByText('No companies match these filters.'),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).first().click();
    await expect(page.getByText(`${COMPANY_COUNT} of ${COMPANY_COUNT} companies`)).toBeVisible();
  });

  test('acquired and shut-down statuses are truthful', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await openMoreFilters(page);
    await statusSelect(page).selectOption('acquired');
    await expect(tile(page, 'boston-dynamics')).toBeVisible();
    await expect(tile(page, 'irobot')).toBeVisible();
    await expect(tile(page, 'berkshire-grey')).toBeVisible();
    // pollen-robotics moved private -> acquired on 2026-10-20 (market-map
    // field audit): Hugging Face announced that it had bought the company on
    // 14 April 2025 (its blog).
    await expect(tile(page, 'pollen-robotics')).toBeVisible();
    // abb-robotics moved acquired -> public the same day: ABB and SoftBank
    // signed the sale on 8 October 2025 and expected it to close in
    // mid-to-late 2026, and no fetched source reports that it has closed,
    // so it is still a division of the listed ABB Ltd.
    await expect(tile(page, 'abb-robotics')).toHaveCount(0);
    // mentee-robotics moved private -> acquired on 2026-08-18: Mobileye's
    // Form 8-K records the acquisition completed Feb 3, 2026.
    await expect(tile(page, 'mentee-robotics')).toBeVisible();
    // covariant moved acquired -> private on 2026-10-19 (market-map field
    // audit): Amazon hired its founders and licensed its models, and
    // TechCrunch reports Covariant "will continue operating" under Ted
    // Stinson. No source calls it an acquisition.
    await expect(tile(page, 'covariant')).toHaveCount(0);
    // Each says so on its tile.
    await expect(tile(page, 'boston-dynamics')).toContainText('Acquired');

    await statusSelect(page).selectOption('shut-down');
    await expect(tile(page, 'k-scale-labs')).toBeVisible();
    await expect(tile(page, 'k-scale-labs')).toContainText('Shut down');
    await expect(tiles(page)).toHaveCount(1);
  });

  test('is usable at 375px and has no axe violations', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(ROUTE);
    await expect(page.getByRole('button', { name: /More filters/ })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);

    await segmentTab(page, /^Humanoids/).click();
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids')} of ${COMPANY_COUNT} companies`)).toBeVisible();
    await openMoreFilters(page);
    await page.getByRole('button', { name: /More filters/ }).click();
    await expect(page.locator('#filter-country')).toBeHidden();

    await page.getByRole('button', { name: 'Timeline' }).click();
    expect(await noOverflow(page)).toBe(true);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('the details are a modal bottom sheet on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ROUTE);
    await tile(page, 'figure-ai').click();
    const details = sheet(page, 'Figure AI');
    await expect(details).toHaveAttribute('aria-modal', 'true');
    await expect(details).toHaveAttribute('data-company-sheet', 'bottom');
    // The sheet rises to rest on the bottom edge and the page behind it is
    // still.
    const panel = details.locator(':scope > div').nth(1);
    await expect
      .poll(async () => {
        const box = await panel.boundingBox();
        return Math.round((box?.y ?? 0) + (box?.height ?? 0));
      })
      .toBe(844);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    // Tab stays inside the sheet.
    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null),
      ).toBe(true);
    }
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
    // The browser's Back closes it, as on desktop.
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    expect(await noOverflow(page)).toBe(true);
  });

  test('filter bar is keyboard operable', async ({ page }) => {
    await page.goto(ROUTE);
    await segmentTab(page, /^Humanoids/).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(`${countWhere((c) => c.segment === 'humanoids')} of ${COMPANY_COUNT} companies`)).toBeVisible();
    await page.getByRole('button', { name: 'Timeline' }).press('Enter');
    await expect(page.getByText('Figure AI')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).press('Enter');
    await expect(page.getByText(`${COMPANY_COUNT} of ${COMPANY_COUNT} companies`)).toBeVisible();
    // The cleared button is gone; focus moves to the tab the reset selects,
    // never to the body, and the count is a polite status region.
    await expect(segmentTab(page, /^All/)).toBeFocused();
    await expect(page.locator('[data-result-count]')).toHaveAttribute('role', 'status');
    await expect(page.locator('[data-result-count]')).toHaveAttribute('aria-live', 'polite');
    // The empty state's own Clear filters keeps focus the same way.
    await page.getByRole('searchbox', { name: 'Company or lead investor' }).fill('zzz');
    await expect(page.getByText(`0 of ${COMPANY_COUNT} companies`)).toBeVisible();
    await page
      .locator('[data-market-map-empty]')
      .getByRole('button', { name: 'Clear filters' })
      .press('Enter');
    await expect(page.getByText(`${COMPANY_COUNT} of ${COMPANY_COUNT} companies`)).toBeVisible();
    await expect(segmentTab(page, /^All/)).toBeFocused();
  });

  test('segment tabs show their whole focus ring and selected rule', async ({
    page,
  }) => {
    // The tab row is a scroll container at every width; it overflows on a
    // phone and on a tablet.
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 375, height: 812 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`${ROUTE}?segment=humanoids`);
      const at = `at ${viewport.width}px`;
      const selected = segmentTab(page, /^Humanoids/);
      await expect(selected).toHaveAttribute('aria-pressed', 'true');
      // The selected tab's 1 px ink rule is in view and drawn over the row's
      // hairline, not under it.
      expect(await clippedBy(selected, 'rule'), at).toEqual([]);
      expect(
        await selected.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return document.elementFromPoint(r.left + r.width / 2, r.bottom - 0.5) === el;
        }),
        at,
      ).toBe(true);
      // Every tab, reached by keyboard, shows its whole ring.
      const tabs = page.getByRole('group', { name: 'Segment' }).getByRole('button');
      const count = await tabs.count();
      expect(count).toBeGreaterThan(1);
      await tabs.first().focus();
      await page.keyboard.press('Shift+Tab');
      for (let i = 0; i < count; i++) {
        await page.keyboard.press('Tab');
        await expect(tabs.nth(i)).toBeFocused();
        expect(await tabs.nth(i).evaluate((el) => el.matches(':focus-visible')), at).toBe(true);
        expect(await clippedBy(tabs.nth(i), 'ring'), `tab ${i + 1} of ${count} ${at}`).toEqual([]);
      }
    }
  });

  test('the map is one tab stop with arrow keys; Enter opens, Escape and Back close', async ({
    page,
  }) => {
    await page.goto(ROUTE);
    await expect(page.locator('button[data-map-tile][tabindex="0"]')).toHaveCount(1);
    await tiles(page).first().focus();
    const first = await page.evaluate(() => document.activeElement?.getAttribute('data-map-tile'));
    // Down stays in the column: the next tile is directly below.
    await page.keyboard.press('ArrowDown');
    const below = await page.evaluate(() => document.activeElement?.getAttribute('data-map-tile'));
    expect(below).toBeTruthy();
    expect(below).not.toBe(first);
    const [a, b] = await Promise.all(
      [first, below].map((id) => tile(page, id as string).boundingBox()),
    );
    expect(Math.abs((a?.x ?? 0) - (b?.x ?? 1))).toBeLessThan(2);
    expect(b!.y).toBeGreaterThan(a!.y);
    await page.keyboard.press('ArrowRight');
    const right = await page.evaluate(() => document.activeElement?.getAttribute('data-map-tile'));
    expect(right).not.toBe(below);
    await expect(page.locator('button[data-map-tile][tabindex="0"]')).toHaveCount(1);

    // Enter opens the details and the URL names the company.
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`#company-${right}$`));
    await expect(page.getByRole('dialog')).toBeVisible();
    // Escape closes them and hands focus back to the tile.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(tile(page, right as string)).toBeFocused();
    expect(new URL(page.url()).hash).toBe('');

    // Back closes them too, and Forward reopens.
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe('/market-map/');
    await page.goForward();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('uppercase letterspaced micro-labels stay at or under 5', async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const routes = [
      '/',
      '/glossary/',
      '/market-map/',
      '/playground/',
      ...publishedModules().map((m) => `/${m.domain}/${m.slug}/`),
    ];
    await forEachInOwnContext(
      browser,
      routes,
      async (page, route) => {
        await page.goto(route);
        const count = await page.evaluate(() => {
          let n = 0;
          for (const el of Array.from(document.querySelectorAll('body *'))) {
            if (el.children.length > 0) continue;
            const text = (el.textContent ?? '').trim();
            if (text.length < 3) continue;
            const cs = getComputedStyle(el);
            const fontSize = parseFloat(cs.fontSize);
            if (fontSize > 15) continue;
            const spacing =
              cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
            if (spacing < 0.02 * fontSize) continue;
            const upper =
              cs.textTransform === 'uppercase' ||
              (text === text.toUpperCase() && /[A-Z]/.test(text));
            if (upper) n += 1;
          }
          return n;
        });
        expect(count, `${route} micro-label count`).toBeLessThanOrEqual(5);
      },
      { viewport: { width: 1440, height: 900 } },
    );
  });

  test('demoted micro-labels read as sentence case, not lowercase', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    // These labels were authored in lowercase source text because CSS was
    // uppercasing them. Once the uppercase transform came off they rendered
    // literally lowercase. innerText is the instrument that can see this:
    // it reflects text-transform, textContent does not.
    const cases: ReadonlyArray<{ route: string; labels: readonly string[]; openFolds?: boolean }> = [
      // The generative-video figure is one stage whose visible controls
      // are the video-model presets.
      {
        route: '/world-models/generative-video/',
        labels: ['Follows commands', 'Barely responds', 'Reverses pushes'],
      },
      // The reward-weight figure's weighted total, the Eureka replay's labels
      // and the planner figure's controller names sit in "How this was made".
      {
        route: '/rl-sim2real/reward-design-mpc/',
        labels: [
          'Eureka loop, scripted replay',
          'Fitness:',
          'Proposed reward code',
          'Scripted reward statistics',
          'Scripted reflection on the statistics',
          'Weighted total:',
          'Plans ahead: Model-based MPC (iLQR + MuJoCo)',
          'Learned by practice:',
        ],
        openFolds: true,
      },
      // The contact-geometry figure reads its contact count, patch and
      // tolerance as one readout sentence, so its labels are the error
      // control and the scenario that opens the readout. Both sit in the
      // figure's folds, which a reader opens first.
      {
        route: '/rl-sim2real/why-rl-locomotion/',
        labels: ['Contact-model error', 'Locomotion at'],
        openFolds: true,
      },
      // The whole-body-control readouts sit in "How this was made".
      {
        route: '/rl-sim2real/humanoid-wbc/',
        labels: [
          'Representative:',
          'Layers:',
          'Fastest loop:',
          "The simplest copy keeps the person's joint angles",
        ],
        openFolds: true,
      },
      // The taxonomy figure's one visible control names the form a model
      // imagines; its use tags moved into "Adjust more".
      { route: '/world-models/taxonomy/', labels: ['What it imagines', 'Summary'] },
    ];
    for (const { route, labels, openFolds } of cases) {
      await page.goto(route);
      if (openFolds) {
        const folds = page.locator('article [data-figure-fold]');
        for (const fold of await folds.all()) {
          if (!(await fold.evaluate((element) => (element as HTMLDetailsElement).open))) {
            await fold.locator(':scope > summary').press('Enter');
          }
          await expect(fold).toHaveJSProperty('open', true);
        }
      }
      // Match on labels that OPEN an element's rendered text. Substring
      // matching over the whole article would collide with body prose that
      // legitimately contains these phrases lowercase mid-sentence
      // ("two rollouts start from one shared initial frame").
      const openers = await page.evaluate(() =>
        Array.from(document.querySelectorAll('article *'))
          .map((el) => (el as HTMLElement).innerText?.trim() ?? '')
          .filter(Boolean)
          .map((t) => t.slice(0, 60)),
      );
      for (const label of labels) {
        expect(
          openers.filter((t) => t.startsWith(label)),
          `${route} renders "${label}" in sentence case`,
        ).not.toHaveLength(0);
        expect(
          openers.filter((t) => t.startsWith(label.toLowerCase())),
          `${route} no longer renders "${label}" all-lowercase`,
        ).toHaveLength(0);
      }
    }
    await page.goto('/classical/kinematics/');
    const joint = page.getByRole('columnheader', { name: 'Joint', exact: true });
    await expect(joint).toBeVisible();
    expect((await joint.innerText()).trim()).toBe('Joint');
    await page.goto('/manipulation/generalist-policies/');
    await expect(page.getByTestId('generalist-downloadable-only')).toHaveText('Downloadable only', {
      useInnerText: true,
    });
  });
});

test.describe('the companies table', () => {
  const COMPANIES_ROUTE = '/companies/';
  const rows = (page: Page) => page.locator('[data-company-row]');

  test('reads in full without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    try {
      await page.goto(COMPANIES_ROUTE);
      await expect(rows(page)).toHaveCount(COMPANY_COUNT);
      await expect(rows(page).last()).toBeVisible();
      await expect(page.getByRole('link', { name: `Download all ${COMPANY_COUNT} companies (CSV)` })).toHaveAttribute(
        'href',
        '/market-map/companies.csv',
      );
    } finally {
      await page.close();
    }
  });

  test('sorts, narrows, opens a record and downloads what is left', async ({ page }) => {
    await page.goto(`${COMPANIES_ROUTE}?segment=humanoids`);
    const humanoids = countWhere((c) => c.segment === 'humanoids');
    await expect(rows(page)).toHaveCount(humanoids);
    await page.getByRole('columnheader', { name: 'Valuation' }).getByRole('button').click();
    await expect(rows(page).first()).toHaveAttribute('data-company-row', 'figure-ai');
    expect(new URL(page.url()).search).toBe('?segment=humanoids&sort=valuation-desc');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: `Download ${humanoids} companies (CSV)` }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('robotics-companies.csv');
    await rows(page).first().getByRole('button', { name: 'Figure AI', exact: true }).click();
    await expect(sheet(page, 'Figure AI')).toBeVisible();
    await page.goBack();
    await expect(sheet(page, 'Figure AI')).toHaveCount(0);
    await expect(rows(page).first().getByRole('button', { name: 'Figure AI', exact: true })).toBeFocused();
  });

  test('stacks its rows on a phone, folds them and sorts from a list', async ({ page }) => {
    test.slow(); // The accessibility scan reads all 119 records.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(COMPANIES_ROUTE);
    const more = page.getByRole('button', { name: `Show all ${COMPANY_COUNT} companies` });
    await expect(more).toBeVisible();
    await page.getByLabel('Sort by').selectOption('valuation');
    expect(new URL(page.url()).search).toBe('?sort=valuation-desc');
    expect(await noOverflow(page)).toBe(true);
    await more.click();
    await expect(rows(page).last()).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
