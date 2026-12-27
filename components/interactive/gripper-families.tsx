'use client';

import { useId, useState, type ReactNode } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { InstrumentFigure, PlotStage, PresetGroup } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { CHART_STROKE, CHART_STRUCTURE, roleColour } from '@/components/motion/chart';
import { useEasedValue } from '@/components/motion/use-eased-value';
import { FAMILIES, GRIPPER_FAMILY_SOURCES, PANEL, arrow, link, mix, softFinger, type FamilyId } from '@/lib/gripper-families';

/**
 * GripperFamilies: four end effectors drawn holding an object, and each one
 * in the case that defeats it. Arrows are the push that holds the object. The
 * drawings are schematic; the failure in each panel is one a cited test saw.
 */

const INK = roleColour('state');
const FORCE = roleColour('highlight');
const PAPER = 'var(--paper, var(--color-paper))';
const line = { fill: PAPER, stroke: INK, strokeWidth: CHART_STROKE.trace, strokeLinejoin: 'round' } as const;
const force = { fill: 'none', stroke: FORCE, strokeWidth: CHART_STROKE.trace, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const load = { fill: CHART_STRUCTURE.grid, stroke: INK, strokeWidth: CHART_STROKE.trace, strokeLinejoin: 'round' } as const;

function Jaw({ t }: { t: number }) {
  const drop = mix(0, 38, t);
  const push = mix(26, 9, t);
  return (
    <>
      <rect x={58} y={74 + drop} width={44} height={44} {...load} />
      <path d={`M58 ${88 + drop} H102`} fill="none" stroke={INK} strokeWidth={CHART_STROKE.structure} />
      <rect x={71} y={2} width={18} height={18} {...line} />
      <rect x={36} y={20} width={88} height={16} {...line} />
      <path d="M42 36 H56 V108 H48 V60 H42 Z" {...line} />
      <path d="M118 36 H104 V108 H112 V60 H118 Z" {...line} />
      <rect x={54} y={80} width={4} height={28} {...line} fill={INK} />
      <rect x={102} y={80} width={4} height={28} {...line} fill={INK} />
      <path d={`${arrow([42 - push, 94], [42, 94])} ${arrow([118 + push, 94], [118, 94])}`} {...force} />
    </>
  );
}

function Suction({ t }: { t: number }) {
  const drop = mix(0, 30, t);
  const notch = mix(0, 9, t);
  return (
    <>
      <path d={`M36 ${70 + drop} H88 L93 ${70 + notch + drop} H112 L117 ${70 + drop} H124 V${116 + drop} H36 Z`} {...load} />
      <rect x={72} y={2} width={16} height={26} {...line} />
      <path d="M68 28 H92 L98 34 L92 40 L98 46 L94 52 L110 68 V70 H50 V68 L66 52 L62 46 L68 40 L62 34 Z" {...line} />
      <path d="M68 40 H92 M66 52 H94" fill="none" stroke={INK} strokeWidth={CHART_STROKE.structure} />
      <g opacity={1 - t}>
        <path d={[56, 80, 104].map((x) => arrow([x, 148], [x, 122])).join(' ')} {...force} />
      </g>
      <g opacity={t}>
        <path d={`${arrow([142, 72], [116, 76])} ${arrow([142, 86], [116, 82])}`} {...force} />
      </g>
    </>
  );
}

function Soft({ t }: { t: number }) {
  const bend = mix(1.5, 0.62, t);
  const drop = mix(0, 44, t);
  const left = softFinger(-1, bend);
  const right = softFinger(1, bend);
  return (
    <>
      <g transform={`translate(0 ${drop})`}>
        <circle cx={80} cy={84} r={26} {...load} />
        <path d="M80 58 C80 52 84 50 88 50" fill="none" stroke={INK} strokeWidth={CHART_STROKE.trace} strokeLinecap="round" />
      </g>
      {[left, right].map((f, i) => (
        <g key={i}>
          <path d={f.outline} {...line} />
          <path d={f.ribs} fill="none" stroke={INK} strokeWidth={CHART_STROKE.structure} />
        </g>
      ))}
      <rect x={71} y={2} width={18} height={14} {...line} />
      <rect x={42} y={16} width={76} height={16} {...line} />
      <g opacity={1 - t}>
        <path d={[arrow([24, 84], [40, 84]), arrow([136, 84], [120, 84]), arrow([38, 128], [52, 116]), arrow([122, 128], [108, 116])].join(' ')} {...force} />
      </g>
    </>
  );
}

function Hand({ t }: { t: number }) {
  const spread = mix(0, 1, t);
  const f = (a: [number, number], b: [number, number]): [number, number] => [mix(a[0], b[0], spread), mix(a[1], b[1], spread)];
  const thumb = [[56, 42], [38, 68], [50, 92]] as [number, number][];
  const index = [[104, 40], [126, 62], [127, 88], f([110, 106], [130, 114])] as [number, number][];
  const back = index.map(([x, y]) => [x + 9, y - 4] as [number, number]);
  const finger = (pts: [number, number][], r: number) =>
    pts.slice(0, -1).map((p, i) => <path key={i} d={link(p, pts[i + 1], r - i * 0.7, r - (i + 1) * 0.7)} {...line} />);
  const joints = (pts: [number, number][]) =>
    pts.slice(0, -1).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill={INK} />);
  return (
    <>
      {finger(back, 6.5)}
      <g opacity={1 - t}>
        <path d="M73 107 C73 100 58 96 58 80 A24 24 0 0 1 106 80 C106 96 91 100 91 107 Z" {...load} />
        <path d="M73 107 H91 V124 H87 L85 128 H79 L77 124 H73 Z M73 112.5 H91 M73 118 H91" {...load} />
      </g>
      <g opacity={t}>
        <path d="M36 134 H130 V148 H36 Q30 141 36 134 Z" {...load} />
        <path d="M37 138 H130 M37 144 H130" fill="none" stroke={INK} strokeWidth={CHART_STROKE.structure} />
        <path d="M8 148 H154" fill="none" stroke={INK} strokeWidth={CHART_STROKE.trace} />
      </g>
      <path d="M58 16 H104 Q114 18 114 30 L110 48 H54 L48 32 Q48 18 58 16 Z" {...line} />
      <rect x={71} y={2} width={18} height={14} {...line} />
      {finger(thumb, 7.5)}
      {finger(index, 7)}
      {joints(thumb)}
      {joints(index)}
      <g opacity={1 - t}>
        <path d={[arrow([18, 84], [38, 84]), arrow([146, 118], [124, 108]), arrow([152, 74], [138, 74])].join(' ')} {...force} />
      </g>
    </>
  );
}

