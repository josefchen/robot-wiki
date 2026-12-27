/**
 * The search-facing title, meta description and head term of every route
 * the sitemap lists, plus the two noindex utility routes.
 *
 * Titles are stored without the " | Robot Wiki" suffix that the root
 * layout template appends, so a stored title may run to 47 characters and
 * the rendered one to 60. Home is the exception: its title is the layout
 * default, rendered as written and exempt from the suffix. Each title leads
 * with the head term, the H1 topic or the first intent query, and each
 * description contains the head term. Article and hub entries start from
 * the SEO review's proposals and keep only what the page itself says;
 * where a proposal already carries the H1 topic or its abbreviation, that
 * phrase is the head term. `queries` are the intent queries the domain report
 * lists for the page, first query first. `scripts/check-seo.ts` holds the
 * exported pages to these limits.
 */
import { COMPANIES } from '../data/companies.ts';
import { METHODS } from '../data/methods.ts';
import { COMPANY_BRIEFS } from '../data/company-briefs/index.ts';
import { DEBUTS, PUBLIC_COMPANIES } from '../data/public-companies.ts';
import { briefHeadTerm, companyPagePath } from './company-pages.ts';
import { WEEKLY_EDITIONS } from '../data/weekly/index.ts';
import { formatWeek, weekSpan, weeklyEditionPath } from './weekly-paths.ts';

export interface RouteSeoProfile {
  title: string;
  description: string;
  headTerm: string;
  queries: readonly string[];
}

