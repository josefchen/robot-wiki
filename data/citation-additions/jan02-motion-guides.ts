/**
 * Primary sources for the December 2026 reader fixes to the kinematics and motion retargeting guides. Same schema and
 * author-field policy as data/citations.ts: every entry was opened through the GitHub API on 27 December 2026, and the
 * comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "You must supply the robot's URDF." "We use Placo ... for handling our kinematics." "EEBoundsAndSafety: clamps the EE
  // pose to a workspace and rate-limits jumps for safety", with the example values {"min": [-1.0, -1.0, -1.0],
  // "max": [1.0, 1.0, 1.0]} and max_ee_step_m=0.10. The page covers the SO-100 and SO-101. Repository license: Apache 2.0.
  {
    id: 'lerobot-phone-teleop-2026',
    title: 'Phone teleoperation (LeRobot documentation)',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/main/docs/source/phone_teleop.mdx',
    type: 'docs',
  },
  // "replace the default KDL plugin for MoveIt! with TRAC-IK"; "Neither KDL nor TRAC-IK uses any mesh information to
  // determine if _valid_ IK solutions result in self-collisions." Default branch `rolling`, built with ament_cmake and
  // rclcpp (ROS 2), with a Python wrapper; LICENSE.txt is the three-clause BSD license.
  {
    id: 'trac-ik-repo-2026',
    title: 'TRAC-IK',
    authors: ['TRACLabs'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/traclabs/trac_ik',
    type: 'docs',
  },
  // "cuRoboV2 is a significant rewrite"; "cuRobo is released under the Apache 2.0 license"; "PyTorch, CUDA, and Warp".
  {
    id: 'curobo-repo-2026',
    title: 'cuRoboV2',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/NVlabs/curobo',
    type: 'docs',
  },
  // Section 3.3 at tag v0.7.8, the last cuRobo v1 release: "The Work and any derivative works thereof only may be used or
  // intended for use non-commercially ... 'non-commercially' means for research or evaluation purposes only."
  {
    id: 'curobo-v1-license-2023',
    title: 'cuRobo v0.7.8 license',
    authors: ['NVIDIA'],
    year: 2023,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/NVlabs/curobo/blob/v0.7.8/LICENSE',
    type: 'docs',
  },
  // "Cross-platform support (CPU, GPU, TPU) via JAX"; "is likely slower than other toolkits for collision-heavy
  // scenarios". MIT license.
  {
    id: 'pyroki-repo-2026',
    title: 'PyRoki',
    authors: ['Chung Min Kim'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/chungmin99/pyroki',
    type: 'docs',
  },
  // Header: "GNU Lesser General Public License ... either version 3 of the License, or at your option any later version".
  // "generates optimized C++ files"; "Planners require being able to process thousands of configurations per second." The
  // companion ikfast_generator_cpp.py writes "Licensed under the Apache License, Version 2.0" into every file it makes.
  {
    id: 'ikfast-code-2026',
    title: 'IKFast: The Robot Kinematics Compiler (ikfast.py)',
    authors: ['Rosen Diankov'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/rdiankov/openrave/blob/master/python/ikfast.py',
    type: 'docs',
  },
  // LICENSE.txt holds one line, "#TODO". The README trains and downloads one model for each arm.
  {
    id: 'ikflow-repo-2026',
    title: 'IKFlow',
    authors: ['Jeremy Morgan'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/jstmn/ikflow',
    type: 'docs',
  },
  // Table "Benchmarks & Known Limits", CPU latency on one thread: "Kinematic G1 (full / five_point, 30 Hz) | 1.6-2.1 ms
  // p50 (2.0-3.6 ms p99)".
  {
    id: 'emr-teleop-2026',
    title: 'EMR: real-time streaming teleoperation',
    authors: ['Zuxing Lu'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/Beat-in-our-hearts/EMR/blob/main/docs/TELEOP.md',
    type: 'docs',
  },
  // "foot pen > 2 mm (%), foot floating (> 3 cm during contact, %), foot sliding (cm/s), self-pen > 1 cm (%)"; "joint
  // jumps > 0.5 rad (%)".
  {
    id: 'emr-benchmark-2026',
    title: 'EMR: locomotion benchmark and metrics',
    authors: ['Zuxing Lu'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/Beat-in-our-hearts/EMR/blob/main/docs/benchmarks/locomotion.md',
    type: 'docs',
  },
  // "for the sole purpose of performing non-commercial scientific research, non-commercial education, or non-commercial
  // artistic projects"; "prohibits the use of the Software to train methods/algorithms/neural networks/etc. for
  // commercial ... use"; "For commercial uses of the Software, please send email to ps-license@..."
  {
    id: 'smplx-license-2026',
    title: 'SMPL-X license',
    authors: ['Max Planck Institute for Intelligent Systems'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/vchoutas/smplx/blob/main/LICENSE',
    type: 'docs',
  },
  // "This dataset can be used under the Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International Public
  // License".
  {
    id: 'lafan1-license-2022',
    title: 'Ubisoft La Forge Animation Dataset (LAFAN1)',
    authors: ['Ubisoft La Forge'],
    year: 2022,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/ubisoft/ubisoft-laforge-animation-dataset',
    type: 'docs',
  },
  // "This repository is retired and no longer maintained. BeyondMimic motion tracking lives on in mjlab"; "Unitree-retargeted
  // LAFAN1 Dataset is available on HuggingFace".
  {
    id: 'beyondmimic-tracking-repo-2026',
    title: 'BeyondMimic Motion Tracking Code',
    authors: ['Hybrid Robotics'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/HybridRobotics/whole_body_tracking',
    type: 'docs',
  },
  // "Reference motions are retargeted CSV files in Unitree's generalized coordinate convention"; "You must use mjlab's
  // converter (mjlab.scripts.csv_to_npz)"; "uv run train Mjlab-Tracking-Flat-Unitree-G1".
  {
    id: 'mjlab-motion-imitation-2026',
    title: 'Motion Imitation (mjlab documentation)',
    authors: ['mjlab contributors'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/mujocolab/mjlab/blob/main/docs/source/training/motion_imitation.rst',
    type: 'docs',
  },
  // "After the model training is completed, we need to perform sim2sim on the trained strategy in Mujoco to test the
  // performance of the model. Then deploy sim2real."; "make sure the on-borad control program has been closed" [sic].
  {
    id: 'unitree-rl-lab-2026',
    title: 'Unitree RL Lab',
    authors: ['Unitree Robotics'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/unitreerobotics/unitree_rl_lab',
    type: 'docs',
  },
  // "Running these models on real robots is dangerous and entirely at your own risk"; "E-stop (damping): B".
  {
    id: 'beyondmimic-controller-repo-2026',
    title: 'BeyondMimic Motion Tracking Inference',
    authors: ['Hybrid Robotics'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/HybridRobotics/motion_tracking_controller',
    type: 'docs',
  },
  // "Start the robot in the hoisting state"; "you can slowly lower the hoisting mechanism to let the robot's feet touch the
  // ground"; "After the robot is stable, you can gradually lower the hoisting rope"; "press the select button on the remote
  // control, the robot will enter the damping mode and fall down". Covers the G1, H1 and H1_2.
  {
    id: 'unitree-g1-deploy-2025',
    title: 'Deploy on Physical Robot (Unitree RL GYM)',
    authors: ['Unitree Robotics'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/unitreerobotics/unitree_rl_gym/blob/main/deploy/deploy_real/README.md',
    type: 'docs',
  },
  // "Always keep the robot on the gantry for initial testing"; "Have the emergency stop ready (L1 + R1)"; "WBT motions can
  // be dynamic - ensure adequate clearance around the robot"; "Test with simple motions before attempting complex
  // choreography". For the Unitree G1.
  {
    id: 'holosoma-g1-guide-2026',
    title: 'Real Robot Whole Body Tracking Workflow (holosoma)',
    authors: ['Amazon FAR'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/amazon-far/holosoma/blob/main/src/holosoma_inference/docs/workflows/real-robot-wbt.md',
    type: 'docs',
  },
  // Printed before it runs: "WARNING: Please ensure there are no obstacles around the robot while running this example."
  {
    id: 'unitree-g1-lowlevel-2026',
    title: 'G1 low-level control example (unitree_sdk2_python)',
    authors: ['Unitree Robotics'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub',
    url: 'https://github.com/unitreerobotics/unitree_sdk2_python/blob/master/example/g1/low_level/g1_low_level_example.py',
    type: 'docs',
  },
];
