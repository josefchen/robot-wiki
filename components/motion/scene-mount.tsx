'use client';

/**
 * SceneMount: the lazy entry point every scene page uses.
 *
 * Code-splitting: each scene loads through the article's lazy mount. The
 * placeholder is the poster frame, which prerenders the scene's final frame
 * server-side inside the same figure frame (header, stage with its
 * legend, readout and caption). The poster labels the final still. The
 * timeline becomes available when the reader activates the player.
 *
 * No autoplay, ever: the poster's play control is the click. Under reduced
 * motion the click activates the scene paused on the poster still; the
 * reader then steps between beat end-states.
 */
import { useId, useState, useSyncExternalStore, type ReactNode } from 'react';
import { StaticTimeProvider } from './scene-context';
import {
  beatSpans,
  posterTime,
  type SceneDefinition,
} from './timeline';
import { usePrefersReducedMotion } from './use-reduced-motion';
import {
  InstrumentReset,
  INSTRUMENT_PRIMARY_CONTROL_CLASS,
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
} from '@/components/ui/instrument';
import { FigureFrame, FigureStage } from './figure-frame';
import {
  SceneReadout,
  SceneStageFooter,
  sceneBeatWords,
  sceneFigureId,
  useSceneSource,
} from './scene-chrome';
import ScenePlayer from './scene-player';

// A static export can always offer the written sequence. Playback needs React.
const subscribeToMount = () => () => {};
const mounted = () => true;
const prerendered = () => false;

export interface SceneMountProps {
  scene: SceneDefinition;
  /** The stage: one <svg> owned by the scene; renders statically too. */
  stage: ReactNode;
  legend?: ReactNode;
  readout?: (state: {
    beatIndex: number;
    beatCount: number;
    playing: boolean;
    beatLabel: string;
  }) => ReactNode;
  statusLine?: ReactNode;
  textAlternative: string;
  /** Method, sources and caveats for the "How this was made" fold. */
  method?: ReactNode;
  /** An id on the frame, for a scene that needs a stable anchor URL. */
  anchorId?: string;
  className?: string;
}

export function SceneMount({
  scene,
  stage,
  legend,
  readout,
  statusLine,
  textAlternative,
  method,
  anchorId,
  className: frameClassName,
}: SceneMountProps) {
  // An anchored frame clears the sticky mobile header when its link is followed.
  const className = anchorId
    ? ['scroll-mt-16 lg:scroll-mt-4', frameClassName].filter(Boolean).join(' ')
    : frameClassName;
  const canPlay = useSyncExternalStore(subscribeToMount, mounted, prerendered);
  const [active, setActive] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [initialStep, setInitialStep] = useState<1 | -1 | undefined>();
  const instanceId = useId();
  const descriptionId = `${instanceId}-motion-poster-alt`;
  const reducedMotion = usePrefersReducedMotion();
  const source = useSceneSource();
  const poster = posterTime(beatSpans(scene.beats));
  const beatCount = scene.beats.length;
  const posterBeat = scene.beats[beatCount - 1];

  const activate = () => {
    setActive(true);
    // The click is the play consent; reduced motion keeps it a pause on
    // the poster still, with the step controls doing the teaching.
    setAutoPlay(!reducedMotion);
  };
  // A step pressed in the poster's fold activates the player paused, one
  // beat away from the poster, with the fold still open.
  const activateStep = (delta: 1 | -1) => {
    setActive(true);
    setInitialStep(delta);
  };

  const posterState = {
    beatIndex: beatCount - 1,
    beatCount,
    playing: false,
    beatLabel: `${beatCount} / ${beatCount}`,
  };
  const stepsId = `${scene.id}-steps-${instanceId}`;
  const sceneMethod = (
    <>
      <ol
        id={stepsId}
        aria-label={`${scene.title}, written steps`}
        tabIndex={-1}
        className="list-decimal space-y-1 pl-5 text-base leading-relaxed text-text"
      >
        {scene.beats.map((beat) => <li key={beat.id}>{beat.caption}</li>)}
      </ol>
      {method}
    </>
  );
  const posterView = (
    <FigureFrame
      as="div"
      id={anchorId}
      figureId={sceneFigureId(scene.id)}
      data-motion-scene={scene.id}
      data-figure-beat-words={sceneBeatWords(scene)}
      role="group"
      aria-label={`Motion scene: ${scene.title}`}
      aria-describedby={descriptionId}
      className={className}
      kicker={scene.kicker}
      heading={scene.headline ?? scene.title}
      controls={canPlay ? (
        <button
          data-brand-control-id="control:secondary-action"
          data-pagefind-ignore
          data-testid="motion-poster"
          type="button"
          onClick={activate}
          aria-label={`${reducedMotion ? 'Open player for' : 'Play'} the motion scene: ${scene.title}`}
          className={INSTRUMENT_PRIMARY_CONTROL_CLASS}
        >
          {reducedMotion ? 'Open player' : 'Play'}
        </button>
      ) : (
        <a href={`#${stepsId}`} className={INSTRUMENT_SECONDARY_CONTROL_CLASS}>
          Read the {beatCount} steps
        </a>
      )}
      // The poster's fold holds the same transport as the player's. A step
      // activates the player one beat away; reset finds the poster already
      // at its settle still.
      adjust={canPlay && (
        <>
          <button
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            type="button"
            onClick={() => activateStep(-1)}
            aria-label="Step back one beat"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            Step back
          </button>
          <button
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            type="button"
            onClick={() => activateStep(1)}
            aria-label="Step forward one beat"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            Step forward
          </button>
          <InstrumentReset
            onClick={() => {}}
            aria-label="Reset the scene to its poster still"
          />
        </>
      )}
      stage={
        <StaticTimeProvider value={poster}>
          <FigureStage
            footer={
              <SceneStageFooter
                legend={legend}
                readout={<SceneReadout state={posterState} readout={readout} />}
                statusLine={statusLine}
              />
            }
            timeline={<p className="flex min-h-12 items-center text-sm text-muted">Still from step {beatCount} of {beatCount}</p>}
          >
            <div data-motion-stage="">{stage}</div>
          </FigureStage>
        </StaticTimeProvider>
      }
      // The poster's caption is the final beat's caption: the still the
      // reader is looking at, in the same slot the live caption uses.
      caption={posterBeat.caption}
      captionProps={{ 'data-testid': 'motion-caption' }}
      method={sceneMethod}
      source={source}
    >
      <div id={descriptionId} className="sr-only" hidden>
        {textAlternative}
      </div>
    </FigureFrame>
  );

  if (!active) return posterView;

  return (
    <ScenePlayer
      scene={scene}
      legend={legend}
      readout={readout}
      statusLine={statusLine}
      textAlternative={textAlternative}
      method={sceneMethod}
      autoPlayOnMount={autoPlay}
      focusPlayOnMount
      initialStep={initialStep}
      anchorId={anchorId}
      className={className}
    >
      {stage}
    </ScenePlayer>
  );
}
