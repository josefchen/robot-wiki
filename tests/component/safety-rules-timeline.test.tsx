import { render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { SafetyRulesTimeline } from '@/components/interactive/safety-rules-timeline';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { SAFETY_RULES, SAFETY_RULE_SOURCES, fractionalYear } from '@/lib/safety-rules-timeline';
import { widgetCitationRecords } from '@/lib/widget-citations';
import { seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';

const records = widgetCitationRecords('SafetyRulesTimeline');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<SafetyRulesTimeline />, { wrapper: Wrapper });
const words = (text: string) => text.trim().split(/\s+/).length;

describe('SafetyRulesTimeline', () => {
  it('keeps each rule’s date from its own record', () => {
    expect(SAFETY_RULES.map((r) => [r.id, r.date, r.citationIds])).toEqual([
      ['iso-10218', '2025-02-05', ['iso-10218-1-2025', 'iso-10218-2-2025']],
      ['r15-06', '2025-10-29', ['ansi-r1506-part3-action-2025', 'a3-r1506-2025-store']],
      ['iso-25785-1', '2026-07-08', ['iso-cd-25785-1']],
      ['eu-ai-omnibus', '2026-07-27', ['eu-ai-omnibus-2026']],
      ['iso-13482', '2026-11-11', ['iso-13482-revision-2026']],
      ['eu-machinery-regulation', '2027-01-20', ['eu-machinery-regulation-2023']],
      ['eu-ai-act-standalone', '2027-12-02', ['eu-ai-omnibus-2026']],
      ['eu-ai-act', '2028-08-02', ['eu-ai-act-framework-2026', 'eu-ai-omnibus-2026']],
    ]);
    expect(SAFETY_RULES.map((r) => r.dateText)).toEqual([
      '5 February 2025',
      '29 October 2025',
      '8 July 2026',
      '27 July 2026',
      '11 November 2026',
      '20 January 2027',
      '2 December 2027',
      '2 August 2028',
    ]);
    expect(fractionalYear('2027-01-01')).toBe(2027);
  });

  it('leads with the kicker, the takeaway headline and a caption under 25 words', () => {
    const { container } = renderFigure();
    const kicker = container.querySelector('[data-figure-kicker]')?.textContent ?? '';
    const heading = container.querySelector('[data-figure-title]')?.textContent ?? '';
    const caption = container.querySelector('[data-figure-caption]')?.textContent ?? '';
    expect(kicker).toBe('Robot safety rules by date');
    expect(heading).toBe('Learned safety parts come under EU law in January 2027');
    expect(caption).toBe(
      'The EU machinery rules start in January 2027. ISO has yet to date the next stage of its draft for balancing mobile robots.',
    );
    expect(words(kicker)).toBeLessThanOrEqual(6);
    expect(words(heading)).toBeLessThanOrEqual(10);
    expect(words(caption)).toBeLessThanOrEqual(25);
    const draft = screen.getByText('No next date');
    expect(draft.closest('details')).toBeNull();
    expect(draft.parentElement).toHaveTextContent('The standard for balancing industrial mobile robots is still a draft');
    expect(draft.compareDocumentPosition(screen.getByTestId('safety-rules-timeline-stage')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText(/ISO is the international standards organization/).closest('details')).toBeNull();
    expect(screen.getByTestId('safety-summary-learning')).toHaveTextContent('January 2027');
    expect(screen.getByTestId('safety-summary-learning')).toHaveTextContent('software or hardware designed to protect people, with behavior that can evolve');
    expect(screen.getByTestId('safety-summary-learning')).toHaveTextContent('learn from data');
    expect(screen.getByTestId('safety-summary-industrial')).toHaveTextContent('2025Industrial robot safety standards renewed');
    const main = screen.getByTestId('safety-main-comparison');
    expect([...main.querySelectorAll('dt')].map((el) => el.textContent)).toEqual(['2025', 'No next date', 'January 2027']);
    expect(screen.getByTestId('safety-summary-industrial').querySelector('dd')).toHaveTextContent('Industrial robot safety standards renewed');
    expect(screen.getByTestId('safety-summary-learning').querySelector('dd')).toHaveTextContent('EU law covers safety components that learn from data');
    for (const id of ['industrial', 'humanoid', 'learning']) {
      expect(screen.getByTestId(`safety-summary-${id}`).closest('dl')).toBe(main);
    }
    expect(screen.getByText(/Separate 2028 AI Act rule/).closest('details')).toBeNull();
    expect(screen.getByText(/Separate 2028 AI Act rule/)).toHaveTextContent('AI in products that need independent safety checks.');
    expect(container.querySelector('[data-figure-fold="method"]')).toHaveTextContent('the product must require a third-party assessment concerning health or safety');
  });

  it('places the dots in date order with the Machinery Regulation in the accent', () => {
    renderFigure();
    const cx = (id: string) =>
      Number(screen.getByTestId(`safety-rule-${id}`).querySelector('circle')?.getAttribute('cx'));
    const order = SAFETY_RULES.map((r) => cx(r.id));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(screen.getByTestId('safety-rule-eu-machinery-regulation').querySelector('circle')).toHaveAttribute(
      'data-chart-role',
      'highlight',
    );
    for (const id of ['iso-10218', 'r15-06', 'iso-25785-1', 'eu-ai-omnibus', 'iso-13482', 'eu-ai-act-standalone', 'eu-ai-act']) {
      expect(screen.getByTestId(`safety-rule-${id}`).querySelector('circle')).toHaveAttribute(
        'data-chart-role',
        'measurement',
      );
    }
    expect(screen.getByTestId('safety-rule-eu-machinery-regulation')).toHaveTextContent('20 January 2027');
    expect(screen.getByTestId('safety-rule-eu-machinery-regulation')).toHaveTextContent('EU law: safety systems that learn from data');
    expect(screen.getByTestId('safety-rule-eu-ai-act')).toHaveTextContent('2 August 2028');
    expect(screen.getByTestId('safety-rule-eu-ai-act')).toHaveTextContent('EU AI Act: AI subject to product safety checks');
    expect(screen.getByTestId('safety-rule-undated-next-stage')).toHaveTextContent('next stage not dated');
    expect(document.querySelectorAll('[data-scene-readout]')).toHaveLength(2);
  });

  it('describes the stage in a name shorter than its description and links every rule’s record', () => {
    renderFigure();
    const stage = screen.getByRole('img', { name: /Timeline of robot safety standards/ });
    const described = document.getElementById(stage.getAttribute('aria-describedby') ?? '');
    expect(described).toHaveTextContent('closed on 8 July 2026. ISO gives no date for its next stage');
    expect(described).toHaveTextContent('applies from 20 January 2027');
    expect((stage.getAttribute('aria-label') ?? '').length).toBeLessThan(described?.textContent?.length ?? 0);
    const links = [...screen.getByTestId('safety-rules-timeline-source').querySelectorAll('a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(links).toEqual(SAFETY_RULE_SOURCES.map((id) => records.find((r) => r.id === id)?.url));
    expect(links).toHaveLength(9);
    expect(described).toHaveTextContent('ANSI approved Part 3 on 7 October 2025');
    expect(described).toHaveTextContent('published the three-part US edition on 29 October 2025');
  });
});

describe('SafetyRulesTimeline served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <SafetyRulesTimeline />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/frontier/safety-and-assurance/');
    expect(figures).toEqual(['safety-rules-timeline']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});

describe('SafetyRulesTimeline series encoding', () => {
  it('names every plotted series in the plot and tells each pair apart without colour', () => {
    const { container } = renderFigure();
    expect(Object.keys(seriesEncodings(container)).sort()).toEqual(SAFETY_RULES.map((r) => r.id).sort());
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});
