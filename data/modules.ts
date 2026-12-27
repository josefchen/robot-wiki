/**
 * Module registry: the taxonomy backbone of Robot Wiki.
 *
 * Source of truth for which modules exist, their domain, slug, order, and
 * publish status. Sidebar navigation, the MDX route's generateStaticParams,
 * the sitemap, and the content validator all read from here. Modules with
 * status 'draft' are planned entries only: they are excluded from the static
 * export, the sidebar's published links, the search indexes, and sitemap.xml.
 *
 * No runtime relative imports with implicit extensions: this file is loaded
 * by Next.js, by Vitest, and by plain node (scripts/validate-content.ts).
 */
import type { Domain } from './domains.ts';
import type { ModuleRegistryEntry } from './schemas/module.ts';

export { ADJACENT_DOMAIN, CORE_DOMAINS, DOMAINS } from './domains.ts';
export type { CoreDomain, Domain } from './domains.ts';
export type { ModuleRegistryEntry } from './schemas/module.ts';

/**
 * A sentence a hub restates from one of its articles, cited to a source that
 * article cites inline. scripts/validate-content.ts checks the article and
 * the citation (lib/cited-facts.ts); the wording is free to differ, so an
 * article can be rewritten without touching the hub.
 */
export type DomainCitedText = {
  /** The article that states it, as `domain/slug`. */
  article: string;
  text: string;
  citationId: string;
};

/** One row of the adjacent hub's table: how each field shows its robots work. */
export type DomainEvidenceRow = {
  slug: string;
  field: string;
  scale: DomainCitedText;
  bar: string;
  record: DomainCitedText;
};

/**
 * What a domain landing page says before its article list.
 *
 * - `description` opens with a sentence that defines the domain. It opens
 *   the hub and is the CollectionPage description.
 * - `fact` is an optional cited sentence that follows it.
 * - `readingOrder` says what the numbered order means, which the
 *   definition cannot: without it a reader cannot tell an editorial order
 *   from an arbitrary one. The page prints it after the article count.
 * - `related` holds trailing-slash links to neighbouring hubs and articles.
 * - `furtherReading` is a citation id for one source worth reading next.
 * - `evidence` is the adjacent hub's table.
 */
export type DomainMeta = {
  name: string;
  description: string;
  fact?: DomainCitedText;
  readingOrder: string;
  related: readonly string[];
  furtherReading?: string;
  evidence?: readonly DomainEvidenceRow[];
};

