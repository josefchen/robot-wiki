import { Figure } from '@/components/ui/figure';
import {
  creditNoun,
  figureKind,
  getImage,
  licenceLabel,
} from '@/data/images';

/**
 * Photographs whose 3:2 crop anchors at the top. The 2013 Atlas portrait is
 * about 1:1.38, so a centred crop keeps its waist and cuts the sensor head
 * that its caption and alt text name.
 */
const TOP_CROPPED = new Set([
  'atlas-darpa-frontview-2013',
  'puma-500-deutsches-museum',
  'atlas-darpa-testing-2013',
  'pr2-willow-garage-2010',
  'realsense-d435-depth-camera',
  'atlas-electric-hyundai-goyang-2026',
  'shadow-hand-lightbulb-2007',
  'uskin-tactile-allegro-hand-2021',
]);

/**
 * Registry-backed image resolver. MDX authors write <Image id="..."/> (the
 * mdx-components alias) and tsx pages render <ImageRef id="..."/>; both map
 * the id to the image registry and render the Figure primitive with the
 * caption, intrinsic dimensions, and the visible credit (creator, source,
 * licence, links) that the image contract requires.
 *
 * The figure's kind comes from the registry rather than from the file
 * extension. Extension was a lie in both directions: it credited an `.svg`
 * company mark on /credits as `Diagram: Fox Robotics` and a `.png` mark
 * beside it as `Photo:`, and it could never have named a schematic as one.
 */
export function ImageRef({ id }: { id: string }) {
  const image = getImage(id);
  if (!image) {
    // Unreachable in shipped content: scripts/validate-content.ts fails the
    // prebuild gate on unregistered image ids. Defensive fallback only.
    return (
      <span className="inline-flex items-center rounded-xs border border-err px-1.5 text-[0.72em] leading-5 text-err">
        missing image: {id}
      </span>
    );
  }
  return (
    <Figure
      src={image.file}
      alt={image.alt}
      caption={image.caption}
      figureKind={figureKind(image)}
      imageId={image.id}
      width={image.width}
      height={image.height}
      cropFocus={TOP_CROPPED.has(image.id) ? 'top' : 'center'}
      fullSizeLabel={image.fullSizeLabel}
      secondPairAlt={image.secondPairAlt}
      paperPanels={image.paperPanels}
      overviewOnWideScreens={image.overviewOnWideScreens}
      credit={{
        kind: creditNoun(image),
        creator: image.creator,
        sourceName: image.sourceName,
        sourceUrl: image.sourceUrl,
        licenceLabel: licenceLabel(image),
        licenceUrl: image.licenceUrl,
      }}
    />
  );
}
