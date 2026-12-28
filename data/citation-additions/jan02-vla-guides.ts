/**
 * Primary sources for the January 2027 revision of the guides to vision-language-action models and to
 * cross-embodiment learning. Same schema and author-field policy as data/citations.ts: every entry was opened on
 * GitHub on 27 December 2026, and the comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

const READ = '2026-12-27';

export const ADDITIONS: Citation[] = [
  // Section 1.b: "If you distribute or make the Llama Materials, or any derivative works thereof, available to a third
  // party, you shall provide a copy of this Agreement"; keep the "Notice" text file; "adhere to the Acceptable Use
  // Policy"; "You will not use the Llama Materials or any output or results of the Llama Materials to improve any other
  // large language model". Section 2: above "700 million monthly active users" at the release date, "you must request a
  // license from Meta". The OpenVLA README says its models "are derived from Llama-2, and as such are subject to the
  // Llama Community License".
  {
    id: 'llama-2-license-2023',
    title: 'Llama 2 Community License Agreement',
    authors: ['Meta'],
    year: 2023,
    accessedOn: READ,
    venue: 'meta-llama/llama, LICENSE (GitHub)',
    url: 'https://github.com/meta-llama/llama/blob/main/LICENSE',
    type: 'docs',
  },
  // "The DROID model card uses `float32` (~88 GB) ... The YAM model card reports `float32` at ~26 GB (fits on a single
  // A6000), `bfloat16` under 16 GB. `bfloat16` is the safe default for both." "This model is licensed under Apache 2.0.
  // It is intended for research and educational use in accordance with Ai2's Responsible Use Guidelines."
  {
    id: 'molmoact2-repo-2026',
    title: 'MolmoAct2: README',
    authors: ['Allen Institute for AI'],
    year: 2026,
    accessedOn: READ,
    venue: 'allenai/molmoact2 (GitHub)',
    url: 'https://github.com/allenai/molmoact2/blob/main/README.md',
    type: 'docs',
  },
  // "Instruction Variants": a task's instruction can hold "default", "vague" and other fields. "Built-in text policies
  // select `default` (or the first exposed field), then send the resulting plain string to their model."
  {
    id: 'robolab-task-docs-2026',
    title: 'RoboLab: Tasks',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: READ,
    venue: 'NVlabs/RoboLab, docs/task.md (GitHub)',
    url: 'https://github.com/NVlabs/RoboLab/blob/main/docs/task.md',
    type: 'docs',
  },
  // Figure 9: "success rates from 50 trials", policies trained on 150 demonstrations with the "Abstract" embodiment, a
  // free-floating gripper. LEGATO bars, Abstract then Panda, Spot, GR-1, Google Robot: closing the lid 76, 88, 80, 90,
  // 96; cup shelving 84, 68, 88, 48, 78; ladle 80, 60, 76, 72, 64 (bar heights measured in the same figure's image on
  // the project page). Figure 10: "While the success rates on the Abstract embodiment (used for demonstrations) decrease
  // with the motion-invariant regularization, the success rates improve in cross-embodiment settings".
  {
    id: 'legato-appendix-2025',
    title: 'LEGATO: Cross-Embodiment Imitation Using a Grasping Tool (appendix)',
    authors: ['Mingyo Seo', 'H. Andy Park', 'Shenli Yuan', 'Yuke Zhu', 'Luis Sentis'],
    year: 2025,
    accessedOn: READ,
    venue: 'UT-HCRL/LEGATO, website branch (GitHub)',
    url: 'https://github.com/UT-HCRL/LEGATO/blob/website/src/file/appendix.pdf',
    type: 'docs',
  },
  // "RT-1-X Model checkpoint": a TensorFlow checkpoint with an inference colab, and "A jax checkpoint". "All software is
  // licensed under the Apache License, Version 2.0"; "All other materials are licensed under the Creative Commons
  // Attribution 4.0 International License (CC-BY)".
  {
    id: 'open-x-embodiment-repo-2023',
    title: 'Open X-Embodiment: README',
    authors: ['Google DeepMind'],
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/open_x_embodiment (GitHub)',
    url: 'https://github.com/google-deepmind/open_x_embodiment/blob/main/README.md',
    type: 'docs',
  },
  // Checkpoints: Octo-Base "93M Params", Octo-Small "27M Params". Badge and LICENSE file: MIT.
  {
    id: 'octo-repo-2024',
    title: 'Octo: README',
    authors: ['Octo Model Team'],
    year: 2024,
    accessedOn: READ,
    venue: 'octo-models/octo (GitHub)',
    url: 'https://github.com/octo-models/octo/blob/main/README.md',
    type: 'docs',
  },
  // "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software"; "The above
  // copyright notice and this permission notice shall be included in all copies".
  {
    id: 'octo-mit-license-2023',
    title: 'MIT License',
    authors: ['Octo Model Team'],
    year: 2023,
    accessedOn: READ,
    venue: 'octo-models/octo, LICENSE (GitHub)',
    url: 'https://github.com/octo-models/octo/blob/main/LICENSE',
    type: 'docs',
  },
  // "You can find the pre-trained CrossFormer 130M parameter checkpoint here". License: MIT.
  {
    id: 'crossformer-repo-2024',
    title: 'CrossFormer: README',
    authors: ['Ria Doshi', 'Homer Walke', 'Oier Mees', 'Sudeep Dasari', 'Sergey Levine'],
    year: 2024,
    accessedOn: READ,
    venue: 'rail-berkeley/crossformer (GitHub)',
    url: 'https://github.com/rail-berkeley/crossformer/blob/main/README.md',
    type: 'docs',
  },
  // Checkpoints from HPT-Small, "3.1M Params", to HPT-XLarge, "226.8M Params". License: MIT.
  {
    id: 'hpt-repo-2024',
    title: 'Heterogenous Pre-trained Transformers: README',
    authors: ['Lirui Wang', 'Xinlei Chen', 'Jialiang Zhao', 'Kaiming He'],
    year: 2024,
    accessedOn: READ,
    venue: 'liruiw/HPT (GitHub)',
    url: 'https://github.com/liruiw/HPT/blob/main/README.md',
    type: 'docs',
  },
  // "X-VLA-0.9B"; "This repository is licensed under the Apache License 2.0. You may freely use, modify, and distribute
  // the code"; "X-VLA is now natively integrated into the LeRobot platform".
  {
    id: 'x-vla-repo-2026',
    title: 'X-VLA: README',
    authors: ['X-VLA'],
    year: 2026,
    accessedOn: READ,
    venue: '2toinf/X-VLA (GitHub)',
    url: 'https://github.com/2toinf/X-VLA/blob/main/README.md',
    type: 'docs',
  },
  // "Download the LAP checkpoint from lihzha/LAP-3B"; "This repository is built on OpenPI". LICENSE: Apache 2.0.
  {
    id: 'lap-repo-2026',
    title: 'LAP: README',
    authors: ['Lihan Zha'],
    year: 2026,
    accessedOn: READ,
    venue: 'lihzha/lap (GitHub)',
    url: 'https://github.com/lihzha/lap/blob/main/README.md',
    type: 'docs',
  },
  // "The same finetune with the VLM frozen: less memory, at some cost in success rate." Tip: "Setting
  // `train_expert_only=true` freezes the VLM and trains only the action expert and projections, allowing finetuning with
  // reduced memory usage." No figure in GB.
  {
    id: 'lerobot-pi05-docs-2026',
    title: 'π₀.₅ (Pi05) Policy',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: READ,
    venue: 'LeRobot documentation source (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/5831498454e93c71d209ff2e5e823e434f1efd15/docs/source/pi05.mdx',
    type: 'docs',
  },
  // "The MolmoAct2-SO100_101 checkpoint was trained on data that uses a different joint calibration convention than
  // LeRobot >= 0.5.0. Without a frame correction, the arm may move in the wrong direction." "The converted LeRobot
  // checkpoint (`lerobot/MolmoAct2-SO100_101-LeRobot`) already includes this correction". No figure in GB.
  {
    id: 'lerobot-molmoact2-docs-2026',
    title: 'MolmoAct2 Policy',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: READ,
    venue: 'LeRobot documentation source (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/main/docs/source/molmoact2.mdx',
    type: 'docs',
  },
];
