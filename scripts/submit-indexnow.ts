/**
 * Submit the sitemap pages that changed in the last seven days to IndexNow,
 * by the dates in data/content-dates.json. Production deploys run this after
 * the host is serving the new files (GitHub deployment_status). Local and
 * preview builds do not submit.
 *
 *   node scripts/submit-indexnow.ts [--dry-run]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  INDEXNOW_ENDPOINT, INDEXNOW_KEY_LOCATION, indexNowPayload, recentPages, sitemapLocs,
  type ContentDates,
} from '../lib/indexnow.ts';
import { SITE_URL } from '../lib/site.ts';

const dryRun = process.argv.includes('--dry-run');

const sitemapResponse = await fetch(`${SITE_URL}/sitemap.xml`, {
  redirect: 'error',
  signal: AbortSignal.timeout(20_000),
});
if (!sitemapResponse.ok) {
  console.error(`indexnow: sitemap HTTP ${sitemapResponse.status}`);
  process.exit(1);
}

const sitemap = await sitemapResponse.text();
if (sitemapLocs(sitemap).length === 0) {
  console.error('indexnow: sitemap listed no URLs');
  process.exit(1);
}
const dates = JSON.parse(
  readFileSync(join(import.meta.dirname, '../data/content-dates.json'), 'utf8'),
) as ContentDates;
const urls = recentPages(sitemap, dates, new Date());
if (urls.length === 0) {
  console.log('indexnow: no page changed in the last seven days, so nothing is submitted');
  process.exit(0);
}

const payload = indexNowPayload(urls);
if (dryRun) {
  console.log(`indexnow: dry-run ${payload.urlList.length} URLs via ${payload.keyLocation}`);
  process.exit(0);
}

const keyResponse = await fetch(INDEXNOW_KEY_LOCATION, {
  method: 'HEAD',
  redirect: 'error',
  signal: AbortSignal.timeout(10_000),
});
if (!keyResponse.ok) {
  console.error(`indexnow: key file HTTP ${keyResponse.status} at ${INDEXNOW_KEY_LOCATION}`);
  process.exit(1);
}

const submitted = await fetch(INDEXNOW_ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});
if (submitted.status !== 200 && submitted.status !== 202) {
  console.error(`indexnow: submit HTTP ${submitted.status}`);
  process.exit(1);
}
console.log(`indexnow: ${submitted.status} for ${payload.urlList.length} URLs`);
