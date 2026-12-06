'use client';

import dynamic from 'next/dynamic';
import { useHydrated } from '@/components/ui/use-hydrated';
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { MouseEvent } from 'react';
import type { URDFRobot } from 'urdf-loader';
import { FigureFrame, FigureStage } from '@/components/motion/figure-frame';
import { SceneErrorBoundary } from '@/components/three/scene-error-boundary';
import type { ModelStill } from '@/lib/robots-in-3d-page';
import { isWebGLAvailable } from '@/lib/webgl';
import './model-viewer.css';

// Client-only and loaded on demand: three.js, the URDF and the meshes reach
// the page only after the reader presses "Load model".
const ModelScene = dynamic(() => import('./model-scene'), { ssr: false });

export type ModelViewerProps = {
  /** The record's id. */
  id: string;
  product: string;
  /** Mesh count and shipped size, shown before loading. */
  summary: string;
  heading: string;
  caption: string;
  /** The canvas's text alternative. */
  alt: string;
  /** The shipped URDF's address on the site. */
  urdf: string;
  /** The opening view, rendered from the same files, shown until the model has drawn. */
  still: ModelStill;
};

export type ViewerState =
  | { kind: 'idle' }
  | { kind: 'loading'; loaded: number; total: number }
  | { kind: 'loaded'; robot: URDFRobot; total: number }
  | { kind: 'failed'; failed: number; meshes: number }
  | { kind: 'viewer-failed' }
  | { kind: 'unavailable' };

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function subscribeReducedMotion(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener?.('change', onChange);
  return () => query.removeEventListener?.('change', onChange);
}
const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION).matches;

/** The status line while the files arrive. */
export function loadingText({ loaded, total }: { loaded: number; total: number }): string {
  return total > 0 ? `Loading model parts, ${loaded} of ${total}` : 'Loading the model';
}

/** What the frame says when the model did not assemble. */
export function failedText({ failed, meshes }: { failed: number; meshes: number }): string {
  if (meshes === 0) return 'The 3D model file failed to load.';
  return `Failed to load ${failed} of ${meshes} parts.`;
}

/**
 * One maker model in the site's figure frame. The frame holds its height in
 * every state: before loading it shows the still of the opening view with
 * the model's size and "Load model" over it; then the loading line over the
 * still; then the model, with its hint and "Reset view", which replaces the
 * still once the fitted model has drawn. A failed load keeps the still
 * in place and gives the reason beside it.
 * Until that frame the canvas is mounted but hidden and the loading line
 * stays, so the still is the only picture. Nothing 3D is fetched before the
 * press. `data-state` on the root names the state and `data-drawn` appears
 * once a frame of the fitted model has rendered; browser checks wait on both.
 */
