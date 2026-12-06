/**
 * Teleop-rig comparison data: one row per reference rig family, for the
 * /data-hardware/teleop-rigs module.
 *
 * Sources: the primary sources each row cites, verified live (2026-08-17). Rules:
 *   - Figures no source publishes are null and render as "not disclosed";
 *     nothing is guessed (the VR family's total system cost).
 *   - Numeric costs require a supported USD value and purchase scope. GELLO
 *     and UMI retain their cited primary BOMs. The ALOHA-class row states the
 *     ACT paper's build cost for the original 2023 ALOHA in cost context, not
 *     as a configuration-specific USD sorting value. No other cost was re-audited.
 *   - Ratings are ordered low < medium < high; each note states what the
 *     rating means for that dimension and row.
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
    representatives: ['ALOHA 2 (Stanford)', 'Trossen AI Stationary and Mobile AI'],
    costUsd: 23995.95,
    costNote: 'Trossen AI Stationary AI list price, two arms; the ACT paper (2023) put the original ALOHA at $18k, or $20k with add-ons such as cameras',
    dataQuality: 'high',
    dataQualityNote:
      'The original ALOHA recorded joint-space demonstrations 50 times per second',
    throughput: 'low',
    throughputNote:
      'Each simultaneous demonstration occupies one operator and one workstation',
    embodimentGap: 'low',
    embodimentGapNote:
      'The leader commands the corresponding follower joints. The recording keeps the commanded and observed positions distinct',
    details: {
      cost:
        'The 2023 ACT paper put the original bimanual ALOHA at $18k, or $20k after optional add-ons such as cameras. That is the authors\' build cost for one configuration, not a current vendor quote. Trossen Robotics, which renamed its ALOHA line Trossen AI, lists the bimanual Stationary AI at $23,995.95 and Mobile AI at $33,695.95, with the single-arm WidowX AI entry point at $4,545.95.',
      dataQuality:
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
    ],
  },
  {
    id: 'gello',
    name: 'GELLO',
    family: 'Kinematically matched exoskeleton',
    representatives: ['GELLO for Franka, UR5 and xArm'],
    costUsd: 272.18,
    costNote: 'One UR5 controller, before printing or buying the robot arm',
    dataQuality: 'high',
    dataQualityNote:
      'A scaled kinematic twin of the target arm; joint readings map one-to-one onto robot commands',
    throughput: 'medium',
    throughputNote:
      'Each target arm needs a matching controller assembled from printed and catalog parts',
    embodimentGap: 'low',
    embodimentGapNote:
      'The replica shares the arm joint structure, so the operator feels the arm constraints directly',
    details: {
      cost:
        'The authors list $272.18 for the purchased hardware in one UR5 controller, including seven motors, cables and power electronics. Printing the links and gripper and supplying the UR5 are separate costs. The xArm list totals $278.18 and the Franka list totals $287.20.',
      dataQuality:
        'The device is constructed with the same kinematic structure as the target arm, so joint readings map directly onto robot commands with no inverse-kinematics remapping. In the paper user study with 12 participants and 5 tasks on a bimanual pair of UR5 arms, GELLO produced more reliable and more efficient demonstration collection than VR controllers or a 3D spacemouse.',
      throughput:
        'Each robot model needs a controller with matching joints. The paper describes builds for Franka, UR5 and xArm. The assembly guide also covers passive and active controllers for YAM.',
      embodimentGap:
        'Because the replica is a small-scale, kinematically equivalent version of the target arm, the operator controls it directly in joint space and can feel joint limits and singularities through the linkage, which the paper credits with more reliable teleoperation.',
    },
    links: [
      { label: 'GELLO paper', url: 'https://arxiv.org/abs/2309.13037' },
      { label: 'UR5 parts list', url: GELLO_UR5_PARTS_URL },
      { label: 'Project site', url: 'https://wuphilipp.github.io/gello_site/' },
    ],
    sources: ['gello-2023', 'gello-assembly-guide'],
  },
  {
    id: 'umi',
    name: 'UMI',
    family: 'Handheld gripper, no robot at collection',
    representatives: ['UMI gripper with GoPro wrist camera'],
    costUsd: 371,
    costNote: '$73 printed gripper + $298 GoPro and accessories, per gripper',
    dataQuality: 'medium',
    dataQualityNote:
      '155-degree fisheye wrist camera with SLAM-recovered gripper pose; no force channel',
    throughput: 'high',
    throughputNote:
      '111 demonstrations an hour arranging cups, over 3 times the rate of spacemouse teleoperation',
    embodimentGap: 'medium',
    embodimentGapNote:
      'The handheld gripper records motion relative to its camera. The receiving arm must be able to reach the same poses',
    details: {
      cost:
        'The paper bills the 3D-printed gripper at $73 and the GoPro camera and accessories at $298, for a $371 collection rig per gripper. Deployment still needs an arm with a compatible gripper and camera setup, which the paper demonstrated on UR5 and Franka; the UMI gripper itself has an 80 mm finger stroke.',
      dataQuality:
        'A wrist-mounted GoPro with a 155-degree fisheye lens and side mirrors supplies the visual context, and SLAM recovers the gripper pose at high frequency. There is no force or tactile channel, and the recorded motion comes from a human hand holding a gripper, not from a robot. UMI answers the deployability problem with inference-time latency matching and a camera-relative trajectory action representation.',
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
    dataQuality: 'medium',
    dataQualityNote:
      'Immersive stereo view and mirrored motion; actions are retargeted from the operator, not recorded from robot joints',
    throughput: 'high',
    throughputNote:
      'DROID: 50 operators across 13 institutions collected 76,000 trajectories (350 hours) in 12 months',
    embodimentGap: 'high',
    embodimentGapNote:
      'Human hand and controller poses must be remapped through inverse kinematics onto robot joints; calibration and avoidance layers exist because the mapping drifts',
    details: {
      cost:
        'No system cost is published. The family spans commodity headsets (DROID used Meta Quest 2 with Franka Panda rigs; a Meta Quest 3S now lists from $349.99) up to an Apple Vision Pro, launched at $3,499, driving dexterous hands in Bunny-VisionPro, and the robot hardware dominates the total either way.',
      dataQuality:
        'The operator sees the robot world in stereo and their motion is mirrored onto the robot. Fidelity rides on the retargeting layer: DROID data trained diffusion policies that beat the next-best dataset by 22% in conditions like their training data, while Open-TeleVision adds active stereoscopic rendering and Bunny-VisionPro adds low-cost haptic feedback plus collision and singularity avoidance.',
      throughput:
        'DROID used 18 robots and 50 collectors at 13 institutions. They recorded 76,000 trajectories over 12 months. Each site still needed a robot and cameras. The dataset counts demonstrations collected across sites.',
      embodimentGap:
        'Human hands and VR controllers share no kinematics with robot arms, so every action passes through a retargeting layer with inverse kinematics and calibration. DROID maintains calibration protocols for exactly this reason, and Bunny-VisionPro builds collision and singularity avoidance into the mapping. The retargeting is where demonstration quality is kept or lost.',
    },
    links: [
      { label: 'DROID', url: 'https://droid-dataset.github.io/' },
      { label: 'Open-TeleVision', url: 'https://arxiv.org/abs/2407.01512' },
      { label: 'Bunny-VisionPro', url: 'https://arxiv.org/abs/2407.03162' },
    ],
    sources: ['droid-2024', 'open-television-2024', 'bunny-visionpro-2024', 'apple-visionpro-price-2024', 'meta-quest-3s-page-2026'],
  },
];

/** Schema-validated at build time by lib/registry-validation.ts. */
export const TELEOP_RIGS: TeleopRig[] = ROWS;