export const DOMAIN_META: Record<Domain, DomainMeta> = {
  manipulation: {
    name: 'Manipulation & Learned Policies',
    description:
      'Robot learning is how machines acquire skills from examples or feedback.',
    fact: {
      article: 'manipulation/action-chunking',
      text: 'Two robot arms learned to open a condiment cup from human demonstrations',
      citationId: 'act-aloha-2023',
    },
    readingOrder: 'Start with behavior cloning.',
    related: ['/frontier/generalization/', '/data-hardware/datasets/', '/world-models/'],
  },
  'rl-sim2real': {
    name: 'RL, Sim-to-Real & Locomotion',
    description:
      'Reinforcement learning (RL) is trial and error guided by rewards.',
    fact: {
      article: 'rl-sim2real/why-rl-locomotion',
      text: 'On one GPU, a simulated ANYmal quadruped learned flat-ground walking in under four minutes',
      citationId: 'rudin-2021',
    },
    readingOrder: 'Study RL, then locomotion.',
    related: [
      '/manipulation/rl-finetuning/',
      '/world-models/model-based-robot-learning/',
      '/classical/control/',
    ],
    furtherReading: 'gu-humanoid-review-2026',
  },
  'world-models': {
    name: 'World Models',
    description:
      'World models are learned models that predict how an environment changes when a robot acts, so it can plan, train or be tested on predictions. World-action models also predict actions and run as policies.',
    readingOrder:
      'Definition first, then approaches, evaluation, comparison and policies.',
    related: [
      '/frontier/competing-theses/',
      '/rl-sim2real/sim2real-transfer/',
      '/manipulation/vla-models/',
    ],
  },
  'data-hardware': {
    name: 'Data, Hardware & Evaluation',
    description:
      'Robot learning data are records of what robots sensed and did. Tests measure what they learned.',
    fact: {
      article: 'data-hardware/industrial-deployment',
      text: 'In 2025, 5 million industrial robots were in operation',
      citationId: 'ifr-world-robotics-2026-release',
    },
    readingOrder: 'Data first, then hardware, evaluation and deployment.',
    related: ['/market-map/', '/manipulation/robot-learning-roadmap/', '/frontier/reliability-gap/'],
  },
  classical: {
    name: 'Classical Foundations',
    description:
      'Classical robotics is model-based sensing, planning and control.',
    fact: {
      article: 'classical/control',
      text: "In Intrinsic's 2026 AI for Industry Challenge, 90% of the top teams in the real-workcell phase inserted the connector with rules-based routines and force-torque feedback",
      citationId: 'intrinsic-ai-for-industry-challenge-2026',
    },
    readingOrder: 'Each article builds on the ones before it.',
    related: [
      '/manipulation/robot-learning-roadmap/',
      '/data-hardware/robot-learning-stack/',
      '/frontier/safety-and-assurance/',
    ],
  },
  frontier: {
    name: 'Frontier & Open Problems',
    description:
      'Frontier problems are gaps between a successful demonstration and reliable work in unfamiliar places.',
    fact: {
      article: 'data-hardware/industrial-deployment',
      text: 'About 7,000 full-size humanoids were sold in 2025',
      citationId: 'ifr-service-robots-2026',
    },
    readingOrder: 'Start with the reliability gap.',
    related: [
      '/data-hardware/evaluation-crisis/',
      '/data-hardware/industrial-deployment/',
      '/manipulation/generalist-policies/',
    ],
  },
  adjacent: {
    name: 'Adjacent Domains',
    description:
      'Adjacent domains are robotics fields that meet the same problems under their own safety rules.',
    readingOrder: 'Each article stands alone.',
    related: [
      '/frontier/reliability-gap/',
      '/frontier/safety-and-assurance/',
      '/data-hardware/industrial-deployment/',
    ],
    evidence: [
      {
        slug: 'autonomous-vehicles',
        field: 'Autonomous vehicles',
        scale: {
          article: 'adjacent/autonomous-vehicles',
          text: 'Waymo passed 300 million fully autonomous miles by October 2026',
          citationId: 'alphabet-q3-2026',
        },
        bar: 'Crash rates against human drivers',
        record: {
          article: 'adjacent/autonomous-vehicles',
          text: '95 percent fewer serious-injury-or-worse crashes over 339.1 million rider-only miles',
          citationId: 'waymo-safety-hub-2026',
        },
      },
      {
        slug: 'drones',
        field: 'Drones',
        scale: {
          article: 'adjacent/drones',
          text: 'Zipline reports more than 3 million deliveries since 2016',
          citationId: 'zipline-safety-facts',
        },
        bar: 'Wins against named champions',
        record: {
          article: 'adjacent/drones',
          text: 'Swift won races against each of three human champions',
          citationId: 'swift-drone-racing-2023',
        },
      },
      {
        slug: 'surgical',
        field: 'Surgical robots',
        scale: {
          article: 'adjacent/surgical',
          text: '12,094 da Vinci systems installed by September 30, 2026',
          citationId: 'intuitive-q3-2026',
        },
        bar: 'Clearance for each indication',
        record: {
          article: 'adjacent/surgical',
          text: 'Hugo gained US general-surgery clearance in November 2026',
          citationId: 'fda-hugo-general-2026',
        },
      },
      {
        slug: 'space',
        field: 'Space robots',
        scale: {
          article: 'adjacent/space',
          text: "AutoNav evaluated 88 percent of the 17.7 km Perseverance drove in its first Mars year",
          citationId: 'perseverance-autonomy-2023',
        },
        bar: 'Autonomy added in bounded, verified steps',
        record: {
          article: 'adjacent/space',
          text: 'A digital twin verified over 500,000 telemetry variables before AI-planned drives',
          citationId: 'perseverance-ai-drive-2026',
        },
      },
      {
        slug: 'agricultural-robots',
        field: 'Agricultural robots',
        scale: {
          article: 'adjacent/agricultural-robots',
          text: 'Lely says it handed over its 50,000th milking robot in May 2024',
          citationId: 'lely-50000-astronaut-2024',
        },
        bar: 'Success per attempt, in the field',
        record: {
          article: 'adjacent/agricultural-robots',
          text: 'An apple robot succeeded on 80 percent of 1,738 picking attempts in two Washington orchards',
          citationId: 'modular-apple-harvester-2026',
        },
      },
      {
        slug: 'construction-robots',
        field: 'Construction robots',
        scale: {
          article: 'adjacent/construction-robots',
          text: 'Schindler says its elevator-shaft robots have set about 50,000 anchor bolts',
          citationId: 'schindler-rise-fleet-2026',
        },
        bar: 'Timed work on real sites',
        record: {
          article: 'adjacent/construction-robots',
          text: 'Jaibot drilled 1,537 ceiling holes in a Dubai tower, and 96 failed',
          citationId: 'jaibot-dubai-2021',
        },
      },
      {
        slug: 'home-robots',
        field: 'Home robots',
        scale: {
          article: 'adjacent/home-robots',
          text: 'IDC counts 24.12 million robot vacuums shipped in 2025',
          citationId: 'idc-home-cleaning-robots-2025',
        },
        bar: 'Work in unfamiliar homes',
        record: {
          article: 'adjacent/home-robots',
          text: 'Figure reports 56 percent success at three whole chores in 30 homes',
          citationId: 'helix-2-5-2026',
        },
      },
      {
        slug: 'underwater-robots',
        field: 'Underwater robots',
        scale: {
          article: 'adjacent/underwater-robots',
          text: 'The US Navy received over 90 Mk 18 Mod 2 mine-hunting vehicles by 2023',
          citationId: 'mk18-mod2-complete-2023',
        },
        bar: 'Distance by propeller, without a support ship',
        record: {
          article: 'adjacent/underwater-robots',
          text: 'Autosub Long Range covered about 2,000 km in five weeks',
          citationId: 'autosub-long-range-2023',
        },
      },
      {
        slug: 'collaborative-robots',
        field: 'Collaborative robots',
        scale: {
          article: 'adjacent/collaborative-robots',
          text: 'The IFR counts 66,000 cobots installed in 2025, 11 percent of that year’s industrial robots',
          citationId: 'ifr-presidents-report-2026',
        },
        bar: 'Contact force on a person',
        record: {
          article: 'adjacent/collaborative-robots',
          text: 'Four cobots all exceeded the 280 N brief-contact limit for a hand at speeds the contact formula gave',
          citationId: 'kirschner-ts15066-2022',
        },
      },
    ],
  },
};

