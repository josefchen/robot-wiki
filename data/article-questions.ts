import { experimentAnswers } from './experiment-answers.ts';
import { GELLO_UR5_PARTS_URL } from './teleop-rigs.ts';

export const WORLDSIMPROBE_CALIBRATION_URL = 'https://arxiv.org/html/2608.09298v1#Sx3.SSx2.SSS0.Px1';

export interface TableComparison {
  row: string;
  column: string;
  sources: ReadonlyArray<{ tag: string; label: string; citation: string }>;
}

export interface QuestionSource {
  label: string;
  url: string;
}

interface ArticleQuestion {
  label: string;
  href: string;
  answerExcerpt?: string;
  searchPhrases?: readonly string[];
  citations?: readonly string[];
  comparison?: TableComparison;
  source?: QuestionSource;
  related?: (query: string, hasPageMatch: boolean) => boolean;
}

const cameraExampleWords = new Set([
  'gr00t', 'n1', 'nvidia', 'isaac', 'so100', 'camera',
  'input', 'example', 'code', 'script', 'control', 'loop',
  'update', 'updates', 'between', 'every', 'each', 'per',
  'step', 'steps', 'action', 'actions', 'command', 'commands', 'move', 'moves',
]);

/** A compact source lookup may name the camera, arm and model in any order.
 * Extra qualifiers leave the query to ordinary search. */
function namesCameraExample(query: string) {
  const words: string[] = query.replace(/\bso[ -]?100\b/g, 'so100').match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.includes('so100') && words.includes('gr00t') && words.includes('camera')
    && words.every(word => cameraExampleWords.has(word));
}

function asksAboutRobotVision(query: string, hasPageMatch: boolean) {
  if (namesCameraExample(query)) return true;
  // Broader timing questions only need supplemental reading when the full
  // query did not match an indexed page.
  if (hasPageMatch) return false;
  const model = /\bgr00t[ -]n1\b(?![.\d])/.test(query);
  if (/\bgr00t\b/.test(query) && !model) return false;
  const visionModel = /\b(?:vision[ -]language|(?:vision|visual) (?:model|encoder)|vlm)\b/.test(query);
  const freshInput = /\b(?:new|fresh|next|latest) (?:camera )?(?:frames?|images?|observations?)\b/.test(query);
  const motion = /\b(act(?:ion)?s?|acting|motor|mov(?:e|es|ing|ement|ements)|commands?|control(?:ler)?)\b/.test(query);
  const cadence = /\b(?:rates?|often|fast(?:er)?|slow(?:er)?|frequen(?:tly|cy|cies)|every|each|hz)\b/.test(query);
  if (!motion || !cadence) return false;

  // A camera filming the arm is not a control input. Look for the model
  // processing an observation or a new frame tied to an action.
  const processesInput = /\b(?:sees?|process(?:es)?|receives?) (?:an? |the |each |every |new |fresh |camera )*(?:images?|frames?|observations?|scene)\b/.test(query);
  const inputToAction = freshInput && /\b(?:for|at|before|with) (?:every|each) (?:motor )?(?:actions?|commands?|moves?|movements?)\b/.test(query);
  if (model) return visionModel || processesInput || inputToAction;

  const robotPlanner = /\b(?:robot|arm|gripper)\b/.test(query)
    && /\b(?:vision[ -]language model|vlm|planner|planning model)\b/.test(query);
  return robotPlanner && freshInput && /\b(?:fast|slow)(?:er)?\b/.test(query);
}

