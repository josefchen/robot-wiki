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
  // Home page, Gen Human Data tabs, total data volume: Fingers "740K h", Ego + Fingers "310k+ h",
  // Ego "116k+ h".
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
  // Title as printed on the PDF; the contributor list, in alphabetical order, is the one the blog prints.
  // Section 3: starts from the 8B Qwen3 language model, "The vision encoder is trained fully from scratch".
  // Section 5.1: physical task horizon 6 min 53 s, against 39 s for π0.7 and 8 s for π0.5.
  {
    id: 'pi1-2026',
    title: 'π1: Action-native pre-training for long-horizon reasoning and dexterous control',
    authors: [
      'Ali Amin', 'Jon Anderson', 'Raichelle Aniceto', 'Gregory Arruiza', 'Felix Bailey',
      'Ashwin Balakrishna', 'Greg Balke', 'Allan Bishop', 'Kevin Black', 'George Bokinsky',
      'Jackie Brosamer', 'Jack Brown', 'Sam Butera', 'Shihao Cao', 'Chris Cashman',
      'Cecilia Casquino', 'Thomas Charbonnier', 'Will Chen', 'Sung Cheong', 'Yoon Choi',
      'Vedant Choudhary', 'Ryan Co', 'Foster Collins', 'Ken Conley', 'Grace Connors',
      'Julian Cross', 'Yeira De Ita', 'Joshua Del Rosario', 'Karan Dhabalia', 'Maitrayee Dhaka',
      'Jared Di Carlo', 'Katie Douglass', 'Danny Driess', 'Michael Equi', 'Adnan Esmail',
      'Yunhao Fang', 'Alex Finch', 'Chelsea Finn', 'Adán Flores-Ramírez', 'Kevin Fu',
      'Nick Gallery', 'Thomas Godden', 'Camille Gomez', 'Ivan Goryachev', 'Nico Grande',
      'John Gratson', 'Lachy Groom', 'Kevin Guenthner', 'Shiven Gupta', 'Haroun Habeeb',
      'Xiaochuang Han', 'Hunter Hancock', 'Comus Hardman', 'Karol Hausman', 'Patrick Hermann',
      'Michael Hicks', 'Ricky Hoang', 'Gashon Hussein', 'Victor Hwang', 'Brian Ichter',
      'Charwin Idolyantes', 'Connor Jacobsen', 'Szymon Jakubczak', 'Sourish Jasti', 'Rowan Jen',
      'Donald Jewkes', 'Tim Jones', 'Gregg Kammerer', 'Tim Kanarsky', 'Ben Katz',
      'Kay Ke', 'Mairbek Khadikov', 'Shahan Khan', 'Wilhelm Klopp', 'Anirudh Kotamraju',
      'Chandra Kuchi', 'Jesse La Salle', 'Marinda Lamb', 'Devin LeBlanc', 'Brendon LeCount',
      'Kobe Lee', 'Sergey Levine', 'Xinyu Li', 'Zhihao Li', 'Adrian Li-Bell',
      'Vladislav Lialin', 'Zhonglin Liang', 'Michael Lim', 'Wallace Lim', 'Katherine Liu',
      'Alex Lopez', 'Shawn Lorenzo', 'Yao Lu', 'Spencer Lund', 'Enyu Luo',
      'Peter Malolepszy', 'Vishnu Mano', 'Luisa Mao', 'Nandan Marwaha', 'Thaddeus McCracken',
      'Steve McLaughlin', 'Mario Melo', 'Suvir Mirchandani', 'Ashin Modak', 'Aikys Mongush',
      'Jenny Morin', 'Riis Motta', 'Philip Mullins', 'Kyle Munoz', 'Liam Murphy',
      'Cameron Myers', 'Suraj Nair', 'Raya North', 'Aditya Oberai', 'Harnoor Oberoi',
      'Corrie O\'Brien', 'Theo Ogbebor', 'Andrew Origel', 'Juan Ortega', 'Jenny Pan',
      'Sundar Pandian', 'Seohong Park', 'Tyler Patterson', 'Jeremy Pavlakovich', 'Gerald Peralta',
      'Mark Peralta', 'Nathan Perez', 'Karl Pertsch', 'Shiedo Pidlaoan', 'Ian Rackow',
      'Roshan Rajan', 'Adhitya Narayan Rajkumar', 'Daniel Ratner', 'Ben Ray', 'Nick Reiser',
      'Allen Ren', 'Seth Robles', 'Alexander Rodriguez', 'Owen Salamunovich', 'Garima Sangwan',
      'Gavin Schelske', 'Charvi Sharma', 'Bodhi Shartner', 'Steve Shepard', 'Baifeng Shi',
      'Lucy Shi', 'Souvik Sil', 'Charles Sim', 'Axel Simon', 'Luke Simonson',
      'Cassandra Sin', 'Liam Sky', 'Jeffrey Smith', 'Laura Smith', 'Jost Tobias Springenberg',
      'Kyle Stachowicz', 'Kevin Sullivan', 'Sim Sun', 'Benjamin Swanson', 'Ninette Tan',
      'Jimmy Tanner', 'Stone Tao', 'Shalom Tekeste', 'Anthony Theis', 'Dan Ton',
      'Siam Tonmoy', 'Anna Tsoi', 'Brian Tuan', 'Arun Vinayak', 'Quan Vuong',
      'Andrew Wagenmaker', 'Anna Walling', 'Haohuan Wang', 'Jason Wang', 'Renhao Wang',
      'XuDong Wang', 'Yang Wang', 'Yue Wang', 'Adam Wei', 'Nathan Wenger',
      'Chris Whalen', 'Sam Whitmore', 'Blake Williams', 'Keith Williams', 'Max Williams',
      'Megan Winagle', 'Jonathan Wong', 'Qing Xu', 'Jingyun Yang', 'Sha Yi',
      'Kiv Yildiz', 'Xi Yin', 'Sukwon Yoo', 'Kayla Young', 'Jeffrey Yu',
      'Mayra Zamudio', 'Lihan Zha', 'Andy Zhang', 'Daniel Zhang', 'Junyi Zhang',
      'Wuming Zhang', 'Zilin Zhang', 'JiaBao Zhen', 'Yushen Zheng', 'Sergio Zurita',
    ],
    year: 2026, venue: 'Physical Intelligence technical report',
    url: 'https://www.pi.website/download/pi1.pdf', type: 'paper',
  },
  // Published December 16, 2026: "over 300 diverse procedurally generated instructions across a range of messy,
  // realistic environments that were not seen in training", "over ten thousand episodes and 600 hours".
  {
    id: 'pi1-blog-2026', title: 'π1: Expanding the Horizon of Physical Autonomy',
    authors: ['Physical Intelligence'], year: 2026, venue: 'Physical Intelligence blog',
    url: 'https://www.pi.website/blog/pi1', type: 'blog',
  },
  {
    id: 'openpi-gemma-license-2025', title: 'openpi: LICENSE_GEMMA.txt',
    authors: ['Google'], year: 2025, venue: 'openpi repository',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/LICENSE_GEMMA.txt', type: 'docs',
  },
  // Model card metadata: "license: gemma".
  {
    id: 'lerobot-pi05-base-card', title: 'lerobot/pi05_base',
    authors: ['LeRobot'], year: 2025, venue: 'Hugging Face model card', accessedOn: '2026-12-23',
    url: 'https://huggingface.co/lerobot/pi05_base', type: 'docs',
  },
  // README links the checkpoints; LICENSE is CC BY-NC 4.0.
  {
    id: 'ijepa-repo', title: 'I-JEPA: official PyTorch codebase',
    authors: ['Meta AI Research'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/facebookresearch/ijepa', type: 'docs',
  },
  // README links the checkpoints; LICENSE is CC BY-NC 4.0.
  {
    id: 'vjepa-repo', title: 'V-JEPA: official PyTorch codebase',
    authors: ['Meta AI Research'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/facebookresearch/jepa', type: 'docs',
  },
  // Lists V-JEPA 2, 2.1 and 2-AC checkpoints; "The majority of V-JEPA 2 is licensed under MIT".
  {
    id: 'vjepa2-repo-2026', title: 'V-JEPA 2',
    authors: ['Meta FAIR'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/facebookresearch/vjepa2', type: 'docs',
  },
  // Checkpoint table from 22M to 8B parameters; LICENSE is CC BY-NC-SA 4.0.
  {
    id: 'robojepa-repo-2026', title: 'RoboJEPA',
    authors: ['Meta FAIR'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/facebookresearch/robo_jepa', type: 'docs',
  },
  // LICENSE is CC BY-NC 4.0.
  {
    id: 'lejepa-repo', title: 'LeJEPA',
    authors: ['Galilai Group'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/galilai-group/lejepa', type: 'docs',
  },
  // LICENSE is MIT; README links pretrained checkpoints.
  {
    id: 'leworldmodel-repo', title: 'LeWorldModel',
    authors: ['Lucas Maes'], year: 2026, venue: 'GitHub repository', accessedOn: '2026-12-23',
    url: 'https://github.com/lucas-maes/le-wm', type: 'docs',
  },
  // LeRobot documentation: "lerobot-train --policy.type=act".
  {
    id: 'lerobot-act-docs-2026', title: 'ACT (Action Chunking with Transformers)',
    authors: ['Hugging Face'], year: 2026, venue: 'LeRobot documentation', accessedOn: '2026-12-23',
    url: 'https://huggingface.co/docs/lerobot/en/act', type: 'docs',
  },
  // v0.7.1: chunk_size 100, n_action_steps 100, temporal_ensemble_coeff None; "`n_action_steps` must be 1
  // when using temporal ensembling".
  {
    id: 'lerobot-act-config-2026', title: 'LeRobot v0.7.1: ACT configuration',
    authors: ['Hugging Face'], year: 2026, venue: 'GitHub',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/policies/act/configuration_act.py', type: 'docs',
  },
  // Section 5.1: ACT on an SO-101, 1 of 40 rollouts with 12 demonstrations and 37 of 40 with 100.
  {
    id: 'cowling-validation-loss-2026',
    title: 'Does Validation Loss Predict Real-Robot Success? Evidence from Four Imitation-Learning Policies on a Low-Cost Arm',
    authors: ['Simon Cowling'], year: 2026, venue: 'arXiv preprint', arxiv: '2611.00283',
    url: 'https://arxiv.org/abs/2611.00283', type: 'paper',
  },
  // Table 4: ACT on a UR7e with an 8-step (0.4 s) injected delay, 90 trials per method: 54.4% by default,
  // 42.2% with temporal ensembling.
  {
    id: 'fit-execution-length-2026',
    title: 'Fitting Execution Length to Inference Time for Asynchronous Visuomotor Policies',
    authors: ['Han Liu', 'Zesen Zhao', 'Boyuan Zheng', 'Hui Shen', 'Joyce Chai', 'Z. Morley Mao'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.10255',
    url: 'https://arxiv.org/abs/2612.10255', type: 'paper',
  },
  // White paper dated December 2026, figure 9: "1.6 s action chunk · 80 latent whole-body tokens".
  {
    id: 'gr00t-2-whitepaper-2026',
    title: 'GR00T 2: Scaling Robot Foundation Models for Generalization, Dexterity, and Adaptation (white paper)',
    authors: ['NVIDIA'], year: 2026, venue: 'NVIDIA Research',
    url: 'https://research.nvidia.com/labs/gear/gr00t-2/assets/gr00t2_whitepaper.pdf', type: 'paper',
  },
];
