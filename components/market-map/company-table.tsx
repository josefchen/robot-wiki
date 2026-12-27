'use client';

import { useId } from 'react';
import type { Company, StatedField } from '@/data/schemas/company.ts';
import { IntentLink } from '@/components/ui/intent-link';
import { TableScroll } from '@/components/ui/table-scroll';
import { PHONE_END, PHONE_LINE } from '@/components/ui/phone-rows';
import { RowsFold } from '@/components/ui/rows-fold';
import { companyFigure } from '@/lib/company-figures';
import { countryName } from '@/lib/country-name';
import {
  absentFigure,
  companyStatusLabel,
  companyWork,
  formatShortDate,
  formatSubSegment,
  SEGMENT_LABELS,
  type TableSort,
  type TableSortKey,
} from '@/lib/market-map';
import { cx } from '@/lib/utils';
import { SHEET_ID } from './company-sheet';

type CompanyTableProps = {
  /** The companies in view, already in the table's order. */
  companies: readonly Company[];
  sort: TableSort;
  /** The company whose details are open (the #company-<id> in the URL). */
  selectedId: string | null;
  profileHrefs: Readonly<Record<string, string>>;
  /** Market-map ids of the companies /market-map/public/ gives today's market value for. */
  listed: ReadonlySet<string>;
  onSort: (sort: TableSort) => void;
  onSelect: (id: string, trigger: HTMLElement) => void;
};

type Head = { label: string; sort?: TableSortKey; numeric?: boolean };

const HEADS: readonly Head[] = [
  { label: 'Company', sort: 'name' },
  { label: 'Based in', sort: 'place' },
  { label: 'What it does' },
  { label: 'Customers, pilots and plans' },
  { label: 'Latest round', sort: 'round' },
  { label: 'Amount', sort: 'amount', numeric: true },
  { label: 'Valuation', sort: 'valuation', numeric: true },
  { label: 'Led by' },
];

/** The orders a phone offers, where most of the heads that sort are out of sight. */
const PHONE_SORTS: ReadonlyArray<{ value: TableSortKey; label: string }> = [
  { value: 'name', label: 'Name, A to Z' },
  { value: 'round', label: 'Newest round' },
  { value: 'amount', label: 'Largest round' },
  { value: 'valuation', label: 'Highest valuation' },
  { value: 'place', label: 'Country, A to Z' },
];

/** The phone list's value for an order that runs the other way. */
const REVERSED = 'reversed';

/** Names and places start at A; dates start at the newest and money at the most. */
const startsDescending = (key: TableSortKey) => key !== 'name' && key !== 'place';

const SECOND_LINE = 'mt-0.5 block text-[13px] leading-5 text-text-dim';
/** On a phone a value takes one line with its name before it. */
const LABELED = cx('max-sm:flex max-sm:justify-between max-sm:gap-x-3', PHONE_LINE);

function Unknown({ children }: { children: string }) {
  return <span className="whitespace-nowrap text-text-dim">{children}</span>;
}

/** A figure in mono, or why there is none in the page's own face. */
function Money({ company, field }: { company: Company; field: StatedField }) {
  const figure = companyFigure(company, field);
  return figure ? (
    <span className="font-mono tabular-nums">{figure.text}</span>
  ) : (
    <Unknown>{absentFigure(company, field)}</Unknown>
  );
}

/** The type of the latest round. A dated round of no stated type still happened, so it says which part is missing. */
function RoundType({ company }: { company: Company }) {
  const round = company.latestRound;
  if (round?.type) return <span>{round.type}</span>;
  const missing = absentFigure(company, 'round.type');
  return <Unknown>{round?.date ? `Type ${missing}` : missing}</Unknown>;
}

/**
 * The companies in view as rows to read across, put in order and compare:
 * what each does, where its robots are or are promised, its latest round, and
 * who led it. A phone leaves out a valuation and a lead that nobody states. The page's HTML holds
 * every row. A company's name opens the same details as its tile on the map;
 * a round whose record carries a caveat says so beside its date, and the
 * details give it in full.
 */
