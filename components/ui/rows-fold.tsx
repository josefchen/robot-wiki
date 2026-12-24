'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '@/lib/utils';
import { FoldMarker } from './fold';
import { PHONE_ROWS } from './phone-rows';
import { useHydrated } from './use-hydrated';

/** The widths at which a table's rows are records: below Tailwind's sm. */
const PHONE = '(width < 40rem)';

/** The line a reader is taken to be on: the middle of the window. */
const readingLine = () => window.innerHeight / 2;

export interface RowsFoldOptions {
  /** The folded rows' id, which the control names in aria-controls. */
  id: string;
  /** What the control counts: "Show all 138 rounds". */
  noun: string;
  /** Rows a wide screen shows before the fold. Left out, only a phone folds. */
  shown?: number;
  /** The rows run newest first: the control closes to "the 10 newest", not "the first 10". */
  newest?: boolean;
}

/**
 * A table's rows, the later ones behind a fold: the rows shown, a control row,
 * then the rest. A phone, where a row is a record several lines tall, folds
 * after PHONE_ROWS; a wide screen after `shown`, or not at all. Every row is in
 * the HTML and readable before the fold can respond. The control sits before
 * the folded rows, so the next Tab after opening lands in the first of them. A
 * link or hash to a folded row opens the fold and scrolls the row into view.
 */
export function RowsFold({
  id,
  noun,
  shown,
  newest = false,
  columns,
  rows,
}: RowsFoldOptions & {
  /** The table's column count; the control cell spans them all. */
  columns: number;
  rows: readonly ReactNode[];
}) {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const table = useRef<HTMLTableElement>(null);
  const phoneControl = useRef<HTMLTableRowElement>(null);
  const control = useRef<HTMLTableSectionElement>(null);

  const wideShown = shown ?? rows.length;
  const phoneShown = Math.min(PHONE_ROWS, wideShown);
  const folds = rows.length > wideShown;
  const foldsSooner = phoneShown < wideShown && rows.length > phoneShown;

  /** The control the fold starts at in this window, or null where every row shows. */
  const start = useCallback(
    () =>
      phoneControl.current && typeof window.matchMedia === 'function' && window.matchMedia(PHONE).matches
        ? phoneControl.current
        : control.current,
    [],
  );

  const isFolded = useCallback(
    (node: Element | null) => {
      const from = start();
      if (!from || !node || !table.current?.contains(node)) return false;
      return Boolean(from.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING);
    },
    [start],
  );

  const reveal = useCallback(
    (hash: string) => {
      let target = hash.replace(/^#/, '');
      if (!target) return false;
      try {
        target = decodeURIComponent(target);
      } catch {
        return false;
      }
      if (!isFolded(document.getElementById(target))) return false;
      setOpen(true);
      setPending(target);
      return true;
    },
    [isFolded],
  );

  // A reader can already be using the complete HTML table when React attaches:
  // rows they have focused, linked to or reached stay. This runs on the last
  // body, once the controls before it are attached, and before the rows fold.
  const attach = useCallback(
    (body: HTMLTableSectionElement | null) => {
      table.current = body?.closest('table') ?? null;
      if (!table.current || reveal(window.location.hash)) return;
      const next = start()?.nextElementSibling?.getBoundingClientRect();
      const reading =
        next &&
        next.height > 0 &&
        next.top < readingLine() &&
        table.current.getBoundingClientRect().bottom > readingLine();
      if (reading || isFolded(document.activeElement)) setOpen(true);
    },
    [isFolded, reveal, start],
  );

  // The rows first fold just after the page becomes interactive, and the table
  // shortens. A reader already past it, where a link to a later section leaves
  // them, keeps that place; not every browser holds it for them.
  const endBefore = useRef<number | null>(null);

  useEffect(() => {
    endBefore.current = table.current?.getBoundingClientRect().bottom ?? null;
  }, []);

  useLayoutEffect(() => {
    const before = endBefore.current;
    endBefore.current = null;
    if (before === null || before > readingLine() || !table.current) return;
    const moved = table.current.getBoundingClientRect().bottom - before;
    if (moved !== 0) window.scrollBy(0, moved);
  }, [hydrated]);

  useEffect(() => {
    const onHash = () => reveal(window.location.hash);
    // A second click on the same link after the fold was closed fires no hashchange.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
      if (link) reveal(link.getAttribute('href')!);
    };
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, [reveal]);

  // The control's place on screen when pressed. Opening or closing keeps it
  // there: the rows gained or lost sit below it, and the rows above can
  // re-flow their column widths when the folded rows join the table.
  const pressed = useRef<{ button: HTMLButtonElement; top: number } | null>(null);

  useLayoutEffect(() => {
    const before = pressed.current;
    pressed.current = null;
    if (!before) return;
    const moved = before.button.getBoundingClientRect().top - before.top;
    if (moved !== 0) window.scrollBy(0, moved);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !pending) return;
    document.getElementById(pending)?.scrollIntoView();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the scroll ran once the row was shown
    setPending(null);
  }, [open, pending]);

  const bodyId = folds ? `${id}-shown` : id;
  const controlCell = (kept: number, controls: string) => (
    <td colSpan={columns}>
      {/* Pinned at the cell's own inset, so a frame scrolled sideways does not clip the focus ring. */}
      <span className="sticky left-1 inline-block">
        <button
          data-brand-control-id="control:secondary-action"
          type="button"
          aria-expanded={open}
          aria-controls={controls}
          onClick={(event) => {
            pressed.current = {
              button: event.currentTarget,
              top: event.currentTarget.getBoundingClientRect().top,
            };
            setOpen((value) => !value);
          }}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-sans text-base font-medium text-text transition-colors hover:text-text-dim"
        >
          <FoldMarker />
          {open ? (newest ? `Show the ${kept} newest` : `Show the first ${kept}`) : `Show all ${rows.length} ${noun}`}
        </button>
      </span>
    </td>
  );

  return (
    <>
      <tbody id={foldsSooner ? bodyId : undefined} ref={folds ? undefined : attach}>
        {rows.slice(0, phoneShown)}
        {foldsSooner ? (
          <tr
            ref={phoneControl}
            data-rows-fold-control="phone"
            hidden={!hydrated}
            className={cx('sm:hidden', hydrated && !open && 'max-sm:[&~tr]:hidden!')}
          >
            {controlCell(phoneShown, folds ? `${bodyId} ${id}` : id)}
          </tr>
        ) : null}
        {rows.slice(phoneShown, wideShown)}
      </tbody>
      {folds ? (
        <>
          <tbody
            ref={control}
            data-rows-fold-control={foldsSooner ? 'wide' : 'all'}
            hidden={!hydrated}
            className={foldsSooner ? 'max-sm:hidden!' : undefined}
          >
            <tr>{controlCell(wideShown, id)}</tr>
          </tbody>
          <tbody ref={attach} id={id} data-rows-folded="" hidden={hydrated && !open}>
            {rows.slice(wideShown)}
          </tbody>
        </>
      ) : null}
    </>
  );
}
