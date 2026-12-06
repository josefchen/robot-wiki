import { ColumnComparison } from '@/components/ui/comparison-field';
import { SCALING_LAW_ROWS } from '@/lib/data-scaling';

const HEADER = ['Dimension', 'Effect on performance', 'Saturation', 'Source'] as const;

/**
 * ScalingLawsTable: the what-to-scale summary from the data-bottleneck
 * module. Static, server-renderable, no client state. Row data lives in
 * lib/data-scaling.ts next to the interactive's model so the module's claims
 * have one source. The overflow-x-auto wrapper keeps the table inside its
 * own scroll container on narrow viewports (no page-level horizontal scroll).
 */
export function ScalingLawsTable({ className }: { className?: string }) {
  return (
    <ColumnComparison label="Compare scaling results by" columns={HEADER.slice(1)} className={className}>
      <div
        tabIndex={0}
        role="region"
        aria-label="What to scale, by axis"
        data-brand-surface-id="surface:flat"
        className="overflow-x-auto"
      >
        <table className="booktabs min-w-[560px] text-left">
          <thead>
            <tr>
              {HEADER.map(text => (
                <th key={text} scope="col">{text}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCALING_LAW_ROWS.map((row) => (
              <tr
                key={row.key}
                data-testid={`scaling-row-${row.key}`}
              >
                <th scope="row" className="font-medium">
                  {row.dimension}
                </th>
                <td>{row.effect}</td>
                <td>{row.saturation}</td>
                <td>{row.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ColumnComparison>
  );
}
