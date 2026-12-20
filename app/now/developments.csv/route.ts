import { buildDevelopmentsCsv } from '@/lib/development-exports';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildDevelopmentsCsv(), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
    },
  });
}
