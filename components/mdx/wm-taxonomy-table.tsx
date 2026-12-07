import { ScrollRegion } from '@/components/ui/table-scroll';
import { ComparisonField } from '@/components/ui/comparison-field';
import { WM_PARADIGMS } from '@/lib/world-model-taxonomy';
import { cx } from '@/lib/utils';

const FIELDS = [
  { key: 'predicts', header: 'Prediction' },
  { key: 'space', header: 'Representation' },
  { key: 'trainedOn', header: 'Training data' },
  { key: 'primaryUse', header: 'Example use' },
  { key: 'systems', header: 'Systems' },
] as const;

export function WmTaxonomyTable({ className }: { className?: string }) {
  return (
    <div className={cx('field-comparison', className)}>
      <div className="comparison-results">
        <ComparisonField label="Compare world models by" defaultField="predicts" fields={FIELDS} />
        <ScrollRegion aria-label="Six ways to build a world model, compared">
          <table className="booktabs text-left" aria-label="World-model families">
            <thead>
              <tr>
                <th scope="col" data-table-column="name">Family</th>
                {FIELDS.map(({ key, header }) => (
                  <th key={key} scope="col" data-table-column={key}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WM_PARADIGMS.map((family) => (
                <tr key={family.id} data-testid={`wm-row-${family.id}`}>
                  <th scope="row" data-table-column="name">
                    <a href={`#${family.section}`}>{family.short}</a>
                  </th>
                  {FIELDS.map(({ key }) => (
                    <td key={key} data-table-column={key}>{family[key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </div>
    </div>
  );
}
