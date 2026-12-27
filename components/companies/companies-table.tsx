import { SecondLine, StaticTable, Unknown, type ColumnHead } from '@/components/public-companies/cells';
import { IntentLink } from '@/components/ui/intent-link';
import { PHONE_END, PHONE_LINE } from '@/components/ui/phone-rows';
import type { CompanyRow } from '@/lib/companies-page';
import { cx } from '@/lib/utils';

/** One row per company page. Rows come from lib/companies-page.ts; no value is typed here. */

const COLUMNS: readonly ColumnHead[] = [
  { label: 'Company' },
  { label: 'Based in' },
  { label: 'What it does' },
  { label: 'Latest round' },
];

/**
 * On a phone a record opens on the company and its city, then says what the
 * company does, then sets the round and its date on one line.
 */
export function CompaniesTable({ rows }: { rows: readonly CompanyRow[] }) {
  return (
    <StaticTable
      captionId="companies-table-caption"
      caption={
        <>
          Rounds and dates come from the{' '}
          <IntentLink className="ink-link" data-brand-control-id="control:link-focus" href="/market-map/">
            market map
          </IntentLink>
          . Each profile gives the amount, the valuation, their sources and any caveat.
        </>
      }
      columns={COLUMNS}
      minWidth="min-w-[36rem]"
    >
      {rows.map((row) => (
        <tr key={row.id} data-company-row={row.id}>
          <th scope="row" className="text-left font-normal text-text md:whitespace-nowrap lg:w-[14rem]">
            <IntentLink className="ink-link font-medium" data-brand-control-id="control:link-focus" href={row.href}>
              {row.name}
            </IntentLink>
            <SecondLine>{row.segment}</SecondLine>
          </th>
          <td className={cx('text-text md:whitespace-nowrap lg:w-[11rem]', PHONE_END)}>
            {row.city ?? row.country}
            {row.city ? <SecondLine>{row.country}</SecondLine> : null}
          </td>
          <td className="text-text max-sm:col-span-full lg:pr-12">{row.work}</td>
          <td
            data-field-label="Latest round"
            className={cx(
              'text-text md:whitespace-nowrap lg:w-[11rem]',
              PHONE_LINE,
              'max-sm:flex max-sm:flex-wrap max-sm:items-baseline max-sm:gap-x-2',
            )}
          >
            {row.roundKnown ? <span>{row.round}</span> : <Unknown>{row.round}</Unknown>}
            {row.roundDate ? (
              <span className="max-sm:ml-auto">
                <SecondLine>{row.roundDate}</SecondLine>
              </span>
            ) : null}
          </td>
        </tr>
      ))}
    </StaticTable>
  );
}
