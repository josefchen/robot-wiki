import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOMAINS, publishedModules } from '../../data/modules';
import { COMPANY_BRIEFS } from '../../data/company-briefs';
import { WEEKLY_EDITION_PATHS, WEEKLY_PATH } from '../../lib/weekly-paths';
import { startStaticExportServer, type StaticExportServer } from './static-export-server';

/**
 * Registry-driven global sweep: axe-core with
 * zero violations on EVERY published module route plus every other
 * generated route, enumerated from the module registry rather than a
 * hard-coded sample, so a newly published module joins the sweep
 * automatically.
 *
 * The same pass covers the site-wide console/network cleanliness,
 * the single-theme invariant,
 * and font loading. Run against the shipped artifact: the
 * static export served on an OS-assigned port.
 *
 * The 404 page is included since the React hydration mismatch (#418) was
 * fixed (2026-08-15, polish-go-public): the exported document now carries
 * a pre-hydration guard that redirects unknown paths to /404/ before
 * React hydrates, so the route is console-clean like every other.
 */

const OUT = join(process.cwd(), 'out');
/**
 * The site's one page-ground token. Every route
 * resolves to exactly this: there is no second theme and no
 * prefers-color-scheme branch, so a route reporting anything else is either
 * unthemed or has been given a ground of its own.
 *
 * Updated for the research-page standard of 10 October 2026:
 * the paper #FAFAF8 replaces the brand-v2 ground #F5F6F7, at the same exact
 * equality.
 */
const PAGE_GROUND = 'rgb(250, 250, 248)';

/**
 * Routes served as-is by the export server (each has its index.html).
 * The 404 route joins via a dedicated test below: it must be requested
 * through the host-like 404 fallback to prove the guard redirect leaves
 * a clean, accessible page.
 */
const ROUTES: string[] = [
  '/now/',
  WEEKLY_PATH,
  ...WEEKLY_EDITION_PATHS,
  '/',
  ...DOMAINS.map((d) => `/${d}/`),
  '/market-map/',
  '/market-map/public/',
  '/market-map/rounds/',
  '/market-map/investors/',
  '/playground/',
  '/companies/',
  '/companies/unitree/',
  ...COMPANY_BRIEFS.map((brief) => `/companies/${brief.slug}/`),
  '/how-robots-work/',
  '/search/',
  '/glossary/',
  '/robots-in-3d/',
  '/credits/',
  '/editorial-policy/',
  '/about/',
  '/changes/',
  '/privacy/',
  '/a-z/',
  ...publishedModules().map((m) => `/${m.domain}/${m.slug}/`),
  '/404/',
];

let server: StaticExportServer | null = null;
let BASE: string;

test.beforeAll(async () => {
  expect(
    existsSync(join(OUT, 'index.html')),
    'out/ is missing or stale: run `npm run build` before the axe-registry-sweep spec',
  ).toBe(true);
  // Host-like fallback so the 404 route renders the themed document the
  // way production does (see the 404 test inside the sweep).
  server = await startStaticExportServer(OUT, 0, { notFoundFallback: true });
  BASE = `http://localhost:${server.port}`;
});

test.afterAll(async () => {
  await server?.stop();
});

interface RouteObservations {
  consoleErrors: string[];
  failedRequests: string[];
}

/** Collect console errors and failed (>=400) requests for one page load. */
function observe(page: Page): RouteObservations {
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });
  return { consoleErrors, failedRequests };
}

