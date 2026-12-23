import type { DetailsHTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/utils';

/**
 * A hairline chevron: no glyph, so the summary's text is its label alone. It
 * turns with its own disclosure, never with one it is nested in.
 */
export function FoldMarker({ open }: { /** For a button that folds table rows, which has no details parent. */ open?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-block size-1.5 shrink-0 border-r border-b border-current transition-transform [[open]>summary_&]:rotate-45',
        open ? 'rotate-45' : '-rotate-45',
      )}
    />
  );
}

type FoldProps = Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'title'> & {
  label: ReactNode;
  /** Names a region the disclosure holds, such as a table. */
  summaryId?: string;
  summaryClassName?: string;
  children: ReactNode;
};

/**
 * The site's one disclosure: a chevron, then the label, in a 44 px target.
 * It is the native element, so keyboard, pointer and no-script readers all
 * reach the same content. A figure's two folds share the marker
 * (components/motion/figure-frame.tsx).
 */
export function Fold({ label, summaryId, summaryClassName, className, children, ...props }: FoldProps) {
  return (
    <details {...props} className={cx('group/fold', className)}>
      <summary
        id={summaryId}
        data-brand-control-id="control:secondary-action"
        className={cx(
          'flex min-h-11 w-fit max-w-full cursor-pointer list-none items-start gap-2 py-2 font-sans text-base font-medium text-text transition-colors hover:text-text-dim [&::-webkit-details-marker]:hidden',
          summaryClassName,
        )}
      >
        {/* The marker stays on the first line of a label that wraps. */}
        <span className="flex h-[1lh] items-center">
          <FoldMarker />
        </span>
        {typeof label === 'string' ? label : <span className="min-w-0">{label}</span>}
      </summary>
      {children}
    </details>
  );
}
