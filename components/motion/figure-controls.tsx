'use client';

import type { ComponentPropsWithoutRef } from 'react';
import { useHydrated } from '@/components/ui/use-hydrated';

/** Native links and disclosures stay usable while the drawing is a still. */
export function FigureControls({
  children,
  disabled,
  className = 'min-w-0 flex flex-wrap items-end gap-x-3 gap-y-2',
  ...props
}: ComponentPropsWithoutRef<'fieldset'>) {
  const hydrated = useHydrated();
  const inactive = disabled ?? !hydrated;
  return (
    <fieldset
      {...props}
      data-figure-controls=""
      aria-label="Figure controls"
      disabled={inactive}
      className={className}
    >
      {inactive && (
        <span data-figure-starting-settings="" className="hidden basis-full">
          The figure shows its starting settings.
        </span>
      )}
      {children}
    </fieldset>
  );
}
