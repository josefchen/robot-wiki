import type { Company } from '@/data/schemas/company.ts';
import { formatReportedUsd, statedShort, statedText } from '@/lib/company-figures';
import { tileFact, type TileFact } from '@/lib/market-map';

/**
 * The fact a map tile prints: lib/market-map.ts tileFact(), with the recorded
 * figure in full where it fits, and what a source states ("$1B+") where it
 * gives no exact dollar amount.
 */
export function marketTileFact(company: Company): TileFact {
  const fact = tileFact(company);
  const round = company.latestRound;
  const type = round?.type ? `, ${round.type}` : '';
  const stated = company.stated?.['round.amountUsd'];
  if (fact.kind === 'none' && stated) {
    return { kind: 'round', text: statedShort(stated), label: `latest round ${statedText(stated)}${type}` };
  }
  if (fact.kind !== 'round' || round?.amountUsd == null) return fact;

  const reported = formatReportedUsd(round.amountUsd);
  return {
    kind: 'round',
    // The narrow badge can abbreviate a long figure. Its accessible label keeps the full amount.
    text: reported.length <= 8 ? reported : `≈${fact.text}`,
    label: `latest round ${reported}${type}`,
  };
}
