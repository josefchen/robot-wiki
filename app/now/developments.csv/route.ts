import { csvResponse } from '@/lib/csv';
import { buildDevelopmentsCsv } from '@/lib/development-exports';

export const dynamic = 'force-static';

export function GET() {
  return csvResponse(buildDevelopmentsCsv());
}
