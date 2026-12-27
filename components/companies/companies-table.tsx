import { Figure, SecondLine, StaticTable, Unknown, isUnknown, type ColumnHead } from '@/components/public-companies/cells';
import { IntentLink } from '@/components/ui/intent-link';
import { PHONE_END, PHONE_SMALL } from '@/components/ui/phone-rows';
import type { CompanyRow } from '@/lib/companies-page';
import { cx } from '@/lib/utils';

/** One row per company page. Rows come from lib/companies-page.ts; no value is typed here. */

const COLUMNS: readonly ColumnHead[] = [
  { label: 'Company' },
  { label: 'Based in' },
  { label: 'What it does' },
  { label: 'Latest round' },
  { label: 'Amount', numeric: true },
  { label: 'Valuation', numeric: true },
];

const NUMBER_CELL = cx('text-right lg:w-[7rem] tabular-nums', PHONE_SMALL, PHONE_END);

/**
 * On a phone a record opens on the company and its city, then says what the
 * company does, then sets the round beside its two figures.
 */
export function CompaniesTable({ rows }: { rows: readonly CompanyRow[] }) {
  return (
    <StaticTable
      captionId="companies-table-caption"
      caption={
        <>
          Rounds, amounts and valuations come from the{' '}
          <IntentLink className="ink-link" data-brand-control-id="control:link-focus" href="/market-map/">
            market map
          </IntentLink>
          , which names the source of each figure and any caveat.
        </>
      }
      columns={COLUMNS}
      minWidth="min-w-[43rem]"
    >
      {rows.map((row) => (
        <tr key={row.id} data-company-row={row.id}>
          <th scope="row" className="text-left font-normal text-text lg:w-[12rem]">
            <IntentLink className="ink-link font-medium" data-brand-control-id="control:link-focus" href={row.href}>
              {row.name}
            </IntentLink>
            <SecondLine>{row.segment}</SecondLine>
          </th>
          <td className={cx('text-text lg:w-[9rem]', PHONE_END)}>
            {row.city ?? row.country}
            {row.city ? <SecondLine>{row.country}</SecondLine> : null}
          </td>
          <td className="text-text max-sm:col-span-full">{row.work}</td>
          <td data-field-label="Latest round" className={cx('text-text max-sm:row-span-2 lg:w-[10rem]', PHONE_SMALL)}>
            {isUnknown(row.round) ? (
              <Unknown>{row.round}</Unknown>
            ) : (
              <span className="max-sm:inline-block">{row.round}</span>
            )}
            {row.roundDate ? <SecondLine>{row.roundDate}</SecondLine> : null}
          </td>
          <td data-field-label="Amount" className={NUMBER_CELL}>
            <Figure>{row.amount}</Figure>
          </td>
          <td data-field-label="Valuation" className={NUMBER_CELL}>
            <Figure>{row.valuation}</Figure>
          </td>
        </tr>
      ))}
    </StaticTable>
  );
}
