import type { ReactNode } from 'react';
import { cx } from '@/lib/utils';

type ComparisonFieldProps = {
  label: string;
  defaultField: string;
  fields: ReadonlyArray<{ key: string; header: string }>;
};

/** Native selection keeps article tables usable before hydration. */
export function ComparisonField({ label, defaultField, fields }: ComparisonFieldProps) {
  return (
    <label className="comparison-field font-sans text-sm">
      {label}
      <select defaultValue={defaultField} data-brand-control-id="control:selection">
        {fields.map(({ key, header }) => <option key={key} value={key}>{header}</option>)}
      </select>
    </label>
  );
}

type ColumnComparisonProps = {
  label: string;
  /** Markdown supplies its header labels at compile time. */
  columns: string | readonly string[];
  initial?: string;
  className?: string;
  children: ReactNode;
};

export function ColumnComparison({ label, columns, initial, className, children }: ColumnComparisonProps) {
  const headers = typeof columns === 'string' ? columns.split('\n') : columns;
  // The CSS column positions cover an identity plus seven selectable fields.
  // A wider or nonrectangular comparison can still use its full scrollable table.
  if (!headers.length || headers.length > 7) return <div className={cx('wide-measure', className)}>{children}</div>;
  const fields = headers.map(header => ({ key: header, header }));
  return (
    <div className={cx('field-comparison wide-measure', className)}>
      <div className="comparison-results" data-reading-fields>
        <ComparisonField
          label={label}
          defaultField={initial ?? headers[0]}
          fields={[...fields, { key: 'all', header: 'All columns' }]}
        />
        {children}
      </div>
    </div>
  );
}

/** Keep each method, finding and citation together when three columns no longer fit. */
export function RowComparison({ children }: { children: ReactNode }) {
  return <div className="row-comparison">{children}</div>;
}
