import type { CompanyBrief } from '../schemas/company-brief.ts';

export const NVIDIA_BRIEF: CompanyBrief = {
  slug: 'nvidia',
  companyId: 'nvidia-robotics',
  title: 'NVIDIA Robotics: GR00T, Isaac, Cosmos, Thor',
  description:
    'NVIDIA builds robot software and computers: the GR00T robot models, Isaac Sim and Isaac Lab simulation, Cosmos world models and Jetson Thor.',
  lead: 'NVIDIA is a Santa Clara company whose robotics business provides Isaac Sim and Isaac Lab simulation, GR00T robot foundation models, Cosmos world models and Jetson Thor computers',
  asOf: '2026-12-27',
  summary: [
    'GR00T N1, from March 2025, came with an open 2-billion-parameter checkpoint under a noncommercial license. [[gr00t-n1-2025]] [[gr00t-n1-checkpoint-2025]] GR00T N1.7, a 3-billion-parameter model generally available since July 2026, can emit latent action tokens on Unitree\'s G1. [[isaac-gr00t-repo-2026]] NVIDIA\'s whole-body controller, GEAR-SONIC, decodes them into joint commands 50 times a second. [[isaac-gr00t-repo-2026]] [[groot-wbc-2026]] GR00T 2, from November 2026, is a world action model: one diffusion transformer predicts video and actions. [[gr00t-2-2026]] Its early access was still forthcoming in December 2026. [[gr00t-2-december-access-2026]] It pretrained on 402,730 hours of first-person human video, 10,184 hours of handheld-gripper data and 23,500 hours of robot demonstrations. [[gr00t-2-2026]] On 50 tasks new to the robot, NVIDIA reports 40% success with no target demonstrations and 95% after five. [[gr00t-2-2026]] The tasks were chosen because five demonstrations sufficed. [[gr00t-2-2026]] NVIDIA released 100,000 hours of Human-1M, the source of that video, as the Human-1M-100K dataset. [[gr00t-2-2026]]',
    'Isaac Lab, a GPU-parallel robot-learning framework, configures domain randomization as a curriculum. [[isaac-lab-2025]] Newton is an open GPU physics engine from Disney Research, Google DeepMind and NVIDIA. [[newton-lf-2025]] [[newton-repo-2026]] Isaac Lab 3.0, released in October 2026, runs one task API over PhysX or Newton. [[isaac-lab-3-ea-2026]] [[isaac-lab-3-0-2026]] With Newton, NVIDIA reports version 3.0 at up to 2.5 times the throughput of Isaac Lab 2.3 with PhysX on camera-based dexterity. [[nvidia-corl-gr00t-2-2026]] Version 3.1 (December) deprecates running inside Isaac Sim. [[isaac-lab-3-1-0-2026]] Isaac Sim 6.1 added hydroelastic contact to its experimental Newton integration, and beta system identification tools. [[isaac-sim-6-1-release-notes-2026]]',
    'NVIDIA released Cosmos 3 in May 2026 to do visual reasoning, world generation and action prediction in one model. [[nvidia-cosmos-3-launch-2026]] It predicts video from actions, actions from video, or both together as a policy. [[cosmos-3-2026]] An open checkpoint that simulates YAM and AgiBot two-arm robots followed later in 2026. [[cosmos3-interactive-sim-2026]] Jetson Thor T5000 offers 2,070 sparse FP4 TFLOPS and 128 GB at 40 to 130 W. [[jetson-thor-2026]] On a Unitree G1\'s onboard Thor, GR00T 2 Lightning takes 124 ms per 1.6-second action chunk. [[gr00t-2-2026]]',
  ],
};
