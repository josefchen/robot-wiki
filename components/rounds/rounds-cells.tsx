import { MarketTableMark } from '@/components/ui/market-table-mark';
import { Children, type ReactNode } from 'react';
import { NumberText } from '@/components/ui/number-text';
import { PHONE_END, PHONE_LAST_LINE, PHONE_MARK, PHONE_SMALL } from '@/components/ui/phone-rows';
import { RowsFold, type RowsFoldOptions } from '@/components/ui/rows-fold';
import { TableScroll } from '@/components/ui/table-scroll';
import type { SourceType } from '@/data/rounds';
import { amountText, placeText, sourceHost, type AmountText } from '@/lib/rounds-page';
import { cx } from '@/lib/utils';

/**
 * The cells and frame the rounds page's static tables share: booktabs rules,
 * mono dates and amounts, a second line in the dim 12 px step, and a source
 * link on every row. Server-rendered; nothing here holds state.
 */

export interface ColumnHead {
  label: string;
  numeric?: boolean;
}

const SECOND_LINE = 'mt-0.5 block font-sans text-[12px] leading-[1.45] text-text-dim';

/**
 * A static booktabs table in its own scroll frame, named by its caption. The
 * caption sits under the table (booktabs) and carries the table's note; its
 * text is pinned to the frame's visible width so it never scrolls away. On a
 * phone a table of more than two columns sets each row as a record
 * (components/ui/phone-rows.ts), so nothing scrolls sideways there.
 */
export function StaticTable({
  captionId,
  caption,
  columns,
  minWidth,
  className,
  phoneHeads = [0, 1],
  fold,
  children,
}: {
  captionId: string;
  caption: ReactNode;
  columns: readonly ColumnHead[];
  /** A Tailwind min-width class: the width under which the frame scrolls. */
  minWidth: string;
  className?: string;
  /** The two columns whose heads a phone keeps: the ones on a record's first line. */
  phoneHeads?: readonly [number, number];
  /** Puts the later rows behind the site's fold. */
  fold?: RowsFoldOptions;
  /** The rows. */
  children: ReactNode;
}) {
  const records = columns.length > 2;
  return (
    <TableScroll labelledBy={captionId} className={cx('[container-type:inline-size]', className)}>
      <table data-row-rules="" data-phone-rows={records ? '' : undefined} className={cx('booktabs', minWidth)}>
        {/* First in the DOM but drawn under the rows: kept out of scroll anchoring, or opening a fold pins the caption and throws the reader down past the new rows. */}
        <caption id={captionId} data-table-note="" className="[overflow-anchor:none]">
          <span className="sticky left-0 block max-w-[100cqw]">{caption}</span>
        </caption>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.label}
                scope="col"
                data-phone-head={records && phoneHeads.includes(index) ? '' : undefined}
                className={cx(
                  'font-sans text-[13px]',
                  column.numeric ? 'text-right' : 'text-left',
                  records && index === phoneHeads[1] && PHONE_END,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        {fold ? (
          <RowsFold {...fold} columns={columns.length} rows={Children.toArray(children)} />
        ) : (
          <tbody>{children}</tbody>
        )}
      </table>
    </TableScroll>
  );
}

/** A small label after a name: "reported", or a status that is not "closed". */
export function Mark({ children }: { children: string }) {
  return (
    <span data-mark={children} className={cx('ml-2 whitespace-nowrap font-sans text-[13px] text-text-dim', PHONE_MARK)}>
      {children}
    </span>
  );
}

export function SecondLine({ children }: { children: ReactNode }) {
  return <span className={SECOND_LINE}>{children}</span>;
}

export function DateCell({ children, className }: { children: string; className?: string }) {
  return <td className={cx('whitespace-nowrap font-sans text-[14px] tabular-nums text-text', className)}>{children}</td>;
}

/**
 * The first column of every event table: the date, then the company with its
 * marks, then where it is based. On a phone the figures sit beside its lines.
 */
export function EventCell({
  date,
  company,
  city,
  country,
  sourceType,
  status,
  logo = null,
}: {
  date: string;
  company: string;
  city: string;
  country: string;
  sourceType: SourceType;
  /** Shown in the data's own word when it is not "closed". */
  status?: string;
  logo?: string | null;
}) {
  return (
    <td className="w-[11rem] min-w-[9.5rem] text-text max-sm:row-span-3">
      <span className="flex items-center gap-2">
        <span data-date="" className="whitespace-nowrap font-sans text-[14px] leading-5 tabular-nums">{date}</span>
        <MarketTableMark id={logo} />
      </span>
      <span className="mt-1 block">
        {company}
        {status && status !== 'closed' ? <Mark>{status}</Mark> : null}
        {sourceType === 'reported' ? <Mark>reported</Mark> : null}
      </span>
      <SecondLine>{placeText(city, country)}</SecondLine>
    </td>
  );
}

function AmountLines({ text, wording }: { text: AmountText; wording?: string }) {
  if (wording) return <span className="font-sans text-text">{text.own}</span>;
  const unknown = text.own === 'not disclosed' || text.own === 'n/a';
  return (
    <>
      <span className={cx('whitespace-nowrap', unknown ? 'font-sans text-text-dim' : 'text-text')}>
        {unknown ? text.own : <NumberText>{text.own}</NumberText>}
      </span>
      {text.usd ? (
        <SecondLine>
          <NumberText>{text.usd}</NumberText>
        </SecondLine>
      ) : null}
    </>
  );
}

export function AmountCell({ event }: { event: Parameters<typeof amountText>[0] }) {
  return (
    <td data-amount="" className={cx('text-right tabular-nums', PHONE_END)}>
      <AmountLines text={amountText(event)} wording={event.amountWording} />
    </td>
  );
}

const UNKNOWN = new Set(['not disclosed', 'n/a', 'none named']);
const valueStyle = (value: string) => (UNKNOWN.has(value) ? 'whitespace-nowrap text-text-dim' : 'text-text');

/** Plain text, dim and unbroken when the data says the value is not known. */
export function TextCell({
  children,
  label,
  noun,
  className,
}: {
  children: string;
  /** The column's name, set before the value on a phone, where its head is gone. */
  label?: string;
  /** The same for a value that names itself, such as "Series A": only an unknown one needs it. */
  noun?: string;
  className?: string;
}) {
  return (
    <td
      data-field-label={label ?? (UNKNOWN.has(children) ? noun : undefined)}
      className={cx(valueStyle(children), className)}
    >
      {children}
    </td>
  );
}

/** A valuation. On a phone it is the last figure beside the company, its value kept whole where a line holds it. */
export function ValuationCell({ children, className }: { children: string; className?: string }) {
  return (
    <td data-field-label="Valuation" className={cx(valueStyle(children), PHONE_END, PHONE_SMALL, className)}>
      <span className="max-sm:inline-block">{children}</span>
    </td>
  );
}

export function SourceLink({ url, title }: { url: string; title: string }) {
  return (
    <a
      data-source-link=""
      data-brand-control-id="control:link-focus"
      href={url}
      title={title}
      target="_blank"
      rel="noopener"
      className="ink-link whitespace-nowrap"
    >
      {sourceHost(url)}
    </a>
  );
}

export function SourceCell({ url, title }: { url: string; title: string }) {
  return (
    <td className={cx(PHONE_LAST_LINE, 'max-sm:leading-6')}>
      <SourceLink url={url} title={title} />
    </td>
  );
}
