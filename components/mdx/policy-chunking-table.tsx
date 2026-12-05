'use client';

import { useId, type ReactNode } from 'react';
import { METHODS } from '@/data/methods';
import { Badge, Table, type Column } from '@/components/ui';

/** Reported examples, not universal deployment defaults. Source scope is visible
 * beside each value; null means applicable but not disclosed, never n/a.
 * Client boundary is required because Table columns contain render functions.
 */
const NOT_DISCLOSED: ReactNode = <span className="text-text-dim">not disclosed</span>;
const octo = METHODS.find((method) => method.id === 'octo')!;
const pi0 = METHODS.find((method) => method.id === 'pi0')!;
const model = (id: string) => METHODS.find(method => method.id === id)!;
type PolicyRow = {
  policy: string;
  year: number;
  /** Predicted action horizon H. */
  horizon: number | null;
  /** Control frequency in Hz (policy-side rate). */
  frequencyHz: number | null;
  horizonNote?: string;
  frequencyNote?: string;
  representation: string;
  open: boolean | null;
  weightsNote?: string;
};

const ROWS: PolicyRow[] = [
  {
    policy: 'RT-1',
    year: 2022,
    horizon: 1,
    frequencyHz: 3,
    frequencyNote: 'Everyday Robots commanded control',
    representation: 'Each movement coordinate uses one of 256 levels',
    open: model('rt-1').openWeights,
    weightsNote: model('rt-1').weightsNote,
  },
  {
    policy: 'ACT',
    year: 2023,
    horizon: 100,
    frequencyHz: 50,
    representation: 'Six joint targets and one gripper target per arm at each step',
    open: model('act').openWeights,
    weightsNote: model('act').weightsNote,
  },
  {
    policy: 'Diffusion Policy',
    year: 2023,
    horizon: 16,
    frequencyHz: 10,
    representation: 'Denoises a sequence of actions together',
    open: model('diffusion-policy').openWeights,
    weightsNote: model('diffusion-policy').weightsNote,
  },
  {
    policy: 'Octo',
    year: 2024,
    horizon: octo.actionHorizon.planned,
    horizonNote: 'ALOHA finetuning: executes 12 of 64; not universal',
    frequencyHz: octo.controlFrequencyHz,
    frequencyNote: octo.controlFrequencyNote,
    representation: 'diffusion action head (chunked)',
    open: true,
  },
  {
    policy: 'π0',
    year: 2024,
    horizon: pi0.actionHorizon.planned,
    horizonNote: 'Executes 16 on UR5e/Franka; 25 on other evaluated robots',
    frequencyHz: pi0.controlFrequencyHz,
    frequencyNote: pi0.controlFrequencyNote,
    representation: 'flow matching, continuous',
    open: true,
  },
  {
    policy: 'π0.5',
    year: 2025,
    horizon: 50,
    horizonNote: model('pi05').actionHorizon.note,
    frequencyHz: 50,
    frequencyNote: model('pi05').controlFrequencyNote,
    representation: 'paper: flow matching + FAST supervision; openpi: flow head only',
    open: true,
    weightsNote: model('pi05').weightsNote,
  },
  {
    policy: 'π0.6',
    year: 2025,
    horizon: model('pi06').actionHorizon.planned,
    horizonNote: model('pi06').actionHorizon.note,
    frequencyHz: model('pi06').controlFrequencyHz,
    frequencyNote: model('pi06').controlFrequencyNote,
    representation: 'continuous-action flow matching; FAST backbone supervision during training',
    open: model('pi06').openWeights,
    weightsNote: model('pi06').weightsNote,
  },
  {
    policy: 'π0.7',
    year: 2026,
    horizon: model('pi07').actionHorizon.planned,
    horizonNote: model('pi07').actionHorizon.note,
    frequencyHz: model('pi07').controlFrequencyHz,
    frequencyNote: model('pi07').controlFrequencyNote,
    representation: 'continuous-action flow matching; FAST backbone supervision during training',
    open: model('pi07').openWeights,
    weightsNote: model('pi07').weightsNote,
  },
  {
    policy: 'GR00T N1.7',
    year: 2026,
    horizon: 40,
    frequencyHz: null,
    frequencyNote: model('gr00t-n1-7').controlFrequencyNote,
    horizonNote: model('gr00t-n1-7').actionHorizon.note,
    representation: 'flow-matching DiT head, relative EEF',
    open: true,
    weightsNote: model('gr00t-n1-7').weightsNote,
  },
  {
    policy: 'GR00T 2',
    year: 2026,
    horizon: null,
    horizonNote: model('gr00t-2').actionHorizon.note,
    frequencyHz: model('gr00t-2').controlFrequencyHz,
    frequencyNote: model('gr00t-2').controlFrequencyNote,
    representation: 'one diffusion transformer denoises future video and the action chunk together',
    open: model('gr00t-2').openWeights,
    weightsNote: model('gr00t-2').weightsNote,
  },
  {
    policy: 'Helix 02',
    year: 2026,
    horizon: null,
    horizonNote: model('helix-02').actionHorizon.note,
    frequencyHz: 200,
    representation: 'S1 joint targets (200 Hz), tracked by S0 actuator commands (1 kHz)',
    open: model('helix-02').openWeights,
    weightsNote: model('helix-02').weightsNote,
  },
];

