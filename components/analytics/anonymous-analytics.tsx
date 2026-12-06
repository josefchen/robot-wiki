'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';
import { GELLO_UR5_PARTS_URL } from '@/data/teleop-rigs';
import {
  Analytics,
  type BeforeSendEvent,
} from '@vercel/analytics/next';

/**
 * Vercel's page-view event normally carries the current URL. Robot Wiki's
 * internal search uses `?q=...`, which can contain text a visitor did not
 * intend to disclose. Reduce every event URL to origin + pathname before it
 * leaves the browser and reject non-http URLs entirely.
 */
export function redactAnalyticsEvent(
  event: BeforeSendEvent,
  baseUrl = 'https://robot-wiki.com',
): BeforeSendEvent | null {
  try {
    const url = new URL(event.url, baseUrl);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return { ...event, url: `${url.origin}${url.pathname}` };
  } catch {
    return null;
  }
}

export function AnonymousAnalytics() {
  // The same parts list appears in prose, the comparison and the references.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (location.pathname.replace(/\/$/, '') !== '/data-hardware/teleop-rigs') return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!event.defaultPrevented && link?.getAttribute('href') === GELLO_UR5_PARTS_URL) {
        track('GELLO UR5 parts list opened');
      }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return <Analytics beforeSend={redactAnalyticsEvent} />;
}
