import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GeneralistReleaseTimeline } from '@/components/interactive/generalist-release-timeline';
import { getCitation } from '@/data/citations';
import { GENERALIST_RELEASES, filterReleases, releaseWeightLabel, type OpenFilter } from '@/lib/generalist-policies';
import { renderWithCitations } from '../helpers/widget-citations';

const render = renderWithCitations('GeneralistReleaseTimeline');

/**
 * What the figure's live regions hand a screen reader, in order: each new
 * non-empty text of a polite or status region outside a closed fold, the way
 * the interactive ledger's recorder hears it.
 */
function listen(container: HTMLElement) {
  const live = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]';
  const text = (region: Element) => (region.textContent ?? '').replace(/\s+/g, ' ').trim();
  const last = new Map<Element, string>();
  for (const region of container.querySelectorAll(live)) last.set(region, text(region));
  const spoken: string[] = [];
  const observer = new MutationObserver(() => {
    for (const region of container.querySelectorAll(live)) {
      if (region.closest('details:not([open])')) continue;
      const now = text(region);
      if (now && now !== last.get(region)) spoken.push(now);
      last.set(region, now);
    }
  });
  observer.observe(container, { subtree: true, childList: true, characterData: true, attributes: true });
  return { spoken, stop: () => observer.disconnect() };
}

