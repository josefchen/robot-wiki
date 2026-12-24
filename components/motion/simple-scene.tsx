'use client';

/**
 * SimpleScene: a small line drawing that plays one idea in two or three
 * beats. The drawing is a pure function of each beat's progress, 0 to 1, so
 * the poster, the player, stepping and tests all show the same frames. The
 * mount supplies play, captions, keys, reduced motion and the written steps.
 */
import { useSyncExternalStore, type ReactNode } from 'react';
import { SceneMount } from './scene-mount';
import { useSceneTime, useStaticTime } from './scene-context';
import { StageSvg } from './stage';
import { clamp01, smooth } from './easing';
import { beatSpans, type SceneDefinition } from './timeline';

export type Draw = (progress: readonly number[]) => ReactNode;

/** Each beat's progress at time t, eased unless the beat is linear. */
export function beatProgress(scene: SceneDefinition, t: number): number[] {
  return beatSpans(scene.beats).map(({ start, duration, linear }) => {
    const raw = clamp01((t - start) / duration);
    return linear ? raw : smooth(raw);
  });
}

const never = () => () => {};

function Stage({ scene, draw, height }: { scene: SceneDefinition; draw: Draw; height: number }) {
  const time = useSceneTime();
  const still = useStaticTime();
  const t = useSyncExternalStore(
    time ? (onChange) => time.on('change', onChange) : never,
    () => (time ? time.get() : still),
    () => still,
  );
  return <StageSvg viewBox={`0 0 400 ${height}`}>{draw(beatProgress(scene, t))}</StageSvg>;
}

export function SimpleScene({
  scene,
  draw,
  height,
  method,
  legend,
  className,
}: {
  scene: SceneDefinition;
  draw: Draw;
  /** The drawing is 400 units wide and this tall. */
  height: number;
  method: string;
  legend?: ReactNode;
  className?: string;
}) {
  return (
    <SceneMount
      scene={scene}
      stage={<Stage scene={scene} draw={draw} height={height} />}
      legend={legend}
      statusLine="Illustrative"
      method={<p>{method}</p>}
      textAlternative={`${scene.title}: ${scene.headline}. ${scene.beats.map((beat) => beat.caption).join(' ')}`}
      className={className}
    />
  );
}
