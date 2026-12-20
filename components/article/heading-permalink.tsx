'use client';

import { LinkSimple } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { readerAction } from '@/lib/reader-analytics';
import { useHydrated } from '@/components/ui/use-hydrated';

/**
 * The copy-link control that rides on every article h2 and h3.
 *
 * The icon carries the affordance and the label lives in aria-label, so the
 * control contributes no rendered words to the prose region the build-time
 * reading-time measurement counts (scripts/measure-reading-times.ts). The
 * "Copied" confirmation is only mounted while it is showing, for the same
 * reason: at rest it is absent from the prerendered markup.
 *
 * The glyph is quiet at rest (the page's muted grey at low opacity) and
 * comes up to full strength when the heading is hovered or the control
 * has keyboard focus, so a section head reads as plain type, as on the
 * reference page, while the control stays reachable and visible to a
 * keyboard reader.
 */
export function HeadingPermalink({
  headingId,
  headingText,
}: {
  headingId: string;
  headingText: string;
}) {
  const interactive = useHydrated();
  const [result, setResult] = useState<'idle' | 'copied' | { address: string }>('idle');
  const addressField = useRef<HTMLInputElement>(null);
  const attempt = useRef<symbol | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      attempt.current = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (typeof result === 'object') {
      addressField.current?.focus();
      addressField.current?.select();
    }
  }, [result]);

  // The heading text is already a native link to this section.
  if (!interactive) return null;

  async function copy() {
    // The origin the page reports, so a pasted link resolves for whoever
    // receives it rather than pointing at the reader's own host.
    const href = `${window.location.origin}${window.location.pathname}#${headingId}`;
    const currentAttempt = Symbol();
    attempt.current = currentAttempt;
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(href);
      if (currentAttempt !== attempt.current) return;
      readerAction('section_copied');
      setResult('copied');
      timer.current = setTimeout(() => setResult('idle'), 1600);
    } catch {
      if (currentAttempt === attempt.current) setResult({ address: href });
    }
  }

  return (
    <>
      <button
        data-heading-permalink={headingId}
        data-pagefind-ignore
        type="button"
        onClick={copy}
        aria-label={`Copy link to this section, ${headingText}`}
        data-brand-control-id="control:secondary-action"
        // The glyph stays 15px; the hit box is a 24px square so the control
        // meets the WCAG 2.2 target-size minimum on its own geometry
        // instead of leaning on the SC 2.5.8 spacing exception.
        className="ml-2 inline-flex size-6 cursor-pointer items-center justify-center align-[-2px] text-text-dim opacity-35 transition-opacity group-hover/heading:opacity-100 hover:text-ink focus-visible:opacity-100"
      >
        <LinkSimple size={15} aria-hidden />
      </button>
      <span data-pagefind-ignore role="status" className="font-sans text-sm font-normal normal-case tracking-normal text-text-dim">
        {result === 'copied' ? ' Copied' : ''}
      </span>
      {typeof result === 'object' && (
        <label data-pagefind-ignore className="mt-2 block max-w-full font-sans text-sm font-normal normal-case tracking-normal">
          Copy this section address
          <input
            ref={addressField}
            readOnly
            value={result.address}
            data-brand-control-id="control:input"
            className="mt-1 block w-full max-w-md border border-line bg-bg px-2 py-1.5 text-base text-text"
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </>
  );
}
