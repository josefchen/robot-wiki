import { expect, test, type Page } from '@playwright/test';
import { EXPLAINER_ORDER } from '../../components/explainers/catalog';
import { EXPLAINER_WORDS } from '../../components/explainers/words';

const guide = '/how-robots-work/';

async function expectArticleSection(page: Page, href: string) {
  await expect(page).toHaveURL(url => url.pathname + url.hash === href);
  const heading = page.locator(new URL(href, 'https://robot-wiki.com').hash);
  await expect(heading).toHaveRole('heading');
  await expect(heading).toBeInViewport();
}

test('every guided concept leads to its article section', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { id } of EXPLAINER_ORDER) {
    const { concept } = EXPLAINER_WORDS[id];
    await page.goto(guide + '#' + id);
    await expect(page.locator(`[data-rail-id="${id}"]`)).toHaveAttribute('data-current', '');
    await page.locator('[data-x="dots"] button').last().press('Enter');
    const link = page.locator('[data-x="concept"]').getByRole('link', { name: concept.term });
    await link.press('Enter');
    await expectArticleSection(page, concept.href);
  }
});

test('the twelve lesson links, explanations and questions work without scripts on a phone', async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    for (const { id } of EXPLAINER_ORDER) {
      const { question, concept, selfCheck } = EXPLAINER_WORDS[id];
      await page.goto(guide);
      await page.locator(`[data-rail-id="${id}"]`).press('Enter');
      const text = page.locator(`article[data-explainer-text="${id}"]`);
      await expect(text.getByRole('heading', { name: question })).toBeInViewport();
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(page.locator('[data-next]')).toBeHidden();
      const prompt = text.locator('.check summary');
      await prompt.press('Enter');
      await expect(text.getByText(selfCheck.a, { exact: true })).toBeVisible();
      await prompt.press('Space');
      await expect(text.getByText(selfCheck.a, { exact: true })).toBeHidden();
      await text.getByRole('link', { name: concept.term }).press('Enter');
      await expectArticleSection(page, concept.href);
    }
  } finally {
    await context.close();
  }
});

test('browser Back restores the written lesson on a script-free desktop', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 1280, height: 960 } });
  try {
    const page = await context.newPage();
    await page.goto(guide);
    await page.locator('[data-rail-id="arm"]').press('Enter');
    const lesson = page.locator('article[data-explainer-text="arm"]');
    await lesson.getByRole('link', { name: EXPLAINER_WORDS.arm.concept.term }).press('Enter');
    await expectArticleSection(page, EXPLAINER_WORDS.arm.concept.href);
    await page.goBack();
    await expect(page).toHaveURL(url => url.pathname === guide && url.hash === '#arm');
    await expect(page.locator('[data-explainer-words] > details')).toHaveAttribute('open', '');
    await expect(lesson).toBeInViewport();
  } finally {
    await context.close();
  }
});

test('a failed script download leaves a usable lesson and its worked answer', async ({ page }) => {
  await page.route('**/*', request => request.request().resourceType() === 'script'
    ? request.abort()
    : request.continue());
  await page.goto(guide + '#whereami');
  const lesson = page.locator('article[data-explainer-text="whereami"]');
  await expect(lesson.getByRole('heading', { name: EXPLAINER_WORDS.whereami.question })).toBeInViewport();
  await expect(page.locator('[data-x="question"]')).toBeHidden();
  await expect(page.locator('[data-next]')).toBeHidden();
  await lesson.locator('.check summary').press('Enter');
  await expect(lesson.locator('.check p')).toContainText('5.0 to 5.5 cm');
});

test('a fresh sighting can reduce the rover’s uncertainty and increase its actual miss', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/classical/state-estimation/');
  const rover = page.locator('[data-explainer-mount="whereami"]');
  const start = rover.locator('[data-x="start"]');
  await expect(start).toBeVisible();
  await start.press('Enter');
  await expect(rover.locator('canvas')).toBeVisible();
  await expect(rover.locator('[data-x="status"]')).toBeHidden();
  await rover.getByRole('button', { name: 'Step 2', exact: true }).press('Enter');
  await rover.getByRole('button', { name: 'It shrinks', exact: true }).press('Enter');
  const reading = rover.locator('[data-readout]');
  await expect(reading).toHaveRole('status');
  await expect(reading).toContainText('32.7 cm from the simulated rover before this reading and 5.3 cm after');
  const look = rover.getByRole('button', { name: 'Look', exact: true });
  await look.press('Enter');
  await expect(reading).toContainText('5.0 cm after');
  await look.press('Enter');
  await expect(reading).toContainText('67% of its previous area');
  await expect(reading).toContainText('5.0 cm from the simulated rover before this reading and 5.5 cm after');
  await expect(look).toBeFocused();
  await rover.locator('[data-x="stage"]').scrollIntoViewIfNeeded();
  await expect(rover.locator('.tag').filter({ hasText: 'Cloud before looking' })).toBeHidden();
});

test('switching sensor quality twice keeps the last choice while the camera moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(guide + '#whereami');
  const rover = page.locator('.guide-lesson');
  await expect(rover.locator('canvas')).toBeVisible();
  await expect(rover.locator('[data-x="status"]')).toBeHidden();
  await rover.getByRole('button', { name: 'Step 3, Sensor precision', exact: true }).press('Enter');
  const good = rover.getByRole('button', { name: 'Good', exact: true });
  const poor = rover.getByRole('button', { name: 'Poor', exact: true });
  const reading = rover.getByRole('status');
  await expect(reading).toContainText('Poor sensor.');
  await good.press('Enter');
  await poor.press('Enter');
  await expect(poor).toHaveAttribute('aria-pressed', 'true');
  await expect(reading).toContainText('57% of its previous area');
  await expect(reading).toContainText('20.2 cm after');
  await good.press('Enter');
  await expect(reading).toContainText('6% of its previous area');
});
