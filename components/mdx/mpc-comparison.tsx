import { PairedComparison } from '@/components/mdx/paired-comparison';
import { MPC_RL_COMPARISON_ROWS } from '@/lib/mpc-vs-rl';

export function MpcComparison({ className }: { className?: string }) {
  return (
    <PairedComparison
      className={className}
      label="Model-based and learned control comparison"
      columns={['Model-based control', 'Policy trained in simulation']}
      rows={MPC_RL_COMPARISON_ROWS.map((row) => ({
        id: 'mpc-row-' + row.key,
        heading: row.dimension,
        left: row.mpc,
        right: row.rl,
      }))}
    />
  );
}
