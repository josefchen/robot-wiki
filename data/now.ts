/**
 * Robotics now: where the field stands this week and which way it is moving.
 *
 * Three exports, each read by /now/ and its figure:
 *   - TRAJECTORIES: ten measures, each with two dated ends. A stated end
 *     carries the page's own number; a computed end carries the stated
 *     inputs, and lib/now.ts derives its value. No derived number is typed
 *     here. The rows do not share an axis and are not ranked.
 *   - DEVELOPMENTS: the changes between DEVELOPMENTS_FROM and NOW_AS_OF
 *     that matter most, one sentence each, with what it means and what it
 *     does not mean, grouped into models, deployments and policy.
 *   - DELIVERY_GAPS: a promise or an announced figure against what has been
 *     delivered, each number labeled with what it counts.
 *
 * The figures and evidence carry their own dates, and `wording` quotes each source. A
 * `reported` source is a report of the measurer's figure, not the measurer's
 * own page. In a quoted list where the page puts a dash between a label and
 * its number, the quote writes a colon.
 *
 * The rows are typed against data/schemas/now.ts and parsed by the unit
 * suite (tests/unit/now.test.ts); the type-only import keeps zod out of any
 * page that reads this file.
 */
import type { Cited, DeliveryGap, Development, Trajectory } from './schemas/now.ts';

export type {
  Cited,
  CountKind,
  DeliveryGap,
  Development,
  DevelopmentArea,
  SourceType,
  Trajectory,
  TrajectoryEnd,
  TrajectoryUnit,
} from './schemas/now.ts';

export const NOW_AS_OF = '2026-12-04';

/** The first day the developments list covers. */
export const DEVELOPMENTS_FROM = '2026-10-22';

type Source = Omit<Cited, 'wording'>;

const SAG: Source = {
  sourceUrl: 'https://smartanalyticsglobal.com/global-humanoid-robot-shipments-q3-2026-agibot-ubtech-unitree/',
  sourceTitle: 'SAG: Global Humanoid Robot Shipments Surge 347% YoY in Q3 2026 (Smart Analytics Global, 8 Nov 2026)',
  sourceType: 'reported',
};
const PI0_PAPER: Source = {
  sourceUrl: 'https://arxiv.org/html/2410.24164v1',
  sourceTitle: 'π0: A Vision-Language-Action Flow Model for General Robot Control (arXiv 2410.24164v1)',
  sourceType: 'primary',
};
const PI0_ABSTRACT: Source = {
  sourceUrl: 'https://arxiv.org/abs/2410.24164',
  sourceTitle: 'π0 on arXiv, 2410.24164 (abstract page)',
  sourceType: 'primary',
};
const GR00T_2: Source = {
  sourceUrl: 'https://research.nvidia.com/labs/gear/gr00t-2/',
  sourceTitle: 'GR00T 2: Scaling robot foundation models for generalization, dexterity, and adaptation (NVIDIA GEAR, November 2026)',
  sourceType: 'primary',
};
const GR00T_2_POST: Source = {
  sourceUrl: 'https://x.com/DrJimFan/status/2120186651741655428',
  sourceTitle: 'Jim Fan (NVIDIA) on X, 10 Nov 2026',
  sourceType: 'primary',
};
const GEMINI_1_5: Source = {
  sourceUrl: 'https://deepmind.google/discover/blog/gemini-robotics-15-brings-ai-agents-into-the-physical-world/',
  sourceTitle: 'Gemini Robotics 1.5 brings AI agents into the physical world (Google DeepMind, 25 Sep 2025)',
  sourceType: 'primary',
};
const GEMINI_2: Source = {
  sourceUrl: 'https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/',
  sourceTitle: 'Gemini Robotics 2 brings whole body intelligence to robots (Google DeepMind, 30 Jul 2026)',
  sourceType: 'primary',
};
const GEMINI_2_5: Source = {
  sourceUrl: 'https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/',
  sourceTitle: 'Gemini Robotics 2.5 accelerates real-world general dexterity (Google DeepMind, 10 Nov 2026)',
  sourceType: 'primary',
};
const SUPERMIMIC_PAGE: Source = {
  sourceUrl: 'https://supermimic.github.io',
  sourceTitle: 'SuperMimic project page',
  sourceType: 'primary',
};
const SUPERMIMIC_PAPER: Source = {
  sourceUrl: 'https://arxiv.org/abs/2610.28480',
  sourceTitle: 'SuperMimic: Scaling Humanoid Whole-Body Control with One Differentiable World Model (arXiv 2610.28480)',
  sourceType: 'primary',
};
const SONIC_PAPER: Source = {
  sourceUrl: 'https://arxiv.org/abs/2511.07820',
  sourceTitle: 'SONIC: Supersizing Motion Tracking for Natural Humanoid Whole-Body Control (arXiv 2511.07820)',
  sourceType: 'primary',
};
const ROBOLAB: Source = {
  sourceUrl: 'https://research.nvidia.com/labs/srl/projects/robolab/leaderboard.html',
  sourceTitle: 'RoboLab Leaderboard, RoboLab-120 (NVIDIA Seattle Robotics Lab), read 14 Nov 2026',
  sourceType: 'primary',
};
const AMP1_PAPER: Source = {
  sourceUrl: 'https://arxiv.org/abs/2611.09892',
  sourceTitle: 'On Agentic Manipulation Policies (arXiv 2611.09892)',
  sourceType: 'primary',
};
const AMP1_PROJECT: Source = {
  sourceUrl: 'https://apple-aiml-research.github.io/ml-amp/',
  sourceTitle: 'On Agentic Manipulation Policies (Apple, project page)',
  sourceType: 'primary',
};
const AMP1_PROJECT_WORDING =
  "Gemini 4 Argon, official leaderboard entry over 3,000 episodes (85.6% over the paper's 1,200); 82.8% with Claude Opus 5.5, against 74.8% for Astranomy";
