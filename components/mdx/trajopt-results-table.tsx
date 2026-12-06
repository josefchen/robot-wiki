import { ColumnComparison } from '@/components/ui/comparison-field';

/**
 * TrajOpt benchmark result tables for the motion-planning module
 * (Schulman et al. 2013, Tables I and II). Static, server-renderable, no
 * client state; the rows are the paper's reported numbers as the module
 * prose describes them.
 *
 * The overflow-x-auto wrapper is a scrollable region on narrow viewports
 * and needs keyboard access (axe scrollable-region-focusable), matching
 * the surgical/swarm/orbital table convention.
 */

const ARM_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ['TrajOpt', '0.84', '0.20', '1.2'],
  ['TrajOpt, multiple initializations', '0.99', '0.32', '1.2'],
  ['OMPL RRTConnect', '0.97', '1.2', '1.6'],
  ['OMPL LBKPIECE', '0.96', '3.1', '1.7'],
  ['CHOMP', '0.66', '3.1', '2.4'],
  ['CHOMP, multiple initializations', '0.85', '6.0', '2.6'],
];

const FULL_BODY_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ['TrajOpt', '0.63', '2.1', '1.08'],
  ['TrajOpt, multiple initializations', '0.84', '7.6', '1.09'],
  ['OMPL RRTConnect', '0.53', '18.0', '1.5'],
  ['OMPL LBKPIECE', '0.50', '18.7', '1.5'],
];

const MEASURES = ['Success fraction', 'Average time (s)', 'Average normalized length'] as const;

function ResultsTable({
  ariaLabel,
  fieldLabel,
  methodHeader,
  rows,
  className,
}: {
  ariaLabel: string;
  fieldLabel: string;
  methodHeader: string;
  rows: ReadonlyArray<readonly [string, string, string, string]>;
  className?: string;
}) {
  return (
    <ColumnComparison label={fieldLabel} columns={MEASURES} className={className}>
      <div
        tabIndex={0}
        role="region"
        aria-label={ariaLabel}
        data-brand-surface-id="surface:flat"
        className="overflow-x-auto"
      >
        <table className="booktabs min-w-[520px] text-left">
          <thead>
            <tr>
              <th scope="col">
                {methodHeader}
              </th>
              {MEASURES.map(measure => (
                <th key={measure} scope="col" className="text-right">{measure}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([method, success, time, length]) => (
              <tr key={method}>
                <th scope="row" className="font-medium">
                  {method}
                </th>
                <td className="text-right">{success}</td>
                <td className="text-right">{time}</td>
                <td className="text-right">{length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ColumnComparison>
  );
}

export function TrajOptArmTable({ className }: { className?: string }) {
  return (
    <ResultsTable
      ariaLabel="TrajOpt arm benchmark results"
      fieldLabel="Compare arm planners by"
      methodHeader="Arm method"
      rows={ARM_ROWS}
      className={className}
    />
  );
}

export function TrajOptFullBodyTable({ className }: { className?: string }) {
  return (
    <ResultsTable
      ariaLabel="TrajOpt full-body benchmark results"
      fieldLabel="Compare full-body planners by"
      methodHeader="Full-body method"
      rows={FULL_BODY_ROWS}
      className={className}
    />
  );
}
