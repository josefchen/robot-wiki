'use client';

import { track } from '@vercel/analytics';
import type { ComponentPropsWithoutRef } from 'react';

/** Counts an opening of the maker's file page. The archive requires a separate sign-in. */
export function TrackedUr3eStepLink(props: ComponentPropsWithoutRef<'a'>) {
  return <a {...props} onClick={() => track('UR3e STEP source opened')} />;
}
