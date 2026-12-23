import { ScrollRegion } from '@/components/ui/table-scroll';
import {
  ACTION_SPACE_COLUMNS,
  ACTION_SPACE_ROWS,
  EVAL_SHIFT_COLUMNS,
  EVAL_SHIFT_ROWS,
  SIM_VS_MODEL_COLUMNS,
  SIM_VS_MODEL_ROWS,
  WORLD_MODEL_COST_COLUMNS,
  WORLD_MODEL_COST_ROWS,
} from '@/lib/static-mdx-tables';
import { cx } from '@/lib/utils';

export {
  ACTION_SPACE_COLUMNS,
  ACTION_SPACE_ROWS,
  EVAL_SHIFT_COLUMNS,
  EVAL_SHIFT_ROWS,
  SIM_VS_MODEL_COLUMNS,
  SIM_VS_MODEL_ROWS,
  WORLD_MODEL_COST_COLUMNS,
  WORLD_MODEL_COST_ROWS,
};

/**
 * Static qualitative tables for the SEO-cluster modules (action spaces,
 * simulators, evaluation shift taxonomy). Server-renderable,
 * no client state; rows carry the article prose's own wording.
 *
 * Ordinary tables wrap within the reading column. The long model-cost table
 * also has a native disclosure for each measurement on phones.
 */

function TextTable({
  ariaLabel,
  columns,
  rows,
  className,
  wide = false,
}: {
  ariaLabel: string;
  columns: readonly string[];
  rows: ReadonlyArray<readonly string[]>;
  className?: string;
  /** Group the long cost comparison by measurement on a phone. */
  wide?: boolean;
}) {
  const [, ...comparisons] = columns;
  return (
    <>
      <ScrollRegion
        aria-label={ariaLabel}
        data-brand-surface-id="surface:flat"
        className={cx('max-w-full', wide && 'hidden md:block', className)}
      >
        <table className="booktabs text-left max-[360px]:[&_td]:px-1! max-[360px]:[&_th]:px-1!">
          <thead>
            <tr>
              {columns.map(column => <th key={column} scope="col">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([head, ...cells]) => (
              <tr key={head}>
                <th scope="row">{head}</th>
                {cells.map((cell, i) => <td key={comparisons[i]}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      {wide && (
        <section aria-label={ariaLabel} className={cx('hidden max-md:block', className)} data-pagefind-ignore>
          {rows.map(([head, ...cells], index) => (
            <details key={head} open={index === 0} className="my-4">
              <summary className="cursor-pointer py-2 font-semibold">{head}</summary>
              <dl className="mt-2 space-y-4">
                {cells.map((cell, i) => (
                  <div key={comparisons[i]}>
                    <dt className="text-sm font-semibold">{comparisons[i]}</dt>
                    <dd className="mt-1">{cell}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </section>
      )}
    </>
  );
}

export function ActionSpaceTable({ className }: { className?: string }) {
  return (
    <TextTable
      ariaLabel="Action space requirements compared"
      columns={[...ACTION_SPACE_COLUMNS]}
      rows={ACTION_SPACE_ROWS.map((row) => [...row])}
      className={className}
    />
  );
}

export function SimVsModelTable({ className }: { className?: string }) {
  return (
    <TextTable
      ariaLabel="Physics simulators and learned world models compared"
      columns={[...SIM_VS_MODEL_COLUMNS]}
      rows={SIM_VS_MODEL_ROWS.map((row) => [...row])}
      className={className}
    />
  );
}

export function WorldModelCostTable({ className }: { className?: string }) {
  return (
    <TextTable
      ariaLabel="What a text model and three kinds of world model cost to run"
      wide
      columns={[...WORLD_MODEL_COST_COLUMNS]}
      rows={WORLD_MODEL_COST_ROWS.map((row) => [...row])}
      className={className}
    />
  );
}

export function EvalShiftTable({ className }: { className?: string }) {
  return (
    <TextTable
      ariaLabel="Evaluation shift taxonomy"
      columns={[...EVAL_SHIFT_COLUMNS]}
      rows={EVAL_SHIFT_ROWS.map((row) => [...row])}
      className={className}
    />
  );
}
