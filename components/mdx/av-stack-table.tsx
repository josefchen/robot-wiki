import { ScrollRegion } from '@/components/ui/table-scroll';
import { ColumnComparison } from '@/components/ui/comparison-field';
import { AV_STACK_HEADER, AV_STACK_ROWS } from '@/lib/static-mdx-tables';

export { AV_STACK_HEADER, AV_STACK_ROWS };

/**
 * AvStackTable: the four-stage autonomous-driving pipeline for the
 * adjacent/autonomous-vehicles module. Static, server-renderable, no client
 * state. The overflow-x-auto wrapper keeps the table inside its own scroll
 * container on narrow viewports (no page-level horizontal scroll).
 *
 * Row content mirrors the module prose; every method named here is cited
 * there (VectorNet, UniAD, ChauffeurNet, EMMA, the Paden planning/control
 * survey, and the NTSB Tempe report for the perception failure case).
 */

const ROWS = AV_STACK_ROWS;
const HEADER = AV_STACK_HEADER;

export function AvStackTable({ className }: { className?: string }) {
  return (
    <ColumnComparison label="Compare driving stages by" columns={HEADER.slice(1)} className={className}>
      <ScrollRegion
        aria-label="Autonomous driving stack stages"
        data-brand-surface-id="surface:flat"
      >
        <table className="booktabs min-w-[560px] text-left">
          <caption className="sr-only">
            The four stages of the autonomous-driving stack: perception,
            prediction, planning and control, with the question each answers,
            representative methods, and its characteristic failure.
          </caption>
          <thead>
            <tr>
              {HEADER.map((text) => (
                <th key={text} scope="col">{text}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr
                key={row.stage}
                data-testid={`av-stage-${row.stage.toLowerCase()}`}
              >
                <th scope="row" className="font-medium">
                  {row.stage}
                </th>
                <td>{row.question}</td>
                <td>{row.methods}</td>
                <td>{row.failure}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </ColumnComparison>
  );
}
