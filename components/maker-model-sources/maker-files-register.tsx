import { Fragment, type ReactNode } from 'react';
import { TableScroll } from '@/components/ui/table-scroll';
import { UR3E_STEP, type MakerModelSource } from '@/data/maker-model-sources';
import { ENABLE_ANALYTICS } from '@/lib/site';
import { TrackedUr3eStepLink } from './tracked-ur3e-step-link';
import { formatShortDate } from '@/lib/market-map';
import {
  hostedLink,
  licenceLink,
  pagesReadLinks,
  registerShortCommit,
  registerTableHeading,
  repositoryLink,
  type RegisterLink,
  type RegisterTable,
} from '@/lib/robots-in-3d-page';
import { cx } from '@/lib/utils';

const HEAD = 'text-left text-sm font-semibold';
const DIM = 'text-sm leading-normal text-text-dim';
const WRAP = '[overflow-wrap:anywhere]';
const SUBHEAD = 'mt-12 font-sans text-[16px] font-semibold leading-6 text-text';
/**
 * In a narrow reading column each table shows two columns. The maker and formats move to
 * lines in the robots cell, an official row's licence under its repository,
 * the checked date under the page read, and a restricted row's licence and
 * clause or a no-licence row's note to a full-width row directly below, so
 * every table fits its frame and each value stays with its maker.
 */
const WIDE_ONLY = 'hidden lg:table-cell';
const COMPACT_ONLY = 'lg:hidden';
/** The first and last cells a compact table shows keep the table's edge padding. */
const COMPACT_FIRST = 'max-lg:pl-1!';
const COMPACT_LAST = 'max-lg:pr-1!';

/** An address or repository name, breakable after each slash, underscore and dot. */
function Breakable({ text }: { text: string }) {
  const parts = text.split(/(?<=[/_.])/);
  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < parts.length - 1 ? <wbr /> : null}
        </span>
      ))}
    </>
  );
}

// The server enables anonymous measurement only for the production build.
export const Ur3eStepLink = ENABLE_ANALYTICS ? TrackedUr3eStepLink : 'a';

