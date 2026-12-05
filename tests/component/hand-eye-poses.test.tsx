import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { HandEyePoses } from '@/components/interactive/hand-eye-poses';
import { CHART_DESCRIPTIONS } from '@/lib/chart-descriptions';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';
import { GEOMETRY, MAX_POSES, armDrawing, armFor, lookBetween, pegsFor, poseDirection } from '@/components/iso/figures/hand-eye-bench';

const records = widgetCitationRecords('HandEyePoses');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<HandEyePoses />, { wrapper: Wrapper });

describe('HandEyePoses', () => {
  it('leads with the kicker, the takeaway headline and a one-sentence caption', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('Hand-eye calibration');
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('Different wrist rotations reveal where the camera sits');
    expect(container.querySelector('[data-figure-caption]')).toHaveTextContent(
      'Set the count to 20 and switch wrist movements to see which sequence locates the camera.',
    );
  });

  it('starts with three varied poses and shows the attainable result in the static comparison', () => {
    const { container } = renderFigure();
    expect(screen.getByRole('button', { name: 'Turn and tilt' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('hand-eye-readout')).toHaveTextContent('3 poses with turns about different axes locate the mount');
    expect(screen.getByTestId('hand-eye-ring')).not.toHaveAttribute('data-open');
    expect(container.querySelectorAll('[data-peg]')).toHaveLength(3);
    const example = screen.getByRole('rowheader', { name: '3 to 20', hidden: true }).closest('tr');
    expect(example).toHaveTextContent('Offset along axis unknown');
    expect(example).toHaveTextContent('Mount can be located');
  });

  it('holds the count fixed while a change of motion reveals the missing offset', () => {
    const { container } = renderFigure();
    const slider = screen.getByRole('slider', { name: /Camera poses/ });
    fireEvent.change(slider, { target: { value: '20' } });
    const varied = screen.getByRole('button', { name: 'Turn and tilt' });
    const level = screen.getByRole('button', { name: 'Turn about one axis' });
    fireEvent.click(level);
    expect(level).toHaveAttribute('aria-pressed', 'true');
    expect(varied).toHaveAttribute('aria-pressed', 'false');
    expect(slider).toHaveAttribute('aria-valuetext', '20 level poses leave the camera height unknown.');
    expect(container.querySelectorAll('[data-peg]')).toHaveLength(20);
    expect(screen.getByTestId('hand-eye-ring')).toHaveAttribute('data-open');
    fireEvent.click(varied);
    expect(slider).toHaveAttribute('aria-valuetext', '20 poses with turns about different axes locate the mount.');
    expect(screen.getByTestId('hand-eye-ring')).not.toHaveAttribute('data-open');
  });

  it('explains why neither sequence locates the mount from one or two poses', () => {
    renderFigure();
    const slider = screen.getByRole('slider', { name: /Camera poses/ });
    for (const name of ['Turn about one axis', 'Turn and tilt']) {
      fireEvent.click(screen.getByRole('button', { name }));
      fireEvent.change(slider, { target: { value: '1' } });
      expect(slider).toHaveAttribute('aria-valuetext', '1 pose gives no motion to compare.');
      fireEvent.change(slider, { target: { value: '2' } });
      expect(slider).toHaveAttribute('aria-valuetext', '2 poses give only one turn.');
      expect(screen.getByTestId('hand-eye-ring')).toHaveAttribute('data-open');
    }
  });

  it('swings the arm to the chosen pose and closes the iris to its gap, ending on the drawing of that pose', async () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    renderFigure();
    const slider = screen.getByRole('slider', { name: /Camera poses/ });
    fireEvent.change(slider, { target: { value: '12' } });
    const blades = () => screen.getByTestId('hand-eye-blades').getAttribute('d');
    const target = armDrawing(armFor(poseDirection(11)), 0).pieces.find((piece) => piece.kind === 'fill' && piece.paint === 'blades');
    await waitFor(() => expect(blades()).toBe(target && 'd' in target ? target.d : ''), { timeout: 3000 });
    expect(screen.getByTestId('hand-eye-ring')).not.toHaveAttribute('data-open');
  });

  it('links the minimum and the plateau to their sources and describes the stage', () => {
    renderFigure();
    const hrefs = Array.from(screen.getByTestId('hand-eye-source').querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(records.map((r) => r.url));
    const stage = screen.getByRole('img', { name: /checkerboard on the bench/ });
    const registered = CHART_DESCRIPTIONS.find((entry) => entry.component === 'HandEyePoses');
    expect(registered).toBeDefined();
    expect(document.getElementById(stage.getAttribute('aria-describedby') ?? '')?.textContent).toBe(registered?.text);
  });
});

describe('HandEyePoses served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <HandEyePoses />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/classical/calibration/');
    expect(figures).toEqual(['hand-eye-poses']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});

describe('HandEyePoses bench model', () => {
  it('points the camera at the board from every pose, within the arm\'s reach, and spreads the turns over two axes', () => {
    const { TARGET, SHOULDER, LINKS, WRIST_RANGE } = GEOMETRY;
    const axes = new Set<string>();
    for (let i = 0; i < MAX_POSES; i++) {
      const look = poseDirection(i);
      const arm = armFor(look);
      // The wrist sits on the ray out of the board's centre, so the camera on it looks at that centre.
      const toWrist = arm.wrist.map((v, k) => v - TARGET[k]!);
      const length = Math.hypot(...toWrist);
      expect(length).toBeCloseTo(WRIST_RANGE, 6);
      toWrist.forEach((v, k) => expect(v / length).toBeCloseTo(look[k]!, 6));
      // Both links keep their lengths: the arm really reaches the wrist.
      expect(Math.hypot(...arm.elbow.map((v, k) => v - SHOULDER[k]!))).toBeCloseTo(LINKS[0], 6);
      expect(Math.hypot(...arm.wrist.map((v, k) => v - arm.elbow[k]!))).toBeCloseTo(LINKS[1], 6);
      axes.add(look[2].toFixed(2));
    }
    // The poses tilt by different amounts as well as turning round the board: turns about non-parallel axes.
    expect(axes.size).toBeGreaterThanOrEqual(3);
  });

  it('keeps the level sweep at one height throughout the motion between recorded poses', () => {
    const start = poseDirection(0, 'one-axis');
    for (let i = 1; i < MAX_POSES; i++) {
      const end = poseDirection(i, 'one-axis');
      expect(end[2]).toBeCloseTo(start[2], 9);
      const halfway = lookBetween(start, end, 0.5, 'one-axis');
      expect(halfway[2]).toBeCloseTo(start[2], 9);
      expect(Math.hypot(...halfway)).toBeCloseTo(1, 9);
      expect(lookBetween(start, end, 1, 'one-axis')[0]).toBeCloseTo(end[0], 9);
    }
    expect(pegsFor(7)).toHaveLength(7);
    expect(pegsFor(7).filter((peg) => peg.newest)).toHaveLength(1);
  });
});
