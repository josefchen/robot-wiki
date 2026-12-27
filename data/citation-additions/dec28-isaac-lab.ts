/**
 * Primary sources for the December 2026 guide to Isaac Lab. Same schema and
 * author-field policy as data/citations.ts: every entry was opened and checked
 * against the page it names, and the comment above it holds the words that
 * support it. Documentation pages were read in the source of tag v3.1.0.
 */
import type { Citation } from '../schemas/citation.ts';

const DOCS = 'https://isaac-sim.github.io/IsaacLab/v3.1.0/source';
const VENUE = 'Isaac Lab Documentation, version 3.1.0';
const DEVELOPERS = ['The Isaac Lab Project Developers'];

export const ADDITIONS: Citation[] = [
  // Published 19 December 2026. "This release targets Isaac Sim 6.3, Python 3.12, PyTorch 2.11 with CUDA 13.0,
  // NVIDIA Warp 1.20.1, and Newton 1.9.0." "The Isaac Sim / Kit execution path and the Kit and Rerun visualizers
  // are deprecated in 3.1 and scheduled for removal in 3.2." "Isaac Lab Mimic is deprecated. Use AutoData". MDP2:
  // "3.9–13× faster MDP work and 1.3–3.3× faster complete environment steps". Steel: "2.5× the training
  // throughput of Newton MJWarp on Franka drawer opening and 1.7× on flat-terrain ANYmal-D locomotion". OptiX:
  // "7.3–14× higher rendering throughput than Newton Warp" at "64×64 RGB camera output".
  {
    id: 'isaac-lab-3-1-0-2026',
    title: 'Isaac Lab 3.1',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub release v3.1.0, isaac-sim/IsaacLab',
    url: 'https://github.com/isaac-sim/IsaacLab/releases/tag/v3.1.0',
    type: 'docs',
  },
  // Published 26 June 2024. "Welcome to the first official release of Isaac Lab! Building upon the foundation of
  // the Orbit framework"; "we highly recommend using Isaac Lab with Isaac Sim 4.0.0".
  {
    id: 'isaac-lab-1-0-0-2024',
    title: 'Isaac Lab v1.0.0',
    authors: ['NVIDIA'],
    year: 2024,
    accessedOn: '2026-12-27',
    venue: 'GitHub release v1.0.0, isaac-sim/IsaacLab',
    url: 'https://github.com/isaac-sim/IsaacLab/releases/tag/v1.0.0',
    type: 'docs',
  },
  // Published 28 October 2025. "The Isaac Lab 2.3.0 release, built on Isaac Sim 5.1, delivers enhancements across
  // dexterous manipulation, teleoperation, and learning workflows."
  {
    id: 'isaac-lab-2-3-0-2025',
    title: 'Isaac Lab v2.3.0',
    authors: ['NVIDIA'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'GitHub release v2.3.0, isaac-sim/IsaacLab',
    url: 'https://github.com/isaac-sim/IsaacLab/releases/tag/v2.3.0',
    type: 'docs',
  },
  // Compatibility table: 3.1.0 with Isaac Sim 6.3, 3.0.0 with 6.2, 2.3.X with 4.5, 5.0 and 5.1. "The Isaac Lab
  // framework is released under BSD-3 License." "for some workflows that require Isaac Sim, it includes components
  // under proprietary licensing terms"; "Kit-less Newton workflows do not require Isaac Sim."
  {
    id: 'isaac-lab-readme-2026',
    title: 'Isaac Lab',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'README of isaac-sim/IsaacLab at version 3.1.0',
    url: 'https://github.com/isaac-sim/IsaacLab/blob/v3.1.0/README.md',
    type: 'docs',
  },
  // "Since it is built on top of Isaac Sim, it is required to install Isaac Sim before installing Isaac Lab";
  // Ubuntu 22.04 or Windows 11; "RAM: 32 GB or more. GPU VRAM: 16 GB or more"; Python 3.11 with Isaac Sim 5.X.
  {
    id: 'isaac-lab-installation-2-3-2026',
    title: 'Local Installation',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Isaac Lab Documentation, version 2.3.2',
    url: 'https://isaac-sim.github.io/IsaacLab/v2.3.2/source/setup/installation/index.html',
    type: 'docs',
  },
  // "uv is the only supported installation method; create a new environment instead of upgrading an existing 2.x
  // environment." "Isaac Lab 3.0 removes isaaclab.sh, isaaclab.bat". "The quaternion format changed from WXYZ to
  // XYZW." "The old Imu (full state sensor) has been renamed to Pva." "both IsaacGymEnvs and the Isaac Gym Preview
  // Release are now deprecated".
  {
    id: 'isaac-lab-migration-2026',
    title: 'Migrating To 3.0',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/isaaclab/migrating.html`,
    type: 'docs',
  },
  // "At its core, Isaac Lab is not a robotics simulator; it is a framework for building robot learning applications
  // on top of a simulator." Backend table: Newton "without Isaac Sim"; OvPhysX "Cannot be mixed together with Isaac
  // Sim workflows"; Isaac Sim PhysX "Requires the larger Isaac Sim and Kit runtime".
  {
    id: 'isaac-lab-ecosystem-2026',
    title: 'Ecosystem',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/isaaclab/ecosystem.html`,
    type: 'docs',
  },
  // The page's own task list holds 172 tasks: 49 core, 103 contributed and 20 experimental compiled versions. Of the
  // 49 core tasks 45 list ovphysx, 41 newton_mjwarp, 34 newton_steel and 22 newton_kamino. Three contributed suction
  // stacking tasks list isaacsim_physx as their only engine.
  {
    id: 'isaac-lab-environments-2026',
    title: 'Environments',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/isaaclab/environments.html`,
    type: 'docs',
  },
  // Snapshot of 26 November 2026, 165 runs at commit ebf162a: 8,192 environments, 10 measured iterations, seed 42,
  // "NVIDIA RTX PRO 6000 Blackwell Server Edition", 94.97 GB, driver 595.58.03. Lift-KukaAllegro 59,640 steps a
  // second in isaacsim_physx and 234,679.3 in newton_mjwarp. Every row is marked "dirty working tree reported". The
  // README beside it: "Training FPS (including policy updates)"; "All plotted runs use 8,192 environments and the
  // same single-GPU hardware."
  {
    id: 'isaac-lab-benchmarks-2026',
    title: 'Environment performance, release snapshots',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Benchmark file in isaac-sim/IsaacLab, version 3.1.0',
    url: 'https://github.com/isaac-sim/IsaacLab/blob/v3.1.0/docs/source/_static/benchmarks/environment-performance-release.csv',
    type: 'docs',
  },
  // One file per robot, among them Franka, UR10, Kinova, Flexiv, SO-101, Sawyer, OpenArm (openarm.py), Allegro and
  // Shadow hands, ANYmal B, C and D, Spot, Unitree A1, Go1, Go2, H1, H2 and G1, Digit, Cassie, GR1T2 and Crazyflie.
  {
    id: 'isaac-lab-robots-2026',
    title: 'Robot configurations in isaaclab_assets',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Source folder in isaac-sim/IsaacLab, version 3.1.0',
    url: 'https://github.com/isaac-sim/IsaacLab/tree/v3.1.0/source/isaaclab_assets/isaaclab_assets/robots',
    type: 'docs',
  },
  // Lists camera, lidar, ray caster, contact sensor, frame transformer, IMU, PVA and joint wrench sensor.
  {
    id: 'isaac-lab-sensors-2026',
    title: 'Sensors',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/concepts/sensors/index.html`,
    type: 'docs',
  },
  // "start with RSL-RL"; also skrl, RL-Games, Stable-Baselines3 and TorchRL, with RLinf and Isaac RLPT for
  // post-training vision-language-action models.
  {
    id: 'isaac-lab-rl-docs-2026',
    title: 'Reinforcement Learning',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/concepts/reinforcement_learning.html`,
    type: 'docs',
  },
  // "OVRTX is the recommended RTX renderer. Isaac RTX is the legacy RTX renderer".
  {
    id: 'isaac-lab-renderers-2026',
    title: 'Renderers',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/concepts/renderers.html`,
    type: 'docs',
  },
  // "Deterministic execution can increase memory use and reduce simulation performance." "Steel and MJWarp on the
  // GPU ... support only run_to_run". "PhysX does not guarantee determinism for any scene with non-rigid bodies".
  // "best-effort on OvPhysX and not verified end to end".
  {
    id: 'isaac-lab-reproducibility-2026',
    title: 'Reproducibility and Determinism',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/how-to/reproducibility.html`,
    type: 'docs',
  },
  // "Surface grippers require CPU simulation." "The PhysX GPU articulation solver can corrupt articulation state
  // when a scene contains more than 32 articulation instances and at least one articulation has more than 64
  // links." "a read taken between a reset and the next step returns the previous frame".
  {
    id: 'isaac-lab-known-issues-2026',
    title: 'Known Issues',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/refs/issues.html`,
    type: 'docs',
  },
  // "Multi-GPU and multi-node training requires Linux and NVIDIA NCCL. Windows is not supported."
  // "train_multigpu is experimental and may change in a future release."
  {
    id: 'isaac-lab-multi-gpu-2026',
    title: 'Multi-GPU and Multi-Node Training',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/features/multi_gpu.html`,
    type: 'docs',
  },
  // "Expect similar behavior, not identical trajectories." Three tasks are listed as validated: Lift-Franka,
  // Velocity-Rough-G1 and Velocity-Rough-AnymalD. "PhysX and MJWarp may order joints and bodies differently".
  {
    id: 'isaac-lab-policy-transfer-2026',
    title: 'Transfer Policies Between PhysX and Newton',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/how-to/transfer_policies_between_physx_and_newton.html`,
    type: 'docs',
  },
  // "Equal material coefficients do not guarantee equal slip, grasp stability, or contact counts."
  {
    id: 'isaac-lab-solver-differences-2026',
    title: 'Solver Differences',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/concepts/solver_differences.html`,
    type: 'docs',
  },
  // "Most Isaac Lab packages are open-sourced under the BSD-3-Clause license. The isaaclab_mimic package and its
  // related scripts are licensed under Apache-2.0"; "Redistribution and use in source and binary forms, with or
  // without modification, are permitted".
  {
    id: 'isaac-lab-license-2026',
    title: 'License',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: VENUE,
    url: `${DOCS}/refs/license.html`,
    type: 'docs',
  },
  // "The Isaac Sim source code in this repository is licensed under the Apache License 2.0. Additional components
  // have separate terms", among them "NVIDIA-provided assets" and "the Omniverse Kit SDK".
  {
    id: 'isaac-sim-repo-2026',
    title: 'NVIDIA Isaac Sim',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub repository isaac-sim/IsaacSim, README as of 2026-12-27',
    url: 'https://github.com/isaac-sim/IsaacSim',
    type: 'docs',
  },
  // Version 0.2.0, Apache-2.0: generates demonstrations from a few recorded ones with MimicGen, DexMimicGen, SkillGen
  // and SoftMimicGen. Lists Isaac Lab 3.0.0, Isaac Sim 6.1.0 and Linux.
  {
    id: 'autodata-repo-2026',
    title: 'AutoData',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub repository isaac-sim/AutoData, README as of 2026-12-27',
    url: 'https://github.com/isaac-sim/AutoData',
    type: 'docs',
  },
  // On Isaac Lab: "requires the Omniverse runtime, which adds installation complexity and startup latency". "mjlab
  // targets a single physics stack, MuJoCo Warp". "High-fidelity RGB rendering is out of scope".
  {
    id: 'mjlab-motivation-2026',
    title: 'Why mjlab?',
    authors: ['The mjlab Developers'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'mjlab documentation',
    url: 'https://mujocolab.github.io/mjlab/main/source/motivation.html',
    type: 'docs',
  },
  // "mjlab requires an NVIDIA GPU for training. macOS is supported for evaluation only." Apache License 2.0.
  {
    id: 'mjlab-repo-2026',
    title: 'mjlab',
    authors: ['The mjlab Developers'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub repository mujocolab/mjlab, README as of 2026-12-27',
    url: 'https://github.com/mujocolab/mjlab',
    type: 'docs',
  },
  // Published 23 December 2026 as a pre-release: "Isaac Sim 7.0.0 Alpha 2".
  {
    id: 'isaac-sim-7-alpha-2026',
    title: 'Isaac Sim 7.0.0 Alpha 2',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub release v7.0.0a2, isaac-sim/IsaacSim',
    url: 'https://github.com/isaac-sim/IsaacSim/releases/tag/v7.0.0a2',
    type: 'docs',
  },
  // Published 10 December 2026, the version Isaac Lab 3.1 targets.
  {
    id: 'newton-v1-9-0-2026',
    title: 'Newton v1.9.0',
    authors: ['Newton project (Linux Foundation)'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub release v1.9.0, newton-physics/newton',
    url: 'https://github.com/newton-physics/newton/releases/tag/v1.9.0',
    type: 'docs',
  },
  // Trained in Isaac Sim and Isaac Lab, "achieving a zero-shot sim-to-real policy" on a Unitree Go1, "with
  // experimental results showing similar velocity tracking performance to the quadruped's integrated controller, with
  // a greater ability to recover from large disturbances, and achieve linear velocities of 2.0 m/s".
  {
    id: 'dowdy-isaac-quadruped-2025',
    title: 'Isaac Sim-to-Real: Reinforcement Learning based Locomotion for Quadrupeds',
    authors: ['Jordan Dowdy', 'Jean Chagas Vaz'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'IEEE CASE 2025',
    arxiv: '2607.18135',
    url: 'https://arxiv.org/abs/2607.18135',
    type: 'paper',
  },
  // "Isaac Lab can operate Newton suction tools and authored PhysX grippers"; for Newton, "a payload must have one box collision shape".
  {
    id: 'isaac-lab-surface-gripper-2026',
    title: 'Interacting with a surface gripper',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Isaac Lab Documentation, version 3.1.0',
    url: 'https://isaac-sim.github.io/IsaacLab/v3.1.0/source/how-to/run_surface_gripper.html',
    type: 'docs',
  },
  // The Newton suction example runs with "--device cuda:0".
  {
    id: 'isaac-lab-conveyors-2026',
    title: 'Controlling conveyors',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Isaac Lab Documentation, version 3.1.0',
    url: 'https://isaac-sim.github.io/IsaacLab/v3.1.0/source/how-to/conveyors.html',
    type: 'docs',
  },
  // "SkillGen requires Isaac Lab, Isaac Sim, and cuRobo." The mimic extra in pyproject.toml does not list cuRobo.
  {
    id: 'isaac-lab-skillgen-2026',
    title: 'SkillGen for automated demonstration generation',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Isaac Lab Documentation, version 3.1.0',
    url: 'https://isaac-sim.github.io/IsaacLab/v3.1.0/source/features/imitation-learning/skillgen.html',
    type: 'docs',
  },
  // "Reduce ``--num_envs`` if the batch does not fit your GPU."
  {
    id: 'isaac-lab-tutorial-2026',
    title: 'Tutorial: placing a vial with an SO-101 arm',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'isaac-sim/IsaacLab, version 3.1.0',
    url: 'https://github.com/isaac-sim/IsaacLab/blob/v3.1.0/docs/source/isaaclab/tutorial.rst',
    type: 'docs',
  },
  // "The NVIDIA open kernel modules can be used on any Turing or later GPU (see the table below)"; the table lists the
  // GeForce RTX 2060.
  {
    id: 'nvidia-open-gpu-modules-2026',
    title: 'NVIDIA Linux Open GPU Kernel Module Source',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/NVIDIA/open-gpu-kernel-modules/blob/620.85.02/README.md',
    type: 'docs',
  },
  // "``uv run`` installs the core dependencies automatically"; Isaac-Cartpole trains on Newton MJWarp by default.
  {
    id: 'isaac-lab-quickstart-2026',
    title: 'Quickstart',
    authors: DEVELOPERS,
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Isaac Lab Documentation, version 3.1.0',
    url: 'https://isaac-sim.github.io/IsaacLab/v3.1.0/source/isaaclab/quickstart.html',
    type: 'docs',
  },
  // "CameraSensor renders RGB and depth images on the GPU using MuJoCo Warp's ray-traced rendering pipeline."
  {
    id: 'mjlab-rgbd-camera-2026',
    title: 'RGB-D Camera',
    authors: ['The mjlab Developers'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'mjlab documentation',
    url: 'https://mujocolab.github.io/mjlab/main/source/sensors/rgbd_camera.html',
    type: 'docs',
  },
];