function Link({ link, className, breakable }: { link: RegisterLink; className?: string; breakable?: boolean }) {
  const external = link.href.startsWith('http');
  const Anchor = link.href === UR3E_STEP.download ? Ur3eStepLink : 'a';
  return (
    <Anchor
      href={link.href}
      data-brand-control-id="control:link-focus"
      className={cx('ink-link', WRAP, className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {breakable ? <Breakable text={link.text} /> : link.text}
    </Anchor>
  );
}

function DateText({ iso }: { iso: string }) {
  return (
    <time dateTime={iso} className="whitespace-nowrap">
      {formatShortDate(iso)}
    </time>
  );
}

function Robots({ row, formats }: { row: MakerModelSource; formats: boolean }) {
  const hosted = hostedLink(row);
  return (
    <>
      <span data-phone-maker="" data-phone-only="" className={cx('mb-1 block font-semibold', COMPACT_ONLY)}>
        {row.maker}
      </span>
      {row.robots.map((name, index) => (
        <Fragment key={index}>
          {index > 0 ? ', ' : null}
          {/* A one-word model name such as G1-D or UR10g-1750 never breaks at its hyphen. */}
          <span className={/\s/.test(name) ? undefined : 'whitespace-nowrap'}>{name}</span>
        </Fragment>
      ))}
      {formats ? (
        <span data-phone-only="" className={cx(DIM, 'mt-1 block', COMPACT_ONLY)}>
          {row.formats.join(', ')}
        </span>
      ) : null}
      {hosted ? (
        <span className={cx(DIM, 'mt-1 block')}>
          Drawn above: <Link link={hosted} />
        </span>
      ) : null}
    </>
  );
}

function Repository({ row, licence }: { row: MakerModelSource; licence: boolean }) {
  const link = repositoryLink(row);
  if (!link) return null;
  const commit = registerShortCommit(row);
  const licenceTo = licence ? licenceLink(row) : null;
  return (
    <>
      <Link link={link} breakable={Boolean(row.commit)} />
      <span className={cx(DIM, 'mt-1 block')}>
        {commit && row.commit ? (
          <>
            <code>{commit}</code>, <DateText iso={row.commit.date} />
          </>
        ) : (
          <>Checked <DateText iso={row.checked} /></>
        )}
      </span>
      {licenceTo ? (
        <span data-phone-only="" className={cx('mt-2 block', COMPACT_ONLY)}>
          <Link link={licenceTo} />
        </span>
      ) : null}
    </>
  );
}

type Column = {
  key: string;
  header: ReactNode;
  className?: string;
  cell: (row: MakerModelSource) => ReactNode;
};

const maker: Column = { key: 'maker', header: 'Maker', className: cx(WIDE_ONLY, 'w-[8rem]'), cell: (row) => row.maker };
const robotsHeader = (
  <>
    <span className={COMPACT_ONLY}>Maker and models</span>
    <span className="hidden lg:inline">Robots</span>
  </>
);
/** The robots cell, with the formats on a line of their own in a compact table when the table lists them. */
const robots = (formats: boolean): Column => ({
  key: 'robots',
  header: robotsHeader,
  className: cx(COMPACT_FIRST, 'min-w-0 sm:min-w-[8rem] lg:min-w-[10rem]'),
  cell: (row) => <Robots row={row} formats={formats} />,
});
const formats: Column = {
  key: 'formats',
  header: 'Formats',
  className: cx(WIDE_ONLY, 'whitespace-nowrap'),
  cell: (row) => row.formats.join(', '),
};
/** The repository is the last column a compact table shows; `licence` adds the licence under it there. */
const repository = (licence: boolean): Column => ({
  key: 'repository',
  header: licence ? (
    <>
      <span className={COMPACT_ONLY}>Source and licence</span>
      <span className="hidden lg:inline">Source</span>
    </>
  ) : 'Source',
  className: cx(COMPACT_LAST, 'min-w-0 sm:min-w-[9rem] lg:min-w-[10rem]'),
  cell: (row) => <Repository row={row} licence={licence} />,
});
const licence: Column = {
  key: 'licence',
  header: 'Licence',
  className: cx(WIDE_ONLY, 'min-w-[8rem]'),
  cell: (row) => {
    const link = licenceLink(row);
    return link ? <Link link={link} /> : null;
  },
};
const Clause = ({ row }: { row: MakerModelSource }) => <>“{row.clause}”</>;
const clause: Column = {
  key: 'clause',
  header: 'Limiting clause',
  className: cx(WIDE_ONLY, 'min-w-[15rem]'),
  cell: (row) => <Clause row={row} />,
};
const Note = ({ row }: { row: MakerModelSource }) => <>{row.note}</>;
const note: Column = {
  key: 'note',
  header: 'What was read',
  className: cx(WIDE_ONLY, 'min-w-[16rem]'),
  cell: (row) => <Note row={row} />,
};
const pageRead: Column = {
  key: 'page',
  header: 'Page read',
  className: cx(COMPACT_LAST, 'min-w-[9rem] lg:min-w-[12rem]'),
  cell: (row) => (
    <>
      {pagesReadLinks(row).map((link) => (
        <span key={link.href} className="block">
          <Link link={link} />
        </span>
      ))}
      <span data-phone-only="" className={cx(DIM, 'mt-1 block', COMPACT_ONLY)}>
        Checked <DateText iso={row.checked} />
      </span>
    </>
  ),
};
const checked: Column = {
  key: 'checked',
  header: 'Checked',
  className: cx(WIDE_ONLY, 'whitespace-nowrap'),
  cell: (row) => <DateText iso={row.checked} />,
};

type TableLayout = {
  columns: Column[];
  /** What a narrow column shows the full width of the table, directly under the row. */
  compactDetail?: (row: MakerModelSource) => ReactNode;
};

const LAYOUTS: Record<RegisterTable['status'], TableLayout> = {
  official: { columns: [maker, robots(true), formats, repository(true), licence] },
  restricted: {
    columns: [maker, robots(true), formats, repository(false), licence, clause],
    compactDetail: (row) => {
      const link = licenceLink(row);
      return (
        <>
          {link ? <Link link={link} /> : null}
          <span className="mt-1 block">
            <Clause row={row} />
          </span>
        </>
      );
    },
  },
  'no-licence': { columns: [maker, robots(false), repository(false), note], compactDetail: (row) => <Note row={row} /> },
  'none-found': { columns: [maker, robots(false), pageRead, checked] },
};

/** A row's hidden columns, the full width of the table, in the compact layout. */
function CompactDetailRow({ row, span, children }: { row: MakerModelSource; span: number; children: ReactNode }) {
  return (
    <tr data-phone-only="" data-register-detail={row.id} className={COMPACT_ONLY}>
      <td colSpan={span} className={cx('text-base pt-0!', COMPACT_FIRST, COMPACT_LAST)}>
        {children}
      </td>
    </tr>
  );
}

/** One status's rows as a booktabs table in its own scroll region, under a heading with its count. */
function RegisterStatusTable({ table }: { table: RegisterTable }) {
  const { columns, compactDetail } = LAYOUTS[table.status];
  return (
    <div data-register-table={table.status}>
      <h3 id={table.id} className={SUBHEAD}>
        {registerTableHeading(table)}
      </h3>
      <TableScroll labelledBy={table.id} className="relative mt-4">
        <table className="booktabs min-w-full" aria-labelledby={table.id}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={cx(HEAD, column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <Fragment key={row.id}>
                <tr data-register-row={row.id}>
                  {columns.map((column) => (
                    <td key={column.key} className={cx('text-base', column.className)}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
                {compactDetail ? (
                  <CompactDetailRow row={row} span={columns.length}>
                    {compactDetail(row)}
                  </CompactDetailRow>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  );
}

/** The register's four tables, in the order registerTables() gives them. */
export function MakerFilesRegister({ tables }: { tables: readonly RegisterTable[] }) {
  return (
    <>
      {tables.map((table) => (
        <RegisterStatusTable key={table.status} table={table} />
      ))}
    </>
  );
}
