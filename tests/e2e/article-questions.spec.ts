import { expect, test } from '@playwright/test';

const article = '/world-models/model-based-robot-learning/';

test('a prediction explains the focused choice before the experiment on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/data-hardware/evaluation-crisis/');
  const question = page.locator('[data-predict]');
  const choices = question.getByRole('radio');
  const feedback = question.locator('[data-choice-feedback]');
  const comparison = question.locator('details[data-reveal]');
  await expect(feedback).toBeEmpty();
  await choices.first().press('Space');
  await expect(choices.first()).toBeFocused();
  await expect(feedback).toContainText('What this misses.');
  await expect(feedback).toContainText('every decision right');
  await expect(feedback).toBeInViewport();
  await expect(comparison).not.toHaveAttribute('open');
  await choices.first().press('ArrowLeft');
  await expect(choices.last()).toBeFocused();
  await expect(feedback).toContainText('Why this fits.');
  await expect(feedback).toContainText('48.8%');
  await expect(feedback).not.toContainText('every decision right');
  await page.keyboard.press('Tab');
  const evidence = question.getByRole('link', { name: 'horizon arithmetic' });
  await expect(evidence).toBeFocused();
  await expect(evidence).toHaveAttribute('href', '#what-the-success-rate-hides-the-horizon');
  await page.keyboard.press('Shift+Tab');
  await expect(choices.last()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  const summary = comparison.locator('summary');
  await expect(summary).toBeFocused();
  const before = await summary.boundingBox();
  await page.keyboard.press('Enter');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  expect((await summary.boundingBox())?.y).toBeCloseTo(before!.y, 0);
  await expect(feedback).toBeHidden();
  await expect(question.locator('[data-reason]:visible')).toHaveCount(3);
  await expect(question.locator('[data-correct=true]')).toContainText('Best answer. ');
  await expect(question.locator('fieldset').getByText(/48\.8%/).filter({ visible: true })).toHaveCount(1);
  await expect(evidence).toHaveCount(1);
  await expect(choices.last()).toBeChecked();
  await choices.first().press('Space');
  await expect(choices.first()).toBeChecked();
  await summary.press('Enter');
  await expect(feedback).toBeVisible();
  await expect(feedback).toContainText('every decision right');
  await expect(question.locator('[data-reason]:visible')).toHaveCount(0);
  await expect(page.locator('[data-self-check] input:checked')).toHaveCount(0);
});

test('a reader can compare all answers and follow the worked example without script', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/world-models/');
    await page.locator(`main a[href="${article}"]`).first().click();
    const question = page.locator('[data-self-check]');
    const comparison = question.locator('details[data-reveal]');
    await expect(comparison.locator('[data-takeaway]')).toBeHidden();
    await comparison.locator('summary').press('Enter');
    await expect(question.locator('[data-correct=true]')).toContainText('Best answer.');
    await expect(question.getByText(/^Repeat each command/)).toHaveCount(1);
    await expect(question.locator('[data-reason]:visible')).toHaveCount(3);
    await expect(question.locator('input:checked')).toHaveCount(0);
    await comparison.locator('summary').press('Enter');
    const choices = question.getByRole('radio');
    const nativeReason = question.locator('[data-native-choice-feedback]:visible');
    await choices.last().press('Space');
    await expect(nativeReason).toHaveCount(1);
    await expect(nativeReason).toContainText('What this misses.');
    await choices.last().press('ArrowLeft');
    await expect(choices.nth(1)).toBeFocused();
    await expect(nativeReason).toHaveCount(1);
    await expect(nativeReason).toContainText('Why this fits.');
    await comparison.locator('summary').press('Enter');
    await expect(nativeReason).toHaveCount(0);
    await question.getByRole('link', { name: 'Worked example' }).click();
    await expect(page).toHaveURL(/#when-should-two-predictions-differ$/);
    await expect(page.getByRole('heading', { name: 'Two predictions should differ only when real outcomes differ' })).toBeInViewport();
  } finally {
    await context.close();
  }
});

test('keeps the early choice and a manually opened comparison across hydration', async ({ page }) => {
  let allowScripts!: () => void;
  const gate = new Promise<void>((resolve) => { allowScripts = resolve; });
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async (route) => {
    await gate;
    await route.continue();
  });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(article, { waitUntil: 'commit' });
    const question = page.locator('[data-self-check]');
    const choice = question.getByRole('radio').last();
    const summary = question.locator('details[data-reveal] > summary');
    await choice.press('Space');
    await expect(question.locator('[data-native-choice-feedback]:visible')).toContainText('What this misses.');
    await summary.press('Enter');
    await expect(choice).toBeChecked();
    await expect(question.locator('[data-choice-feedback]')).toBeEmpty();
    allowScripts();
    await expect(question.locator('[data-choice-feedback]')).toContainText('What this misses.');
    await expect(question.locator('[data-native-choice-feedback]')).toHaveCount(0);
    await expect(choice).toBeChecked();
    await expect(question.locator('details[data-reveal]')).toHaveAttribute('open');
    await expect(question.locator('[data-choice-feedback]')).toBeHidden();
    await expect(question.locator('[data-reason]:visible')).toHaveCount(3);
    await summary.press('Enter');
    await expect(question.locator('[data-choice-feedback]')).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    allowScripts();
  }
});
