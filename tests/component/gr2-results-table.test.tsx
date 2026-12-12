import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Gr2ResultsTable } from '@/components/mdx/gr2-results-table';

describe('Gr2ResultsTable', () => {
  it('renders every published figure with its task and embodiment', () => {
    render(<Gr2ResultsTable />);
    const table = screen.getByRole('table');
    for (const figure of [
      '68.4%',
      '45.7%',
      '76.3%',
      '92%',
      '44%',
      '40%',
      '36%',
      '32%',
      '89.6%',
      '78.9%',
      '74.2%',
    ]) {
      expect(table).toHaveTextContent(figure);
    }
    for (const task of [
      'pick from table',
      'pick from floor',
      'pick from shelf',
      'unscrew bulb',
      'dustpan',
      'precise insertion',
    ]) {
      expect(table).toHaveTextContent(task);
    }
    expect(table).toHaveTextContent('Apollo 2 + Inspire');
    expect(table).toHaveTextContent('Apollo 2 + SharpaWave');
    expect(table).toHaveTextContent('Franka Duo');
  });

  it('associates each percentage with its hardware, measurement, task and unit', () => {
    render(<Gr2ResultsTable />);
    const table = screen.getByRole('table', { name: 'Gemini Robotics 2 published success rates' });
    const captions = table.querySelectorAll('caption');
    expect(captions).toHaveLength(1);
    expect(captions[0]).toHaveTextContent('Google DeepMind reported these results on 30 July 2026');
    for (const [score, setup, unit, task] of [
      ['45.7%', 'Inspire', 'average across tasks', 'pick from floor'],
      ['92%', 'SharpaWave', 'individual tasks', 'unscrew bulb'],
      ['89.6%', 'Franka Duo', 'average across tasks', 'precise insertion'],
    ]) {
      const cell = screen.getByRole('cell', { name: score });
      const headers = cell.getAttribute('headers')!.split(' ').map(id => document.getElementById(id));
      expect(headers[0]).toHaveTextContent(setup);
      expect(headers[0]).toHaveTextContent(unit);
      expect(headers[1]).toHaveTextContent(task);
      expect(headers[2]).toHaveTextContent('Success');
    }
  });
});
