import type { MetadataRoute } from 'next';
import { AI_ANSWER_CRAWLERS } from '@/lib/ai-crawlers';
import { ALLOW_INDEXING, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    // ALLOW_INDEXING in lib/site.ts is the single switch; true since the
    // go-public decision of 2026-08-16, so robots.txt permits crawling and
    // keeps the sitemap pointer on the apex origin. Named answer-engine
    // crawlers repeat Allow so a later User-agent: * change cannot silently
    // drop them.
    rules: ALLOW_INDEXING
      ? [
          { userAgent: '*', allow: '/' },
          ...AI_ANSWER_CRAWLERS.map((userAgent) => ({ userAgent, allow: '/' })),
        ]
      : { userAgent: '*', disallow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: new URL(SITE_URL).host,
  };
}
