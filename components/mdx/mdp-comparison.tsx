import { PairedComparison } from '@/components/mdx/paired-comparison';
import { MDP_ROWS } from '@/lib/contact-geometry';

export function MdpComparison({ className }: { className?: string }) {
  return (
    <PairedComparison
      className={className}
      label="Six differences between walking and grasping as learning problems"
      columns={['Locomotion', 'Manipulation']}
      rows={MDP_ROWS.map((row) => ({
        id: 'mdp-row-' + row.key,
        heading: row.property,
        left: row.locomotion,
        right: row.manipulation,
      }))}
    />
  );
}
