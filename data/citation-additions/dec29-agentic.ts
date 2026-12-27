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
  // Opened 23 December 2026 and still open on 27 December: "The README's CLI example cannot complete a run on
  // hardware ... `camera_configs` takes LeRobot objects and is not settable from the CLI."
  {
    id: 'inspect-robots-so101-camera-2026',
    title: '`inspect-robots run --embodiment so_arm` cannot configure a camera',
    authors: ['mcinnisd'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Issue 44 in robocurve/inspect-robots-so101',
    url: 'https://github.com/robocurve/inspect-robots-so101/issues/44',
    type: 'docs',
  },
  // "Keep an e-stop within reach whenever the arms can move."
  {
    id: 'inspect-robots-rig-reference-2026',
    title: 'Rig reference',
    authors: ['Robocurve'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'inspect-robots, docs/guide/rig-reference.md',
    url: 'https://github.com/robocurve/inspect-robots/blob/main/docs/guide/rig-reference.md',
    type: 'docs',
  },
  // The table "GPU per benchmark" lists 36 task sets; 10 say "none". "Every task that uses a GPU needs the NVIDIA
  // driver and the NVIDIA Container Toolkit."
  {
    id: 'embodied-first-exam-gpu-2026',
    title: 'Embodied First Exam tasks',
    authors: ['MLL Lab'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'embodied-first-exam, tasks/README.md',
    url: 'https://github.com/mll-lab-nu/embodied-first-exam/blob/main/tasks/README.md',
    type: 'docs',
  },
];
