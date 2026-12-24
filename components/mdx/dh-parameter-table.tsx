import { LINK_LENGTHS } from '@/lib/planar-fk';

const JOINTS = ['shoulder', 'elbow', 'wrist'];
const PARAMETERS = [
  ['θ', 'joint angle'], ['d', 'joint offset'], ['a', 'link length'], ['α', 'link twist'],
];

export function DhParameterTable({ className }: { className?: string }) {
  return (
    <div className={className}>
      <table className="booktabs text-left" aria-label="Denavit-Hartenberg parameters of the planar 3R arm">
        <caption data-table-note="">
          Standard DH convention. The link lengths (a<sub>i</sub>) use the upper arm as the unit. Offsets and twists are zero in this planar arm.
        </caption>
        <thead>
          <tr>
            <th scope="col">Joint</th>
            {PARAMETERS.map(([symbol, meaning]) => (
              <th key={symbol} scope="col" aria-label={symbol + 'i, ' + meaning}>{symbol}<sub>i</sub></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {JOINTS.map((joint, index) => (
            <tr key={joint}>
              <th scope="row" className="font-normal">{index + 1} ({joint})</th>
              <td>θ<sub>{index + 1}</sub></td>
              <td>0</td>
              <td>{LINK_LENGTHS[index].toFixed(2)}</td>
              <td>0</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
