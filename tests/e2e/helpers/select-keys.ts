import type { Locator } from '@playwright/test';

/**
 * Moves a closed dropdown to its first, next or last option from the
 * keyboard. macOS opens the menu on these keys instead of changing the
 * choice, and a test cannot reach the system's menu, so there the option is
 * picked directly.
 */
export async function pressSelectKey(select: Locator, key: 'Home' | 'ArrowDown' | 'End'): Promise<void> {
  if (process.platform !== 'darwin') {
    await select.press(key);
    return;
  }
  const { index, last } = await select.evaluate((el) => ({
    index: (el as HTMLSelectElement).selectedIndex,
    last: (el as HTMLSelectElement).length - 1,
  }));
  await select.selectOption({ index: { Home: 0, ArrowDown: Math.min(index + 1, last), End: last }[key] });
}
