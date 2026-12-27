'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useHydrated } from '@/components/ui/use-hydrated';
import {
  PREFERENCE_KEY, clearGoogleCookies, linkAction, markArrival, startMeasurement,
  type Preference,
} from '@/lib/reader-analytics';

import { clearPostHogSession, type PostHogConfig } from '@/lib/posthog';

type SavedPreference = Preference | 'allow-both';
let memory: SavedPreference | null = null;
const changed = 'wiki:analytics-choice';
function subscribe(notify: () => void) {
  window.addEventListener('storage', notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener(changed, notify);
  };
}
function choice() {
  if (memory) return memory;
  try {
    const saved = localStorage.getItem(PREFERENCE_KEY);
    return saved === 'allow' || saved === 'decline' || saved === 'allow-both' ? saved : null;
  } catch { return memory; }
}
const undecided = () => null;
function usePreference(both: boolean): Preference | null {
  const saved = useSyncExternalStore(subscribe, choice, undecided);
  // An earlier Google-only opt-in cannot authorize another provider.
  if (saved === 'allow-both') return 'allow';
  if (both && saved === 'allow') return null;
  return saved;
}
function choose(value: SavedPreference) {
  memory = value;
  try {
    localStorage.setItem(PREFERENCE_KEY, value);
    memory = null;
  } catch { /* This tab only. */ }
  window.dispatchEvent(new Event(changed));
}

/** The banner and the permanent controls on /privacy/ share one preference. */
export function MeasurementChoice({ settings = false, both = false }: { settings?: boolean; both?: boolean }) {
  const hydrated = useHydrated();
  const preference = usePreference(both);
  const providers = both ? 'Google Analytics and PostHog' : 'Google Analytics';
  const path = usePathname();
  if (!hydrated || (!settings && (preference || path?.replace(/\/$/, '') === '/privacy'))) return null;
  return (
    <aside aria-label={providers + ' choices'} data-pagefind-ignore
      data-measurement-prompt={settings ? undefined : ''}
      className={settings ? 'mt-6 bg-[var(--paper-deep)] p-6 print:hidden' : 'border-t border-border-strong bg-[var(--paper-deep)] px-6 py-3 print:hidden'}>
      <div className={`mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-x-6 gap-y-2 font-sans leading-normal text-text ${settings ? 'text-base' : 'text-sm sm:text-base'}`}>
        {settings ? (
          <p role="status">{providers} {both ? 'are' : 'is'} {preference === 'allow' ? 'on' : 'off'} in this browser.</p>
        ) : (
          <p className="basis-full sm:min-w-0 sm:flex-1">{both
            ? 'Allow Google Analytics cookies and PostHog to measure which lessons readers use and how they found them?'
            : 'Allow Google Analytics cookies to see which lessons readers use and how they found them?'}{' '}
            <Link href="/privacy/" className="ink-link">Privacy</Link>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {(['decline', 'allow'] as const).map(value => (
            <button key={value} type="button" data-brand-control-id="control:secondary-action"
              aria-pressed={settings ? preference === value : undefined}
              className="min-h-11 cursor-pointer bg-paper px-4 text-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:font-semibold aria-pressed:underline"
              onClick={() => choose(both && value === 'allow' ? 'allow-both' : value)}>
              {value === 'allow' ? 'Allow' : 'Decline'}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

export function ReaderMeasurement({ posthog }: { posthog?: PostHogConfig | null }) {
  const path = usePathname();
  const preference = usePreference(!!posthog);
  const session = useRef<ReturnType<typeof startMeasurement> | null>(null);
  useEffect(() => {
    if (preference !== 'allow') {
      if (preference === 'decline') {
        clearGoogleCookies();
        clearPostHogSession();
      }
      return;
    }
    const active = startMeasurement(posthog);
    session.current = active;
    const onAction = (event: Event) => {
      const name = (event as CustomEvent).detail;
      active.action(name);
    };
    window.addEventListener('wiki:action', onAction);
    return () => {
      window.removeEventListener('wiki:action', onAction);
      active.stop();
      session.current = null;
    };
  }, [preference, posthog]);
  useEffect(() => {
    const active = session.current;
    if (!active) return;
    active.view();
    let used = false;
    function record(event: Event) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const target = event.target;
      const link = event.type === 'click' && target.closest<HTMLAnchorElement>('a[href]');
      if (link) {
        const action = link.hasAttribute('data-search-result') ? 'search_result_open' : linkAction(link);
        if (!action) return;
        const native = event as MouseEvent;
        if ((action === 'news_to_guide' || action === 'search_result_open') &&
            !native.metaKey && !native.ctrlKey && !native.shiftKey && !native.altKey &&
            markArrival(action, link)) return;
        active?.action(action);
        return;
      }
      if (used || !target.closest('[data-figure-frame]')) return;
      const moved = event.type === 'input' && target.matches('input[type="range"], select');
      const chose = event.type === 'click' && target.closest('button[aria-pressed], button[data-testid="motion-play"]');
      if (moved || chose) {
        used = true;
        active?.action('figure_used');
      }
    }
    document.addEventListener('input', record);
    document.addEventListener('click', record);
    return () => {
      document.removeEventListener('input', record);
      document.removeEventListener('click', record);
    };
  }, [path, preference, posthog]);
  return null;
}
