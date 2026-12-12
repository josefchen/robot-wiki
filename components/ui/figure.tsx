/* eslint-disable @next/next/no-img-element -- static export serves plain images */
import type { CSSProperties } from 'react';
import {
  FIGURE_TEXT_CLASS,
  FigureFrame,
  FigureStage,
} from '@/components/motion/figure-frame';
import { LogoMark } from '@/components/ui/logo-mark';
import { ORIGINAL_SCHEMATICS } from '@/components/ui/original-schematics';
import { MARK_PLACEMENT, markGeometry, markInk } from '@/lib/market-map-marks';
import { cx } from '@/lib/utils';
import type { FigureKind, SiteImage } from '@/data/schemas/image';

/**
 * Structured credit carried by a licensed content image. Rendered as a visible line inside the figure subtree with
 * the stable `data-image-credit` hook, naming creator, source and licence,
 * and linking to the original asset page and the licence.
 */
export type FigureCredit = {
  /** The noun the credit opens with, chosen by what the figure is. */
  kind: string;
  creator: string;
  sourceName: string;
  /**
   * The original asset page. Absent for site-created diagrams, where
   * there is no external original: the source is named in text instead.
   */
  sourceUrl?: string;
  licenceLabel: string;
  licenceUrl: string;
};

type FigureProps = {
  src: string;
  alt: string;
  caption: string;
  /**
   * What the figure is. It decides the plate the image sits on and whether
   * the figure names itself as an original schematic, so it is declared by
   * the registry rather than guessed from the file extension.
   */
  figureKind?: FigureKind;
  /**
   * The registry id this figure resolves. Emitted as `data-image-id` so a
   * rendered figure can be joined back to the entry that licensed it
   * instead of being matched on its src.
   */
  imageId?: string;
  credit?: FigureCredit;
  width?: number;
  height?: number;
  /**
   * Where a photograph's 3:2 crop anchors. `top` is for a portrait whose
   * subject's head sits in the top half, which a centred crop would cut.
   */
  cropFocus?: 'center' | 'top';
  /** Text for the right half of a comparison when small screens show the pairs in two rows. */
  secondPairAlt?: string;
  fullSizeLabel?: string;
  paperPanels?: SiteImage['paperPanels'];
  overviewOnWideScreens?: boolean;
  className?: string;
};

/**
 * The visible label a first-party diagram opens with.
 *
 * A drawing that is not a reproduction of a published figure has to say so, or
 * a reader has no way to tell an explanatory sketch from a mapping somebody
 * measured. The credit line already names Robot Wiki as the creator, but it
 * sits below the caption in small type and reads as attribution; this reads
 * as a classification, which is what the row asks for.
 */
const SCHEMATIC_LABEL = 'Original schematic';

const CREDIT_LINK_CLASS =
  'underline decoration-border-strong underline-offset-2 transition-colors hover:decoration-text';

