import { expect, test, type Page } from '@playwright/test';
import { EXPLAINER_CURRICULUM, EXPLAINER_ORDER } from '../../components/explainers/catalog';
import { EXPLAINER_WORDS } from '../../components/explainers/words';

const ROUTE = '/how-robots-work/';
const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'narrow', width: 375, height: 812 },
] as const;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return errors;
}

// Read the next painted view once. Retrying until a camera flight finishes
// would miss a collision hidden off screen or a question shown too soon.
async function expectSubjectInFrame(page: Page) {
  const margin = await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    const { subject } = (window as unknown as {
      __explainer: { subject: { x: number; y: number; w: number; h: number } | null };
    }).__explainer;
    if (!subject || subject.w <= 0 || subject.h <= 0) throw new Error('Missing lesson subject');
    const stage = document.querySelector<HTMLElement>('[data-x="stage"]')!;
    return Math.min(subject.x, subject.y, stage.clientWidth - subject.x - subject.w,
      stage.clientHeight - subject.y - subject.h);
  });
  expect(margin, 'the entire example should already be in the stage').toBeGreaterThanOrEqual(-1);
}

async function waitForScene(page: Page) {
  await page.waitForFunction(
    () => {
      const hook = (window as unknown as { __explainer?: { ready: boolean; live: boolean } }).__explainer;
      return hook?.ready === true && hook.live;
    },
    undefined,
    { timeout: 45_000 },
  );
  await expect(page.locator('[data-x="status"]')).toBeHidden();
  return page.evaluate(
    () => (window as unknown as { __explainer: { steps: number } }).__explainer.steps,
  );
}

