import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { citationLabel, getCitation } from '../data/citations.ts';
import { DATASETS } from '../data/datasets.ts';
import { HARDWARE } from '../data/hardware.ts';
import { METHODS } from '../data/methods.ts';
import { executedSteps, POLICY_SETUPS } from '../data/policy-execution.ts';
import { TELEOP_RIGS } from '../data/teleop-rigs.ts';
import { experimentAnswers } from '../data/experiment-answers.ts';
import { getImage } from '../data/images.ts';
import { getTerm } from '../data/glossary.ts';
import { RL_METHOD_ROWS } from './rl-method-rows.ts';
import {
  ACTION_SPACE_COLUMNS,
  ACTION_SPACE_ROWS,
  AV_STACK_HEADER,
  AV_STACK_ROWS,
  EVAL_SHIFT_COLUMNS,
  EVAL_SHIFT_ROWS,
  SIM_VS_MODEL_COLUMNS,
  SIM_VS_MODEL_ROWS,
  SWARM_CONTROL_HEADER,
  SWARM_CONTROL_ROWS,
  TRAJOPT_ARM_ROWS,
  TRAJOPT_FULL_BODY_ROWS,
  TRAJOPT_MEASURES,
  WORLD_MODEL_COST_COLUMNS,
  WORLD_MODEL_COST_ROWS,
} from './static-mdx-tables.ts';
import { EXPLAINER_WORDS, type ExplainerId } from '../components/explainers/words.ts';
import { MILESTONES } from './bear-case.ts';
import { CHART_DESCRIPTIONS } from './chart-descriptions.ts';
import { ANSWER_MS, ENOUGH, TICK_MS } from './chunk-buffer.ts';
import { ACT_CHUNK_DESCRIPTION, ACT_CHUNK_RUNS } from './chunk-size.ts';
import { THESES } from './competing-theses.ts';
import { DEPLOYMENT_ROWS } from './deployment-reality.ts';
import { PRACTICE } from './excavator-practice.ts';
import { MDP_ROWS } from './contact-geometry.ts';
import { SCALING_LAW_ROWS } from './data-scaling.ts';
import { DEXTEROUS_HANDS } from './dexterous-hands.ts';
import {
  datasetEmbodimentsLabel,
  formatCount,
  methodConditioningText,
  methodFrequencyFigure,
  methodHorizonFigure,
  methodRepresentationText,
  NOT_DISCLOSED_TEXT,
} from './entity-cells.ts';
import { formatPrice } from './hardware.ts';
import { INTERACTIVE_DATA_CLASSIFICATION } from './interactive-data-kinds.ts';
import { mixedPosition, pathOutcome } from './latency-chunking.ts';
import { figureMarkdown, markdownTable } from './markdown-table.ts';
import { getMotionClip } from './motion-clips.ts';
import { MPC_RL_COMPARISON_ROWS } from './mpc-vs-rl.ts';
import { LINK_LENGTHS } from './planar-fk.ts';
import { formatSuccess, GR2_RESULTS } from './wbc-decomposition.ts';
import { WM_PARADIGMS } from './world-model-taxonomy.ts';
import { SITE_URL } from './site.ts';

export type WidgetRepresentation =
  | 'prose'
  | 'unwrap'
  | 'table'
  | 'figure'
  | 'stat'
  | 'media'
  | 'schematic';

export type WidgetRender = {
  markdown: string;
  representation: WidgetRepresentation;
};

const UNWRAP = new Set([
  'Aside',
  'Badge',
  'Callout',
  'Card',
  'CodeBlock',
  'ColumnComparison',
  'Figure',
  'Finding',
  'Findings',
  'KeyValue',
  'PredictThenReveal',
  'RowComparison',
  'ScrollRegion',
  'SelfCheck',
]);

