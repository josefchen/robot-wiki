import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { waitForHydration } from './interaction-ready';
import { firstDraftModule, notFoundProbeRoute } from '../helpers/draft-fixtures';
import { startStaticExportServer, type StaticExportServer } from './static-export-server';

/**
 * Shared static-export server for the #418 specs below. Started lazily and
 * stopped on afterAll so the dev-server-backed specs in this file pay no
 * cost for it.
 */
let exportServer: StaticExportServer | null = null;
let exportBase: string | null = null;

async function resolveExportBase(): Promise<string> {
  if (!exportServer) {
    exportServer = await startStaticExportServer('out', 0, {
      notFoundFallback: true,
    });
    exportBase = `http://localhost:${exportServer.port}`;
  }
  return exportBase as string;
}

test.afterAll(async () => {
  await exportServer?.stop();
});

const GROUPS = [
  'Manipulation & Learned Policies',
  'RL, Sim-to-Real & Locomotion',
  'World Models',
  'Data, Hardware & Evaluation',
  'Classical Foundations',
  'Frontier & Open Problems',
  'Adjacent Domains',
];

/**
 * Updated for the research-page standard of 10 October 2026:
 * the persistent sidebar and the hamburger are gone. The taxonomy lives in
 * the panel the top bar's "Articles" button opens at every width, so the
 * desktop checks open it first and read the same groups, links and states
 * there.
 */
async function openArticles(page: import('@playwright/test').Page) {
  // A heavy article page can paint the button before hydration, and a
  // click before it is a no-op; the router stamps history.state once ready.
  await page.waitForFunction(() => window.history.state !== null);
  await page.getByRole('button', { name: 'Articles' }).click();
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible();
}