export function ModelViewer({ id, product, summary, heading, caption, alt, urdf, still }: ModelViewerProps) {
  const hydrated = useHydrated();
  const [state, setState] = useState<ViewerState>({ kind: 'idle' });
  const [drawn, setDrawn] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const stageRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const keyboardLoad = useRef(false);
  const resetRef = useRef<HTMLButtonElement>(null);

  // Remember who owned focus before React removes the old control. A reader
  // who tabs away while the model loads keeps their place in the page.
  const rememberFocus = useCallback(() => {
    moveFocus.current = stageRef.current?.contains(document.activeElement) ?? false;
  }, []);
  // React calls the ref with the actual control during the DOM commit. It
  // stays attached during progress updates, so they never interrupt the reader.
  const focusReplacement = useCallback((element: HTMLElement | null) => {
    if (!element || !moveFocus.current) return;
    moveFocus.current = false;
    const active = document.activeElement;
    if (active === document.body || stageRef.current?.contains(active)) {
      element.focus({ preventScroll: true });
    }
  }, []);

  // Keyboard activation should put the camera under the reader's control.
  // A pointer activation leaves wheel and touch scrolling available on the page.
  useLayoutEffect(() => {
    if (!drawn || state.kind !== 'loaded' || !resetRef.current) return;
    const canvas = keyboardLoad.current ? stageRef.current?.querySelector('canvas') : null;
    focusReplacement(canvas ?? resetRef.current);
  }, [drawn, state.kind, focusReplacement]);

  const onViewerError = useCallback(() => {
    rememberFocus();
    setState({ kind: 'viewer-failed' });
  }, [rememberFocus]);

  const load = useCallback(async (event: MouseEvent<HTMLButtonElement>) => {
    keyboardLoad.current = event.detail === 0;
    moveFocus.current = true;
    if (!isWebGLAvailable()) {
      setState({ kind: 'unavailable' });
      return;
    }
    setDrawn(false);
    setState({ kind: 'loading', loaded: 0, total: 0 });
    const loader = await import('@/components/three/load-urdf-model').catch(() => null);
    if (!loader) {
      onViewerError();
      return;
    }
    try {
      const model = await loader.loadUrdfModel(urdf, (loaded, total) =>
        setState((current) => (current.kind === 'loading' ? { kind: 'loading', loaded, total } : current)),
      );
      setState((current) => ({ kind: 'loaded', robot: model.robot, total: current.kind === 'loading' ? current.total : 0 }));
    } catch (error) {
      const failure = error instanceof loader.UrdfModelError ? error : { failed: 0, meshes: 0 };
      rememberFocus();
      setState({ kind: 'failed', failed: failure.failed, meshes: failure.meshes });
    }
  }, [urdf, onViewerError, rememberFocus]);

  const onDrawn = useCallback(() => {
    rememberFocus();
    setDrawn(true);
  }, [rememberFocus]);
  const pending = state.kind === 'loaded' && !drawn;
  const live = state.kind === 'loaded' && drawn;
  const progress = state.kind === 'loading' ? state : pending ? { loaded: state.total, total: state.total } : null;

  return (
    <FigureFrame
      figureId={`model-${id}`}
      data-model-viewer={id}
      data-state={state.kind}
      data-drawn={live ? '' : undefined}
      heading={heading}
      caption={caption}
      stage={
        <FigureStage>
          <div ref={stageRef} className="mv-stage" data-testid="model-stage">
            {!live ? (
              <picture className="mv-still">
                <source media={still.wide.media} srcSet={still.wide.src} width={still.wide.width} height={still.wide.height} />
                <img
                  src={still.square.src}
                  alt={still.alt}
                  width={still.square.width}
                  height={still.square.height}
                  decoding="async"
                  data-model-still=""
                />
              </picture>
            ) : null}

            {state.kind === 'idle' ? (
              <div className="mv-load">
                {hydrated && (
                  <button
                    type="button"
                    className="mv-btn"
                    data-brand-control-id="control:primary-action"
                    aria-describedby={`${id}-name ${id}-summary`}
                    onClick={load}
                  >
                    Load model
                  </button>
                )}
                <p className="mv-summary">
                  <span id={`${id}-name`} className="sr-only">
                    {product},{' '}
                  </span>
                  <span id={`${id}-summary`}>{summary}</span>
                </p>
              </div>
            ) : null}

            {progress ? (
              <div className="mv-load">
                <p ref={focusReplacement} tabIndex={-1} role="status" className="mv-status" data-loading="">
                  {loadingText(progress)}
                </p>
              </div>
            ) : null}

            {state.kind === 'failed' ? (
              <div className="mv-load mv-feedback">
                <p id={`${id}-error`} role="status" className="mv-status">
                  {failedText(state)}
                </p>
                <button
                  ref={focusReplacement}
                  type="button"
                  className="mv-text"
                  aria-describedby={`${id}-error`}
                  data-brand-control-id="control:secondary-action"
                  onClick={load}
                >
                  Try again
                </button>
              </div>
            ) : null}

            {state.kind === 'unavailable' ? (
              <div className="mv-load mv-feedback">
                <p ref={focusReplacement} tabIndex={-1} role="status" className="mv-status" data-testid="webgl-unavailable">
                  Still image. WebGL is unavailable.
                </p>
              </div>
            ) : null}

            {state.kind === 'viewer-failed' ? (
              <div className="mv-load mv-feedback">
                <p id={`${id}-error`} role="status" className="mv-status">The 3D viewer could not start.</p>
                <button ref={focusReplacement} type="button" className="mv-text" aria-describedby={`${id}-error`} onClick={() => window.location.reload()}>
                  Reload page
                </button>
              </div>
            ) : null}

            {state.kind === 'loaded' ? (
              <>
                <SceneErrorBoundary fallback={null} onError={onViewerError}>
                  {/* Keep the drawing surface sized while the still covers its first frame. */}
                  <div
                    className="absolute inset-0"
                    data-testid="model-scene"
                    inert={!drawn}
                    aria-hidden={drawn ? undefined : true}
                    style={drawn ? undefined : { opacity: 0 }}
                  >
                    <ModelScene
                      robot={state.robot}
                      label={alt}
                      resetToken={resetToken}
                      reducedMotion={reducedMotion}
                      onDrawn={onDrawn}
                      onStartFailure={onViewerError}
                    />
                  </div>
                </SceneErrorBoundary>
                {drawn ? (
                  <>
                    <p className="mv-hint" aria-hidden="true">
                      <span className="mv-hint-keys">Arrow keys turn the view. + and − zoom.</span>
                      <span className="mv-hint-mouse">Drag to turn. Click, then scroll to zoom.</span>
                      <span className="mv-hint-touch">Tap, then drag to turn and pinch to zoom.</span>
                    </p>
                    <button
                      ref={resetRef}
                      type="button"
                      className="mv-text mv-reset"
                      data-brand-control-id="control:secondary-action"
                      onClick={() => setResetToken((token) => token + 1)}
                    >
                      Reset view
                    </button>
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        </FigureStage>
      }
    />
  );
}
