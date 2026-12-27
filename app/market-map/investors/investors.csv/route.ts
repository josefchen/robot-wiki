import { csvResponse } from '@/lib/csv';
import { buildInvestorsCsv } from '@/lib/investors-export';

export const dynamic = 'force-static';

export function GET() {
  return csvResponse(buildInvestorsCsv());
}