const DRAWINGS: Record<FamilyId, (p: { t: number }) => ReactNode> = { jaw: Jaw, suction: Suction, soft: Soft, hand: Hand };

export function GripperFamilies({ className }: { className?: string }) {
  const uid = useId();
  const citationFor = useCitationLookup();
  const [state, setState] = useState<'hold' | 'lose'>('hold');
  const t = useEasedValue(state === 'hold' ? 0 : 1);
  return (
    <InstrumentFigure
      figureId="gripper-families"
      className={className}
      kicker="Four kinds of gripper"
      heading="Four ways to hold an object, four ways to fail"
      controls={
        <PresetGroup
          label="Show each gripper"
          presets={[{ id: 'hold', label: 'Holding' }, { id: 'lose', label: 'Failing' }]}
          value={state}
          onChange={setState}
          testId="gripper-state"
        />
      }
      stage={
        <FigureStage>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 max-sm:px-3 sm:grid-cols-4">
            {FAMILIES.map((family) => {
              const Draw = DRAWINGS[family.id];
              return (
                <div key={family.id} data-testid={`gripper-${family.id}`}>
                  <div className="@container">
                    <PlotStage viewBox={`0 0 ${PANEL.width} ${PANEL.height}`} aria-label={family.name} aria-describedby={`${uid}-${family.id}`}>
                      <Draw t={t} />
                    </PlotStage>
                  </div>
                  <div className="mt-2 font-sans text-sm font-semibold text-text">{family.name}</div>
                  <div id={`${uid}-${family.id}`} className="font-sans text-sm text-text-dim" aria-live="polite">{family[state]}</div>
                </div>
              );
            })}
          </div>
        </FigureStage>
      }
      caption="What one gripper drops, another can often hold."
      method={
        <div>
          Schematic drawings, not to scale. Arrows show the push that holds the object, except on the failing suction cup, where
          they show air leaking in. The jaw and suction failures were
          the most common ones in 20 filmed bin-clearing trials. The soft-finger failure comes from robots learning to insert pegs
          with printed Fin Ray fingers. The flat book comes from a test of suction and a three-finger hand on warehouse products.
        </div>
      }
      source={
        <span data-testid="gripper-families-source">
          {GRIPPER_FAMILY_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? ', ' : null}
                {record ? <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">{record.label}</a> : id}
              </span>
            );
          })}
          .
        </span>
      }
    />
  );
}
