/**
 * Primary sources added in December 2026 for the guide to collaborative
 * robots. Same schema and author-field policy as data/citations.ts: every
 * entry was opened and checked against the page it names.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "Cobots were invented by Northwestern University professors J. Edward Colgate and Michael
  // Peshkin in 1996"; "a passive and safe method for allowing a computer to create a constraint
  // surface for a human user (and optionally a payload) to follow".
  {
    id: 'northwestern-cobots-1996',
    title: 'Cobots: Robots for collaboration with people',
    authors: ['Michael Peshkin'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'Northwestern University',
    url: 'https://peshkin.mech.northwestern.edu/cobot/',
    type: 'docs',
  },
  // "The terms 'collaborative robot' and 'collaborative operation' will not be found in the revised
  // ISO 10218"; "only the actual use of the robot can be designed, tested, and confirmed as a
  // collaborative application."
  {
    id: 'a3-iso-10218-faq',
    title: 'Updated ISO 10218: Answers to Frequently Asked Questions (FAQs)',
    authors: ['Association for Advancing Automation'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'automate.org',
    url: 'https://www.automate.org/robotics/blogs/updated-iso-10218-faq',
    type: 'docs',
  },
  // Prints the contact formula with 75,000 N/m for the hand. "Fmax = 140 N" gives "0.13 m/s for the UR
  // robot and 0.16 m/s for the KUKA robot in case of clamping. If there is no clamping, the permissible
  // force becomes 280 N", which gives 0.26 and 0.32 m/s. It counts the hand as immovable in both cases,
  // "with the human hand being still". "the impact forces can vary by more than 100 percent
  // within the robot workspace". 934 measurements on a UR10e and a KUKA LBR iiwa in Prague.
  {
    id: 'svarny-collision-force-map-2021',
    title: '3D Collision-Force-Map for Safe Human-Robot Collaboration',
    authors: ['Petr Svarny', 'Jakub Rozlivek', 'Lukas Rustler', 'Matej Hoffmann'],
    year: 2021,
    accessedOn: '2026-12-26',
    venue: 'ICRA',
    arxiv: '2009.01036',
    url: 'https://arxiv.org/abs/2009.01036',
    type: 'paper',
  },
  // "equation (2) should not be used to estimate dynamic contact forces with the human hand". The
  // specification sets "thresholds for safe contact forces or pressures". Table I has "No model in TS"
  // for a constrained, quasi-static contact.
  // Robot mass as M/2 + load, hand 0.6 kg, 75 N/mm. Table II, hand, 280 N limit: UR10e 316 and 230 N
  // at 0.28 m/s, Franka 289 and 228 at 0.40, KUKA iiwa 368 and 279 at 0.36, TM5 427 and 292 at 0.28.
  // "the time required to adjust a system is around 5.22 h". One author held shares in Franka Emika.
  {
    id: 'kirschner-ts15066-2022',
    title: 'ISO/TS 15066: How Different Interpretations Affect Risk Assessment',
    authors: ['Robin Jeanne Kirschner', 'Nico Mansfeld', 'Saeed Abdolshah', 'Sami Haddadin'],
    year: 2022,
    accessedOn: '2026-12-26',
    venue: 'arXiv preprint',
    arxiv: '2203.02706',
    url: 'https://arxiv.org/abs/2203.02706',
    type: 'paper',
  },
  // Table 1 reprints the ISO/TS 15066 limits: hands and fingers 140 N, 75 N/mm and 0.6 kg; chest 140 N;
  // back and shoulders 210 N.
  {
    id: 'ghanbarzadeh-variable-impedance-2023',
    title: 'Safe Physical Human-Robot Interaction through Variable Impedance Control based on ISO/TS 15066',
    authors: ['Armin Ghanbarzadeh', 'Esmaeil Najafi'],
    year: 2023,
    accessedOn: '2026-12-27',
    venue: 'arXiv preprint',
    arxiv: '2311.13814',
    url: 'https://arxiv.org/abs/2311.13814',
    type: 'paper',
  },
  // Table II, share of the unshielded trajectory covered over 30 simulated trials: stop zone 6.8%,
  // 0.25 m/s cap 38.5%, dynamic separation monitoring 59.2%, the authors' shield 92.6% with a blunt
  // tool and 92.5% with a sharp one. On the real arm, 93.7% against 55.9%.
  // "even light-weight robots with sharp contacts can inflict injuries at 0.25 m/s".
  {
    id: 'thumm-sara-shield-2024',
    title: 'A General Safety Framework for Autonomous Manipulation in Human Environments',
    authors: ['Jakob Thumm', 'Julian Balletshofer', 'Leonardo Maglanoc', 'Luis Muschal', 'Matthias Althoff'],
    year: 2024,
    accessedOn: '2026-12-26',
    venue: 'arXiv preprint',
    arxiv: '2412.10180',
    url: 'https://arxiv.org/abs/2412.10180',
    type: 'paper',
  },
  // 12.5 kg, 1,300 mm, ±0.05 mm, 4 m/s, moving mass 25.8 kg, "26 configurable safety functions",
  // "EN ISO 13849-1 (PLd Category 3)".
  {
    id: 'ur10e-datasheet-2026',
    title: 'UR10e Technical specification',
    authors: ['Universal Robots'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Universal Robots datasheet, updated December 2026',
    url: 'https://www.universal-robots.com/manuals/latest/en/datasheets/ur10e/',
    type: 'docs',
  },
  // 20 kg, or 25 kg "with boundary conditions according to the manual", 1,750 mm, ±0.1 mm, moving
  // mass 48.2 kg.
  {
    id: 'ur20-datasheet-2026',
    title: 'UR20 Technical specification',
    authors: ['Universal Robots'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Universal Robots datasheet, updated December 2026',
    url: 'https://www.universal-robots.com/manuals/latest/en/datasheets/ur20/',
    type: 'docs',
  },
  // "New collaborative robot (cobot) installations reached 66,000 units, representing 11% of all
  // industrial robot installations"; growth of 7% "was below that of the industrial robot market".
  {
    id: 'ifr-presidents-report-2026',
    title: 'President’s Report by Jane Heffner',
    authors: ['Jane Heffner'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'International Federation of Robotics',
    url: 'https://ifr.org/ifr-press-releases/news/presidents-report-by-jane-heffner-3-2026',
    type: 'press',
  },
  // "Cobots are used in many setups where a direct human-robot interaction is not required"; "low volume
  // high mix production. This can include welding, machine tending, bin picking and end of line
  // palletizing"; "currently not applicable e.g. for processes that require high payloads and high speeds".
  {
    id: 'ifr-cobots-2024',
    title: 'Collaborative Robots: How Robots Work alongside Humans',
    authors: ['International Federation of Robotics'],
    year: 2024,
    accessedOn: '2026-12-27',
    venue: 'International Federation of Robotics',
    url: 'https://ifr.org/ifr-press-releases/news/how-robots-work-alongside-humans',
    type: 'press',
  },
  // "shipments of cobots increasing 14.5% to approximately 57,000 units and market revenue growing by
  // 10.5%, from around $1.1 billion to more than $1.2 billion"; China "54.7% in 2025".
  {
    id: 'interact-cobots-2026',
    title: 'Strong 17.3% growth forecast for collaborative robot shipments from 2025-30',
    authors: ['Theresa Haworth'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Interact Analysis',
    url: 'https://interactanalysis.com/strong-growth-forecast-collaborative-robot-shipments/',
    type: 'press',
  },
  // "Through September, North American companies ordered 4,605 collaborative robots valued at
  // approximately $178 million, representing 15.9% of total robot units and 9.4% of order value."
  // Cobots were 43.8% of life sciences orders and 36.9% of semiconductor and electronics orders.
  // Third quarter: "North American companies ordered 10,989 robots valued at $723.5 million"; "Orders
  // increased 24.8% in units". Dated 28 October 2026.
  {
    id: 'a3-orders-q3-2026',
    title: 'North American Robot Orders Increase 24.8% in Third Quarter of 2026',
    authors: ['Association for Advancing Automation'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'automate.org',
    url: 'https://www.automate.org/robotics/news/north-american-robot-orders-increase-24-8-in-third-quarter-of-2026',
    type: 'press',
  },
  // "Since introducing the world's first commercially viable cobot in 2008, Teradyne Robotics has sold
  // over 110,000 cobots worldwide". The segment also sells Mobile Industrial Robots vehicles; its 2025
  // revenue was $308.3 million, against $364.8 million in 2024.
  {
    id: 'teradyne-10k-2025',
    title: 'Form 10-K for the fiscal year ended December 31, 2025',
    authors: ['Teradyne'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'US Securities and Exchange Commission',
    url: 'https://www.sec.gov/Archives/edgar/data/97210/000119312526059002/ter-20251231.htm',
    type: 'docs',
  },
  // Revenue RMB492.2 million, of which six-axis cobots 61.4%; education settings RMB166.6 million.
  {
    id: 'dobot-annual-report-2025',
    title: 'Annual Report 2025',
    authors: ['Shenzhen Dobot Corp'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Hong Kong Exchange filing',
    url: 'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0330/2026033001834.pdf',
    type: 'docs',
  },
  // E Series 3,651 sold in 2025 at an average RMB54,841, S Series 1,110 at RMB55,831; 2,854 and 310 in
  // 2024. Total revenue RMB386.9 million, RMB286.8 million of it from cobots.
  {
    id: 'huayan-annual-report-2025',
    title: '2025 Annual Report',
    authors: ['Guangdong Huayan Robotics'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Hong Kong Exchange filing',
    url: 'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0427/2026042703294.pdf',
    type: 'docs',
  },
  // In Korean. Robot arms produced, own plant and outsourced: 433 in 2025, 1,646 in 2024. Sales of
  // 32,978 million won in 2025.
  {
    id: 'doosan-robotics-annual-report-2025',
    title: 'Annual business report, 11th fiscal year (2025)',
    authors: ['Doosan Robotics'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Korea Exchange KIND filing',
    url: 'https://kind.krx.co.kr/external/2026/03/18/002234/20260318010436/11011.htm',
    type: 'docs',
  },
  // "$31,960 excl. VAT & shipping"; 10 kg, 1,300 mm, ±0.03 mm.
  {
    id: 'rbtx-dobot-cr10a-2026',
    title: 'Dobot CR10A Cobot',
    authors: ['RBTX'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'RBTX Marketplace product page',
    url: 'https://rbtx.com/en-US/components/robots/dobot-cr10a-6dof-1300mm-10kg',
    type: 'docs',
  },
  // 10 kg, 1,249 mm, ±0.05 mm, 39 kg; Collaborative Mode 1,000 mm/s, High Speed Mode 2,000 mm/s.
  {
    id: 'fanuc-crx-10ia-2026',
    title: 'CRX-10iA Cobot',
    authors: ['FANUC America'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'FANUC America product page',
    url: 'https://www.fanucamerica.com/products/robot/crx-10ia',
    type: 'docs',
  },
  // 12 kg, 1,441 mm, ±0.02 mm, 145 kg; joint speeds from 240 to 720 degrees a second.
  {
    id: 'fanuc-m-10id-12-2026',
    title: 'M-10iD/12 Small Payload Robot',
    authors: ['FANUC America'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'FANUC America product page',
    url: 'https://www.fanucamerica.com/products/robot/m-10id-12',
    type: 'docs',
  },
  // "$72,121.47 - $74,203.47", "Factory stock"; 20 kg, 1,750 mm, ±0.1 mm.
  {
    id: 'automation-distribution-ur20-2026',
    title: 'Universal Robots UR20 Collaborative Robot Arm',
    authors: ['Automation Distribution'],
    year: 'n.d.',
    accessedOn: '2026-12-27',
    venue: 'Automation Distribution product page',
    url: 'https://automationdistribution.com/universal-robots-ur20-collaborative-robot/',
    type: 'docs',
  },
  // Lists the UR3e, UR7e, UR12e and UR16e, and neither the UR5e nor the UR10e.
  {
    id: 'ur-e-series-2026',
    title: 'e-Series Robots',
    authors: ['Universal Robots'],
    year: 'n.d.',
    accessedOn: '2026-12-27',
    venue: 'Universal Robots product page',
    url: 'https://www.universal-robots.com/products/e-series/',
    type: 'docs',
  },
  // "$51,433.73 USD".
  {
    id: 'vention-crx-10ia-2026',
    title: 'FANUC CRX-10iA Collaborative Robot Arm',
    authors: ['Vention'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'Vention parts library',
    url: 'https://vention.com/parts/fanuc-crx-10ia-collaborative-robot-arm-1923',
    type: 'docs',
  },
  // "$63,500.00 USD"; 25 kg, 1,500 mm, 0.1 mm; the kit includes the controller and pendant.
  {
    id: 'vention-doosan-h2515-2026',
    title: 'Doosan H2515 Collaborative Robot',
    authors: ['Vention'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'Vention parts library',
    url: 'https://vention.com/parts/doosan-h2515-collaborative-robot-1931',
    type: 'docs',
  },
  // "Starting at $39,900"; 18 kg, 1.3 m, ±0.025 mm.
  {
    id: 'standard-bots-core-2026',
    title: 'Core',
    authors: ['Standard Bots'],
    year: 'n.d.',
    accessedOn: '2026-12-26',
    venue: 'Standard Bots product page',
    url: 'https://standardbots.com/products/core',
    type: 'docs',
  },
  // 324 models against 149 criteria, graded by GPT-5.1. Table 9, against an expert on three papers: accuracy
  // 0.966, F1 0.762, and a false-negative rate of 22.6% on met criteria, so the scores are "a cautious,
  // lower-bound estimate". Table 13: 0.052 of the models meet at least one criterion of I3, human-robot
  // interaction and collaboration.
  {
    id: 'kube-industrial-foundation-models-2026',
    title: 'Robotic Foundation Models for Industrial Control: A Comprehensive Survey and Readiness Assessment Framework',
    authors: ['David Kube', 'Simon Hadwiger', 'Tobias Meisen'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'arXiv preprint',
    arxiv: '2603.06749',
    url: 'https://arxiv.org/abs/2603.06749',
    type: 'paper',
  },
  // "The AI Trainer allows human operators to guide UR robots through tasks in a leader-follower
  // setup while automatically capturing high-quality multimodal data"; "Developed in collaboration
  // with Scale AI".
  {
    id: 'ur-ai-trainer-2026',
    title: 'Universal Robots and Scale AI launch imitation learning system to accelerate AI model training, bridging the ‘lab-to-factory’ gap',
    authors: ['Universal Robots'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Universal Robots',
    url: 'https://www.universal-robots.com/news-and-media/news-center/universal-robots-scale-ai-launch-imitation-learning-system-accelerate-ai-training-lab-to-factory/',
    type: 'press',
  },
];
