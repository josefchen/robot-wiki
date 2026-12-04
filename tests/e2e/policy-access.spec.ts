import { expect, test } from '@playwright/test';

test('the download filter selects a listed checkpoint and preserves the choice on return', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/manipulation/generalist-policies/');
  const figure = page.locator('[data-figure-frame="generalist-release-timeline"]');
  const toggle = figure.getByRole('button', { name: 'Downloadable only' });
  const hitArea = await figure.locator('[data-release="helix"] > rect').boundingBox();
  expect(hitArea?.height).toBeGreaterThanOrEqual(24);
  await toggle.press('Space');
  await expect(toggle).toBeFocused();
  await expect(figure.locator('[data-release]')).toHaveCount(5);
  await expect(figure.locator('[data-release="helix"]')).toHaveCount(0);
  await expect(figure.getByTestId('release-availability')).toHaveText('Trained checkpoint · downloadable');
  await figure.locator('[data-figure-fold="adjust"] > summary').press('Enter');
  await figure.getByRole('button', { name: 'GR00T N1', exact: true }).press('End');
  const praxis = figure.getByRole('button', { name: 'Praxis-1', exact: true });
  await expect(praxis).toBeFocused();
  const card = figure.getByTestId('release-detail');
  await expect(card.getByRole('link', { name: /find the weights/i })).toHaveAttribute('href', 'https://huggingface.co/runwayml/praxis-1-droid');
  await toggle.press('Enter');
  await expect(figure).toHaveAttribute('data-source-selected', 'praxis-1');
  await expect(figure.locator('[data-release]')).toHaveCount(18);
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
    await expect(catalog.locator('tbody tr')).toHaveCount(18);
    await expect(catalog.getByTestId('release-row-pi06-context')).toContainText('unverified');
    await expect(catalog.getByTestId('release-row-agibot-go1')).toContainText('September 19, 2025');
    await expect(catalog.getByTestId('release-row-praxis-1').getByRole('link', { name: 'Praxis-1 DROID' })).toHaveAttribute('href', /praxis-1-droid$/);
  });
});