const TABLE_COMPONENTS = new Set([
  'ActionSpaceTable',
  'AvStackTable',
  'ComparisonMatrix',
  'DatasetTable',
  'DhParameterTable',
  'EvalShiftTable',
  'Gr2ResultsTable',
  'HandComparison',
  'HardwareGuide',
  'MdpComparison',
  'MpcComparison',
  'PolicyChunkingTable',
  'RlMethodsTable',
  'ScalingLawsTable',
  'SimVsModelTable',
  'SwarmControlTable',
  'TeleopRigMatrix',
  'TrajOptArmTable',
  'TrajOptFullBodyTable',
  'WmTaxonomyTable',
  'WorldModelCostTable',
]);

function interactiveKind(name: string) {
  return INTERACTIVE_DATA_CLASSIFICATION[`interactive:${name}`]?.kind;
}

/** Components whose values or captions must appear in the Markdown export. */
export function isDataBearingWidget(name: string): boolean {
  if (name === 'Cite' || name === 'Term' || name === 'Image') return false;
  if (UNWRAP.has(name)) return false;
  if (TABLE_COMPONENTS.has(name) || name.endsWith('Table')) return true;
  if (name === 'Stat' || name === 'ExplainerFigure' || name === 'Clip' || name === 'ResultTools') {
    return true;
  }
  const kind = interactiveKind(name);
  return kind === 'source-data' || kind === 'authored-model';
}

export function jsxAttr(attributes: string, name: string): string | undefined {
  const pattern = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{\\s*"([^"]*)"\\s*\\}|\\{\\s*'([^']*)'\\s*\\})`,
  );
  const match = pattern.exec(attributes);
  return match?.slice(1).find(Boolean);
}

function disclosed(value: string | number | null | undefined, note?: string | null): string {
  if (value === null || value === undefined || value === '') {
    return note?.trim() ? `${NOT_DISCLOSED_TEXT} ${note}` : NOT_DISCLOSED_TEXT;
  }
  const text = String(value);
  return note?.trim() ? `${text} ${note}` : text;
}

function kebabName(name: string): string {
  return name.replace(/[A-Z]/g, (letter, index: number) =>
    index === 0 ? letter.toLowerCase() : `-${letter.toLowerCase()}`,
  );
}

