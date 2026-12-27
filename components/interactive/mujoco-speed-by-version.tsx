'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  ChartAxes,
  DirectLabel,
  LineTrace,
  PointMarker,
  StageAnnotation,
  linearScale,
  roleColour,
} from '@/components/motion/chart';
import { MOTION_STAGE } from '@/lib/motion-tokens';
import {
  MUJOCO_SPEED_DESCRIPTION,
  MUJOCO_SPEED_SOURCE,
  SCENE_SPEEDS,
  inTimes,
  speedup,
  type SceneSpeed,
} from '@/lib/mujoco-speed-by-version';

/**
 * MujocoSpeedByVersion: nine scenes, each a track that starts at the speed of
 * version 3.17 and carries a mark for 4.0 (open ring), 4.1 (dot) and 4.2 (the
 * accent dot, with its value). The scene's name sits on its own line above
 * the track, so every track shares the full width. The chart is static: no
 * controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PITCH = 35;
const PLOT = { left: 5, right: 326, top: 18, bottom: 18 + PITCH * SCENE_SPEEDS.length + 6 } as const;
const HEIGHT = PLOT.bottom + 42;
const TICKS = [1, 1.5, 2, 2.5] as const;
/** Clears the dashed line at the left edge. */
const NAME_X = PLOT.left + 9;
const NAME_DROP = 14;
const TRACK_DROP = 26;
const RING_RADIUS = CHART_STROKE.markerRadius + 1;
/** The middle scene of the nine by gain in 4.2. */
const MIDDLE = (SCENE_SPEEDS.length - 1) / 2;

const x = linearScale([1, 2.8], [PLOT.left, PLOT.right]);
const f = (value: number) => Number(value.toFixed(2));
const rowTop = (i: number) => PLOT.top + PITCH * i;

function SceneRow({ scene, i }: { scene: SceneSpeed; i: number }) {
  const y = rowTop(i) + TRACK_DROP;
  const [ring, dot, end] = [f(x(speedup(scene, '4.0'))), f(x(speedup(scene, '4.1'))), f(x(speedup(scene, '4.2')))];
  return (
    <g data-testid={`scene-row-${scene.id}`} data-series={scene.id}>
      <DirectLabel x={NAME_X} y={rowTop(i) + NAME_DROP} seriesFor={scene.id}>
        {scene.label}
      </DirectLabel>
      <line x1={PLOT.left} x2={end} y1={y} y2={y} stroke={roleColour('measurement')} strokeWidth={CHART_STROKE.structure} />
      <circle
        data-chart-mark="ring"
        data-chart-role="reference"
        data-version="4.0"
        cx={ring}
        cy={y}
        r={RING_RADIUS}
        fill={MOTION_STAGE.background}
        stroke={roleColour('measurement')}
        strokeWidth={CHART_STROKE.reference}
      />
      <g data-version="4.1">
        <PointMarker x={dot} y={y} role="measurement" />
      </g>
      <g data-version="4.2">
        <PointMarker x={end} y={y} role="highlight" />
      </g>
      <text data-scene-readout="" x={f(end + 9)} y={y} dy="0.35em" fontSize={CHART_TYPE.readoutPx} fill={CHART_STRUCTURE.label}>
        {speedup(scene, '4.2').toFixed(1)}
      </text>
    </g>
  );
}

export function MujocoSpeedByVersion({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const record = useCitationLookup()(MUJOCO_SPEED_SOURCE);
  const first = SCENE_SPEEDS[0];
  const middle = SCENE_SPEEDS[MIDDLE];

  return (
    <InstrumentFigure
      figureId="mujoco-speed-by-version"
      className={className}
      kicker="Same scenes, one processor core"
      heading="Nine scenes run about twice as fast in MuJoCo 4.2"
      stage={
        <FigureStage>
          <p className="m-0 font-sans text-sm text-text-dim">
            Each line is one scene on one processor core. It starts at the speed of version 3.17 and marks 4.0, 4.1 and 4.2.
          </p>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Speed of nine scenes in MuJoCo 4.0, 4.1 and 4.2 against version 3.17"
            aria-describedby={descriptionId}
            data-testid="mujoco-speed-by-version-stage"
            style={{ marginInline: 0 }}
          >
            <ChartAxes
              plot={PLOT}
              x={(value) => f(x(value))}
              y={(value) => value}
              xTicks={TICKS}
              xLabel="times as fast as version 3.17"
              grid={false}
              yAxis={false}
            />
            <g data-testid="same-speed">
              <LineTrace
                role="reference"
                points={[
                  [PLOT.left, PLOT.top + NAME_DROP],
                  [PLOT.left, PLOT.bottom],
                ]}
              />
            </g>
            {(['4.0', '4.1', '4.2'] as const).map((version) => (
              <DirectLabel key={version} x={f(x(speedup(first, version)))} y={rowTop(0) + NAME_DROP - 1} anchor="middle" testId={`version-${version}`}>
                {version}
              </DirectLabel>
            ))}
            {SCENE_SPEEDS.map((scene, i) => (
              <SceneRow key={scene.id} scene={scene} i={i} />
            ))}
            <StageAnnotation
              x={f(x(speedup(middle, '4.2')) + 38)}
              y={rowTop(MIDDLE) + TRACK_DROP + 4}
              lines={['The middle scene:', 'twice as fast']}
              seriesFor={middle.id}
            />
          </PlotStage>
        </FigureStage>
      }
      caption="Version 4.1 brought most of the gain in seven of the nine scenes."
      method={
        <>
          <div>
            These are timings from mjbench, an open speed tracker kept by Kevin Zakka, lead author of mjlab and a
            contributor to MuJoCo. MuJoCo’s own changelog links to it. All four versions were timed in December 2026 on
            one core of an AMD Threadripper 7960X running Ubuntu 22.04. Each scene ran five times per version, each time
            next to a run of one fixed build from November 2026, and the ratio of the two cancels slow changes in the
            machine. The tracker builds MuJoCo from source and times the first change after each release, which only
            raises the version number, so ready-built packages can differ. The speed of a scene also depends on its
            settings, which stay the same here. Contact and solver code changed between versions, so a scene does not
            move exactly alike in each. The scenes hold rigid bodies only; soft bodies are left out. So are six variants
            of the two scenes with a simple humanoid, which ran 1.7 to 2.0 times as fast in 4.2. No graphics card is used.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Speed by scene and version"
            description={MUJOCO_SPEED_DESCRIPTION}
            rowHeader="scene"
            columns={[
              { header: '4.0', numeric: true },
              { header: '4.1', numeric: true },
              { header: '4.2', numeric: true },
              { header: 'steps a second, 4.2', numeric: true },
            ]}
            rows={SCENE_SPEEDS.map((scene) => ({
              label: scene.label,
              values: [
                inTimes(speedup(scene, '4.0')),
                inTimes(speedup(scene, '4.1')),
                inTimes(speedup(scene, '4.2')),
                scene.perSecond.toLocaleString('en-US'),
              ],
            }))}
          />
        </>
      }
      source={
        <span data-testid="mujoco-speed-by-version-source">
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            MUJOCO_SPEED_SOURCE
          )}
          .
        </span>
      }
    />
  );
}
