import { fireEvent, render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { GripperFamilies } from '@/components/interactive/gripper-families';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';
import { FAMILIES } from '@/lib/gripper-families';

const records = widgetCitationRecords('GripperFamilies');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);

describe('GripperFamilies', () => {
  it('shows all four families holding, then the case that defeats each', () => {
    const { container } = render(<GripperFamilies />, { wrapper: Wrapper });
    for (const family of FAMILIES) {
      expect(screen.getByRole('img', { name: family.name, description: family.hold })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Failing' }));
    for (const family of FAMILIES) {
      expect(screen.getByRole('img', { name: family.name, description: family.lose })).toBeInTheDocument();
    }
    expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('returns to the opening frame', () => {
    render(<GripperFamilies />, { wrapper: Wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Failing' }));
    fireEvent.click(screen.getByRole('button', { name: 'Holding' }));
    expect(screen.getByTestId('gripper-jaw')).toHaveTextContent(FAMILIES[0].hold);
  });
});

describe('GripperFamilies served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><GripperFamilies /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/data-hardware/robot-hands-and-grippers/');
    expect(figures).toEqual(['gripper-families']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('links each source once', () => {
    render(<GripperFamilies />, { wrapper: Wrapper });
    const links = [...screen.getByTestId('gripper-families-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(records.map((r) => r.url));
  });
});
