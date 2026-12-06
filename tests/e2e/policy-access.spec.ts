import { expect, test } from '@playwright/test';

test('every mobile policy disclosure carries the desktop measurements and the wide table still sorts', async ({ page, browser }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto('/manipulation/action-chunking/');
  const widget = page.locator('[data-article-interactive="PolicyChunkingTable"]');
  const rows = await widget.locator('tbody tr').evaluateAll(nodes => nodes.map(row =>
    Array.from(row.querySelectorAll('td'), cell => cell.innerText.replace(/\s+/g, ' ').trim())));
  const headers = await widget.locator('th').allTextContents();
  const labels = headers.slice(1).map(text => text.replace(/[↑↓]/g, '').trim());
  for (const [width, javaScriptEnabled] of [[390, true], [320, false]] as const) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, javaScriptEnabled, reducedMotion: 'reduce' });
    try {
      const reader = await context.newPage();
      await reader.goto(page.url());
      const policy = reader.locator('[data-article-interactive="PolicyChunkingTable"]');
      const entries = policy.locator('details');
      await expect(entries).toHaveCount(rows.length);
      await expect(policy.getByRole('table')).toHaveCount(0);
      for (const [i, [name, ...values]] of rows.entries()) {
        const entry = entries.nth(i);
        const toggle = entry.locator('summary');
        await expect(toggle).toContainText(name);
        await toggle.press('Enter');
        expect(await entry.locator('dt').allTextContents()).toEqual(labels);
        expect((await entry.locator('dd').allInnerTexts()).map(text => text.replace(/\s+/g, ' ').trim())).toEqual(values);
        await toggle.press('Space');
      }
      const wide = policy.getByRole('checkbox', { name: 'Use the wide table' });
      await wide.press('Space');
      await expect(policy.getByRole('table')).toBeVisible();
      if (javaScriptEnabled) {
        await policy.getByRole('button', { name: 'Sort by Year' }).press('Enter');
        await expect(policy.getByRole('columnheader', { name: /Year/ })).toHaveAttribute('aria-sort', 'descending');
      } else {
        await expect(policy.getByRole('button', { name: /Sort by/ })).toHaveCount(0);
        await expect(policy.getByRole('columnheader', { name: 'Year' })).toHaveAttribute('aria-sort', 'ascending');
      }
      await wide.press('Space');
      await expect(entries.first().locator('summary')).toBeVisible();
    } finally {
      await context.close();
    }
  }
});

test('the comparison links three trained artifacts and lets a reader reveal later policies', async ({ page, browser }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/manipulation/comparison-matrix/');
    const figure = page.locator('[data-figure-frame="comparison-matrix"]');
    const cards = figure.getByTestId('method-cards');
    const later = cards.locator('summary');
    const octo = cards.locator('#method-octo');
    await expect(octo).toBeHidden();
    await later.press('Enter');
    await expect(octo).toBeVisible();
    await later.press('Space');
    await expect(octo).toBeHidden();
    const downloads = figure.getByRole('button', { name: 'Downloadable only' });
    await expect(downloads).toBeEnabled();
    await downloads.press('Enter');
    await expect(downloads).toHaveAttribute('aria-pressed', 'true');
    for (const [name, url] of [
      ['Three RT-1 checkpoints', /robotics_transformer\/tree\/.+\/trained_checkpoints$/],
      ['LeRobot simulated cube transfer', /lerobot\/act_aloha_sim_transfer_cube_human\/blob\//],
      ['Simulated Push-T checkpoint', /low_dim\/pusht\/diffusion_policy_cnn\/train_0\/checkpoints\/$/],
    ] as const) {
      await expect(cards.getByRole('link', { name })).toHaveAttribute('href', url);
    }
    await expect(cards.locator('#method-rt-2')).toHaveCount(0);
    await page.goto('/manipulation/comparison-matrix/#method-pi05');
    await expect(cards.locator('#method-pi05')).toBeVisible();
  }
  const noScripts = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const article = await noScripts.newPage();
    await article.goto(new URL('/manipulation/comparison-matrix/', page.url()).href);
    const cards = article.getByTestId('method-cards');
    await cards.locator('summary').press('Enter');
    await expect(cards.locator('#method-rt-2')).toBeVisible();
    await expect(cards.getByRole('link', { name: 'LeRobot simulated cube transfer' })).toBeVisible();
  } finally {
    await noScripts.close();
  }
});

