import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Term } from '@/components/ui/term';

const props = { termId: 'example', term: 'Example', definition: 'A complete definition.' };
const box = (x: number, y: number, width: number, height: number) =>
  ({ x, y, left: x, top: y, right: x + width, bottom: y + height, width, height, toJSON() {} });
let anchor = box(100, 350, 60, 24);
let tipHeight = 120;
let headerHeight = 0;
let resizeCallback: ResizeObserverCallback;

beforeEach(() => {
  anchor = box(100, 350, 60, 24);
  tipHeight = 120;
  headerHeight = 0;
  vi.stubGlobal('innerWidth', 375);
  vi.stubGlobal('innerHeight', 812);
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: ResizeObserverCallback) { resizeCallback = callback; }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.tagName === 'HEADER') return box(0, 0, 375, headerHeight);
    if (this.getAttribute('role') === 'tooltip') return box(100, 0, 256, tipHeight);
    return anchor;
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function mount() {
  render(<><header style={{ position: 'sticky', top: 0 }} /><Term {...props} /></>);
  const link = screen.getByRole('link');
  // The definition is on the page only while it shows, so ask for it then.
  return { link, get tip() { return screen.getByRole('tooltip'); } };
}
async function frame() {
  await act(async () => { await new Promise(resolve => requestAnimationFrame(resolve)); });
}

describe('Term placement lifecycle', () => {
  it('prefers above when the entire definition fits there', () => {
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    expect(parseFloat(term.tip.style.top)).toBe(-126);
  });

  it('uses below rather than occluding the actual sticky header', () => {
    headerHeight = 100;
    anchor = box(100, 150, 60, 24);
    const term = mount();
    const { link } = term;
    fireEvent.mouseEnter(link);
    expect(parseFloat(term.tip.style.top)).toBe(30);
  });

  it('clamps horizontally at both viewport edges', () => {
    anchor = box(340, 350, 30, 24);
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    expect(parseFloat(term.tip.style.marginLeft)).toBe(-233);
  });

  it('keeps neither-side-fit content accessible in a keyboard-scrollable tooltip', () => {
    tipHeight = 900;
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    expect(parseFloat(term.tip.style.maxHeight)).toBeGreaterThan(0);
    expect(parseFloat(term.tip.style.maxHeight)).toBeLessThan(812);
    expect(term.tip).toHaveAttribute('tabindex', '0');
    expect(term.tip).toHaveTextContent(props.definition);
    expect(term.tip.style.overflowY).toBe('auto');
  });

  it('repositions on normal scroll while focus remains after mouse leave', async () => {
    const term = mount();
    const { link } = term;
    fireEvent.mouseEnter(link);
    fireEvent.focus(link);
    fireEvent.mouseLeave(link);
    anchor = box(100, 20, 60, 24);
    fireEvent.scroll(window);
    await frame();
    expect(parseFloat(term.tip.style.top)).toBe(30);
  });

  it('repositions on window resize without another reveal', async () => {
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    vi.stubGlobal('innerWidth', 320);
    fireEvent.resize(window);
    await frame();
    expect(parseFloat(term.tip.style.marginLeft)).toBe(-48);
  });

  it('remeasures a changed definition or sticky header through ResizeObserver', async () => {
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    headerHeight = 300;
    act(() => resizeCallback([], {} as ResizeObserver));
    await frame();
    expect(parseFloat(term.tip.style.top)).toBe(30);
  });

  it('does not remove positioning listeners when focus moves into an overflowing definition', async () => {
    tipHeight = 900;
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    fireEvent.blur(link, { relatedTarget: term.tip });
    fireEvent.focus(term.tip, { relatedTarget: link });
    anchor = box(100, 20, 60, 24);
    fireEvent.scroll(window);
    await frame();
    expect(parseFloat(term.tip.style.top)).toBe(30);
    expect(term.tip).toHaveTextContent(props.definition);
  });
  it('clamps a trigger near the left edge back into the viewport', () => {
    anchor = box(-10, 350, 60, 24);
    const term = mount();
    const { link } = term;
    fireEvent.focus(link);
    expect(parseFloat(term.tip.style.marginLeft)).toBe(22);
  });

  it('keeps placement active after blur while the pointer still hovers', async () => {
    const term = mount();
    const { link } = term;
    fireEvent.mouseEnter(link);
    fireEvent.focus(link);
    fireEvent.blur(link);
    anchor = box(100, 20, 60, 24);
    fireEvent.scroll(window);
    await frame();
    expect(parseFloat(term.tip.style.top)).toBe(30);
  });

  it('ignores a hidden sticky header', () => {
    headerHeight = 300;
    const term = mount();
    const { link } = term;
    document.querySelector('header')!.style.visibility = 'hidden';
    fireEvent.focus(link);
    expect(parseFloat(term.tip.style.top)).toBe(-126);
  });

  it('releases scroll and resize listeners when the term is no longer revealed', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { link } = mount();
    fireEvent.focus(link);
    fireEvent.blur(link);
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), true);
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
  });

});
