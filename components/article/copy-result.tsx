'use client';

import { useEffect, useRef, useState } from 'react';
import { readerAction } from '@/lib/reader-analytics';
import { track } from '@vercel/analytics';
import { useHydrated } from '@/components/ui/use-hydrated';

type Props = { result: string; sources: string; event?: string };

/** The summary and URLs stay on the device. A manual fallback never counts as a copy. */
export function CopyResult({ result, sources, event }: Props) {
  const ready = useHydrated();
  const [state, setState] = useState<'idle' | 'pending' | 'copied' | 'manual'>('idle');
  const manual = useRef<HTMLTextAreaElement>(null);
  const text = `${result}\n\n${sources}`;

  useEffect(() => {
    if (state === 'manual') {
      manual.current?.focus();
      manual.current?.select();
    }
    if (state === 'copied') {
      const timer = setTimeout(() => setState('idle'), 2500);
      return () => clearTimeout(timer);
    }
  }, [state]);

  async function copy() {
    setState('pending');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setState('manual');
      return;
    }
    setState('copied');
    if (event) {
      track(event);
      readerAction('result_copied');
    }
  }

  if (!ready) return null;
  return (
    <>
      <button type="button" onClick={copy} disabled={state === 'pending'}
        data-brand-control-id="control:secondary-action"
        className="ink-link min-h-11 cursor-pointer text-left disabled:cursor-wait">
        Copy result with source
      </button>
      <span role="status" className="text-text-dim">{state === 'copied' ? 'Copied' : ''}</span>
      {state === 'manual' && (
        <label className="block w-full">
          Select and copy the result and links
          <textarea ref={manual} readOnly rows={6} value={text}
            data-brand-control-id="control:input"
            className="mt-2 block w-full border border-line bg-bg p-3 text-base text-text"
            onFocus={e => e.currentTarget.select()} />
        </label>
      )}
    </>
  );
}
