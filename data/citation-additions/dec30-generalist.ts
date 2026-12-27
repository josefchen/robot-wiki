/**
 * Primary sources for the December 2026 rewrite of the guide to generalist robot policies. Same schema and
 * author-field policy as data/citations.ts: every entry was opened and checked against the page it names, and the
 * comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "Get the weights" lists `runwayml/praxis-1-droid`, `runwayml/praxis-1-yam`, `runwayml/praxis-1-so101` and
  // `runwayml/praxis-1-base`, "the pretrained model without action heads". DROID is "a single-arm robot with an
  // exterior camera and a wrist camera", YAM "two YAM arms with a top camera and two wrist cameras". "Use Python 3.12
  // and a CUDA GPU with at least 80 GB of memory." "The code in this repository is licensed under the Apache License
  // 2.0 (see `LICENSE`). See the license file of each set of weights for the weights."
  {
    id: 'praxis-1-repo-2026',
    title: 'Praxis-1',
    authors: ['Runway'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'runwayml/praxis-1-oss (GitHub)',
    url: 'https://github.com/runwayml/praxis-1-oss',
    type: 'docs',
  },
  // "A new rig (another arm, other cameras, other poses or gripper)": "one node of 8 80 GB GPUs, about 15 hours
  // measured". "The DROID rig, a new task": "one 80 GB GPU (65 GiB measured), about 5 hours". The worked example of
  // the second recipe starts "Record the demonstrations: 3,000 episodes", recorded by a script in simulation.
  {
    id: 'praxis-1-training-guide-2026',
    title: 'Fine-tuning',
    authors: ['Runway'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'runwayml/praxis-1-oss, praxis/train/README.md (GitHub)',
    url: 'https://github.com/runwayml/praxis-1-oss/blob/main/praxis/train/README.md',
    type: 'docs',
  },
  // Apache License 2.0. Section 2 grants the right to "reproduce, prepare Derivative Works of, publicly display,
  // publicly perform, sublicense, and distribute the Work". Section 4: "You must give any other recipients of the Work
  // or Derivative Works a copy of this License" and "You must cause any modified files to carry prominent notices
  // stating that You changed the files".
  {
    id: 'praxis-1-license-2026',
    title: 'Apache License, version 2.0',
    authors: ['Apache Software Foundation'],
    year: 2004,
    accessedOn: '2026-12-27',
    venue: 'runwayml/praxis-1-oss, LICENSE (GitHub)',
    url: 'https://github.com/runwayml/praxis-1-oss/blob/main/LICENSE',
    type: 'docs',
  },
];
