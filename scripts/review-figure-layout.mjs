// Several diagrams write their readout on the next animation frame, including in reduced motion.
export async function waitForFigurePaint(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

// A paint can finish before Chromium decodes a visible responsive image.
// Keep the actual selected files with the capture, and fail if one cannot draw.
export async function decodeFigureImages(figure) {
  return figure.locator('img:visible').evaluateAll(async images => {
    return Promise.all(images.map(async image => {
      let timer;
      try {
        await Promise.race([
          image.decode(),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timed out')), 15000); }),
        ]);
        return new URL(image.currentSrc || image.src).pathname;
      } catch (error) {
        throw new Error(`Could not decode figure image ${image.currentSrc || image.src}: ${error.message}`);
      } finally {
        clearTimeout(timer);
      }
    }));
  });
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
