import { ScrollRegion } from '@/components/ui/table-scroll';
import { ColumnComparison } from '@/components/ui/comparison-field';
import { SWARM_CONTROL_HEADER, SWARM_CONTROL_ROWS } from '@/lib/static-mdx-tables';

export { SWARM_CONTROL_HEADER, SWARM_CONTROL_ROWS };

/**
 * SwarmControlTable: the three control families for aerial swarms, for
 * the adjacent/drones module. Static, server-renderable, no client
 * state. Row content mirrors the module prose; every system named here
 * is cited there (Vásárhelyi's optimized flocking, Soria's NMPC swarms,
 * Zhou's decentralized trajectory-planning swarm).
 */

const ROWS = SWARM_CONTROL_ROWS;
const HEADER = SWARM_CONTROL_HEADER;

export function SwarmControlTable({ className }: { className?: string }) {
  return (
    <ColumnComparison label="Compare control families by" columns={HEADER.slice(1)} className={className}>
      <ScrollRegion
        aria-label="Aerial swarm control families"
        data-brand-surface-id="surface:flat"
      >
        <table className="booktabs min-w-[560px] text-left">
          <caption className="sr-only">
            The three control families for aerial swarms: reactive flocking,
            model-predictive control, and decentralized
            trajectory planning, with the mechanism, the system that
            demonstrated each, and its characteristic limit.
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
                key={row.family}
                data-testid={`swarm-family-${row.family
                  .toLowerCase()
                  .replace(/[^a-z]+/g, '-')}`}
              >
                <th scope="row" className="font-medium">
                  {row.family}
                </th>
                <td>{row.mechanism}</td>
                <td>{row.exemplar}</td>
                <td>{row.limit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </ColumnComparison>
  );
}