test('the download filter selects a listed checkpoint and preserves the choice on return', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/manipulation/generalist-policies/');
  const figure = page.locator('[data-figure-frame="generalist-release-timeline"]');
  const toggle = figure.getByRole('button', { name: 'Downloadable only' });
  const s1 = figure.locator('[data-release="skild-s1"]');
  await expect(s1).toBeVisible();
  const allReleases = await figure.locator('[data-release]').count();
  const hitArea = await figure.locator('[data-release="helix"] > rect').boundingBox();
  expect(hitArea?.height).toBeGreaterThanOrEqual(24);
  await toggle.press('Space');
  await expect(toggle).toBeFocused();
  await expect(figure.locator('[data-release]')).toHaveCount(5);
  await expect(figure.locator('[data-release="helix"]')).toHaveCount(0);
  await expect(s1).toHaveCount(0);
  await expect(figure.getByTestId('release-availability')).toHaveText('Trained checkpoint · downloadable');
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  await figure.getByRole('button', { name: 'GR00T N1', exact: true }).press('End');
  const praxis = figure.getByRole('button', { name: 'Praxis-1', exact: true });
  await expect(praxis).toBeFocused();
  const card = figure.getByTestId('release-detail');
  await expect(card.getByRole('link', { name: /find the weights/i })).toHaveAttribute('href', 'https://huggingface.co/runwayml/praxis-1-droid');
  await toggle.press('Enter');
  await expect(figure).toHaveAttribute('data-source-selected', 'praxis-1');
  await expect(figure.locator('[data-release]')).toHaveCount(allReleases);
  await expect(s1).toBeVisible();
});

test('each filter offers a card and source for every matching timeline row', async ({ page }) => {
  await page.goto('/manipulation/generalist-policies/');
  const figure = page.locator('[data-figure-frame="generalist-release-timeline"]');
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  const track = figure.getByTestId('release-track');
  const tableRows = figure.locator('tbody tr');
  const records = await tableRows.evaluateAll(rows => rows.map(row => ({
    id: row.getAttribute('data-testid')!.slice('release-row-'.length),
    name: row.querySelector('th')!.firstChild!.textContent!,
    availability: row.querySelector('strong')!.textContent!,
    sources: Array.from(row.querySelectorAll('a'), a => a.href),
  })));
  for (const filter of ['All', 'Downloadable', 'Restricted or planned', 'Unverified']) {
    await figure.getByRole('button', { name: filter, exact: true }).press('Enter');
    const expected = records.filter(r => filter === 'All' || r.availability === filter.toLowerCase());
    await expect(track.getByRole('button')).toHaveText(expected.map(r => r.name));
    await expect(figure.locator('[data-release]')).toHaveCount(expected.length);
    for (const record of expected) {
      await track.getByRole('button', { name: record.name, exact: true }).press('Enter');
      await expect(figure).toHaveAttribute('data-source-selected', record.id);
      await expect(figure.getByTestId('release-availability')).toContainText(record.availability);
      const cardLinks = await figure.getByTestId('release-detail').getByRole('link')
        .evaluateAll(links => links.map(a => (a as HTMLAnchorElement).href));
      expect(cardLinks).toEqual(expect.arrayContaining(record.sources));
    }
  }
});

test.describe('checkpoint evidence with scripts disabled', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('both articles expose their sources and lead to the checkpoint experiment', async ({ page }) => {
    await page.goto('/manipulation/pi-line/');
    const family = page.locator('[data-figure-frame="pi-generation-timeline"]');
    await expect(family.getByRole('button')).toHaveCount(0);
    await family.locator('[data-figure-fold="method"] > summary').press('Enter');
    await expect(family.getByTestId('generation-row-pi06')).toContainText('unverified');
    await expect(family.getByRole('link', { name: /openpi download catalog/ })).toHaveAttribute('href', /Physical-Intelligence\/openpi\/blob\//);
    await page.getByRole('link', { name: 'the Franka arm comparison' }).press('Enter');
    await expect(page.locator('h2#which-checkpoint-produced-the-benchmark-score')).toBeInViewport();
    const catalog = page.locator('[data-figure-frame="generalist-release-timeline"]');
    await expect(catalog.getByRole('button')).toHaveCount(0);
    await catalog.locator('[data-figure-fold="method"] > summary').press('Enter');
    await expect(catalog.locator('tbody tr')).toHaveCount(await catalog.locator('[data-release]').count());
    await expect(catalog.getByTestId('release-row-skild-s1')).toContainText('one demonstration video');
    await expect(catalog.getByTestId('release-row-pi06-context')).toContainText('unverified');
    await expect(catalog.getByTestId('release-row-agibot-go1')).toContainText('September 19, 2025');
    await expect(catalog.getByTestId('release-row-praxis-1').getByRole('link', { name: 'Praxis-1 DROID' })).toHaveAttribute('href', /praxis-1-droid$/);
  });
});
