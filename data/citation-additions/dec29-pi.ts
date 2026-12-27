/**
 * Primary sources for the December 2026 rewrite of the guide to Physical Intelligence's π models. Same schema and
 * author-field policy as data/citations.ts: every entry was opened and checked against the page it names, and the
 * comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // Question of 5 February 2025: "I have not seen a license assigned to the model weights in this repo, or in the
  // associated blog posts. Could you please clarify what the license is for the model weights?" Reply the same day
  // by uzhilinsky, who signs openpi commits as Ury Zhilinsky and is an author of the π0 paper: "We are using the
  // Apache 2.0 license for everything." LICENSE_GEMMA.txt followed on 30 September 2025 (pull request 703), with no
  // description.
  {
    id: 'openpi-weights-license-2025',
    title: 'Model License',
    authors: ['Ury Zhilinsky'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'Issue 263 in Physical-Intelligence/openpi',
    url: 'https://github.com/Physical-Intelligence/openpi/issues/263',
    type: 'docs',
  },
  // `UR5Inputs` joins `data["joints"]` and `data["gripper"]` into the state and fills `base_0_rgb`,
  // `left_wrist_0_rgb` and `right_wrist_0_rgb`: "Since there is no right wrist, replace with zeros". `UR5Outputs`:
  // "Since the robot has 7 action dimensions (6 DoF + gripper), return the first 7 dims". The data config remaps
  // "keys from the LeRobot dataset".
  {
    id: 'openpi-ur5-example-2025',
    title: 'UR5 Example',
    authors: ['Physical Intelligence'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'openpi, examples/ur5/README.md',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/examples/ur5/README.md',
    type: 'docs',
  },
  // "This repository contains the Hugging Face port of π₀.₅, adapted from OpenPI"; "This port follows the Apache 2.0
  // License, consistent with the original OpenPI repository."
  {
    id: 'lerobot-pi05-readme-2026',
    title: 'π₀.₅ (pi05)',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'LeRobot, docs/source/policy_pi05_README.md',
    url: 'https://github.com/huggingface/lerobot/blob/main/docs/source/policy_pi05_README.md',
    type: 'docs',
  },
  // A repository contributor, 11 September 2025: "we currently only support action decoding in openpi". The README:
  // "we currently only support the flow matching head for both π₀.₅ training and inference".
  {
    id: 'openpi-pi05-subtask-2025',
    title: 'where is the code of high-level/low-level inference procedure in pi0.5?',
    authors: ['zhoushaoxiang'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'Issue 647 in Physical-Intelligence/openpi',
    url: 'https://github.com/Physical-Intelligence/openpi/issues/647',
    type: 'docs',
  },
  // The two low-memory (LoRA) examples are `pi0_libero_low_mem_finetune` and `pi0_fast_libero_low_mem_finetune`;
  // none of the `pi05_` settings uses LoRA.
  {
    id: 'openpi-training-config-2026',
    title: 'Training settings (config.py)',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'openpi, src/openpi/training/config.py',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/src/openpi/training/config.py',
    type: 'docs',
  },
];
