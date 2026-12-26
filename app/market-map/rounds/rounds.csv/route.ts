import { csvResponse } from '@/lib/csv';
import { buildRoundsCsv } from '@/lib/market-exports';

export const dynamic = 'force-static';

export function GET() {
  return csvResponse(buildRoundsCsv());
}
