import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FIGURE_TEXT_CLASS } from '@/components/motion/figure-frame';
import { Figure } from '@/components/ui/figure';
import { ORIGINAL_SCHEMATICS } from '@/components/ui/original-schematics';
import { ImageRef } from '@/components/mdx/image-ref';
import { figureKind, getImage, IMAGES, licenceLabel, type SiteImage } from '@/data/images';
import { MARK_PLACEMENT } from '@/lib/market-map-marks';

/**
 * The registry-backed figure: intrinsic
 * dimensions on the img, and a visible credit naming creator, source and
 * licence, with the source link pointing at the registry's source URL.
 */

const entry = getImage('franka-emika-panda-cebit-2017') as SiteImage;

describe('Figure with a registry credit', () => {
  function renderFigure() {
    return render(
      <Figure
        src={entry.file}
        alt={entry.alt}
        caption={entry.caption}
        width={entry.width}
        height={entry.height}
        credit={{
          kind: 'Photo',
          creator: entry.creator,
          sourceName: entry.sourceName,
          sourceUrl: entry.sourceUrl,
          licenceLabel: licenceLabel(entry),
          licenceUrl: entry.licenceUrl,
        }}
      />,
    );
  }

  it('renders the image with intrinsic width and height', () => {
    renderFigure();
    const img = screen.getByRole('img', { name: entry.alt });
    expect(img).toHaveAttribute('width', String(entry.width));
    expect(img).toHaveAttribute('height', String(entry.height));
    expect(img).toHaveAttribute('src', entry.file);
  });

  it('renders a visible credit naming creator, source and licence', () => {
    renderFigure();
    const credit = document.querySelector('[data-image-credit]');
    expect(credit).not.toBeNull();
    expect(credit!.textContent).toContain(entry.creator);
    expect(credit!.textContent).toContain(entry.sourceName);
    expect(credit!.textContent).toContain('CC BY-SA 4.0');
  });

  it('links the credit to the original source URL and the licence', () => {
    renderFigure();
    const credit = document.querySelector('[data-image-credit]')!;
    const anchors = Array.from(credit.querySelectorAll('a'));
    const sourceLink = anchors.find((a) => a.getAttribute('href') === entry.sourceUrl);
    expect(sourceLink).toBeDefined();
    expect(sourceLink).toHaveAttribute('target', '_blank');
    expect(sourceLink!.getAttribute('rel')).toContain('noopener');
    const licenceLink = anchors.find((a) => a.getAttribute('href') === entry.licenceUrl);
    expect(licenceLink).toBeDefined();
  });
});