function CreditLine({ credit, className }: { credit: FigureCredit; className: string }) {
  return (
    <span
      data-image-credit
      // Index-only exclusion: the credit is attribution chrome that
      // fused into search excerpts ("...guiding it by hand.Photo: Ims
      // / Wikimedia Commons. Licence: CC BY-SA 4.0."). It stays
      // VISIBLE here with both links; the licensing
      // guarantee is a rendered-DOM guarantee, untouched by this.
      // The caption above is content and stays indexed.
      data-pagefind-ignore
      className={className}
    >
      {credit.kind}: {credit.creator} /{' '}
      {credit.sourceUrl ? (
        <a
          href={credit.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-brand-control-id="control:link-focus"
          className={CREDIT_LINK_CLASS}
        >
          {credit.sourceName}
        </a>
      ) : (
        credit.sourceName
      )}
      . Licence:{' '}
      <a
        href={credit.licenceUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-brand-control-id="control:link-focus"
        className={CREDIT_LINK_CLASS}
      >
        {credit.licenceLabel}
      </a>
      .
    </span>
  );
}

/**
 * An original schematic is drawn inline in the shared figure frame, so its
 * labels sit on the stage type scale. The frame takes the drawing's own
 * kicker, takeaway headline, one-line caption and method: the registry
 * caption is the longer record and runs past the frame's caption limit.
 */
function SchematicFigure({
  imageId,
  alt,
  credit,
  className,
}: {
  imageId?: string;
  alt: string;
  credit?: FigureCredit;
  className?: string;
}) {
  const schematic = imageId ? ORIGINAL_SCHEMATICS[imageId] : undefined;
  if (!imageId || !schematic) {
    throw new Error(
      `Original schematic "${imageId ?? alt}" has no inline drawing in components/ui/original-schematics.tsx`,
    );
  }
  // A page shows each schematic once, so the image id keeps the caption id unique.
  const captionId = `${imageId}-schematic-caption`;
  return (
    <FigureFrame
      figureId={imageId}
      data-figure-kind="original-schematic"
      data-image-id={imageId}
      className={className}
      kicker={schematic.kicker}
      heading={schematic.heading}
      stage={
        <FigureStage>
          <span
            data-figure-label
            className="block pb-2 font-sans text-[12px] leading-normal text-text-dim"
          >
            {SCHEMATIC_LABEL}
          </span>
          {schematic.draw(alt, captionId)}
        </FigureStage>
      }
      caption={schematic.caption}
      captionProps={{ id: captionId }}
      method={schematic.method}
      source={
        credit ? <CreditLine credit={credit} className={FIGURE_TEXT_CLASS.source} /> : undefined
      }
    />
  );
}

export function Figure({
  src,
  alt,
  caption,
  figureKind = 'photograph',
  imageId,
  credit,
  width,
  height,
  cropFocus = 'center',
  secondPairAlt,
  fullSizeLabel,
  paperPanels,
  overviewOnWideScreens,
  className,
}: FigureProps) {
  if (figureKind === 'original-schematic') {
    return (
      <SchematicFigure imageId={imageId} alt={alt} credit={credit} className={className} />
    );
  }
  const mark = figureKind === 'official-mark';
  const photo = figureKind === 'photograph';
  const paper = figureKind === 'paper-figure';
  const pairAspect = paper && secondPairAlt && width && height ? `${width / 2} / ${height}` : undefined;
  // A multi-panel paper figure at least twice as wide as it is tall takes the
  // full measure, so its panels and labels stay legible; any other paper
  // figure takes the photograph width.
  const wide = paper && !!width && !!height && (Boolean(paperPanels) || width >= 2 * height);
  const image = (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={cx(
        // The border stays on the image rather than the crop box: a bordered
        // box holding an element is a surface the registry would govern.
        photo && 'h-full w-full rounded-md border border-border object-cover',
        photo && cropFocus === 'top' && 'object-top',
        paper && 'h-auto w-full border border-border bg-white',
        pairAspect && 'max-sm:aspect-(--paper-pair-aspect) max-sm:object-cover max-sm:object-left',
      )}
    />
  );
  return (
    <figure
      data-figure-kind={figureKind}
      data-image-id={imageId}
      data-brand-surface-id="surface:flat"
      data-brand-surface-level="flat"
      className={cx(
        'my-6',
        // Every photograph takes one width at a given viewport, whatever
        // column it sits in, so photos never read as page heroes.
        (photo || (paper && !wide)) && 'w-full max-w-[20rem] sm:max-w-[32rem]',
        wide && 'w-full',
        className,
      )}
    >
      {paper && paperPanels && width && height ? (
        <div data-paper-figure-frame="">
          {overviewOnWideScreens && <div className="hidden sm:block">{image}</div>}
          <div className={cx('grid gap-4', overviewOnWideScreens ? 'grid-cols-2 sm:hidden' : 'sm:grid-cols-2')}>
            {paperPanels.map((panel) => (
              <div key={panel.label}>
                <div className="relative overflow-hidden" style={{ aspectRatio: `${panel.width} / ${panel.height}` }}>
                  <img
                    src={src}
                    alt={panel.alt}
                    width={width}
                    height={height}
                    loading="lazy"
                    decoding="async"
                    className="absolute h-auto max-w-none"
                    style={{
                      width: `${100 * width / panel.width}%`,
                      left: `${-100 * panel.x / panel.width}%`,
                      top: `${-100 * panel.y / panel.height}%`,
                    }}
                  />
                </div>
                <span className="mt-1 block font-sans text-sm text-text">{panel.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : paper ? (
        <span
          data-paper-figure-frame=""
          className="block w-full"
          style={pairAspect ? { '--paper-pair-aspect': pairAspect } as CSSProperties : undefined}
        >
          {image}
          {pairAspect && (
            <img
              aria-hidden="true"
              data-paper-second-pair=""
              src={src}
              alt={secondPairAlt}
              width={width && width / 2}
              height={height}
              loading="lazy"
              decoding="async"
              className="mt-2 block w-full object-cover object-right sm:hidden"
              style={{ aspectRatio: pairAspect }}
            />
          )}
        </span>
      ) : mark ? (
        // A company mark is drawn plate-less in the one secondary ink, sized
        // by its measured artwork box, exactly as on the market map. Here the
        // ink layer is the credited file's own <img>, with its registry alt
        // and intrinsic size.
        <LogoMark
          file={src}
          label={alt}
          geometry={markGeometry(
            { file: src, width: width ?? 1, height: height ?? 1 },
            imageId ? MARK_PLACEMENT[imageId] : undefined,
            'credits',
          )}
          ink={markInk(imageId ?? null)}
          registered={{ width: width ?? 1, height: height ?? 1 }}
          className="max-w-full"
        />
      ) : (
        // One 3:2 crop for every photograph, filled rather than letterboxed.
        <span
          data-photo-frame=""
          className="block aspect-[3/2] w-full overflow-hidden rounded-md"
        >
          {image}
        </span>
      )}
      <figcaption className={FIGURE_TEXT_CLASS.caption + ' mt-2'}>
        {caption}
        {paper && (
          <span className="mt-1 block" data-pagefind-ignore>
            <a
              href={src}
              data-full-size-figure=""
              data-brand-control-id="control:link-focus"
              className="inline-flex min-h-8 items-center text-sm text-link underline underline-offset-2"
            >
              {fullSizeLabel ?? 'Open the full-size figure'}
            </a>
          </span>
        )}
      </figcaption>
      {credit ? (
        // The credit is the figure system's source line.
        <CreditLine credit={credit} className={FIGURE_TEXT_CLASS.source + ' mt-1 block'} />
      ) : null}
    </figure>
  );
}
