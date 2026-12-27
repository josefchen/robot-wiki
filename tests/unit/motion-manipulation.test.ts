import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { ActionTokenization } from '@/components/interactive/action-tokenization';
import { FlowMatchingTrajectory } from '@/components/interactive/flow-matching-trajectory';
import {
  ACTION_DIMS,
  BIN_COUNT,
  binIndex,
  generateActionChunk,
  tokenForBin,
} from '@/lib/action-tokenization';
import { endpointDispersion, generateFlowField, PI0_STEPS } from '@/lib/flow-matching';

describe('manipulation merged figures', () => {
  it('shows the command, bin and seven words in writing order at the default moment', () => {
    const chunk = generateActionChunk();
    const value = chunk[0][7];
    const tokens = ACTION_DIMS.map((_, i) => tokenForBin(binIndex(chunk[i][7])));
    const markup = renderToStaticMarkup(createElement(ActionTokenization));
    const doc = new JSDOM(markup).window.document;
    expect(doc.querySelector('[data-testid="tok-value-readout"]')?.textContent).toBe(value.toFixed(4));
    expect(doc.querySelector('[data-testid="tok-bin-readout"]')?.textContent).toBe(`slot ${binIndex(value)}`);
    const method = doc.querySelector('[data-figure-fold="method"]')?.textContent;
    expect(method).toContain(`${BIN_COUNT} equal bins`);
    expect(method).toContain(`At moment 8, the forward/back command ${value.toFixed(4)} becomes token ${tokens[0]}`);
    // The main view writes each token as its word number, in decode order.
    const stream = markup.slice(
      markup.indexOf('data-testid="token-stream"'),
      markup.indexOf('</ol>', markup.indexOf('data-testid="token-stream"')),
    );
    let cursor = 0;
    for (const [i] of tokens.entries()) {
      const word = `word ${binIndex(chunk[i][7])}`;
      const at = stream.indexOf(word, cursor);
      expect(at, word).toBeGreaterThan(-1);
      cursor = at + 1;
    }
    expect(method).toContain(`${ACTION_DIMS.length} sequential decodes per move`);
  });

  it('reaches the former transport beats from the step presets', () => {
    // Beats: the ten-step transport and the one-step endpoint left short of the modes.
    const field = generateFlowField();
    const oneStep = endpointDispersion(field, 1);
    const tenSteps = endpointDispersion(field, PI0_STEPS);
    expect(oneStep).toBeGreaterThan(5 * tenSteps);
    const preset = renderToStaticMarkup(createElement(FlowMatchingTrajectory));
    expect(preset).toContain(`>${PI0_STEPS} steps</span> (Euler integration)`);
    expect(preset).toContain(`>${tenSteps.toFixed(2)}<`);
    for (const label of ['1 step', `${PI0_STEPS} steps (π0)`]) expect(preset).toContain(`>${label}</button>`);
    const single = renderToStaticMarkup(createElement(FlowMatchingTrajectory, { defaultSteps: 1 }));
    expect(single).toContain('>1 step</span> (Euler integration)');
    expect(single).toContain(`>${oneStep.toFixed(2)}<`);
  });
});
