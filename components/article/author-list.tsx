'use client';

import { useLayoutEffect, useState } from 'react';
import { referenceBylineId } from '@/lib/link-descriptions';

declare global {
  interface Window {
    __rwAuthorToggle?: Record<string, number>;
  }
}

/**
 * How many author names a References entry renders before eliding. The
 * registry holds two 87-name entries that both land on /manipulation/pi-line,
 * and joined in full each one runs to sixteen wrapped lines at desktop and
 * thirty-two at 375px, which buries the title it belongs to.
 *
 * Six, the Vancouver convention, rather than the earlier ceiling of eight:
 * at the research-page References measure (13 px Geist beside a number
 * gutter), eight names put the Gemini Robotics entry on pi-line at five line
 * boxes at 375 px and left the section only 29% shorter than expanded at
 * 1440 px, against the target of four lines and 30%.
 */
export const AUTHORS_SHOWN = 6;

/**
 * The author line of one References entry: the first AUTHORS_SHOWN names, a
 * marker stating how many are not shown, and an inline control that swaps in
 * the full registry list without leaving the page. Order and spelling are the
 * registry's; nothing is reordered and nothing is summarised away.
 */
export function AuthorList({
  id,
  authors,
  /** The rest of the meta line (venue and year), which reads before the control. */
  trailing,
}: {
  /** Registry id. A click that arrives before hydration is counted against this id. */
  id?: string;
  authors: readonly string[];
  trailing: string;
}) {
  const [expanded, setExpanded] = useState(false);
  useLayoutEffect(() => {
    if (!id) return;
    const clicks = window.__rwAuthorToggle?.[id] ?? 0;
    if (clicks % 2 !== 1) return;
    // The Enter that arrived before hydration has no React onClick to
    // replay. Applying it after the focused button mounts keeps focus,
    // which a render-time setState replaces.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pre-hydration activation counter
    setExpanded(true);
  }, [id]);

  const hidden = authors.length - AUTHORS_SHOWN;
  const names = hidden > 0 && !expanded
    ? `${authors.slice(0, AUTHORS_SHOWN).join(', ')}, and ${hidden} more`
    : authors.join(', ');

  return (
    <>
      <p>
        <span id={id && referenceBylineId(id)}>
          <span data-author-names>{names}</span>
          {trailing}
        </span>
        {hidden > 0 && (
          <>{' '}
            <button
              data-brand-control-id="control:secondary-action"
              data-author-toggle={id}
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
              // Keep the control's ink steady while the byline reflows.
              className="inline-flex min-h-6 cursor-pointer items-center font-sans text-[13px] text-text-dim underline decoration-dotted decoration-border-strong underline-offset-[3px] hover:text-text hover:decoration-text-dim [@media(scripting:none)]:hidden"
            >
              {expanded ? `Show ${AUTHORS_SHOWN} authors` : `Show all ${authors.length} authors`}
            </button>
          </>
        )}
      </p>
      {hidden > 0 && (
        <noscript>
          <details className="mt-1">
            <summary className="min-h-6 cursor-pointer underline decoration-dotted underline-offset-[3px]">
              {hidden} remaining {hidden === 1 ? 'author' : 'authors'}
            </summary>
            <span>{authors.slice(AUTHORS_SHOWN).join(', ')}</span>
          </details>
        </noscript>
      )}
    </>
  );
}