export const ROUTE_SEO_PROFILES: Readonly<Record<string, RouteSeoProfile>> = {
  '/manipulation/deformable-objects/': {
    title: 'Deformable Object Manipulation: Cloth, Cables',
    headTerm: 'deformable object manipulation',
    description: 'Deformable object manipulation in numbers: how often robots fold shirts, fill bags and route cables on real hardware, and how each lab counts success.',
    queries: ['deformable object manipulation', 'robot laundry folding', 'cloth folding robot', 'cable manipulation robot'],
  },
  '/manipulation/contact-rich-assembly/': {
    title: 'Robotic Assembly: Insertion and Force Control',
    headTerm: 'robotic assembly',
    description: 'Robotic assembly means pegs, connectors and screws, often with gaps under a millimeter. Compare force control and learned policies by clearance and trials.',
    queries: ['robotic assembly', 'peg in hole robot', 'contact-rich manipulation', 'robot connector insertion'],
  },
  '/adjacent/agricultural-robots/': {
    title: 'Agricultural Robots: Milking, Weeding, Harvest',
    headTerm: 'agricultural robots',
    description: 'Agricultural robots by the numbers: milking robots on thousands of farms, weeding by laser and camera, and fruit pickers still slower than people.',
    queries: ['agricultural robots', 'fruit picking robot', 'milking robot', 'weeding robot', 'autonomous tractor'],
  },
  '/adjacent/construction-robots/': {
    title: 'Construction Robots: What Works on Site',
    headTerm: 'construction robots',
    description: 'Construction robots compared by task: layout printing, drilling, drywall, bricklaying, rebar and digging, with who measured each result and its status.',
    queries: ['construction robots', 'bricklaying robot', 'drywall robot', 'rebar tying robot', 'autonomous excavator'],
  },
  '/adjacent/home-robots/': {
    title: 'Home Robots: Prices, Sales and What They Can Do',
    headTerm: 'home robots',
    description: 'Home robots compared: what robot vacuums, mowers and robots with arms cost, how many sell, when people help remotely, and what their cameras have leaked.',
    queries: ['home robots', 'household robots', 'robot vacuum cleaner', 'laundry folding robot', 'home humanoid robot price'],
  },
  '/adjacent/underwater-robots/': {
    title: 'Underwater Robots: ROVs, AUVs, Range and Cost',
    headTerm: 'underwater robots',
    description: 'Underwater robots compared: how cable, light and sound limit control of ROVs and AUVs, how far they drift, how long they run and what they cost.',
    queries: ['underwater robots', 'ROV vs AUV', 'autonomous underwater vehicle', 'remotely operated underwater vehicle', 'underwater drone'],
  },
  '/adjacent/collaborative-robots/': {
    title: 'Collaborative Robots: Safety, Prices and Sales',
    headTerm: 'collaborative robots',
    description: 'Collaborative robots explained: the force limits that slow a cobot near a hand, prices of 7 common arms, who sells them, and when a fenced robot wins.',
    queries: ['collaborative robots', 'collaborative robots wiki', 'what is a cobot', 'cobot price', 'cobot vs industrial robot', 'cobot safety force limit'],
  },
  '/data-hardware/egocentric-video/': {
    title: 'Egocentric Video for Robot Learning',
    headTerm: 'egocentric video',
    description: 'How egocentric video of people working becomes robot training data: devices, hand tracking, open datasets by hours and license, and results on real robots.',
    queries: ['egocentric video robot learning', 'egocentric dataset for robotics'],
  },
  '/data-hardware/robot-hands-and-grippers/': {
    title: 'Robot Hands and Grippers: Types and Prices',
    headTerm: 'robot hands and grippers',
    description: 'Robot hands and grippers compared: how jaws, suction cups, soft fingers and multi-finger hands hold objects, with payload, force, sensing and prices.',
    queries: ['types of robot grippers', 'robot gripper price', 'suction gripper vs parallel jaw'],
  },
  '/data-hardware/robot-computers/': {
    title: 'Robot Computers: Jetson, Memory and Speed',
    headTerm: 'robot computers',
    description: 'Robot computers compared: what runs on board and off, memory, power and price from Raspberry Pi to Jetson Thor, and measured times for published policies.',
    queries: ['robot onboard computer', 'jetson thor robot policy speed', 'vla inference time jetson'],
  },
  '/data-hardware/lerobot/': {
    title: 'LeRobot: Versions, Dataset Format and Arms',
    headTerm: 'LeRobot',
    description: 'LeRobot explained: supported arms and policies, dataset format 2.1 against 3.0, what each release broke, and success rates measured on the SO-101.',
    queries: ['lerobot dataset v3', 'lerobot supported robots', 'lerobot release notes'],
  },
  '/frontier/quadruped-robots/': {
    title: 'Quadruped Robots: Spot, ANYmal and Go2',
    headTerm: 'quadruped robots',
    description: 'Quadruped robots compared: Spot, ANYmal, Unitree Go2 and B2, what they cost and where they inspect plants and sites.',
    queries: ['quadruped robots', 'robot dog', 'Spot robot', 'ANYmal', 'Unitree Go2'],
  },
  '/frontier/robotics-in-2026/': {
    title: 'Robotics in 2026: The Year in Numbers',
    headTerm: 'robotics in 2026',
    description: 'Robotics in 2026 in checkable numbers: 925,000 Waymo rides in a week, humanoid shipments, robot model tests, funding, new rules and missed promises.',
    queries: ['robotics in 2026', 'robotics 2026 review', 'robotics statistics 2026', 'humanoid robot shipments 2026', 'robotics funding 2026'],
  },
  '/frontier/humanoid-robots/': {
    title: 'Humanoid Robots: Makers, Prices and Deployments',
    headTerm: 'humanoid robots',
    description: 'Humanoid robots compared: makers, prices and production plans, how they learn to walk and handle objects, and what factory deployments report.',
    queries: ['humanoid robots', 'humanoid robot companies', 'humanoid robot price'],
  },
  '/data-hardware/robot-benchmarks/': {
    title: 'Robot Learning Benchmarks: LIBERO to RoboArena',
    headTerm: 'robot learning benchmarks',
    description: 'Robot learning benchmarks compared: what LIBERO, CALVIN, RoboCasa365, RoboLab and RoboArena count, the best scores, and how well they predict real robots.',
    queries: ['robot learning benchmarks', 'LIBERO benchmark', 'CALVIN benchmark', 'RoboArena leaderboard', 'RoboCasa365', 'sim-to-real correlation'],
  },
  '/data-hardware/robot-data-formats/': {
    title: 'Robot Data Formats: LeRobot, RLDS, HDF5, MCAP',
    headTerm: 'robot data formats',
    description: 'Robot data formats compared: what LeRobot 3.0, RLDS, HDF5, Zarr, MCAP and Lance store, measured sizes and speeds, and six mistakes that raise no error.',
    queries: ['robot data formats', 'LeRobot dataset vs RLDS', 'robot learning dataset format', 'convert rosbag to LeRobot', 'RLDS to LeRobot', 'HDF5 vs Zarr robot learning'],
  },
  '/data-hardware/tactile-sensing/': {
    title: 'Tactile Sensing for Robots: Sensors and Results',
    headTerm: 'tactile sensing',
    description: 'Tactile sensing for robots: how fingertips and skin measure contact, force and slip, which sensors exist, and what touch adds to learned policies.',
    queries: ['tactile sensing robotics', 'robot tactile sensor', 'visuotactile policy'],
  },
  '/data-hardware/actuators-and-motors/': {
    title: 'Robot Motors and Actuators for a Robot Arm',
    headTerm: 'robot motors',
    description: 'Calculate the torque robot motors need to hold an arm level. Change the load and reach, then see why MIT Cheetah used a low gear ratio.',
    queries: ['robot motors', 'robot arm torque calculator', 'robot actuators', 'MIT Cheetah motor', 'quasi direct drive actuator', 'series elastic actuator'],
  },
  '/rl-sim2real/robot-simulators/': {
    title: 'Robot Simulators: MuJoCo, Isaac Lab and Newton',
    headTerm: 'robot simulators',
    description: 'Robot simulators compared: what MuJoCo, Isaac Lab, Newton and others compute, what they are used for, and where contact modeling limits them.',
    queries: ['robot simulator', 'mujoco vs isaac lab', 'physics simulator for robotics'],
  },
  '/rl-sim2real/isaac-lab/': {
    title: 'Isaac Lab 3.1: Requirements, Speed and Limits',
    headTerm: 'Isaac Lab',
    description: 'Isaac Lab trains robot policies in thousands of simulated copies. How it differs from Isaac Sim and MuJoCo, what 3.1 changes, and what it needs.',
    queries: ['isaac lab', 'isaac lab vs mujoco', 'isaac lab vs isaac sim', 'isaac lab requirements', 'isaac lab 3.1'],
  },
  '/rl-sim2real/mujoco/': {
    title: 'MuJoCo 4.2: Install, MJX, Warp and Speed',
    headTerm: 'MuJoCo',
    description: 'MuJoCo is a free physics engine for robots. How to install it, how MJX and MuJoCo Warp differ, what version 4 breaks, and how it compares with Isaac Lab.',
    queries: ['mujoco', 'mujoco vs isaac sim', 'mujoco 4', 'mjx vs mujoco warp', 'is mujoco free', 'mujoco python install'],
  },
  '/classical/slam-and-localization/': {
    title: 'SLAM and Localization: How Robots Map and Track',
    headTerm: 'SLAM',
    description: 'SLAM and localization: how robots map unknown places while tracking their position, from odometry and factor graphs to loop closure and learned SLAM.',
    queries: ['slam robotics', 'visual inertial odometry', 'lidar slam'],
  },
  '/manipulation/mobile-manipulation/': {
    title: 'Mobile Manipulation: Platforms and Home Trials',
    headTerm: 'mobile manipulation',
    description: 'Mobile manipulation: how robots that move their base and arms in one task are built and trained, and what trials in homes and warehouses measure.',
    queries: ['mobile manipulation', 'mobile manipulator robot', 'household robot policy'],
  },
  '/manipulation/gemini-robotics/': {
    title: 'Gemini Robotics: DeepMind\'s Robot Models',
    headTerm: 'Gemini Robotics',
    description: 'Gemini Robotics explained: which Google DeepMind model is newest, who can use each one, which robots they run on, and how they did in tests.',
    queries: ['gemini robotics', 'gemini robotics er', 'deepmind robot model'],
  },
  '/manipulation/gpt-6-3-astra/': {
    title: 'GPT-6.3 Astra in Robotics: Tests, Speed, Cost',
    headTerm: 'GPT-6.3 Astra',
    description: 'GPT-6.3 Astra is an OpenAI language model that labs use to run robots. It finished 45% of 330 attempts on a two-handed robot. See tests, speed and cost.',
    queries: ['gpt 6.3 astra wiki', 'astra 6.3 robotics', 'gpt 6.3 robotics', 'astra 6.3 robot'],
  },
  '/manipulation/nvidia-gr00t/': {
    title: 'NVIDIA GR00T: Robot Foundation Models',
    headTerm: 'NVIDIA GR00T',
    description: 'Which NVIDIA GR00T version to download, whether a company may use it, what hardware it needs, and how often it works on a Unitree G1 and other robots.',
    queries: ['nvidia gr00t', 'gr00t n1', 'isaac gr00t'],
  },
  '/now/': {
    title: 'Robotics Now: Trends, Changes, Open Questions',
    headTerm: 'robotics now',
    description:
      'Robotics now: where the field stands and which way it is moving, in dated trends, recent developments, open questions and promises against delivery.',
    queries: [],
  },
  '/weekly/': {
    title: 'Robotics News by Week: Findings and Guides',
    headTerm: 'robotics news',
    description:
      'Robotics news by week: the few findings that mattered, what each one does not show, and the guides that explain them.',
    queries: ['robotics news', 'robotics news this week'],
  },
  ...Object.fromEntries(
    WEEKLY_EDITIONS.map(({ week }) => [
      weeklyEditionPath(week),
      {
        title: `Robotics News, ${formatWeek(weekSpan(week))}`,
        headTerm: 'robotics news',
        description: `Robotics news for ${formatWeek(weekSpan(week))}: the findings that mattered, what each one does not show, and what to read next.`,
        queries: [],
      },
    ]),
  ),
  '/': {
    title: 'Robot Wiki: Modern Robotics and Robot Learning',
    headTerm: 'robot learning',
    description:
      'Citation-first encyclopedia of modern robot learning. Robot Wiki covers VLA models, reinforcement learning, sim-to-real, world models and robot control.',
    queries: [],
  },
  '/market-map/': {
    title: 'Robotics Market Map: 100+ Companies, 6 Segments',
    headTerm: 'robotics market map',
    description:
      'Robotics market map: over 100 robotics and embodied-AI companies in six segments, from humanoids to foundation models, each with its latest round.',
    queries: [],
  },
  // The counts come from the rows, as in publicPageDescription() in
  // lib/public-companies-page.ts, which this module cannot import: scripts
  // load it under plain node, where the @/ alias does not resolve.
  '/market-map/public/': {
    title: 'Public Robotics Companies, Debuts and IPO Watch',
    headTerm: 'public robotics companies',
    description:
      `Public robotics companies: ${PUBLIC_COMPANIES.length} listed companies by market value, ` +
      `the ${DEBUTS.length} debuts of 2026 against their offer price, and who is preparing to list.`,
    queries: [],
  },
  '/market-map/rounds/': {
    title: 'Robotics Funding Rounds of the Last 120 Days',
    headTerm: 'robotics funding rounds',
    description:
      'Browse 120 days of robotics funding rounds by amount, lead investor and source, plus selected listings, acquisitions and shutdowns from the year.',
    queries: [],
  },
  '/market-map/investors/': {
    title: 'Robotics Investors: Who Led Which Rounds',
    headTerm: 'robotics investors',
    description:
      'Robotics investors by the funding rounds they led: each company, round, amount and month with its source, in one table to filter or download as CSV.',
    queries: [],
  },
  '/playground/': {
    title: '3D Kinematics Playground for a Robot Arm',
    headTerm: '3D kinematics playground',
    description:
      '3D kinematics playground for the SO-101 robot arm: joint sliders for forward kinematics, click-to-reach inverse kinematics and trajectory replay.',
    queries: [],
  },
  '/companies/': {
    title: 'Robotics Company Database: Funding, Valuations, Backers',
    headTerm: 'robotics company database',
    description:
      `Robotics company database: ${COMPANIES.length} companies by what they build, latest round, ` +
      'valuation and lead investors. Sort, filter, compare or download, with sources.',
    queries: [],
  },
  '/companies/unitree/': {
    title: 'Unitree Robotics: Products, Prices and Results',
    headTerm: 'Unitree Robotics',
    description:
      'Unitree Robotics in sourced tables: product prices and specs, results and units sold, its Shanghai listing, shareholders, timeline and security flaws.',
    queries: [],
  },
  // The short company profiles: title and description from each brief, the
  // head term its company's market-map name (lib/company-pages.ts).
  ...Object.fromEntries(
    COMPANY_BRIEFS.map((brief) => [
      companyPagePath(brief.slug),
      { title: brief.title, headTerm: briefHeadTerm(brief), description: brief.description, queries: [] },
    ]),
  ),
  '/how-robots-work/': {
    title: 'Learn Robotics in 3D: How Robots Work',
    headTerm: 'how robots work',
    description:
      'Learn robotics at home with 12 free 3D lessons. See how robots work, move a robot arm and calculate how much torque its shoulder needs.',
    queries: ['learn robotics', 'learn robotics at home', 'how robots work', 'robotics for beginners'],
  },
  '/glossary/': {
    title: 'Robotics Glossary: Robot Learning Terms Defined',
    headTerm: 'robotics glossary',
    description:
      'Robotics glossary with more than 150 cited definitions of robot and robot learning terms, from action chunking and VLA to Kalman filters and LQR.',
    queries: [],
  },
  '/robots-in-3d/': {
    title: 'Robots in 3D: Maker Models and Their Files',
    headTerm: 'robots in 3D',
    description:
      "Robots in 3D, drawn in the browser from each maker's own URDF and meshes, and the repository, commit and license of the model files makers publish.",
    queries: [],
  },
  '/credits/': {
    title: 'Credits: Image Sources, Licenses and Author',
    headTerm: 'credits',
    description:
      'Credits for Robot Wiki: its author, and the creator, source and license of every photograph, diagram and logo shown on the site.',
    queries: [],
  },
  '/editorial-policy/': {
    title: 'Editorial Policy: Sources, Review, Corrections',
    headTerm: 'editorial policy',
    description:
      'Robot Wiki\'s editorial policy: how its robotics articles are researched, cited, reviewed, corrected and updated, plus how to report an error.',
    queries: [],
  },
  '/about/': {
    title: 'About Robot Wiki: Scope and Reading Order',
    headTerm: 'about',
    description:
      'About Robot Wiki: what it covers and excludes, the order to read its articles in, what they assume you know and how its citations work.',
    queries: [],
  },
  '/changes/': {
    title: 'Recent Changes to Robotics Articles',
    headTerm: 'recent changes',
    description:
      'Recent changes to Robot Wiki: a dated note on what changed in each robotics article, newest first, with a link to the article.',
    queries: [],
  },
  '/a-z/': {
    title: 'A-Z Index of Robotics Articles and Terms',
    headTerm: 'A-Z index',
    description:
      'A-Z index of every published Robot Wiki article and glossary term, listed alphabetically with a link to each article and definition.',
    queries: [],
  },
  '/privacy/': {
    title: 'Privacy and Analytics Choices',
    headTerm: 'privacy',
    description:
      'Robot Wiki privacy settings explain what Vercel counts, how optional Google Analytics cookies work and how to withdraw consent.',
    queries: [],
  },
  '/search/': {
    title: 'Search',
    headTerm: 'search',
    description:
      'Search Robot Wiki: full-text over article prose plus the structured data layer of methods, companies and datasets.',
    queries: [],
  },
  '/manipulation/': {
    title: 'Robot Learning and Manipulation Policies',
    headTerm: 'robot learning',
    description:
      'Robot learning trains robots to choose actions from examples or feedback. See how a pair of arms learned to open a cup, then compare training methods.',
    queries: ['robot learning', 'robot learning manipulation', 'learned robot manipulation policies'],
  },
  '/manipulation/bimanual-manipulation/': {
    title: 'Bimanual Manipulation and Robot Handoffs',
    headTerm: 'bimanual manipulation',
    description: 'Bimanual manipulation: how two-arm robots learn from paired arms, why handoffs fail at the release, and how squeezing breaks fragile objects.',
    queries: ['bimanual manipulation', 'dual arm robot coordination', 'robot handoff timing'],
  },
  '/manipulation/bc-foundations/': {
    title: 'Behavior Cloning, DAgger and Compounding Error',
    headTerm: 'behavior cloning',
    description:
      'Behavior cloning copies demonstrations, and small errors compound. DAgger and recovery data help: DART took clutter grasping from 49% to as much as 79%.',
    queries: ['behavior cloning robotics', 'imitation learning compounding error', 'DAgger'],
  },
  '/manipulation/action-chunking/': {
    title: 'Action Chunking with Transformers (ACT)',
    headTerm: 'action chunking',
    description:
      'Action chunking makes a robot plan many moves from one look. See how ACT and ALOHA use it, which chunk size works and how to train ACT in LeRobot.',
    queries: ['action chunking', 'action chunking with transformers', 'ACT ALOHA', 'PACE phase-aware chunk execution'],
  },
  '/manipulation/diffusion-policy/': {
    title: 'Diffusion Policy Explained (Chi et al., 2023)',
    headTerm: 'diffusion policy',
    description:
      'Diffusion Policy turns random noise into robot moves. See how it works, when to pick it over ACT or a VLA, and the demonstrations and GPU hours it takes.',
    queries: ['diffusion policy', 'diffusion policy robotics', 'diffusion policy paper', 'diffusion policy vs ACT', 'diffusion policy tutorial', 'push-t'],
  },
  '/manipulation/vla-models/': {
    title: 'VLA Models: What They Are and Which One to Use',
    headTerm: 'vision-language-action model',
    description:
      'What a vision-language-action model (VLA) is, which one fits a 24 GB graphics card, what its license allows, and how VLAs do in outside tests.',
    queries: ['what is a VLA model', 'vision-language-action model', 'VLA model', 'OpenVLA'],
  },
  '/manipulation/pi-line/': {
    title: 'Pi0 to Pi1: Physical Intelligence Robot Models',
    headTerm: 'pi0',
    description:
      'Physical Intelligence\'s pi0 and pi0.5 can be downloaded and need over 8 GB of GPU memory. See which to start with, their license and what pi1 adds.',
    queries: ['pi0', 'Physical Intelligence pi0', 'pi0.5', 'pi0.7', 'pi1', 'openpi'],
  },
  '/manipulation/generalist-policies/': {
    title: 'Generalist Robot Policies: Which Can You Use?',
    headTerm: 'generalist robot policies',
    description:
      'Generalist robot policies run many jobs with one learned model. See which ones a company can use today, how often they work, and if they can do chores.',
    queries: ['generalist robot policy', 'robot foundation model companies', 'Helix vs GR00T vs Gemini Robotics'],
  },
  '/manipulation/comparison-matrix/': {
    title: `VLA Models Compared: ${METHODS.length} Policies, RT-1 to Pi1`,
    headTerm: 'VLA models compared',
    description:
      `VLA models compared in one table: ${METHODS.length} robot policies from RT-1 to pi1 on eight design choices, including action format and downloadable weights.`,
    queries: ['VLA models compared', 'VLA model architecture', 'VLA architecture'],
  },
  '/manipulation/hierarchical/': {
    title: 'Hierarchical VLAs: SayCan, Hi Robot and Pi0.5',
    headTerm: 'hierarchical robot policies',
    description:
      'Hierarchical robot policies split what to do from how to move, from SayCan to Hi Robot and pi0.5. Text2Motion solved 82% of long-horizon problems.',
    queries: ['hierarchical VLA', 'LLM robot planning', 'SayCan code as policies'],
  },
  '/manipulation/rl-finetuning/': {
    title: 'RL Fine-Tuning for VLAs and Robot Policies',
    headTerm: 'RL fine-tuning',
    description:
      'RL fine-tuning improves a robot policy from its own attempts: DPPO, Recap and HIL-SERL, which trains most tasks on a real robot in 1 to 2.5 hours.',
    queries: ['RL fine-tuning VLA', 'reinforcement learning robot policy fine-tuning'],
  },
  '/manipulation/realtime-execution/': {
    title: 'Real-Time Chunking (RTC) and VLA Latency',
    headTerm: 'real-time chunking',
    description:
      'Real-time chunking keeps a robot moving while its model predicts. See why arms stutter, how many moves to queue, and which fixes work with ACT and pi0.5.',
    queries: ['real-time chunking', 'real-time execution of action chunking flow policies', 'VLA inference latency', 'robot policy control frequency'],
  },
  '/manipulation/cross-embodiment/': {
    title: 'Cross-Embodiment Learning: Can One Robot Arm Teach Another?',
    headTerm: 'cross-embodiment learning',
    description:
      'Cross-embodiment learning trains one policy on many robots. See what to convert between arms, measured transfer results, and where transfer fails.',
    queries: ['cross-embodiment learning', 'cross-embodiment robot learning', 'human video to robot transfer', 'LEGATO gripper'],
  },
  '/manipulation/knowledge-insulation/': {
    title: 'Knowledge Insulation in Robot Learning',
    headTerm: 'knowledge insulation',
    description: 'How knowledge insulation trains a robot policy while protecting language skills. See which object a robot arm tried to pick up in the drawer test.',
    queries: ['knowledge insulation', 'knowledge insulation Physical Intelligence', 'knowledge insulation VLA', 'stop gradient VLA training'],
  },
  '/manipulation/robot-learning-roadmap/': {
    title: 'Robot Learning Roadmap for ML Engineers',
    headTerm: 'robot learning roadmap',
    description:
      'A step-by-step robot learning roadmap for ML engineers: frames, data collection, behavior cloning, action spaces, VLAs, evaluation, and when to add RL.',
    queries: ['robot learning roadmap', 'how to learn robot learning', 'robotics for ML engineers'],
  },
  '/manipulation/action-spaces/': {
    title: 'Robot Action Spaces: Joint, Cartesian, Torque',
    headTerm: 'robot action space',
    description:
      'How to choose a robot action space for learning: joint, Cartesian, torque, impedance, chunked and tokenized actions, and what each asks of the controller.',
    queries: ['robot action space', 'joint vs Cartesian control learning'],
  },
  '/manipulation/foundation-models/': {
    title: 'Robot Foundation Models Explained',
    headTerm: 'robot foundation model',
    description:
      'What makes a robot foundation model: VLAs, world action models and human-video pretraining, with 2026 evidence on scaling, transfer and adaptation cost.',
    queries: ['robot foundation model', 'foundation models for robotics'],
  },
  '/classical/': {
    title: 'Classical Robotics: Kinematics to Control',
    headTerm: 'classical robotics',
    description:
      'Kinematics, planning, control, estimation, grasping, perception, mapping, calibration and ROS 2: the classical robotics stack under learned robot policies.',
    queries: ['classical robotics', 'robotics fundamentals for ML engineers'],
  },
  '/classical/kinematics/': {
    title: 'Robot Kinematics Explained With a Two-Link Arm',
    headTerm: 'robot kinematics',
    description:
      'Try forward and inverse robot kinematics on a two-link arm. Calculate hand position from joint angles and see how the Jacobian relates speeds.',
    queries: ['robot kinematics', 'robotic kinematics', 'forward and inverse kinematics'],
  },
  '/classical/motion-planning/': {
    title: 'Robot Motion Planning: RRT, RRT* and TrajOpt',
    headTerm: 'robot motion planning',
    description:
      'Robot motion planning finds collision-free paths: configuration space, PRM, RRT and RRT*, CHOMP, TrajOpt, GPU planners and the handoff to learned policies.',
    queries: ['robot motion planning', 'RRT vs RRT*', 'trajectory optimization robotics'],
  },
  '/classical/control/': {
    title: 'Robot Control: PID, LQR, MPC and Impedance',
    headTerm: 'robot control',
    description:
      'Robot control explained: PID, LQR, model predictive control, whole-body QP and impedance control, with interactive labs and how learned policies use them.',
    queries: ['robot control PID LQR MPC', 'impedance control robot'],
  },
  '/classical/state-estimation/': {
    title: 'Robot State Estimation: Kalman Filters, EKF',
    headTerm: 'robot state estimation',
    description:
      'Kalman filter, EKF, UKF, particle filters and factor graphs for robot state estimation: how noisy sensors become a state estimate with uncertainty.',
    queries: ['Kalman filter robotics', 'robot state estimation'],
  },
  '/classical/grasp-planning/': {
    title: 'Grasp Planning: Force Closure and Grasp Quality',
    headTerm: 'grasp planning',
    description:
      'Robot grasp planning: friction cones, grasp wrench space, force closure and the Ferrari-Canny metric, plus learned grasp generators and datasets.',
    queries: ['grasp planning', 'force closure grasp'],
  },
  '/classical/active-perception-in-clutter/': {
    title: 'Active Perception in Clutter',
    headTerm: 'active perception',
    description: 'Learn how active perception helps a robot find a hidden can, then compare what moved around the gripper in ten physical retrieval trials.',
    queries: ['active perception in robotics', 'robot retrieval in clutter', 'post-grasp retrieval'],
  },
  '/classical/perception/': {
    title: 'Robot Perception for Manipulation: 6D Pose',
    headTerm: 'robot perception',
    description:
      'The robot perception pipeline for grasping: camera and hand-eye calibration, depth sensing, open-vocabulary segmentation and 6-DoF pose estimation.',
    queries: ['robot perception', '6D pose estimation robotics'],
  },
  '/classical/scene-representation/': {
    title: 'Robot Mapping: Occupancy, SDF, SLAM, Splats',
    headTerm: 'scene representation',
    description:
      'Robot scene representations compared: point clouds, occupancy grids, signed-distance fields, meshes, NeRF, Gaussian splats, SLAM and costmaps.',
    queries: ['robot mapping', 'occupancy grid vs signed distance field', 'Gaussian splatting robotics'],
  },
  '/classical/calibration/': {
    title: 'Robot Calibration: Hand-Eye and Camera',
    headTerm: 'robot calibration',
    description:
      'Robot calibration step by step: camera intrinsics, depth, hand-eye AX=XB, kinematic and tool calibration, time sync and actuator identification.',
    queries: ['hand-eye calibration', 'robot camera calibration'],
  },
  '/classical/ros2-for-ml-engineers/': {
    title: 'ROS 2 for ML Engineers: Topics, QoS, tf2',
    headTerm: 'ROS 2',
    description:
      'ROS 2 for machine-learning engineers: topics, services, actions, QoS, tf2, rosbag2, MoveIt and GPU message buffers around a deployed robot policy.',
    queries: ['ROS 2 for machine learning', 'ROS 2 tutorial for ML engineers'],
  },
  '/rl-sim2real/': {
    title: 'Reinforcement Learning and Sim-to-Real',
    headTerm: 'reinforcement learning',
    description:
      'Robot reinforcement learning explained: GPU-parallel simulation, sim-to-real transfer, legged and humanoid locomotion, reward design and offline RL.',
    queries: ['reinforcement learning robotics sim to real'],
  },
  '/rl-sim2real/rl-for-robotics/': {
    title: 'Reinforcement Learning for Robotics',
    headTerm: 'reinforcement learning for robotics',
    description:
      'Reinforcement learning for robotics: PPO in GPU simulation, SAC on hardware, offline and human-in-the-loop RL, and why sample cost decides the method.',
    queries: ['reinforcement learning for robotics', 'robot reinforcement learning'],
  },
  '/rl-sim2real/why-rl-locomotion/': {
    title: 'Sim-to-Real RL: Locomotion vs Manipulation',
    headTerm: 'sim-to-real RL',
    description:
      'Why sim-to-real RL made legged walking routine while dexterous manipulation still relies on demonstrations: contact, sensing, rewards and resets.',
    queries: ['why reinforcement learning works for locomotion but not manipulation', 'sim-to-real manipulation RL'],
  },
  '/rl-sim2real/parallel-sim-rl/': {
    title: 'GPU-Parallel Simulation for Robot RL',
    headTerm: 'GPU-parallel simulation',
    description:
      'How GPU-parallel simulation trains robot policies in minutes: Isaac Gym, Isaac Lab, Newton, MuJoCo Warp, MJX and Genesis, with measured throughput.',
    queries: ['GPU parallel simulation reinforcement learning', 'Isaac Lab vs MuJoCo Playground'],
  },
  '/rl-sim2real/sim2real-transfer/': {
    title: 'Sim-to-Real Transfer for Robot Learning',
    headTerm: 'sim-to-real transfer',
    description:
      'Sim-to-real transfer in robotics: domain randomization, teacher-student distillation, system identification and real-to-sim scene reconstruction.',
    queries: ['sim-to-real transfer', 'sim2real robotics'],
  },
  '/rl-sim2real/legged-locomotion/': {
    title: 'Legged Locomotion with RL: ANYmal to Humanoids',
    headTerm: 'legged locomotion',
    description:
      'How reinforcement learning became the default for legged locomotion, from ANYmal and Spot to Atlas and Unitree G1, with training times and field results.',
    queries: ['legged robot locomotion reinforcement learning', 'quadruped RL locomotion'],
  },
  '/rl-sim2real/humanoid-wbc/': {
    title: 'Humanoid Whole-Body Control, Sim to Real',
    headTerm: 'humanoid whole-body control',
    description:
      'Humanoid whole-body control is trained in simulation to track human motion, then run on the robot. In simulation, PHC imitated 98.9% of 11,313 clips.',
    queries: ['humanoid whole-body control', 'sim2real whole-body control humanoid', 'humanoid motion tracking RL'],
  },
  '/rl-sim2real/motion-retargeting/': {
    title: 'Motion Retargeting: Six Methods Compared',
    headTerm: 'motion retargeting',
    description:
      "Motion retargeting maps human motion onto a humanoid. Six methods compared; on OMOMO, OmniRetarget's peak penetration was 1.34 cm against GMR's 8.50 cm.",
    queries: ['motion retargeting humanoid', 'human to humanoid motion retargeting'],
  },
  '/rl-sim2real/reward-design-mpc/': {
    title: 'Reward Design for Robot RL, and MPC vs RL',
    headTerm: 'reward design',
    description:
      'Reward design for legged robots: Rudin\'s walking reward summed nine weighted terms; Eureka\'s rewards beat the shaped original on 83% of 29 tasks.',
    queries: ['reward design reinforcement learning robotics', 'MPC vs reinforcement learning'],
  },
  '/rl-sim2real/offline-rl/': {
    title: 'Offline Reinforcement Learning for Robotics',
    headTerm: 'offline RL',
    description:
      'Offline RL for robots: CQL, IQL, TD3+BC, Q-Transformer and offline-to-online fine-tuning, with a rule for when behavior cloning is the better baseline.',
    queries: ['offline reinforcement learning robotics', 'offline RL vs behavior cloning'],
  },
  '/world-models/': {
    title: 'World Models for Robotics: Types, Uses, Limits',
    headTerm: 'world models',
    description:
      'How robots use world models: Dreamer and TD-MPC2, Cosmos and Genie video models, V-JEPA, generative simulation, and how to evaluate each.',
    queries: ['world models robotics', 'world models for robots'],
  },
  '/world-models/taxonomy/': {
    title: 'What Is a World Model? Definition and Types',
    headTerm: 'world model',
    description:
      'A world model predicts how the world changes under a robot\'s action. Six types compared, from Dreamer and TD-MPC2 to Cosmos, Genie 3 and V-JEPA 2.',
    queries: ['what is a world model'],
  },
  '/world-models/latent-dynamics/': {
    title: 'Latent-Dynamics World Models: Dreamer, TD-MPC2',
    headTerm: 'latent-dynamics world models',
    description:
      'How latent-dynamics world models work: the RSSM, Dreamer 4 offline imagination training, TD-MPC2 and Newt planning, and results on real robots.',
    queries: ['Dreamer world model', 'TD-MPC2', 'latent dynamics model'],
  },
  '/world-models/generative-video/': {
    title: 'Video World Models: Cosmos 3 and Genie 3',
    headTerm: 'video world models',
    description:
      'Video world models show what a robot\'s camera would see after an action. Genie 3 runs at 24 fps in 720p; RoboWorld\'s rankings matched real ones at 0.989.',
    queries: ['video world models robotics', 'Cosmos world model', 'Genie 3 robotics'],
  },
  '/world-models/jepa/': {
    title: 'What Is JEPA? How V-JEPA 2 Plans Robot Moves',
    headTerm: 'JEPA',
    description: 'JEPA predicts features of a scene instead of its pixels. V-JEPA 2 finished 16 of 20 cup pick-and-place trials. Compare models, downloads and video rivals.',
    queries: ['what is JEPA', 'JEPA world model', 'V-JEPA 2', 'JEPA vs generative'],
  },
  '/world-models/generative-sim/': {
    title: 'Generative Simulation with RoboGen and RoboCasa',
    headTerm: 'generative simulation',
    description:
      'Generative simulation has AI write a simulator\'s tasks and scenes. RoboCasa success rose from 26.3% at 100 generated demos per task to 47.6% at 3,000.',
    queries: ['generative simulation', 'generative simulation robotics', 'RoboGen', 'RoboCasa'],
  },
  '/world-models/model-based-robot-learning/': {
    title: 'Model-Based Robot Learning with World Models',
    headTerm: 'model-based robot learning',
    description:
      'Model-based robot learning: learn dynamics, plan with MPC or train in imagination. Dreamer, TD-MPC2, SimDist and real excavator and insertion results.',
    queries: ['model-based reinforcement learning robotics', 'model-based RL robot'],
  },
  '/world-models/evaluation/': {
    title: 'World Model Evaluation and Benchmarks',
    headTerm: 'world model evaluation',
    description:
      'Robot world model evaluation: action sensitivity, rollout consistency, policy ranking vs real trials, plus WorldArena, WorldSimProbe and Veo.',
    queries: ['world model evaluation', 'world model benchmark robotics'],
  },
  '/world-models/world-models-vs-simulators/': {
    title: 'World Models vs Physics Simulators for Robotics',
    headTerm: 'world models vs physics simulators',
    description:
      'Learned world models vs physics simulators like MuJoCo Warp and Newton: cost per query, counterfactual coverage, and when to use hybrids.',
    queries: ['world model vs simulator', 'world models vs physics engines'],
  },
  '/world-models/world-action-models/': {
    title: 'World Action Models (WAMs) vs VLAs for Robots',
    headTerm: 'world action models',
    description: 'World action models predict a robot’s actions and how the scene will change. Compare their physical test results, planning times and hardware with VLAs.',
    queries: ['world action models', 'world action model vs VLA', 'WAM robotics', 'DreamZero vs pi0.5'],
  },
  '/world-models/nvidia-cosmos/': {
    title: 'NVIDIA Cosmos: Models, Versions and Hardware',
    headTerm: 'NVIDIA Cosmos',
    description:
      'NVIDIA Cosmos explained: what Cosmos 3, Predict, Transfer and Reason do, sizes from 0.6 to 64 billion parameters, licenses, GPU needs and outside tests.',
    queries: ['NVIDIA Cosmos', 'NVIDIA Cosmos 3', 'Cosmos Predict 2.5', 'Cosmos Transfer', 'Cosmos Reason', 'NVIDIA Cosmos license', 'NVIDIA Cosmos GPU requirements'],
  },
  '/frontier/': {
    title: 'Robot Learning Open Problems',
    headTerm: 'robot learning open problems',
    description:
      'Robot learning open problems, ranked by evidence: the reliability gap, dexterity, generalization, competing scaling bets, the bear case and robot safety.',
    queries: ['open problems in robot learning', 'robotics challenges 2026'],
  },
  '/frontier/reliability-gap/': {
    title: 'Robot Reliability Gap: 80% Demo, 99.9% Product',
    headTerm: 'robot reliability',
    description:
      'Robot reliability compounds: 95% per step gives 21% over a 30-step task, 99.9% gives 97%. What closes the gap, and what Agility, Figure and Tesla report.',
    queries: ['robot reliability', 'why robot demos fail in production', '99.9% robot success rate'],
  },
  '/frontier/dexterity/': {
    title: 'Robot Dexterity and Tactile Hands',
    headTerm: 'robot dexterity',
    description:
      'Why robot dexterity is unsolved: tactile sensing, in-hand manipulation, deformables, and 2026 robot hands compared on published specs.',
    queries: ['robot dexterity', 'dexterous robot hands', 'tactile sensing robot hand'],
  },
  '/frontier/generalization/': {
    title: 'Robot Generalization in Homes It Has Never Seen',
    headTerm: 'robot generalization',
    description:
      'Robot generalization to unseen homes, in numbers: Figure reports 56% zero-shot success for Helix 2.5 in 30 homes, against 9% when trained from scratch.',
    queries: ['robot generalization', 'zero-shot robot unseen homes', 'generalist robot policy'],
  },
  '/frontier/agentic-robotics/': {
    title: 'Agentic Robotics: Do Robot-Use Agents Work Yet?',
    headTerm: 'agentic robotics',
    description: 'Agentic robotics lets a language model run a robot through code. See what GPT-6.3 Astra and rivals finish on physical arms, and how to try it.',
    queries: ['agentic robotics', 'robot-use agents', 'GPT-6.3 Astra robotics'],
  },
  '/frontier/competing-theses/': {
    title: 'VLAs vs World Models: How Robots Scale',
    headTerm: 'VLAs vs world models',
    description:
      'VLAs vs world models and five other bets on robot intelligence: hierarchy, RL, teleoperation, humanoids and general models, each with a kill test.',
    queries: ['VLA vs world model', 'how will robot learning scale', 'robot foundation model debate'],
  },
  '/frontier/bear-case/': {
    title: 'Humanoid Robot Hype: The Bear Case',
    headTerm: 'humanoid robot hype',
    description:
      'The skeptic case on humanoid robot hype in 2026: Brooks\'s predictions, record funding, and eight milestones that would refute it.',
    queries: ['humanoid robot hype', 'humanoid robot bubble', 'robotics winter'],
  },
  '/frontier/safety-and-assurance/': {
    title: 'Robot Safety Standards for AI and Humanoids',
    headTerm: 'robot safety standards',
    description:
      'Robot safety standards: ISO 10218:2025, the ISO 25785-1 humanoid draft, EU machinery rules from 2027, and why a learned policy cannot be certified alone.',
    queries: ['humanoid robot safety standards', 'ISO 25785', 'robot safety standards AI'],
  },
  '/data-hardware/': {
    title: 'Robot Learning Data, Hardware and Benchmarks',
    headTerm: 'robot learning data',
    description:
      'Where robot learning data comes from, the arms, humanoids and rigs that collect it, and how to read robot learning benchmark claims.',
    queries: ['robot learning data and hardware'],
  },
  '/data-hardware/data-bottleneck/': {
    title: 'Robot Learning Data Bottleneck: Hours vs Tokens',
    headTerm: 'robot learning data bottleneck',
    description:
      'Robot learning data bottleneck: how many hours of training data exist in 2026, from DROID, AgiBot World and EgoScale to a two-million-hour company corpus.',
    queries: ['robot learning data bottleneck', 'how much data do robots need'],
  },
  '/data-hardware/data-market/': {
    title: 'Robot Training Data Cost per Hour and Sellers',
    headTerm: 'robot training data',
    description:
      'Robot training data from real robots costs $75 to $150 an hour in China and from $450 at one US seller. See what 1,000 demonstrations cost and your rights.',
    queries: ['robot training data cost per hour', 'robot data collection companies'],
  },
  '/data-hardware/datasets/': {
    title: 'Robot Learning Datasets: DROID, BridgeData V2',
    headTerm: 'robot learning datasets',
    description:
      'Robot learning datasets compared by hours, robots and license. Open X-Embodiment pools over a million trajectories from 22 robot types; DROID has 76,000.',
    queries: ['robot learning datasets', 'open robot manipulation datasets comparison', 'BridgeData V2'],
  },
  '/data-hardware/hardware-taxonomy/': {
    title: 'Robot Prices in 2026: Arms, Hands and Humanoids',
    headTerm: 'robot prices',
    description:
      'Robot prices in 2026 as makers list them: about $122 in parts for an SO-101 arm, $29,900 for a Unitree H2 humanoid, plus hands, sensors and Jetson Thor.',
    queries: ['humanoid robot price 2026', 'robot arm price', 'robot hardware'],
  },
  '/data-hardware/teleop-rigs/': {
    title: 'Teleoperation Rig Costs: GELLO, ALOHA and UMI',
    headTerm: 'teleoperation rig',
    description:
      'Teleoperation rig costs compared: UMI $371, GELLO from $272 in parts, a Trossen two-arm kit $23,996, plus what each records and how fast it collects.',
    queries: ['teleoperation rig cost', 'robot teleoperation data collection', 'ALOHA vs UMI'],
  },
  '/data-hardware/evaluation-crisis/': {
    title: 'Robot Policy Evaluation and Benchmark Scores',
    headTerm: 'robot policy evaluation',
    description:
      'Robot policy evaluation starts with what counts as success. Compare LIBERO-Plus scores when the camera moves or the arm starts in a different pose.',
    queries: ['robot policy evaluation', 'robot learning benchmarks', 'how to evaluate robot policies', 'LIBERO-Plus'],
  },
  '/data-hardware/warehouse-robots/': {
    title: 'Warehouse Robots and Fleet Dispatch',
    headTerm: 'warehouse robots',
    description:
      'How warehouse robots share aisles, collect orders and avoid queues. Compare two dispatch decisions and check the results from a fleet of 100 robots.',
    queries: ['warehouse robot fleet dispatch', 'multi-agent path finding'],
  },
  '/data-hardware/industrial-deployment/': {
    title: 'Industrial Robot Deployment: 2026 Stats and ROI',
    headTerm: 'industrial robot deployment',
    description:
      'Industrial robot deployment per IFR 2026: 5 million robots in operation, 600,000+ installed in 2025. Cell costs, payback and jam-rate arithmetic.',
    queries: ['industrial robot statistics 2026', 'robot cell ROI payback'],
  },
  '/data-hardware/robot-learning-stack/': {
    title: 'Robot Learning Pipeline: Data to Deployment',
    headTerm: 'robot learning stack',
    description:
      'The robot learning stack as seven contracts: calibration, episode capture, dataset schema, training, sim and real evaluation, and ROS 2 serving.',
    queries: ['robot learning pipeline', 'MLOps for robotics'],
  },
  '/data-hardware/open-source-robotics/': {
    title: 'Open-Source Robotics Projects',
    headTerm: 'open-source robotics projects',
    description: 'Open-source robotics projects by what they release: robot software and simulators, hardware designs, dataset licenses and model weights.',
    queries: ['open-source robotics projects', 'ORCA open source robot hand', 'open robot hardware and policy weights'],
  },
  '/data-hardware/research-arms-compared/': {
    title: 'Robotic Arms for Research: SO-101 to Franka FR3',
    headTerm: 'robotic arms for research',
    description:
      'Robotic arms for research compared: 11 arms from the SO-101 to the Franka FR3 on reach, repeatability, control rate, LeRobot and ROS 2 support.',
    queries: ['best robotic arm for research', 'robot arm for robot learning', 'lerobot supported robots'],
  },
  '/adjacent/': {
    title: 'Robotics Applications Outside the Lab',
    headTerm: 'robotics applications',
    description:
      'Robotics applications outside the lab: self-driving cars, drones, cobots, and robots for surgery, space, farms, building sites, homes and the sea.',
    queries: ['robotics applications: self-driving, drones, surgical robots, space robots, farm robots, construction robots, home robots, underwater robots, collaborative robots'],
  },
  '/adjacent/autonomous-vehicles/': {
    title: 'Autonomous Driving Stack: Modular vs End-to-End',
    headTerm: 'autonomous driving stack',
    description:
      'How the autonomous driving stack perceives, predicts, plans and controls, the modular vs end-to-end debate, and 2026 robotaxi safety and deployment data.',
    queries: ['autonomous driving stack', 'how self-driving cars work (perception, prediction, planning, control)', 'modular vs end-to-end autonomous driving'],
  },
  '/adjacent/drones/': {
    title: 'Autonomous Drone Flight, Racing and Swarms',
    headTerm: 'autonomous drone',
    description:
      'How autonomous drones fly: perception latency limits, learned control that beat racing champions, swarm coordination, and delivery at scale.',
    queries: ['autonomous drones', 'how autonomous drones fly', 'AI drone racing'],
  },
  '/adjacent/surgical/': {
    title: 'Surgical Robots: da Vinci 5, Versius and Hugo',
    headTerm: 'surgical robots',
    description:
      'Surgical robots move as the surgeon moves. Intuitive had 12,094 da Vinci systems installed by September 30, 2026, and autonomy stays at level 0 or 1.',
    queries: ['surgical robots', 'surgical robotics', 'robotic surgery systems', 'autonomous surgery'],
  },
  '/adjacent/space/': {
    title: 'Space Robotics: Rovers, Station Arms, Servicing',
    headTerm: 'space robotics',
    description:
      'Space robotics spans planetary rovers, station arms and satellite servicers. Signals take 4 to 20 minutes to reach Mars, so rovers mostly drive themselves.',
    queries: ['space robotics', 'what is space robotics', 'Mars rover autonomy', 'satellite servicing robots'],
  },
};

/** The profile of a route, by its trailing-slash path. */
export function routeSeoProfile(path: string): RouteSeoProfile {
  const profile = ROUTE_SEO_PROFILES[path];
  if (!profile) throw new Error(`lib/seo-profiles.ts has no profile for ${path}`);
  return profile;
}
