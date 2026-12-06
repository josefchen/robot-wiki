// Several diagrams write their readout on the next animation frame, including in reduced motion.
export async function waitForFigurePaint(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

// The two market charts initially draw a 300-unit layout. ResizeObserver
// replaces it with a layout for the actual column after React hydrates.
export async function waitForFigureLayout(page) {
  await page.waitForFunction(() => {
    const control = document.querySelector('main button, main input, main summary');
    if (control && !Object.keys(control).some(key => key.startsWith('__reactFiber$'))) return false;
    const plots = document.querySelectorAll('[data-testid="public-market-map-plot"], [data-testid="rounds-figure-plot"]');
    return [...plots].every(plot => {
      const column = plot.parentElement.getBoundingClientRect().width;
      const expected = Math.max(300, Math.round(column));
      return plot.viewBox.baseVal.width === expected && Math.abs(plot.getBoundingClientRect().width - column) < 1;
    });
  }, undefined, { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await waitForFigurePaint(page);
}
