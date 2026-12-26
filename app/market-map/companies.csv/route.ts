import { csvResponse } from '@/lib/csv';
import { buildCompaniesCsv } from '@/lib/market-exports';

export const dynamic = 'force-static';

export function GET() {
  return csvResponse(buildCompaniesCsv());
}
