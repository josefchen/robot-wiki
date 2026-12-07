import { ScrollRegion } from '@/components/ui/table-scroll';
import { ColumnComparison } from '@/components/ui/comparison-field';

/**
 * SwarmControlTable: the three control families for aerial swarms, for
 * the adjacent/drones module. Static, server-renderable, no client
 * state. Row content mirrors the module prose; every system named here
 * is cited there (Vásárhelyi's optimized flocking, Soria's NMPC swarms,
 * Zhou's decentralized trajectory-planning swarm).
 */

const ROWS = [
  {
    family: 'Reactive flocking',
    mechanism:
      'Potential fields: each drone accelerates away from near neighbors and obstacles, toward the flock',
    exemplar: 'Optimized flocking of 30 drones outdoors (Vásárhelyi et al., 2018)',
    limit: 'No lookahead: local minima trap the group, and collision avoidance degrades in clutter',
  },
  {
    family: 'Model-predictive control',
    mechanism:
      'Each drone solves a receding-horizon optimization that folds the same interaction terms into its dynamics',
    exemplar: 'Five-quadrotor swarm through an obstacle field (Soria et al., 2021)',
    limit: 'Solving an optimization per drone per control step; onboard compute bounds the horizon',
  },
  {
    family: 'Decentralized trajectory planning',
    mechanism:
      'Each drone replans a full spatial-temporal trajectory in milliseconds, treating neighbors as constraints',
    exemplar: 'Ten palm-sized drones through a bamboo forest (Zhou et al., 2022)',
    limit: 'Coordination is implicit: no global assignment, so guarantees are per-trajectory, not fleet-level',
  },
] as const;

const HEADER = ['Control family', 'Mechanism', 'Demonstrated at', 'Characteristic limit'] as const;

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
