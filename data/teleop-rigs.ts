/**
 * Teleop-rig comparison data: one row per reference rig family, for the
 * /data-hardware/teleop-rigs module.
 *
 * Each price belongs to a named configuration. GELLO and UMI quote parts;
 * the ALOHA-class row quotes Trossen’s Stationary AI. The VR family has
 * no single published system cost. Each recording entry names signals
 * saved by a reference setup. Collection scale and embodiment gap are
 * qualitative comparisons, with a source and explanation in each row.
 *
 * The rows are typed against the Zod schema's inferred type, and the schema
 * itself parses them at build time on the server (lib/registry-validation.ts,
 * run while the article routes prerender) and in the unit suite, so a
 * malformed row still fails the build. The parse is deliberately not done
 * here: the teleop-rig matrix renders in the browser, and a module-scope parse would
 * bundle zod into every page that mounts it. The type-only import keeps its
 * explicit .ts extension so plain node can load this file too.
 */
import type { TeleopRig } from './schemas/teleop-rig.ts';

export type { RigRating, TeleopRig } from './schemas/teleop-rig.ts';

export const GELLO_UR5_PARTS_URL =
  'https://docs.google.com/document/d/1bdvqPiW4jI5PJm6aIFizhcTuyVJZGEIgqbJe92IoyaM/mobilebasic#h.f7hzfvpx3f7v';