const CRUNCHBASE: Source = {
  sourceUrl: 'https://news.crunchbase.com/venture/q3-2026-us-china-robotics-startup-funding-jumps-physical-ai-push',
  sourceTitle: 'Crunchbase Data Shows Q3 Robotics Startup Funding Jumps 185% As US And China Lead Physical AI Push (Crunchbase News, 27 Oct 2026)',
  sourceType: 'reported',
};
const ALPHABET_Q1_2025: Source = {
  sourceUrl: 'https://blog.google/inside-google/message-ceo/alphabet-earnings-q1-2025/',
  sourceTitle: 'Q1 2025 earnings call: CEO’s remarks (Alphabet, 24 Apr 2025)',
  sourceType: 'primary',
};
const ALPHABET_Q1_2026: Source = {
  sourceUrl: 'https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q1-2026/',
  sourceTitle: 'Q1 2026 earnings call: Remarks from our CEO (Alphabet, 29 Apr 2026)',
  sourceType: 'primary',
};
const WAYMO_FREEWAYS: Source = {
  sourceUrl: 'https://techcrunch.com/2026/11/17/waymo-suspends-freeway-rides-nationwide-after-california-dmv-order/',
  sourceTitle: 'Waymo and California DMV statements to TechCrunch, 17 November 2026',
  sourceType: 'reported',
};
const UKRINFORM: Source = {
  sourceUrl: 'https://www.ukrinform.net/rubric-ato/4182313-ground-robotic-systems-complete-record-31398-logistics-and-evacuation-missions-in-october.html',
  sourceTitle: 'Ground robotic systems complete record 31,398 logistics and evacuation missions in October (Ukrinform, citing the Ministry of Defense, 7 Nov 2026)',
  sourceType: 'reported',
};
const INTUITIVE_Q3: Source = {
  sourceUrl: 'https://globenewswire.com/news-release/2026/10/20/3384942/7637/en/intuitive-announces-third-quarter-earnings.html',
  sourceTitle: 'Intuitive Announces Third Quarter Earnings (GlobeNewswire, 20 Oct 2026)',
  sourceType: 'primary',
};
const GXO: Source = {
  sourceUrl: 'https://gxo.com/news_article/gxo-apptronik-expand-humanoid-robotics-partnership/',
  sourceTitle: 'GXO and Apptronik Expand Partnership to Scale Humanoid Deployment (GXO, 12 Nov 2026)',
  sourceType: 'primary',
};
const CENTCOM: Source = {
  sourceUrl: 'https://www.war.gov/News/Releases/Release/Article/4641098/drpm-uxs-deliver-over-25000-autonomous-and-counter-unmanned-systems-to-centcom/',
  sourceTitle: 'DRPM-UxS Deliver Over 25,000 Autonomous and Counter-Unmanned Systems to CENTCOM AOR (US Department of War, 4 Nov 2026)',
  sourceType: 'primary',
};
const KODIAK_DTL: Source = {
  sourceUrl: 'https://kodiak.ai/news/deal-marks-first-ever-binding-commitment-by-a-long',
  sourceTitle: 'Kodiak AI and DTL Transport Reach Historic Agreement To Deploy 75 Driverless Trucks As Part of Commercial Driver-As-A-Service Rollout (Kodiak AI, 28 Oct 2026)',
  sourceType: 'primary',
};
const TESLA_Q3_2026: Source = {
  sourceUrl: 'https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q3-2026-Update.pdf',
  sourceTitle: 'Tesla Q3 2026 Update (21 Oct 2026)',
  sourceType: 'primary',
};
const TESLA_Q4_2025: Source = {
  sourceUrl: 'https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q4-2025-Update.pdf',
  sourceTitle: 'Tesla Q4 2025 Update (28 Jan 2026)',
  sourceType: 'primary',
};
const ISO_13482: Source = {
  sourceUrl: 'https://www.iso.org/standard/83498.html',
  sourceTitle: 'ISO 13482 Robotics: Safety requirements for service robots, edition 2 (ISO catalogue)',
  sourceType: 'primary',
};
const MOFCOM_2026_58: Source = {
  sourceUrl: 'https://www.mofcom.gov.cn/zwgk/zcfb/art/2026/art_91466027f465467985942a639a9485f4.html',
  sourceTitle: '商务部、海关总署公告2026年第58号 (MOFCOM and General Administration of Customs, 9 Nov 2026)',
  sourceType: 'primary',
};
const MOFCOM_2025_INDEX: Source = {
  sourceUrl: 'https://www.mofcom.gov.cn/zcfb/blgg/gg/2025/index.html',
  sourceTitle: 'MOFCOM announcements, 2025 (index of titles)',
  sourceType: 'primary',
};
const NHTSA_RQ26006: Source = {
  sourceUrl: 'https://static.nhtsa.gov/odi/inv/2026/INOA-RQ26006-19477.pdf',
  sourceTitle: 'ODI Resume, Investigation RQ26006: Effectiveness of recall remedy for Waymo AVs passing stopped school buses (NHTSA, 6 Nov 2026)',
  sourceType: 'primary',
};
const PROCLAMATION_11077: Source = {
  sourceUrl: 'https://www.federalregister.gov/documents/2026/11/02/2026-22385/adjusting-imports-of-robotics-industrial-machinery-and-their-parts-and-components-into-the-united',
  sourceTitle: 'Proclamation 11077 of October 28, 2026: Adjusting Imports of Robotics, Industrial Machinery, and Their Parts and Components (91 FR 69199)',
  sourceType: 'primary',
};
const AGILITY_LISTING: Source = {
  sourceUrl: 'https://investors.agilityrobotics.com/news-releases/news-release-details/agility-becomes-first-us-publicly-listed-pure-play-humanoid',
  sourceTitle: 'Agility Becomes First U.S. Publicly Listed Pure-Play Humanoid Robotics Company, Begins Trading Today on Nasdaq as AGLT (Agility, 5 Nov 2026)',
  sourceType: 'primary',
};
const ADCOCK_PATH: Source = {
  sourceUrl: 'https://x.com/adcock_brett/status/1885070495185592359',
  sourceTitle: 'Brett Adcock (Figure) on X, 30 Jan 2025',
  sourceType: 'primary',
};
const ADCOCK_1000: Source = {
  sourceUrl: 'https://x.com/adcock_brett/status/2080319785402052619',
  sourceTitle: 'Brett Adcock (Figure) on X, 23 Jul 2026',
  sourceType: 'primary',
};
const ONEX_FACTORY: Source = {
  sourceUrl: 'https://www.1x.tech/discover/neo-factory',
  sourceTitle: 'NEO Factory: Building Your NEO (1X, 30 Apr 2026)',
  sourceType: 'primary',
};
const ONEX_DISCOVER: Source = {
  sourceUrl: 'https://www.1x.tech/discover',
  sourceTitle: '1X Discover, the company’s news index, read 14 Nov 2026',
  sourceType: 'primary',
};
const UBTECH_TARGET: Source = {
  sourceUrl: 'https://www.roboticstomorrow.com/story/2025/11/ubtech-humanoid-robot-walker-s2-begins-mass-production-and-delivery-with-orders-exceeding-800-million-yuan/25810/',
  sourceTitle: 'UBTECH Humanoid Robot Walker S2 Begins Mass Production and Delivery (UBTECH release republished by RoboticsTomorrow, 17 Nov 2025)',
  sourceType: 'reported',
};
const UBTECH_2025_RESULTS: Source = {
  sourceUrl: 'https://www.hkexnews.hk/listedco/listconews/sehk/2026/0331/2026033102607.pdf',
  sourceTitle: 'UBTECH Robotics annual results announcement for 2025 (HKEX, 31 Mar 2026)',
  sourceType: 'primary',
};
const XPENG_IRON: Source = {
  sourceUrl: 'https://www.xpeng.com/news/01a080371029a057bc8e8a02a2c6012b',
  sourceTitle: 'XPENG IRON Humanoid Robot Now Walks Off the Production Line (XPeng, 8 Sep 2026)',
  sourceType: 'primary',
};
const SERVE_Q3: Source = {
  sourceUrl: 'https://globenewswire.com/news-release/2026/11/05/3397043/0/en/serve-robotics-announces-third-quarter-2026-results.html',
  sourceTitle: 'Serve Robotics Announces Third Quarter 2026 Results (GlobeNewswire, 5 Nov 2026)',
  sourceType: 'primary',
};
const AURORA_Q3: Source = {
  sourceUrl: 'https://ir.aurora.tech/_assets/_b43b1c20802e72db7dcf51238ac7febe/aurora/db/956/10062/shareholder_letter/26Q3_Shareholder_Letter.pdf',
  sourceTitle: 'Aurora Third Quarter 2026 Shareholder Letter (28 Oct 2026)',
  sourceType: 'primary',
};
const MAY_MOBILITY: Source = {
  sourceUrl: 'https://maymobility.com/en/news/may-mobility-plans-to-bring-autonomous-volkswagen-id-buzz-vehicles-to-global-robotaxi-platforms',
  sourceTitle: 'May Mobility Plans to Bring Autonomous Volkswagen ID. Buzz Vehicles to Global Robotaxi Platforms (May Mobility, 12 Nov 2026)',
  sourceType: 'primary',
};
const TEXAS_TRACKER: Source = {
  sourceUrl: 'https://texasavtracker.com/',
  sourceTitle: 'Texas Autonomous Vehicle Fleet Tracker, reading the TxDMV Automated Vehicle Registry, read 14 Nov 2026',
  sourceType: 'reported',
};
const AGIBOT_20000: Source = {
  sourceUrl: 'https://x.com/AGIBOTofficial/status/2103079050826948753',
  sourceTitle: 'AGIBOT on X, 24 Sep 2026',
  sourceType: 'primary',
};

const SAG_WORDING =
  'global humanoid robot shipments surged 347% year over year (YoY) to 16,500 units in Q3 2026';
const GR00T_2_MIX_WORDING =
  'GR00T 2 is pretrained on one mixture of three kinds of data: 402,730 hours of egocentric video of people at work, 10,184 hours of demonstrations with a handheld UMI gripper across 2,897 tasks, and 23,500 hours of robot teleoperation.';
const PI0_MIX_WORDING =
  'Our pre-training mixture consists of 10,000 hours of dexterous manipulation data from 7 different robot configurations and 68 tasks, in addition to large amounts of previously collected robot manipulation data from OXE';
const GR00T_2_DATE: Cited = {
  ...GR00T_2_POST,
  wording: '16:07 · 10 Nov 2026',
};
const PI0_DATE: Cited = { ...PI0_ABSTRACT, wording: 'Submitted on 31 Oct 2024 (v1)' };
const SONIC_TRAINING_WORDING = 'SONIC trained 7 days on 128 GPUs.';
const INTUITIVE_WORDING =
  'The Company grew its da Vinci surgical system installed base to 12,094 systems as of September 30, 2026, an increase of 12% compared with 10,763 as of September 30, 2025.';
const CRUNCHBASE_WORDING =
  'All told, global venture funding to robotics startups totaled $9.9 billion in Q3, more than double the $4.3 billion invested in Q3 2025, per Crunchbase data';

