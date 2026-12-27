/**
 * Primary sources for the December 2026 rewrite of the guide to Diffusion Policy. Same schema and author-field
 * policy as data/citations.ts: every entry was opened and checked against the file it names, and the comment above
 * it holds the words that support it. LeRobot files were read at tag v0.7.1, which matches the main branch of
 * 24 December 2026 for each of them.
 */
import type { Citation } from '../schemas/citation.ts';

const CODE = 'https://github.com/real-stanford/diffusion_policy/blob/main';
const CODE_VENUE = 'real-stanford/diffusion_policy (GitHub)';
const LEROBOT = 'https://github.com/huggingface/lerobot/blob/v0.7.1';
const READ = '2026-12-27';

export const ADDITIONS: Citation[] = [
  // "This repository is released under the MIT license." "Our self-contained Google Colab notebooks is the easiest way
  // to play with Diffusion Policy. We provide separate notebooks for state-based environment and vision-based
  // environment." Section "Codebase Tutorial". "The Push-T task is adapted from IBC", which is Implicit Behavioral
  // Cloning (implicit-bc-2021).
  {
    id: 'diffusion-policy-repo-2023',
    title: 'Diffusion Policy',
    authors: ['real-stanford'],
    year: 2023,
    accessedOn: READ,
    venue: CODE_VENUE,
    url: `${CODE}/README.md`,
    type: 'docs',
  },
  // The agent is a circle of radius 15, the block and the goal are the same T. `coverage = intersection_area /
  // goal_area`; `reward = np.clip(coverage / self.success_threshold, 0, 1)`, with `success_threshold = 0.95`.
  {
    id: 'diffusion-policy-pusht-env-2023',
    title: 'diffusion_policy/env/pusht/pusht_env.py',
    authors: ['real-stanford'],
    year: 2023,
    accessedOn: READ,
    venue: CODE_VENUE,
    url: `${CODE}/diffusion_policy/env/pusht/pusht_env.py`,
    type: 'docs',
  },
  // The settings the README gives for training on a real robot: `num_epochs: 600`, `batch_size: 64`, `horizon: 16`,
  // `use_ema: True`.
  {
    id: 'diffusion-policy-real-config-2023',
    title: 'diffusion_policy/config/train_diffusion_unet_real_image_workspace.yaml',
    authors: ['real-stanford'],
    year: 2023,
    accessedOn: READ,
    venue: CODE_VENUE,
    url: `${CODE}/diffusion_policy/config/train_diffusion_unet_real_image_workspace.yaml`,
    type: 'docs',
  },
  // "Make sure you can hit the robot hardware emergency-stop button quickly!" By default the script runs 6 planned
  // steps per inference at 10 Hz.
  {
    id: 'diffusion-policy-real-eval-2023',
    title: 'eval_real_robot.py',
    authors: ['real-stanford'],
    year: 2023,
    accessedOn: READ,
    venue: CODE_VENUE,
    url: `${CODE}/eval_real_robot.py`,
    type: 'docs',
  },
  // A user, 3 October 2023: "I found that the training time for each task and method is around 12 hrs." Cheng Chi,
  // first author of the paper, 10 October: "12 hrs training time sounds about right!" Neither names a GPU.
  {
    id: 'diffusion-policy-training-time-2023',
    title: 'Any suggestions on speeding up training?',
    authors: ['Cheng Chi'],
    year: 2023,
    accessedOn: READ,
    venue: 'Issue 23 in real-stanford/diffusion_policy',
    url: 'https://github.com/real-stanford/diffusion_policy/issues/23',
    type: 'docs',
  },
  // `lerobot-train --policy.type=diffusion --ema.type=warmup`. "The reference implementation maintains an exponential
  // moving average (EMA) of the policy weights during training and evaluates the EMA weights. To reproduce this
  // behavior, enable the trainer's EMA".
  {
    id: 'lerobot-diffusion-docs-2026',
    title: 'LeRobot v0.7.1: Diffusion Policy README',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: READ,
    venue: 'huggingface/lerobot (GitHub)',
    url: `${LEROBOT}/docs/source/policy_diffusion_README.md`,
    type: 'docs',
  },
  // `horizon: int = 64`, `n_action_steps: int = 32`, `noise_scheduler_type: str = "DDPM"`, `num_train_timesteps: int =
  // 100`, `num_inference_steps: int | None = None`: "If not provided, this defaults to be the same as
  // `num_train_timesteps`." Supported schedulers: "DDPM", "DDIM".
  {
    id: 'lerobot-diffusion-config-2026',
    title: 'LeRobot v0.7.1: Diffusion Policy configuration',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: READ,
    venue: 'huggingface/lerobot (GitHub)',
    url: `${LEROBOT}/src/lerobot/policies/diffusion/configuration_diffusion.py`,
    type: 'docs',
  },
  // The authors' own results page, read as index.html in armnet-dev/armnetbench-v0.1 at the commit GitHub Pages
  // serves. "For each task, all seven policies were trained or fine-tuned with the same budget of 50 demonstrations."
  // "30 rollouts per task-policy pair." Strict success over 12 tasks: π0.5 47.6%, π0 35.1%, GR00T N1.7 29.4%, Diffusion
  // Policy 26.7%, ACT 19.2%, MolmoAct 2 18.9%, SmolVLA 15.0%. "π0.5 led both embodiments. 45.4% single-arm and 52.1%
  // bimanual." "Diffusion Policy rose to second on bimanual tasks." Per task, ACT then Diffusion Policy. One arm: block
  // stack 0, 0; ring insert 50, 23; tool insert 20, 23; tool removal 27, 63; cable clip 0, 0; cable unclip 60, 7; eye
  // drops to basket 63, 43; to shelf 0, 17. Means 27.5 and 22.0. Two arms: tea towel 10, 50; candle 0, 7; lamp door
  // 0, 73; transfer cube 0, 13. Means 2.5 and 35.75. The same sum gives π0.5 45.4 and 52.25 against 45.4 and 52.1.
  {
    id: 'armnetbench-results-2026',
    title: 'ArmnetBench v0.1: results by task',
    authors: ['Praveen Selvaraj', 'Lorenzo Uttini', 'Ville Kuosmanen'],
    year: 2026,
    accessedOn: READ,
    venue: 'Armnet',
    url: 'https://armnet-dev.github.io/armnetbench-v0.1/',
    type: 'docs',
  },
];
