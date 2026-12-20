import { capturePostHog, type PostHogConfig } from './posthog';
import { SITE_URL } from './site';

export const MEASUREMENT_ID = 'G-N5TSE5MD12';
export const PREFERENCE_KEY = 'robot-wiki:analytics:v1';
export type Preference = 'allow' | 'decline';
export const ACTIONS = [
  'source_open', 'figure_used', 'news_to_guide', 'section_copied', 'result_copied',
  'references_requested', 'developments_requested', 'call_log_requested', 'worksheet_requested',
  'search_result_open', 'search_source_open', 'search_no_results', 'search_error',
] as const;
export type ReaderAction = typeof ACTIONS[number];

// Only editorial campaign codes may leave the page. Never copy an arbitrary
// query string, search phrase, link target, fragment, form value or referrer path.
const CAMPAIGNS = {
  utm_source: ['x', 'linkedin', 'github', 'newsletter', 'hackernews', 'reddit', 'classroom'],
  utm_medium: ['social', 'email', 'referral', 'community'],
  utm_campaign: ['payback', 'second-site', 'six-easy-tasks', 'operator-queue', 'research', 'references'],
};

export function pageContext(url: string, title: string, referrer: string) {
  const current = new URL(url);
  const page = new URL(SITE_URL);
  page.pathname = current.pathname;
  for (const [key, allowed] of Object.entries(CAMPAIGNS)) {
    const value = current.searchParams.get(key);
    if (value && allowed.includes(value)) page.searchParams.set(key, value);
  }
  let source = '';
  try {
    const from = new URL(referrer);
    if (['http:', 'https:'].includes(from.protocol)) source = from.origin + '/';
  } catch { /* No referrer on a direct visit. */ }
  return {
    page_location: page.href,
    page_title: current.pathname.replace(/\/$/, '') === '/search' ? 'Search | Robot Wiki' : title,
    page_referrer: source,
  };
}

export function readerAction(name: ReaderAction) {
  window.dispatchEvent(new CustomEvent('wiki:action', { detail: name }));
}

export function linkAction(link: HTMLAnchorElement): ReaderAction | undefined {
  const href = link.getAttribute('href');
  if (link.hasAttribute('data-download-references')) return 'references_requested';
  if (href === '/now/developments.csv') return 'developments_requested';
  if (href === '/examples/operator-queue.csv') return 'call_log_requested';
  if (href === '/examples/compare-sites.xlsx') return 'worksheet_requested';
  if (link.closest('#what-changed [data-now-row]') && href?.startsWith('/') && !href.startsWith('//')) {
    return 'news_to_guide';
  }
  if (href?.startsWith('https://') && link.closest('[data-reference-id], [data-now-row], [data-article-body]')) {
    return 'source_open';
  }
  return undefined;
}

// A native navigation can unload the analytics frame before a batched
// click is sent. Consume this marker once on arrival. It lasts at most
// 30 seconds and never contains the search text, query string or fragment.
const ARRIVAL = 'robot-wiki:arrival';
export function markArrival(action: ReaderAction, link: HTMLAnchorElement) {
  if (link.origin !== location.origin || link.target || link.pathname === location.pathname) return false;
  try {
    sessionStorage.setItem(ARRIVAL, JSON.stringify({ action, to: link.pathname, at: Date.now() }));
    return true;
  } catch { return false; }
}

export function arrival() {
  try {
    const raw = sessionStorage.getItem(ARRIVAL);
    if (!raw) return;
    sessionStorage.removeItem(ARRIVAL);
    const { action, to, at } = JSON.parse(raw);
    if (to === location.pathname && Date.now() - at < 30_000 &&
        (action === 'news_to_guide' || action === 'search_result_open')) return action;
  } catch { /* A denied storage permission must never block navigation. */ }
}

export function clearGoogleCookies() {
  try { sessionStorage.removeItem(ARRIVAL); } catch { /* Storage disabled. */ }
  for (const name of ['_ga', '_ga_' + MEASUREMENT_ID.slice(2)]) {
    document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
  }
}

type TagWindow = Window & { dataLayer?: IArguments[]; [key: `ga-disable-${string}`]: boolean };
type Tag = (...args: unknown[]) => void;
const AD_CONSENT = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };

/**
 * The stream has Enhanced Measurement enabled. Overriding page_location
 * alone still lets it extract ?q= from the host page as view_search_results.
 * Keep the tag in a blank same-origin document with no forms, history changes,
 * or search string. Only the explicit messages below enter its data layer.
 */
export function startMeasurement(posthog?: PostHogConfig | null) {
  const frame = document.createElement('iframe');
  frame.title = 'Google Analytics';
  frame.src = '/analytics.htm';
  frame.referrerPolicy = 'no-referrer';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.className = 'pointer-events-none fixed bottom-0 left-0 h-px w-px border-0 opacity-0';
  let send: Tag | undefined;
  let active = true;
  let current: ReturnType<typeof pageContext> | undefined;
  let path: string | undefined;
  const pending: unknown[][] = [];
  function enqueue(...args: unknown[]) {
    if (!active) return;
    if (send) send(...args);
    else pending.push(args);
  }
  function record(name: ReaderAction | 'page_view') {
    if (!active || !current) return;
    enqueue('event', name, current);
    if (posthog) capturePostHog(posthog, name === 'page_view' ? '$pageview' : name, current);
  }
  frame.onload = () => {
    const target = frame.contentWindow as TagWindow | null;
    if (!active || !target || !frame.contentDocument || send) return;
    target.dataLayer = [];
    // gtag distinguishes an Arguments command from an Array in its queue.
    // eslint-disable-next-line prefer-rest-params
    send = function () { target.dataLayer?.push(arguments); };
    send('consent', 'default', { ...AD_CONSENT, analytics_storage: 'granted' });
    send('js', new Date());
    send('config', MEASUREMENT_ID, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: 'none', cookie_expires: 90 * 86400, cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure',
    });
    for (const args of pending.splice(0)) send(...args);
    const script = target.document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    target.document.head.appendChild(script);
  };
  document.body.appendChild(frame);

  return {
    view() {
      if (!active || path === location.pathname) return;
      path = location.pathname;
      const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      const published = new URL(canonical?.href || '/404/', SITE_URL);
      published.search = location.search;
      const next = pageContext(published.href, document.title, document.referrer);
      if (current) next.page_referrer = current.page_location.split('?')[0];
      current = next;
      enqueue('set', current);
      record('page_view');
      const action = arrival();
      if (action) record(action);
    },
    action(name: ReaderAction) {
      if (ACTIONS.includes(name)) record(name);
    },
    stop() {
      active = false;
      frame.onload = null;
      pending.length = 0;
      const target = frame.contentWindow as TagWindow | null;
      if (target && frame.contentDocument) target[`ga-disable-${MEASUREMENT_ID}`] = true;
      frame.remove();
    },
  };
}
