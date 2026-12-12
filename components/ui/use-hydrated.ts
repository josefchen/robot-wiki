'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

/** Expose interactive controls once their handlers can respond. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