test.describe('navigation shell', () => {
  test('sidebar shows seven groups plus market map and playground', async ({
    page,
  }) => {
    await page.goto('/');
    await openArticles(page);
    const nav = page.getByRole('navigation', { name: 'Robot Wiki taxonomy' });
    for (const name of GROUPS) {
      await expect(nav.getByRole('button', { name })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'Market Map' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Playground' })).toBeVisible();
  });

  test('group headers toggle their module lists', async ({ page }) => {
    await page.goto('/');
    await openArticles(page);
    const nav = page.getByRole('navigation', { name: 'Robot Wiki taxonomy' });
    const toggle = nav.getByRole('button', { name: 'World Models' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(
      nav.getByRole('link', { name: 'Domain overview' }),
    ).toBeVisible();
    // Other groups are untouched.
    await expect(
      nav.getByRole('button', { name: 'Classical Foundations' }),
    ).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('deep link to a module expands its group and highlights it', async ({
    page,
  }) => {
    await page.goto('/manipulation/action-chunking/');
    await openArticles(page);
    const nav = page.getByRole('navigation', { name: 'Robot Wiki taxonomy' });
    await expect(
      nav.getByRole('button', { name: 'Manipulation & Learned Policies' }),
    ).toHaveAttribute('aria-expanded', 'true');
    const active = nav.getByRole('link', {
      name: 'Action Chunking (ACT and ALOHA)',
    });
    await expect(active).toHaveAttribute('aria-current', 'page');
  });

  test('domain landing lists published modules only, with no status markers', async ({
    page,
  }) => {
    await page.goto('/classical/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Classical Foundations' }),
    ).toBeVisible();
    const main = page.locator('#main-content');
    await expect(
      main.getByText('Robot Kinematics', { exact: true }),
    ).toBeVisible();
    // No progress counters and no draft placeholders: the page reads as an
    // index of what exists, not a project tracker.
    await expect(main.getByText(/\d+\s+of\s+\d+\s+modules?/i)).toHaveCount(0);
    await expect(main.getByText(/planned/i)).toHaveCount(0);
    const draft = firstDraftModule('classical');
    if (draft) {
      await expect(main.getByText(draft.title, { exact: true })).toHaveCount(
        0,
      );
    }
  });

  test('mobile drawer opens, navigates, and closes', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Articles' });
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const dialog = page.getByRole('dialog', { name: 'Site navigation' });
    await expect(dialog).toBeVisible();
    for (const name of GROUPS) {
      await expect(dialog.getByRole('button', { name })).toBeVisible();
    }
    // Navigate to a domain landing; the drawer must close itself.
    await dialog.getByRole('button', { name: 'Classical Foundations' }).click();
    await dialog.getByRole('link', { name: 'Domain overview' }).click();
    await expect(page).toHaveURL(/\/classical\/$/);
    await expect(dialog).not.toBeVisible();
  });

  test('mobile drawer closes via Escape', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Articles' }).click();
    const dialog = page.getByRole('dialog', { name: 'Site navigation' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });

  test('the whole mobile drawer cycle runs on the keyboard alone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/manipulation/action-chunking/');
    // The keyboard cycle needs React's handlers attached. On a cold
    // dev-server compile the first load can beat hydration, and Enter
    // before hydration is a no-op: the router only stamps history.state
    // once it initializes, so wait for that before driving the keyboard.
    await page.waitForFunction(() => window.history.state !== null);
    // The skip link is still the first thing a Tab reaches at
    // mobile width, before the drawer trigger.
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('link', { name: 'Skip to content' }),
    ).toBeFocused();
    // Updated for the research-page standard of 10 October
    // 2026: the one top bar puts the wordmark left of "Articles", so
    // the home link is the next stop and the trigger the one after it.
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Robot Wiki', exact: true }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    const trigger = page.getByRole('button', { name: 'Articles' });
    await expect(trigger).toBeFocused();
    // Opened, cycled and dismissed without a pointer.
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Site navigation' });
    await expect(dialog).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Close navigation menu' }),
    ).toBeFocused();

    // The trap wraps both ways, so a keyboard user cannot fall out of the
    // drawer into a page they can no longer see.
    const stops = dialog.locator(
      'a[href], button:not([disabled]), input:not([disabled])',
    );
    const count = await stops.count();
    expect(count).toBeGreaterThan(3);
    await stops.nth(count - 1).focus();
    await page.keyboard.press('Tab');
    await expect(stops.nth(0)).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(stops.nth(count - 1)).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });

  test('drawer state is exposed to assistive technology and nothing behind it is', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Articles' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveAttribute(
      'aria-controls',
      'mobile-nav-drawer',
    );
    // Closed means gone, not hidden. A drawer that only moved
    // off-screen would still be in the tab order and the a11y tree.
    await expect(page.locator('#mobile-nav-drawer')).toHaveCount(0);

    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Site navigation' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const inert = await page.evaluate(() =>
      [
        'a[href="#main-content"]',
        'header',
        'main#main-content',
        'footer',
      ].filter(
        (selector) =>
          document.querySelector(selector)?.hasAttribute('inert') !== true,
      ),
    );
    expect(inert, 'regions the open drawer left outside its inert set').toEqual(
      [],
    );
  });

  // Home no longer carries a scene; it links to the explainers, where the
  // same humanoid scene runs. The keyboard pins moved there with it.
  test('the humanoid scene home links to is operable from the keyboard and resets', async ({ page }) => {
    await page.goto('/');
    const entry = page.locator('main [data-also="how-robots-work"]').getByRole('link', { name: 'How robots work', exact: true });
    await waitForHydration(entry);
    await entry.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/how-robots-work\/?$/);
    await page.goto('/how-robots-work/#humanoid');
    const scene = page.locator('main [data-explainers]');
    const stepText = scene.locator('[data-step-text]');
    const readout = scene.locator('[data-readout]');
    await page.waitForFunction(
      () => {
        const hook = (window as unknown as { __explainer?: { id: string; live: boolean } }).__explainer;
        return hook?.id === 'humanoid' && hook.live === true;
      },
      undefined,
      { timeout: 45_000 },
    );
    await expect(readout).toContainText('1.32 meters');
    await expect(stepText).toContainText(/shoulders.*doorway.*legs.*stairs/);
    const firstStep = await stepText.innerText();
    await scene.getByRole('button', { name: 'Next' }).focus();
    await page.keyboard.press('Enter');
    await expect(stepText).toContainText('standard Unitree G1 has 23 joint motors');
    // Next without a guess reveals the answer and the motor tally.
    await page.keyboard.press('Enter');
    await expect(readout).toContainText('That is all 23');
    await scene.getByRole('button', { name: 'Step 1' }).focus();
    await page.keyboard.press('Enter');
    await expect(stepText).toHaveText(firstStep);
    await expect(readout).toContainText('1.32 meters');
  });

  test('zero axe violations on a domain landing', async ({ page }) => {
    await page.goto('/manipulation/');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('themed not-found page renders for unknown routes', async ({ page }) => {
    // Registry-derived probe (tests/helpers/draft-fixtures.ts): the first
    // draft route while drafts exist, a genuinely unknown route once every
    // module has shipped. No manual re-point when a module publishes.
    await page.goto(notFoundProbeRoute());
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Back to the wiki home/ }),
    ).toBeVisible();
  });
});

test.describe('unknown routes hydrate clean (React #418 fix)', () => {
  // The exported 404 document's inline RSC payload describes the
  // /_not-found tree; served for any other path it hydrates divergent and
  // throws Minified React error #418. The postbuild guard redirects to
  // /404/ before hydration. These specs pin that behavior against the
  // shipped artifact (the styled 404 and a clean console on the 404
  // surface), which the dev server cannot
  // reproduce: dev serves not-found per-request with no payload/path
  // divergence.
  test('unknown route redirects to /404/ and throws no hydration error', async ({ page }) => {
    const OUT_BASE = await resolveExportBase();
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
    await page.goto(`${OUT_BASE}/manipulation/definitely-not-a-module/`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/404\/$/);
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Back to the wiki home/ }),
    ).toBeVisible();
    expect(
      consoleErrors.filter((e) => e.includes('#418')),
      'no React hydration mismatch on the 404 route',
    ).toEqual([]);
  });

  test('unknown top-level path redirects to /404/ cleanly', async ({ page }) => {
    const OUT_BASE = await resolveExportBase();
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
    await page.goto(`${OUT_BASE}/bogus-top-level/`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/404\/$/);
    expect(consoleErrors).toEqual([]);
  });

  test('direct /404/ load stays put and stays clean', async ({ page }) => {
    const OUT_BASE = await resolveExportBase();
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
    await page.goto(`${OUT_BASE}/404/`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/404\/$/);
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
});