function staticCaption(name: string): string | null {
  const files = [
    join(process.cwd(), 'components/interactive', `${kebabName(name)}.tsx`),
    join(process.cwd(), 'components/mdx', `${kebabName(name)}.tsx`),
  ];
  for (const file of files) {
    if (!existsSync(file)) continue;
    const source = readFileSync(file, 'utf8');
    const quoted = /caption="([^"$]+)"/.exec(source);
    if (quoted) return quoted[1];
    const tick = /caption=\{`([^`${]+)`\}/.exec(source);
    if (tick) return tick[1];
  }
  return null;
}

function chartDescription(name: string): string | null {
  const entry =
    CHART_DESCRIPTIONS.find((row) => row.component === name) ??
    CHART_DESCRIPTIONS.find((row) => row.component === `${name}Traces`);
  return entry?.text ?? null;
}

function quotedFields(source: string, field: string): string[] {
  const pattern = new RegExp(`${field}:\\s*(['"])([^'"$]+)\\1`, 'g');
  return [...source.matchAll(pattern)].map((match) => match[2]);
}

function sceneBeatsMarkdown(name: string): string {
  const files = [
    join(process.cwd(), 'components/motion/scenes', `${kebabName(name)}.tsx`),
    join(process.cwd(), 'components/interactive', `${kebabName(name)}.tsx`),
  ];
  for (const file of files) {
    if (!existsSync(file)) continue;
    const source = readFileSync(file, 'utf8');
    const headline = quotedFields(source, 'headline')[0];
    const captions = quotedFields(source, 'caption');
    const markdown = figureMarkdown({
      caption: headline ?? quotedFields(source, 'title')[0],
      description: captions.join(' '),
    });
    if (markdown.trim()) return markdown;
  }
  return '';
}

function genericFigure(name: string): string {
  return (
    figureMarkdown({
      caption: staticCaption(name),
      description: chartDescription(name),
    }) || sceneBeatsMarkdown(name)
  );
}

function chunkSizeMarkdown(): string {
  return figureMarkdown({
    caption: 'The robot executed the whole chunk before using a fresh observation.',
    description: ACT_CHUNK_DESCRIPTION,
    table: markdownTable(
      ['Moves per chunk', 'Mean success'],
      ACT_CHUNK_RUNS.map((run) => [
        String(run.moves),
        `${run.fromPlot ? 'About ' : ''}${run.percent}%`,
      ]),
      'Two simulated tasks, five chunk lengths',
    ),
  });
}

function milestonesMarkdown(): string {
  const statusLabel = { 'not-met': 'Not yet', partial: 'Partly there', met: 'Done' } as const;
  return figureMarkdown({
    caption: staticCaption('MilestonesWatchlist'),
    table: markdownTable(
      ['Milestone', 'Status', 'Published record'],
      MILESTONES.map((row) => [row.name, statusLabel[row.status], row.statusDetail]),
    ),
  });
}

function thesesMarkdown(): string {
  return figureMarkdown({
    caption: staticCaption('ThesisExplorer'),
    table: markdownTable(
      ['Thesis', 'Claim', 'Evidence', 'Counter-evidence', 'Wrong if'],
      THESES.map((row) => [
        row.name,
        row.claim,
        row.evidenceFor.map((item) => item.text).join(' '),
        row.evidenceAgainst.map((item) => item.text).join(' '),
        row.falsification,
      ]),
    ),
  });
}

function deploymentMarkdown(): string {
  const backing = {
    verified: 'Backed by a company document',
    claimed: 'Demo only',
  } as const;
  return figureMarkdown({
    caption: staticCaption('DeploymentDashboard'),
    table: markdownTable(
      ['Program', 'Metric', 'Value', 'Backing', 'As of', 'Source'],
      DEPLOYMENT_ROWS.map((row) => [
        row.program,
        row.metric,
        row.value,
        backing[row.status],
        row.asOf,
        citationLink(row.sourceId),
      ]),
    ),
  });
}

function helixMarkdown(): string {
  const s1Hz = 200;
  const s0Hz = 1000;
  return figureMarkdown({
    caption: `A target tells a joint where to move. The controller adjusts balance and contact ${s0Hz / s1Hz} times before the next target arrives.`,
    table: markdownTable(
      ['Loop', 'Rate'],
      [
        ['S1', `${s1Hz} Hz`],
        ['S0', `${s0Hz} Hz`],
      ],
    ),
  });
}

function sceneSplitMarkdown(): string {
  return figureMarkdown({
    caption: 'All five crosses are up, so the robot has no training recordings from scene 4.',
    description: [
      'This draw picks recordings from three scenes. All three also appear in training.',
      'All five crosses are up, so the robot has no training recordings from scene 4.',
      'Swap one cross for a triangle and both shapes appear in training and testing.',
    ].join(' '),
  });
}

function plannerExploitMarkdown(): string {
  return figureMarkdown({
    caption:
      "Kept near the tried actions, the planner's best-scoring choice is one where the model agrees with reality.",
    description:
      "A planner that chases the model's highest score picks an untried action, exactly where the model's guess is wrong.",
  });
}

function excavatorMarkdown(): string {
  return figureMarkdown({
    caption:
      'After 20 minutes, the shovel averaged 2.7 cm from its scheduled position. Its average distance from the path itself was 1.1 cm.',
    table: markdownTable(
      ['Practice', 'Readout'],
      PRACTICE.map((row) => [row.label, row.reads]),
    ),
  });
}

function chunkBufferMarkdown(): string {
  return figureMarkdown({
    caption: staticCaption('ChunkBuffer'),
    table: markdownTable(
      ['Quantity', 'Value'],
      [
        ['Answer time', `${ANSWER_MS} ms`],
        ['Control tick', `${TICK_MS} ms`],
        ['Smallest chunk that never runs dry', String(ENOUGH)],
      ],
    ),
  });
}

function latencyMarkdown(): string {
  const percents = [0, 15, 50, 85, 100];
  return figureMarkdown({
    caption: 'The post stands halfway between the two grooves. Each groove leaves enough room for the pen.',
    description: chartDescription('LatencyComparison'),
    table: markdownTable(
      ['Left weight', 'Position', 'Pen path'],
      percents.map((percent) => {
        const position = mixedPosition(percent);
        return [`${percent}%`, position.toFixed(2), pathOutcome(position)];
      }),
    ),
  });
}

function policyChunkingMarkdown(): string {
  return markdownTable(
    ['Policy and setup', 'Year', 'Steps in plan', 'Steps used', 'Targets per second'],
    POLICY_SETUPS.map((row) => [
      row.policy,
      row.year === null ? NOT_DISCLOSED_TEXT : String(row.year),
      row.planned === null ? NOT_DISCLOSED_TEXT : String(row.planned),
      executedSteps(row.executed) ?? NOT_DISCLOSED_TEXT,
      disclosed(row.rateChoices?.join(' or ') ?? row.frequencyHz, row.rateNote),
    ]),
    'Each row compares a prediction with the steps used before the next policy call. Rates count targets sent to the controller.',
  );
}

function datasetMarkdown(): string {
  return markdownTable(
    ['Dataset', 'Year', 'Episodes', 'Hours', 'Tasks', 'Scenes', 'Embodiments', 'License'],
    DATASETS.map((row) => [
      `[${row.name}](${row.url})`,
      row.year === null ? NOT_DISCLOSED_TEXT : String(row.year),
      disclosed(row.episodes === null ? null : formatCount(row.episodes), row.episodesNote),
      disclosed(row.hours === null ? null : formatCount(row.hours), row.hoursNote),
      disclosed(row.tasks === null ? null : formatCount(row.tasks), row.tasksNote),
      row.scenes === null ? NOT_DISCLOSED_TEXT : formatCount(row.scenes),
      `${datasetEmbodimentsLabel(row)} ${row.embodiments.join(', ')}`,
      row.license ?? row.licenseNote ?? NOT_DISCLOSED_TEXT,
    ]),
  );
}

function comparisonMatrixMarkdown(): string {
  return markdownTable(
    [
      'Method',
      'Year',
      'Action format',
      'Actions per plan',
      'Control Hz',
      'Backbone',
      'Conditioning',
      'Cross-embodiment',
      'Hierarchy',
      'Weights',
    ],
    METHODS.map((row) => [
      row.name,
      row.year === null ? NOT_DISCLOSED_TEXT : String(row.year),
      methodRepresentationText(row),
      disclosed(methodHorizonFigure(row), row.actionHorizon.note),
      disclosed(methodFrequencyFigure(row), row.controlFrequencyNote),
      row.backbone ?? NOT_DISCLOSED_TEXT,
      methodConditioningText(row),
      row.crossEmbodiment ?? row.crossEmbodimentNote ?? NOT_DISCLOSED_TEXT,
      row.hierarchy ?? NOT_DISCLOSED_TEXT,
      disclosed(
        row.openWeights === null ? null : row.openWeights ? 'downloadable' : 'not released',
        row.weightsNote,
      ),
    ]),
  );
}

function hardwareMarkdown(): string {
  return markdownTable(
    ['Entry', 'Category', 'Price (USD)', 'DoF', 'Availability', 'Distinction'],
    HARDWARE.map((row) => [
      row.name,
      row.category,
      disclosed(formatPrice(row), row.priceNote),
      disclosed(row.dof, row.dofNote),
      disclosed(row.availability, row.availabilityNote),
      row.highlight ?? '',
    ]),
  );
}

function teleopMarkdown(): string {
  return markdownTable(
    ['Rig', 'Family', 'Cost (USD)', 'Recording', 'Throughput', 'Embodiment gap'],
    TELEOP_RIGS.map((row) => [
      row.name,
      row.family,
      disclosed(row.costUsd === null ? null : `$${row.costUsd.toLocaleString('en-US')}`, row.costNote),
      row.recording,
      `${row.throughput} ${row.throughputNote}`,
      `${row.embodimentGap} ${row.embodimentGapNote}`,
    ]),
    `${TELEOP_RIGS.length} teleoperation rig families.`,
  );
}

function handsMarkdown(): string {
  return markdownTable(
    ['Hand', 'Maker', 'Active motions', 'Lightest touch', 'Price'],
    DEXTEROUS_HANDS.map((row) => [
      row.name,
      row.maker,
      row.dofDisplay,
      disclosed(row.tactileDisplay, row.tactileNote),
      disclosed(row.costDisplay, row.costNote),
    ]),
  );
}

function explainerMarkdown(attributes: string): string {
  const id = jsxAttr(attributes, 'id') as ExplainerId | undefined;
  if (!id || !(id in EXPLAINER_WORDS)) {
    throw new Error(`article-markdown: ExplainerFigure is missing a registered id`);
  }
  const words = EXPLAINER_WORDS[id];
  return ['### ' + words.question, '', `*${words.takeaway}*`, '', ...words.steps.map((step) => `- ${step}`)].join(
    '\n',
  );
}

function clipMarkdown(attributes: string): string {
  const id = jsxAttr(attributes, 'id');
  if (!id) throw new Error('article-markdown: Clip is missing id');
  const clip = getMotionClip(id);
  return figureMarkdown({
    caption: clip.teaches,
    description: clip.beats.map((beat) => beat.caption).join(' '),
  });
}

function resultToolsMarkdown(attributes: string, siteUrl: string): string {
  const topic = jsxAttr(attributes, 'topic') as keyof typeof experimentAnswers | undefined;
  if (!topic || !(topic in experimentAnswers)) {
    throw new Error('article-markdown: ResultTools is missing a registered topic');
  }
  const entry = experimentAnswers[topic];
  return [
    entry.answerExcerpt,
    '',
    `[${entry.source.label}](${entry.source.url}) · [Robot Wiki](${siteUrl}${entry.href})`,
  ].join('\n');
}

function statMarkdown(attributes: string): string {
  const label = jsxAttr(attributes, 'label');
  const value = jsxAttr(attributes, 'value');
  if (!label || value === undefined) {
    throw new Error('article-markdown: Stat needs label and value');
  }
  const note = jsxAttr(attributes, 'note');
  return note ? `**${label}:** ${value} (${note})` : `**${label}:** ${value}`;
}

const TABLE_RENDERERS: Record<string, () => string> = {
  ActionSpaceTable: () =>
    markdownTable([...ACTION_SPACE_COLUMNS], ACTION_SPACE_ROWS.map((row) => [...row])),
  AvStackTable: () =>
    markdownTable(
      [...AV_STACK_HEADER],
      AV_STACK_ROWS.map((row) => [row.stage, row.question, row.methods, row.failure]),
    ),
  ComparisonMatrix: comparisonMatrixMarkdown,
  DatasetTable: datasetMarkdown,
  DhParameterTable: () =>
    markdownTable(
      ['Joint', 'θi', 'di', 'ai', 'αi'],
      ['shoulder', 'elbow', 'wrist'].map((joint, index) => [
        `${index + 1} (${joint})`,
        `θ${index + 1}`,
        '0',
        LINK_LENGTHS[index].toFixed(2),
        '0',
      ]),
      'Standard DH convention. The link lengths (ai) use the upper arm as the unit. Offsets and twists are zero in this planar arm.',
    ),
  EvalShiftTable: () => markdownTable([...EVAL_SHIFT_COLUMNS], EVAL_SHIFT_ROWS.map((row) => [...row])),
  Gr2ResultsTable: () =>
    markdownTable(
      ['Task or category', 'Success'],
      GR2_RESULTS.map((row) => [row.task, formatSuccess(row.success)]),
      'Google DeepMind reported these results on 30 July 2026 using the same model checkpoint.',
    ),
  HandComparison: handsMarkdown,
  HardwareGuide: hardwareMarkdown,
  MdpComparison: () =>
    markdownTable(
      ['Property', 'Locomotion', 'Manipulation'],
      MDP_ROWS.map((row) => [row.property, row.locomotion, row.manipulation]),
      'Six differences between walking and grasping as learning problems',
    ),
  MpcComparison: () =>
    markdownTable(
      ['Dimension', 'Model-based control', 'Policy trained in simulation'],
      MPC_RL_COMPARISON_ROWS.map((row) => [row.dimension, row.mpc, row.rl]),
      'Model-based and learned control comparison',
    ),
  PolicyChunkingTable: policyChunkingMarkdown,
  RlMethodsTable: () =>
    markdownTable(
      ['Method', 'Year', 'Mechanism', 'Result'],
      RL_METHOD_ROWS.map((row) => [row.method, String(row.year), row.mechanism, row.result]),
      'Eight training methods, with the study and files for each result.',
    ),
  ScalingLawsTable: () =>
    markdownTable(
      ['Dimension', 'Effect on performance', 'Saturation', 'Source'],
      SCALING_LAW_ROWS.map((row) => [row.dimension, row.effect, row.saturation, row.source]),
    ),
  SimVsModelTable: () =>
    markdownTable([...SIM_VS_MODEL_COLUMNS], SIM_VS_MODEL_ROWS.map((row) => [...row])),
  SwarmControlTable: () =>
    markdownTable(
      [...SWARM_CONTROL_HEADER],
      SWARM_CONTROL_ROWS.map((row) => [row.family, row.mechanism, row.exemplar, row.limit]),
    ),
  TeleopRigMatrix: teleopMarkdown,
  TrajOptArmTable: () =>
    markdownTable(
      ['Arm method', ...TRAJOPT_MEASURES],
      TRAJOPT_ARM_ROWS.map((row) => [...row]),
    ),
  TrajOptFullBodyTable: () =>
    markdownTable(
      ['Full-body method', ...TRAJOPT_MEASURES],
      TRAJOPT_FULL_BODY_ROWS.map((row) => [...row]),
    ),
  WmTaxonomyTable: () =>
    markdownTable(
      ['Family', 'Prediction', 'Representation', 'Training data', 'Example use', 'Systems'],
      WM_PARADIGMS.map((row) => [
        row.short,
        row.predicts,
        row.space,
        row.trainedOn,
        row.primaryUse,
        row.systems,
      ]),
    ),
  WorldModelCostTable: () =>
    markdownTable(
      [...WORLD_MODEL_COST_COLUMNS],
      WORLD_MODEL_COST_ROWS.map((row) => [...row]),
    ),
};

function citationLink(id: string): string {
  const citation = getCitation(id);
  if (!citation) throw new Error(`article-markdown: <Cite id="${id}" /> is not in the citation registry`);
  return `[${citationLabel(citation)}](${citation.url})`;
}

function citeMarkdown(attributes: string): string {
  const id = jsxAttr(attributes, 'id');
  if (!id) throw new Error('article-markdown: <Cite> is missing id');
  return citationLink(id);
}

function termMarkdown(attributes: string, inner: string): string {
  const id = jsxAttr(attributes, 'id');
  if (!id) throw new Error('article-markdown: <Term> is missing id');
  const visible = inner.trim();
  if (visible) return visible;
  return getTerm(id)?.term ?? id;
}

function imageMarkdown(attributes: string, siteUrl: string): string {
  const id = jsxAttr(attributes, 'id');
  if (!id) throw new Error('article-markdown: <Image> is missing id');
  const image = getImage(id);
  if (!image) throw new Error(`article-markdown: <Image id="${id}" /> is not in the image registry`);
  const src = image.file.startsWith('/') ? `${siteUrl}${image.file}` : image.file;
  const lines = [`![${image.alt}](${src})`];
  if (image.caption.trim()) lines.push('', `*${image.caption}*`);
  return lines.join('\n');
}

/**
 * Turn one MDX component mount into Markdown. Data-bearing widgets must
 * return a non-empty string; schematic widgets may return an empty string
 * when they have no caption or values to keep.
 */
export function renderMarkdownWidget(
  name: string,
  attributes: string,
  inner: string,
  siteUrl: string = SITE_URL,
): WidgetRender {
  if (name === 'Cite') return { markdown: citeMarkdown(attributes), representation: 'prose' };
  if (name === 'Term') return { markdown: termMarkdown(attributes, inner), representation: 'prose' };
  if (name === 'Image') return { markdown: imageMarkdown(attributes, siteUrl), representation: 'prose' };
  if (name === 'FigureReuse') {
    const href = jsxAttr(attributes, 'href');
    const page = jsxAttr(attributes, 'page');
    const abs = href ? (href.startsWith('/') ? `${siteUrl}${href}` : href) : '';
    const link = page && abs ? ` [${page}](${abs}).` : '';
    return { markdown: `${inner.trim()}${link}`.trim(), representation: 'unwrap' };
  }
  if (UNWRAP.has(name)) return { markdown: inner.trim(), representation: 'unwrap' };
  if (name === 'Stat') return { markdown: statMarkdown(attributes), representation: 'stat' };
  if (name === 'ExplainerFigure') return { markdown: explainerMarkdown(attributes), representation: 'media' };
  if (name === 'Clip') return { markdown: clipMarkdown(attributes), representation: 'media' };
  if (name === 'ResultTools') {
    return { markdown: resultToolsMarkdown(attributes, siteUrl), representation: 'media' };
  }
  if (name === 'ChunkSizeCurve') return { markdown: chunkSizeMarkdown(), representation: 'figure' };
  if (name === 'LatencyComparison') return { markdown: latencyMarkdown(), representation: 'figure' };
  if (name === 'MilestonesWatchlist') return { markdown: milestonesMarkdown(), representation: 'table' };
  if (name === 'ThesisExplorer') return { markdown: thesesMarkdown(), representation: 'table' };
  if (name === 'DeploymentDashboard') return { markdown: deploymentMarkdown(), representation: 'table' };
  if (name === 'ChunkBuffer') return { markdown: chunkBufferMarkdown(), representation: 'figure' };
  if (name === 'ExcavatorPractice') return { markdown: excavatorMarkdown(), representation: 'figure' };
  if (name === 'HelixClockwork') return { markdown: helixMarkdown(), representation: 'figure' };
  if (name === 'SceneSplit') return { markdown: sceneSplitMarkdown(), representation: 'figure' };
  if (name === 'PlannerExploit') return { markdown: plannerExploitMarkdown(), representation: 'figure' };
  const table = TABLE_RENDERERS[name];
  if (table) return { markdown: table(), representation: 'table' };

  const figure = genericFigure(name);
  if (figure.trim()) {
    return {
      markdown: figure,
      representation: interactiveKind(name) === 'schematic' ? 'schematic' : 'figure',
    };
  }
  if (inner.trim()) return { markdown: inner.trim(), representation: 'unwrap' };
  if (interactiveKind(name) === 'schematic' || name === 'BatchScale' || name === 'DiffusionDenoising') {
    return { markdown: '', representation: 'schematic' };
  }
  if (isDataBearingWidget(name)) {
    throw new Error(
      `article-markdown: <${name}> is data-bearing but the Markdown export has no table, caption or values for it`,
    );
  }
  return { markdown: '', representation: 'schematic' };
}