const COLUMNS: Column<PolicyRow>[] = [
  { key: 'policy', header: 'Policy', sortable: true },
  { key: 'year', header: 'Year', sortable: true, numeric: true },
  {
    key: 'horizon',
    header: 'Action horizon',
    sortable: true,
    numeric: true,
    render: (row) => <>{row.horizon ?? NOT_DISCLOSED}{row.horizonNote ? <span className="block font-sans text-xs text-text-dim">{row.horizonNote}</span> : null}</>,
  },
  {
    key: 'frequencyHz',
    header: 'Control rate (Hz)',
    sortable: true,
    numeric: true,
    render: (row) => <>{row.frequencyHz ?? NOT_DISCLOSED}{row.frequencyNote ? <span className="block font-sans text-xs text-text-dim">{row.frequencyNote}</span> : null}</>,
  },
  { key: 'representation', header: 'Action representation' },
  {
    key: 'open',
    header: 'Weights',
    render: (row) =>
      <>{row.open === null ? NOT_DISCLOSED : row.open ? <Badge variant="ok">downloadable</Badge> : <Badge>not released</Badge>}{row.weightsNote ? <span className="block font-sans text-xs text-text-dim">{row.weightsNote}</span> : null}</>,
  },
];

export function PolicyChunkingTable({ className }: { className?: string }) {
  const viewId = useId();
  const measurements = COLUMNS.slice(1);
  return (
    <div className={className} data-article-interactive="PolicyChunkingTable">
      <input id={viewId} type="checkbox" className="peer mr-2 hidden accent-accent max-md:inline-block" data-brand-control-id="control:selection" />
      <label htmlFor={viewId} className="hidden min-h-10 cursor-pointer items-center font-sans text-sm max-md:inline-flex">Use the wide sortable table</label>
      <div className="hidden peer-checked:block md:block">
        <Table
          caption="The action horizon counts the moves in one prediction. Each control rate belongs to a particular robot setup."
          columns={COLUMNS}
          rows={ROWS}
          initialSort={{ key: 'year', direction: 'asc' }}
        />
      </div>
      <section aria-label="Actions per prediction by policy" className="hidden max-md:block peer-checked:hidden" data-pagefind-ignore>
        <p className="my-2 font-sans text-sm text-text-dim">Actions per prediction. Open a policy for its control rate, action format and weight availability.</p>
        {ROWS.map(row => (
          <details key={row.policy} className="my-2">
            <summary className="cursor-pointer py-2 font-semibold">
              {row.policy} <span className="font-normal text-text-dim">· {row.horizon === null ? 'horizon undisclosed' : `${row.horizon} ${row.horizon === 1 ? 'action' : 'actions'}`}</span>
            </summary>
            <dl className="mb-4 mt-1 space-y-3">
              {measurements.map(column => (
                <div key={column.key}>
                  <dt className="font-sans text-sm font-semibold">{column.header}</dt>
                  <dd className="m-0 font-sans text-base leading-snug [&_.block]:text-sm [&_.block]:leading-snug">
                    {column.render ? column.render(row) : String(row[column.key])}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </section>
    </div>
  );
}
