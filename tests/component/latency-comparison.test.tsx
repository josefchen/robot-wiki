import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LatencyComparison } from '@/components/interactive/latency-comparison';
import {
  CLEAR_X,
  LANE,
  POST_R,
  POST_Y,
  START_Y,
  STYLUS_R,
  TICK_RUN,
  actionAt,
  penX,
  poseAt,
  runOf,
} from '@/components/iso/figures/averaging-plotter';
import { HANDOFF_TICK, MODE_VALUE, mixedPosition, mixedTrace } from '@/lib/latency-chunking';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';

describe('LatencyComparison', () => {
  it('lets the reader reach either path, the midpoint and both clearance boundaries', () => {
    const {container} = render(<LatencyComparison />);
    const slider = screen.getByRole('slider', { name: /weight on the left path/i });
    expect(slider).toHaveValue('50');
    for (const [weight, outcome] of [[0,'passes to the right'],[15,'passes to the right'],[16,'hits the post'],[50,'hits the post'],[84,'hits the post'],[85,'passes to the left'],[100,'passes to the left']] as const) {
      fireEvent.change(slider, { target: { value: String(weight) } });
      expect(container.querySelector('p[data-figure-readout]')).toHaveTextContent(outcome);
      expect(screen.getByRole('img')).toHaveAccessibleDescription(new RegExp(outcome));
      expect(screen.getByTestId('lc-pen')).toHaveAttribute('data-weight', String(weight / 100));
      expect(Boolean(screen.queryByTestId('te-offmode-marker'))).toBe(outcome === 'hits the post');
    }
  });

  it('reads the current mixture and the two clear paths in the data table', () => {
    const {container} = render(<LatencyComparison />);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '75' } });
    const rows = [...container.querySelectorAll('tbody tr')];
    expect(rows.find(r => r.querySelector('th')?.textContent === '75%')).toHaveTextContent('0.40hits the post');
    expect(rows.at(0)).toHaveTextContent('-0.80passes to the right');
    expect(rows.at(-1)).toHaveTextContent('0.80passes to the left');
    expect(container.querySelectorAll('[data-chart-description]')).toHaveLength(1);
    expect(container.querySelector('[data-anatomy-drawing] svg text')).toBeNull();
  });

  it('stops the replay when the reader changes its weight', () => {
    render(<LatencyComparison />);
    const run = screen.getByTestId('lc-run');
    expect(run).toHaveTextContent('Trace the path');
    fireEvent.click(run);
    expect(run).toHaveTextContent('Stop');
    expect(run).not.toHaveAttribute('aria-pressed');
    fireEvent.change(screen.getByRole('slider'), { target: { value:'0' } });
    expect(run).toHaveTextContent('Trace the path');
  });
});

describe('averaging plotter model', () => {
  it('puts the pen on the left groove for the plan under way and halfway for an even average', () => {
    expect(penX(MODE_VALUE)).toBeCloseTo(LANE);
    expect(penX(0)).toBe(0);
    expect(penX(-MODE_VALUE)).toBeCloseTo(-LANE);
  });

  it('reads the pen off the same hand-off trace the table samples', () => {
    for (const weight of [0, 15, 50, 75, 85, 100]) {
      const trace = mixedTrace(weight);
      for (const point of trace) expect(actionAt(trace, point.tick)).toBeCloseTo(point.action);
      // Before the hand-off the pen rides the plan under way; after it settles on the averaged move.
      expect(penX(actionAt(trace, 0))).toBeCloseTo(LANE);
      expect(penX(actionAt(trace, 40))).toBeCloseTo(penX(mixedPosition(weight)));
    }
  });

  it('meets the post exactly when the model calls the averaged move off both plans', () => {
    expect(POST_R + STYLUS_R).toBeCloseTo(CLEAR_X);
    for (let weight = 0; weight <= 100; weight++) {
      const run = runOf(weight);
      expect(run.hits).toBe(Math.abs(mixedPosition(weight)) < 0.55);
    }
  });

  it('stops the stylus against the post, after the late plan has settled', () => {
    const run = runOf(50);
    const end = poseAt(run, run.endTick + 5);
    const contactY = START_Y - end.s;
    expect(Math.hypot(end.x, contactY - POST_Y)).toBeCloseTo(CLEAR_X, 6);
    expect(run.endTick).toBeGreaterThan(HANDOFF_TICK + 3);
    expect(end.s).toBeCloseTo(run.endTick * TICK_RUN);
    const free = runOf(100);
    expect(free.hits).toBe(false);
    expect(poseAt(free, 99).x).toBeCloseTo(LANE);
  });
});

describe('LatencyComparison served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<LatencyComparison />)}</main></body></html>`;

  it('keeps the worked examples usable before the slider is active', () => {
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelector('button,input')).toBeNull();
    expect(doc.querySelector('tbody')).toHaveTextContent('hits the post');
    expect(doc.querySelector('tbody')).toHaveTextContent('passes to the right');
  });

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/manipulation/action-chunking/');
    expect(figures).toEqual(['latency-comparison']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