const ROWS: TeleopRig[] = [
  {
    id: 'aloha-workstation',
    name: 'ALOHA-class workstation',
    family: 'Bimanual leader-follower workstation',
    representatives: ['ALOHA 2 (Google DeepMind)', 'Trossen AI Stationary and Mobile AI'],
    costUsd: 23995.95,
    costNote: 'Trossen AI Stationary AI list price, two arms; the ACT paper (2023) put the original ALOHA at $18k, or $20k with add-ons such as cameras',
    recording:
      'Leader joint commands, follower joint positions and camera images',
    throughput: 'low',
    throughputNote:
      'Each simultaneous demonstration occupies one operator and one workstation',
    embodimentGap: 'low',
    embodimentGapNote:
      'The leader commands the corresponding follower joints. The recording keeps the commanded and observed positions distinct',
    details: {
      cost:
        'The 2023 ACT paper put the original bimanual ALOHA at $18k, or $20k after optional add-ons such as cameras. That is the authors\' build cost for one configuration, not a current vendor quote. Trossen Robotics, which ended its ALOHA kits in 2025 and now sells the Trossen AI line, lists the bimanual Stationary AI at $23,995.95 and Mobile AI at $33,695.95, with the single-arm WidowX AI entry point at $4,545.95.',
      recording:
        'The leader and follower share their joint layout. In the original ACT experiment, ALOHA recorded joint positions and actions at 50 Hz. Trossen lists a 500 Hz control frequency for its later arms. That figure describes the controller in the newer hardware.',
      throughput:
        'ALOHA Unleashed used 10 physical robots and a pool of 35 operators. Across eight months they recorded over 26,000 episodes on five tasks. To work out episodes per operator-hour, you would also need their time spent collecting.',
      embodimentGap:
        'A leader joint commands its matching follower joint. That makes a demonstration easy to express in robot coordinates. Under load, the follower can still lag behind the commanded position.',
    },
    links: [
      { label: 'ACT recording setup', url: 'https://arxiv.org/pdf/2304.13705#page=3' },
      { label: 'ALOHA Unleashed collection', url: 'https://arxiv.org/html/2410.13126v1#S3.SS2' },
      { label: 'Trossen AI', url: 'https://www.trossenrobotics.com/ai' },
    ],
    sources: [
      'act-aloha-2023',
      'aloha-unleashed-2024',
      'mobile-aloha-2024',
      'trossen-ai-2026',
      'trossen-aloha-eol-2025',
    ],
  },
  {
    id: 'gello',
    name: 'GELLO',
    family: 'Scaled replica of the robot arm',
    representatives: ['GELLO for Franka, UR5 and xArm'],
    costUsd: 272.18,
    costNote: 'One UR5 controller at 2023 prices, before printing or buying the robot arm',
    recording:
      'Joint commands and measured robot joint positions',
    throughput: 'medium',
    throughputNote:
      'Each target arm needs a matching controller assembled from printed and catalog parts',
    embodimentGap: 'low',
    embodimentGapNote:
      'The replica shares the arm joint structure, so the operator feels the arm constraints directly',
    details: {
      cost:
        'The authors list $272.18 for the purchased hardware in one UR5 controller, including seven motors, cables and power electronics. Printing the links and gripper and supplying the UR5 are separate costs. The xArm list totals $278.18 and the Franka list totals $287.20.',
      recording:
        'GELLO reads the leader joints to set the robot’s joint targets. Its recorder saves each command alongside the observed robot joint positions. A command can be ahead of the arm while it moves.',
      throughput:
        'Each robot model needs a controller with matching joints. The paper describes builds for Franka, UR5 and xArm. The assembly guide also covers passive and active controllers for YAM.',
      embodimentGap:
        'Because the replica is a small-scale, kinematically equivalent version of the target arm, the operator controls it directly in joint space and can feel joint limits and singularities through the linkage, which the paper credits with more reliable teleoperation.',
    },
    links: [
      { label: 'GELLO paper', url: 'https://arxiv.org/abs/2309.13037' },
      { label: 'UR5 parts list', url: GELLO_UR5_PARTS_URL },
      { label: 'Recording code', url: 'https://github.com/wuphilipp/gello_software/blob/1b3fec5af2c0f6ea23efde888615da5871e6b6bb/gello/data_utils/format_obs.py#L9-L22' },
    ],
    sources: ['gello-2023', 'gello-assembly-guide', 'gello-recording-code'],
  },
  {
    id: 'umi',
    name: 'UMI',
    family: 'Handheld gripper, no robot at collection',
    representatives: ['UMI gripper with GoPro wrist camera'],
    costUsd: 371,
    costNote: '$73 printed gripper + $298 GoPro and accessories, per gripper',
    recording:
      'Wrist video, estimated gripper pose and jaw opening',
    throughput: 'high',
    throughputNote:
      '111 demonstrations an hour arranging cups, over 3 times the rate of spacemouse teleoperation',
    embodimentGap: 'medium',
    embodimentGapNote:
      'The handheld gripper records motion relative to its camera. The receiving arm must be able to reach the same poses',
    details: {
      cost:
        'The paper bills the 3D-printed gripper at $73 and the GoPro camera and accessories at $298, for a $371 collection rig per gripper. Deployment still needs an arm with a compatible gripper and camera setup, which the paper demonstrated on UR5 and Franka; the UMI gripper itself has an 80 mm finger stroke.',
      recording:
        'A wrist-mounted camera films the scene and the gripper. Tracking recovers the gripper’s path and the distance between its jaws. The original gripper has no force sensor.',
      throughput:
        'For cup arranging, 15-minute sessions gave rates of 111 demonstrations per hour with UMI, 35 steering a robot with a spacemouse and 231 by bare hand. A second UMI collector needs a gripper and camera.',
      embodimentGap:
        'UMI matched the wrist-camera view, gripper and timing when moving a cup-arranging policy between arms. The same policy finished 18 of 20 attempts on a Franka FR2. The robot reached a joint limit on the two failures.',
    },
    links: [
      { label: 'UMI paper', url: 'https://arxiv.org/abs/2402.10329' },
      { label: 'Franka cup trials', url: 'https://arxiv.org/html/2402.10329v1#S5.SS1.p4.1' },
      { label: 'Project site', url: 'https://umi-gripper.github.io/' },
    ],
    sources: ['umi-2024', 'umi-gripper-site-2024'],
  },
  {
    id: 'vr-teleop',
    name: 'VR teleoperation',
    family: 'Headset plus retargeted human motion',
    representatives: ['DROID Quest 2 rig', 'Open-TeleVision', 'Bunny-VisionPro'],
    // No source publishes a total system cost for the family: the DROID
    // stack (Quest 2 + Franka + 3 ZED cameras) and the Bunny-VisionPro
    // stack (Vision Pro + dexterous hands) are both unpriced as systems.
    // Headset prices live in the module prose, not in this cell.
    costUsd: null,
    recording:
      'DROID saves robot joint positions, joint commands and camera images',
    throughput: 'high',
    throughputNote:
      'DROID: 50 operators across 13 institutions collected 76,000 trajectories (350 hours) in 12 months',
    embodimentGap: 'high',
    embodimentGapNote:
      'Moving a controller sets a target for the robot’s tool. The robot calculates which joint angles will take it there',
    details: {
      cost:
        'No system cost is published. The family spans commodity headsets (DROID used Meta Quest 2 with Franka Panda rigs; a Meta Quest 3S now lists from $349.99) up to an Apple Vision Pro, launched at $3,499, driving dexterous hands in Bunny-VisionPro, and the robot hardware dominates the total either way.',
      recording:
        'The operator steers with a handheld VR controller. In a DROID recording, observation/joint_position holds seven measured joint angles. action_dict/joint_position holds seven commanded angles for the same step.',
      throughput:
        'DROID used 18 robots and 50 collectors at 13 institutions. They recorded 76,000 trajectories over 12 months. Each site still needed a robot and cameras. The dataset counts demonstrations collected across sites.',
      embodimentGap:
        'A person can move a controller toward a pose the arm cannot reach. DROID maps controller motion to the Franka’s tool. Bunny-VisionPro also checks for collisions and arm configurations that restrict motion.',
    },
    links: [
      { label: 'DROID recording fields', url: 'https://github.com/droid-dataset/droid/blob/33ae6a67274f36d2e29525b86f23a56616ef43a7/docs/the-droid-dataset.md?plain=1#L61-L75' },
      { label: 'Open-TeleVision', url: 'https://arxiv.org/abs/2407.01512' },
      { label: 'Bunny-VisionPro', url: 'https://arxiv.org/abs/2407.03162' },
    ],
    sources: ['droid-2024', 'droid-recording-fields', 'open-television-2024', 'bunny-visionpro-2024', 'apple-visionpro-price-2024', 'meta-quest-3s-page-2026'],
  },
];

/** Schema-validated at build time by lib/registry-validation.ts. */
export const TELEOP_RIGS: TeleopRig[] = ROWS;
