import type { ReactNode } from 'react';
import { readableDate } from '@/lib/home-updates';
import { cx } from '@/lib/utils';

export type DatedRow = {
  id: string;
  /** ISO YYYY-MM-DD. */
  date: string;
  children: ReactNode;
};

/**
 * One dated row per change, newest first: the date, then a sentence that
 * opens on its link. Recent changes and the weekly editions share it, so a
 * dated list looks the same wherever a reader meets one.
 */
export function DatedList({ rows, className, ...props }: { rows: readonly DatedRow[]; className?: string; 'data-changes'?: boolean }) {
  return (
    <ol {...props} className={cx('list-none border-t border-text', className)}>
      {rows.map((row) => (
        <li
          key={row.id}
          data-change={row.id}
          className="grid grid-cols-1 gap-y-0.5 border-b border-border py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline"
        >
          <time dateTime={row.date} className="font-sans text-[14px] whitespace-nowrap tabular-nums text-text-dim">
            {readableDate(row.date)}
          </time>
          <p className="font-sans text-[16px] leading-[1.5] text-text">{row.children}</p>
        </li>
      ))}
    </ol>
  );
}
