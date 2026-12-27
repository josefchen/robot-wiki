import type { MetadataRoute } from 'next';
import { DOMAINS, publishedModules } from '@/data/modules';
import { CHANGES_PATH, changesAreIndexable } from '@/lib/changes-page';
import { COMPANIES_PATH, COMPANY_BRIEF_PATHS } from '@/lib/company-pages';
import { articleDateModified, routeDateModified } from '@/lib/content-dates';
import { articleStructuredImagePaths } from '@/lib/og-cards';
import { SITE_URL } from '@/lib/site';
import { WEEKLY_EDITION_PATHS, WEEKLY_PATH } from '@/lib/weekly-paths';

export const dynamic = 'force-static';

/**
 * The indexable standalone routes. /search/ and /privacy/ are noindex, so
 * they stay out of the sitemap.
 */
export const SITEMAP_STANDALONE_PATHS = [
  '/now/',
  WEEKLY_PATH,
  ...WEEKLY_EDITION_PATHS,
  ...(changesAreIndexable() ? [CHANGES_PATH] : []),
  '/market-map/',
  '/market-map/public/',
  '/market-map/rounds/',
  '/market-map/investors/',
  '/playground/',
  COMPANIES_PATH,
  '/companies/unitree/',
  ...COMPANY_BRIEF_PATHS,
  '/how-robots-work/',
  '/glossary/',
  '/robots-in-3d/',
  '/credits/',
  '/editorial-policy/',
  '/about/',
  '/a-z/',
] as const;

// Every lastmod is a git date from data/content-dates.json: an article's is
// its dateModified, and any other route's is the latest change to its page
// source or the data it renders (ROUTE_SOURCES in lib/content-dates.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: routeDateModified('/') },
    ...DOMAINS.map((domain) => ({
      url: `${SITE_URL}/${domain}/`,
      lastModified: routeDateModified(`/${domain}/`),
    })),
    ...SITEMAP_STANDALONE_PATHS.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: routeDateModified(path),
    })),
    // Drafts never appear here.
    ...publishedModules().map((m) => ({
      url: `${SITE_URL}/${m.domain}/${m.slug}/`,
      lastModified: articleDateModified(m.domain, m.slug),
      images: articleStructuredImagePaths(m.domain, m.slug).map(
        (path) => `${SITE_URL}${path}`,
      ),
    })),
  ];
}
