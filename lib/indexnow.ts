import { SITE_URL } from './site.ts';

/**
 * IndexNow key already published at /{key}.txt (and kept in the private
 * ops repo). The key is public by design: hosts must serve it as a file.
 */
export const INDEXNOW_KEY = '66d6e06d84c9e2f4a14f86c5d98e89cb';

/** Older key file left in public/ so a prior Bing registration still verifies. */
export const INDEXNOW_LEGACY_KEY = '059f570d180ac73f4e476f96cd9ba008';

export const INDEXNOW_KEY_PATH = `/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}${INDEXNOW_KEY_PATH}`;
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

export function indexNowHost(siteUrl: string = SITE_URL): string {
  return new URL(siteUrl).host;
}

/** loc values from a urlset, in document order, skipping empties. */
export function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);
}

/** The shape of data/content-dates.json. */
export type ContentDates = Record<'articles' | 'routes', Record<string, { modified: string }>>;

/** A page stays on the list this long after it changes. */
const RECENT_DAYS = 7;

/**
 * The sitemap pages that changed in the last seven days, plus any page
 * without a date, since nothing says it is old. The Markdown copies of the
 * articles are not in the sitemap: a search engine should show the page.
 */
export function recentPages(sitemapXml: string, dates: ContentDates, now: Date): string[] {
  const oldest = now.getTime() - RECENT_DAYS * 24 * 60 * 60 * 1000;
  return sitemapLocs(sitemapXml).filter((url) => {
    const path = new URL(url).pathname;
    const modified = (dates.articles[path.slice(1, -1)] ?? dates.routes[path])?.modified;
    return !modified || Date.parse(modified) >= oldest;
  });
}

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

export function indexNowPayload(
  urls: readonly string[],
  siteUrl: string = SITE_URL,
): IndexNowPayload {
  return {
    host: indexNowHost(siteUrl),
    key: INDEXNOW_KEY,
    keyLocation: `${siteUrl}${INDEXNOW_KEY_PATH}`,
    urlList: [...urls],
  };
}

/** Production deploys submit; preview and local builds do not. */
export function shouldSubmitIndexNow(environment: string | undefined): boolean {
  return environment === 'production';
}
