/** Sources opened while rewriting the agentic robotics guide around its readers' questions. */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // README at commit 2a6ae32, read 27 December 2026: "Run Inspect Robots evals on real SO-ARM followers (SO-100 /
  // SO-101)"; "Status: alpha". "Calibrate once with lerobot's own tool". "Set these to your real, calibrated SO-ARM
  // joint limits (the defaults are conservative placeholders ...)". "Confirm with --dry-run and a single slow jog
  // before a task." Inspect Robots' own README lists the same package under "Real robots".
  {
    id: 'inspect-robots-so101-repo',
    title: 'inspect-robots-so101',
    authors: ['Robocurve'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub repository',
    url: 'https://github.com/robocurve/inspect-robots-so101',
    type: 'docs',
  },
];