test.describe('how robots work', () => {
  test('the reader can compare support on either foot and stop walking with reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${ROUTE}#upright`);
    await page.locator('[data-x="start"]').press('Enter');
    await waitForScene(page);
    await page.getByRole('button', { name: 'Step 4, Take a step' }).press('Enter');
    const step = page.getByRole('button', { name: 'Next stance' });
    const play = page.getByRole('button', { name: 'Play walk' });
    const result = page.locator('[data-readout]');
    await expect(play).toBeHidden();
    await expect(result).toContainText('both feet');
    for (const stance of ['right foot', 'both feet', 'left foot', 'both feet']) {
      await step.press('Enter');
      await expect(result).toContainText(stance);
      await expect(result).toContainText('Dog, two feet · spot inside');
      await expect(result).toContainText(stance === 'both feet' ? 'both feet · spot inside' : 'foot · spot outside');
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await play.press('Enter');
    await expect(result).toContainText(/right foot|left foot/);
    await page.getByRole('button', { name: 'Pause walk' }).press('Enter');
    await expect(play).toBeVisible();
    await play.press('Enter');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(step).toBeFocused();
    await expect(play).toBeHidden();
    const held = await result.innerText();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(play).toBeVisible();
    await expect(result).toHaveText(held, { useInnerText: true });
    await page.locator('[data-x="next"]').press('Enter');
    await expect(step).toBeHidden();
    await expect(play).toBeHidden();
  });

  test('route metadata, heading and contents rail', async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page).toHaveTitle(/How Robots Work/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How robots work');
    const rail = page.getByRole('navigation', { name: 'Explainers' });
    await expect(rail.getByRole('heading')).toHaveCount(0);
    await expect(rail.locator('ol')).toHaveCount(1);
    await expect(page.locator('[data-explainer-words] h3')).toHaveText(EXPLAINER_CURRICULUM.map(({ group }) => group));
    await expect(rail.getByRole('link')).toHaveCount(EXPLAINER_ORDER.length);
    for (const { id, label } of EXPLAINER_ORDER) {
      await expect(rail.locator(`a[href="#${id}"]`)).toHaveText(new RegExp(label));
    }
  });

  test('a direct link opens a compact lesson chooser that works at the narrowest width', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${ROUTE}#worlds`);
    const rail = page.getByRole('navigation', { name: 'Explainers' });
    const picker = rail.getByRole('button');
    await expect(picker).toHaveAccessibleName(/Learning in simulation.*12 of 12/);
    await expect(rail.getByRole('link')).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [390, 320, 768]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(picker).toBeVisible();
      await picker.press('Enter');
      await expect(rail.getByRole('link')).toHaveCount(12);
      await expect(rail.locator('[aria-current="location"]')).toHaveAttribute('data-rail-id', 'worlds');
      expect(await rail.evaluate((r) => r.scrollWidth - r.clientWidth)).toBeLessThanOrEqual(1);
      await rail.getByRole('link').last().press('Escape');
      await expect(picker).toBeFocused();
      await expect(picker).toHaveAttribute('aria-expanded', 'false');
    }
    await picker.press('Space');
    await rail.getByRole('link', { name: 'The arm', exact: true }).press('Enter');
    await expect(picker).toHaveAccessibleName(/The arm.*1 of 12/);
    await expect(picker).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('[data-x="question"]')).toBeFocused();
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(rail.getByRole('link')).toHaveCount(12);
    await expect(picker).toBeHidden();
  });

  test('each still and preview follows its step before WebGL starts, even on equal-length lessons', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ROUTE);
    const poster = page.locator('[data-x="poster"]');
    const previews = page.getByRole('group', { name: 'Lesson steps' });
    for (const { id } of EXPLAINER_ORDER) {
      await page.evaluate((name) => { location.hash = name; }, id);
      await expect(previews).toHaveAttribute('data-lesson', id);
      const steps = EXPLAINER_WORDS[id].steps;
      const buttons = previews.getByRole('button');
      await expect(buttons).toHaveCount(steps.length);
      for (let i = 0; i < steps.length; i++) {
        const button = buttons.nth(i);
        await expect(button).toHaveAccessibleName(new RegExp('^Step ' + (i + 1) + ', .+'));
        await button.press('Enter');
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        const src = '/explainers/posters/' + id + (i > 0 ? '-' + (i + 1) : '') + '.webp';
        await expect(poster).toHaveAttribute('src', src);
        await expect(poster).toHaveAttribute('alt', steps[i]);
        await expect(button.locator('img')).toHaveAttribute('src', src);
        await poster.evaluate((image: HTMLImageElement) => image.decode());
      }
      await expect(page.locator('[data-x="stage"] canvas')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    }
  });

  for (const viewport of VIEWPORTS) {
    for (const { id, label } of EXPLAINER_ORDER) {
      test(`${label} teaches its steps at ${viewport.name} width`, async ({ page }, testInfo) => {
        test.setTimeout(150_000);
        const errors = collectErrors(page);
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(`${ROUTE}#${id}`);
        const steps = await waitForScene(page);
        if (id === 'path') await expectSubjectInFrame(page);
        expect(steps).toBeGreaterThan(1);
        await expect(page.locator(`[data-rail-id="${id}"]`)).toHaveAttribute('data-current', '');
        await expect(page.locator('nav.rail [aria-current="location"]')).toHaveAttribute('data-rail-id', id);
        await expect(page.locator('[data-x="question"]')).not.toHaveText(/Loading/);
        const canvas = page.locator('[data-x="stage"] canvas');
        await expect(canvas).toBeVisible();
        const box = await canvas.boundingBox();
        expect(box?.width ?? 0).toBeGreaterThan(200);
        expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);

        const dots = page.locator('[data-x="dots"] button');
        await expect(dots).toHaveCount(steps);
        await expect(dots.first()).toHaveAttribute('aria-pressed', 'true');
        await page.screenshot({ path: testInfo.outputPath(`${id}-${viewport.name}-start.png`) });

        let sawPredict = false;
        const next = page.locator('[data-x="next"]');
        for (let i = 0; i < steps; i += 1) {
          await expect(dots.nth(i)).toHaveAttribute('aria-pressed', 'true');
          await expect(page.locator('[data-x="stepText"]')).not.toBeEmpty();
          const predict = page.locator('[data-predict]');
          // A step's entrance animates before any guess appears; it is
          // settled once it either asks for a guess or finishes entering.
          await page.waitForFunction(
            () =>
              !(window as unknown as { __explainer: { busy: boolean } }).__explainer.busy ||
              !(document.querySelector('[data-predict]') as HTMLElement).hidden,
            undefined,
            { timeout: 20_000 },
          );
          if (await predict.isVisible()) {
            sawPredict = true;
            if (id === 'mug') {
              await expectSubjectInFrame(page);
              await expect(page.locator('[data-readout]')).toHaveText(/dots.*cubes.*triangles.*soft blobs/);
            }
            await page.screenshot({ path: testInfo.outputPath(`${id}-${viewport.name}-predict.png`) });
            await predict.locator('.opts button').first().click();
            await expect(predict.locator('.explain')).toBeVisible();
            await expect(predict.locator('.explain')).toBeFocused();
            await expect(predict.locator('.opts button').first()).toBeDisabled();
            if (id === 'mug') {
              const result = page.locator('[data-readout]');
              await expect(result).toHaveText(/The outlines mark the [1-9]\d* empty cells/);
              await expect(result).not.toContainText('Left to right');
            }
          }
          if (i < steps - 1) {
            await next.click();
          }
        }
        expect(sawPredict, 'every explainer asks for a guess before it shows').toBe(true);
        await expect(next).toHaveText('Done');

        const summary = page.locator('[data-x="summary"]');
        await expect(summary).toBeVisible();
        await expect(page.locator('[data-x="sentence"]')).not.toBeEmpty();
        const concept = page.locator('[data-x="concept"] a');
        await expect(concept).toHaveAttribute('href', /^\/[a-z0-9-]+\/[a-z0-9-]+\/(#[a-z0-9-]+)?$/);
        await expect(concept).toHaveText(EXPLAINER_WORDS[id].concept.term);
        await expect(page.locator('[data-x="concept"]')).toHaveText(`${EXPLAINER_WORDS[id].concept.name}.`);
        const check = summary.locator('details.check');
        await check.locator('summary').click();
        await expect(page.locator('[data-x="checkA"]')).toBeVisible();
        await expect(page.locator('[data-x="checkA"]')).not.toBeEmpty();

        const fold = page.locator('[data-explainer-fold="how"]');
        await expect(fold).not.toHaveAttribute('open', '');
        await fold.locator('summary').click();
        await expect(fold.locator('[data-x="how"] li').first()).toBeVisible();
        for (const link of await fold.locator('a[target="_blank"]').all()) {
          await expect(link).toHaveAttribute('rel', /noopener/);
        }
        await page.screenshot({
          path: testInfo.outputPath(`${id}-${viewport.name}-done.png`),
          fullPage: true,
        });

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, 'the page does not scroll sideways').toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });
    }
  }

  test('the pager and the rail move between explainers', async ({ page }) => {
    test.setTimeout(150_000);
    const errors = collectErrors(page);
    await page.goto(ROUTE);
    await waitForScene(page);
    const [first, second] = EXPLAINER_ORDER;
    await expect(page.locator(`[data-rail-id="${first.id}"]`)).toHaveAttribute('data-current', '');
    await page.locator('[data-x="pagerNext"] a').click();
    await expect(page).toHaveURL(new RegExp(`#${second.id}$`));
    await waitForScene(page);
    await expect(page.locator(`[data-rail-id="${second.id}"]`)).toHaveAttribute('data-current', '');
    await expect(page.locator(`[data-rail-id="${first.id}"]`)).not.toHaveAttribute('data-current', '');
    await page.locator(`[data-rail-id="${first.id}"]`).click();
    await waitForScene(page);
    await expect(page.locator('[data-x="pagerPrev"] a')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
