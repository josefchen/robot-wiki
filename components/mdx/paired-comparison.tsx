import { useId } from 'react';

type PairedComparisonProps = {
  className?: string;
  label: string;
  columns: [string, string];
  rows: { id: string; heading: string; left: string; right: string }[];
};

export function PairedComparison({ className, label, columns, rows }: PairedComparisonProps) {
  const id = useId();
  return (
    <div className={className}>
      <table aria-label={label} className="booktabs paired-comparison table-fixed text-left">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={column} id={id + '-col-' + index} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        {rows.map((row) => (
          <tbody key={row.id} data-testid={row.id}>
            <tr>
              <th id={id + row.id} scope="rowgroup" colSpan={2} className="pb-0 font-semibold">
                {row.heading}
              </th>
            </tr>
            <tr>
              <td headers={id + row.id + ' ' + id + '-col-0'}>{row.left}</td>
              <td headers={id + row.id + ' ' + id + '-col-1'}>{row.right}</td>
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  );
}
