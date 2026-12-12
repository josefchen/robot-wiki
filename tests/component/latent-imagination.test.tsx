import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { seriesEncodingViolations, seriesEncodings, seriesNames } from '../helpers/series-encoding';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LatentImagination } from '@/components/interactive/latent-imagination';
import { READOUT_SETTLE_MS } from '@/components/motion/settled-speech';
import { REACH, ROUTE_R, SPREAD, angleOf, offsetOf, trackPoints } from '@/components/iso/figures/track-laying-bench';
import { MAX_HORIZON, imagineDeviation } from '@/lib/latent-imagination';

function deviationReadout(): number {
  const value = Number.parseFloat(screen.getByTestId('deviation-readout').textContent ?? '');
  expect(Number.isFinite(value)).toBe(true);
  return value;
}

const horizon = () => screen.getByRole('slider', { name: /how far ahead to imagine/i });
const accuracy = () => screen.getByRole('slider', { name: /how accurate each step is/i });
const adjustFold = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-figure-fold="adjust"]')!;
const methodFold = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-figure-fold="method"]')!;

describe('LatentImagination', () => {
  it('shows two plain sliders, with the model choice and reset under "Adjust more"', () => {
    const { container } = render(<LatentImagination />);
    expect(horizon()).toHaveValue('15');
    expect(horizon()).toHaveAttribute('aria-valuetext', '15 steps');
    expect(accuracy()).toHaveValue('2');
    expect(accuracy()).toHaveAttribute('aria-valuetext', '2.0% off per step');
    const fold = adjustFold(container);
    expect(within(fold).getByRole('button', { name: /^dreamer \(draws pictures\)$/i })).toHaveAttribute('aria-pressed', 'true');
    expect(within(fold).getByRole('button', { name: /^td-mpc2 \(no pictures\)$/i })).toHaveAttribute('aria-pressed', 'false');
    expect(within(fold).getByRole('button', { name: /^reset$/i })).toBeInTheDocument();
  });

  it('opens on the insight: the imagined track head is already off the real route 15 steps ahead', () => {
    render(<LatentImagination />);
    expect(screen.getByTestId('drift-note')).toHaveTextContent('15 steps ahead:');
    expect(screen.getByTestId('drift-note')).toHaveTextContent("ruler measures the blue tip's gap to the route");
    expect(screen.getByTestId('drift-bracket')).toBeInTheDocument();
    expect(Number(screen.getByTestId('drift-bracket').getAttribute('data-offset'))).toBeCloseTo(0.301 * SPREAD, 0);
    expect(Number(screen.getByTestId('imagined-head').getAttribute('data-offset'))).toBeCloseTo(0.301 * SPREAD, 0);
    const flags = screen.getByTestId('decoded-frames').querySelectorAll('[data-part="flag"]');
    expect([...flags].map((flag) => flag.getAttribute('data-step'))).toEqual(['4', '8', '11']);
    expect(screen.getByRole('img', { name: /imagined track 15 steps ahead, at 2\.0% off per step, ending 0\.301 units of toy deviation/ })).toBeInTheDocument();
  });

  it('lays one section per imagined step, each section ending where the model puts it', () => {
    const deviation = imagineDeviation({ epsilon: 0.02, horizon: MAX_HORIZON });
    const points = trackPoints(deviation, 15);
    expect(points).toHaveLength(16);
    expect(Math.hypot(...points[0]!)).toBeCloseTo(ROUTE_R, 6);
    points.forEach((point, k) => {
      expect(Math.hypot(point[0], point[1])).toBeCloseTo(ROUTE_R - SPREAD * deviation[k]!, 6);
      expect(Math.atan2(point[1], point[0])).toBeCloseTo(angleOf(k), 6);
    });
    // The hub's flange stops a track that drifts further than REACH, and the readout keeps the true number.
    expect(offsetOf(3.09)).toBe(REACH);
    expect(offsetOf(0.301)).toBeCloseTo(0.301 * SPREAD, 9);
  });

  it('lays the track again section by section from a reader control, and stops on request', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<LatentImagination />);
      const lay = screen.getByRole('button', { name: /lay the track/i });
      expect(lay).not.toHaveAttribute('aria-pressed');
      expect(lay).toHaveAttribute('data-brand-control-id', 'control:secondary-action');
      fireEvent.click(lay);
      const stop = screen.getByRole('button', { name: /stop laying/i });
      expect(stop).toBe(lay);
      const readout = container.querySelector('[data-readout]');
      expect(readout).toHaveTextContent('laying step 1 of 15 · 0.020');
      act(() => vi.advanceTimersByTime(140));
      expect(readout).toHaveTextContent('laying step 2 of 15 · 0.040');
      expect(screen.getByTestId('drift-note')).toHaveTextContent('2 steps ahead');
      fireEvent.click(stop);
      act(() => vi.advanceTimersByTime(700));
      expect(screen.getByRole('button', { name: /lay the track/i })).toBe(lay);
      expect(readout).toHaveTextContent('15 steps ahead · 0.301 toy units off the route');
    } finally {
      vi.useRealTimers();
    }
  });

  it('lets a reader with reduced motion inspect each section and restart at the end', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)', addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }));
    vi.useFakeTimers();
    try {
      const { container } = render(<LatentImagination defaultHorizon={3} />);
      const readout = container.querySelector('[data-readout]');
      const button = screen.getByRole('button', { name: 'Show step 1 of 3' });
      fireEvent.click(button);
      act(() => vi.advanceTimersByTime(1000));
      expect(readout).toHaveTextContent('Step 1 of 3 · 0.020');
      expect(screen.getByRole('img', { name: /imagined track 1 step ahead.*0\.020 units/ })).toBeInTheDocument();
      expect(screen.getByTestId('drift-note')).toHaveTextContent('1 step ahead');
      fireEvent.click(screen.getByRole('button', { name: 'Show step 2 of 3' }));
      expect(readout).toHaveTextContent('Step 2 of 3 · 0.040');
      fireEvent.click(screen.getByRole('button', { name: 'Show step 3 of 3' }));
      expect(readout).toHaveTextContent('3 steps ahead · 0.060');
      expect(button).toHaveTextContent('Show step 1 of 3');
      fireEvent.change(horizon(), { target: { value: '1' } });
      expect(button).toBeDisabled();
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it('grows the drift monotonically as the robot imagines further ahead', () => {
    render(<LatentImagination />);
    const at15 = deviationReadout();
    fireEvent.change(horizon(), { target: { value: '30' } });
    const at30 = deviationReadout();
    fireEvent.change(horizon(), { target: { value: '50' } });
    const at50 = deviationReadout();
    expect(at15).toBeCloseTo(0.301, 3);
    expect(at30).toBeGreaterThan(at15);
    expect(at50).toBeGreaterThan(at30);
  });

  it('stays close for a short look-ahead and says so', () => {
    render(<LatentImagination />);
    fireEvent.change(horizon(), { target: { value: '1' } });
    expect(screen.getByTestId('drift-note')).toHaveTextContent('1 step ahead:');
    expect(screen.getByTestId('drift-note')).toHaveTextContent('ruler shows a small gap to the real route');
    expect(screen.queryByTestId('drift-bracket')).toBeNull();
  });

  it('a sloppier step drifts faster, and far enough the imagined track runs into the hub', () => {
    render(<LatentImagination />);
    const sharp = deviationReadout();
    fireEvent.change(accuracy(), { target: { value: '6' } });
    expect(deviationReadout()).toBeGreaterThan(sharp);
    fireEvent.change(horizon(), { target: { value: '50' } });
    expect(screen.getByTestId('drift-note')).toHaveTextContent('the blue tip has run into the central hub');
    expect(Number(screen.getByTestId('imagined-head').getAttribute('data-offset'))).toBeCloseTo(REACH, 1);
    expect(screen.getByTestId('deviation-readout')).toHaveTextContent('3.09');
  });

  it('TD-MPC2 draws no pictures and reports the reward error instead', async () => {
    const user = userEvent.setup();
    const { container } = render(<LatentImagination />);
    await user.click(within(adjustFold(container)).getByRole('button', { name: /td-mpc2/i }));
    expect(screen.queryByTestId('decoded-frames')).toBeNull();
    expect(screen.getByTestId('decoder-free-note')).toHaveTextContent(/draws no pictures/i);
    expect(screen.getByTestId('reward-error-bars')).toHaveTextContent(/at step 4/);
    expect(screen.getByTestId('reward-error-readout')).toHaveTextContent('0.105');
    expect(screen.getByTestId('imagined-head')).toBeInTheDocument();
  });

  it('says the TD-MPC2 reward error in the stage readout, which the stage announcer speaks', async () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<LatentImagination />);
      const readout = container.querySelector('[data-readout]')!;
      expect(readout.textContent).toBe('15 steps ahead · 0.301 toy units off the route');
      fireEvent.click(within(adjustFold(container)).getByRole('button', { name: /td-mpc2/i }));
      expect(readout.textContent).toBe('15 steps ahead · 0.301 toy units off the route · reward error 0.105');
      expect(readout.textContent).toContain(screen.getByTestId('reward-error-readout').textContent!);
      await act(async () => {
        await Promise.resolve();
      });
      act(() => {
        vi.advanceTimersByTime(READOUT_SETTLE_MS + 60);
      });
      expect(container.querySelector('[data-anatomy-announcer]')!.textContent).toBe(readout.textContent);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reset restores the look-ahead, the step accuracy and the Dreamer view', async () => {
    const user = userEvent.setup();
    const { container } = render(<LatentImagination />);
    fireEvent.change(horizon(), { target: { value: '40' } });
    fireEvent.change(accuracy(), { target: { value: '5' } });
    await user.click(within(adjustFold(container)).getByRole('button', { name: /td-mpc2/i }));
    await user.click(within(adjustFold(container)).getByRole('button', { name: /^reset$/i }));
    expect(horizon()).toHaveValue('15');
    expect(accuracy()).toHaveValue('2');
    expect(screen.getByTestId('decoded-frames').querySelectorAll('[data-part="flag"]')).toHaveLength(3);
    expect(deviationReadout()).toBeCloseTo(0.301, 3);
  });

  it('keeps the recurrence, the deviation chart and its published-range band in "How this was made"', () => {
    const { container } = render(<LatentImagination />);
    const method = methodFold(container);
    expect(method).toHaveTextContent(/toy recurrence, not a measured model/);
    expect(within(method).getByRole('img', { name: /latent deviation versus imagination step/i })).toBeInTheDocument();
    expect(within(method).getByTestId('typical-range-band')).toBeInTheDocument();
    expect(within(method).getByTestId('deviation-curve')).toBeInTheDocument();
    expect(method).toHaveTextContent(/TD-MPC2 plans 3 steps, and DreamerV3 and DayDreamer imagine 15 or 16/);
    const details = method.querySelector<HTMLDetailsElement>('details[data-chart-form="state"]');
    expect(details?.open).toBe(true);
  });

  it('describes the track and the sampled deviation table for the current state', () => {
    const { container } = render(<LatentImagination />);
    const texts = [...container.querySelectorAll('[data-chart-description]')].map((el) => el.textContent ?? '');
    expect(texts.some((t) => /latent deviation grows from 0 at step 0 to 0\.301 units at the current 15-step horizon/.test(t))).toBe(true);
    expect(texts.some((t) => /imagines 15 steps ahead, at 2\.0% off per step, is 0\.301 units/.test(t))).toBe(true);
  });
});

describe('LatentImagination series encoding', () => {
  it('names every plotted series in the plot or the legend and tells each pair apart without colour', () => {
    const { container } = render(<LatentImagination />);
    expect(Object.keys(seriesEncodings(container)).sort()).toEqual(['deviation', 'typical-range']);
    // The curve is named by the y-axis title that names its quantity, the band by its own note.
    expect(seriesNames(container)).toEqual({
      deviation: ['how far off'],
      'typical-range': ['shaded: 3 to 16 steps, as in the papers'],
    });
    // Visible text tied to each series names it; no series vouches for itself with a marker attribute.
    expect(container.querySelector('[data-series-labelled]')).toBeNull();
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});
