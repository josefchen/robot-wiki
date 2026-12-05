/**
 * Competing-theses data for the frontier/competing-theses module.
 *
 * The field's seven live disagreements, each stated as a falsifiable thesis
 * with named proponents, the strongest published evidence on both sides,
 * and the observation that would kill it. Row data lives here (not in the
 * component) so the module's prose, the explorer, and the tests share one
 * source, and so the unit suite can assert that every citation id resolves
 * in the registry.
 *
 * The Zod schema (lib/competing-theses-schema.ts) is the completeness gate:
 * every thesis must carry non-empty proponents, evidenceFor,
 * evidenceAgainst, and falsification. The explorer renders in the browser,
 * so this module keeps zod out of its import graph: the rows are typed
 * against the schema's inferred type here, and the schema parses them at
 * build time on the server (lib/registry-validation.ts, run while the
 * article routes prerender), so an incomplete row still fails `next build`.
 */
import type { Thesis } from './competing-theses-schema.ts';

export type { Thesis, ThesisEvidence } from './competing-theses-schema.ts';

const ROWS: Thesis[] = [
  {
    id: 'end-to-end-vla',
    name: 'End-to-end VLA scaling',
    claim:
      'More data and bigger models produce generalist robot intelligence, the way scaling produced generalist language models.',
    proponents: [
      'Physical Intelligence (π0 to π0.7)',
      'NVIDIA (EgoScale, GR00T 2)',
      'Bessemer Venture Partners',
    ],
    evidenceFor: [
      {
        text: 'EgoScale fit a log-linear scaling law (R² = 0.9983) between human-video pretraining hours and validation loss, which it reports correlates strongly with downstream robot performance; its full recipe lifts average success by 54% on a 22-DoF hand.',
        citationIds: ['egoscale-2026'],
      },
      {
        text: 'With robot data held fixed, NVIDIA\'s GR00T 2 (November 2026) raised real-robot success from 18% to 41% by adding its full human-video set, with no leveling off at the largest scale tested.',
        citationIds: ['gr00t-2-2026'],
      },
      {
        text: 'π0.7 shows compositional generalization and cross-embodiment transfer emerging from a deliberately diverse data mixture rather than new architecture.',
        citationIds: ['pi07-2026'],
      },
      {
        text: 'π0.5 cleaned kitchens and bedrooms in homes that were entirely absent from its training data, the reference open-world result.',
        citationIds: ['pi05-2025'],
      },
    ],
    evidenceAgainst: [
      {
        text: 'Brooks argues that image-labeling uses a human-designed convolutional front end for translational invariance (2019). His 2025 account lists FFTs and Mel filter banks among implementation-dependent speech preprocessing steps with telephone-engineering roots, and argues that vision-only training gives a robot no tactile channel at all. His 2025 essay also acknowledges that leaving as much as possible to learning was critical to speech and image gains.',
        citationIds: ['brooks-better-lesson-2019', 'brooks-dexterity-2025'],
      },
      {
        text: "Ken Goldberg's 100,000-year data gap: it would take about 100,000 years of human reading to cover the text used to train LLMs, and robot data collection has nothing comparable, so engineering has to bootstrap the robots that collect it.",
        citationIds: ['goldberg-data-gap-2025'],
      },
      {
        text: 'Karcini and co-authors argue that policy scaling alone misses the interfaces that turn unstructured physical data into grounded supervision.',
        citationIds: ['karcini-position-2026'],
      },
      {
        text: 'The reliability gap is not obviously a curve more data smooths: closing 99% to 99.9% is, in Lisa Yan\'s words via Bessemer, a steep hill climb.',
        citationIds: ['bessemer-robotics-2026'],
      },
    ],
    falsification:
      'A plateau in real-world success rate despite a 10x increase in training data, with no architectural change.',
    falsificationSignal: '10x more data, no gain',
  },
  {
    id: 'hierarchical-planner',
    name: 'Hierarchical planner over skills',
    claim:
      'A vision-language model reasons about goals and decomposes them into subtasks; learned skills or a low-level policy execute the plan.',
    proponents: [
      'Google DeepMind (Gemini Robotics ER 2)',
      'Figure (Helix 02 S2/S1/S0)',
      'Apptronik (Gemini Robotics 2.5 pilot)',
    ],
    evidenceFor: [
      {
        text: 'Gemini Robotics ER 2 is explicitly built as the high-level brain: it plans multi-step tasks and hands motor execution to a lower-level VLA.',
        citationIds: ['gemini-robotics-er2-2026'],
      },
      {
        text: 'Figure reports a continuous four-minute Helix 02 dishwasher unloading-and-reloading task without resets or human intervention, with 61 loco-manipulation actions described as ordered correctly with implicit error recovery.',
        citationIds: ['helix-02-2026'],
      },
      {
        text: 'In a Mercedes-Benz proof of concept, DeepMind\'s reasoning model tracked the workflow while Gemini Robotics 2.5 controlled an Apptronik humanoid kitting parts at 96% success.',
        citationIds: ['gemini-robotics-2-5-2026'],
      },
      {
        text: 'π0.7 absorbs new tasks through its hierarchy: language coaching fine-tunes the high-level policy, which then runs the task autonomously.',
        citationIds: ['pi07-2026'],
      },
    ],
    evidenceAgainst: [
      {
        text: 'π0.7\'s compositional generalization emerges from one network, which suggests the skill library can be implicit rather than engineered.',
        citationIds: ['pi07-2026'],
      },
      {
        text: 'The SayCan lineage already showed the planner-side weakness: the planner can only pick skills someone already trained, and recovery from a failed skill means another expensive pass through the loop.',
        citationIds: ['saycan-2022'],
      },
    ],
    falsification:
      'A flat end-to-end model with no high-level inference pass outperforming the best hierarchical system on long-horizon tasks.',
    falsificationSignal: 'flat model beats hierarchy',
  },
  {
    id: 'world-model-training',
    name: 'World-model-based training',
    claim:
      'Learn a model that predicts how the world evolves, then plan in it or train the policy inside it, instead of scaling real-robot data.',
    proponents: ['NVIDIA (Cosmos 3, GR00T 2)', 'Meta (V-JEPA 2)'],
    evidenceFor: [
      {
        text: 'V-JEPA 2-AC learned from under 62 hours of video paired with arm pose and gripper state. On Franka arms in two new labs it grasped the cup in 13 of 20 attempts and the box in 5 of 20.',
        citationIds: ['vjepa2-2025'],
      },
      {
        text: 'DreamZero, a world action model that predicts video and actions together, reports over 2x better generalization to new tasks and environments than leading VLAs.',
        citationIds: ['dreamzero-2026'],
      },
      {
        text: 'π0.7 can receive optional visual subgoals from a separate BAGEL-initialized world model, described as lightweight in the paper; the images condition the action policy.',
        citationIds: ['pi07-2026'],
      },
    ],
    evidenceAgainst: [
      {
        text: 'Cosmos 3 was pretrained on up to 31 trillion tokens, on clusters as large as 2,048 GB200 GPUs; world models at useful fidelity are the most expensive objects in the pipeline.',
        citationIds: ['cosmos-3-2026'],
      },
      {
        text: 'No world model has demonstrated physics predictions accurate enough for contact-rich manipulation, and Karcini et al. argue world models alone are not sufficient.',
        citationIds: ['karcini-position-2026'],
      },
    ],
    falsification:
      'World-model training failing to improve real-world contact-rich task performance beyond what VLA scaling alone achieves.',
    falsificationSignal: 'no gain beyond VLA scaling',
  },
  {
    id: 'rl-finetuning',
    name: 'RL fine-tuning on imitation',
    claim:
      'Pretrain on demonstrations, then close the reliability gap with reinforcement learning on the real robot.',
    proponents: [
      'Physical Intelligence (π*0.6 Recap)',
      'RL-100 team',
      'ENPIRE team (NVIDIA, CMU, UC Berkeley)',
    ],
    evidenceFor: [
      {
        text: 'π*0.6 with Recap more than doubled throughput and reached the 90%+ success range on all tasks except diverse laundry after RL on the robot\'s own experience; on laundry the first Recap iteration already lifts the success rate over 90%, and box assembly finishes at about 90% for folding and labeling.',
        citationIds: ['pistar06-2025'],
      },
      {
        text: 'RL-100 reports 100% success across 1,000 evaluation episodes on eight tasks, including a juicing robot serving customers for about seven hours without failure.',
        citationIds: ['rl-100-2025'],
      },
      {
        text: 'ENPIRE hands the improvement loop to coding agents and reaches 99% success on dexterous tasks such as pin-box organizing.',
        citationIds: ['enpire-2026'],
      },
    ],
    evidenceAgainst: [
      {
        text: 'Every one of these results is per-task: hours of on-robot training buy a specialist, and neither paper claims transfer to unseen tasks.',
        citationIds: ['pistar06-2025', 'rl-100-2025'],
      },
      {
        text: 'Physical Intelligence reports that one π0.7 model matches the RL-trained specialists on the evaluated laundry-folding, espresso-making, and box-building tasks, sometimes exceeding their throughput, after distilling Recap experience with strategy metadata. Throughput means successful episodes per hour, not inference speed; the comparison does not establish failure on other tasks.',
        citationIds: ['pi07-2026', 'pi07-blog-2026'],
      },
    ],
    falsification:
      'RL-finetuned specialists consistently failing to generalize to unseen tasks or environments without another round of per-task training.',
    falsificationSignal: 'specialists stay specialists',
  },
  {
    id: 'teleop-bridge',
    name: 'Teleoperation as a bridge',
    claim:
      'Deploy teleoperated or human-supervised robots for real work now, harvest the data, and fade the human out as autonomy improves.',
    proponents: [
      'Nucleus (supervised operations)',
      'Physical Intelligence (Recap coaching)',
      'Bessemer (data flywheel)',
    ],
    evidenceFor: [
      {
        text: 'π*0.6\'s Recap turns human coaching with corrections into more than doubled throughput on production-style tasks.',
        citationIds: ['pistar06-2025'],
      },
      {
        text: 'Nucleus describes human-supervised operations as a route to useful work while autonomy improves. This is its proposed operating model, not evidence that Agility\'s or Figure\'s reported hours were teleoperated.',
        citationIds: ['nucleus-supervised-2026'],
      },
      {
        text: "Bessemer's investor outlook quotes Voxel51's Brian Moore and Foxglove's Adrian Macneil on a data flywheel: \"better decisions, better model improvements, and better deployments faster than everyone else.\" Both are disclosed portfolio companies. This is an attributed investment thesis, not evidence that deployment revenue funds collection or guarantees autonomy.",
        citationIds: ['bessemer-robotics-2026'],
      },
    ],
    evidenceAgainst: [
      {
        text: "Bessemer quotes Ian Glow, CEO of Zeromatter: \"you'll never get the scale or diversity you need from teleop alone.\" He recommends internet data or simulators with reinforcement learning. The essay also cautions that world models are expensive and sim-to-real manipulation remains an open research problem; this is an attributed strategy argument, not a measured teleop cost or speed law.",
        citationIds: ['bessemer-robotics-2026'],
      },
      {
        text: 'Egocentric human video is already demonstrating a cheaper data source with a measured scaling law, no robot required.',
        citationIds: ['egoscale-2026'],
      },
    ],
    falsification:
      'Autonomous policies reaching better than 99% success trained without any teleoperation data, which removes the bridge\'s reason to exist.',
    falsificationSignal: '>99% with zero teleop data',
  },
  {
    id: 'form-factor',
    name: 'Humanoid versus task-specific',
    claim:
      'One side bets a human body is the right interface to a world built for humans; the other bets purpose-built robots win on cost and reliability for any known task.',
    proponents: [
      'Humanoid side: Figure, Tesla, 1X, Apptronik, Unitree',
      'Task-specific side: Rodney Brooks (Robust.AI)',
      'Between them: Agility Robotics, deploying its Digit humanoid in narrow logistics work',
    ],
    evidenceFor: [
      {
        text: 'Figure\'s Helix 02 runs whole-body loco-manipulation, and Figure\'s May 2026 package-sorting livestream, planned as one eight-hour shift, ran for 200 hours by Figure\'s account.',
        citationIds: ['helix-02-2026', 'adcock-figure-livestream-2026', 'helix-2-5-2026'],
      },
      {
        text: 'Gemini Robotics 2 controls full humanoids from feet to fingertips with a single model.',
        citationIds: ['gemini-robotics-2-2026'],
      },
    ],
    evidenceAgainst: [
      {
        text: 'In his 2025 essay, Brooks calls plug-compatible humanoids replacing human manual work at lower prices and equal competence "pure fantasy thinking" within decades. His objections to articulated-finger robustness, force and lifetime, and to human-like hand deployment, are his assessments rather than an industry census. He also reports Baxter and Sawyer factory deployments and predicts differently shaped, task-specialized robots still called humanoids over the next fifteen years.',
        citationIds: ['brooks-dexterity-2025'],
      },
      {
        text: 'Agility reports 65,000 hours of Digit production experience without an hours-by-task breakdown. It does not establish a humanoid versus purpose-built cost-per-task comparison.',
        citationIds: ['agility-digit-production'],
      },
    ],
    falsification:
      'Task-specific robots consistently beating humanoids on cost per task and reliability in the same applications kills the humanoid side; a humanoid reaching cost-per-task parity with purpose-built systems across a broad task range kills the task-specific side.',
    falsificationSignal: 'cost-per-task parity test',
  },
  {
    id: 'general-model-policy',
    name: 'General model as the policy',
    claim:
      'A general AI model, given a harness, controls a robot without robot training data.',
    proponents: [
      'OpenAI (robotics team folded into general research, reported)',
      'Apple (AMP1 agentic harness)',
      'Google DeepMind (Gemini 4 Argon for Robotics)',
    ],
    evidenceFor: [
      {
        text: 'NVIDIA ran GPT-6 Astra zero-shot on the simulated RoboLab-120 benchmark: in a persistent Codex session it reached 74.8% success against 51.0% for Lakeside, the best policy in the comparison. Each successful episode cost USD 36.40 in API tokens, and the simulator paused while the model thought.',
        citationIds: ['nvidia-astranomy-2026'],
      },
      {
        text: 'Artificial Analysis gave frontier models in coding-agent harnesses a real 6-axis arm and eight tabletop tasks. GPT-6 Astra scored 69.4 of 100, ahead of GPT-6.1 Sol, Gemini 4 Argon, Claude Opus 5.5 and Claude Fable 5.1, at about 30 minutes and USD 16.36 per task against a human average of 20 seconds.',
        citationIds: ['aa-robotics-2026'],
      },
      {
        text: 'Across 5,699 blinded pairwise trials at 124 real sites, RoboColosseum found that frontier agents rival specialized VLA policies, while all systems struggle to complete open-world tasks reliably.',
        citationIds: ['robocolosseum-2026'],
      },
    ],
    evidenceAgainst: [
      {
        text: "ZAP, a small open vision-language model taught motion entirely in simulation with no real robot data, reaches 96.7% on real tasks, matching GPT-6 Astra in the same harness while running 3x faster and 17x cheaper, and 74.0% against Astra's 72.2% on a bimanual adaptation of RoboLab-120.",
        citationIds: ['zap-2026'],
      },
      {
        text: "On eight real robot configurations, a SenseNova joint team found Astra reliable at rigid pick-and-place (17 of 18 trials) but 0 of 11 at plug insertion across three platforms. JustRUA's harness alone lifts Astra on RoboDojo from 29.7 to 50.3, so each result rates model and harness together.",
        citationIds: ['sensenova-astra-2026', 'justrua-2026'],
      },
    ],
    falsification:
      'A small model with no real robot data matching the general model across a broad task set at a fraction of its cost, or contact-rich real tasks such as insertion staying near zero as general models improve.',
    falsificationSignal: 'small sim-trained model matches it',
  },
];

/**
 * The seven theses. lib/registry-validation.ts parses them against
 * thesesSchema at build time; an incomplete row fails `next build` during
 * static generation of the article routes.
 */
export const THESES: Thesis[] = ROWS;

/** The explorer opens on the scaling thesis: it is the debate's center. */
export const DEFAULT_THESIS_ID = 'end-to-end-vla';