export const TRAJECTORIES: readonly Trajectory[] = [
  {
    id: 'humanoid-shipments',
    kind: 'series',
    title: 'Humanoids shipped per quarter, worldwide',
    unit: 'humanoids per quarter',
    measuredBy: 'Smart Analytics Global, an analyst firm',
    caveat: "An analyst estimate whose earlier end is implied by SAG's growth figure, not stated",
    earlier: {
      basis: 'computed',
      date: '2025-09-30',
      period: 'Q3 2025',
      label: "Implied by SAG's 347% growth",
      computation: {
        kind: 'implied-by-growth',
        later: { label: 'Q3 2026 shipments', value: 16_500, ...SAG, wording: SAG_WORDING },
        growthPercent: { label: 'Growth year over year', value: 347, ...SAG, wording: SAG_WORDING },
      },
    },
    later: {
      basis: 'stated',
      date: '2026-09-30',
      period: 'Q3 2026',
      label: 'SAG estimate',
      value: 16_500,
      ...SAG,
      wording: SAG_WORDING,
    },
  },
  {
    id: 'pretraining-hours',
    kind: 'comparison',
    title: 'Recording hours reported by two model makers',
    unit: 'hours',
    measuredBy: "The model makers' own paper and project page",
    caveat: "π0 also used public robot datasets of unstated duration. GR00T 2 includes human video and handheld gripper recordings.",
    earlier: {
      basis: 'stated',
      date: '2024-10-31',
      period: 'π0, October 2024',
      label: 'In-house robot demonstrations',
      value: 10_000,
      ...PI0_PAPER,
      wording: PI0_MIX_WORDING,
      dateSource: PI0_DATE,
    },
    later: {
      basis: 'computed',
      date: '2026-11-10',
      period: 'GR00T 2, November 2026',
      label: 'Three recording sources combined',
      computation: {
        kind: 'sum',
        parts: [
          { label: 'Egocentric human video', value: 402_730, ...GR00T_2, wording: GR00T_2_MIX_WORDING },
          { label: 'Handheld UMI gripper demonstrations', value: 10_184, ...GR00T_2, wording: GR00T_2_MIX_WORDING },
          { label: 'Robot teleoperation', value: 23_500, ...GR00T_2, wording: GR00T_2_MIX_WORDING },
        ],
      },
      dateSource: GR00T_2_DATE,
    },
  },
  {
    id: 'robot-share-of-pretraining',
    kind: 'comparison',
    title: 'Share of recording hours collected on robots',
    unit: 'percent of hours',
    measuredBy: "Computed from the model makers' stated hours",
    caveat: "π0 also inherited a model trained on web data. In both studies the trainer can sample some recordings more often than others.",
    reading: { href: '/data-hardware/data-bottleneck/#how-often-does-training-use-robot-data', label: 'How often did training use robot data?' },
    earlier: {
      basis: 'computed',
      date: '2024-10-31',
      period: 'π0, October 2024',
      label: 'All its action recordings',
      computation: {
        kind: 'robot-share',
        parts: [
          { label: 'π0 robot demonstrations', hours: 10_000, robot: true, ...PI0_PAPER, wording: PI0_MIX_WORDING },
          {
            label: 'OXE, DROID and Bridge robot datasets',
            hours: null,
            robot: true,
            ...PI0_PAPER,
            wording: 'previously collected robot manipulation data from OXE',
          },
        ],
      },
      dateSource: PI0_DATE,
    },
    later: {
      basis: 'computed',
      date: '2026-11-10',
      period: 'GR00T 2, November 2026',
      label: 'Teleoperation within the full recording collection',
      computation: {
        kind: 'robot-share',
        parts: [
          { label: 'Egocentric human video', hours: 402_730, robot: false, ...GR00T_2, wording: GR00T_2_MIX_WORDING },
          { label: 'Handheld UMI gripper demonstrations', hours: 10_184, robot: false, ...GR00T_2, wording: GR00T_2_MIX_WORDING },
          { label: 'Robot teleoperation', hours: 23_500, robot: true, ...GR00T_2, wording: GR00T_2_MIX_WORDING },
        ],
      },
      dateSource: GR00T_2_DATE,
    },
  },
  {
    id: 'gemini-robotics-release-gap',
    kind: 'series',
    title: 'Days between Gemini Robotics releases',
    unit: 'days',
    measuredBy: "Google DeepMind's own post dates",
    caveat: 'Two intervals between three announcements, not a trend line',
    earlier: {
      basis: 'computed',
      date: '2026-07-30',
      period: 'Gemini Robotics 1.5 to 2',
      label: 'Gemini Robotics 1.5 to 2',
      computation: {
        kind: 'days-between',
        from: { label: 'Gemini Robotics 1.5 post', date: '2025-09-25', ...GEMINI_1_5, wording: 'September 25, 2025 Models Gemini Robotics 1.5 brings AI agents into the physical world' },
        to: { label: 'Gemini Robotics 2 post', date: '2026-07-30', ...GEMINI_2, wording: 'July 30, 2026 Models Gemini Robotics 2 brings whole body intelligence to robots' },
      },
    },
    later: {
      basis: 'computed',
      date: '2026-11-10',
      period: 'Gemini Robotics 2 to 2.5',
      label: 'Gemini Robotics 2 to 2.5',
      computation: {
        kind: 'days-between',
        from: { label: 'Gemini Robotics 2 post', date: '2026-07-30', ...GEMINI_2, wording: 'July 30, 2026 Models Gemini Robotics 2 brings whole body intelligence to robots' },
        to: { label: 'Gemini Robotics 2.5 post', date: '2026-11-10', ...GEMINI_2_5, wording: 'November 10, 2026 Models Gemini Robotics 2.5 accelerates real-world general dexterity' },
      },
    },
  },
  {
    id: 'humanoid-control-gpu-hours',
    kind: 'comparison',
    title: 'Training compute for two motion controllers',
    unit: 'GPU-hours',
    measuredBy: 'The SuperMimic paper and project page',
    caveat: "SONIC ran to completion on 128 L40 GPUs. SuperMimic timed how long one H100 took to exceed SONIC's return.",
    earlier: {
      basis: 'computed',
      date: '2025-11-11',
      period: 'SONIC, November 2025',
      label: 'SONIC, 7 days on 128 GPUs',
      computation: {
        kind: 'gpu-hours',
        gpus: { label: 'GPUs', value: 128, ...SUPERMIMIC_PAGE, wording: SONIC_TRAINING_WORDING },
        days: { label: 'Days of training', value: 7, ...SUPERMIMIC_PAGE, wording: SONIC_TRAINING_WORDING },
      },
      dateSource: { ...SONIC_PAPER, wording: 'Submitted on 11 Nov 2025 (v1)' },
    },
    later: {
      basis: 'stated',
      date: '2026-10-20',
      period: 'SuperMimic, October 2026',
      label: 'SuperMimic, 3 hours on one GPU',
      value: 3,
      ...SUPERMIMIC_PAPER,
      wording:
        'In 3 hours on a single GPU, SuperMimic surpasses the return of a state-of-the-art motion tracker baseline trained for 7 days on 128 GPUs.',
    },
    ratio: {
      text: "more than 1000x fewer GPU-hours, in the paper's words",
      ...SUPERMIMIC_PAPER,
      wording: 'It reduces GPU-hours by more than $1000\\times$',
    },
  },
  {
    id: 'robolab-120-success',
    kind: 'comparison',
    title: 'Success on RoboLab-120, in simulation',
    unit: 'percent success',
    measuredBy: "NVIDIA's RoboLab-120 leaderboard, read 14 November 2026",
    caveat: 'Both scores come from the 2026 leaderboard for the same 120 simulated tasks. The dates identify the model papers.',
    simulation: true,
    earlier: {
      basis: 'stated',
      date: '2024-10-31',
      period: 'π0 paper, October 2024',
      label: 'π0',
      value: 5.0,
      episodes: { successes: 60, total: 1_200 },
      ...ROBOLAB,
      wording: '16 π0 VLA 60 / 1200 10 eps/task 5.0 %',
      dateSource: PI0_DATE,
    },
    alongside: [
      {
        basis: 'stated',
        date: '2026-11-14',
        period: 'Leaderboard, 14 November 2026',
        label: 'Best non-agentic policy (Lakeside)',
        value: 51.0,
        episodes: { successes: 1_531, total: 3_000 },
        ...ROBOLAB,
        wording:
          'Approach: Agentic Non-Agentic | 1 AMP1 Agentic LM | 2 SenseNova-RoboRSI Agentic LM | 3 Lakeside LWM 1531 / 3000 25 eps/task 51.0 %',
      },
    ],
    later: {
      basis: 'stated',
      date: '2026-11-06',
      period: 'AMP1 paper, November 2026',
      label: "Apple's harness on Gemini 4 Argon",
      value: 86.0,
      episodes: { successes: 2_579, total: 3_000 },
      ...ROBOLAB,
      wording: '1 AMP1 Agentic LM 2579 / 3000 25 eps/task 86.0 %',
      dateSource: { ...AMP1_PAPER, wording: 'Submitted on 6 Nov 2026' },
      note: {
        text: 'Dated by the paper; the leaderboard entry was submitted on 15 October 2026',
        ...ROBOLAB,
        wording: 'AMP1 Submission Submitted Oct 15, 2026 Frontier model agent as zero-shot manipulation policy',
      },
    },
    note: {
      text: "Apple names Gemini 4 Argon as the model in this entry; the paper's 85.6% is over its own 1,200 episodes",
      ...AMP1_PROJECT,
      wording: AMP1_PROJECT_WORDING,
    },
  },
  {
    id: 'robotics-venture-funding',
    kind: 'series',
    title: 'Venture funding to robotics startups per quarter',
    unit: 'USD billions per quarter',
    measuredBy: 'Crunchbase data, reported by Crunchbase News',
    caveat: "Crunchbase's own definition of a robotics startup, worldwide",
    earlier: {
      basis: 'stated',
      date: '2025-09-30',
      period: 'Q3 2025',
      label: 'Q3 2025',
      value: 4.3,
      ...CRUNCHBASE,
      wording: CRUNCHBASE_WORDING,
    },
    later: {
      basis: 'stated',
      date: '2026-09-30',
      period: 'Q3 2026',
      label: 'Q3 2026',
      value: 9.9,
      ...CRUNCHBASE,
      wording: CRUNCHBASE_WORDING,
    },
  },
  {
    id: 'waymo-weekly-rides',
    kind: 'comparison',
    title: 'Waymo rides per week',
    unit: 'rides per week',
    measuredBy: "Alphabet's CEO on its earnings calls",
    caveat: 'The 2025 figure counts paid passenger trips and the 2026 figure fully autonomous rides',
    earlier: {
      basis: 'stated',
      date: '2025-04-24',
      period: 'April 2025',
      label: 'Paid passenger trips',
      value: 250_000,
      qualifier: 'more than',
      ...ALPHABET_Q1_2025,
      wording: 'Waymo is now safely serving over a quarter of a million paid passenger trips each week.',
    },
    later: {
      basis: 'stated',
      date: '2026-04-29',
      period: 'April 2026',
      label: 'Fully autonomous rides',
      value: 500_000,
      qualifier: 'more than',
      ...ALPHABET_Q1_2026,
      wording: 'Waymo also surpassed 500,000 fully autonomous rides per week, doubling in less than a year.',
    },
    note: {
      text: 'On 17 November 2026, Waymo said its ride-hailing service was providing more than 500,000 trips a week on surface streets',
      ...WAYMO_FREEWAYS,
      wording: 'serving over half a million trips each week',
    },
  },
  {
    id: 'ukraine-ground-robot-missions',
    kind: 'series',
    title: 'Ukrainian ground robot missions per month',
    unit: 'missions per month',
    measuredBy: "Ukraine's Ministry of Defense, reported by Ukrinform",
    caveat: 'The figure counts logistics and evacuation missions, not robots or strike missions',
    earlier: {
      basis: 'stated',
      date: '2026-01-31',
      period: 'January 2026',
      label: 'January 2026',
      value: 7_511,
      ...UKRINFORM,
      wording: 'the number of ground drone missions has increased every month since the beginning of the year: January: 7,511',
    },
    later: {
      basis: 'stated',
      date: '2026-10-31',
      period: 'October 2026',
      label: 'October 2026, a record',
      value: 31_398,
      ...UKRINFORM,
      wording:
        "In October 2026, units of Ukraine's Defense Forces carried out a record 31,398 logistics and evacuation missions using ground robotic systems",
    },
  },
  {
    id: 'da-vinci-installed-base',
    kind: 'series',
    title: 'Intuitive da Vinci systems installed',
    unit: 'systems installed',
    measuredBy: "Intuitive's third quarter 2026 release",
    caveat: 'Surgeons operate every system, so the count says nothing about autonomy',
    earlier: {
      basis: 'stated',
      date: '2025-09-30',
      period: '30 September 2025',
      label: 'Installed base',
      value: 10_763,
      ...INTUITIVE_Q3,
      wording: INTUITIVE_WORDING,
    },
    later: {
      basis: 'stated',
      date: '2026-09-30',
      period: '30 September 2026',
      label: 'Installed base',
      value: 12_094,
      ...INTUITIVE_Q3,
      wording: INTUITIVE_WORDING,
    },
  },
];

