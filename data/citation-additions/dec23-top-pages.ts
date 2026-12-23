/**
 * Sources added in the December 2026 check of the most-read guides. Same
 * schema and author-field policy as data/citations.ts: every entry was
 * opened and checked against the page it names.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "On RoboDojo-RC Tier 1, GPT-6.2 Astra scored 66% through Inspect Robots and 97% through Codex,
  // averaged over 120 real-world attempts each." Posted November 22, 2026.
  {
    id: 'robocurve-codex-2026', title: 'Why is Astra better on Codex for robotics?',
    authors: ['Drew Nguyen'], year: 2026, venue: 'Robocurve blog',
    url: 'https://robocurve.org/blog/codex-vs-inspect-robots/', type: 'blog',
  },
  // README: "tests coding agents on 1,156 robot tasks in 35 suites with 47 robots"; "check the setup:
  // replay a reference solution (no key, no GPU)". MIT license.
  {
    id: 'embodied-first-exam-repo', title: 'Embodied First Exam',
    authors: ['MLL Lab'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/mll-lab-nu/embodied-first-exam', type: 'docs',
  },
  // README: "run any policy (LLM agent, VLA) against any compatible embodiment (a real arm or humanoid,
  // or a simulator)". MIT license; early development.
  {
    id: 'inspect-robots-repo', title: 'Inspect Robots',
    authors: ['Robocurve'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/robocurve/inspect-robots', type: 'docs',
  },
  // Abstract page and Section 4 read: at matched collection effort glove policies averaged 86% against 55%
  // for teleoperation over five tasks, 20 trials each; at equal episode counts teleoperation won on all four
  // tasks tested.
  {
    id: 'gas-action-synthesis-2026',
    title: 'Generative Action Synthesis: Inferring Robot Actions from Kinematic Demonstrations',
    authors: ['Elvis Hsieh', 'Wen-Han Hsieh', 'Zu Wang', 'Jiahe Pan', 'André Gonçalves Gomes', 'Xiaowen Qiu', 'Preston Culbertson', 'Zhenjia Xu'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.17334',
    url: 'https://arxiv.org/abs/2612.17334', type: 'paper',
  },
  // Listed at $27.49 on 23 December 2026. The GELLO parts list prices the same motor at $23.90.
  {
    id: 'robotis-xl330-2026', title: 'DYNAMIXEL XL330-M288-T',
    authors: ['ROBOTIS'], year: 2026, venue: 'ROBOTIS US store', accessedOn: '2026-12-23',
    url: 'https://www.robotis.us/dynamixel-xl330-m288-t/', type: 'docs',
  },
  // "Approved inventory as of November 2026": 101,300+ approved hours, 5,500+ contributors, 7+ countries;
  // US$2.40 per hour under a non-exclusive commercial license.
  {
    id: 'human-motion-data-catalog-2026', title: 'Human Motion Data: Egocentric video for robotics and physical AI',
    authors: ['Human Motion Data'], year: 2026, venue: 'Company catalog', accessedOn: '2026-12-23',
    url: 'https://humanmotiondata.com/', type: 'docs',
  },
  // Dataset card: "30,120 hours of RGB + IMU from 24,333 contributors", CC BY 4.0, 84% trade or business work.
  {
    id: 'hubego-card-2026', title: 'HubEgo-100K dataset card',
    authors: ['HubLabs'], year: 2026, venue: 'Hugging Face', accessedOn: '2026-12-23',
    url: 'https://huggingface.co/datasets/HubLabs/HubEgo-100K', type: 'docs',
  },
  // Dataset card: "5,025 recorded hours from 44 physical robots at five collection sites"; "research and
  // development use only, no commercial resale, and no redistribution of the dataset, derivative datasets,
  // or derivative models".
  {
    id: 'airoa-moma-5k-card-2026', title: 'AIRoA MoMa 5k dataset card',
    authors: ['AI Robot Association'], year: 2026, venue: 'Hugging Face', accessedOn: '2026-12-23',
    url: 'https://huggingface.co/datasets/airoa-org/airoa-moma-5k', type: 'docs',
  },
  // Fortune, 10 November 2026: "recorded more than 1 million hours of first-person video in the platform's
  // first month in beta".
  {
    id: 'memories-upload-launch-2026',
    title: 'Exclusive: In the race for robot training data, ex-Meta researchers’ startup turns to gig workers with cameras',
    authors: ['Wen Shao'], year: 2026, venue: 'Fortune',
    url: 'https://fortune.com/2026/11/10/exclusive-in-the-race-for-robot-training-data-ex-meta-researchers-startup-turns-to-gig-workers-with-cameras/', type: 'press',
  },
  // Job board page: San Carlos, "$28 – $36 per hour", published 10 December 2026.
  {
    id: 'onex-operator-posting-2026', title: 'Operator — Data Collection (Swing Shift)',
    authors: ['1X'], year: 2026, venue: '1X job board', accessedOn: '2026-12-23',
    url: 'https://jobs.ashbyhq.com/1x/84efa580-016a-431c-aaa3-1a744bdef6d7', type: 'docs',
  },
  // Home page, Gen Human Data section: "Total Data Volume 116k+ h" for the first product group and
  // "59.5k+ h" for the second.
  {
    id: 'genrobot-data-volume-2026', title: 'Genrobot-AI Platform',
    authors: ['GenRobot'], year: 2026, venue: 'Company site', accessedOn: '2026-12-23',
    url: 'https://www.genrobot.ai/', type: 'docs',
  },
  // National standards platform record: industry standard YD/T 6771-2026, published July 2026, in force
  // since November 2026.
  {
    id: 'yd-t-6771-2026', title: '人工智能 关键基础技术 具身智能数据集质量要求及评价方法 (YD/T 6771-2026)',
    authors: ['Ministry of Industry and Information Technology'], year: 2026, venue: 'National standards information platform',
    url: 'https://hbba.sacinfo.org.cn/stdDetail/4ae60948e583684607b95cd4ebf92854ea7eadfbe73b48f83a1a002fec42f3ba', type: 'docs',
  },
];