const entries: Array<[Domain, string, string, string]> = [
  // [domain, slug, title, summary]
  [
    'manipulation',
    'bc-foundations',
    'Behavior Cloning Foundations',
    'DAgger adds expert actions for states the robot reaches.',
  ],
  [
    'manipulation',
    'action-chunking',
    'Action Chunking (ACT and ALOHA)',
    'ACT predicts short action sequences and smooths them with temporal ensembling.',
  ],
  [
    'manipulation',
    'diffusion-policy',
    'Diffusion Policy',
    'How camera images guide a robot from noise to motion.',
  ],
  [
    'manipulation',
    'vla-models',
    'Vision-Language-Action Models',
    'RT-1, RT-2, Octo and OpenVLA, and what web-scale pretraining adds to robot control.',
  ],
  [
    'manipulation',
    'pi-line',
    'Physical Intelligence’s Pi\u00a0Line',
    'Which π model to start from, and what each one added.',
  ],
  [
    'manipulation',
    'generalist-policies',
    'Generalist Robot Policies',
    'Reading the claims for Gemini Robotics, GR00T, Helix and GO-2.',
  ],
  [
    'manipulation',
    'comparison-matrix',
    'VLA Models Compared',
    'Compare planned moves, executed moves and downloadable weights.',
  ],
  [
    'manipulation',
    'hierarchical',
    'Hierarchical Approaches',
    'From SayCan and Code as Policies to Helix and pi0.5.',
  ],
  [
    'manipulation',
    'rl-finetuning',
    'RL Fine-Tuning of Policies',
    'Improving a pretrained policy from its own experience.',
  ],
  [
    'manipulation',
    'realtime-execution',
    'Real-Time Execution',
    'Latency budgets that decide whether the control loop closes.',
  ],
  [
    'manipulation',
    'cross-embodiment',
    'Cross-Embodiment Learning',
    'Can two robots share a demonstration?',
  ],
  [
    'manipulation',
    'knowledge-insulation',
    'Knowledge Insulation',
    'A drawer test tracks which object the robot tries to pick up.',
  ],
  [
    'manipulation',
    'robot-learning-roadmap',
    'Robot Learning Curriculum for ML Engineers',
    'From coordinate frames to a first policy experiment.',
  ],
  [
    'manipulation',
    'action-spaces',
    'Action Spaces for Robot Learning',
    'Joint angles or gripper poses?',
  ],
  [
    'manipulation',
    'foundation-models',
    'Foundation Models for Robotics',
    'What foundation means in robotics, and what adaptation still costs.',
  ],
  [
    'manipulation',
    'bimanual-manipulation',
    'Bimanual Manipulation',
    'When can the first hand let go?',
  ],
  [
    'manipulation',
    'mobile-manipulation',
    'Mobile Manipulation',
    'Robots that drive and grasp in one task.',
  ],
  [
    'manipulation',
    'gemini-robotics',
    'Gemini Robotics',
    'Which model is newest, who can use it, and how well it works.',
  ],
  [
    'manipulation',
    'nvidia-gr00t',
    'NVIDIA GR00T and Isaac',
    'Which GR00T to download, what it needs and how well it works.',
  ],
  [
    'manipulation',
    'deformable-objects',
    'Cloth and Deformable Objects',
    'How robots fold cloth and route cables.',
  ],
  [
    'manipulation',
    'contact-rich-assembly',
    'Contact-Rich Manipulation and Assembly',
    'How robots insert pegs and plugs.',
  ],
  [
    'manipulation',
    'gpt-6-3-astra',
    'GPT-6.3 Astra in Robotics',
    'What OpenAI\'s language model finishes on robots.',
  ],
  [
    'rl-sim2real',
    'rl-for-robotics',
    'RL for Robotics',
    'Sample efficiency decides which RL algorithm a robot can use.',
  ],
  [
    'rl-sim2real',
    'why-rl-locomotion',
    'Learning to Walk and Grasp in Simulation',
    'Footfalls, fingertip contact and trial resets.',
  ],
  [
    'rl-sim2real',
    'parallel-sim-rl',
    'Massively Parallel Sim RL',
    'GPU-parallel simulation with Isaac Lab, Newton and MJX.',
  ],
  [
    'rl-sim2real',
    'sim2real-transfer',
    'Sim-to-Real Transfer',
    'Domain randomization, distillation, system identification and real-to-sim reconstruction.',
  ],
  [
    'rl-sim2real',
    'legged-locomotion',
    'Legged Locomotion Lineage',
    'How learned gaits became the default for legged robots.',
  ],
  [
    'rl-sim2real',
    'humanoid-wbc',
    'Humanoid Whole-Body Control',
    'How humanoids track retargeted human motion.',
  ],
  [
    'rl-sim2real',
    'motion-retargeting',
    'Motion Retargeting for Humanoid Robots',
    'How human motion clips become humanoid reference motion.',
  ],
  [
    'rl-sim2real',
    'reward-design-mpc',
    'Reward Design and the MPC Debate',
    'How policies and planners handle slippery ground.',
  ],
  [
    'rl-sim2real',
    'offline-rl',
    'Offline Reinforcement Learning for Robotics',
    'CQL and TD3+BC, and when behavior cloning is the stronger baseline.',
  ],
  [
    'rl-sim2real',
    'robot-simulators',
    'Robot Simulators',
    'MuJoCo, Isaac Lab, Newton and others, and where contact limits them.',
  ],
  [
    'rl-sim2real',
    'isaac-lab',
    'Isaac Lab',
    'What it is, how it differs from Isaac Sim, and what hardware it needs.',
  ],
  [
    'rl-sim2real',
    'mujoco',
    'MuJoCo',
    'What it is, what version 4 changed, and how fast it runs.',
  ],
  [
    'world-models',
    'taxonomy',
    'What Is a World Model?',
    'Six example groups compared, from DreamerV3 to V-JEPA 2.',
  ],
  [
    'world-models',
    'latent-dynamics',
    'Latent-Dynamics World Models',
    'Dreamer 4, TD-MPC2 and Newt: compact learned dynamics for imagination-based control.',
  ],
  [
    'world-models',
    'generative-video',
    'Generative Video World Models',
    'Cosmos, Genie and GR-2 use action-conditioned video prediction as a simulator.',
  ],
  [
    'world-models',
    'jepa',
    'How JEPA Plans a Robot Move',
    'A robot compares each possible move with a goal photo.',
  ],
  [
    'world-models',
    'generative-sim',
    'Generative Simulation',
    'Generated tasks, scenes and assets inside a physics engine.',
  ],
  [
    'world-models',
    'model-based-robot-learning',
    'Model-Based Robot Learning',
    'Learn dynamics, plan through them, and improve from imagined rollouts.',
  ],
  [
    'world-models',
    'evaluation',
    'World Model Evaluation for Robotics',
    'Testing a world model on what a robot needs.',
  ],
  [
    'world-models',
    'world-models-vs-simulators',
    'World Models vs Physics Simulators',
    'When can a robot trust a simulated grasp?',
  ],
  [
    'world-models',
    'world-action-models',
    'World Action Models',
    'Policies that predict consequences.',
  ],
  [
    'world-models',
    'nvidia-cosmos',
    'NVIDIA Cosmos',
    'Which model does what, and how well.',
  ],
  [
    'data-hardware',
    'data-bottleneck',
    'The Data Bottleneck',
    'Why robots need so many demonstrations.',
  ],
  [
    'data-hardware',
    'datasets',
    'Major Datasets',
    'Count robot attempts, camera views and hours of motion.',
  ],
  [
    'data-hardware',
    'hardware-taxonomy',
    'Robot Hardware and Prices',
    "A buyer's guide from SO-101 to Jetson Thor.",
  ],
  [
    'data-hardware',
    'teleop-rigs',
    'Teleoperation Rigs',
    'ALOHA, GELLO, UMI and VR rigs compared on cost.',
  ],
  [
    'data-hardware',
    'evaluation-crisis',
    'Robot Policy Evaluation',
    'What does a success rate tell you?',
  ],
  [
    'data-hardware',
    'industrial-deployment',
    'Industrial Robot Deployment',
    'Who pays when a robot stops?',
  ],
  [
    'data-hardware',
    'robot-learning-stack',
    'The Robot Learning Stack',
    'Trace a bad move to its recording.',
  ],
  [
    'data-hardware',
    'data-market',
    'The Robot Data Market',
    'Who sells robot training data and what an hour costs.',
  ],
  [
    'data-hardware',
    'research-arms-compared',
    'Robot Arms for Robot Learning Compared',
    'Control rate, LeRobot and ROS 2 support.',
  ],
  [
    'data-hardware',
    'open-source-robotics',
    'Open-Source Robotics Projects',
    'Find robot build files, model weights and tests.',
  ],
  [
    'data-hardware',
    'tactile-sensing',
    'Tactile Sensing',
    'What touch adds to a policy.',
  ],
  [
    'data-hardware',
    'actuators-and-motors',
    'Actuators and Motors',
    'What torque holds an arm level?',
  ],
  [
    'data-hardware',
    'warehouse-robots',
    'Warehouse Robots',
    'Which assignment gets the truck out sooner?',
  ],
  [
    'data-hardware',
    'egocentric-video',
    'Egocentric Video for Robot Learning',
    'What head cameras capture and miss.',
  ],
  [
    'data-hardware',
    'robot-hands-and-grippers',
    'Robot Hands and Grippers',
    'What each kind drops.',
  ],
  [
    'data-hardware',
    'robot-computers',
    'Robot Computers',
    'How long one plan takes.',
  ],
  [
    'data-hardware',
    'lerobot',
    'LeRobot',
    'What each release changed.',
  ],
  [
    'data-hardware',
    'robot-benchmarks',
    'Robot Learning Benchmarks',
    'Which scores still tell policies apart.',
  ],
  [
    'data-hardware',
    'robot-data-formats',
    'Robot Data Formats',
    'What to record in and train from.',
  ],
  [
    'classical',
    'kinematics',
    'Robot Kinematics',
    'Where will the hand land?',
  ],
  [
    'classical',
    'motion-planning',
    'Robot Motion Planning',
    'Configuration space, RRT and its variants, and trajectory optimization.',
  ],
  [
    'classical',
    'control',
    'Control',
    'PID, LQR, MPC and whole-body QP, the stack under every learned policy.',
  ],
  [
    'classical',
    'state-estimation',
    'State Estimation',
    'Kalman filters, factor graphs, and pose estimation from noisy sensors.',
  ],
  [
    'classical',
    'grasp-planning',
    'Grasp Planning',
    'Contact mechanics, grasp quality metrics, and force closure.',
  ],
  [
    'classical',
    'perception',
    'Perception for Manipulation',
    "How camera images become an object's position and orientation.",
  ],
  [
    'classical',
    'scene-representation',
    'Scene Representation and Mapping',
    'Map space with point clouds and Gaussian splats.',
  ],
  [
    'classical',
    'calibration',
    'Robot Calibration',
    'Align sensor coordinates with robot motion.',
  ],
  [
    'classical',
    'ros2-for-ml-engineers',
    'ROS 2 for Machine Learning Engineers',
    'Connect a learned policy to ROS 2.',
  ],
  [
    'classical',
    'active-perception-in-clutter',
    'Active Perception in Clutter',
    'Find hidden cherries and measure what their removal disturbs.',
  ],
  [
    'classical',
    'slam-and-localization',
    'SLAM and Localization',
    'How a robot maps a place while tracking where it is.',
  ],
  [
    'frontier',
    'reliability-gap',
    'The Robot Reliability Gap',
    'How often must someone intervene?',
  ],
  [
    'frontier',
    'dexterity',
    'Robot Dexterity',
    'How touch guides a grasp.',
  ],
  [
    'frontier',
    'generalization',
    'Generalization',
    "Can a robot handle unfamiliar homes?",
  ],
  [
    'frontier',
    'competing-theses',
    'Competing Theses',
    'Do robots need more data, better planning or different bodies?'
  ],
  [
    'frontier',
    'bear-case',
    'The Bear Case',
    'Could robotics funding dry up?',
  ],
  [
    'frontier',
    'safety-and-assurance',
    'Robot Safety Standards and Assurance',
    'How safety controllers constrain learned policies.',
  ],
  [
    'frontier',
    'agentic-robotics',
    'Agentic Robotics',
    'What agentic robotics is, whether it works yet and how to try it.',
  ],
  [
    'frontier',
    'humanoid-robots',
    'Humanoid Robots',
    'Which humanoids exist, what they cost and what deployments show.',
  ],
  [
    'frontier',
    'quadruped-robots',
    'Quadruped Robots',
    'Where robot dogs work and what they cost.',
  ],
  [
    'frontier',
    'robotics-in-2026',
    'Robotics in 2026',
    'The year in numbers, and the promises that slipped.',
  ],
  [
    'adjacent',
    'autonomous-vehicles',
    'Autonomous Vehicles',
    'Driving as a robotics problem.',
  ],
  [
    'adjacent',
    'drones',
    'Drones and Aerial Robotics',
    'Autonomous flight, from state estimation to racing.',
  ],
  [
    'adjacent',
    'surgical',
    'Surgical Robotics',
    'Who moves the instrument?',
  ],
  [
    'adjacent',
    'space',
    'Space Robotics',
    'How rovers drive and arms catch spacecraft.',
  ],
  [
    'adjacent',
    'agricultural-robots',
    'Agricultural Robots',
    'Robots that milk, weed and pick.',
  ],
  [
    'adjacent',
    'construction-robots',
    'Construction Robots',
    'What works on real sites.',
  ],
  [
    'adjacent',
    'home-robots',
    'Home Robots',
    'What sells, and what still needs help.',
  ],
  [
    'adjacent',
    'underwater-robots',
    'Underwater Robots',
    'Robots on a cable, or alone.',
  ],
  [
    'adjacent',
    'collaborative-robots',
    'Collaborative Robots',
    'What a cobot is, and what limits it.',
  ],
];

