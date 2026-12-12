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
  await page.keyboard.press('Tab');
  await expect(comparison.locator('summary')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(comparison.locator('[data-correct=true]')).toContainText('Your pick. Best answer.');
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
    await expect(comparison.locator('[data-correct=true]')).toContainText('Best answer. Repeat each command');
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
    await comparison.getByRole('link', { name: 'Worked example' }).click();
    await expect(page).toHaveURL(/#when-should-two-predictions-differ$/);
    await expect(page.getByRole('heading', { name: 'When should two predictions differ?' })).toBeInViewport();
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
    expect(errors).toEqual([]);
  } finally {
    allowScripts();
  }
});
