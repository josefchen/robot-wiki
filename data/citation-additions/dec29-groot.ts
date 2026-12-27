/**
 * Primary sources for the December 2026 rewrite of the NVIDIA GR00T guide. Same
 * schema and author-field policy as data/citations.ts: every entry was opened
 * and checked against the page it names, and the comment above it holds the
 * words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

const GROOT = 'https://github.com/NVIDIA/Isaac-GR00T/blob/83485ee431d67abd90f3d7032e917df368bef05f';
const SONIC = 'https://github.com/NVlabs/GR00T-WholeBodyControl/blob/1e1ec4f5f27e6c3e03048f693bd7c60cce04afda';
const G1_WORKFLOW = 'https://github.com/nvidia-isaac/GR00T-E2E-Reference-Workflow/blob/eb48c112abbf712b8fc6046e750effe24361528e/docs';

export const ADDITIONS: Citation[] = [
  // Commit of 7 July 2026, "GR00T N1.7 General Release"; it adds "GA messaging". README at that commit: "This is a
  // General Availability (GA) release."
  {
    id: 'gr00t-n17-general-release-2026',
    title: 'GR00T N1.7 General Release',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Commit in NVIDIA/Isaac-GR00T',
    url: 'https://github.com/NVIDIA/Isaac-GR00T/commit/1a1837f20538b7d7e21f977a11a5aee14f99803c',
    type: 'docs',
  },
  // Opened 5 November 2026. The question quotes the LICENSE file then beside the weights on Hugging Face: "only may
  // be used or intended for use non-commercially". An NVIDIA collaborator, 10 November: "The GR00T N1.7 weights are
  // under the NVIDIA Open Model License, which allows commercial use; the code is under Apache 2.0." The user, 25
  // November: "thank you ... for updating the LICENSE file on Hugging Face the same day!"
  {
    id: 'gr00t-n17-license-answer-2026',
    title: 'Which licence applies to the GR00T N1.7 weights?',
    authors: ['Klajdi00'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVIDIA/Isaac-GR00T issue 803, with NVIDIA\'s answer',
    url: 'https://github.com/NVIDIA/Isaac-GR00T/issues/803',
    type: 'docs',
  },
  // Holds the full NVIDIA Open Model License of 24 October 2025, which covers SONIC's weights; the source code is
  // Apache 2.0. 2.1: circumventing safety guardrails "without providing comparable alternatives" ends the rights.
  // 2.2: "reproduce, use, create derivative works of, make, have made, sell, offer for sale, distribute and import
  // the Model". 3: include "a copy of this Agreement" and "Licensed by NVIDIA Corporation under the NVIDIA Open Model
  // License." 6: "AS IS". 8: "You will defend, indemnify and hold harmless NVIDIA ... arising from Your use".
  {
    id: 'gear-sonic-license-2026',
    title: 'GR00T Whole-Body Control: Dual License Notice',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'License file of NVlabs/GR00T-WholeBodyControl',
    url: `${SONIC}/LICENSE`,
    type: 'docs',
  },
  // "Minimum: 1 GPU with 16 GB+ VRAM" to run; "Minimum: 1 GPU with 40 GB+ VRAM" to fine-tune, "keeping peak VRAM
  // under ~35 GB per GPU"; with --tune-llm or --tune-visual "80 GB+ per GPU recommended". Platform table: AGX Thor
  // 128 GB shared, Orin 64 GB shared. "10+ Hz: recommended minimum"; "< 10 Hz (Orin with TensorRT): only suitable
  // for slow, non-reactive tasks".
  {
    id: 'gr00t-hardware-guide-2026',
    title: 'Hardware Recommendations',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVIDIA/Isaac-GR00T (GitHub)',
    url: `${GROOT}/getting_started/hardware_recommendation.md`,
    type: 'docs',
  },
  // "Median complete-policy-call latency", TensorRT full pipeline: AGX Thor 76.8 ms, Jetson Orin 149.0 ms, RTX Pro
  // 6000 24.7 ms; AGX Thor "TensorRT optimized + mixed NVFP4" 35.6 ms. One call at a time, two 256x256 cameras.
  {
    id: 'gr00t-deployment-benchmarks-2026',
    title: 'GR00T Deployment & Inference Guide',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVIDIA/Isaac-GR00T (GitHub)',
    url: `${GROOT}/scripts/deployment/README.md`,
    type: 'docs',
  },
  // "a true "zero-shot" model (one that works perfectly on a new robot without any fine-tuning) does not currently
  // exist in the open VLA landscape". Demonstrations: "Simple, fixed-location tasks (Pick & Place): ~100
  // trajectories"; "Complex scenes or multi-step tasks: ~500+"; "High-DoF humanoid tasks: ~2,000+ trajectories (e.g.,
  // shelf-picking with G1)". "The current architecture is stateless and does not inherently "know" if a previous
  // attempt failed."
  {
    id: 'gr00t-n17-faq-2026',
    title: 'GR00T N1.7 FAQ',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVIDIA/Isaac-GR00T (GitHub)',
    url: `${GROOT}/FAQ.md`,
    type: 'docs',
  },
  // Real Unitree G1, N1.7 with SONIC. Pickup: 216 trials, 159 successes, 73.6%, "8 representative objects in the
  // training set", "Autonomous retries count as success", "roughly 18k episodes covering about 50 different objects".
  // Soda can: "step on the trigger, and drop the can inside", 12 trials, 8 successes, "roughly 150 episodes".
  {
    id: 'gr00t-g1-whole-body-benchmark-2026',
    title: 'GR00T Whole-Body Control Real-World Benchmark',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVIDIA/Isaac-GR00T (GitHub)',
    url: `${GROOT}/examples/GR00TWholeBodyControl/README.md`,
    type: 'docs',
  },
  // "Multi-GPU machine (4+ GPUs recommended)"; "Collect teleop demonstrations using VR whole-body teleoperation";
  // the model runs at 2.5 Hz and "SONIC then decodes these latents into full-body joint commands at 50 Hz"; "SONIC
  // handles the how: balance, locomotion, and smooth whole-body coordination".
  {
    id: 'gear-sonic-vla-workflow-2026',
    title: 'VLA Workflow: Collect, Fine-tune, Deploy',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVlabs/GR00T-WholeBodyControl documentation',
    url: `${SONIC}/docs/source/tutorials/vla_workflow.md`,
    type: 'docs',
  },
  // "The PolicyServer runs on a machine with a GPU. It loads your finetuned VLA model and serves inference over ZMQ."
  // "The camera server should be running as a systemd service on the robot."
  {
    id: 'gear-sonic-vla-inference-2026',
    title: 'VLA Inference',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'NVlabs/GR00T-WholeBodyControl documentation',
    url: `${SONIC}/docs/source/tutorials/vla_inference.md`,
    type: 'docs',
  },
  // "a Unitree G1 humanoid with Dex3-1 hands, a head-mounted Intel RealSense camera, and a Jetson AGX Thor connected
  // externally or through the Unitree Thor backpack"; "AGILE whole-body control stabilizes the lower body while an
  // operator or GR00T policy commands the upper body for an apple-to-plate manipulation task".
  {
    id: 'gr00t-g1-apple-workflow-2026',
    title: 'Unitree G1 Real-Robot Static Apple Pick-and-Place',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'nvidia-isaac/GR00T-E2E-Reference-Workflow (GitHub)',
    url: `${G1_WORKFLOW}/workflows/g1-real-static-apple.md`,
    type: 'docs',
  },
  // "Run on an x86_64 workstation with an L40-class GPU or better (40+ GB VRAM)." "Use at least 200 successful
  // episodes for the baseline apple-to-plate recipe". "If you want to skip fine-tuning, use the provided
  // nvidia/GR00T-N1.7-ApplePnP-V1 real-robot model."
  {
    id: 'gr00t-g1-apple-training-2026',
    title: 'Unitree G1 Policy Training',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'nvidia-isaac/GR00T-E2E-Reference-Workflow (GitHub)',
    url: `${G1_WORKFLOW}/real-robot-workflow/real-fine-tuning-and-leapp.md`,
    type: 'docs',
  },
  // For the simulated apple task: "A training GPU with at least 48 GB VRAM. The documented single-GPU configuration uses
  // an NVIDIA RTX 6000 Ada"; "about 2–3 hours for 20,000 steps on that GPU".
  {
    id: 'gr00t-g1-simulation-training-2026',
    title: 'G1 Policy Training',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'nvidia-isaac/GR00T-E2E-Reference-Workflow (GitHub)',
    url: `${G1_WORKFLOW}/how-to/fine-tune-gr00t.md`,
    type: 'docs',
  },
  // "The Unitree G1 does not include a built-in e-stop button." "Ensure at least one person can activate the approved
  // external stop or abort mechanism at all times." "Use at least two people: one operator and one safety monitor."
  {
    id: 'gr00t-g1-safety-2026',
    title: 'Unitree G1 Introduction and Safety',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'nvidia-isaac/GR00T-E2E-Reference-Workflow (GitHub)',
    url: `${G1_WORKFLOW}/real-robot-workflow/g1-introduction-and-safety.md`,
    type: 'docs',
  },
  // "repeated the 25-position set four times for 100 rollouts and measured a 68% success rate"; the record "does not
  // define the completion condition, timeout, or intervention scoring".
  {
    id: 'gr00t-g1-apple-evaluation-2026',
    title: 'Unitree G1 Policy Deployment and Evaluation',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'nvidia-isaac/GR00T-E2E-Reference-Workflow (GitHub)',
    url: `${G1_WORKFLOW}/real-robot-workflow/real-deployment.md`,
    type: 'docs',
  },
  // "GR00T N1.5 support was removed from LeRobot, and current releases support GR00T N1.7 only." "GR00T N1.7 is
  // released under the NVIDIA Open Model License Agreement."
  {
    id: 'lerobot-groot-docs-2026',
    title: 'GR00T Policy',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'LeRobot documentation',
    url: 'https://github.com/huggingface/lerobot/blob/9f4476652dc4371618fcbe1607620e2e3b9e46a2/docs/source/groot.mdx',
    type: 'docs',
  },
];
