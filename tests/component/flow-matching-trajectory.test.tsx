import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { FlowMatchingTrajectory } from '@/components/interactive/flow-matching-trajectory';
import {
  GOOD_MOVE_RADIUS,
  MAX_STEPS,
  MIN_STEPS,
  endpointDispersion,
  generateFlowField,
} from '@/lib/flow-matching';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';

const slider = () => screen.getByRole('slider', { name: /integration steps/i });
const result = () => screen.getByTestId('fm-area-result');
const stage = (container: HTMLElement) => container.querySelector('[data-figure-stage] svg')!;
const labels = (container: HTMLElement) =>
  [...stage(container).querySelectorAll('text')].map((text) => text.textContent);

describe('FlowMatchingTrajectory', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens on the ten steps of π0', () => {
    render(<FlowMatchingTrajectory />);
    expect(slider()).toHaveValue('10');
    expect(slider()).toHaveAttribute('min', String(MIN_STEPS));
    expect(slider()).toHaveAttribute('max', String(MAX_STEPS));
    expect(screen.getByRole('button', { name: /10 steps \(π0\)/ })).toHaveAttribute('aria-pressed', 'true');
    expect(result()).toHaveTextContent('10 steps end at a good move; one big jump misses.');
  });

  it('names the start, both circles and both paths on the drawing', () => {
    const { container } = render(<FlowMatchingTrajectory />);
    expect(stage(container).querySelectorAll('[data-flow-mode]')).toHaveLength(2);
    expect(labels(container).sort()).toEqual([
      '10 small steps', 'another start', 'good moves', 'good moves', 'one big jump misses', 'start: random noise',
    ]);
    expect(container.querySelector('[data-figure-annotation]')).toHaveTextContent(
      'Every point on this map is one possible arm movement. The circles hold the good ones.',
    );
  });

  it('names the steps slider starting with its visible label', () => {
    render(<FlowMatchingTrajectory />);
    const label = (slider() as HTMLInputElement).labels![0].cloneNode(true) as HTMLElement;
    label.querySelector('[data-figure-control-value]')?.remove();
    expect(label.textContent).toBe('Refining steps, any number');
    expect(slider().getAttribute('aria-label')).toMatch(/^Refining steps, any number: integration steps, currently \d+ of \d+$/);
  });

  it('draws one mark per step and says where the last one ends', async () => {
    const user = userEvent.setup();
    const { container } = render(<FlowMatchingTrajectory />);
    for (const [name, steps, words] of [
      [/^1 step$/, 1, 'From this start, one big jump misses the good moves.'],
      [/^5 steps/, 5, '5 steps end at a good move; one big jump misses.'],
      [/^10 steps/, 10, '10 steps end at a good move; one big jump misses.'],
    ] as const) {
      await user.click(screen.getByRole('button', { name }));
      expect(slider()).toHaveValue(String(steps));
      expect(stage(container).querySelectorAll('[data-flow-step]')).toHaveLength(steps);
      expect(result()).toHaveTextContent(words);
      // The separate dashed jump is drawn only beside a path that is not itself the jump.
      expect(stage(container).querySelectorAll('[data-flow-jump]')).toHaveLength(steps === 1 ? 0 : 1);
      expect(screen.getByTestId('fm-path').querySelectorAll('[data-chart-mark="cross"]')).toHaveLength(steps === 1 ? 1 : 0);
    }
  });

  it('misses with two steps and reaches the circle from three', () => {
    render(<FlowMatchingTrajectory />);
    for (const steps of [2, 3, 4]) {
      fireEvent.change(slider(), { target: { value: String(steps) } });
      expect(result()).toHaveTextContent(steps === 2 ? '2 steps still miss the good moves.' : `${steps} steps end at a good move`);
    }
  });

  it('keeps the average distances out of the main view and explains them in the method', () => {
    const field = generateFlowField();
    const { container } = render(<FlowMatchingTrajectory defaultSteps={5} />);
    const method = container.querySelector('[data-figure-fold="method"]')!;
    const miss = screen.getByTestId('fm-miss');
    expect(miss).toHaveTextContent(endpointDispersion(field, 5).toFixed(2));
    expect(method.contains(miss)).toBe(true);
    expect(method).toHaveTextContent(`against ${endpointDispersion(field, 1).toFixed(2)} for one jump`);
    expect(method).toHaveTextContent(`a circle has a radius of ${GOOD_MOVE_RADIUS.toFixed(2)}`);
    fireEvent.change(slider(), { target: { value: '50' } });
    expect(miss).toHaveTextContent(endpointDispersion(field, 50).toFixed(2));
  });

  it('keeps the slider and Reset in "Adjust more", and Reset restores the default', async () => {
    const user = userEvent.setup();
    const { container } = render(<FlowMatchingTrajectory />);
    const fold = container.querySelector('[data-figure-fold="adjust"]')!;
    const reset = screen.getByRole('button', { name: /reset/i });
    expect(fold).not.toHaveAttribute('open');
    for (const control of [slider(), reset]) expect(fold.contains(control)).toBe(true);
    fireEvent.change(slider(), { target: { value: '37' } });
    await user.click(reset);
    expect(slider()).toHaveValue('10');
  });

  it('says on the stage that the drawing is illustrative', () => {
    const { container } = render(<FlowMatchingTrajectory />);
    expect(container.querySelector('[data-figure-stage] [data-figure-status]')).toHaveTextContent(/illustrative/i);
  });

  it('plays the steps in turn and comes to rest on the finished path', () => {
    const queue: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => queue.push(callback));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    let clock = performance.now();
    const advance = (ms: number) => act(() => {
      clock += ms;
      queue.shift()?.(clock);
    });
    const { container } = render(<FlowMatchingTrajectory />);
    const drawn = () => stage(container).querySelectorAll('[data-flow-step]').length;
    fireEvent.click(screen.getByTestId('fm-run'));
    expect(drawn()).toBe(0);
    advance(1500);
    expect(drawn()).toBeGreaterThan(0);
    expect(drawn()).toBeLessThan(10);
    advance(3000);
    expect(drawn()).toBe(10);
  });

  it('keeps the finished path under reduced motion', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const { container } = render(<FlowMatchingTrajectory />);
    fireEvent.click(screen.getByTestId('fm-run'));
    expect(stage(container).querySelectorAll('[data-flow-step]')).toHaveLength(10);
  });
});

describe('FlowMatchingTrajectory served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<FlowMatchingTrajectory />)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/manipulation/pi-line/');
    expect(figures).toEqual(['flow-matching-trajectory']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
