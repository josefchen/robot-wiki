/**
 * Primary sources for the December 2026 reader fixes to the action chunking and real-time execution guides. Same
 * schema and author-field policy as data/citations.ts: every entry was opened and checked against the file it names,
 * and the comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // `if not supports_rtc_inference(policy): raise ValueError("RTC inference is not supported by policy type '...':
  // the policy must implement RTC semantics ... Use '--inference.type=sync' instead.")`. `supports_rtc` returns False
  // in policies/pretrained.py; act, diffusion and pi0_fast do not override it. pi0, pi05, smolvla, groot, evo1 and
  // lingbot_vla_v2 return True, molmoact2 only for continuous actions, and nat_vla continues from action tokens.
  {
    id: 'lerobot-rtc-check-2026',
    title: 'LeRobot v0.7.1: which policies may run with real-time chunking (rollout/context.py)',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/rollout/context.py',
    type: 'docs',
  },
  // "Source declarations allow RTC for SmolVLA, π0, π0.5, FineART, EVO1, GR00T and continuous MolmoAct2". Table
  // "Policy support": ACT "Current observation, temporal ensembling disabled", with remote hardware runs; SmolVLA,
  // XVLA, LaWAM and EVO1 also have them; π0 and π0.5 "No remote HW acceptance established here"; Diffusion's
  // history handling does "not satisfy the direct current-observation contract".
  {
    id: 'lerobot-policy-support-2026',
    title: 'LeRobot v0.7.1: remote inference design and policy support',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/remote_inference/README.md',
    type: 'docs',
  },
  // "Sync (default) ... The main loop blocks until the action is computed." Status line every five seconds: "loop
  // 29.7/30 Hz · over budget 2/149 · starved 0 · infer 18.7 ms (worst 40.1)". "Continuous execution still requires
  // enough usable action playback to cover inference latency and its variation." "shutdown honors
  // `--return_to_initial_position` (default true) and disconnects".
  {
    id: 'lerobot-rollout-guide-2026',
    title: 'Policy Deployment (lerobot-rollout)',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'LeRobot documentation, v0.7.1',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/docs/source/inference.mdx',
    type: 'docs',
  },
  // "`max_relative_target` limits the magnitude of the relative positional target vector for safety purposes." The
  // default is None. The same class serves the SO-100 and the SO-101.
  {
    id: 'lerobot-so-follower-config-2026',
    title: 'LeRobot v0.7.1: SO-100 and SO-101 follower settings',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/robots/so_follower/config_so_follower.py',
    type: 'docs',
  },
  // `chunk_size: int = 50  # Number of action steps to predict`, `n_action_steps: int = 50  # Number of action steps
  // to execute`. The files for π0 and π0.5 hold the same two lines; SmolVLA's defaults are also 50 and 50.
  {
    id: 'lerobot-pi05-config-2026',
    title: 'LeRobot v0.7.1: π0.5 configuration',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/policies/pi05/configuration_pi05.py',
    type: 'docs',
  },
  {
    id: 'lerobot-pi0-config-2026',
    title: 'LeRobot v0.7.1: π0 configuration',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/policies/pi0/configuration_pi0.py',
    type: 'docs',
  },
  {
    id: 'lerobot-smolvla-config-2026',
    title: 'LeRobot v0.7.1: SmolVLA configuration',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/policies/smolvla/configuration_smolvla.py',
    type: 'docs',
  },
  // "if your ACT policy is jerky or pauses in the middle of an episode, just train for longer! Success rate and
  // smoothness can improve way after loss plateaus." The training example uses `--chunk_size 100`.
  {
    id: 'act-readme-2024',
    title: 'ACT: Action Chunking with Transformers (README)',
    authors: ['Tony Z. Zhao'],
    year: 2024,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/tonyzhaozh/act/blob/742c753c0d4a5d87076c8f69e5628c79a8cc5488/README.md',
    type: 'docs',
  },
  // `action_horizon: int = 25` passed to ActionChunkBroker, with `max_hz=50`.
  {
    id: 'openpi-aloha-script-2025',
    title: 'Run ALOHA on the real robot (examples/aloha_real/main.py)',
    authors: ['Physical Intelligence'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'openpi',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/examples/aloha_real/main.py',
    type: 'docs',
  },
  // "A new inference call to the inner policy is only made when the current list of chunks is exhausted."
  {
    id: 'openpi-chunk-broker-2025',
    title: 'ActionChunkBroker (openpi-client)',
    authors: ['Physical Intelligence'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'openpi',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/packages/openpi-client/src/openpi_client/action_chunk_broker.py',
    type: 'docs',
  },
  // "How many actions to execute from a predicted action chunk before querying policy server again. 8 is usually a
  // good default (equals 0.5 seconds of action execution)." `DROID_CONTROL_FREQUENCY = 15`.
  {
    id: 'openpi-droid-script-2025',
    title: 'Run a policy on the DROID arm (examples/droid/main.py)',
    authors: ['Physical Intelligence'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'openpi',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/examples/droid/main.py',
    type: 'docs',
  },
  // `action_horizon: int = 50`, the default for π0 and π0.5. config.py sets 15 for `pi05_droid`.
  {
    id: 'openpi-model-config-2026',
    title: 'π0 and π0.5 model settings (pi0_config.py)',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'openpi',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/src/openpi/models/pi0_config.py',
    type: 'docs',
  },
  // `for inference_delay in [0, 1, 2, 3, 4]: for execute_horizon in range(max(1, inference_delay), 8 -
  // inference_delay + 1)`, with `action_chunk_size: int = 8` in model.py: the moves run never fall below the delay
  // or exceed the chunk minus the delay. Its only policy class is `FlowPolicy`.
  {
    id: 'rtc-kinetix-code-2025',
    title: 'Real-time chunking in Kinetix: evaluation code (eval_flow.py)',
    authors: ['Physical Intelligence'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/Physical-Intelligence/real-time-chunking-kinetix/blob/52d5446939dd1c138c62a47406bf0992777fa935/src/eval_flow.py',
    type: 'docs',
  },
];
