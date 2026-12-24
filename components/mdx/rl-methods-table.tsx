'use client';

import { Fold } from '@/components/ui/fold';
import { useId, type ReactNode } from 'react';
import { Badge, Table, type Column } from '@/components/ui';
import { RL_METHOD_ROWS, type RlMethodRow } from '@/lib/rl-method-rows';

export { RL_METHOD_ROWS };

/**
 * Eight RL fine-tuning rows; sourceIds and opennessNote bind each row to the
 * retained primary-source scope. Results use source-specific protocols.
 * Source publication type is not evidence of independent replication.
 * 'use client' is required because the Table columns carry render functions.
 */
type MethodRow = RlMethodRow;
type EvidenceClass = MethodRow['evidence'];

const ROWS = RL_METHOD_ROWS;

const EVIDENCE_BADGE: Record<EvidenceClass, ReactNode> = {
  'peer-reviewed': <Badge variant="ok">peer-reviewed</Badge>,
  preprint: <Badge>preprint</Badge>,
  'vendor-reported': <Badge variant="warn">vendor-reported</Badge>,
};

const COLUMNS: Column<MethodRow>[] = [
  {
    key: 'method', header: 'Method', sortable: true,
    render: row => <a data-brand-control-id="control:link-focus" href={`#ref-${row.sourceIds[0]}`}>{row.method}</a>,
  },
  { key: 'year', header: 'First report', sortable: true, numeric: true },
  { key: 'mechanism', header: 'Mechanism' },
  { key: 'result', header: 'Headline result' },
  {
    key: 'evidence',
    header: 'Evidence',
    sortable: true,
    render: row => (
      <div>
        {EVIDENCE_BADGE[row.evidence]}
        {row.publication && <a href={row.publication.url} data-brand-control-id="control:link-focus" className="mt-1 block">{row.publication.name}</a>}
      </div>
    ),
  },
  {
    key: 'opennessNote',
    header: 'Openness',
    render: (row) => (
      <div>
        <a href={row.release.url} data-brand-control-id="control:link-focus">{row.release.name}</a>
        <span className="mt-1 block text-sm text-text-dim">{row.opennessNote}</span>
      </div>
    ),
  },
];

const byFirstReport = [...ROWS].sort((a, b) => a.year - b.year);
const detailColumns = COLUMNS.filter(column => column.key !== 'method' && column.key !== 'year');

export function RlMethodsTable({ className }: { className?: string }) {
  const viewId = useId();
  return (
    <div className={className} data-article-interactive="RlMethodsTable">
      <input id={viewId} type="checkbox" className="peer mr-2 hidden accent-accent max-md:inline-block" data-brand-control-id="control:selection" />
      <label htmlFor={viewId} className="hidden min-h-10 cursor-pointer items-center font-sans text-sm max-md:inline-flex">Compare methods side by side</label>
      <div className="hidden peer-checked:block md:block">
        <Table
          caption="Eight training methods, with the study and files for each result."
          columns={COLUMNS}
          rows={ROWS}
          initialSort={{ key: 'year', direction: 'asc' }}
        />
      </div>
      <section aria-label="Results and releases by training method" className="hidden max-md:block peer-checked:hidden" data-pagefind-ignore>
        {byFirstReport.map(row => (
          <Fold
            key={row.method}
            className="my-2"
            label={<>{row.method} <span className="font-normal text-text-dim">· {row.year}</span></>}
          >
            <dl className="mb-2 mt-1 space-y-3">
              {detailColumns.map(column => (
                <div key={column.key}>
                  <dt className="font-sans text-sm font-semibold">{column.header}</dt>
                  <dd className="m-0 font-sans text-base leading-snug">
                    {column.render ? column.render(row) : String(row[column.key])}
                  </dd>
                </div>
              ))}
            </dl>
            <a href={`#ref-${row.sourceIds[0]}`} data-brand-control-id="control:link-focus">Read the {row.method} study</a>
          </Fold>
        ))}
      </section>
    </div>
  );
}
