'use client';

import { useEffect, useState } from 'react';

/**
 * Whether a mark's file failed to load. A mask of a missing file paints
 * nothing, so a probe loads the file and reports the failure, and the company's
 * name can stand in. The failure is keyed to the path, so a reused instance
 * retries when the company changes.
 */
export function useMarkFailed(file: string | null): boolean {
  const [failedFile, setFailedFile] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let live = true;
    const probe = new Image();
    probe.onerror = () => {
      if (live) setFailedFile(file);
    };
    probe.src = file;
    return () => {
      live = false;
      probe.onerror = null;
    };
  }, [file]);

  return file !== null && failedFile === file;
}