export const DEVELOPMENTS: readonly Development[] = [
  {
    id: 'fofo-training-data-order',
    date: '2026-12-04',
    area: 'money',
    what: 'FOFO announced a $1 million first order for robot training data from Advance JV Group.',
    means: 'Its subsidiary HF Helios is due to deliver the data in December batches. Payment depends on the buyer accepting them',
    doesNotMean: 'The $3 million ceiling includes up to $2 million in possible later orders. The release gives no count of accepted hours',
    sourceUrl: 'https://www.prnewswire.com/news-releases/fofo-enters-embodied-ai-and-robotics-market-with-up-to-us3-0-million-robot-training-data-agreement-302957906.html',
    sourceTitle: 'Robot training data agreement and first order (Hang Feng Technology Innovation, 4 Dec 2026)',
    sourceType: 'primary',
    wording: 'subject to acceptance of each batch',
    reading: { href: '/data-hardware/data-market/#what-an-accepted-hour-costs', label: 'How to price an accepted hour of data' },
  },
  {
    id: 'avr-intec-finishing',
    date: '2026-12-04',
    area: 'deployments',
    what: 'AV&R and INTEC Robotics announced a combined surface-finishing business.',
    means: 'The companies reported more than 2,600 machines installed or in production across 25 countries',
    doesNotMean: 'A count of machines operating on a given shift would need activity records',
    sourceUrl: 'https://avr-global.com/wp-content/uploads/2026/12/Press-release-AVR-Intec-New-Platform-FINAL-1.pdf',
    sourceTitle: 'AV&R and INTEC Robotics, company announcement (4 Dec 2026)',
    sourceType: 'primary',
    wording: 'more than 2,600 machines installed or in production across 25 countries',
    reading: { href: '/data-hardware/industrial-deployment/#how-many-machines-ran-this-shift', label: 'Count the machines active on a shift' },
  },
  {
    id: 'loopengine-failed-attempts',
    date: '2026-12-03',
    area: 'models',
    what: 'LoopEngine used both finished and failed attempts to train robot arms again.',
    means: 'A PiPER policy trained to nest dolls finished 4 of 20 attempts at unfamiliar placements before the update and 13 of 20 afterward',
    doesNotMean: 'A second model trained on four tasks still finished zero of the 20 nesting attempts at those placements',
    sourceUrl: 'https://arxiv.org/html/2612.06147v1#A4.T11',
    sourceTitle: 'LoopEngine, PiPER trials, table 11 (Jia and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'Each result of a task is measured with 20 trials.',
    reading: { href: '/manipulation/rl-finetuning/#what-can-a-failed-attempt-teach', label: 'Work out the signal from one missed grasp' },
  },
  {
    id: 'bleckmann-order-cubbies',
    date: '2026-12-03',
    area: 'deployments',
    what: 'Kardex described how a picking arm at Bleckmann passes each item to the bin for its order.',
    means: 'The arm places the item on a carrier and a gantry takes it to the assigned bin',
    doesNotMean: 'Bleckmann reported a peak of 350 items picked per hour. Completed orders over a full shift require a separate count',
    sourceUrl: 'https://www.kardex.com/en/company/news/bleckmann-and-kardex-take-the-next-step-in-automated-fulfilment-with-carouselai',
    sourceTitle: 'CarouselAI installation at Bergen op Zoom (Kardex, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'the robot picks the item and places it onto a carrier',
    alsoCited: [{
      sourceUrl: 'https://www.bleckmann.com/press/bleckmann-carrousel-ai-robotic-picking',
      sourceTitle: 'Early picking results at Bergen op Zoom (Bleckmann, 17 Nov 2026)',
      sourceType: 'primary',
      wording: 'up to 350 units per hour',
    }],
    reading: { href: '/data-hardware/industrial-deployment/#where-does-a-warehouse-pick-end', label: 'Follow three picks into one order' },
  },
  {
    id: 'olivaw-seed',
    date: '2026-12-03',
    area: 'money',
    what: 'b2venture announced that it led a seed round for Olivaw, which connects robots from different makers to lifts and doors.',
    means: 'The investor reported paying deployments in European airports, hospitals and retail chains',
    doesNotMean: 'Olivaw labels the fleet map in its product preview as simulated. Actual trips and waiting times would need site records',
    sourceUrl: 'https://b2venture.vc/stories/why-we-invested-in-olivaw',
    sourceTitle: 'Why We Invested in Olivaw (b2venture, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'live, paying deployments at airports, hospitals and retail chains',
    alsoCited: [{
      sourceUrl: 'https://www.olivaw.ai/product',
      sourceTitle: 'Olivaw fleet map and product preview (accessed 4 Dec 2026)',
      sourceType: 'primary',
      wording: 'Simulated demo data',
    }],
    reading: { href: '/data-hardware/industrial-deployment/#did-both-robots-get-through-the-building', label: 'Check which trips made it through the building' },
  },
  {
    id: 'post-grasp-retrieval',
    date: '2026-12-03',
    area: 'models',
    what: 'Two methods retrieved an object in all ten physical scenes, with different effects on nearby objects.',
    means: 'Marker movement averaged 17.50 cm for one overhead view and 9.39 cm for selected views plus geometry',
    doesNotMean: 'The full system changed the model and its use of geometry as well as the camera views',
    sourceUrl: 'https://arxiv.org/html/2612.04919v1#S4.T2',
    sourceTitle: 'Post-Grasp Retrieval in Cluttered Scenes, physical trials, table II (Jeong and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'Metrics are computed over all executed trials, excluding planning failures',
    reading: { href: '/classical/active-perception-in-clutter/#which-way-out-moves-the-pile-less', label: 'Compare what moved around the gripper' },
  },
  {
    id: 'demoprior-one-video',
    date: '2026-12-03',
    area: 'models',
    what: 'DemoPrior used one video to guide a physical robot arm on three tasks held out of training.',
    means: 'With one human video per task the arm finished 19 of 30 attempts. With one robot video per task it finished 14 of 30',
    doesNotMean: 'Each task had ten attempts. First-attempt reliability on a new job remains an open question',
    sourceUrl: 'https://arxiv.org/html/2612.06043v1#A3.T5',
    sourceTitle: 'DemoPrior, physical trials by video source, table S5 (Liu and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'Successful UR5 episodes out of ten per task',
    reading: { href: '/frontier/zero-shot-and-one-shot/#one-video-three-held-out-tasks', label: 'Compare the four video sources' },
  },
  {
    id: 'crosswam-progress',
    date: '2026-12-03',
    area: 'models',
    what: 'CrossWAM measured how much of a whiteboard a physical robot cleaned and how often it finished.',
    means: 'With the lower camera on the unfamiliar Piper arm, four of ten boards were completely wiped. Average progress was 62.5 points out of 100',
    doesNotMean: 'Several different sets of partially cleaned boards could produce that average',
    sourceUrl: 'https://arxiv.org/html/2612.05268v1#S4.T2',
    sourceTitle: 'CrossWAM, physical tests and their scoring rule, table 2 (Li and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'success requires completing the whole task',
    reading: { href: '/data-hardware/scoring-task-progress/#recover-the-missing-trial', label: 'Recover the score of an unfinished run' },
  },
  {
    id: 'sagevla-stage-score',
    date: '2026-12-03',
    area: 'models',
    what: 'SageVLA-A2 reported how far it got on six unfamiliar tasks in simulation.',
    means: 'On the held-out WET-OP tasks the model finished 2.5% of attempts and earned 22.8 points of stage progress out of 100',
    doesNotMean: 'The two averages leave the score of any individual attempt unknown',
    sourceUrl: 'https://arxiv.org/html/2612.06090v1#S5.T5',
    sourceLabel: 'SageVLA-A2 results',
    sourceTitle: 'SageVLA-A2, WET-OP simulation results, table 5 (Ma and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'success rate and stage-wise progress score',
    alsoCited: [{
      sourceUrl: 'https://arxiv.org/html/2612.05836v1#S3.SS4',
      sourceLabel: 'WET-OP scoring rules',
      sourceTitle: 'WET-OP Bench, stage-wise scoring rules (Gao and colleagues, 3 Dec 2026)',
      sourceType: 'primary',
      wording: 'task-specific terminal conditions',
    }],
    reading: { href: '/data-hardware/scoring-task-progress/#when-almost-every-attempt-falls-short', label: 'Read the stage and finish scores' },
  },
  {
    id: 'gondor-stone-pilot',
    date: '2026-12-03',
    area: 'deployments',
    what: 'Gondor reported a stone-carving pilot in which a robot roughed out the work and masons finished it.',
    means: 'A report from the Ketton pilot puts the human carve-and-finish step at three hours, down from 15, after the robot removed material overnight',
    doesNotMean: 'Total elapsed time includes the overnight cut. Gondor described its dedicated factory as a future project',
    sourceUrl: 'https://www.soapbox.vc/feed/gondor-pre-seed',
    sourceTitle: 'Gondor and the Ketton pilot (Soapbox, 3 Dec 2026)',
    sourceType: 'reported',
    wording: 'the robots removing about 95% of the stone the night before',
    alsoCited: [{
      sourceUrl: 'https://x.com/ArkaSerezh/status/2128418493171110384',
      sourceTitle: 'Arka Serezh, Gondor founder, on X (3 Dec 2026)',
      sourceType: 'primary',
      wording: 'has raised $1.8M, led by Project A',
    }],
    reading: { href: '/data-hardware/industrial-deployment/#how-long-did-the-stone-part-take', label: 'Compare labor hours and elapsed time' },
  },
  {
    id: 'flexion-fuse',
    date: '2026-12-03',
    area: 'models',
    what: 'Flexion described how it trained new skills for its Reflect policy in simulation.',
    means: 'Flexion says 38% of skills started in the fourth quarter reached its training target within three engineering interventions',
    doesNotMean: 'Success on customer jobs requires a separate count of physical attempts',
    sourceUrl: 'https://flexion.ai/news/fuse-a-new-post-training-paradigm-for-robot-learning',
    sourceTitle: 'FUSE and Reflect v1.5 (Flexion, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'within three engineering interventions',
    reading: { href: '/rl-sim2real/sim2real-transfer/#testing-a-reconstructed-drawer', label: 'Compare simulated practice and physical attempts' },
  },
  {
    id: 'finest-contact',
    date: '2026-12-03',
    area: 'models',
    what: 'FINEST tested how a physical arm inserts tight-fitting parts when it can feel contact.',
    means: 'Across three tasks the arm finished 10 of 60 direct attempts without wrist feedback, 31 of 60 after learning exploratory motions, and 40 of 60 with exploration and feedback',
    doesNotMean: 'Wrist readings added nine finishes when the exploratory teaching strategy stayed fixed',
    sourceUrl: 'https://arxiv.org/html/2612.04960v1#S4.T5',
    sourceTitle: 'FINEST, real-robot insertion tests, table V (Zhang and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: '20 real-robot trials per task and configuration',
    reading: { href: '/frontier/dexterity/#what-helps-when-a-plug-catches', label: 'Compare the four insertion tests' },
  },
  {
    id: 'hugem-handovers',
    date: '2026-12-03',
    area: 'models',
    what: 'Choi and colleagues tested whether a physical humanoid used the requested hand to put an object in a basket.',
    means: 'With two instructions per setup, one policy reached the basket in all 24 conditions and followed every requested detail in 12',
    doesNotMean: 'Each condition allowed up to three tries with manual resets. First-attempt results were unavailable',
    sourceUrl: 'https://arxiv.org/html/2612.05026v1#S4.T6',
    sourceTitle: 'HuGEM, Table VI (Choi and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: '24 evaluations per policy. | πM2 achieves 100.0% TSR but only 50.0% IFR.',
  },
  {
    id: 'wait-failure-prediction',
    date: '2026-12-03',
    area: 'models',
    what: 'Shangguan and colleagues measured how early a monitor flagged failures in LIBERO simulations.',
    means: 'For π0.5, the first alarm averaged 13.1% of the way through the failures it caught, at a 10% false-alarm target',
    doesNotMean: 'Timing was measured on detected failures. Recovery after an alarm would require a physical test',
    sourceUrl: 'https://arxiv.org/html/2612.06308v1#S6.SS2',
    sourceTitle: 'Introspective Features for Failure Prediction, table 5 (Shangguan and colleagues, 3 Dec 2026)',
    sourceType: 'primary',
    wording: 'Normalized first-detection time in correctly detected failure episodes',
  },
  {
    id: 'serve-sidewalk-interventions',
    date: '2026-12-02',
    area: 'deployments',
    what: 'Serve Robotics reported fewer human interventions early in its sidewalk model rollout.',
    means: 'Serve reported a one-third drop in interventions overall and speeds up more than 50% in difficult, crowded environments',
    doesNotMean: 'Operator hours per route depend on the starting intervention rate and the length of each call',
    sourceUrl: 'https://ir.serverobotics.com/news-releases/news-release-details/serve-robotics-launches-shared-space-foundation-model-bringing',
    sourceTitle: 'Serve Robotics, Shared-Space Foundation Model rollout (2 Dec 2026)',
    sourceLabel: 'Company release',
    sourceType: 'primary',
    wording: 'Across the board, human interventions are down by a third',
    alsoCited: [{
      sourceUrl: 'https://x.com/ServeRobotics/status/2128152740488774077',
      sourceTitle: 'Serve Robotics on X (2 Dec 2026)',
      sourceLabel: 'Company post on X',
      sourceType: 'primary',
      wording: 'In difficult, crowded environments, speeds are up by over 50%',
    }],
    reading: { href: '/data-hardware/teleop-rigs/#interventions-on-a-sidewalk-route', label: 'Work out what a one-third drop can mean' },
  },
  {
    id: 'apple-picking-twin',
    date: '2026-12-02',
    area: 'models',
    what: 'Oregon State compared a simulated apple branch with pulls on a physical lab rig.',
    means: 'On held-out pulls, fitting the simulator cut force error from 7.86 to 1.52 newtons. Mean error in junction movement went from 4.2 to 5.0 millimeters',
    doesNotMean: 'The robot also picked on the rig. The learned policies still need a test on living trees',
    sourceUrl: 'https://arxiv.org/html/2612.03552v1#S8.T2',
    sourceTitle: 'Apple picking, held-out pulls and measurements, table II (Jain and colleagues, 2 Dec 2026)',
    sourceType: 'primary',
    wording: 'Comparison of simulated force and junction-position displacement to real pulls',
    reading: { href: '/rl-sim2real/testing-a-digital-twin/#compare-the-held-out-pulls', label: 'Compare force with branch movement' },
  },
  {
    id: 'robotzero-contact',
    date: '2026-12-02',
    area: 'models',
    what: 'RobotZero predicted what a camera would see and where contact would occur as a robot moved.',
    means: 'The authors evaluated video and contact predictions across robot bodies and used forecasts to rank previously recorded candidate actions',
    doesNotMean: 'A closed-loop test would let the arm act on the predictions and count completed tasks',
    sourceUrl: 'https://arxiv.org/abs/2612.03019',
    sourceTitle: 'RobotZero, action and contact forecasts (Wu and colleagues, 2 Dec 2026)',
    sourceType: 'primary',
    wording: 'offline rollout selection',
    reading: { href: '/frontier/dexterity/#can-a-robot-act-on-a-prediction-about-touch', label: 'Compare predictions with physical grasps' },
  },
  {
    id: 'emr-retargeting',
    date: '2026-12-02',
    area: 'models',
    what: 'Lu and colleagues measured how far a model foot crossed the floor after copying human motion.',
    means: 'Across three motion datasets, the largest crossing for their method was 1.4 mm',
    doesNotMean: 'Balance while tracking these poses still calls for a physical test',
    sourceUrl: 'https://arxiv.org/html/2612.03948v1',
    sourceTitle: 'EMR, appendix D.1 (Lu and colleagues, 2 Dec 2026)',
    sourceType: 'primary',
    wording: 'worst-case foot penetration across each split (Foot max)',
  },
  {
    id: 'lumibench-spotlight',
    date: '2026-12-01',
    area: 'models',
    what: 'A steady spotlight changed how often a robot could adjust a bottle.',
    means: 'With the same camera settings the arm finished 16 of 16 attempts in usual light, 14 of 16 under moderate dimming and 1 of 16 under the spotlight',
    doesNotMean: 'Blinking the spotlight changed its timing while the beam still fell on one place. Comparing it with globally blinking simulated light changes both conditions',
    sourceUrl: 'https://arxiv.org/html/2612.01180v1#S4.T3',
    sourceTitle: 'LumiBench, physical lighting trials, table III (Pang and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'Real-world successful trials out of 16 under controlled physical illumination.',
    reading: { href: '/classical/lighting-and-robot-vision/#what-did-the-spotlight-change', label: 'Compare the bottle, hammer and cube' },
  },
  {
    id: 'lira-bench-laptop',
    date: '2026-12-01',
    area: 'models',
    what: 'LiRA-Bench cast shadows from different directions while a robot tried to close a laptop.',
    means: 'The arm finished 22 of 30 attempts under the original light and 17 and 11 under the two changed settings',
    doesNotMean: 'The result describes one task on a physical PiPER arm. The larger hard-shadow loss on a spoon task came from simulation',
    sourceUrl: 'https://arxiv.org/html/2612.02179v1#S4.T3',
    sourceTitle: 'LiRA-Bench, PiPER hardware trials, table 3 (Sun and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'Each combination of task and lighting condition is evaluated over 30 trials.',
    reading: { href: '/classical/lighting-and-robot-vision/#did-the-simulator-predict-the-size-of-the-loss', label: 'Check which lighting failures carried over' },
  },
  {
    id: 'action-fields-dobot',
    date: '2026-12-01',
    area: 'models',
    what: 'An arm trained to place a ring transferred the task to a Dobot without any Dobot demonstrations.',
    means: 'The source arm placed the ring 37 times in 50 attempts. The Dobot placed it 31 times in 50 with calibration and a model of its body',
    doesNotMean: 'The Dobot finished 62% of its attempts. The 84% figure compares its 31 successes with the source arm’s 37',
    sourceUrl: 'https://arxiv.org/html/2612.01430v1#S4.T3',
    sourceTitle: 'Action Field Policy, physical arm transfer, table III (Zhong and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'The retained share quoted in the text is T/S',
    reading: { href: '/frontier/zero-shot-and-one-shot/#the-arm-can-be-new-while-the-task-is-familiar', label: 'Calculate the transfer result' },
  },
  {
    id: 'replay-reinforce-usb',
    date: '2026-12-01',
    area: 'models',
    what: 'A robot used one peg demonstration to learn a USB insertion.',
    means: 'Replaying the peg motion inserted the USB plug in 0 of 10 trials. After practicing on the real connector, the learned policy inserted it in 10 of 10',
    doesNotMean: 'The researchers supplied zero USB demonstrations. The robot had already practiced on the connector when the ten evaluation trials began',
    sourceUrl: 'https://arxiv.org/html/2612.02847v1#S6.T1',
    sourceTitle: 'Replay and Reinforce, physical insertion results, table I (Shen and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'Policy success rate over 10 real-world evaluation trials',
    reading: { href: '/frontier/zero-shot-and-one-shot/#how-much-practice-followed-the-demonstration', label: 'Count the demonstrations and the practice' },
  },
  {
    id: 'cast-cube-selection',
    date: '2026-12-01',
    area: 'models',
    what: 'Researchers used real cube stacks to choose which simulated examples would train a robot.',
    means: 'With the selected 600 examples the robot stacked cubes in 21 of 30 physical trials. A random 600 gave 8 of 30',
    doesNotMean: 'The 64 hardware replays helped choose the examples. The trained robot then took its own actions in the evaluation trials',
    sourceUrl: 'https://arxiv.org/html/2612.01738v1#S5.T4',
    sourceTitle: 'Validity Matters, hardware policy results, table IV (Wang and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'Each policy is evaluated over 100 trials in simulation and 30 trials in the real world',
    reading: { href: '/rl-sim2real/choosing-robot-training-data/#test-the-trained-policy', label: 'Compare the two sets of 600 examples' },
  },
  {
    id: 'robohome-scenes',
    date: '2026-12-01',
    area: 'models',
    what: 'RoboHome released code that turns floor plans into furnished robot simulations.',
    means: 'Its box-carrying program passed on 86% of test starts. After training on 50 accepted examples, the best policy finished 7 of 20 fresh attempts in simulation',
    doesNotMean: 'The code release includes five sample floor plans. A furnished scene also requires the separate furniture library',
    sourceUrl: 'https://github.com/Roboparty/RoboHome/blob/1e58741abbab8d3a298e3cbd9d9fc55a17217680/README.md#code',
    sourceTitle: 'RoboHome scene generator release and included data (RoboParty, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'We released the RoboHome scene generation code',
    alsoCited: [{
      sourceUrl: 'https://arxiv.org/html/2611.37700v1#S6.T6',
      sourceTitle: 'RoboHome, six tasks in simulation, table 6 (Zhang and colleagues, 27 Nov 2026)',
      sourceType: 'primary',
      wording: 'Data generation and policy success (20 trials) on six G1 tasks',
    }, {
      sourceUrl: 'https://x.com/henrycorld/status/2127434705981390936',
      sourceTitle: 'RoboHome announcement by project lead Haifeng Zhang (30 Nov 2026)',
      sourceType: 'primary',
      wording: 'Built on real residential floor plans',
    }],
    reading: { href: '/rl-sim2real/choosing-robot-training-data/#follow-a-box-through-a-simulated-home', label: 'Follow the box-carrying example' },
  },
  {
    id: 'fleet-assistance-coverage',
    date: '2026-12-01',
    area: 'models',
    what: 'Operators reached a smaller share of recorded needs as their simulated fleets grew.',
    means: 'With one arm an estimated 95.7% of needs reached human control. With nine arms the share was 15.6%',
    doesNotMean: 'The study used simulated T-block assembly. Sizing a customer support team requires physical shift records',
    sourceUrl: 'https://arxiv.org/html/2612.02316v1#S5.F7',
    sourceTitle: 'Fleet study, coverage and delays, figure 7 (Dincer and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'Coverage of 2663 needs',
    reading: { href: '/data-hardware/teleop-rigs/#which-robots-got-help', label: 'Compare which robots got help' },
  },
  {
    id: 'dexfaith-replay',
    date: '2026-12-01',
    area: 'models',
    what: 'DexFaith tested whether a simulated grasp followed the motion in its source video.',
    means: 'Of 224 clips, 96 replays passed against their own reconstruction. At the same 10 cm tolerance, 75 passed against the measured object path',
    doesNotMean: 'At a 3 cm position tolerance, six replays passed. These tests ran in simulation',
    sourceUrl: 'https://arxiv.org/html/2612.01407v1#S4.T2',
    sourceTitle: 'DexFaith, comparison on 224 clips, table 2 (Tian and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'Comparison with existing transfer methods on the confirmation set',
    reading: { href: '/rl-sim2real/testing-a-digital-twin/#did-the-simulated-object-follow-the-filmed-object', label: 'Compare the two object paths' },
  },
  {
    id: 'robosimready',
    date: '2026-12-01',
    area: 'models',
    what: 'RoboSimReady tested whether six coding agents could build simulations a robot could use.',
    means: 'The highest overall score was about 43 out of 100 across room, object and demonstration checks',
    doesNotMean: 'Success on a physical robot would need a separate room test',
    sourceUrl: 'https://arxiv.org/html/2612.00957v1#S5.T2',
    sourceTitle: 'RoboSimReady, readiness by asset and test, table 2 (Li and colleagues, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'highest composite score is 43 out of 100',
    reading: { href: '/rl-sim2real/sim2real-transfer/#testing-a-reconstructed-drawer', label: 'Test the reconstructed drawer' },
  },
  {
    id: 'sydekick-sym1',
    date: '2026-12-01',
    area: 'models',
    what: 'Sydekick Robotics demonstrated a simulation-trained policy inserting a real cable.',
    means: 'The team used physical cable and plug interactions to tune its simulator. Readers can compare a browser simulation with the robot footage',
    doesNotMean: 'The report gives no count of successful insertions across all hardware attempts',
    sourceUrl: 'https://sydekickrobotics.com/blog/training-robots-for-the-factory-floor#cable-title',
    sourceTitle: 'SYM-1 cable insertion and physical demonstration (Robert Lee, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'tunes the physics to match the real cable and insertion from a small amount of real interaction data',
    alsoCited: [{
      sourceUrl: 'https://x.com/roblee_rl/status/2127762241986707579',
      sourceTitle: 'Robert Lee on training and zero-shot transfer (1 Dec 2026)',
      sourceType: 'primary',
      wording: 'transfer zero-shot to the real robot',
    }],
    reading: { href: '/rl-sim2real/testing-a-digital-twin/#where-did-the-real-cable-enter-training', label: 'Trace what came from the real cable' },
  },
  {
    id: 'sunrise-series-a',
    date: '2026-12-01',
    area: 'deployments',
    what: 'Sunrise Robotics says one of its factory robot cells handles more than 1,000 parts a day.',
    means: 'Its cells had run in customer production for 18 months when the company announced its $40 million Series A',
    doesNotMean: 'Uptime and cost per accepted part would require operating hours, stops and rejects',
    sourceUrl: 'https://www.heliad.com/highlights/sunrise-robotics-raises-40-million-series-a-led-by-atomico-to-put-intelligent-robots-to-work-on-factory-floors-across-europe',
    sourceTitle: 'Sunrise Robotics reports factory operations and Series A (company announcement via Heliad, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'a single cell handling more than 1,000 parts a day',
    alsoCited: [{
      sourceUrl: 'https://x.com/tomazstolfa/status/2127668000786403724',
      sourceTitle: 'Tomaž Štolfa, Sunrise Robotics cofounder, on X (1 Dec 2026)',
      sourceType: 'primary',
      wording: 'a $40 million Series A investment in Sunrise Robotics',
    }],
    reading: { href: '/data-hardware/industrial-deployment/#logistics-is-where-learned-systems-enter', label: 'Read the factory cell example' },
  },
  {
    id: 'robodojo-verified',
    date: '2026-12-01',
    area: 'models',
    what: 'RoboDojo updated its simulator and the rules for scoring tasks such as putting eggs in a holder.',
    means: 'With the updated simulator held fixed, changing the scorer lowered the mean for 12 leaderboard models from 23.75 to 23.61 points',
    doesNotMean: 'A change in performance on hardware would need a separate set of physical trials',
    sourceUrl: 'https://robodojo-benchmark.com/report/simulation-lessons',
    sourceTitle: 'Building More Reliable Robot Simulation and Evaluation (RoboDojo Team, 1 Dec 2026)',
    sourceType: 'primary',
    wording: 'held physics and assets fixed | across the 12 leaderboard models it moved from 23.75 to 23.61',
  },
  {
    id: 'simscale-generated-objects',
    date: '2026-11-30',
    area: 'models',
    what: 'SimScale turned one human demonstration in simulation per task into practice with many object shapes.',
    means: 'With 160 generated assets and 16,000 trajectories per task, policies scored above 96% on three physical tasks',
    doesNotMean: 'Handing over a mug earned half a point before the mug reached its hook. Only the pot task used a binary finish rule',
    sourceUrl: 'https://arxiv.org/html/2611.41502v1#S3.SS2.p3',
    sourceTitle: 'SimScale, training scale and physical scores (Dai and colleagues, 30 Nov 2026)',
    sourceType: 'primary',
    wording: 'a task score of more than 96% in all three tasks',
    alsoCited: [{
      sourceUrl: 'https://x.com/RogerDai1217/status/2128165123982344701',
      sourceTitle: 'Tianyuan Dai, SimScale author, on X (2 Dec 2026)',
      sourceType: 'primary',
      wording: 'Robot policies trained on SimScale data transfer zero-shot to diverse real-world objects.',
    }],
    reading: { href: '/data-hardware/scoring-task-progress/#did-the-mug-reach-the-hook', label: 'Check how the three tasks earned points' },
  },
  {
    id: 'twinscaler-digital-twins',
    date: '2026-11-30',
    area: 'models',
    what: 'TwinScaler used ten real demonstrations per task to build and test a simulated copy of the work.',
    means: 'In one comparison, training on 300 synthetic trajectories per task raised mean physical success from 38.13% to 77.19% across eight tasks and four conditions',
    doesNotMean: 'Transfer to another scene would require a new hardware test',
    sourceUrl: 'https://arxiv.org/html/2611.41005v1#S4.T3',
    sourceTitle: 'TwinScaler, physical and simulated results (Wang and colleagues, 30 Nov 2026)',
    sourceType: 'primary',
    wording: '300 trajectories per task',
    reading: { href: '/frontier/zero-shot-and-one-shot/#count-the-work-that-went-into-the-simulator', label: 'Count the original demonstrations' },
  },
  {
    id: 'embo-cortex',
    date: '2026-11-30',
    area: 'models',
    what: 'Embo showed Cortex controlling a humanoid through chores in its physical test environment.',
    means: 'Embo reports over 40 tasks and up to 700 completions per hour on certain tasks. Its throughput calculation includes time spent on failed attempts',
    doesNotMean: 'Long chores in unfamiliar homes would require a separate throughput measurement',
    sourceUrl: 'https://embo.com/cortex',
    sourceTitle: 'Introducing Cortex, capabilities and physical evaluation (Embo, 30 Nov 2026)',
    sourceType: 'primary',
    wording: 'including time spent on unsuccessful attempts',
    alsoCited: [{
      sourceUrl: 'https://x.com/danijar/status/2127454824325410938',
      sourceTitle: 'Danijar Hafner announcing Cortex on X (30 Nov 2026)',
      sourceType: 'primary',
      wording: 'our first model at @EmboAI',
    }],
  },
  {
    id: 'robotera-hangzhou',
    date: '2026-11-26',
    area: 'deployments',
    what: 'Robotera reported 45 humanoids at a China Post parcel-handling test in Hangzhou.',
    means: 'The supplier reports about 1,200 parcels per hour during selected test periods, up from 500 to 600 early in testing',
    doesNotMean: 'The active robot count and full-shift operating hours are needed for a per-robot or sustained rate',
    sourceUrl: 'https://www.prnewswire.com/news-releases/robotera-puts-45-humanoid-robots-into-large-scale-fleet-operations-at-china-post-302951216.html',
    sourceTitle: 'Robotera account of the Hangzhou Postal District Center test (26 Nov 2026)',
    sourceType: 'primary',
    wording: 'during specific testing periods',
  },
  {
    id: 'roboexpand-physical-training',
    date: '2026-11-26',
    area: 'models',
    what: 'RoboExpand used a recorded demonstration to make training examples for physical robots.',
    means: 'On four tasks, policies trained on 80 generated examples per task finished 29 of 40 physical trials, against 16 of 40 with raw simulator images and 30 of 40 with real examples',
    doesNotMean: 'Each task had ten trials per policy. The single recording seeded a process that generated many training examples',
    sourceUrl: 'https://arxiv.org/html/2611.36418v3#S4.T4',
    sourceTitle: 'RoboExpand, physical policy trials, table 4 (Luo and colleagues, submitted 26 Nov 2026, revised 3 Dec)',
    sourceType: 'primary',
    wording: '80 demonstrations per task',
    reading: { href: '/rl-sim2real/choosing-robot-training-data/#did-training-cover-the-new-lighting', label: 'Compare the lighting and background trials' },
  },
  {
    id: 'lute-retail-picking',
    date: '2026-11-25',
    area: 'models',
    what: 'Lute introduced a retail picking model and announced $20 million across its pre-seed and seed rounds.',
    means: 'The founders compared Lute-0 with π0.5 on an internal task suite and described remote human support at deployment sites',
    doesNotMean: 'Independent shift records would be needed to calculate site completion and intervention rates',
    sourceUrl: 'https://www.lute.one/news/seed/',
    sourceTitle: 'Lute-0 and its retail picking tests (Lute founders, 25 Nov 2026)',
    sourceType: 'primary',
    wording: 'suite of retail PnP tasks, internal eval',
    alsoCited: [{
      sourceUrl: 'https://x.com/pfbudzianowski/status/2125609202378821722',
      sourceTitle: 'Lute cofounder Paweł Budzianowski on the launch (25 Nov 2026)',
      sourceType: 'primary',
      wording: 'we have raised $20M in seed funding',
    }],
    reading: { href: '/data-hardware/teleop-rigs/#which-robots-got-help', label: 'Check what a remote-support figure counts' },
  },
  {
    id: 'inbolt-wrist-vision',
    date: '2026-11-24',
    area: 'deployments',
    what: 'Inbolt and Universal Robots announced wrist-camera guidance running on a Gen 7 robot controller.',
    means: 'The camera connects at the tool flange and the controller runs the vision software without an external industrial PC',
    doesNotMean: 'Accuracy and picks per hour on a particular bin still require a test on that bin',
    sourceUrl: 'https://www.universal-robots.com/news-and-media/news-center/universal-robots-and-inbolt-make-ai-powered-3d-vision-guidance-easier-to-deploy-and-scale-with-native-gen-7-robot-integration/',
    sourceTitle: 'Universal Robots and Inbolt, Gen 7 integration at SPS (24 Nov 2026)',
    sourceType: 'primary',
    wording: 'the Inbolt camera is directly connected to the robot at the tool flange',
    reading: { href: '/classical/active-perception-in-clutter/#what-can-the-next-view-reveal', label: 'Trace a view from the wrist camera' },
  },
  {
    id: 'waymo-freeway-pause',
    date: '2026-11-19',
    area: 'policy',
    what: 'Waymo filed a recall over closed freeway lanes after confirming a US freeway pause on 17 November.',
    means: 'The filing covered 4,488 potentially affected driving systems. Waymo restricted routes while it developed a final remedy',
    doesNotMean: 'The 4,488 vehicles are the recall population. How many entered closed lanes is a separate question',
    sourceUrl: 'https://static.nhtsa.gov/odi/rcl/2026/RCLRPT-26E086-1357.pdf',
    sourceTitle: 'Part 573 Safety Recall Report 26E086 (Waymo, 19 Nov 2026)',
    sourceType: 'primary',
    wording: 'Total number of potentially involved: 4,488 | Waymo is developing the final remedy for this recall.',
    alsoCited: [{
      ...WAYMO_FREEWAYS,
      wording: 'temporarily restricted freeway operations across our other operating markets',
    }],
  },
  {
    id: 'genesis-ai-series-a',
    date: '2026-11-17',
    area: 'money',
    what: 'Genesis AI raised $500 million to expand production and deployment of its Eno robot.',
    means: 'The Series A valued Genesis AI at $3.5 billion after the investment',
    doesNotMean: 'The financing announcement gives no count of Eno robots delivered',
    sourceUrl: 'https://www.prnewswire.com/news-releases/genesis-ai-raises-500m-series-a-at-3-5b-valuation-to-master-human-level-dexterity-in-general-purpose-robots-and-deploy-at-scale-302941249.html',
    sourceTitle: 'Genesis AI announces its Series A, 17 November 2026',
    sourceType: 'primary',
    wording: 'it has raised $500 million in Series A funding at a $3.5 billion post-money valuation | Deploying Eno',
  },
  {
    id: 'gxo-apptronik-letter-of-intent',
    date: '2026-11-12',
    area: 'deployments',
    what: 'GXO and Apptronik signed a letter of intent to expand Apollo humanoid trials.',
    means: 'Trials in live warehouse operations begin in 2027',
    doesNotMean: 'The ceiling of 1,000 depends on the parties meeting agreed performance measures',
    ...GXO,
    wording:
      'Beginning in 2027, the trials will validate the safety, security and technical requirements for scaled deployment | Subject to the success of the deployments and the ability to meet agreed performance, safety and operational KPIs, the companies intend to progress toward global rollout of up to 1,000 Apollo humanoid robots over the next four years',
  },
  {
    id: 'iso-13482-final-vote',
    date: '2026-11-11',
    area: 'policy',
    what: 'ISO 13482, the service robot safety standard, closed its final vote.',
    means: 'Edition 2 will replace ISO 13482:2014',
    doesNotMean: 'The subsequent publication stage can take up to seven weeks',
    ...ISO_13482,
    wording:
      '50.60 2026-11-11 Close of voting. Proof returned by secretariat | 60.00 2026-11-11 International Standard under publication | Final production steps (up to seven weeks). Will replace ISO 13482:2014',
  },
  {
    id: 'gemini-robotics-2-5',
    date: '2026-11-10',
    area: 'models',
    what: 'Google DeepMind released Gemini Robotics 2.5 to its robotics partners.',
    means: 'DeepMind reports 30% to 100% higher success than previous baselines',
    doesNotMean: 'The 96% came from a Mercedes-Benz proof of concept. Customer deployment is a separate milestone',
    ...GEMINI_2_5,
    wording:
      'Gemini Robotics 2.5 is rolling out to our robotics partners. | Compared to previous baselines, Gemini Robotics 2.5 achieves a 30% to 100% higher success rate depending on the type of task | During a real-world proof-of-concept on Mercedes-Benz production lines, our models helped Apptronik’s Apollo 2 humanoid pick and pack automotive parts with a 96% success rate.',
  },
  {
    id: 'mofcom-2026-58-pause',
    date: '2026-11-09',
    area: 'policy',
    what: 'China extended its pause on six October 2025 export controls to 10 January 2027.',
    means: 'Announcements Nos. 55 to 58, 61 and 62 stay suspended from 11 November',
    doesNotMean: 'The dated suspension applies to the six specified measures',
    ...MOFCOM_2026_58,
    sourceLabel: '2026 ministry announcement',
    wording:
      '经批准，自2026年11月11日起至2027年1月10日，商务部、海关总署公告2025年第55号、56号、57号、58号，及商务部公告2025年第61号、62号继续暂停实施。',
    alsoCited: [
      {
        ...MOFCOM_2025_INDEX,
        sourceLabel: '2025 notice index',
        wording:
          '商务部公告2025第62号 公布对稀土相关技术实施出口管制的决定 2025-10-09 | 商务部公告2025第61号 公布对境外相关稀土物项实施出口管制的决定 2025-10-09 | 商务部 海关总署公告2025年第58号 公布对锂电池和人造石墨负极材料相关物项实施出口管制的决定 2025-10-09 | 商务部 海关总署公告2025年第57号 公布对部分中重稀土相关物项实施出口管制的决定 2025-10-09 | 商务部 海关总署公告2025年第56号 公布对部分稀土设备和原辅料相关物项实施出口管制的决定 2025-10-09 | 商务部 海关总署公告2025年第55号 公布对超硬材料相关物项实施出口管制的决定 2025-10-09',
      },
    ],
  },
  {
    id: 'ukraine-ground-robot-record',
    date: '2026-11-07',
    area: 'deployments',
    what: "Ukraine's defense ministry reported a record 31,398 ground robot missions in October.",
    means: 'Logistics and evacuation runs, recorded in DELTA and verified by Brave1',
    doesNotMean: 'The total counts logistics and evacuation missions. A robot can carry out multiple missions',
    ...UKRINFORM,
    wording:
      "In October 2026, units of Ukraine's Defense Forces carried out a record 31,398 logistics and evacuation missions using ground robotic systems for the first time. | All ground robotic system missions are recorded in the DELTA combat system and verified by Brave1 specialists.",
  },
  {
    id: 'nhtsa-rq26006-waymo',
    date: '2026-11-06',
    area: 'policy',
    what: "NHTSA opened a recall query into whether Waymo's school bus recall remedy worked.",
    means: 'Most incidents in its earlier probe came after the November 2025 remedy',
    doesNotMean: 'The 2,895 vehicles are the listed investigation population. A defect finding or new recall would be a separate event',
    ...NHTSA_RQ26006,
    wording:
      'Date Opened: 11/06/2026 | Population: 2,895 | Of the total reported incidents identified during PE25013, a majority of the incidents occurred after the November 17, 2025 remedy date. ODI is opening this Recall Query (RQ) to assess the adequacy of the remedy for Recall 25E084',
  },
  {
    id: 'amp1-robolab-120',
    date: '2026-11-06',
    area: 'models',
    what: "In Apple's AMP1 harness, Gemini 4 Argon scored 85.6% on simulated RoboLab-120.",
    means: 'The authors also report 104 of 108 real-world trials succeeded zero-shot',
    doesNotMean: 'The paper and project give the authors’ own evaluation',
    ...AMP1_PAPER,
    wording:
      'We present AMP1, a reference harness that runs unchanged across single-arm, bimanual, and mobile manipulation. | On RoboLab-120, AMP1 reaches an 85.6\\% success rate zero-shot | The agent succeeds zero-shot in 104 of 108 real-world trials spanning twelve tasks and three robot instances',
    alsoCited: [{ ...AMP1_PROJECT, wording: AMP1_PROJECT_WORDING }],
  },
  {
    id: 'centcom-unmanned-systems',
    date: '2026-11-04',
    area: 'deployments',
    what: 'CENTCOM received over 25,000 unmanned and counter-drone systems this year.',
    means: 'About $782 million this year, including over 1,300 one-way attack drones',
    doesNotMean: 'More than 24,000 of the delivered items were counter-drone systems',
    ...CENTCOM,
    wording:
      'Through an investment of approximately $782 million this year, DRPM-UxS has fielded: Over 1,300 One-Way Attack (OWA) Unmanned Aerial Vehicles (UAVs) | More than 24,000 Counter-Unmanned Aerial Systems (C-UAS)',
  },
  {
    id: 'proclamation-11077',
    date: '2026-10-28',
    area: 'policy',
    what: 'Proclamation 11077 found robot and machinery imports threaten US security.',
    means: 'Commerce and USTR must report on trade talks within 180 days',
    doesNotMean: 'The proclamation left tariffs, quotas and fees open for a later decision',
    ...PROCLAMATION_11077,
    wording:
      'I determine that it is necessary and appropriate to enter into negotiations with trading partners to adjust imports of robotics, industrial machinery, and their components | The Secretary and the Trade Representative shall provide one of these updates within 180 days of the date of this proclamation. | I may consider alternative remedies in the future, including imposing or modifying tariffs, duties, quotas, and fees',
  },
  {
    id: 'kodiak-dtl-binding-deal',
    date: '2026-10-28',
    area: 'deployments',
    what: 'DTL Transport signed a binding deal to run the Kodiak Driver in 75 of its trucks.',
    means: 'Kodiak calls it the first binding commitment by a long-haul carrier',
    doesNotMean: 'The announcement left the start date open',
    ...KODIAK_DTL,
    wording:
      'Deal marks first-ever binding commitment by a long-haul trucking carrier to commercially operate driverless trucks within their own fleet | today announced a historic agreement with DTL Transport Inc., (“DTL”) a California long-haul freight company, to deploy the Kodiak Driver, Kodiak’s autonomous driving system, in 75 driverless trucks owned and operated by DTL.',
  },
];

