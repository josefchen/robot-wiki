import type { ReaderAction } from './reader-analytics';

// Only a publishable project token can cross the server component boundary.
export type PostHogConfig = { token: string; region: 'us' | 'eu' };
export function postHogConfig(token?: string, region?: string): PostHogConfig | null {
  if (!token || !/^phc_[a-zA-Z0-9_-]{20,128}$/.test(token)) return null;
  if (region !== 'us' && region !== 'eu') return null;
  return { token, region };
}

const STORAGE = 'robot-wiki:posthog-session';
const TIMEOUT = 30 * 60_000;
export function clearPostHogSession() {
  try { sessionStorage.removeItem(STORAGE); } catch { /* Storage disabled. */ }
}

function tabSession() {
  const now = Date.now();
  const raw = sessionStorage.getItem(STORAGE);
  let id: string | undefined;
  if (raw) {
    try {
      const previous = JSON.parse(raw);
      if (/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(previous.id) &&
          now >= previous.at && now - previous.at < TIMEOUT) id = previous.id;
    } catch { /* Replace corrupted entries. */ }
  }
  id ??= crypto.randomUUID();
  sessionStorage.setItem(STORAGE, JSON.stringify({ id, at: now }));
  return id;
}

// Use the capture API directly. No DOM autocapture, profiles, replay or
// unfiltered URL/referrer. The dashboard groups by this tab's random ID.
export function capturePostHog(
  config: PostHogConfig,
  event: ReaderAction | '$pageview',
  page: { page_location: string; page_referrer: string },
) {
  try {
    const url = new URL(page.page_location);
    const referrer = page.page_referrer ? new URL(page.page_referrer).hostname : '';
    const body = JSON.stringify({
      api_key: config.token,
      distinct_id: tabSession(),
      event,
      properties: {
        $process_person_profile: false,
        $geoip_disable: true,
        $host: url.hostname,
        $pathname: url.pathname,
        $current_url: url.href,
        $referring_domain: referrer || undefined,
        wiki_guide: !!document.querySelector('[data-article-body]'),
        utm_source: url.searchParams.get('utm_source') || undefined,
        utm_medium: url.searchParams.get('utm_medium') || undefined,
        utm_campaign: url.searchParams.get('utm_campaign') || undefined,
      },
    });
    void fetch(`https://${config.region}.i.posthog.com/i/v0/e/`, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, headers: { 'Content-Type': 'application/json' }, body,
    }).catch(() => {});
  } catch { /* Blocked storage or networking must never break a lesson. */ }
}