describe('GeneralistReleaseTimeline', () => {
  it('renders a selectable node for every release', () => {
    render(<GeneralistReleaseTimeline />);
    for (const r of GENERALIST_RELEASES) {
      const escaped = r.name.replace(/[.*]/g, '\\$&');
      expect(
        screen.getByRole('button', { name: new RegExp(`^${escaped}$`, 'i') }),
      ).toBeInTheDocument();
    }
  });

  it('explains the source month and the three availability marks', () => {
    const { container } = render(<GeneralistReleaseTimeline />);
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('Which robot policies have downloadable weights?');
    expect(container.querySelector('[data-figure-caption]')).toHaveTextContent('month of the paper or announcement');
    expect(screen.getByTestId('checkpoint-key')).toHaveTextContent('Restricted or planned');
    expect(screen.getByTestId('checkpoint-key')).toHaveTextContent('No download found');
    expect(container.querySelectorAll('[data-release][data-filled]')).toHaveLength(filterReleases('open').length);
    expect(container.querySelectorAll('[data-release][data-status="closed"] path')).toHaveLength(filterReleases('closed').length);
    const adjust = container.querySelector('details[data-figure-fold="adjust"]')!;
    expect(adjust).toContainElement(screen.getByTestId('release-track'));
    expect(adjust).not.toContainElement(screen.getByTestId('generalist-downloadable-only'));
  });

  it('draws and offers only matching releases and keeps selection and focus consistent', async () => {
    const user = userEvent.setup();
    const { container } = render(<GeneralistReleaseTimeline />);
    const toggle = screen.getByTestId('generalist-downloadable-only');
    toggle.focus();
    await user.keyboard(' ');
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const track = screen.getByTestId('release-track');
    const expected = filterReleases('open');
    expect([...container.querySelectorAll('[data-release]')].map((row) => row.getAttribute('data-release')))
      .toEqual(expected.map((r) => r.id));
    expect(within(track).getAllByRole('button').map((b) => b.textContent)).toEqual(expected.map((r) => r.name));
    expect(screen.getByTestId('release-detail')).toHaveTextContent(expected[0].name);
    await user.click(within(track).getByRole('button', { name: 'Praxis-1' }));
    await user.click(toggle);
    expect(container.querySelectorAll('[data-release]')).toHaveLength(GENERALIST_RELEASES.length);
    expect(screen.getByTestId('release-detail')).toHaveTextContent('Praxis-1');
  });

  it('announces one short result for each filter change, including the model now selected', async () => {
    const user = userEvent.setup();
    const { container } = render(<GeneralistReleaseTimeline />);
    const status = screen.getByTestId('generalist-filter-status');
    expect(status).toBeEmptyDOMElement();
    expect(status.closest('details')).toBeNull();
    const heard = listen(container);
    const toggles: [string, OpenFilter][] = [
      ['Downloadable only', 'open'], ['Restricted or planned', 'closed'], ['No download found', 'undisclosed'], ['No download found', 'undisclosed'], ['All', 'all'],
    ];
    let lastLabel = '';
    const expected = [];
    for (const [label, filter] of toggles) {
      await user.click(screen.getByRole('button', { name: label }));
      const matches = filterReleases(filter);
      const selected = matches.find((r) => r.id === container.querySelector('[data-source-selected]')?.getAttribute('data-source-selected'))!;
      const message = `${matches.length} of ${GENERALIST_RELEASES.length} shown. ${selected.name} selected. Trained checkpoint: ${releaseWeightLabel(selected)}.`;
      expect(status).toHaveTextContent(message);
      if (label !== lastLabel) expected.push(message);
      lastLabel = label;
    }
    expect(heard.spoken).toEqual(expected);
    heard.stop();
  });

  it('tapping a row opens its card directly under the row, and every row stays in the chart', () => {
    const { container } = render(<GeneralistReleaseTimeline />);
    const detail = screen.getByTestId('release-detail');
    const drawn = () => [...container.querySelectorAll('[data-release]')].map((row) => row.getAttribute('data-release'));
    for (const release of [GENERALIST_RELEASES[9], GENERALIST_RELEASES[0], GENERALIST_RELEASES.at(-1)!]) {
      fireEvent.click(container.querySelector(`[data-release="${release.id}"]`)!);
      expect(detail).toHaveTextContent(release.name);
      const above = detail.previousElementSibling!.querySelectorAll('[data-release]');
      expect([...above].at(-1)).toHaveAttribute('data-release', release.id);
      expect(drawn()).toEqual(GENERALIST_RELEASES.map((r) => r.id));
    }
    expect(screen.getAllByRole('img')).toHaveLength(1);
    fireEvent.click(container.querySelector('[data-release="skild-brain"]')!);
    expect(screen.getByTestId('release-detail')).toHaveTextContent('Skild Brain');
    expect(screen.getByTestId('release-availability')).toHaveTextContent('Trained checkpoint · no download found');
  });

  it('source types sit behind a toggle in Adjust more, with a legend separating papers from vendor material', async () => {
    const user = userEvent.setup();
    const { container } = render(<GeneralistReleaseTimeline />);
    expect(screen.queryByTestId('provenance-legend')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('generalist-source-type'));
    const legend = screen.getByTestId('provenance-legend');
    expect(legend).toHaveTextContent(/paper/i);
    expect(legend).toHaveTextContent(/lab blog/i);
    expect(legend).toHaveTextContent(/press release/i);
    expect(container.querySelectorAll('[data-release] polygon').length).toBeGreaterThan(0);
    const method = container.querySelector('details[data-figure-fold="method"]')!;
    expect(method).toHaveTextContent('vendor-reported');
    expect(method.querySelectorAll('tbody tr')).toHaveLength(GENERALIST_RELEASES.length);
  });

  it('download and undisclosed filters preserve distinct availability states', async () => {
    const user = userEvent.setup();
    render(<GeneralistReleaseTimeline />);
    await user.click(screen.getByRole('button', { name: /^downloadable$/i }));
    expect(
      screen.queryByRole('button', { name: /^Gemini Robotics 1\.0$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^GR00T N1$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^AgiBot GO-1$/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('generalist-filter-status')).toHaveTextContent(`${filterReleases('open').length} of ${GENERALIST_RELEASES.length} shown`);
    await user.click(screen.getByRole('button', { name: /^no download found$/i }));
    expect(
      screen.queryByRole('button', { name: /^GR00T N1$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Skild Brain$/i }),
    ).toBeInTheDocument();
  });

  it("vendor-reported entries say they are the maker's own report in the card, paper entries do not", async () => {
    const user = userEvent.setup();
    render(<GeneralistReleaseTimeline />);
    await user.click(screen.getByRole('button', { name: /^Helix 02$/i }));
    expect(screen.getByTestId('release-detail')).toHaveTextContent(/the maker’s own report/i);
    await user.click(screen.getByRole('button', { name: /^Skild Brain$/i }));
    expect(screen.getByTestId('release-detail')).toHaveTextContent(/the maker’s own report/i);
    expect(screen.getByTestId('release-row-skild-brain')).toHaveTextContent(/press release/i);
    await user.click(screen.getByRole('button', { name: /^GR00T N1$/i }));
    const detail = screen.getByTestId('release-detail');
    expect(detail).not.toHaveTextContent(/own report/i);
    expect(screen.getByTestId('release-row-gr00t-n1')).toHaveTextContent(/paper/i);
  });

  it('selecting a release shows its capability annotation and source link', async () => {
    const user = userEvent.setup();
    render(<GeneralistReleaseTimeline />);
    await user.click(screen.getByRole('button', { name: /^GR00T N1\.7$/i }));
    const detail = screen.getByTestId('release-detail');
    expect(detail).toHaveTextContent('relative hand motion');
    const source = within(detail).getByRole('link', { name: /read the release notes/i });
    expect(source).toHaveAttribute(
      'href',
      'https://github.com/NVIDIA/Isaac-GR00T',
    );
  });

  it('arrow keys move the selection between releases', async () => {
    const user = userEvent.setup();
    render(<GeneralistReleaseTimeline />);
    const first = screen.getByRole('button', { name: /^Helix$/i });
    await user.click(first);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{ArrowRight}');
    expect(
      screen.getByRole('button', { name: /^Gemini Robotics 1\.0$/i }),
    ).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(first).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'π1' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(first).toHaveFocus();
  });

  it('links every record and every separately sourced access claim in the native table', () => {
    render(<GeneralistReleaseTimeline />);
    for (const r of GENERALIST_RELEASES) {
      const row = screen.getByTestId(`release-row-${r.id}`);
      const urls = within(row).getAllByRole('link').map((link) => link.getAttribute('href'));
      expect(urls).toContain(getCitation(r.citationId)?.url);
      if (r.accessCitationId) expect(urls).toContain(getCitation(r.accessCitationId)?.url);
      expect(row).toHaveTextContent(releaseWeightLabel(r));
      if (r.weightsNote) expect(row).toHaveTextContent(r.weightsNote);
    }
  });

  it('says what a company may do with each downloadable model', () => {
    render(<GeneralistReleaseTimeline />);
    for (const r of filterReleases('open')) {
      expect(screen.getByTestId(`release-row-${r.id}`)).toHaveTextContent(/commercial/);
    }
  });

  it('describes the release axis and tracks the selected policy', () => {
    const { container } = render(<GeneralistReleaseTimeline />);
    const img = screen.getByRole('img');
    const id = img.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    const desc = container.querySelector(`[id="${CSS.escape(id!)}"]`);
    expect(desc?.textContent).toContain(`${GENERALIST_RELEASES.length} of ${GENERALIST_RELEASES.length} records`);
    expect(desc?.textContent).toMatch(/selected is Helix/);
    fireEvent.click(screen.getByRole('button', { name: /^GR00T N1$/i }));
    const moved = container.querySelector('[data-chart-description]')
      ?.textContent ?? '';
    expect(moved).toMatch(/selected is GR00T N1/);
  });

  it('renders an unknown as not disclosed rather than closed and exposes its source scope', async () => {
    const user = userEvent.setup();
    render(<GeneralistReleaseTimeline />);
    expect(screen.getByRole('img')).toHaveAttribute(
      'aria-label',
      expect.stringContaining('source month and checkpoint access'),
    );
    expect(screen.getByTestId('checkpoint-key')).toHaveTextContent('No download found');
    expect(screen.getByRole('button', { name: /^Helix$/i })).toHaveAttribute('data-status', 'undisclosed');
    await user.click(screen.getByRole('button', { name: /^no download found$/i }));
    const skild = screen.getByRole('button', { name: /^Skild Brain$/i });
    expect(skild).toHaveAttribute('data-status', 'undisclosed');
    await user.click(skild);
    expect(screen.getByTestId('release-detail')).toHaveTextContent('Trained checkpoint · no download found');
    expect(screen.getByTestId('release-detail')).toHaveTextContent(/January 14, 2026/);
    expect(screen.getByTestId('release-detail')).not.toHaveTextContent('closed weights');
    expect(screen.getByTestId('release-row-skild-brain')).toHaveTextContent('no download found');
  });

  it('reset restores the default filter and selection', async () => {
    const user = userEvent.setup();
    render(<GeneralistReleaseTimeline />);
    await user.click(screen.getByRole('button', { name: /^no download found$/i }));
    await user.click(screen.getByRole('button', { name: /^Skild Brain$/i }));
    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getByRole('button', { name: /^all$/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('button', { name: /^Helix$/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