export function CompanyTable({
  companies,
  sort,
  selectedId,
  profileHrefs,
  listed,
  onSort,
  onSelect,
}: CompanyTableProps) {
  const captionId = useId();
  const phoneSortId = useId();
  const reversed =
    sort.descending === startsDescending(sort.key) ? undefined : PHONE_SORTS.find(({ value }) => value === sort.key);

  return (
    <div>
      <div className="mb-4 flex items-center gap-3 font-sans text-[14px] sm:hidden">
        <label htmlFor={phoneSortId} className="text-text-dim">
          Sort by
        </label>
        <select
          id={phoneSortId}
          data-brand-control-id="control:input"
          value={reversed ? REVERSED : sort.key}
          onChange={(event) => {
            if (event.target.value === REVERSED) return;
            const key = event.target.value as TableSortKey;
            onSort({ key, descending: startsDescending(key) });
          }}
          className="h-11 min-w-0 flex-1 cursor-pointer border-0 border-b border-text-dim bg-transparent px-0 text-text"
        >
          {PHONE_SORTS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          {/* A shared link can carry the opposite order, which the list above does not offer. */}
          {reversed ? <option value={REVERSED}>{`${reversed.label}, reversed`}</option> : null}
        </select>
      </div>

      <p className="mb-3 font-sans text-[14px] leading-6 text-text-dim">
        Open a company&apos;s name for its full record and sources.
      </p>

      <TableScroll labelledBy={captionId} className="relative [container-type:inline-size]">
        <table data-company-table="" data-row-rules="" data-phone-rows="" className="booktabs min-w-[70rem]">
          <caption id={captionId} data-table-note="">
            <span className="sticky left-0 block max-w-[100cqw]">
              Customers, pilots and plans are as the company or its sources report them; many do not say whether the
              customer pays. An amount in another currency stays in that currency.
            </span>
          </caption>
          <thead>
            <tr>
              {HEADS.map((head, index) => {
                const on = head.sort === sort.key;
                return (
                  <th
                    key={head.label}
                    scope="col"
                    data-phone-head={index < 2 ? '' : undefined}
                    aria-sort={on ? (sort.descending ? 'descending' : 'ascending') : undefined}
                    className={cx('font-sans text-[13px]', head.numeric ? 'text-right' : 'text-left', index === 1 && PHONE_END)}
                  >
                    {head.sort ? (
                      <button
                        type="button"
                        data-brand-control-id="control:secondary-action"
                        onClick={() =>
                          onSort({
                            key: head.sort!,
                            descending: on ? !sort.descending : startsDescending(head.sort!),
                          })
                        }
                        className="-my-1 inline-flex cursor-pointer items-center gap-1 py-1 text-[length:inherit] whitespace-nowrap [text-align:inherit] decoration-1 underline-offset-[3px] hover:underline"
                      >
                        {head.label}
                        {/* The space stays when the column is not the sorted one, so no head moves. */}
                        <span aria-hidden="true" className="inline-block w-2 text-xs">
                          {on ? (sort.descending ? '↓' : '↑') : null}
                        </span>
                      </button>
                    ) : (
                      <span className="whitespace-nowrap">{head.label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <RowsFold
            id="company-rows"
            noun="companies"
            columns={HEADS.length}
            rows={companies.map((company) => (
              <CompanyRow
                key={company.id}
                company={company}
                selected={company.id === selectedId}
                profileHref={profileHrefs[company.id]}
                listed={listed.has(company.id)}
                onSelect={onSelect}
              />
            ))}
          />
        </table>
      </TableScroll>
    </div>
  );
}

function CompanyRow({
  company,
  selected,
  profileHref,
  listed,
  onSelect,
}: {
  company: Company;
  selected: boolean;
  profileHref: string | undefined;
  listed: boolean;
  onSelect: (id: string, trigger: HTMLElement) => void;
}) {
  const round = company.latestRound;
  const status = companyStatusLabel(company);
  const leads = round?.leadInvestors ?? [];
  const [use, ...rest] = company.deployments;
  const others = rest.length;
  return (
    <tr id={`company-${company.id}`} data-company-row={company.id} className="scroll-mt-28">
      <th
        scope="row"
        data-company-id={company.id}
        className={cx('text-left font-sans font-normal text-text lg:w-[10.5rem]', selected && 'font-semibold')}
      >
        <button
          type="button"
          data-brand-control-id="control:selection"
          aria-haspopup="dialog"
          aria-expanded={selected}
          aria-controls={selected ? SHEET_ID : undefined}
          onClick={(event) => onSelect(company.id, event.currentTarget)}
          className="ink-link cursor-pointer text-left font-medium"
        >
          {company.name}
        </button>
        <span className={cx(SECOND_LINE, 'font-normal')}>
          {company.subSegment ? formatSubSegment(company.subSegment) : SEGMENT_LABELS[company.segment]}
        </span>
        {profileHref ? (
          <a
            data-brand-control-id="control:link-focus"
            href={profileHref}
            aria-label={`${company.name} profile`}
            className="ink-link mt-0.5 inline-block text-[13px] leading-5 font-normal"
          >
            Profile
          </a>
        ) : null}
      </th>
      <td className={cx('text-text', PHONE_END)}>
        {company.hq.city ?? countryName(company.hq.country)}
        {company.hq.city ? <span className={SECOND_LINE}>{countryName(company.hq.country)}</span> : null}
      </td>
      <td className="text-text max-sm:col-span-full lg:w-[15rem]">{companyWork(company.description)}</td>
      <td
        data-field-label={use ? 'In use or planned:' : undefined}
        className={cx('text-text lg:w-[15rem]', PHONE_LINE, !use && 'max-sm:hidden')}
      >
        {use ?? <Unknown>{absentFigure(company, 'deployments')}</Unknown>}
        {others > 0 ? <span className={cx(SECOND_LINE, 'max-sm:inline')}> {others} more in the record</span> : null}
      </td>
      <td data-field-label="Latest round" className={cx('text-text', LABELED)}>
        <span className="max-sm:text-right">
          <RoundType company={company} />
          {round?.closed === false ? <span className={SECOND_LINE}>not closed yet</span> : null}
          {round?.date || round?.caveat ? (
            <span className={cx(SECOND_LINE, 'whitespace-nowrap max-sm:whitespace-normal')}>
              {round.date ? formatShortDate(round.date) : null}
              {round.caveat ? (
                <>
                  {round.date ? <span className="sm:hidden">, </span> : null}
                  <button
                    type="button"
                    data-brand-control-id="control:selection"
                    aria-haspopup="dialog"
                    aria-label={`${company.name}: see the caveat on its latest round`}
                    onClick={(event) => onSelect(company.id, event.currentTarget)}
                    className="ink-link block cursor-pointer text-left max-sm:inline"
                  >
                    see its caveat
                  </button>
                </>
              ) : null}
            </span>
          ) : null}
          {status === 'Private' || status === round?.type ? null : <span className={SECOND_LINE}>{status}</span>}
        </span>
      </td>
      <td data-field-label="Amount" className={cx('text-right text-text', LABELED)}>
        <Money company={company} field="round.amountUsd" />
      </td>
      <td
        data-field-label="Valuation"
        className={cx('text-right text-text', LABELED, !companyFigure(company, 'round.valuationUsd') && !listed && 'max-sm:hidden')}
      >
        <span>
          <Money company={company} field="round.valuationUsd" />
          {listed ? (
            <IntentLink
              data-brand-control-id="control:link-focus"
              href="/market-map/public/#listed-companies"
              aria-label={`${company.name}: market value`}
              className="ink-link mt-0.5 block text-[13px] leading-5 whitespace-nowrap"
            >
              Market value
            </IntentLink>
          ) : null}
        </span>
      </td>
      <td
        data-field-label="Led by"
        className={cx('text-text lg:w-[9rem]', LABELED, leads.length === 0 && 'max-sm:hidden')}
      >
        <span className="max-sm:text-right">
          {leads.length > 0 ? leads.join(', ') : <Unknown>{absentFigure(company, 'round.leadInvestors')}</Unknown>}
        </span>
      </td>
    </tr>
  );
}
