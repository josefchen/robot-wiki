import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BAR_ROW, BarCell, BarItem, BarPlot, BarRow, barScale, roleColour } from '@/components/motion/chart';

const share = barScale(50, 0.8);

function chart() {
  const { container } = render(
    <BarPlot height={88} aria-label="Two amounts">
      <BarRow y={0} series="first" name="First amount" to={share(25)} value="25" lead />
      <BarRow y={44} series="second" name="Second amount" to={share(50)} value="50" />
    </BarPlot>,
  );
  const row = (series: string) => container.querySelector(`[data-series="${series}"]`)!;
  return { container, first: row('first'), second: row('second') };
}

describe('the shared bar row', () => {
  it('reads name, bar, value: the name above the bar and the value after its end', () => {
    const { first } = chart();
    const [name, value] = [...first.querySelectorAll('text')];
    const bar = first.querySelector('rect')!;
    expect(name).toHaveTextContent('First amount');
    expect(value).toHaveTextContent('25');
    expect(Number(name.getAttribute('y'))).toBeLessThan(Number(bar.closest('svg')!.getAttribute('y')));
    // The bar ends at 40 percent of the plot, on a scale 1,000 units wide.
    expect(bar).toHaveAttribute('x', '0');
    expect(bar).toHaveAttribute('width', '400');
    expect(value).toHaveAttribute('x', '40%');
    expect(value).toHaveAttribute('dx', String(BAR_ROW.valueGap));
  });

  it('starts every bar at zero, draws them in proportion and gives one the accent', () => {
    const { first, second } = chart();
    const [a, b] = [first, second].map((row) => row.querySelector('rect')!);
    expect(a.getAttribute('x')).toBe(b.getAttribute('x'));
    expect(Number(b.getAttribute('width')) / Number(a.getAttribute('width'))).toBe(2);
    expect(a).toHaveAttribute('fill', roleColour('highlight'));
    expect(b).toHaveAttribute('fill', roleColour('measurement'));
  });

  it('puts the name beside the bar without moving the scale', () => {
    const { container } = render(
      <BarPlot height={24}>
        <BarRow y={0} beside={40} series="year" name="2026" to={0.5} />
      </BarPlot>,
    );
    const bar = container.querySelector('rect')!;
    expect(bar).toHaveAttribute('width', '500');
    expect(bar.closest('g')).toHaveAttribute('transform', 'translate(40 0)');
    expect(container.querySelectorAll('text')).toHaveLength(1);
  });

  it('ends an outlined total where a filled bar of the same value would', () => {
    const { container } = render(
      <BarPlot height={24}>
        <BarRow y={0} beside={40} series="total" name="total" to={0.5} mark="outline" />
      </BarPlot>,
    );
    const outline = container.querySelector('[data-chart-mark="outline"]')!;
    expect(outline).toHaveAttribute('fill', 'none');
    expect(outline.closest('svg')).toHaveAttribute('width', '50%');
    expect(outline.closest('svg')).toHaveAttribute('overflow', 'hidden');
  });

  it('keeps the same thickness and order in a list, and draws no bar for a zero', () => {
    const { container } = render(
      <BarItem name="An amount" note="What it covers">
        <BarCell percent={0} value="0" />
      </BarItem>,
    );
    expect(container.textContent).toBe('An amount0What it covers');
    const bar = container.querySelector<HTMLElement>('[data-chart-mark="bar"]')!;
    expect(bar).toHaveAttribute('aria-hidden', 'true');
    expect(bar.style.width).toBe('0%');
    // Tailwind's step 3 is 12 pixels.
    expect(bar).toHaveClass('h-3');
    expect(BAR_ROW.thickness).toBe(12);
  });
});
