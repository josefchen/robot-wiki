'use client';

import type { ReactNode } from 'react';
import { useHydrated } from '@/components/ui/use-hydrated';

/** Native links and disclosures stay usable while the drawing is a still. */
export function FigureControls({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  return (
    <fieldset
      data-figure-controls=""
      aria-label="Figure controls"
      disabled={!hydrated}
      className="min-w-0 flex flex-wrap items-end gap-x-3 gap-y-2"
    >
      {!hydrated && (
        <span data-figure-starting-settings="" className="hidden basis-full">
          The figure shows its starting settings.
        </span>
      )}
      {children}
    </fieldset>
  );
}
