import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { PHONE_ROWS } from '@/components/ui/phone-rows';
import { RowsFold } from '@/components/ui/rows-fold';

const NAMES = Array.from({ length: 24 }, (_, i) => `r${i + 1}`);

function Table({ names = NAMES, shown }: { names?: string[]; shown?: number }) {
  return (
    <table>
      <RowsFold
        id="folded"
        noun="robots"
        shown={shown}
        columns={1}
        rows={names.map((name) => (
          <tr key={name} id={name}>
            <td>
              <a href={`https://example.org/${name}`}>{name}</a>
            </td>
          </tr>
        ))}
      />
    </table>
  );
}

const phone = () => document.querySelector<HTMLElement>('tr[data-rows-fold-control="phone"]');
const wide = () => document.querySelector<HTMLElement>('tbody[data-rows-fold-control]');
const isOpen = () => within((phone() ?? wide())!).getByRole('button', { hidden: true }).getAttribute('aria-expanded') === 'true';

/** The page as the server sends it, before React attaches. */
function serve(ui: React.ReactElement) {
  const container = document.createElement('div');
  container.innerHTML = renderToString(ui);
  document.body.append(container);
  return { container, hydrate: () => render(ui, { container, hydrate: true }) };
}

/** jsdom has no media queries: `matches` answers the fold's one question, whether this is a phone. */
function window390(matches = true) {
  vi.stubGlobal('matchMedia', () => ({ matches }));
}

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('RowsFold', () => {
  it.each([undefined, 15])('serves every row readable and no control a reader without scripts could not use (shown: %s)', (shown) => {
    const { container } = serve(<Table shown={shown} />);
    expect([...container.querySelectorAll('tr[id]')].map((row) => row.id)).toEqual(NAMES);
    expect(container.querySelectorAll('a[href]')).toHaveLength(NAMES.length);
    for (const row of container.querySelectorAll('tr[id]')) expect(row.closest('[hidden]')).toBeNull();
    // The class that folds a phone's later rows comes with the control that opens them.
    expect(phone()!.hidden).toBe(true);
    expect(phone()!.className).not.toContain('~tr');
    expect(within(container).queryByRole('button')).toBeNull();
  });

  it('folds after the first rows once the control can respond, and opens and closes', () => {
    window390();
    serve(<Table />).hydrate();
    const rows = [...document.querySelectorAll('tbody tr')];
    expect(rows.indexOf(phone()!)).toBe(PHONE_ROWS);
    expect(phone()!.hidden).toBe(false);
    expect(phone()!.className).toContain('max-sm:[&~tr]:hidden!');
    fireEvent.click(screen.getByRole('button', { name: 'Show all 24 robots' }));
    expect(phone()!.className).not.toContain('~tr');
    fireEvent.click(screen.getByRole('button', { name: `Show the first ${PHONE_ROWS}` }));
    expect(phone()!.className).toContain('max-sm:[&~tr]:hidden!');
  });

  it('gives a wide screen its own control after its own count, and none where it shows every row', () => {
    const { unmount } = render(<Table shown={15} />);
    expect(wide()).toHaveClass('max-sm:hidden!');
    expect(document.querySelectorAll('tbody#folded tr')).toHaveLength(NAMES.length - 15);
    expect(document.querySelector<HTMLElement>('tbody#folded')!.hidden).toBe(true);
    unmount();
    render(<Table />);
    expect(wide()).toBeNull();
    expect(document.querySelector('tbody[hidden]')).toBeNull();
  });

  it('has no control for as many rows as a phone shows', () => {
    render(<Table names={NAMES.slice(0, PHONE_ROWS)} />);
    expect(document.querySelector('[data-rows-fold-control]')).toBeNull();
    expect(document.querySelectorAll('tr[id]')).toHaveLength(PHONE_ROWS);
  });

  it('stays open for a reader who is already at a folded row when the page becomes interactive', () => {
    window390();
    const { container, hydrate } = serve(<Table />);
    container.querySelector<HTMLElement>(`#r${PHONE_ROWS + 3} a`)!.focus();
    hydrate();
    expect(isOpen()).toBe(true);
    expect(container.querySelector(`#r${PHONE_ROWS + 3} a`)).toHaveFocus();
  });

  it('folds for a reader at a row that stays, and by the width’s own count', () => {
    window390(false);
    const { container, hydrate } = serve(<Table shown={15} />);
    // Folded on a phone, shown on this wide screen.
    container.querySelector<HTMLElement>('#r12 a')!.focus();
    hydrate();
    expect(isOpen()).toBe(false);
  });

  it('opens for the address’s row and for a link to one, and scrolls to it', () => {
    window390();
    const scroll = vi.fn();
    Object.defineProperty(Element.prototype, 'scrollIntoView', { value: scroll, configurable: true });
    onTestFinished(() => {
      delete (Element.prototype as Partial<Element>).scrollIntoView;
    });
    window.history.replaceState(null, '', '/#r20');
    serve(<Table />).hydrate();
    expect(isOpen()).toBe(true);
    expect(scroll.mock.contexts).toEqual([document.getElementById('r20')]);

    fireEvent.click(screen.getByRole('button'));
    expect(isOpen()).toBe(false);
    const link = document.createElement('a');
    link.href = '#r3';
    document.body.append(link);
    fireEvent.click(link);
    expect(isOpen(), 'a row that is shown').toBe(false);
    link.href = '#r21';
    fireEvent.click(link);
    expect(isOpen()).toBe(true);
    expect(scroll.mock.contexts.at(-1)).toBe(document.getElementById('r21'));
  });

  /** A layout for jsdom: the table's end before and after its rows fold, and the first folded row. */
  function layout({ served, folded, firstFoldedTop }: { served: number; folded: number; firstFoldedTop: number }) {
    vi.stubGlobal('innerHeight', 800);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this instanceof HTMLTableElement) return { bottom: phone()?.className.includes('~tr') ? folded : served } as DOMRect;
      return { top: firstFoldedTop, height: 100 } as DOMRect;
    });
    return vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
  }

  it('holds the place of a reader who is past the table when its rows fold', () => {
    window390();
    const scrollBy = layout({ served: 116, folded: -1900, firstFoldedTop: -3000 });
    serve(<Table />).hydrate();
    expect(isOpen()).toBe(false);
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith(0, -2016);
  });

  it('keeps the rows open for a reader among them, and moves no one who is above them', () => {
    window390();
    const among = layout({ served: 2400, folded: 900, firstFoldedTop: -300 });
    serve(<Table />).hydrate();
    expect(isOpen()).toBe(true);
    expect(among).not.toHaveBeenCalled();
    cleanup();
    document.body.replaceChildren();
    vi.restoreAllMocks();

    const before = layout({ served: 5200, folded: 3100, firstFoldedTop: 2600 });
    serve(<Table />).hydrate();
    expect(isOpen()).toBe(false);
    expect(before).not.toHaveBeenCalled();
  });
});