test.describe('registry-driven axe + console sweep', () => {
  for (const route of ROUTES) {
    test(`zero axe violations, zero console errors: ${route}`, async ({ page }) => {
      // axe's color-contrast pass on the largest table pages (datasets,
      // hardware guide) can take tens of seconds under SwiftShader; the
      // 30s default is not enough for them.
      test.setTimeout(90_000);
      const observed = observe(page);
      const response = await page.goto(`${BASE}${route}`, {
        waitUntil: 'load',
      });
      expect(response?.status(), `${route} serves 200`).toBe(200);
      // Settled idle: hydration and font swaps complete before judging.
      await page.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page }).analyze();
      expect(
        results.violations,
        `axe violations on ${route}: ${JSON.stringify(
          results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
        )}`,
      ).toEqual([]);

      expect(
        observed.consoleErrors,
        `console errors on ${route}`,
      ).toEqual([]);
      expect(
        observed.failedRequests,
        `failed requests on ${route}`,
      ).toEqual([]);

      // Single-theme invariant: the page background is the
      // ground token after full load; no unthemed default-white page.
      const bg = await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      );
      expect(bg, `${route} body background`).toBe(PAGE_GROUND);
    });
  }

  test('search with an executed query stays clean', async ({ page }) => {
    const observed = observe(page);
    await page.goto(`${BASE}/search/`);
    const box = page.getByRole('searchbox', { name: /search/i }).first();
    await box.fill('policy');
    await box.press('Enter');
    // Wait for a results region to settle (Pagefind on the static index).
    await page.waitForTimeout(1500);
    expect(observed.consoleErrors).toEqual([]);
    expect(observed.failedRequests).toEqual([]);
  });

  test('the three typefaces resolve on home and a module page', async ({ page }) => {
    // Updated for the research-page standard of 10 October
    // 2026: DM Sans (the H1 display), Geist (interface and article
    // prose) and Geist Mono (numerals and code) replace IBM Plex Sans,
    // Newsreader and IBM Plex Mono. Each family must lead its stack, and
    // names match whole, so Geist Mono cannot pass for Geist. Article prose
    // only exists on article routes.
    for (const route of ['/', '/manipulation/action-chunking/']) {
      await page.goto(`${BASE}${route}`);
      await page.waitForLoadState('networkidle');
      const fonts = await page.evaluate(() => {
        const monoText = document.querySelector('pre, code, .font-mono');
        return {
          display: getComputedStyle(document.querySelector('h1') ?? document.body).fontFamily,
          sans: getComputedStyle(document.body).fontFamily,
          prose: getComputedStyle(
            document.querySelector('.prose[data-pagefind-body] p, .prose p') ?? document.body,
          ).fontFamily,
          mono: monoText ? getComputedStyle(monoText).fontFamily : '',
        };
      });
      expect(fonts.display, `${route} H1 uses DM Sans`).toMatch(/^"?DM Sans"?,/);
      expect(fonts.sans, `${route} UI text uses Geist`).toMatch(/^"?Geist"?,/);
      // The home index may have no code or monospaced numerals to sample.
      if (route !== '/' || fonts.mono) {
        expect(fonts.mono, `${route} code uses Geist Mono`).toMatch(/^"?Geist Mono"?,/);
      }
      if (route !== '/') {
        expect(fonts.prose, `${route} prose uses Geist`).toMatch(/^"?Geist"?,/);
      }
      // The outgoing faces must be gone, not merely outranked: shipping
      // every family would pass every assertion above.
      for (const [slot, family] of Object.entries(fonts)) {
        expect(family, `${route} ${slot} still names a retired face`).not.toMatch(
          /IBM Plex|Newsreader|Tektur|Source Serif|JetBrains/i,
        );
      }
    }
  });

  test('the 404 page is axe-clean and console-clean through the host fallback', async ({ page }) => {
    // Request an unknown path (not /404/ directly) so the server behaves
    // like a real host: 404 status + themed document, guard redirect to
    // /404/, then hydration. This is the surface the 404 route flows test.
    const observed = observe(page);
    const response = await page.goto(`${BASE}/manipulation/does-not-exist/`, {
      waitUntil: 'load',
    });
    // The initial miss is a 404 by definition; the redirect then serves 200.
    expect(response?.status()).toBe(404);
    await page.waitForURL(/\/404\/$/);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations,
      `axe violations on the 404 page: ${JSON.stringify(
        results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
      )}`,
    ).toEqual([]);
    // Only the expected 404s: the unknown path itself (plus its RSC probe).
    // No hydration errors, no failed assets.
    expect(
      observed.consoleErrors.filter((e) => !e.includes('404')),
      'no non-404 console errors on the 404 flow',
    ).toEqual([]);
    expect(
      observed.failedRequests.filter((f) => !f.includes('/manipulation/does-not-exist')),
      'no failed asset requests on the 404 flow',
    ).toEqual([]);
    const bg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(bg, '404 body background').toBe(PAGE_GROUND);
  });
});

test.describe('responsive viewports', () => {
  // Drawer open/navigate/close at 375 is covered by navigation.spec and
  // design-chrome.spec; per-module 375px no-overflow checks live in each
  // module spec. This block adds the cross-area sample: the same four
  // surfaces at all three widths, including the tablet width nothing else
  // covers.
  const SAMPLED: Array<[string, string]> = [
    ['/', 'home'],
    ['/manipulation/action-chunking/', 'prose module'],
    ['/market-map/', 'market map'],
    ['/market-map/public/', 'public companies'],
    ['/market-map/rounds/', 'recent rounds'],
    ['/market-map/investors/', 'investors'],
    ['/playground/', 'playground'],
    ['/companies/', 'company profiles'],
    ['/companies/unitree/', 'company profile'],
    ['/companies/figure-ai/', 'company brief'],
  ];

  for (const [width, height] of [
    [375, 812],
    [768, 1024],
    [1280, 800],
  ] as const) {
    for (const [route, label] of SAMPLED) {
      test(`no horizontal overflow at ${width}px on the ${label}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(`${BASE}${route}`, { waitUntil: 'load' });
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${label} overflows at ${width}px`).toBeLessThanOrEqual(0);
      });
    }
  }

  test('playground controls remain usable at 375px', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    await page.goto(`${BASE}/playground/`, { waitUntil: 'load' });
    // The joint sliders render and respond at phone width (the canvas may
    // still be initializing under SwiftShader; the controls are the claim).
    const slider = page.getByRole('slider').first();
    await expect(slider).toBeVisible();
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
    await context.close();
  });
});

test.describe('sitemap routes agree with the registry', () => {
  test('every sitemap loc is covered by this sweep', () => {
    const xml = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
    const swept = new Set(ROUTES);
    for (const match of xml.matchAll(/<loc>[^<]*robot-wiki\.com([^<]*)<\/loc>/g)) {
      expect(swept, `sitemap loc ${match[1]} missing from the sweep route set`).toContain(match[1]);
    }
  });
});
