import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LinkDescriptions } from '@/components/ui/link-descriptions';
import { Term } from '@/components/ui/term';
import { termDescriptionId } from '@/lib/link-descriptions';

const props = {
  termId: 'covariate-shift',
  term: 'covariate shift',
  definition:
    'The mismatch between the state distribution in the training demonstrations and the distribution the learned policy visits at deployment.',
};

// Placement is measured only while a definition shows
// (tests/component/term-placement.test.tsx).
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    disconnect() {}
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('Term', () => {
  it('renders the MDX children as the inline text', () => {
    render(<Term {...props}>covariate shift</Term>);
    expect(screen.getByRole('link', { name: 'covariate shift' })).toBeVisible();
  });

  it('falls back to the registry term name when no children are given', () => {
    render(<Term {...props} />);
    expect(screen.getByRole('link', { name: 'covariate shift' })).toBeVisible();
  });

  it('links the term to its glossary anchor', () => {
    render(<Term {...props}>covariate shift</Term>);
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/glossary#covariate-shift',
    );
  });

  it('leaves the sentence whole: at rest it holds the term and not the definition', () => {
    const { container } = render(
      <p>
        Errors grow under <Term {...props}>covariate shift</Term> over time.
      </p>,
    );
    expect(container.textContent).toBe('Errors grow under covariate shift over time.');
    fireEvent.focus(screen.getByRole('link'));
    expect(screen.getByRole('tooltip')).toHaveTextContent(props.definition);
    fireEvent.blur(screen.getByRole('link'));
    expect(container.textContent).toBe('Errors grow under covariate shift over time.');
  });

  it('is described by the definition the page keeps after its text, at rest and while it shows', () => {
    render(
      <>
        <Term {...props}>covariate shift</Term>
        <LinkDescriptions
          entries={[{ id: termDescriptionId(props.termId), text: `${props.term}: ${props.definition}` }]}
        />
      </>,
    );
    const link = screen.getByRole('link');
    const described = `${props.term}: ${props.definition}`;
    expect(link).toHaveAccessibleDescription(described);
    fireEvent.focus(link);
    expect(link).toHaveAccessibleDescription(described);
  });

  it('reveals via hover and focus-within CSS hooks (group classes), so a touch screen shows none', () => {
    render(<Term {...props}>covariate shift</Term>);
    fireEvent.mouseEnter(screen.getByRole('link').parentElement!);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.className).toContain('group-hover:block');
    expect(tooltip.className).toContain('group-focus-within:block');
    expect(tooltip.className).toContain('hidden');
  });

  it('carries the definition in an attribute until the script runs, for the stylesheet to show', () => {
    const html = document.createElement('div');
    html.innerHTML = renderToString(<Term {...props}>covariate shift</Term>);
    expect(html.textContent).toBe('covariate shift');
    expect(html.querySelector('[data-term-id]')).toHaveAttribute('data-definition', props.definition);
    const { container } = render(<Term {...props}>covariate shift</Term>);
    expect(container.querySelector('[data-term-id]')).not.toHaveAttribute('data-definition');
  });

  it('exposes the glossary id as data-term-id for reconciliation', () => {
    const { container } = render(<Term {...props}>covariate shift</Term>);
    expect(
      container.querySelector('[data-term-id="covariate-shift"]'),
    ).not.toBeNull();
  });
});