describe('ImageRef (registry resolver)', () => {
  it('resolves a registered id to the full figure with credit', () => {
    render(<ImageRef id="franka-emika-panda-cebit-2017" />);
    expect(screen.getByRole('img', { name: entry.alt })).toBeInTheDocument();
    expect(document.querySelector('[data-image-credit]')!.textContent).toContain(
      entry.sourceName,
    );
  });

  it('names a site-created diagram in text with no external source link', () => {
    const diagram = getImage('covariate-shift') as SiteImage;
    expect(diagram.sourceUrl).toBeUndefined();
    render(<ImageRef id="covariate-shift" />);
    const credit = document.querySelector('[data-image-credit]')!;
    expect(credit.textContent).toContain('Robot Wiki contributors');
    expect(credit.textContent).toContain('Robot Wiki (original diagram)');
    expect(credit.textContent).toContain('CC BY 4.0');
    // The only anchor in the credit is the licence deed; nothing links to
    // an inaccessible "original".
    const anchors = Array.from(credit.querySelectorAll('a'));
    expect(anchors).toHaveLength(1);
    expect(anchors[0]).toHaveAttribute('href', diagram.licenceUrl);
  });

  it('renders a named fallback for an unknown id', () => {
    render(<ImageRef id="no-such-image" />);
    expect(screen.getByText(/no-such-image/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

/**
 * The figure treatment. A schematic draws on the light page
 * stage and says what it is; a photograph is not a schematic, and neither
 * loses its caption or its credit to the change.
 */
describe('figure treatment by kind', () => {
  it('draws a schematic on the light page stage that identifies itself', () => {
    render(<ImageRef id="covariate-shift" />);
    const figure = document.querySelector('figure')!;
    expect(figure).toHaveAttribute('data-figure-kind', 'original-schematic');

    const surface = figure.querySelector('[data-brand-surface-id]')!;
    expect(surface).not.toBeNull();
    expect(surface).toHaveAttribute('data-brand-surface-id', 'surface:flat');
    // The drawing is on the stage itself, named by the registry alt text.
    const drawing = surface.querySelector('svg[role="img"]')!;
    expect(drawing).not.toBeNull();
    expect(drawing).toHaveAttribute(
      'aria-label',
      (getImage('covariate-shift') as SiteImage).alt,
    );
    expect(figure).toHaveAttribute('data-figure-frame', 'covariate-shift');

    const label = figure.querySelector('[data-figure-label]')!;
    expect(label.textContent).toBe('Original schematic');
    // A word label, so the sans at the 12 px stage size (figure standard
    // of 10 October 2026; it was 14 px); mono is
    // kept for numeric readouts.
    expect(label.className).toContain('font-sans');
    expect(label.className).toContain('text-[12px]');
    // The label is on the stage, so it reads as the drawing's own label
    // rather than as another line of body prose.
    expect(surface.contains(label)).toBe(true);
  });

  it('leaves a photograph on the page surface with no schematic claim', () => {
    render(<ImageRef id="franka-emika-panda-cebit-2017" />);
    const figure = document.querySelector('figure')!;
    expect(figure).toHaveAttribute('data-figure-kind', 'photograph');
    expect(figure.querySelector('[data-brand-surface-id]')).toBeNull();
    expect(figure.querySelector('[data-figure-label]')).toBeNull();
  });

  it('crops every photograph to 3:2, anchoring the tall Atlas portrait at its head', () => {
    const { unmount } = render(<ImageRef id="franka-emika-panda-cebit-2017" />);
    const frame = document.querySelector('[data-photo-frame]')!;
    expect(frame.className).toContain('aspect-[3/2]');
    expect(frame.querySelector('img')!.className).toContain('object-cover');
    expect(frame.querySelector('img')!.className).not.toContain('object-top');
    unmount();
    render(<ImageRef id="atlas-darpa-frontview-2013" />);
    const atlas = document.querySelector('[data-photo-frame] img')!;
    expect(atlas.className).toContain('object-cover');
    expect(atlas.className).toContain('object-top');
  });

  it('shows a paper figure whole and full width when it is a wide strip', () => {
    // A composite figure from a paper is never cropped and is credited as a
    // paper figure. One at least twice as wide as tall takes the full measure
    // so its panels stay legible; a squarer one takes the photograph width.
    const cases = [['dreamerv3-open-loop-quadruped-2023', true], ['aloha-2-workcell-2024', false]] as const;
    for (const [id, wide] of cases) {
      const image = getImage(id) as SiteImage;
      expect(image.width >= 2 * image.height, id).toBe(wide);
      const { unmount } = render(<ImageRef id={id} />);
      const figure = document.querySelector('figure')!;
      expect(figure, id).toHaveAttribute('data-figure-kind', 'paper-figure');
      expect(figure.querySelector('[data-photo-frame]'), id).toBeNull();
      const img = figure.querySelector('[data-paper-figure-frame] img')!;
      expect(img.className, id).toContain('h-auto');
      expect(img.className, id).not.toContain('object-cover');
      expect(figure.className.includes('sm:max-w-[32rem]'), id).toBe(!wide);
      expect(document.querySelector('[data-image-credit]')!.textContent, id).toMatch(/^Paper figure: /);
      unmount();
    }
  });

  it('gives each paper figure one named link to the full file, including panel excerpts', () => {
    const paperFigures = IMAGES.filter(image => figureKind(image) === 'paper-figure');
    const names = new Set<string>();
    for (const image of paperFigures) {
      const { container, unmount } = render(<ImageRef id={image.id} />);
      const links = container.querySelectorAll('a[data-full-size-figure]');
      expect(links, image.id).toHaveLength(1);
      expect(links[0], image.id).toHaveAccessibleName(image.fullSizeLabel);
      expect(links[0], image.id).toHaveAttribute('href', image.file);
      expect(image.fullSizeLabel, image.id).toBeTruthy();
      names.add(links[0].textContent!);
      unmount();
    }
    expect(names.size).toBe(paperFigures.length);
  });

  it('keeps the caption and sets the credit in the source-metadata face', () => {
    render(<ImageRef id="covariate-shift" />);
    const figure = document.querySelector('figure')!;
    const caption = figure.querySelector('figcaption')!;
    // A schematic's frame carries its drawing's one caption line; the
    // registry caption stays the record and is longer than a frame allows.
    const own = ORIGINAL_SCHEMATICS['covariate-shift'].caption;
    expect(caption.textContent).toBe(own);
    expect(own.split(/\s+/).length).toBeLessThanOrEqual(20);
    expect(caption.className).toContain('font-sans');
    const credit = figure.querySelector('[data-image-credit]')!;
    // The credit is the figure's source line: the brand sans at 12px, the
    // same class every figure frame uses for its source.
    for (const token of FIGURE_TEXT_CLASS.source.split(' ')) {
      expect(credit.className).toContain(token);
    }
  });

  it('opens each credit with the noun the registry declares', () => {
    const { unmount } = render(<ImageRef id="covariate-shift" />);
    expect(
      document.querySelector('[data-image-credit]')!.textContent,
    ).toMatch(/^Diagram: /);
    unmount();

    render(<ImageRef id="puma-560-nasa-ames" />);
    expect(
      document.querySelector('[data-image-credit]')!.textContent,
    ).toMatch(/^Photo: /);
  });

  it('credits a company mark as a logo whatever it ships as', () => {
    // /credits renders every registered image through this resolver. While
    // the noun came from the file extension it credited the vector mark as
    // "Diagram:" and the raster mark beside it as "Photo:".
    for (const id of ['nvidia-logo', 'physical-intelligence-logo']) {
      const { unmount } = render(<ImageRef id={id} />);
      const figure = document.querySelector('figure')!;
      expect(figure, id).toHaveAttribute('data-figure-kind', 'official-mark');
      expect(
        document.querySelector('[data-image-credit]')!.textContent,
        id,
      ).toMatch(/^Logo: /);
      expect(figure.querySelector('[data-figure-label]'), id).toBeNull();
      unmount();
    }
  });

  it('draws a credited mark as its own registered <img>, masked in the one ink', () => {
    // /credits credits the file itself: the mark's ink layer
    // is that file's <img>, with the registry alt and intrinsic size, and it
    // paints only the ink through the mask of its own file, cropped to the
    // measured artwork box (engineai-logo has one; nvidia-logo fills its file).
    for (const [id, cropped] of [['nvidia-logo', false], ['engineai-logo', true]] as const) {
      const image = getImage(id) as SiteImage;
      const { unmount } = render(<ImageRef id={id} />);
      const figure = document.querySelector('figure')!;
      const images = figure.querySelectorAll('img');
      expect(images, id).toHaveLength(1);
      const img = images[0];
      const mark = figure.querySelector('[data-logo-mark]')!;
      expect(figure.querySelectorAll('[data-logo-mark]'), id).toHaveLength(1);
      expect(mark.contains(img), id).toBe(true);
      // One accessible name, on the image: the box around it is not named again.
      expect(mark, id).not.toHaveAttribute('role');
      expect(mark, id).not.toHaveAttribute('aria-label');
      expect(img, id).toHaveAttribute('data-logo-ink', '');
      expect(img, id).not.toHaveAttribute('aria-hidden');
      expect(img, id).toHaveAttribute('src', image.file);
      expect(img, id).toHaveAttribute('alt', image.alt);
      expect(img, id).toHaveAttribute('width', String(image.width));
      expect(img, id).toHaveAttribute('height', String(image.height));
      expect(screen.getByRole('img', { name: image.alt }), id).toBe(img);
      // Painted as the ink, never as the file: the ink class, the file as
      // its mask, and the file's own pixels set outside the element.
      expect(img.className, id).toContain('bg-text-dim');
      expect(img.className, id).toContain('object-none');
      expect(img.style.objectPosition, id).toBe('-100000px -100000px');
      expect(img.style.maskImage, id).toBe(`url("${image.file}")`);
      expect(img.style.filter, id).toBe('');
      // The mask is the file scaled by file / artwork box and positioned so
      // the box's margins fall outside: exactly the file when there is no box.
      const box = MARK_PLACEMENT[id].box ?? [0, 0, 1, 1];
      expect(MARK_PLACEMENT[id].box !== null, id).toBe(cropped);
      const [sizeX, sizeY] = img.style.maskSize.split(' ').map(Number.parseFloat);
      const [atX, atY] = img.style.maskPosition.split(' ').map(Number.parseFloat);
      expect(sizeX, id).toBeCloseTo(100 / (box[2] - box[0]), 0);
      expect(sizeY, id).toBeCloseTo(100 / (box[3] - box[1]), 0);
      if (cropped) {
        expect(atX, id).toBeCloseTo((100 * box[0]) / (box[0] + 1 - box[2]), 0);
        expect(atY, id).toBeCloseTo((100 * box[1]) / (box[1] + 1 - box[3]), 0);
      } else {
        expect([atX, atY], id).toEqual([0, 0]);
      }
      unmount();
    }
  });

  it('renders the attribution sentence the registry records', () => {
    render(<ImageRef id="franka-emika-panda-cebit-2017" />);
    const credit = document.querySelector('[data-image-credit]')!;
    const rendered = credit.textContent!.replace(/\s+/g, ' ').trim();
    expect(rendered).toBe(entry.attributionText);
  });
});
