import { buildWeeklyFeed } from '@/lib/weekly-feed';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildWeeklyFeed(), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
