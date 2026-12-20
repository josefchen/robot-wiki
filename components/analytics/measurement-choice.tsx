'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useHydrated } from '@/components/ui/use-hydrated';
import {
  PREFERENCE_KEY, clearGoogleCookies, linkAction, markArrival, startMeasurement,
  type Preference,
} from '@/lib/reader-analytics';

let memory: Preference | null = null;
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
    return saved === 'allow' || saved === 'decline' ? saved : null;
  } catch { return memory; }
}
const undecided = () => null;
function choose(value: Preference) {
  memory = value;
  try {
    localStorage.setItem(PREFERENCE_KEY, value);
    memory = null;
  } catch { /* This tab only. */ }
  window.dispatchEvent(new Event(changed));
}

/** The banner and the permanent controls on /privacy/ share one preference. */
export function MeasurementChoice({ settings = false }: { settings?: boolean }) {
  const hydrated = useHydrated();
  const preference = useSyncExternalStore(subscribe, choice, undecided);
  const path = usePathname();
  if (!hydrated || (!settings && (preference || path?.replace(/\/$/, '') === '/privacy'))) return null;
  return (
    <aside aria-label="Google Analytics choices" data-pagefind-ignore
      className={settings ? 'mt-6 bg-[var(--paper-deep)] p-5 print:hidden' : 'bg-[var(--paper-deep)] px-6 py-3 print:hidden'}>
      <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-x-6 gap-y-2 font-sans text-base leading-normal text-text">
        {settings ? (
          <p role="status">Google Analytics is {preference === 'allow' ? 'on' : 'off'} in this browser.</p>
        ) : (
          <p className="max-w-[60ch]">Allow Google Analytics cookies to see which lessons readers use and how they found them?{' '}
            <Link href="/privacy/" className="ink-link">Privacy</Link>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {(['decline', 'allow'] as const).map(value => (
            <button key={value} type="button" data-brand-control-id="control:secondary-action"
              aria-pressed={settings ? preference === value : undefined}
              className="min-h-11 cursor-pointer bg-paper px-4 text-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:font-semibold aria-pressed:underline"
              onClick={() => choose(value)}>
              {value === 'allow' ? 'Allow' : 'Decline'}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

export function GoogleMeasurement() {
  const path = usePathname();
  const preference = useSyncExternalStore(subscribe, choice, undecided);
  const session = useRef<ReturnType<typeof startMeasurement> | null>(null);
  useEffect(() => {
    if (preference !== 'allow') {
      if (preference === 'decline') clearGoogleCookies();
      return;
    }
    const active = startMeasurement();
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
  }, [preference]);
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
  }, [path, preference]);
  return null;
}