/** Publish status lives here, not in the tuple, to keep the taxonomy readable. */
const PUBLISHED = new Set([
  'adjacent/autonomous-vehicles',
  'adjacent/drones',
  'adjacent/surgical',
  'adjacent/space',
  'adjacent/agricultural-robots',
  'adjacent/construction-robots',
  'adjacent/home-robots',
  'adjacent/underwater-robots',
  'adjacent/collaborative-robots',
  'manipulation/action-chunking',
  'manipulation/bc-foundations',
  'manipulation/comparison-matrix',
  'manipulation/cross-embodiment',
  'manipulation/diffusion-policy',
  'manipulation/generalist-policies',
  'manipulation/hierarchical',
  'manipulation/bimanual-manipulation',
  'manipulation/knowledge-insulation',
  'manipulation/robot-learning-roadmap',
  'manipulation/action-spaces',
  'manipulation/foundation-models',
  'manipulation/pi-line',
  'manipulation/realtime-execution',
  'manipulation/rl-finetuning',
  'manipulation/vla-models',
  'manipulation/mobile-manipulation',
  'manipulation/gemini-robotics',
  'manipulation/nvidia-gr00t',
  'manipulation/deformable-objects',
  'manipulation/contact-rich-assembly',
  'manipulation/gpt-6-3-astra',
  'rl-sim2real/humanoid-wbc',
  'rl-sim2real/motion-retargeting',
  'rl-sim2real/legged-locomotion',
  'rl-sim2real/parallel-sim-rl',
  'rl-sim2real/reward-design-mpc',
  'rl-sim2real/rl-for-robotics',
  'rl-sim2real/sim2real-transfer',
  'rl-sim2real/why-rl-locomotion',
  'rl-sim2real/offline-rl',
  'rl-sim2real/robot-simulators',
  'rl-sim2real/isaac-lab',
  'rl-sim2real/mujoco',
  'world-models/taxonomy',
  'world-models/latent-dynamics',
  'world-models/generative-video',
  'world-models/jepa',
  'world-models/generative-sim',
  'world-models/model-based-robot-learning',
  'world-models/evaluation',
  'world-models/world-models-vs-simulators',
  'world-models/world-action-models',
  'world-models/nvidia-cosmos',
  'data-hardware/data-bottleneck',
  'data-hardware/datasets',
  'data-hardware/hardware-taxonomy',
  'data-hardware/teleop-rigs',
  'data-hardware/evaluation-crisis',
  'data-hardware/industrial-deployment',
  'data-hardware/robot-learning-stack',
  'data-hardware/data-market',
  'data-hardware/research-arms-compared',
  'data-hardware/open-source-robotics',
  'data-hardware/tactile-sensing',
  'data-hardware/actuators-and-motors',
  'data-hardware/warehouse-robots',
  'data-hardware/egocentric-video',
  'data-hardware/robot-hands-and-grippers',
  'data-hardware/robot-computers',
  'data-hardware/lerobot',
  'data-hardware/robot-benchmarks',
  'data-hardware/robot-data-formats',
  'classical/kinematics',
  'classical/motion-planning',
  'classical/control',
  'classical/state-estimation',
  'classical/grasp-planning',
  'classical/perception',
  'classical/scene-representation',
  'classical/calibration',
  'classical/ros2-for-ml-engineers',
  'classical/active-perception-in-clutter',
  'classical/slam-and-localization',
  'frontier/reliability-gap',
  'frontier/dexterity',
  'frontier/generalization',
  'frontier/competing-theses',
  'frontier/bear-case',
  'frontier/safety-and-assurance',
  'frontier/agentic-robotics',
  'frontier/humanoid-robots',
  'frontier/quadruped-robots',
  'frontier/robotics-in-2026',
]);

export const modules: ModuleRegistryEntry[] = entries.map(
  ([domain, slug, title, summary]) => ({
    domain,
    slug,
    title,
    summary,
    order:
      entries.filter(([d]) => d === domain).findIndex(([, s]) => s === slug) + 1,
    status: PUBLISHED.has(`${domain}/${slug}`) ? 'published' : 'draft',
  }),
);

/** Modules that ship: routes, sidebar links, search indexes, sitemap. */
export function publishedModules(): ModuleRegistryEntry[] {
  return modules.filter((m) => m.status === 'published');
}

export function getModule(
  domain: string,
  slug: string,
): ModuleRegistryEntry | undefined {
  return modules.find((m) => m.domain === domain && m.slug === slug);
}

/** Registry entries grouped by domain, each group in registry order. */
export function modulesByDomain(): Record<string, ModuleRegistryEntry[]> {
  const grouped: Record<string, ModuleRegistryEntry[]> = {};
  for (const m of modules) {
    (grouped[m.domain] ??= []).push(m);
  }
  for (const list of Object.values(grouped)) {
    list.sort((a, b) => a.order - b.order);
  }
  return grouped;
}
