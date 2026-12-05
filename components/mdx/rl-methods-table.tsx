'use client';

import { useId, type ReactNode } from 'react';
import { Badge, Table, type Column } from '@/components/ui';

/**
 * Eight RL fine-tuning rows; sourceIds and opennessNote bind each row to the
 * retained primary-source scope. Results use source-specific protocols.
 * Source publication type is not evidence of independent replication.
 * 'use client' is required because the Table columns carry render functions.
 */
type EvidenceClass = 'peer-reviewed' | 'preprint' | 'vendor-reported';

type MethodRow = {
  method: string;
  year: number;
  mechanism: string;
  result: string;
  evidence: EvidenceClass;
  /** Canonical source scope for this row, not inferred from available evidence. */
  sourceIds: readonly [string, ...string[]];
  publication?: { name: string; url: string };
  release: { name: string; url: string };
  opennessNote: string;
};

const ROWS: MethodRow[] = [
  {
    method: 'DPPO',
    year: 2024,
    mechanism:
      "The reward updates the last steps that turn a noise sample into a move. The robot can keep the earlier denoising steps fixed.",
    result:
      'A policy trained in simulation assembled a furniture leg in 16 of 20 hardware trials at 10 Hz.',
    evidence: 'peer-reviewed',
    publication: { name: "ICLR 2025", url: "https://proceedings.iclr.cc/paper_files/paper/2025/hash/c0749c39aaff9e9e4c91f7118bf21b1e-Abstract-Conference.html" },
    sourceIds: ["dppo-2024"],
    release: { name: "MIT code", url: "https://github.com/irom-lab/dppo/tree/cc7234ad7ff39a8f32de3af903606723a16f0648" },
    opennessNote: "Training and evaluation scripts use separate settings. The README links pretrained policies for starting a run.",
  },
  {
    method: 'ConRFT',
    year: 2025,
    mechanism:
      "Octo keeps its vision and language backbone fixed. Its action head learns from demonstrations and from attempts a person can correct.",
    result:
      "On eight Franka tasks, the mean success rate was 96.3% over 20 trials per task. The timing table lists 15 to 90 minutes online. The text says 45 to 90.",
    evidence: 'peer-reviewed',
    publication: { name: "RSS 2025", url: "https://www.roboticsproceedings.org/rss21/p019.html" },
    sourceIds: ["conrft-2025"],
    release: { name: "Apache-2.0 code", url: "https://github.com/cccedric/conrft/tree/a779fde7fa5db5a469960a8490c100f35b41b49e" },
    opennessNote: "The release includes Octo fine-tuning, demonstration collection and reward-classifier training scripts.",
  },
  {
    method: 'Recap (π*0.6)',
    year: 2025,
    mechanism:
      "A value model estimates steps remaining and penalises failure. The policy learns a label for moves that did better than expected.",
    result:
      "The robot more than doubled successful double espressos per hour against offline RL plus imitation. The reported 90% success threshold excluded diverse laundry.",
    evidence: 'vendor-reported',
    sourceIds: ["pistar06-2025","pistar06-blog-2025","pi06-model-card-2025"],
    release: { name: "Model card", url: "https://website.pi-asset.com/pi06star/PI06_model_card.pdf" },
    opennessNote: "The company describes the base policy and its training. Repeating the espresso result requires the task-specific policy.",
  },
  {
    method: 'pi_RL',
    year: 2025,
    mechanism:
      "PPO updates the flow policy as its actions are denoised. The authors test both learned noise and a stochastic flow model.",
    result:
      'The authors trained π0 and π0.5 on four simulation benchmarks. Gains varied on held-out MetaWorld tasks. A separate transfer test used a Franka arm.',
    evidence: 'preprint',
    sourceIds: ["pi-rl-2026"],
    release: { name: "Apache-2.0 code", url: "https://github.com/RLinf/RLinf/tree/a2d25716dbe1237535b666e80de29bc31c59516e" },
    opennessNote: "RLinf supplies training and evaluation configurations. Each specifies which checkpoint to load.",
  },
  {
    method: 'Residual RL (PLD)',
    year: 2025,
    mechanism:
      "Specialist policies correct actions from a fixed base policy. The base policy then learns to copy the corrections.",
    result:
      "In simulation, OpenVLA reached 99.2% across three LIBERO suites and Octo reached 96.6% across four Simpler tasks. The Franka arm finished 30 of 30 trials on each of two tasks.",
    evidence: 'peer-reviewed',
    publication: { name: "ICLR 2026", url: "https://openreview.net/forum?id=eUGoqrZ6Ea" },
    sourceIds: ["pld-2026"],
    release: { name: "Project page", url: "https://wenlixiao.com/self-improve-VLA-PLD/" },
    opennessNote: "The authors share the paper and videos. The project page has no download for the trained policies.",
  },
  {
    method: 'HIL-SERL',
    year: 2024,
    mechanism:
      "The robot learns from recorded demonstrations and new attempts. A person can intervene. The Jenga experiment used demonstrations alone for human guidance.",
    result:
      "Most tasks used 1 to 2.5 hours of training. Timing-belt assembly took six hours. The full IKEA assembly had 10 evaluation trials. Individual tasks had 100.",
    evidence: 'peer-reviewed',
    publication: { name: "Science Robotics, 2025", url: "https://doi.org/10.1126/scirobotics.ads5033" },
    sourceIds: ["hil-serl-2024"],
    release: { name: "Apache-2.0 code", url: "https://github.com/rail-berkeley/hil-serl/tree/c32939bccb65f3b8c43a9f9add3d322d4ab0264a" },
    opennessNote: "The release includes robot environments and examples for collecting demonstrations, training and evaluation.",
  },
  {
    method: 'EXPO-FT',
    year: 2026,
    mechanism:
      "An editor changes short sequences proposed by π0.5. A value model chooses between the original and edited sequences. A person can correct the arm.",
    result:
      'The arm finished 30 of 30 trials on each of eight task variants. It took an average of 19.1 minutes of online robot interaction per variant.',
    evidence: 'peer-reviewed',
    publication: { name: "CoRL 2026", url: "https://openreview.net/forum?id=U3Nmrhun8B" },
    sourceIds: ["expo-ft-2026", "expo-ft-code-2026"],
    release: { name: "MIT code", url: "https://github.com/pd-perry/expo-ft/tree/88e9219cb307eef56fd9f36bf66a2d1f20a9570a" },
    opennessNote: "The examples use demonstrations from a DROID arm and a checkpoint trained for the task.",
  },
  {
    method: 'DSRL',
    year: 2025,
    mechanism:
      "The policy keeps its weights fixed. A second policy chooses the starting noise that will lead to a better action.",
    result:
      "In the EXPO-FT comparison, DSRL pocketed 25 of 30 pool shots and inserted 12 of 30 flowers. Its four-task average was 19 of 30.",
    evidence: 'peer-reviewed',
    publication: { name: "CoRL 2025", url: "https://proceedings.mlr.press/v305/wagenmaker25a.html" },
    sourceIds: ["dsrl-2025","dsrl-site-2025","dsrl-repo-2025","expo-ft-2026"],
    release: { name: "Simulation code", url: "https://github.com/ajwagen/dsrl/tree/8d21b9cf55459f022c0e769bca1343edd9d30e5a" },
    opennessNote: "The Robomimic and Gym repository links base policies. This revision has no licence file.",
  },
];