function asksWhetherVideoFollowsActions(query: string) {
  const video = /\b(?:video (?:world )?models?|video predictions?|(?:predicted|generated) (?:robot )?videos?)\b/.exec(query);
  if (!video || !/\b(?:robots?|robotic|arms?)\b/.test(query)) return false;
  // The experiment varies an arm command. Gripper actuation, camera controls and model comparisons have other answers.
  if (/\b(?:grippers?|camera|best|better|versus|vs|train|training)\b/.test(query)) return false;
  const afterVideo = query.slice(video.index + video[0].length).trimStart();
  const follows = /^(?:(?:actually|really|accurately|faithfully)\s+)*(?:follows?|obeys?|responds? to|match(?:es)?|reflects?)\s+/.exec(afterVideo);
  if (!follows) return false;
  const input = afterVideo.slice(follows[0].length);
  return /^(?:(?:the|a|an|my|its|our|issued|motor|arm|robot(?:['’]s)?)\s+)*(?:actions?|commands?|commanded (?:motions?|movements?)|control inputs?)\b/.test(input);
}

const questions: readonly ArticleQuestion[] = [
  {
    label: 'Why do Mars rovers drive themselves?',
    href: '/adjacent/space/#light-delay-makes-rovers-drive-themselves',
  },
  {
    label: 'How do humanoids use whole-body skills learned in simulation?',
    href: '/rl-sim2real/humanoid-wbc/#trackers-reached-real-humanoids-in-2024',
    searchPhrases: ['How do humanoid robots transfer whole-body skills from simulation to the real robot?'],
    answerExcerpt: 'HumanPlus trained a controller in simulation to copy human motion. On the real robot, an operator used it to demonstrate tasks for a second policy to learn.',
    citations: ['humanplus-2024', 'asap-2025'],
    source: { label: 'HumanPlus results by task', url: 'https://arxiv.org/html/2406.10454v1#S8.T5' },
  },
  {
    label: 'Which paper should I cite for OpenVLA?',
    href: '/manipulation/vla-models/#ref-openvla-2024',
  },
  {
    label: 'Did robots do better when PACE varied the number of moves between plans?',
    href: '/manipulation/action-chunking/#chunk-size-trades-error-against-reaction-time',
  },
  {
    label: 'If a robot predicts 16 moves, how many does it actually use?',
    href: '/manipulation/action-chunking/#can-chunks-limit-error',
    searchPhrases: [
      'prediction horizon vs execution horizon', 'action chunking execution horizon',
      'action chunking compounding error', 'action chunking and exploratory data collection yield exponential improvements in behavior cloning for continuous control',
    ],
    answerExcerpt: 'The execution horizon counts the moves used before replanning. A robot can predict 16 and execute just one. In a tool-hanging simulation with 16 moves predicted, success was about 36% with one move executed, 62% with eight and 44% with all 16.',
    citations: ['zhang-chunking-exploration-2025'],
    source: { label: 'Tool-hanging results in Figure 5', url: 'https://arxiv.org/html/2507.09061v5#S3.F5' },
  },
  {
    label: 'What do System 1 and System 2 do in a humanoid robot?',
    href: '/manipulation/hierarchical/#two-speeds-in-one-system',
    searchPhrases: ['System 1 System 2', 'System 1 and System 2 robotics'],
    related: asksAboutRobotVision,
    source: {
      label: 'NVIDIA’s SO-100 control loop',
      url: 'https://github.com/NVIDIA/Isaac-GR00T/blob/1184da1013ceb359f8b0e1801280ae12347396df/getting_started/examples/eval_gr00t_so100.py#L235-L303',
    },
  },
  {
    label: 'Which Physical Intelligence models can I download?',
    href: '/manipulation/pi-line/#which-checkpoints-does-openpi-list',
    searchPhrases: ['openpi checkpoints', 'pi0.5 weights', 'π0.5 weights', 'pi0.5 download', 'pi05_base'],
    answerExcerpt: 'The openpi repository lists base weights for π0, π0-FAST and π0.5. To fine-tune π0.5, use pi05_base. The pi05_droid checkpoint already includes training on DROID.',
    citations: ['openpi-repo-2024'],
    source: { label: 'Base model checkpoints in openpi', url: 'https://github.com/Physical-Intelligence/openpi#base-models' },
  },
  {
    label: 'What did the original GELLO controllers cost in parts?',
    href: '/data-hardware/teleop-rigs/#gello-copies-the-arm-in-printed-parts',
    searchPhrases: ['GELLO controller cost', 'GELLO UR5 controller cost'],
    answerExcerpt: 'The original GELLO parts lists total $272.18 for UR5, $278.18 for xArm and $287.20 for Franka. Each total covers the purchased hardware for one controller. The lab supplies the robot arm and prints the links and gripper.',
    citations: ['gello-assembly-guide', 'gello-2023'],
    source: { label: 'UR5 controller parts list', url: GELLO_UR5_PARTS_URL },
  },
  {
    label: 'How far can robot arms reach, and how precisely can they return to the same spot?',
    href: '/data-hardware/research-arms-compared/#mechanics',
    comparison: {
      row: 'WidowX AI',
      column: 'Reach',
      sources: [
        { tag: 'store', label: 'Store page', citation: 'trossen-widowx-ai-2026' },
        { tag: 'docs', label: 'Technical specifications', citation: 'trossen-wxai-docs-2026' },
      ],
    },
  },
  {
    label: 'Did knowledge insulation cut the training steps needed to clear a table?',
    href: '/manipulation/knowledge-insulation/#insulation-trains-faster',
  },
  {
    label: "How can you test whether a video world model responds to a robot's action?",
    href: '/world-models/generative-video/#test-action-response-before-trusting-a-video-models-rankings',
    searchPhrases: ['WorldSimProbe local action calibration'],
    related: asksWhetherVideoFollowsActions,
    answerExcerpt: 'Start from the same frames and vary one arm command by two amounts. WorldSimProbe compared the ratio of the smaller and larger pixel changes in the model videos with the same ratio in the simulator.',
    citations: ['worldsimprobe-2026'],
    source: { label: 'WorldSimProbe action calibration test', url: WORLDSIMPROBE_CALIBRATION_URL },
  },
  {
    label: 'Can a world model predict which robot policy will work best on a real robot?',
    href: '/world-models/evaluation/#level-4-the-best-simulators-order-policies-as-real-trials-do',
  },
  {
    label: 'How do you calculate the hand position of a two-link robot arm?',
    href: '/classical/kinematics/#how-do-you-calculate-the-hand-position',
    searchPhrases: [
      'two link arm forward kinematics', 'two link robot arm forward kinematics',
      'forward kinematics example', 'two link forward kinematics', '2 link arm forward kinematics',
    ],
    related: (query, hasPageMatch) => !hasPageMatch
      && /\b(?:two|2)[ -]link (?:robot )?arm\b/.test(query)
      && /\bjoint angles?\b/.test(query)
      && /\b(?:hand|tip|end[ -]effector)\b/.test(query)
      && /\b(?:where|position|coordinates)\b/.test(query)
      && !/\b(?:inverse|ik|torque|jacobian|velocity|dynamics)\b/.test(query),
    answerExcerpt: 'Measure the shoulder angle from the right. Add the elbow turn to get the second link’s direction. With lengths 1 and 1.30 and turns of 90° and −90°, the hand ends up 1.30 units right and 1 unit ahead of the shoulder.',
    citations: ['hauser-planar-kinematics'],
    source: { label: 'Two-link equation in Robotic Systems', url: 'https://motion.cs.illinois.edu/RoboticSystems/Kinematics.html#Canonical-examples' },
  },
  {
    label: 'Can a robot reach the same cup with its elbow up or down?',
    href: '/classical/kinematics/#inverse-kinematics-has-many-answers-or-none',
    searchPhrases: [
      'Two elbow poses reach the same cup',
      'Two elbow poses reach the same cup. Does one local joint-speed calculation tell me all the poses?',
      'Can the gripper reach the same cup with the elbow bent the other way?',
    ],
    answerExcerpt: 'An unconstrained two-link arm can often reach the same point with the elbow bent either way. Joint limits can rule out one solution. In the cup example, the second solution needs a shoulder angle of about −14.9°, below the slider’s 0° limit.',
    citations: ['modern-robotics-2017', 'hauser-planar-inverse'],
    source: { label: 'Two-link inverse calculation', url: 'https://motion.cs.illinois.edu/RoboticSystems/InverseKinematics.html#2R-manipulator' },
  },
  {
    label: 'What did LEGATO transfer between robots?',
    href: '/manipulation/cross-embodiment/#how-legato-works',
    searchPhrases: [
      'LEGATO', 'LEGATO robot', 'LEGATO gripper', 'LEGATO Panda', 'LEGATO cross embodiment',
      'LEGATO: Cross-Embodiment Imitation Using a Grasping Tool',
    ],
    related: (query, hasPageMatch) => !hasPageMatch && /\blegato\b/.test(query)
      && /\brobots?\b/.test(query) && /\b(?:transfer|reuse|demonstrations?)\b/.test(query),
    answerExcerpt: 'LEGATO shares a tool and a policy for moving it. Each robot solves for its own joint angles. The robot-to-robot test ran in simulation. A physical Panda arm trained from human demonstrations closed a lid in 16 of 20 trials.',
    citations: ['legato-2025'],
    source: { label: 'Panda trials in Section IV-E', url: 'https://arxiv.org/html/2411.03682v3#S4.SS5' },
  },
  {
    label: 'What share of a robot dataset sale does the seller receive?',
    href: '/data-hardware/data-market/#selling-robot-data',
    searchPhrases: ['robot dataset seller fees', 'AY-Robots seller fees', 'Robotics Center seller share'],
    answerExcerpt: 'Robotics Center and the seller agree on a share for each dataset. AY-Robots keeps 10% of the sale price. On a €100 sale the seller earns €90 before taxes. Funding training takes a payout and a separate top-up, each with a €10 minimum.',
    citations: ['roboticscenter-seller-terms', 'ay-robots-sourcing', 'ay-robots-earnings'],
    source: { label: 'Robotics Center seller terms', url: 'https://www.roboticscenter.ai/marketplace/sell' },
  },
  {
    label: 'Does 95% success on LIBERO carry over to a new camera view?',
    href: '/data-hardware/evaluation-crisis/#what-happens-when-the-camera-moves',
    searchPhrases: [
      'LIBERO-Plus', 'LIBERO-Plus camera', 'LIBERO-Plus results', 'LIBERO-Plus Table 2',
      'LIBERO benchmark camera change', 'OpenVLA-OFT vs UniVLA', 'LIBERO-Plus camera viewpoint',
    ],
    answerExcerpt: 'On the LIBERO-Plus camera test, OpenVLA-OFT scored 56.4% and UniVLA 1.8%. Both had scored above 95% in the original simulation. Changing the arm’s starting pose put UniVLA ahead, 46.2% to 31.9%.',
    citations: ['libero-plus-cvpr-2026'],
    source: { label: 'LIBERO-Plus results in Table 2', url: 'https://openaccess.thecvf.com/content/CVPR2026/papers/Fei_LIBERO-Plus_A_Progressive_Robustness_Benchmark_for_Visual-Language-Action_Models_CVPR_2026_paper.pdf#page=5' },
  },
  {
    label: 'What does a robot-use agent do?',
    href: '/frontier/agentic-robotics/#agents-write-programs-call-skills-or-train-controllers',
    searchPhrases: ['robot-use agent', 'robot-use agents', 'what is a robot-use agent', 'what are robot-use agents'],
    answerExcerpt: 'A coding agent writes a movement program. A planner calls trained skills, such as a grasp, and looks again after each one. A development agent builds and trains a separate controller between attempts.',
    citations: ['robot-harness-study-2026', 'orchestrating-policies-2026'],
  },
  {
    label: 'Why did GPT-6.3 Astra score 96 points but pass only 2 of 120 robot trials?',
    href: '/frontier/agentic-robotics/#scores-depend-on-how-each-attempt-is-counted',
    searchPhrases: ['GPT-6.3 Astra robotics benchmark', 'AA-Robotics vs Six Easy Tasks', 'GPT-6.3 Astra Six Easy Tasks'],
    answerExcerpt: 'AA-Robotics gave partial credit, and GPT-6.3 Astra averaged 96 of 100 points. Six Easy Tasks counted each attempt as a pass or a failure, and the model passed 2 of 120 attempts, both on bottle capping.',
    citations: ['aa-robotics-2026', 'aa-robotics-astra-2026', 'six-easy-tasks-2026', 'six-easy-runs-2026'],
  },
  {
    label: 'How can you test whether a robot counts pickups or watches the clock?',
    href: '/manipulation/hierarchical/#memory-carries-a-task-past-what-the-camera-sees',
    searchPhrases: ['robot memory test', 'RoboMME counting', 'PickXtimes'],
    answerExcerpt: 'On a RoboMME counting task, one policy completed 47 of 50 runs normally but 16 of 50 when two five-second pauses entered its memory. All 16 were single pickups. Skipping the paused frames restored 45 of 50.',
    citations: ['clock-memory-2026', 'robomme-2026'],
    source: { label: 'PickXtimes counts in Table 1', url: 'https://arxiv.org/html/2611.14488v1#S3.T1' },
  },
  {
    label: 'When does asking a person for help improve the robot’s results?',
    href: '/frontier/reliability-gap/#a-handoff-pays-only-when-the-person-beats-the-robot',
    searchPhrases: ['robot intervention rate', 'robot handoff to operator', 'Push-T alarm'],
    answerExcerpt: 'For the first Push-T controller, the alarm flagged 45 of 150 simulated runs. The reported rates imply that 20 of those runs would have succeeded unaided. A helper needs at least 21 finishes to improve the total, before accounting for time.',
    citations: ['knowing-when-to-yield-2026'],
    source: { label: 'Push-T rates in Table 3', url: 'https://arxiv.org/html/2612.02664v1#S5.T3' },
  },
  {
    label: 'How can a robot pass two thirds of its cube handoffs and finish only 40% of jobs?',
    href: '/manipulation/bimanual-manipulation/#handoffs-fail-at-the-release',
    searchPhrases: [
      'robot cube handoff', 'DuoBench Transfer-Cube',
      'How can a robot pass two thirds of its handoffs and finish only 40% of jobs?',
    ],
    answerExcerpt: 'On the physical robot, π0.5 finished 6 of 15 attempts. By the stage scores, 9 attempts reached a shared grip and 6 of those 9 transfers worked.',
    citations: ['duobench-2026'],
    source: { label: 'DuoBench physical trials in Table 4', url: 'https://arxiv.org/html/2606.11901v2#A1.T4' },
  },
  experimentAnswers.torque,
  experimentAnswers.cheetah,
  experimentAnswers.jepa,
  experimentAnswers.insulation,
];

export const ARTICLE_QUESTIONS_HEADING = 'Questions answered in the articles';

export function questionsForArticles(articles: readonly { domain: string; slug: string }[]) {
  const paths = new Set(articles.map(({ domain, slug }) => `/${domain}/${slug}/`));
  return questions.filter(({ href }) => paths.has(href.split('#')[0]));
}

/** Only exact, reviewed phrasings can override ordinary page search. */
export function exactSearchQuestion(query: string) {
  const normalize = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(' ');
  const phrase = normalize(query);
  return phrase && questions.find(({label, searchPhrases}) =>
    searchPhrases && [label, ...searchPhrases].some(text => normalize(text) === phrase)
  );
}

/** Related passages and their accompanying primary sources. */
export function relatedSearchQuestion(query: string, hasPageMatch: boolean) {
  const text = query.toLowerCase().replace(/[\u2010-\u2015]/g, '-');
  return questions.find(question => question.related?.(text, hasPageMatch));
}
