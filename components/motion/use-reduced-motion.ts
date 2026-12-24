'use client';

import { useMediaQuery } from '@/components/motion/use-media-query';

/** Tracks prefers-reduced-motion reactively (it can change mid-session). */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