const EVIDENCE_BADGE: Record<EvidenceClass, ReactNode> = {
  'peer-reviewed': <Badge variant="ok">peer-reviewed</Badge>,
  preprint: <Badge>preprint</Badge>,
  'vendor-reported': <Badge variant="warn">vendor-reported</Badge>,
};

const COLUMNS: Column<MethodRow>[] = [
  {
    key: 'method', header: 'Method', sortable: true,
    render: row => <a data-brand-control-id="control:link-focus" href={`#ref-${row.sourceIds[0]}`}>{row.method}</a>,
  },
  { key: 'year', header: 'First report', sortable: true, numeric: true },
  { key: 'mechanism', header: 'Mechanism' },
  { key: 'result', header: 'Headline result' },
  {
    key: 'evidence',
    header: 'Evidence',
    sortable: true,
    render: row => (
      <div>
        {EVIDENCE_BADGE[row.evidence]}
        {row.publication && <a href={row.publication.url} data-brand-control-id="control:link-focus" className="mt-1 block">{row.publication.name}</a>}
      </div>
    ),
  },
  {
    key: 'opennessNote',
    header: 'Openness',
    render: (row) => (
      <div>
        <a href={row.release.url} data-brand-control-id="control:link-focus">{row.release.name}</a>
        <span className="mt-1 block text-sm text-text-dim">{row.opennessNote}</span>
      </div>
    ),
  },
];

const byFirstReport = [...ROWS].sort((a, b) => a.year - b.year);
const detailColumns = COLUMNS.filter(column => column.key !== 'method' && column.key !== 'year');

export function RlMethodsTable({ className }: { className?: string }) {
  const viewId = useId();
  return (
    <div className={className} data-article-interactive="RlMethodsTable">
      <input id={viewId} type="checkbox" className="peer mr-2 hidden accent-accent max-md:inline-block" data-brand-control-id="control:selection" />
      <label htmlFor={viewId} className="hidden min-h-10 cursor-pointer items-center font-sans text-sm max-md:inline-flex">Compare methods side by side</label>
      <div className="hidden peer-checked:block md:block">
        <Table
          caption="Eight training methods, with the study and files for each result."
          columns={COLUMNS}
          rows={ROWS}
          initialSort={{ key: 'year', direction: 'asc' }}
        />
      </div>
      <section aria-label="Results and releases by training method" className="hidden max-md:block peer-checked:hidden" data-pagefind-ignore>
        {byFirstReport.map(row => (
          <details key={row.method} className="my-2">
            <summary className="cursor-pointer py-2 font-semibold">{row.method} <span className="font-normal text-text-dim">· {row.year}</span></summary>
            <dl className="mb-2 mt-1 space-y-3">
              {detailColumns.map(column => (
                <div key={column.key}>
                  <dt className="font-sans text-sm font-semibold">{column.header}</dt>
                  <dd className="m-0 font-sans text-base leading-snug">
                    {column.render ? column.render(row) : String(row[column.key])}
                  </dd>
                </div>
              ))}
            </dl>
            <a href={`#ref-${row.sourceIds[0]}`} data-brand-control-id="control:link-focus">Read the {row.method} study</a>
          </details>
        ))}
      </section>
    </div>
  );
}
