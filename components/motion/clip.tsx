'use client';

/**
 * Clip: tier (b) of the motion language, a prerecorded cinematic clip.
 *
 * The clip is a plain native video: controls come from the browser, the
 * poster is the prerendered final frame, and preload is none so a page
 * view downloads a poster image, never video bytes. Playback starts only
 * on the reader's click, the clip ships without an audio track (so it can
 * never autoplay with sound), and the intrinsic width and height keep the
 * stage box identical at every viewport width. Captions ship as a WebVTT
 * track on the element and the whole transcript is an sr-only block bound
 * through aria-describedby, so the clip has a complete text alternative
 * without playing it.
 *
 * The clip sits in the shared figure frame, like the live scenes: the
 * kicker and the headline, one plain play button, the video on the stage,
 * one caption, the method in "How this was made", and the status note as
 * the source line. The play button drives the same native element, whose
 * own controls appear with the first frame: until then a full still stands
 * in for it, and a click on the still starts the run. A phone draws those
 * controls over the picture and its labels, so there the button and a tap
 * on the picture do their work. Without scripts the native controls are
 * there from the start. The clip is silent, so while a run is under way
 * the caption line shows the current beat's sentence, as it does for a
 * scene; before and after, it says why the run matters. The frame exports
 * the beats' word counts for the figure check the way a scene does. Under
 * reduced motion the button steps through the still end of each beat, then
 * back to the summary. A
 * playing clip pauses when it leaves the viewport or the tab hides,
 * matching the player contract the live scenes keep.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  INSTRUMENT_PRIMARY_CONTROL_CLASS,
  InstrumentFigure,
} from '@/components/ui/instrument';
import { useMediaQuery } from '@/components/motion/use-media-query';
import { usePrefersReducedMotion } from '@/components/motion/use-reduced-motion';
import { useHydrated } from '@/components/ui/use-hydrated';
import { words } from '@/lib/figure-system-paint';
import { getMotionClip, type MotionClipBeat } from '@/lib/motion-clips';

export interface ClipProps {
  /** The clip to mount, by id in motion-clips.json. */
  id: string;
  className?: string;
}

/** How far before a beat's end its still sits, so the seek lands inside it. */
const STILL_LEAD_S = 0.05;

/** When a beat ends, in seconds from the start of the clip. */
function beatEnd(beats: readonly MotionClipBeat[], index: number): number {
  return beats.slice(0, index + 1).reduce((sum, beat) => sum + beat.durationMs, 0) / 1000;
}

/** The beat on screen at a moment of the clip. */
function beatAt(beats: readonly MotionClipBeat[], seconds: number): number {
  const index = beats.findIndex((_, i) => seconds < beatEnd(beats, i));
  return index === -1 ? beats.length - 1 : index;
}

/** Pause on one frame. Nothing is fetched until the reader asks, and a seek alone does not start it. */
function showFrame(video: HTMLVideoElement, seconds: number): void {
  video.pause();
  if (video.readyState === video.HAVE_NOTHING && video.preload !== 'auto') {
    video.preload = 'auto';
    video.load();
  }
  video.currentTime = seconds;
}

