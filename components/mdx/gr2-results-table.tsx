import { useId } from 'react';
import { GR2_RESULTS, formatSuccess, type Gr2Category } from '@/lib/wbc-decomposition';

const GROUPS: { category: Gr2Category; taskUnit: string }[] = [
  { category: 'whole-body pick', taskUnit: 'average across tasks at each height' },
  { category: 'multi-finger dexterity', taskUnit: 'individual tasks' },
  { category: 'gripper dexterity', taskUnit: 'average across tasks in each category' },
];

export function Gr2ResultsTable({ className }: { className?: string }) {
  const id = useId();
  const resultId = id + '-result';
  return (
    <div className={className}>
      <table className="booktabs max-w-xl text-left" aria-label="Gemini Robotics 2 published success rates">
        <caption data-table-note="">Google DeepMind reported these results on 30 July 2026 using the same model checkpoint.</caption>
        <thead>
          <tr>
            <th scope="col">Task or category</th>
            <th scope="col" id={resultId} className="text-right">Success</th>
          </tr>
        </thead>
        {GROUPS.map(({ category, taskUnit }, index) => {
          const rows = GR2_RESULTS.filter(row => row.category === category);
          const groupId = id + '-group-' + index;
          return (
            <tbody key={category}>
              <tr>
                <th id={groupId} scope="rowgroup" colSpan={2} className="text-left">
                  {rows[0].embodiment} <span className="font-normal">· {taskUnit}</span>
                </th>
              </tr>
              {rows.map(row => {
                const taskId = id + '-' + row.task.replaceAll(' ', '-');
                return (
                  <tr key={row.task} data-testid={`gr2-row-${row.task.replaceAll(' ', '-')}`}>
                    <th id={taskId} scope="row" className="font-normal">{row.task}</th>
                    <td headers={`${groupId} ${taskId} ${resultId}`} className="text-right">{formatSuccess(row.success)}</td>
                  </tr>
                );
              })}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