export const DELIVERY_GAPS: readonly DeliveryGap[] = [
  {
    id: 'tesla-optimus',
    who: 'Tesla Optimus',
    unit: 'milestones',
    promised: {
      said: '2026-01-28',
      what: 'Unveil Gen 3 in Q1 2026 and start production before the end of 2026',
      value: null,
      countKind: 'milestone',
      ...TESLA_Q4_2025,
      wording:
        'In Q1 of this year, we plan to unveil the Gen 3 version of Optimus | Preparations are underway for the first production line, including supply chain readiness, with start of production planned before the end of 2026',
    },
    delivered: {
      asOf: '2026-10-21',
      what: 'Production began in Fremont; the update gives no unit count and does not mention a Gen 3 unveiling',
      value: null,
      countKind: 'produced',
      ...TESLA_Q3_2026,
      wording: 'Optimus production began in Fremont on our high-volume lines.',
    },
  },
  {
    id: 'figure-100000',
    who: 'Figure',
    unit: 'humanoid robots',
    promised: {
      said: '2025-01-30',
      what: 'Believes there is a path to 100,000 robots over four years with its two customers',
      value: 100_000,
      countKind: 'projected',
      ...ADCOCK_PATH,
      wording: 'Between both customers, we believe there is a path to 100,000 robots over the next four years',
    },
    delivered: {
      asOf: '2026-07-23',
      what: 'The 1,000th Figure 03 manufactured; Figure gives no count delivered to customers',
      value: 1_000,
      countKind: 'built',
      ...ADCOCK_1000,
      wording: 'Proud to share BotQ has manufactured our 1,000th humanoid robot for F.03',
    },
  },
  {
    id: '1x-neo',
    who: '1X NEO',
    unit: 'NEOs shipped to customers',
    promised: {
      said: '2026-04-30',
      what: 'First NEOs to ship to customers in 2026',
      value: null,
      countKind: 'milestone',
      ...ONEX_FACTORY,
      wording:
        'We promised the first NEOs would ship in 2026, and we’re keeping that promise. | package it up to ship to customers that paid good money for a life-changing experience',
    },
    delivered: {
      asOf: '2026-11-14',
      what: 'No customer delivery announced; the newest post in 1X’s news index is dated 9 July 2026',
      value: null,
      countKind: 'delivered',
      ...ONEX_DISCOVER,
      wording: "NEO’s Hands | An API to the Physical World | JUL 09 '26",
    },
  },
  {
    id: 'ubtech-walker-s2',
    who: 'UBTECH',
    unit: 'units',
    promised: {
      said: '2025-11-17',
      what: 'Deliver 500 Walker S2 robots within 2025',
      value: 500,
      countKind: 'target',
      ...UBTECH_TARGET,
      wording:
        'UBTECH Humanoid Robot Walker S2 Begins Mass Production and Delivery | This milestone moves the company toward its target of delivering 500 units within the year',
    },
    delivered: {
      asOf: '2025-12-31',
      what: '1,079 units sold in 2025 across all full-size humanoid products, against a target for Walker S2 deliveries alone; the filing puts Walker S2 delivery at the 1,000-unit level',
      value: 1_079,
      countKind: 'sold',
      ...UBTECH_2025_RESULTS,
      wording:
        'In 2025, full-size embodied intelligent humanoid robot products and services for all scenarios achieved revenue of approximately RMB820 million | and achieved sales volume of 1,079 units | The 1,000-unit-level small-scale mass production and delivery of the Walker S2 marks the maturity and stability of our manufacturing process.',
    },
  },
  {
    id: 'xpeng-iron',
    who: 'XPeng IRON',
    unit: 'milestones',
    promised: {
      said: '2026-09-08',
      what: 'Mass production by the end of 2026, with market launch and delivery in 2027',
      value: null,
      countKind: 'milestone',
      ...XPENG_IRON,
      wording:
        'XPENG robots are scheduled to enter mass production by the end of this year | Official market launch and delivery in China and overseas markets are planned for 2027.',
    },
    delivered: {
      asOf: '2026-09-08',
      what: 'Production lines in operation, with no unit count given',
      value: null,
      countKind: 'produced',
      ...XPENG_IRON,
      wording: 'today announced that its humanoid robot production lines into operation',
    },
  },
  {
    id: 'serve-robots',
    who: 'Serve Robotics',
    unit: 'robots',
    promised: {
      said: '2026-11-05',
      what: 'Has deployed more than 2,000 robots since 2021',
      value: 2_000,
      qualifier: 'more than',
      countKind: 'deployed (cumulative)',
      ...SERVE_Q3,
      wording: 'Since spinning off from Uber in 2021, Serve has deployed more than 2,000 robots across the U.S.',
    },
    delivered: {
      asOf: '2026-09-30',
      what: 'An average of 917 robots, outdoor and indoor, made deliveries each day in Q3 2026',
      value: 917,
      countKind: 'daily active',
      ...SERVE_Q3,
      wording:
        'Daily Active Robots (1) (3) 917 | The Company defines daily active robots as the average number of robots performing deliveries during the period. | The key metrics reported for the periods ended September 30, 2026 and June 30, 2026 are inclusive of the outdoor and indoor robot fleet.',
    },
  },
  {
    id: 'agility-digit-5',
    who: 'Agility Digit 5',
    unit: 'USD in committed multi-year Digit 5 orders',
    promised: {
      said: '2026-11-05',
      what: 'More than $300 million in committed multi-year orders for Digit 5, subject to contractual milestones, product features and specifications',
      value: 300_000_000,
      qualifier: 'more than',
      countKind: 'ordered (committed)',
      ...AGILITY_LISTING,
      wording:
        'The company has secured more than $300 million in committed multi-year orders for Digit® 5, its next-generation humanoid robot, subject to contractual milestones, product features and specifications.',
    },
    delivered: {
      asOf: '2026-11-05',
      what: 'Early customer access is expected in the first half of 2027, with general availability targeted for the end of 2027',
      value: null,
      countKind: 'delivered',
      ...AGILITY_LISTING,
      wording: 'Early customer access is expected to begin in the first half of 2027, with general availability targeted for the end of 2027.',
    },
  },
  {
    id: 'gxo-apptronik-apollo',
    who: 'GXO and Apptronik',
    unit: 'Apollo humanoid robots over four years (conditional LOI)',
    promised: {
      said: '2026-11-12',
      what: 'Up to 1,000 Apollo robots over four years, if agreed KPIs are met',
      value: 1_000,
      qualifier: 'up to',
      countKind: 'target',
      ...GXO,
      wording:
        'today announced that it has signed a Letter of Intent (LOI) with AI-powered robotics company | Subject to the success of the deployments and the ability to meet agreed performance, safety and operational KPIs, the companies intend to progress toward global rollout of up to 1,000 Apollo humanoid robots over the next four years',
    },
    delivered: {
      asOf: '2026-11-12',
      what: 'Trials begin in 2027, with initial deployment in North America in late 2027',
      value: null,
      countKind: 'in service',
      ...GXO,
      wording:
        'Beginning in 2027, the trials will validate the safety, security and technical requirements for scaled deployment | with initial deployment in North America in late 2027',
    },
  },
  {
    id: 'charger-aurora-trucks',
    who: 'Charger Logistics and Aurora',
    unit: 'Aurora Driver-powered trucks (non-binding MOU)',
    promised: {
      said: '2026-10-28',
      what: 'Intends to own and operate 500 Aurora Driver-powered trucks, under a non-binding MOU',
      value: 500,
      countKind: 'ordered (non-binding)',
      ...AURORA_Q3,
      wording:
        'Statements in this investor letter about Charger Logistics’ intent to own and operate 500 Aurora Driver-powered trucks reflect current plans and discussions, as reflected in the non-binding MOU',
    },
    delivered: {
      asOf: '2026-10-28',
      what: 'Truck delivery is expected in 2027 and 2028',
      value: null,
      countKind: 'delivered',
      ...AURORA_Q3,
      wording: 'With truck delivery expected in 2027 and 2028',
    },
  },
  {
    id: 'may-mobility-id-buzz',
    who: 'May Mobility',
    unit: 'autonomous ID. Buzz vehicles',
    promised: {
      said: '2026-11-12',
      what: 'More than 10,000 autonomous ID. Buzz vehicles deployed through 2031',
      value: 10_000,
      qualifier: 'more than',
      countKind: 'target',
      ...MAY_MOBILITY,
      wording: 'May Mobility targets deployment of more than 10,000 autonomous ID. Buzz vehicles through 2031.',
    },
    delivered: {
      asOf: '2026-11-12',
      what: 'First production vehicles are targeted for delivery in 2028',
      value: null,
      countKind: 'delivered',
      ...MAY_MOBILITY,
      wording: 'with the first production vehicles targeted for delivery in 2028',
    },
  },
  {
    id: 'tesla-robotaxi-texas',
    who: 'Tesla Robotaxi in Texas',
    unit: 'Tesla Robotaxi vehicles registered in Texas',
    promised: {
      said: '2026-11-14',
      what: '1,303 Tesla vehicles in the Texas automated vehicle registry',
      value: 1_303,
      countKind: 'registered',
      ...TEXAS_TRACKER,
      wording: 'Tesla Robotaxi Tesla Model Y and Cybercab 1,303 Registered in Texas | Source: TxDMV Automated Vehicle Registry',
    },
    delivered: {
      asOf: '2026-09-30',
      what: 'Tesla gives no fleet size or ride count, only nearly two million cumulative unsupervised miles',
      value: null,
      countKind: 'in service',
      ...TESLA_Q3_2026,
      wording: 'We reached nearly two million cumulative unsupervised miles for our Robotaxi service as of the end of the quarter.',
    },
  },
  {
    id: 'agibot-20000',
    who: 'AgiBot',
    unit: 'robots produced (cumulative)',
    promised: {
      said: '2026-09-24',
      what: 'Its 20,000th robot rolled off the production line',
      value: 20_000,
      countKind: 'produced',
      ...AGIBOT_20000,
      wording: 'AGIBOT’s 20,000th robot officially rolled off the production line.',
    },
    delivered: {
      asOf: '2026-09-24',
      what: 'The post gives no count of robots sold or in service',
      value: null,
      countKind: 'in service',
      ...AGIBOT_20000,
      wording:
        'From 15,000 to 20,000 units, AGIBOT continues to scale production while expanding the deployment of humanoid robots across real-world scenarios.',
    },
  },
  {
    id: 'gr00t-2-weights',
    who: 'NVIDIA GR00T 2',
    unit: 'release of weights and code',
    promised: {
      said: '2026-11-10',
      what: 'Model weights and X-Adapt recipes in December',
      value: null,
      countKind: 'milestone',
      ...GR00T_2_POST,
      wording: 'We are releasing not only the model weights and X-Adapt recipes (coming December)',
    },
    delivered: {
      asOf: '2026-12-01',
      what: 'NVIDIA still described early access as forthcoming',
      value: null,
      countKind: 'milestone',
      sourceUrl: 'https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries',
      sourceTitle: 'NVIDIA Open Models Advance Frontier for Enterprises and Industries (1 Dec 2026)',
      sourceType: 'primary',
      wording: 'NVIDIA GR00T 2 early access is coming soon.',
    },
  },
];
