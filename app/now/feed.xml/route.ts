import { buildDevelopmentsFeed } from '@/lib/development-exports';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildDevelopmentsFeed(), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