export function Clip({ id, className }: ClipProps) {
  const clip = getMotionClip(id);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const interactive = useHydrated();
  const [posterVisible, setPosterVisible] = useState(true);
  const [playing, setPlaying] = useState(false);
  // The beat on screen during a run; null before a run starts and after it ends.
  const [beatIndex, setBeatIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const phone = useMediaQuery('(hover: none)') && !reducedMotion;

  // The reader may have started the native player before the scripts arrived.
  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video) {
      setPosterVisible(video.readyState < video.HAVE_CURRENT_DATA);
      setPlaying(!video.paused && !video.ended);
    }
  }, [setPosterVisible, setPlaying]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      // play() rejects when the browser refuses playback; the button then
      // stays on "Play the run" because no play event arrives.
      void video.play()?.catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  };

  const nextStill = beatIndex === null ? 0 : beatIndex + 1;
  const showNextStill = () => {
    if (!videoRef.current) return;
    if (nextStill === clip.beats.length) {
      setBeatIndex(null);
      return;
    }
    showFrame(videoRef.current, beatEnd(clip.beats, nextStill) - STILL_LEAD_S);
    setBeatIndex(nextStill);
  };

  // The still covers the player until its first frame is ready.
  const waiting = interactive && posterVisible;

  // Pause offscreen and on hidden tabs: the reader's attention, and the
  // machine's frame budget, are not spent on a clip nobody is watching.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const pauseIfPlaying = () => {
      if (!video.paused) video.pause();
    };
    const onVisibility = () => {
      if (document.hidden) pauseIfPlaying();
    };
    document.addEventListener('visibilitychange', onVisibility);
    // The scene player made this exact call before: environments without
    // an IntersectionObserver (older embedders, test runners) still get
    // the visibility pause, they just lose the offscreen pause.
    if (typeof IntersectionObserver === 'undefined') {
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) pauseIfPlaying();
        }
      },
      { threshold: 0 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const alternativeId = `motion-clip-${clip.id}-text`;

  return (
    <InstrumentFigure
      as="div"
      figureId={`clip:${clip.id}`}
      data-motion-clip={clip.id}
      data-figure-beat-words={clip.beats
        .map((beat) => words(beat.caption))
        .join(' ')}
      data-pagefind-ignore
      role="region"
      aria-label={`Cinematic clip: ${clip.title}`}
      aria-describedby={alternativeId}
      className={className}
      kicker={clip.kicker}
      heading={clip.headline}
      controls={
        !interactive ? undefined : reducedMotion && !playing ? (
          <ClipStepButton
            next={nextStill + 1}
            count={clip.beats.length}
            onStep={showNextStill}
          />
        ) : (
          <ClipPlayButton playing={playing} onToggle={togglePlay} />
        )
      }
      stage={
        <FigureStage data-motion-clip-stage>
          <div className="relative">
            <video
              ref={attachVideo}
              // The controls stand aside for the still, on a phone, and while
              // the button steps through the beats.
              controls={!waiting && !phone && !(reducedMotion && beatIndex !== null && !playing)}
              onClick={waiting || phone ? (reducedMotion ? showNextStill : togglePlay) : undefined}
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              disableRemotePlayback
              preload="none"
              poster={clip.files.poster}
              onLoadedData={() => setPosterVisible(false)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                setBeatIndex(null);
              }}
              onTimeUpdate={(event) => {
                const { currentTime, ended } = event.currentTarget;
                if (!ended && currentTime > 0) setBeatIndex(beatAt(clip.beats, currentTime));
              }}
              width={clip.width}
              height={clip.height}
              playsInline
              aria-label={`${clip.title} (${clip.status})`}
              aria-describedby={alternativeId}
              className={`block h-auto w-full${waiting || phone ? ' cursor-pointer' : ''}`}
            >
              <source src={clip.files.webm} type="video/webm" />
              <source src={clip.files.mp4} type="video/mp4" />
              <track
                kind="captions"
                src={clip.files.vtt}
                srcLang="en"
                label="Captions"
              />
            </video>
            {waiting && (
              // Chrome can draw an idle spinner over a native poster even
              // after the PNG has loaded, so this inert still covers it until
              // the first frame has decoded.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                data-motion-clip-poster
                src={clip.files.poster}
                alt={`${clip.title}: final frame`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 block h-full w-full"
              />
            )}
          </div>
        </FigureStage>
      }
      caption={
        <ClipCaption
          text={beatIndex === null ? clip.teaches : clip.beats[beatIndex].caption}
          isBeat={beatIndex !== null}
          others={interactive ? [clip.teaches, ...clip.beats.map((beat) => beat.caption)] : []}
        />
      }
      captionProps={{ 'aria-live': 'polite', 'data-testid': 'motion-clip-caption' }}
      method={clip.method.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      source={clip.statusNote}
    >
      <div id={alternativeId} className="sr-only">
        {clip.textAlternative}
      </div>
    </InstrumentFigure>
  );
}

function ClipPlayButton({
  playing,
  onToggle,
}: {
  playing: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      data-brand-control-id="control:secondary-action"
      data-pagefind-ignore
      data-testid="motion-clip-play"
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'Pause the run' : 'Play the run'}
      className={INSTRUMENT_PRIMARY_CONTROL_CLASS}
    >
      {playing ? 'Pause' : 'Play the run'}
    </button>
  );
}

/** The current sentence, in a line block tall enough for every other one, so the page below holds still. */
function ClipCaption({ text, isBeat, others }: { text: string; isBeat: boolean; others: string[] }) {
  return (
    <span className="grid">
      <span data-motion-clip-beat={isBeat || undefined} className="[grid-area:1/1]">
        {text}
      </span>
      {others.filter((other) => other !== text).map((other) => (
        <span key={other} aria-hidden="true" className="invisible [grid-area:1/1]">
          {other}
        </span>
      ))}
    </span>
  );
}

function ClipStepButton({
  next,
  count,
  onStep,
}: {
  next: number;
  count: number;
  onStep: () => void;
}) {
  return (
    <button
      data-brand-control-id="control:secondary-action"
      data-pagefind-ignore
      data-testid="motion-clip-step"
      type="button"
      onClick={onStep}
      className={INSTRUMENT_PRIMARY_CONTROL_CLASS}
    >
      {next > count ? 'Show the summary' : `Show step ${next} of ${count}`}
    </button>
  );
}
