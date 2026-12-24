/**
 * Additional primary sources for the data and hardware articles.
 * Same schema and author-field policy as data/citations.ts: every entry was
 * opened and checked against the page it names.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  {
    id: 'openstax-torque', title: 'The Second Condition for Equilibrium',
    authors: ['OpenStax'], year: 'n.d.', accessedOn: '2026-12-20',
    venue: 'College Physics 2e, section 9.2',
    url: 'https://openstax.org/books/college-physics-2e/pages/9-2-the-second-condition-for-equilibrium', type: 'docs',
  },
  {
    id: 'mit-mini-cheetah-2019', title: 'Mini cheetah is the first four-legged robot to do a backflip',
    authors: ['Jennifer Chu'], year: 2019, accessedOn: '2026-12-20',
    venue: 'MIT News',
    url: 'https://news.mit.edu/2019/mit-mini-cheetah-first-four-legged-robot-to-backflip-0304', type: 'press',
  },
  {
    id: 'fofo-first-acceptance-2026',
    title: 'FOFO Gains Traction in Physical AI: First Robot Training Data Delivery Accepted as Nasdaq-Listed U Power Leads Customer Base',
    authors: ['Hang Feng Technology Innovation Co., Ltd.'],
    year: 2026, venue: 'Company release, 15 December', type: 'press',
    url: 'https://www.prnewswire.com/news-releases/fofo-gains-traction-in-physical-ai-first-robot-training-data-delivery-accepted-as-nasdaq-listed-u-power-leads-customer-base-302967899.html',
  },
  {
    id: 'gxo-multisite-2026',
    title: 'GXO and Agility Robotics Expand Partnership to Accelerate Deployment of Humanoids in U.S. Operations',
    authors: ['GXO Logistics', 'Agility Robotics'],
    year: 2026, venue: 'Joint announcement, 26 October', type: 'press',
    url: 'https://investors.gxo.com/news-releases/news-release-details/gxo-and-agility-robotics-expand-partnership-accelerate',
  },
  {
    id: 'agility-gxo-sites-2026',
    title: 'Agility Robotics Highlights Growing Commercial Momentum and Advances in Physical AI',
    authors: ['Agility Robotics'],
    year: 2026, venue: 'Company release, 16 December', type: 'press',
    url: 'https://www.globenewswire.com/news-release/2026/12/16/3423124/0/en/agility-robotics-highlights-growing-commercial-momentum-and-advances-in-physical-ai.html',
  },
  {
    id: 'ruabench-timing-2026', title: 'RUABench: A Real-Time Dynamic Manipulation Benchmark for Robot-Use Agents',
    authors: [
      'RUABench Team', 'Yixian Zhang', 'Peihong Wang', 'Shengbang Liu', 'Shengjie Ye', 'Xingyu Liu',
      'Huanming Zhang', 'Yuzhuo Miao', 'Mingjie Wei', 'Le Yu', 'Chang Ge', 'Haoyang Yu',
      'Weiwen Zhu', 'Zhiyi He', 'Zhengye Du', 'Tianlin Li', 'Yufan Chen', 'Bencheng Zhou',
      'Lingkun Long', 'Yihan Xiao', 'Tianyi Wang', 'Zhenyuan Zhou', 'Maocheng Zuo', 'Yutong Zhu',
      'Wenhao Tang', 'Xudong Huang', 'Qixin Zeng', 'Quanlu Zhang', 'Ao Zhou', 'Yang Ye',
      'Xiao-Xiao Long', 'Lijun Yue', 'Weinan Zhang', 'Guanbin Li', 'Yufeng Yue', 'Yaodong Yang',
      'Lun Li', 'Hongyang Li', 'Kaifeng Zhang', 'Jianfei Yang', 'Lin Shao', 'Liang Lin',
      'Jianlei Yang', 'Boxun Li', 'Yu Wang', 'Wenbo Ding', 'Feng Gao', 'Chao Yu',
    ],
    year: 2026, venue: 'arXiv preprint, tables 2 and 6', type: 'paper', arxiv: '2612.25287',
    url: 'https://arxiv.org/abs/2612.25287v2',
  },
  {
    id: 'formic-uptime-2021', title: 'How is Formic Different from other Robot-as-a-Service Companies?',
    authors: ['Malcolm Kerr'],
    year: 2021, venue: 'Formic, 28 April', type: 'blog',
    url: 'https://formic.co/resources/articles/how-is-formic-different-from-other-robot-as-a-service-companies',
  },
  {
    id: 'ultra-operator-2026', title: 'Investing in Ultra: Getting robots to work',
    authors: ['Tanay Jaipuria'],
    year: 2026, venue: 'Wing Venture Capital, October', type: 'blog',
    url: 'https://www.wing.vc/content/investing-in-ultra-getting-robots-to-work',
  },
  {
    id: 'deploy-robot-work-2026', title: 'Deploy Robotics: Deploying AI powered robots to automate complex tasks',
    authors: ['Deploy'],
    year: 2026, venue: 'Y Combinator, Fall 2026 founder launch', type: 'blog',
    url: 'https://www.ycombinator.com/companies/deploy-robotics',
  },
  {
    id: 'foundry-deployment-2026', title: 'Adarsh Kulkarni on working directly with deployment customers',
    authors: ['Foundry Robotics'],
    year: 2026, venue: 'X, 3 December', type: 'blog',
    url: 'https://x.com/FoundryRobotics/status/2128562599130456509',
  },
  {
    id: 'nair-robot-deployment-2026', title: 'Robotics deployments and the limits to scaling them',
    authors: ['Varun Nair'],
    year: 2026, venue: 'X, 17 November', type: 'blog',
    url: 'https://x.com/_varunnair/status/2122609331241926903',
  },
  {
    id: 'bd-atlas-sequencing-2026', title: 'Actions and Agents for Long-Horizon Work',
    authors: ['Boston Dynamics'],
    year: 2026, venue: 'Boston Dynamics, 16 December', type: 'blog',
    url: 'https://bostondynamics.com/blog/actions-and-agents-for-long-horizon-work/',
  },
  {
    id: 'droid-camera-time-2025', title: 'ZEDCamera: image timestamp and estimated capture time',
    authors: ['DROID'],
    year: 2025, venue: 'DROID, zed_camera.py', type: 'docs',
    url: 'https://github.com/droid-dataset/droid/blob/33ae6a67274f36d2e29525b86f23a56616ef43a7/droid/camera_utils/camera_readers/zed_camera.py#L128-L172',
  },
  {
    id: 'droid-observation-time-2025', title: 'RobotEnv: camera and robot observation timestamps',
    authors: ['DROID'],
    year: 2025, venue: 'DROID, robot_env.py', type: 'docs',
    url: 'https://github.com/droid-dataset/droid/blob/33ae6a67274f36d2e29525b86f23a56616ef43a7/droid/robot_env.py#L90-L119',
  },
  {
    id: 'gil-2027-forecast-2026', title: 'AI 10X in 2027',
    authors: ['Elad Gil'],
    year: 2026, venue: 'Elad Blog, 17 December', type: 'blog',
    url: 'https://blog.eladgil.com/p/ai-10x-in-2027',
  },
  {
    id: 'kiva-coordination-2007', title: 'Coordinating Hundreds of Cooperative, Autonomous Vehicles in Warehouses',
    authors: ['Peter R. Wurman', 'Raffaello D’Andrea', 'Mick Mountz'],
    year: 2007, venue: 'IAAI', type: 'paper',
    url: 'https://cdn.aaai.org/AAAI/2007/AAAI07-282.pdf',
  },
  {
    id: 'autostore-bin-digging', title: 'AutoStore Solution FAQ Resource',
    authors: ['AutoStore'],
    year: 'n.d.', venue: 'Solution FAQ, bin digging', type: 'docs', accessedOn: '2026-12-19',
    url: 'https://www.autostoresystem.com/solution-faqs',
  },
  {
    id: 'rmf-task-dispatch', title: 'Tasks in RMF',
    authors: ['Open Robotics'],
    year: 'n.d.', venue: 'Programming Multiple Robots with ROS 2', type: 'docs', accessedOn: '2026-12-19',
    url: 'https://osrf.github.io/ros2multirobotbook/task.html',
  },
  {
    id: 'rmf-traffic', title: 'RMF Core Overview',
    authors: ['Open Robotics'],
    year: 'n.d.', venue: 'Programming Multiple Robots with ROS 2', type: 'docs', accessedOn: '2026-12-19',
    url: 'https://osrf.github.io/ros2multirobotbook/rmf-core.html',
  },
  {
    id: 'rmf-adapter', title: 'Fleet Adapter Tutorial',
    authors: ['Open Robotics'],
    year: 'n.d.', venue: 'Programming Multiple Robots with ROS 2', type: 'docs', accessedOn: '2026-12-19',
    url: 'https://osrf.github.io/ros2multirobotbook/integration_fleets_adapter_tutorial.html',
  },
  {
    id: 'vda-5050-2026', title: 'Interface for the Communication between Mobile Robots and a Fleet Control',
    authors: ['VDA'],
    year: 2026, venue: 'VDA 5050 version 3.0.1', type: 'docs',
    url: 'https://github.com/VDA5050/VDA5050/blob/1f1de1223ca8a4b40d2d4245c17f8952e82c00f5/VDA5050_EN.md',
  },
  {
    id: 'robot-runners-starter-2026', title: 'Start-Kit',
    authors: ['The League of Robot Runners'],
    year: 2026, venue: 'MAPF Competition starter code', type: 'docs',
    url: 'https://github.com/MAPF-Competition/Start-Kit/blob/9bc75d9dd9883de049294ab2981bf325bbe19d49/README.md',
  },
  {
    id: 'capacitated-mapd-2021', title: 'Integrated Task Assignment and Path Planning for Capacitated Multi-Agent Pickup and Delivery',
    authors: ['Zhe Chen', 'Javier Alonso-Mora', 'Xiaoshan Bai', 'Daniel D. Harabor', 'Peter J. Stuckey'],
    year: 2021, venue: 'arXiv preprint (IEEE RA-L 2021)', type: 'paper', arxiv: '2110.14891',
    url: 'https://arxiv.org/abs/2110.14891',
  },
  {
    id: 'late-autumn-2026', title: 'Late Autumn: LLM Agents Specialize a General Multi-Robot Planner for One Warehouse',
    authors: ['Yimin Tang', 'Han Zhang', 'Shao-Hung Chan', 'Erdem Bıyık', 'Sven Koenig', 'Jingkai Chen'],
    year: 2026, venue: 'arXiv preprint', type: 'paper', arxiv: '2611.02391',
    url: 'https://arxiv.org/abs/2611.02391v1',
  },
  {
    id: 'lifelong-mapd-2017', title: 'Lifelong Multi-Agent Path Finding for Online Pickup and Delivery Tasks',
    authors: ['Hang Ma', 'Jiaoyang Li', 'T. K. Satish Kumar', 'Sven Koenig'],
    year: 2017, venue: 'arXiv preprint', type: 'paper', arxiv: '1705.10868',
    url: 'https://arxiv.org/abs/1705.10868',
  },
  {
    id: 'liu-warehouse-roadmaps-2026', title: 'Lifelong Geometric Optimization of Roadmap Networks Accounting for Multi-Robot Motion Interference and Varying OD Demand',
    authors: ['Zhe Liu', 'Bo Cao', 'Hesheng Wang'],
    year: 2026, venue: 'arXiv preprint', type: 'paper', arxiv: '2612.13398',
    url: 'https://arxiv.org/abs/2612.13398v1',
  },
  {
    id: 'mapf-definitions-2019', title: 'Multi-Agent Pathfinding: Definitions, Variants, and Benchmarks',
    authors: ['Roni Stern', 'Nathan Sturtevant', 'Ariel Felner', 'Sven Koenig', 'Hang Ma', 'Thayne Walker', 'Jiaoyang Li', 'Dor Atzmon', 'Liron Cohen', 'T. K. Satish Kumar', 'Eli Boyarski', 'Roman Bartak'],
    year: 2019, venue: 'arXiv preprint (SoCS 2019)', type: 'paper', arxiv: '1906.08291',
    url: 'https://arxiv.org/abs/1906.08291',
  },
  {
    id: 'online-logistics-2025', title: 'The Combined Problem of Online Task Assignment and Lifelong Path Finding in Logistics Warehouses: Rule-Based Systems Matter',
    authors: ['Fengming Zhu', 'Weijia Xu', 'Yifei Guo', 'Fangzhen Lin'],
    year: 2025, venue: 'arXiv preprint (EPTCS 2026)', type: 'paper', arxiv: '2502.07332',
    url: 'https://arxiv.org/abs/2502.07332v2',
  },
  {
    id: 'strands-long-term-2016', title: 'The STRANDS Project: Long-Term Autonomy in Everyday Environments',
    authors: ['Nick Hawes', 'Chris Burbridge', 'Ferdian Jovan', 'Lars Kunze', 'Bruno Lacerda', 'Lenka Mudrová', 'Jay Young', 'Jeremy Wyatt', 'Denise Hebesberger', 'Tobias Körtner', 'Rares Ambrus', 'Nils Bore', 'John Folkesson', 'Patric Jensfelt', 'Lucas Beyer', 'Alexander Hermans', 'Bastian Leibe', 'Aitor Aldoma', 'Thomas Fäulhammer', 'Michael Zillich', 'Markus Vincze', 'Eris Chinellato', 'Muhannad Al-Omari', 'Paul Duckworth', 'Yiannis Gatsoulis', 'David C. Hogg', 'Anthony G. Cohn', 'Christian Dondrup', 'Jaime Pulido Fentanes', 'Tomas Krajník', 'João M. Santos', 'Tom Duckett', 'Marc Hanheide'],
    year: 2016, venue: 'arXiv preprint', type: 'paper', arxiv: '1604.04384',
    url: 'https://arxiv.org/abs/1604.04384v2',
  },
  {
    id: 'warehouse-adaptive-2022', title: 'Adaptive Task Planning for Large-Scale Robotized Warehouses',
    authors: ['Dingyuan Shi', 'Yongxin Tong', 'Zimu Zhou', 'Ke Xu', 'Wenzhe Tan', 'Hongbo Li'],
    year: 2022, venue: 'arXiv preprint', type: 'paper', arxiv: '2205.00831',
    url: 'https://arxiv.org/abs/2205.00831v1',
  },
  {
    id: 'warehouse-autoggo-2026', title: 'AutoGGO: LLM-Driven Auto Discovery of Guidance Graph for Lifelong Multi-Agent Path Finding',
    authors: ['Yulun Zhang', 'Yimin Tang', 'Erdem Bıyık', 'Sven Koenig', 'Jiaoyang Li'],
    year: 2026, venue: 'arXiv preprint', type: 'paper', arxiv: '2612.27881',
    url: 'https://arxiv.org/abs/2612.27881v1',
  },
  {
    id: 'warehouse-battery-2026', title: 'Deep Reinforcement Learning for Dynamic Battery Management of Autonomous Order Pickers',
    authors: ['Taniya Shaji', 'Abhay Sobhanan', 'Christof Defryn'],
    year: 2026, venue: 'arXiv preprint', type: 'paper', arxiv: '2607.05683',
    url: 'https://arxiv.org/abs/2607.05683',
  },
  {
    id: 'warehouse-charging-2026', title: 'Fleet-Level Battery-Health-Aware Scheduling for Autonomous Mobile Robots',
    authors: ['Jiachen Li', 'Shihao Li', 'Jian Chu', 'Wei Li', 'Dongmei Chen'],
    year: 2026, venue: 'arXiv preprint', type: 'paper', arxiv: '2603.22731',
    url: 'https://arxiv.org/abs/2603.22731',
  },
  {
    id: 'warehouse-codesign-2023', title: 'Co-Design of Topology, Scheduling, and Path Planning in Automated Warehouses',
    authors: ['Christopher Leet', 'Chanwook Oh', 'Michele Lora', 'Sven Koenig', 'Pierluigi Nuzzo'],
    year: 2023, venue: 'arXiv preprint (DATE 2023)', type: 'paper', arxiv: '2303.01448',
    url: 'https://arxiv.org/abs/2303.01448',
  },
  {
    id: 'warehouse-dynamics-2024', title: 'Multi-Agent Path Finding with Real Robot Dynamics and Interdependent Tasks for Automated Warehouses',
    authors: ['Vassilissa Lehoux-Lebacque', 'Tomi Silander', 'Christelle Loiodice', 'Seungjoon Lee', 'Albert Wang', 'Sofia Michel'],
    year: 2024, venue: 'arXiv preprint (ECAI 2024)', type: 'paper', arxiv: '2408.14527',
    url: 'https://arxiv.org/abs/2408.14527v1',
  },
  {
    id: 'warehouse-guidance-2024', title: 'Guidance Graph Optimization for Lifelong Multi-Agent Path Finding',
    authors: ['Yulun Zhang', 'He Jiang', 'Varun Bhatt', 'Stefanos Nikolaidis', 'Jiaoyang Li'],
    year: 2024, venue: 'arXiv preprint (IJCAI 2024)', type: 'paper', arxiv: '2402.01446',
    url: 'https://arxiv.org/abs/2402.01446',
  },
  {
    id: 'warehouse-imitation-2024', title: 'Deploying Ten Thousand Robots: Scalable Imitation Learning for Lifelong Multi-Agent Path Finding',
    authors: ['He Jiang', 'Yutong Wang', 'Rishi Veerapaneni', 'Tanishq Duhan', 'Guillaume Sartoretti', 'Jiaoyang Li'],
    year: 2024, venue: 'arXiv preprint (ICRA 2025)', type: 'paper', arxiv: '2410.21415',
    url: 'https://arxiv.org/abs/2410.21415v2',
  },
  {
    id: 'warehouse-layout-2023', title: 'Multi-Robot Coordination and Layout Design for Automated Warehousing',
    authors: ['Yulun Zhang', 'Matthew C. Fontaine', 'Varun Bhatt', 'Stefanos Nikolaidis', 'Jiaoyang Li'],
    year: 2023, venue: 'arXiv preprint (IJCAI 2023)', type: 'paper', arxiv: '2305.06436',
    url: 'https://arxiv.org/abs/2305.06436',
  },
  {
    id: 'warehouse-learning-2024', title: 'Robotic warehousing operations: a learn-then-optimize approach to large-scale neighborhood search',
    authors: ['Cynthia Barnhart', 'Alexandre Jacquillat', 'Alexandria Schmid'],
    year: 2024, venue: 'arXiv preprint', type: 'paper', arxiv: '2408.16890',
    url: 'https://arxiv.org/abs/2408.16890v1',
  },
  {
    id: 'warehouse-rhcr-2020', title: 'Lifelong Multi-Agent Path Finding in Large-Scale Warehouses',
    authors: ['Jiaoyang Li', 'Andrew Tinka', 'Scott Kiesel', 'Joseph W. Durham', 'T. K. Satish Kumar', 'Sven Koenig'],
    year: 2020, venue: 'arXiv preprint (AAAI 2021)', type: 'paper', arxiv: '2005.07371',
    url: 'https://arxiv.org/abs/2005.07371v2',
  },
  // Figure 4 and sections 5.1, 5.3 and 5.5. Both variants, macro average over six tasks.
  {
    id: 'focus-observability-2026',
    title: 'What Your Policy Cannot See: Robot Data Curation via Observability Estimation',
    authors: ['Tian Gao', 'Zhengxu Yan', 'Anubha Mahajan', 'Rohan Tan Bhowmik', 'Joey Hejna', 'Dorsa Sadigh', 'Chelsea Finn'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2612.29411',
    url: 'https://arxiv.org/abs/2612.29411v1',
    type: 'paper',
  },
  {
    id: 'libero-plus-cvpr-2026',
    title: 'LIBERO-Plus: A Progressive Robustness Benchmark for Visual-Language-Action Models',
    authors: [
      'Senyu Fei', 'Siyin Wang', 'Junhao Shi', 'Zihao Dai', 'Jikun Cai', 'Pengfang Qian', 'Li Ji',
      'Xinzhe He', 'Shiduo Zhang', 'Zhaoye Fei', 'Jinlan Fu', 'Jingjing Gong', 'Xipeng Qiu',
    ],
    year: 2026, venue: 'CVPR 2026, Table 2, p. 38578',
    url: 'https://openaccess.thecvf.com/content/CVPR2026/papers/Fei_LIBERO-Plus_A_Progressive_Robustness_Benchmark_for_Visual-Language-Action_Models_CVPR_2026_paper.pdf#page=5', type: 'paper',
  },
  {
    id: 'armada-2025', title: 'ARMADA: Autonomous Online Failure Detection and Human Shared Control Empower Scalable Real-world Deployment and Adaptation',
    authors: ['Wenye Yu', 'Jun Lv', 'Zixi Ying', 'Yang Jin', 'Chuan Wen', 'Cewu Lu'],
    year: 2025, venue: 'arXiv preprint', arxiv: '2510.02298',
    url: 'https://arxiv.org/abs/2510.02298v2', type: 'paper',
  },
  {
    id: 'safe-failure-2025', title: 'SAFE: Multitask Failure Detection for Vision-Language-Action Models',
    authors: ['Qiao Gu', 'Yuanliang Ju', 'Shengxiang Sun', 'Igor Gilitschenski', 'Haruki Nishimura', 'Masha Itkina', 'Florian Shkurti'],
    year: 2025, venue: 'arXiv preprint (NeurIPS 2025)', arxiv: '2506.09937',
    url: 'https://arxiv.org/abs/2506.09937v2', type: 'paper',
  },
  {
    id: 'protoask-2026', title: 'Asking Only When Necessary: Selective Human Intervention for Lab-Protocol-Aware VLA Adaptation',
    authors: ['Yu Zhou', 'Guoyue Xu', 'Zhiyuan Li', 'Ruochu Yang', 'Mengzhao Jia', 'Meng Jiang', 'Tengfei Luo', 'Mengxue Hou'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.14004',
    url: 'https://arxiv.org/abs/2612.14004v1', type: 'paper',
  },
  {
    id: 'robot-watchdog-2026', title: 'Robot-WATCHDOG : failure detection through object-centric graph representation',
    authors: ['Quentin Rolland', 'Fabrice Mayran de Chamisso', 'Jean-Baptiste Mouret'],
    year: 2026, venue: 'arXiv preprint (CoRL 2026)', arxiv: '2610.13403',
    url: 'https://arxiv.org/abs/2610.13403v1', type: 'paper',
  },
  {
    id: 'foresight-monitor-2026', title: 'Foresight: Failure Detection for Long-Horizon Robotic Manipulation with Action-Conditioned World Model Latents',
    authors: ['Haoran Zhang', 'Yifu Lu', 'Boyang Wang', 'Xuhui Kang', 'Yen-Ling Kuo', 'Zezhou Cheng', 'Mengdi Wang', 'Odest Chadwicke Jenkins'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2606.23085',
    url: 'https://arxiv.org/abs/2606.23085v1', type: 'paper',
  },
  {
    id: 'vsas-2026', title: 'Visual State-Attention Stagnation for Detecting and Escaping VLA Failures',
    authors: ['Hyeonbeom Choi', 'Daechul Ahn', 'Taewook Kang', 'Jonghyun Choi'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.16143',
    url: 'https://arxiv.org/abs/2612.16143v1', type: 'paper',
  },
  {
    id: 'failing-robot-ask-2026', title: 'When Should a Failing Robot Ask? Initiating Corrective Human-Robot Dialogue from Audited Sensor Evidence',
    authors: ['Eshika Pathak', 'Leela Krishna'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2609.21942',
    url: 'https://arxiv.org/abs/2609.21942v1', type: 'paper',
  },
  {
    id: 'human-cost-recovery-2026', title: 'A Human-in-the-Loop Confidence-Aware Failure Recovery Framework for Modular Robot Policies',
    authors: ['Rohan Banerjee', 'Krishna Palempalli', 'Bohan Yang', 'Jiaying Fang', 'Alif Abdullah', 'Tom Silver', 'Sarah Dean', 'Tapomayukh Bhattacharjee'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2602.10289',
    url: 'https://arxiv.org/abs/2602.10289v2', type: 'paper',
  },
  {
    id: 'adaptive-intervention-2026', title: 'Learning When a Robot Should Ask For Help: Adaptive Intervention Requests in Human-Robot Teaming',
    authors: ['Yanran Jiang', 'Cécile Paris', 'Dana Kulić', 'Leimin Tian'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2611.31925',
    url: 'https://arxiv.org/abs/2611.31925v1', type: 'paper',
  },
  {
    id: 'successive-failure-2026', title: 'When at First You Don\'t Succeed: Detecting Error, Stage, and Recovery in Successive Robot Failure',
    authors: ['Maria Teresa Parreira', 'Shannon Liu', 'Wendy Ju'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.20980',
    url: 'https://arxiv.org/abs/2612.20980v1', type: 'paper',
  },
  {
    id: 'resettle-2026', title: 'RESETTLE: Robotic Recovery through Disagreement-Triggered Retrieval and Efficient Corrective Control',
    authors: ['Yuxin Chen', 'Senqiao Yang', 'Zixuan Wang', 'Jinhui Ye', 'Changsheng Lu', 'Pengguang Chen', 'Shu Liu', 'Zhuotao Tian', 'Jiaya Jia'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2610.12185',
    url: 'https://arxiv.org/abs/2610.12185v1', type: 'paper',
  },
  {
    id: 'sleeve-2026', title: 'SLEEVE: Robot-Gated Interventions from Critic Value Trends in Reinforcement Learning',
    authors: ['Karyna Volokhatiuk', 'Miguel Angel Rogel Garcia', 'Nicholas A. Rhinehart', 'Jonathan Kelly'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.18798',
    url: 'https://arxiv.org/abs/2612.18798v1', type: 'paper',
  },
  {
    id: 'inspatio-r2s2r-2026', title: 'InSpatio-R2S2R: An Open-Source Real-to-Sim-to-Real System for Learning Robot Manipulation from Simulation',
    authors: ['InSpatio Team', 'Bo Xu', 'Buqing Nie', 'Chupeng Liu', 'Guofeng Zhang', 'Haomin Liu', 'Haoyang Li', 'Haoyu Ji', 'Heng Zhang', 'Jialin Liu', 'Miaoyue Wang', 'Nan Wang', 'Qianfan Shen', 'Shuang Chen', 'Weijian Xie', 'Yantong Hao', 'Yicheng Zhu', 'Yifu Wang', 'Yinchen Tian', 'Yuhang Chen', 'Zihao Yuan'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.21930',
    url: 'https://arxiv.org/abs/2612.21930v1', type: 'paper',
  },
  {
    id: 'inspatio-objects-2026', title: 'R2S2R object library',
    authors: ['InSpatio'], year: 2026, venue: 'Hugging Face, December 14 release', accessedOn: '2026-12-15',
    url: 'https://huggingface.co/datasets/inspatio/R2S2R/blob/e414456f9b8093061ccc71eb9566d352448c4d61/README.md', type: 'docs',
  },
  {
    id: 'inspatio-code-2026', title: 'InSpatio-R2S2R',
    authors: ['InSpatio'], year: 2026, venue: 'GitHub, December 15 snapshot', accessedOn: '2026-12-15',
    url: 'https://github.com/inspatio/InSpatio-R2S2R/tree/4a076bbc238db27791240d719d78ae33aec5048a', type: 'docs',
  },
  {
    id: 'unitree-robot-skills-2026', title: 'Unitree RobotSkills',
    authors: ['Unitree Robotics'], year: 2026, venue: 'GitHub, December 12 snapshot', accessedOn: '2026-12-12',
    url: 'https://github.com/unitreerobotics/unitree_robotskills/tree/8385ad7a61231e981c3d51e15f08530927affc29', type: 'docs',
  },
  {
    id: 'rechtman-robot-corpus-2026', title: 'There is no internet for robots',
    authors: ['Yoni Rechtman'],
    year: 2026, venue: '99% Derisible, December 10', accessedOn: '2026-12-12',
    url: 'https://99d.substack.com/p/building-the-robot-corpus', type: 'blog',
  },
  {
    id: 'mecka-series-c-2026', title: 'Series C led by Lightspeed at $1.4B',
    authors: ['Mecka'],
    year: 2026, venue: 'Mecka news, December 8', accessedOn: '2026-12-12',
    url: 'https://www.mecka.ai/news', type: 'press',
  },
  {
    id: 'ego2multi-code-2026', title: 'Ego2Multi code and evaluation files',
    authors: ['Ego2Multi authors'],
    year: 2026, venue: 'GitHub, December 8 snapshot', accessedOn: '2026-12-12',
    url: 'https://github.com/LogSSim/Ego2Multi/tree/fab1b9975f19a6faa2c267268182e113b552118c', type: 'docs',
  },
  {
    id: 'ego2multi-2026', title: 'Ego2Multi: Zero-Shot Transfer from Human Egocentric Demonstrations to Multi-View Robot Manipulation',
    authors: ['Juyi Sheng', 'Jinquan Zhang', 'Lihao Lin', 'Yue Mo', 'Jinglei Liang', 'Haojie Zhang', 'Dongfu Yin', 'Mengyuan Liu'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.09895',
    url: 'https://arxiv.org/abs/2612.09895v1', type: 'paper',
  },
  {
    id: 'molmomotion-training-files-2026', title: 'MolmoMotion-1M',
    authors: ['Allen Institute for AI'], year: 2026, venue: 'Hugging Face dataset card, 18 June',
    url: 'https://huggingface.co/datasets/allenai/molmo-motion-1m/blob/c3dec07d796ddeccdc8f5a35bf4920b3ee044feb/README.md', type: 'docs',
  },
  {
    id: 'rizlytics-episode-sample-2026', title: 'Rizlytics Lab Sample: Vial Filling and Capping',
    authors: ['Rizlytics'], year: 2026, venue: 'Hugging Face, 26 November', type: 'docs',
    url: 'https://huggingface.co/datasets/Rizlytics/lab-vial-filling-capping-sample/blob/48f545f3a2ef8cc0243eb00d1318ba45d97bb7c9/README.md',
  },
  {
    id: 'bakshi-arena-judges-2026', title: 'Judging the Robot Arena: Cheap Video-Language Models versus Human A/B Votes',
    authors: ['Soovadeep Bakshi', 'Apurba Bose'], year: 2026, arxiv: '2612.02846',
    venue: 'arXiv preprint (HRI 2027)', type: 'paper', url: 'https://arxiv.org/abs/2612.02846',
  },
  {
    id: 'roboarena-july-snapshot-2026', title: 'RoboArena Dataset Snapshot, 2026-07-17',
    authors: ['RoboArena'], year: 2026, venue: 'Hugging Face, 17 July', type: 'docs',
    url: 'https://huggingface.co/datasets/RoboArena/DataDump_07-17-2026/blob/7931db81f3f6a48a3245427f7213a4c461f92ccc/README.md',
  },
  {
    id: 'roboarena-bowl-pair-2025', title: 'RoboArena session record for the brown bowl and purple plate',
    authors: ['RoboArena'], year: 2025, venue: '29 April session, released in the July 2026 snapshot', type: 'docs',
    url: 'https://huggingface.co/datasets/RoboArena/DataDump_07-17-2026/blob/7931db81f3f6a48a3245427f7213a4c461f92ccc/evaluation_sessions/005387dc-76ab-405e-b363-b2182a075b5c/metadata.yaml',
  },
  {
    id: 'gu-public-robot-teaching-2026', title: 'Can the General Public Teach Robots Using Vision-Language-Action Models?',
    authors: ['Weiwei Gu', 'Prabin Kumar Rath', 'Prabhath Adireddi', 'Kartikay Milind Pangaonkar', 'Anmol Gupta', 'Anant Sah', 'Anudeep Sai Gottapu', 'Nakul Gopalan'],
    year: 2026, arxiv: '2612.02385', venue: 'arXiv preprint (HRI 2027)', type: 'paper', url: 'https://arxiv.org/abs/2612.02385',
  },
  {
    id: 'droid-recording-fields', title: 'The DROID Dataset',
    authors: ['DROID'], year: 2025, venue: 'DROID documentation, RLDS episode schema', type: 'docs',
    url: 'https://github.com/droid-dataset/droid/blob/33ae6a67274f36d2e29525b86f23a56616ef43a7/docs/the-droid-dataset.md?plain=1#L61-L75',
  },
  {
    id: 'gello-recording-code', title: 'GELLO demonstration frame recorder',
    authors: ['GELLO'], year: 2023, venue: 'GELLO software, format_obs.py', type: 'docs',
    url: 'https://github.com/wuphilipp/gello_software/blob/1b3fec5af2c0f6ea23efde888615da5871e6b6bb/gello/data_utils/format_obs.py#L9-L22',
  },
  {
    id: 'shift-home-workplace-terms-2026', title: 'Operator Terms',
    authors: ['Shift'], year: 2026, venue: 'U.S. home and workplace recording agreements, 7 October',
    url: 'https://www.joinshift.org/terms', type: 'docs',
  },
  {
    id: 'shift-nyc-cleaning-terms-2026', title: 'Platform Terms',
    authors: ['Shift'], year: 2026, venue: 'New York cleaning bookings, 3 June',
    url: 'https://www.shiftapp.nyc/nyc-cleaning-terms', type: 'docs',
  },
  {
    id: 'carrazana-cleaner-pay-2026', title: 'Women clean America’s homes. AI robots could take their jobs.',
    authors: ['Chabeli Carrazana'], year: 2026, venue: 'The 19th, 30 November',
    url: 'https://19thnews.org/2026/11/women-housecleaning-jobs-ai-robots/', type: 'press',
  },
  {
    id: '42how-glove-fit-2026', title: 'Data Collection Gloves Find Buyers, but a Major Market Remains Elusive',
    authors: ['Xiong You Di'], year: 2026, venue: '42HOW Robotics, 4 December', type: 'blog',
    url: 'https://ai.42how.com/en/article/embodied-ai-data-collection-gloves',
  },
  {
    id: 'spaceai-soft-grasps-2026', title: 'PhysGraspGen soft-object grasps 1.0.0',
    authors: ['SpaceAI'], year: 2026, venue: 'Hugging Face dataset card, 2 December', type: 'docs',
    url: 'https://huggingface.co/datasets/Official-Space-AI/physgraspgen-dataset/blob/a2a510286b0ff9ebb6e41c0a2abea9660f031d81/README.md',
  },
  {
    id: 'pyrua-realbot-demo-2026', title: 'PyRUA-DataFarm demonstration on RealBot-01',
    authors: ['DAGroup-PKU'], year: 2026, venue: 'DataFarm release branch, 6 December', type: 'docs',
    url: 'https://github.com/DAGroup-PKU/PyRUA-Lean/blob/bf52b633065d6b083aa6b339b175c5dc59313e00/README.md#demo-on-another-robot-realbot-01',
  },
  {
    id: 'melvin-stord-recordings-2026', title: 'Inside This Logistics Unicorn’s Plan To Transform Into An AI Powerhouse',
    authors: ['Simone Melvin'], year: 2026, venue: 'Forbes, 6 December', type: 'press',
    url: 'https://www.forbes.com/sites/simonemelvin/2026/12/06/inside-this-logistics-unicorns-plan-to-transform-into-an-ai-powerhouse/',
  },
  {
    id: 'lobo-stord-lab-2026', title: 'Stord Labs: Building Physical Intelligence for Commerce',
    authors: ['Chris Lobo'], year: 2026, venue: 'Stord, 26 May', type: 'blog',
    url: 'https://www.stord.com/blog/stord-labs-building-physical-intelligence-for-commerce',
  },
  {
    id: 'wake-egocentric-100h-2026', title: 'Wake Egocentric 100h',
    authors: ['Wake'], year: 2026, venue: 'Hugging Face dataset card, 3 December',
    url: 'https://huggingface.co/datasets/wake-inc/egocentric-100h/blob/35923b0fc580096905f7df16ee4359b37008965c/README.md', type: 'docs',
  },
  {
    id: 'konvery-shift-recordings-2026',
    title: '恺望数据创始人兼CEO于旭：单月新增订单超亿元 高质量数据如何服务场景？|财专访',
    authors: ['Bin Wang'], year: 2026, venue: 'Cailian Press, interview with Konvery founder Yu Xu, 5 December',
    url: 'https://m.cls.cn/detail/2553912', type: 'press',
  },
  {
    id: 'persona-welder-interview-2026', title: 'U.S. Robot Maker Sends Welding Humanoids to Korea for Training',
    authors: ['Kim Chang-Yeong'], year: 2026, venue: 'Seoul Economic Daily, interview with Michael Patrick, 20 November',
    url: 'https://en.sedaily.com/world/2026/11/20/us-robot-maker-sends-welding-humanoids-to-korea-for-training', type: 'press',
  },
  {
    id: 'rosetta-touch-2026', title: 'Rosetta Touch: a force-matched tactile dataset across sensors',
    authors: ['Jingchao Hou', 'Gabriele M. Caddeo', 'Pasquale Marra', 'Francesco Donato', 'Raffaello Camoriano', 'Lorenzo Natale'],
    year: 2026, arxiv: '2611.41552', url: 'https://arxiv.org/abs/2611.41552v1', type: 'paper',
  },
  {
    id: 'heir-intent-2026', title: 'HEIR: Harness Egocentric Intent for Human-Robot Interactions',
    authors: ['Yichi Zhang', 'Bo Wang', 'Zhenghan Zhu', 'Yutong Han', 'Jiayin Zou', 'Gao Kejun', 'Chang Liu',
      'Shaoxuan Xie', 'Chi Zhang', 'Shi Haoyang', 'Zongxuan Lai', 'Sen Cui', 'Guocai Yao', 'Miao Liu'],
    year: 2026, arxiv: '2611.17238', url: 'https://arxiv.org/abs/2611.17238v2', type: 'paper',
  },
  {
    id: 'heir-annotations-2026', title: 'HEIR Annotations',
    authors: ['HEIR'], year: 2026, venue: 'Hugging Face, session annotations', accessedOn: '2026-12-06',
    url: 'https://huggingface.co/datasets/Anonymous-HEIR123/HEIR-Dataset/tree/e2151fb58fd500c225add36a3b0ef33c2caf3d71', type: 'docs',
  },
  {
    id: 'field-motion-narration-2026', title: 'Narrated Egocentric Video Data in the United States: English First-Person Collections for Robot Learning',
    authors: ['Oleg Shlyakhter'], year: 2026, venue: 'Field Motion, 4 December',
    url: 'https://www.fieldmotion.ai/blog/english-narrated-egocentric-video-united-states', type: 'blog',
  },
  {
    id: 'ego4d-annotation-guidelines', title: 'Annotation Guidelines',
    authors: ['Ego4D'], year: 'n.d.', venue: 'Ego4D documentation', accessedOn: '2026-12-06',
    url: 'https://ego4d-data.org/docs/data/annotation-guidelines/', type: 'docs',
  },
  {
    id: 'epic100-action-annotations', title: 'EPIC-KITCHENS-100 action annotations',
    authors: ['EPIC-KITCHENS'], year: 2022, venue: 'Training annotations, revision of 1 August',
    url: 'https://github.com/epic-kitchens/epic-kitchens-100-annotations/tree/ea8b40457a400c3fffa1c7f406ef3dc169cc2522#epic_100_traincsv', type: 'docs',
  },
  {
    id: 'datum-human-1m-check-2026', title: 'nvidia/PhysicalAI-Human-1M-100K check results',
    authors: ['Datum'], year: 2026, venue: 'Dataset check, 4 December', accessedOn: '2026-12-06',
    url: 'https://datumrobotics.ai/d/nvidia__PhysicalAI-Human-1M-100K', type: 'docs',
  },
  {
    id: 'pantheon-argus-2026', title: 'Argus: A Dense Annotator for Robotics Data',
    authors: ['Eric Li'], year: 2026, venue: 'Pantheon, 1 October',
    url: 'https://pantheon.inc/blog/argus', type: 'blog',
  },
  {
    id: 'egohome-release-2026', title: 'EgoHome',
    authors: ['Perceptron'], year: 2026, venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/PerceptronAI/EgoHome/blob/ed3c0e2927c531829bdce8dea99aca28bd78bd0d/README.md', type: 'docs',
  },
  {
    id: 'build-egocentric-shop-2026', title: 'Build AI Shop: Egocentric data',
    authors: ['Build AI'], year: 2026, venue: 'Build AI, public price list',
    url: 'https://shop.build.ai/', type: 'docs',
  },
  {
    id: 'perceptron-egocentric-prices-2026', title: 'Introducing Perceptron Egocentric 1.0',
    authors: ['Perceptron'], year: 2026, venue: 'Perceptron, 4 November',
    url: 'https://www.perceptron.inc/blog/introducing-perceptron-egocentric-1-0', type: 'blog',
  },
  {
    id: 'fan-egocentric-prices-2026', title: '半年从蓝海杀入红海，机器人数据生意变天了',
    authors: ['Junchen Fan'], year: 2026, venue: '洞见新研社, 4 December, republished by The Paper on 5 December',
    url: 'https://www.thepaper.cn/newsDetail_forward_34623524', type: 'press',
  },
  {
    id: 'kinetic-data-licence-2026', title: 'Kinetic Blocks Data Licence Agreement',
    authors: ['Kinetic Blocks'], year: 2026, venue: 'Version 23 September, clauses 1 and 3 and annex C.1',
    accessedOn: '2026-12-06', url: 'https://www.kineticblocks.com/agreements/dla/read', type: 'docs',
  },
  {
    id: 'tola-robot-data-interview-2026', title: 'Physical AI’s data boom is a race to get out of the data business',
    authors: ['Jacob Robbins'], year: 2026, venue: 'PitchBook, interviews with Sophia Lu and Yuguang Yuan',
    accessedOn: '2026-12-06',
    url: 'https://pitchbook.com/news/articles/physical-ais-data-boom-is-a-race-to-get-out-of-the-data-business', type: 'press',
  },
  {
    id: 'xdof-evaluation-service-2026', title: 'XDOF Evaluations',
    authors: ['XDOF'], year: 2026, accessedOn: '2026-12-06',
    url: 'https://www.xdof.ai/products/evaluations', type: 'docs',
  },
  {
    id: 'xdof-ember-protocol-2026', title: 'Ember-0: A benchmark for LLMs in the real world',
    authors: ['XDOF'], year: 2026, venue: 'XDOF, 23 October',
    url: 'https://www.xdof.ai/blog/evaluating-llms', type: 'blog',
  },
  {
    id: 'asrock-so101-demonstrations-2026', title: 'RBK-100 Robotics-in-a-Box: AiRoboStarter User Manual',
    authors: ['ASRock Industrial'], year: 2026, venue: 'User manual v1.0, 17 November, pages 17 to 20',
    url: 'https://download.asrock.com/IPC/Manual/Robotics-in-a-box_AiRoboStarter.pdf', type: 'docs',
  },
  {
    id: 'humyn-collection-finance-2026', title: 'Humyn Labs Raises $47M Series A to Scale Physical AI',
    authors: ['Humyn Labs'], year: 2026, venue: 'Humyn Labs, 18 November',
    url: 'https://humynlabs.ai/blog/humyn-labs-raises-47m-series-a-to-scale-physical-ai', type: 'press',
  },
  {
    id: 'humyn-founder-interview-2026', title: 'India’s Humyn Labs raises $47M to feed US robotics companies the data they need',
    authors: ['Jagmeet Singh'], year: 2026, venue: 'TechCrunch, 18 November',
    url: 'https://techcrunch.com/2026/11/18/accel-backs-indias-humyn-labs-to-supply-training-data-needed-by-u-s-robotics-ai-developers/', type: 'press',
  },
  {
    id: 'kgen-human-data-december-2026', title: '1 Million Hours Later, Robots Still Need People',
    authors: ['KGeN'], year: 2026, venue: 'X, 4 December',
    url: 'https://x.com/KGeN_IO/status/2128807547243037083', type: 'blog',
  },
  {
    id: 'human-archive-hard3-2026', title: 'HARD-3: What Is the Best Data for VLAs?',
    authors: ['Human Archive'], year: 2026, accessedOn: '2026-12-06',
    url: 'https://www.humanarchive.ai/hard3.html', type: 'docs',
  },
  {
    id: 'mecka-wetlabs-three-2026', title: 'Astra 6.2, Fable 5.2 and Qwen4 Max in the WetLabs Benchmark',
    authors: [
      'Harshavardhan Reddy Gajarla', 'Suraj Reddy', 'Davis Tyler-Dudley', 'Jason Kimchi', 'Matan Halevy',
      'Brian Flynn', 'Duy Nguyen', 'Matthew Lam', 'Cam Rzadki', 'Enrique Moran', 'Kaiwen Yuan', 'Jason Chong', 'Josh Gao',
    ], year: 2026, venue: 'Mecka, 21 November',
    url: 'https://www.mecka.ai/blog/wetlab-three-models', type: 'docs',
  },
  {
    id: 'blindsquare-sidewalk-data-2026', title: 'How delivery robots can help BlindSquare users navigate more safely',
    authors: ['Ilkka Pirttimaa'], year: 2026, venue: 'BlindSquare, 29 October',
    url: 'https://www.blindsquare.com/2026/10/29/how-delivery-robots-can-help-blindsquare-users-navigate-more-safely/', type: 'blog',
  },
  {
    id: 'seeed-so-arm101-bundle-2026', title: 'Seeed SO-ARM101 Pro Unassembled Bundle',
    authors: ['Seeed Studio'], year: 'n.d.', accessedOn: '2026-12-15',
    url: 'https://www.seeedstudio.com/SO-ARM101-Pro-Unassembled-Bundle.html', type: 'docs',
  },
  {
    id: 'dongjiang-data-exports-2026', title: '全国首个“合规 + 金融”具身智能数据出海服务载体落地东疆',
    authors: ['Tianjin Dongjiang Comprehensive Bonded Zone'], year: 2026, venue: 'Dongjiang announcement, 3 December',
    url: 'https://www.dongjiang.gov.cn/contents/22/24537.html', type: 'press',
  },
  {
    id: 'serve-link-bedrock-2026', title: 'Serve Robotics Launches Physical AI Services, Opening Technology Behind Its Robot Fleets to Leading Physical AI Companies',
    authors: ['Serve Robotics'], year: 2026, venue: 'Investor relations, 5 November',
    url: 'https://ir.serverobotics.com/node/10031/pdf', type: 'press',
  },
  {
    id: 'kinetic-market-first-month-2026', title: 'Data is digital, trust is still human: lessons from the first month of a robot data marketplace',
    authors: ['Kinetic Blocks'], year: 2026, venue: 'Marketplace newsletter, 8 October',
    url: 'https://www.kineticblocks.com/newsletter/trust-is-still-human', type: 'blog',
  },
  {
    id: 'agibot-world-feedback-2026', title: 'AGIBOT WORLD 2026 Theme 3: Reinforcement Learning',
    authors: ['AgiBot'], year: 2026, venue: 'AgiBot World 2026 release, revision 95b159a',
    url: 'https://huggingface.co/datasets/agibot-world/AgiBotWorld2026/blob/95b159a10305a0385f369aba5d4b16242526d17b/ReinforcementLearning/README_THEME_3.md', type: 'docs',
  },
  {
    id: '51world-aperdata-orders-2026', title: 'Voluntary announcement - business update',
    authors: ['51WORLD'], year: 2026, accessedOn: '2026-12-05', venue: 'HKEX, AperData and the Union Image joint venture, 20 August',
    url: 'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0820/2026082001433.pdf', type: 'docs',
  },
  {
    id: 'essence-episode-selection-2026', title: 'When the Only Eval Is the Robot',
    authors: ['Asim Moinuddin', 'Naomi Walker-Garrett'], year: 2026, venue: 'Essence Venture Capital, 13 November',
    url: 'https://essencevc.beehiiv.com/p/robot-data', type: 'blog',
  },
  {
    id: 'eventual-daft-review-2026', title: 'Reward scoring demo - Robometer on nvidia/LIBERO_LeRobot_v3',
    authors: ['Eventual'], year: 2026, venue: 'daft-physical-ai, executed LIBERO example',
    url: 'https://github.com/Eventual-Inc/daft-physical-ai/blob/d11095d2cdd982744af8ef28174195aff7eb4456/examples/rewards/demo.md', type: 'docs',
  },
  {
    id: '51world-collection-partners-2026', title: '51World releases its full line of robot-free collection devices at EC9 and launches Earth Clone W5 (translated title)',
    authors: ['Huang Nan'], year: 2026, accessedOn: '2026-12-05',
    venue: '36Kr, remarks by 51World founder Li Yi in Shenzhen, 4 December 2026',
    url: 'https://eu.36kr.com/en/p/4097828190143488', type: 'press',
  },
  {
    id: 'fofo-construction-order-2026',
    title: 'FOFO Enters Embodied AI and Robotics Market with Up to US$3.0 Million Robot Training Data Agreement',
    authors: ['Hang Feng Technology Innovation Co., Ltd.'],
    year: 2026,
    accessedOn: '2026-12-05',
    venue: 'Company release, 4 December 2026',
    url: 'https://www.prnewswire.com/news-releases/fofo-enters-embodied-ai-and-robotics-market-with-up-to-us3-0-million-robot-training-data-agreement-302957906.html',
    type: 'press',
  },
  {
    id: 'youlife-collection-pilots-2026',
    title: 'Youlife Launches Embodied AI Data Business with Initial Pilots in China and Southeast Asia Expansion Strategy',
    authors: ['Youlife Group Inc.'],
    year: 2026,
    accessedOn: '2026-12-05',
    venue: 'Company release filed with the SEC, 1 December 2026',
    url: 'https://www.sec.gov/Archives/edgar/data/2028177/000121390026125228/ea031405601ex99-1.htm',
    type: 'press',
  },
  {
    id: 'stellaris-physical-data-forecast-2026', title: 'Physical AI Has a Massive Data Problem',
    authors: ['Sayantan Sarkar', 'Swapnali Dalal'], year: 2026, venue: 'Stellaris Venture Partners, April',
    url: 'https://www.stellarisvp.com/blog/physical-ai-has-a-massive-data-problem', type: 'blog',
  },
  {
    id: 'garg-factory-data-2026', title: '3 Underrated Kinds of Robotics Data',
    authors: ['Michelle Sun'], year: 2026, venue: 'Core Matter interview with Animesh Garg, 4 December',
    url: 'https://read.corematter.com/p/microagi-animesh-garg-robotics-data', type: 'blog',
  },
  {
    id: 'nexscient-home-video-2026', title: 'Nexscient Scales Its In-Home Data Collection Program to Train Next-Generation Robots',
    authors: ['Nexscient'], year: 2026, venue: 'Company release, 2 December',
    url: 'https://www.newswire.com/newsroom/en/computers-technology-and-internet/nexscient-scales-its-in-home-data-collection-program-to-train-next-gene-1548146', type: 'press',
  },
  {
    id: 'padilla-market-november-2026', title: 'The State of Robotics Data In 2027',
    authors: ['Sam Padilla'], year: 2026, venue: 'X, 8 November',
    url: 'https://x.com/theSamPadilla/article/2119497107446878510', type: 'blog',
  },
  {
    id: 'sun-physical-ai-december-2026', title: 'State of Physical AI 2026: Shovels become miners, miners become shovels',
    authors: ['Michelle Sun'], year: 2026, venue: 'Core Matter, 1 December',
    url: 'https://read.corematter.com/p/state-of-physical-ai-2026', type: 'blog',
  },
  {
    id: 'rechtman-incidental-data-2026', title: 'The secret third way to build a data business',
    authors: ['Yoni Rechtman'], year: 2026, venue: '99% Derisible, 4 December',
    url: 'https://99d.substack.com/p/building-an-incidental-producer', type: 'blog',
  },
  {
    id: 'johnson-archived-footage-2026', title: 'Embodied AI explained: why robots need first-person video',
    authors: ['Ashleigh Johnson'], year: 2026, venue: 'Motion56, 3 December', type: 'blog',
    url: 'https://motion56.com/insights/robotics/embodied-ai-explained',
  },
  {
    id: 'motion56-clip-removal-2026', title: 'Objections and takedown requests',
    authors: ['Motion56'], year: 2026, venue: 'Updated 16 October', type: 'docs',
    url: 'https://motion56.com/legal/objection-and-takedown',
  },
  {
    id: 'newsad-data-sales-2026', title: 'The Sirens of Data Sales',
    authors: ['Shelby Newsad'], year: 2026, venue: 'Biocene thoughts, 3 August',
    url: 'https://shelbyann.substack.com/p/the-sirens-of-data-sales', type: 'blog',
  },
  {
    id: 'rechtman-data-to-deployment-2026', title: 'Data to deployment',
    authors: ['Yoni Rechtman'], year: 2026, venue: '99% Derisible, 6 November',
    url: 'https://99d.substack.com/p/the-economy-is-the-corpus', type: 'blog',
  },
  {
    id: 'mind-rivian-factory-recordings', title: 'Our first robots are learning on the job',
    authors: ['Mind Robotics'], year: 2026, venue: 'Company account of data collection at Rivian', accessedOn: '2026-12-06',
    url: 'https://www.mindrobotics.com/', type: 'docs',
  },
  {
    id: 'quist-robot-leasing-2025', title: 'Lets Build Robots That Eat the World',
    authors: ['Will Quist'], year: 2025, venue: 'Snailmail by Slow Ventures',
    url: 'https://snailmail.slow.co/p/will-quist-lets-build-robots-that-eat-the-world', type: 'blog',
  },
  {
    id: 'figure-index-contributions', title: 'Index: contributions, uploads and payouts',
    authors: ['Figure AI'], year: 'n.d.', accessedOn: '2026-12-05', venue: 'Index contributor program',
    url: 'https://www.figure.ai/index-app', type: 'docs',
  },
  {
    id: 'mujoco-tendon-warning-2026', title: 'Fix three tendon armature bugs',
    authors: ['MuJoCo maintainers'], year: 2026, venue: 'MuJoCo development commit, 5 December 2026',
    url: 'https://github.com/google-deepmind/mujoco/commit/d6f805fc5ccf3e72d9bb90d71b4742fd921f86d0', type: 'docs',
  },
  {
    id: 'sudo-r1-picking-2026', title: '#sudo R1: Teaching Robots to Act, Starting from Simulation Alone',
    authors: ['sudo robotics team'], year: 2026, venue: 'sudo robotics', url: 'https://www.sudo.ai/blog/sudo-r1', type: 'blog',
  },
  {
    id: 'rlinf-diffusionart-libero-2026', title: 'DiffusionART on LIBERO Object and Spatial',
    authors: ['RLinf'], year: 2026, venue: 'Training configurations and results, revision 64d6d0b',
    url: 'https://github.com/RLinf/RLinf/blob/64d6d0b0804ada59898f90e72b8ca978004392e0/docs/source-en/rst_source/examples/diffusion_art.rst', type: 'docs',
  },
  {
    id: 'microduck-sensor-frame-2026', title: 'MJCF: ToF site parallel to the camera',
    authors: ['Pollen Robotics'], year: 2026, venue: 'Microduck model change 98',
    url: 'https://github.com/pollen-robotics/microduck_rl/pull/98', type: 'docs',
  },
  {
    id: 'hf-fall-open-source-2026', title: 'State of Open Source on Hugging Face: Fall 2026',
    authors: ['Ian Reynolds', 'Avijit Ghosh', 'Brigitte Tousignant', 'Adina Yakefu', 'Irene Solaiman'],
    year: 2026, venue: 'Hugging Face', url: 'https://huggingface.co/blog/huggingface/state-of-os-hf-fall-2026', type: 'blog',
  },
  {
    id: 'rlinf-arx5-2026', title: 'ARX X5',
    authors: ['RLinf'], year: 2026, venue: 'ARX5 integration, revision e8e673a',
    url: 'https://github.com/RLinf/RLinf/blob/e8e673a665f8ef229c8d619badc4671a028a2d7a/docs/source-en/rst_source/examples/embodied/arx5.rst', type: 'docs',
  },
  {
    id: 'openamrobot-rc1-2026', title: 'OpenAMRobot v2.0.0-rc.1 release notes',
    authors: ['OpenAMRobot'], year: 2026, venue: 'Digital Twin release candidate',
    url: 'https://github.com/openAMRobot/openamrobot-release/blob/22bc3dc402218b49b30478f7e18bbedd57f86156/release-metadata/v2.0.0-rc.1/RELEASE_NOTES.md', type: 'docs',
  },
  {
    id: 'expo-ft-code-2026', title: 'EXPO-FT and Real-Time EXPO-FT',
    authors: ['The EXPO-FT Authors'], year: 2026, venue: 'Training code, revision 88e9219',
    url: 'https://github.com/pd-perry/expo-ft/tree/88e9219cb307eef56fd9f36bf66a2d1f20a9570a', type: 'docs',
  },
  {
    id: 'bio-skin-palm-2026',
    title: 'Bio-Skin-Palm: An Open-Source Multimodal Tactile Sensor for the Palm of Dexterous Robotic Hands',
    authors: ['Haoran Guo', 'Sicheng Xiong', 'Ruilin Zhang', 'Haoyang Wang', 'Chenxi Xiao'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2611.35402',
    url: 'https://arxiv.org/abs/2611.35402', type: 'paper',
  },
  {
    id: 'bio-skin-build-files-2025',
    title: 'Bio-Skin multi-modal tactile sensor',
    authors: ['Haoran Guo', 'Haoyang Wang', 'Zhengxiong Li', 'Lingfeng Tao'],
    year: 2025, venue: 'Open_Bio-Skin repository', accessedOn: '2026-12-05',
    url: 'https://github.com/WilliamAlexanda/Open_Bio-Skin/blob/2a8eb9f7d00925d3cf74218d4c2754edc8d78199/README.md', type: 'docs',
  },
  {
    id: 'orca-platform-2026',
    title: 'ORCA: A Platform for Open-Source Dexterity Research',
    authors: ['Francesco Capuano', 'Maximilian Eberlein', 'Fabrice Bourquin', 'Clemens Claudio Christoph'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2606.14561',
    url: 'https://arxiv.org/abs/2606.14561', type: 'paper',
  },
  {
    id: 'orca-lite-legacy', title: 'ORCA Dexterity', authors: ['ORCA Dexterity'], year: 'n.d.', accessedOn: '2026-12-05',
    venue: 'Legacy orcahand lite configuration', url: 'https://www.orcahand.com/legacy/lite', type: 'docs',
  },
  {
    id: 'orca-v2-models',
    title: 'ORCA Dexterity', authors: ['ORCA Dexterity'], year: 'n.d.', accessedOn: '2026-12-05',
    venue: 'Hand configurations and starting prices',
    url: 'https://www.orcahand.com/models', type: 'docs',
  },
  {
    id: 'orca-v21-base-sheet',
    title: 'orcahand v2.1 base', authors: ['ORCA Dexterity'], year: 'n.d.', accessedOn: '2026-12-05',
    venue: 'Product datasheet',
    url: 'https://www.orcahand.com/docs/orcahand-v2.1-base-datasheet.pdf', type: 'docs',
  },
  {
    id: 'orca-v21-touch-sheet',
    title: 'orcahand v2.1 touch', authors: ['ORCA Dexterity'], year: 'n.d.', accessedOn: '2026-12-05',
    venue: 'Product datasheet, tactile sensing on page 2',
    url: 'https://www.orcahand.com/docs/orcahand-v2.1-touch-datasheet.pdf', type: 'docs',
  },
  {
    id: 'orca-hardware-files-2026',
    title: 'orcahand_hardware README', authors: ['ORCA Dexterity'], year: 2026,
    venue: 'Hardware design files, revision 0ce2646',
    url: 'https://github.com/orcahand/orcahand_hardware/blob/0ce26465a4f67c8ab3391cf157853ac24b1fb9c1/README.md', type: 'docs',
  },
  {
    id: 'robojev-video-judge-2026',
    title: 'RoboJev: An Open Vision-Language Judge for Robot Success Detection',
    authors: ['Josef Liyanjun Chen'], year: 2026, venue: 'arXiv preprint', arxiv: '2610.33718',
    url: 'https://arxiv.org/abs/2610.33718', type: 'paper',
  },
  {
    id: 'robojev-judge-weights-2026', title: 'RoboJev-27B',
    authors: ['Josef Chen'], year: 2026, venue: 'Model card, revision e0cf352',
    url: 'https://huggingface.co/josefchen/RoboJev-27B/blob/e0cf352efa857f97d929f11d60fa89e270484468/README.md', type: 'docs',
  },
  {
    id: 'robojev-judge-evaluation-2026', title: 'RoboJev-evals README',
    authors: ['Josef Chen'], year: 2026, venue: 'Episode and prediction release, revision 5605d71',
    url: 'https://huggingface.co/datasets/josefchen/RoboJev-evals/blob/5605d71129e4407c85381d2cefbc3c71ed8eeb71/README.md', type: 'docs',
  },
  {
    id: 'robojev-judge-code-2026', title: 'RoboJev',
    authors: ['Josef Chen'], year: 2026, venue: 'Inference code and LeRobot integration, revision 79a5e2f',
    url: 'https://github.com/josefchen/robojev/blob/79a5e2ff59e013e726d66166495be3e59ecf4235/README.md', type: 'docs',
  },
  {
    id: 'armnetbench-v01-2026', title: 'armnetbench_v01_robometer README',
    authors: ['Armnet'], year: 2026, venue: 'SO-101 evaluation dataset, revision 087b1d4',
    url: 'https://huggingface.co/datasets/armnet/armnetbench_v01_robometer/blob/087b1d4f42a4e2df4ca79a191a943a4f756865e7/README.md', type: 'docs',
  },
  {
    id: 'rbm-held-out-domains-2026', title: 'rbm-1m-ood',
    authors: ['Robometer'], year: 2026, venue: 'Held-out robot recordings, revision 3f3ee69',
    url: 'https://huggingface.co/datasets/robometer/rbm-1m-ood/blob/3f3ee69ecc0ee0db627684da7d599ec26d08175c/README.md', type: 'docs',
  },
  {
    id: 'jev-base-weights-2026', title: 'autotrust/AutoTrust-Decider-Pro-Vision-27B',
    authors: ['AutoTrust'], year: 2026, venue: 'Base model card, revision 9e53b8a',
    url: 'https://huggingface.co/autotrust/AutoTrust-Decider-Pro-Vision-27B/blob/9e53b8a809d2ab98e3e6a55b2b2dbf94b4c1e84a/README.md', type: 'docs',
  },
  {
    id: 'vifailback-release-2026', title: 'ViFailback Dataset (LeRobot)',
    authors: ['Sii-RHOS AI'], year: 2026, venue: 'Dataset release, revision 619791b',
    url: 'https://huggingface.co/datasets/sii-rhos-ai/vifailback-dataset-lerobot/blob/619791b94f61667333fe179d471051e0bca0e06f/README.md', type: 'docs',
  },
  {
    id: 'brodersen-balanced-accuracy-2010', title: 'The Balanced Accuracy and Its Posterior Distribution',
    authors: ['Kay Henning Brodersen', 'Cheng Soon Ong', 'Klaas Enno Stephan', 'Joachim M. Buhmann'],
    year: 2010, venue: 'International Conference on Pattern Recognition',
    url: 'https://kaybrodersen.github.io/publications/Brodersen_2010b_ICPR.pdf', type: 'paper',
  },
  {
    id: 'fawcett-roc-analysis-2006', title: 'An introduction to ROC analysis',
    authors: ['Tom Fawcett'], year: 2006, venue: 'Pattern Recognition Letters',
    url: 'https://doi.org/10.1016/j.patrec.2005.10.010', type: 'paper',
  },
  {
    id: 'guo-calibration-2017', title: 'On Calibration of Modern Neural Networks',
    authors: ['Chuan Guo', 'Geoff Pleiss', 'Yu Sun', 'Kilian Q. Weinberger'], year: 2017,
    venue: 'International Conference on Machine Learning', arxiv: '1706.04599',
    url: 'https://arxiv.org/abs/1706.04599', type: 'paper',
  },
  {
    id: 'saito-precision-recall-2015',
    title: 'The Precision-Recall Plot Is More Informative than the ROC Plot When Evaluating Binary Classifiers on Imbalanced Datasets',
    authors: ['Takaya Saito', 'Marc Rehmsmeier'], year: 2015, venue: 'PLOS ONE',
    url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432', type: 'paper',
  },
  {
    id: 'steerix-robo-jev-2026',
    title: 'robo-jev README', authors: ['Steerix Robotics'], year: 2026,
    venue: 'Software and benchmark, revision 9a41aec',
    url: 'https://github.com/STEERIX-home/robo-jev/blob/9a41aecff2253eadeab6b853b13436303713c7e4/README.md', type: 'docs',
  },
  {
    id: 'steerix-robo-jev-weights-2026',
    title: 'robo-jev 2B (v0.12)', authors: ['Steerix Robotics'], year: 2026,
    venue: 'Hugging Face model card, revision 3b38885',
    url: 'https://huggingface.co/Steerix-org/robo-jev-2b/blob/3b3888583e819fcd58350ec8ccd353c53814855b/README.md', type: 'docs',
  },
  {
    id: 'robojev-gate-evaluation-2026',
    title: 'Challenge Evaluation', authors: ['lykycy123'], year: 2026,
    venue: 'RoboJEV simulator evaluation, revision 2c920c2',
    url: 'https://github.com/lykycy123/RoboJEV/blob/2c920c29e5e76cc57908b3c05907d7c5d91565c1/docs/challenge-evaluation.md', type: 'docs',
  },
  {
    id: 'robojev-symbolic-kitchen-2026',
    title: 'RoboJev: Confidence-Gated Structured Decision Making for Long-Horizon Embodied Agents',
    authors: ['Guobao Tegong'], year: 2026, venue: 'Author’s project and implementation',
    url: 'https://robojev.github.io/', type: 'docs',
  },
  {
    id: 'aero-hand-licences-2026',
    title: 'Aero Hand Open Licensing Guide', authors: ['Chestnut Robotics'], year: 2026,
    venue: 'Hardware and software licenses, revision 7bb2f23',
    url: 'https://github.com/Chestnut-Robotics/aero-hand-open/blob/7bb2f23485a7d440960c21046da642de132b7745/LICENSE.md', type: 'docs',
  },
  {
    id: 'applied-impact-otir-2026',
    title: 'Applied Impact Robotics Raises $5 Million to Tackle One of Oil and Gas Inspection’s Toughest Challenges',
    authors: ['Applied Impact Robotics'], year: 2026, venue: 'Company announcement, 1 December',
    url: 'https://www.appliedimpactrobotics.com/post/applied-impact-robotics-raises-5-million-to-tackle-one-of-oil-and-gas-inspection-s-toughest-challen',
    type: 'press',
  },
  {
    id: 'enchanted-tools-sale-2026',
    title: 'Enchanted Tools - Recherche de repreneurs en plan de cession',
    authors: ['2M & Associés'], year: 2026, venue: 'Court-appointed administrator, sale notice',
    url: 'https://aj-2m.com/annonces/enchanted-tools-recherche-de-repreneurs-en-plan-de-cession', type: 'docs',
  },
  {
    id: 'miroki-montpellier-2026',
    title: 'Le robot Miroki en vedette lors du Microsoft AI Tour à Paris',
    authors: ['Institut du Cancer de Montpellier'], year: 2026, venue: 'Institut du Cancer de Montpellier',
    url: 'https://www.icm.unicancer.fr/fr/espace-presse/communiques-presse/le-robot-miroki-en-vedette-lors-du-microsoft-ai-tour-paris', type: 'press',
  },
  {
    id: 'basnet-factory-access-2026', title: 'India’s Physical AI Data Boom Has a Dirty Secret',
    authors: ['Ridhika Basnet'], year: 2026, venue: 'Analytics India Magazine, 3 December, updated 4 December',
    url: 'https://analyticsindiamag.com/deep-tech/indias-physical-ai-data-boom-has-a-dirty-secret', type: 'press',
  },
  {
    id: 'memories-upload-terms-2026', title: 'Memories Upload Terms of Service',
    authors: ['Memories.ai'], year: 2026, venue: 'Contributor agreement, 4 October, sections 6 and 7',
    url: 'https://upload.memories.ai/terms', type: 'docs',
  },
  {
    id: 'interlatent-ivy-qc-2026',
    title: 'Media credits',
    authors: ['Interlatent'], year: 2026, venue: 'Interlatent, public video quality checks',
    url: 'https://www.interlatent.com/assets/redesign/media-credits.html', type: 'docs',
  },
  {
    id: 'rapyuta-kokubu-picking-2026',
    title: 'Kokubu Hokkaido Doubles Picking Productivity With Rapyuta PA-AMR',
    authors: ['Rapyuta Robotics'], year: 2026, venue: 'Customer interview, Sapporo Logistics Center',
    url: 'https://www.rapyuta-robotics.com/use-cases/kokuba-productivity-with-rapyuta-pa-amr/', type: 'blog',
  },
  {
    id: 'proxy2policy-2026',
    title: 'Proxy2Policy: From a Single Image to Robot Policies via a Proxy Scene',
    authors: ['Aoxiang Gu', 'Wenlong Dong', 'Chao Tang', 'Dehao Huang', 'Guangcheng Chen', 'Zhitian Chen', 'Yanci Wen', 'Bolin Zou', 'Hong Zhang'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.00289',
    url: 'https://arxiv.org/abs/2612.00289', type: 'paper',
  },
  {
    id: 'agentic-data-curation-2026',
    title: 'Agentic Data Curation: Coding Agents Can Train Policies to Privileged-Code Success Rates',
    authors: ['Xinyue Zhu', 'Shuangyu Xie', 'Kaiyuan Chen', 'Uksang Yoo', 'Yuke Zhu', 'Linxi Fan', 'Spencer Huang', 'Ken Goldberg'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.06252',
    url: 'https://arxiv.org/abs/2612.06252', type: 'paper',
  },
  {
    id: 'oid-modular-repair-2026',
    title: 'O-ID Raises $1.2M To Build Fully Modular Humanoid Robots as Industries Brace for a Shortage of Millions of Workers',
    authors: ['Techstars'], year: 2026, venue: 'Techstars',
    url: 'https://www.techstars.com/blog/startup-spotlight/o-id-raises-1-2m-to-build-fully-modular-humanoid-robots-as-industries-brace-for-a-shortage-of-millions-of-workers', type: 'blog',
  },
  {
    id: 'oid-factory-trial-plan-2026',
    title: '現場で数分、モジュール交換で直せるヒューマノイドを開発するO-ID、プレシードラウンドで120万ドル（約2億円）を調達',
    authors: ['O-ID'], year: 2026, venue: 'O-ID company release, PR Times',
    url: 'https://prtimes.jp/main/html/rd/p/000000001.000194720.html', type: 'press',
  },
  {
    id: 'rivian-third-dimension-2026',
    title: 'Rivian Acquires Third Dimension AI, Inc. to Accelerate Advanced Scene Simulation for Autonomous Driving Technology Development',
    authors: ['Rivian'], year: 2026, venue: 'Rivian company release, Business Wire via Nasdaq',
    url: 'https://www.nasdaq.com/press-release/rivian-acquires-third-dimension-ai-inc-accelerate-advanced-scene-simulation', type: 'press',
  },
  {
    id: 'bleckmann-carousel-pilot-2026',
    title: 'Bleckmann continues to pioneer in the field of automation with its ‘robot arm’',
    authors: ['Bleckmann'], year: 2026, venue: 'Bleckmann',
    url: 'https://www.bleckmann.com/press/bleckmann-carrousel-ai-robotic-picking', type: 'press',
  },
  {
    id: 'kardex-bleckmann-putwall-2026',
    title: 'Bleckmann and Kardex Take the Next Step in Automated Fulfilment with CarouselAI',
    authors: ['Kardex'], year: 2026, venue: 'Kardex',
    url: 'https://www.kardex.com/en/company/news/bleckmann-and-kardex-take-the-next-step-in-automated-fulfilment-with-carouselai', type: 'press',
  },
  {
    id: 'olivaw-seed-2026',
    title: 'Why We Invested in Olivaw',
    authors: ['b2venture'], year: 2026, venue: 'b2venture',
    url: 'https://b2venture.vc/stories/why-we-invested-in-olivaw', type: 'blog',
  },
  {
    id: 'olivaw-product-2026',
    title: 'Robot Fleet Management Software & AI Operator',
    authors: ['Olivaw'], year: 'n.d.', accessedOn: '2026-12-04', venue: 'Olivaw',
    url: 'https://www.olivaw.ai/product', type: 'docs',
  },
  {
    id: 'serve-shared-space-2026',
    title: 'Serve Robotics Launches Shared-Space Foundation Model, Bringing End-to-End Autonomy to Sidewalks',
    authors: ['Serve Robotics'], year: 2026, venue: 'Serve Robotics',
    url: 'https://ir.serverobotics.com/news-releases/news-release-details/serve-robotics-launches-shared-space-foundation-model-bringing', type: 'press',
  },
  {
    id: 'lute-retail-support-2026',
    title: 'Lute raised $20M to put intelligence to work',
    authors: ['Paweł Budzianowski', 'Krzysztof Walas'],
    year: 2026,
    url: 'https://www.lute.one/news/seed/',
    type: 'blog',
  },
  {
    id: 'supervise-intervene-improve-2026',
    title: 'Supervise, Intervene, Improve: Interface Design for Human Oversight of Multiple Autonomous Robot Manipulators',
    authors: ['Enes Ulas Dincer', 'Gokay Toga', 'Atilla Alp Yavuz', 'Alexandra Nick', 'Barbara Deml', 'Gerhard Neumann'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2612.02316',
    url: 'https://arxiv.org/abs/2612.02316',
    type: 'paper',
  },
  {
    id: 'avr-intec-finishing-2026',
    title: 'Canadian AV&R and Italian INTEC ROBOTICS Join Forces to Build a Global Advanced Surface Finishing Platform',
    authors: ['AV&R'],
    year: 2026,
    venue: 'Company press release, December 4',
    url: 'https://avr-global.com/wp-content/uploads/2026/12/Press-release-AVR-Intec-New-Platform-FINAL-1.pdf',
    type: 'blog',
  },
  {
    id: 'crosswam-2026',
    title: 'CrossWAM: Imagine, Execute, Refine for Zero-Shot Cross-Embodiment Manipulation',
    authors: [
      'Qiwei Li', 'Jun Guo', 'Xicheng Gong', 'Nan Sun', 'Peiyan Li', 'Xinghang Li', 'Tao Kong',
      'Yadong Mu', 'Jiahuan Zhou',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2612.05268',
    url: 'https://arxiv.org/abs/2612.05268',
    type: 'paper',
  },
  {
    id: 'sagevla-a2-2026',
    title: 'SageVLA-A2: Zero-Shot Instruction Following with Unified Autoregressive Reasoning',
    authors: [
      'Haoxiang Ma', 'Jiahao Jiang', 'Liqun He', 'Xiaoxu Xu', 'Yuxiang Zhou', 'Ziyan He',
      'Jiafei Cao', 'Jiaqi Peng', 'Hangxu Liu', 'Guosheng Li', 'Zhaxizhuoma', 'Hongtao Zhang',
      'Yili Tang', 'Yunsong Zhou', 'Yang Tian', 'Junhao Cai', 'Yangkun Zhu', 'Yuan Gao', 'Xing Gao',
      'Dongzhan Zhou', 'Ming Zhou', 'Chunhua Shen', 'Yao Mu', 'Weinan Zhang',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2612.06090',
    url: 'https://arxiv.org/abs/2612.06090',
    type: 'paper',
  },
  {
    id: 'wet-op-bench-2026',
    title: 'Beyond Motion Execution: Benchmarking Embodied Agents on Wet-Lab Operations and Procedures',
    authors: [
      'Xing Gao', 'Jiantong Chen', 'Zihou Zhu', 'Yude Zou', 'Xinyu Li', 'Yifei Yao', 'Shuai Wang',
      'Zhaoyang Lyu', 'Jiafei Cao', 'Jianming Ma', 'Guanbo Jiao', 'Yukai Wang', 'Jian Mao',
      'Kaixu Chen', 'Xinyu Lian', 'Shengxin Zhang', 'Dong Wang', 'Dongzhan Zhou', 'Ning Gao',
      'Haoxiang Ma', 'Ningyu Yan', 'Bin Zhao', 'Weinan Zhang', 'Chunhua Shen',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2612.05836',
    url: 'https://arxiv.org/abs/2612.05836',
    type: 'paper',
  },
  {
    id: 'umi-bench-2026',
    title: 'UMI-Bench 1.0: An Open and Reproducible Real-World Benchmark for Tabletop Robotic Manipulation with UMI Data',
    authors: [
      'Shi Jin', 'Yuntian Wang', 'Yuhui Duan', 'Di Wu', 'Gaoqi Dong', 'Xiaohang Liu', 'Xiaotong Li',
      'Hongfei Jia', 'Zehao Zhang', 'Tianyu Wang', 'Zhongjie Jia', 'Yuanqi Yao', 'Chenjia Bai',
      'Zhaxizhuoma', 'Siao Liu', 'Nieqing Cao', 'Jin Wang', 'Chao Yu', 'Yan Ding',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2606.10382',
    url: 'https://arxiv.org/abs/2606.10382',
    type: 'paper',
  },
  {
    id: 'longbench-2026',
    title: 'LongBench: Evaluating Robotic Manipulation Policies on Real-World Long-Horizon Tasks',
    authors: [
      'Xueyao Chen', 'Jingkai Jia', 'Tong Yang', 'Yibo Fu', 'Wei Li', 'Wenqiang Zhang',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2604.16788',
    url: 'https://arxiv.org/abs/2604.16788',
    type: 'paper',
  },
  {
    id: 'gondor-pilot-2026',
    title: 'Gondor secures a £1.4m pre-seed round led by Project A to industrialise stone carving with robots and software',
    authors: ['Soapbox'],
    year: 2026,
    venue: 'Soapbox, December 3',
    url: 'https://www.soapbox.vc/feed/gondor-pre-seed',
    type: 'blog',
  },
  {
    id: 'sunrise-production-2026',
    title: 'Sunrise Robotics raises $40 million Series A led by Atomico to put intelligent robots to work on factory floors across Europe',
    authors: ['Sunrise Robotics'],
    year: 2026,
    venue: 'Company announcement via Heliad, December 1',
    url: 'https://www.heliad.com/highlights/sunrise-robotics-raises-40-million-series-a-led-by-atomico-to-put-intelligent-robots-to-work-on-factory-floors-across-europe',
    type: 'blog',
  },
  {
    id: 'application-oriented-evaluation-2026',
    title: 'Application-Oriented Evaluation of Embodied Manipulation: A Capability-Centered Review and Design Guide',
    authors: ['Yehui Yang', 'Zhongpu Xia', 'Wenrui Hu'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2612.01333',
    url: 'https://arxiv.org/abs/2612.01333',
    type: 'paper',
  },
  {
    id: 'newcombe-independent-proportions-1998',
    title: 'Interval estimation for the difference between independent proportions: comparison of eleven methods',
    authors: ['R. G. Newcombe'],
    year: 1998,
    venue: 'Statistics in Medicine',
    url: 'https://pubmed.ncbi.nlm.nih.gov/9595617/',
    type: 'paper',
  },
  {
    id: 'robodojo-verified-2026',
    title: 'Building More Reliable Robot Simulation and Evaluation: Lessons from RoboDojo',
    authors: ['RoboDojo Team'],
    year: 2026,
    accessedOn: '2026-12-04',
    venue: 'RoboDojo',
    url: 'https://robodojo-benchmark.com/report/simulation-lessons',
    type: 'docs',
  },
  {
    id: 'robodojo-egg-task-2026',
    title: 'RoboDojo Verified: Fill the egg holder, task and scoring rules',
    authors: ['RoboDojo Team'],
    year: 2026,
    accessedOn: '2026-12-04',
    venue: 'RoboDojo source code',
    url: 'https://github.com/RoboDojo-Benchmark/RoboDojo/blob/87c83151bcd040c9d22dfeb81873321b60e4f477/task/RoboDojo/tasks/fill_egg_holder.py',
    type: 'docs',
  },
  {
    id: 'phantom-success-2026',
    title: 'Phantom Success, Silent Failure: Auditing the Success Checkers of Simulated Manipulation Benchmarks',
    authors: ['Zirui Song', 'Jiadong Zhang', 'Zheng Lu', 'Xiaosong Ma', 'Xiaojun Chang', 'Xiuying Chen'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.25179',
    url: 'https://arxiv.org/abs/2611.25179',
    type: 'paper',
  },
  {
    id: 'padilla-eidon-data-sales-2026',
    title: 'Robotics Data is a Broken Business',
    authors: ['Sam Padilla'],
    year: 2026,
    accessedOn: '2026-11-20',
    venue: 'X',
    url: 'https://x.com/theSamPadilla/article/2102533979291443495',
    type: 'blog',
  },
  {
    id: 'sun-robot-data-economics-2026',
    title: 'The Economics of Robot Data: Building the Scale AI of Robotics',
    authors: ['Michelle Sun'],
    year: 2026,
    accessedOn: '2026-12-16',
    venue: 'X',
    url: 'https://x.com/michellelsun/article/2110072973923324010',
    type: 'blog',
  },
  {
    id: 'roboticscenter-seller-terms',
    title: 'Start Selling Robotics Data',
    authors: ['Robotics Center'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'Robotics Center',
    url: 'https://www.roboticscenter.ai/marketplace/sell',
    type: 'docs',
  },
  {
    id: 'cc-training-guide',
    title: 'Using CC-Licensed Works for AI Training',
    authors: ['Creative Commons'],
    year: 2025,
    accessedOn: '2026-12-16',
    venue: 'Creative Commons',
    url: 'https://creativecommons.org/using-cc-licensed-works-for-ai-training-2/',
    type: 'docs',
  },
  {
    id: 'ay-robots-sourcing',
    title: 'List the robot data you source instead of trading around it',
    authors: ['AY-Robots'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'AY-Robots',
    url: 'https://www.ay-robots.com/data-sourcing',
    type: 'docs',
  },
  {
    id: 'ay-robots-earnings',
    title: 'Compute for data: earn your GPU hours at the arm',
    authors: ['AY-Robots'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'AY-Robots',
    url: 'https://www.ay-robots.com/compute-for-data',
    type: 'docs',
  },
  {
    id: 'ay-robots-dataset-marketplace',
    title: 'Robotics Dataset Marketplace',
    authors: ['AY-Robots'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'AY-Robots',
    url: 'https://www.ay-robots.com/en/marketplace',
    type: 'docs',
  },
  // open-humanwam-2026: arXiv Atom API and abstract read 2026-11-12 (v1 4 Nov 2026; PKU, NUS, MIT, UCSB, NVIDIA).
  {
    id: 'open-humanwam-2026',
    title: 'Open-HumanWAM: An Open Recipe for Scaling Human and Robot Experience for Embodied Foundation Models',
    authors: ['Juncheng Ma', 'Jiaxin Li', 'Jiankai Tu', 'Bo Liang', 'Guodong Lv', 'Yufan Deng', 'Junzhe Tang', 'Liangzhu Yang', 'Chen Bian', 'Shukai Gong', 'Ye Huang', 'Yintianrun Zhang', 'Zicong Cao', 'Baohao Zhu', 'Jianxin Bi', 'Tengfei Yan', 'Yinyuan Zhang', 'Kewei Zhang', 'Xinglong Chen', 'Kaiqi Chen', 'Duomin Wang', 'Xiaotian Tang', 'Liang Tan', 'Li Li', 'Yuan Xu', 'Haosen Yang', 'Yuqi Wang', 'Jingfei Xia', 'Songyan Huang', 'Zhiyang Dou', 'Zhen Dong', 'Enze Xie', 'Wojciech Matusik', 'Tat-Seng Chua', 'Daquan Zhou'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.06817',
    url: 'https://arxiv.org/abs/2611.06817',
    type: 'paper',
  },
  // Sources for data-hardware/data-market (The Robot Data Market), opened and checked 2026-11-14.
  // pyrua-datafarm-2026: arXiv abstract and HTML read 2026-11-14 (v1 3 Nov 2026). "about $290 per usable
  // hour of data by our calculation ... ($190–520 across the assumptions ...), before any robot, venue, or
  // setup cost"; China "a quote we obtained ... about RMB 800 ($117) per hour"; generated data "$107 on
  // average ... each further hour costs $81".
  {
    id: 'pyrua-datafarm-2026',
    title: 'PyRUA-DataFarm: LLM Agent as a Cost-Efficient Teleoperator for Real-Ready Robot Data',
    authors: ['Kewei Zhang', 'Juncheng Ma', 'Guodong Lv', 'Duomin Wang', 'Feixiang Ruan', 'Ruiyang Si', 'Chuanrui Zhang', 'Yuxuan Chen', 'Hao Chen', 'Yichen Liu', 'Yintianrun Zhang', 'Yufan Deng', 'Enze Xie', 'Daquan Zhou'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.05320',
    url: 'https://arxiv.org/abs/2611.05320',
    type: 'paper',
  },
  // cls-data-price-investigation-2026: read 2026-11-14 (dated 2026-11-11). STAR Market Daily investigation,
  // source line Cailian Press; byline names no reporter. Real-robot list price up to RMB 1,000, raw monocular
  // data RMB 5 to 10 an hour (an industry veteran quoted under a pseudonym), collector pay about RMB 8; Lingyu CEO Jin Ge's reference prices; >70 training grounds
  // open and 40+ planned by June 2026; Shao Tianlan's September criticism.
  {
    id: 'cls-data-price-investigation-2026',
    title: '具身数据采集价格迷雾调查：千元报价，8元时薪，差价去哪了？',
    authors: ['Cailian Press'],
    year: 2026,
    venue: '21st Century Business Herald, from Cailian Press (STAR Market Daily), 2026-11-11',
    url: 'https://m.21jingji.com/article/20261111/herald/4fb59aec91c1d17ef8059497e7a2b001.html',
    type: 'press',
  },
  // beijing-daily-data-collectors-2026: read 2026-11-14 (dated 2026-09-04). Jiyuan Zhihang pays
  // "有效采集时薪为70元"; an agency-placed collector earned "每小时薪资15元". No reporter named.
  {
    id: 'beijing-daily-data-collectors-2026',
    title: '具身智能产业发展打开灵活就业新通道',
    authors: ['Beijing Daily'],
    year: 2026,
    venue: 'Xinhuanet, from Beijing Daily, 2026-09-04',
    url: 'https://www.news.cn/tech/20260904/8b947072714f4f3ebe72c7fb9a092c0f/c.html',
    type: 'press',
  },
  // techxingqiu-data-collectors-2026: read 2026-11-14 from m.36kr.com (published 2026-07-13). Byline 林京,
  // Tech Xingqiu, republished by 36Kr: collectors cost "时薪30元", resold at "300-500元/小时".
  {
    id: 'techxingqiu-data-collectors-2026',
    title: '我给机器人当“燃料”：叠衣服时薪30元，卖数据估值150亿',
    authors: ['Jing Lin'],
    year: 2026,
    venue: '36Kr, from Tech Xingqiu, 2026-07-13',
    url: 'https://36kr.com/p/3893319165360899',
    type: 'press',
  },
  // jiazi-data-collection-2026: read 2026-11-14 from m.36kr.com (published 2026-06-25). Byline 卫琳聪,
  // Jiazi Guangnian, republished by 36Kr. Beijing humanoid center data lead 夏华林: capacity "十几万小时" a
  // year, "一小时售价500到1000元", customers mainly leading robot firms and model companies, 120+ robots.
  {
    id: 'jiazi-data-collection-2026',
    title: '具身数据采集产业链调查：被机器人采集的人',
    authors: ['Lincong Wei'],
    year: 2026,
    venue: '36Kr, from Jiazi Guangnian, 2026-06-25',
    url: 'https://36kr.com/p/3868536772236297',
    type: 'press',
  },
  // nbd-galaxea-data-cost-2026: read 2026-11-14 (dated 2026-06-17). Byline 每经记者 可杨. Galaxea CEO:
  // human-centric collection RMB 50-100/h, robot-centric about RMB 250/h, industry average RMB 100-150/h.
  {
    id: 'nbd-galaxea-data-cost-2026',
    title: '具身智能“卷”数据：行业共识质量为先 多样性和流通性仍有不足',
    authors: ['Yang Ke'],
    year: 2026,
    venue: 'Sina Finance, from National Business Daily, 2026-06-17',
    url: 'https://finance.sina.com.cn/roll/2026-06-17/doc-inicrume5928552.shtml',
    type: 'press',
  },
  // yicai-mifeng-2026: read 2026-11-14 (dated 2026-04-17). Yicai report, no reporter named. Mifeng CEO Yao
  // Maoqing: real-robot data "每小时500元至1000元"; MEgo robot-free hardware; ten-million-hour ("千万小时级")
  // data capacity in 2026.
  {
    id: 'yicai-mifeng-2026',
    title: '智元生态再扩容，旗下觅蜂科技抢滩具身智能数据赛道',
    authors: ['Yicai'],
    year: 2026,
    venue: 'Sina Tech, from Yicai, 2026-04-17',
    url: 'https://finance.sina.com.cn/tech/roll/2026-04-17/doc-inhuuimk6582970.shtml',
    type: 'press',
  },
  // huxiu-collection-centers-2026: read 2026-11-14 (dated 2026-09-20). Byline 易玉琴. 106 publicly disclosed
  // centralized centers to August 2026, 84 operating without a stable business loop; real-robot data RMB
  // 500-1,000/h, UMI-style RMB 300-400, simulated synthetic RMB 200-500; few repeat buyers.
  {
    id: 'huxiu-collection-centers-2026',
    title: '遍地开花的数采中心，开始批量露馅',
    authors: ['Yuqin Yi'],
    year: 2026,
    venue: 'Huxiu, 2026-09-20',
    url: 'https://www.huxiu.com/article/4892109.html',
    type: 'press',
  },
  // cls-miit-data-cost-2026: read 2026-11-14 (dated 2026-11-08). Byline 付静, Cailian Press, republished by
  // Huxiu. Li Shuai, deputy director of the AI center at MIIT's Fifth Electronics Research Institute, at
  // Wuzhen: effective stock a million hours against demand of a hundred million; real-robot data costs RMB
  // 500-1,000 an hour.
  {
    id: 'cls-miit-data-cost-2026',
    title: '具身智能数据赛道“变天”',
    authors: ['Jing Fu'],
    year: 2026,
    venue: 'Huxiu, from Cailian Press, 2026-11-08',
    url: 'https://www.huxiu.com/article/4903954.html',
    type: 'press',
  },
  // npr-robot-data-workers-2026: read 2026-11-14 (dated 2026-10-14). Objectways pays hundreds across India;
  // one recorder earns "about $2.60 an hour".
  {
    id: 'npr-robot-data-workers-2026',
    title: 'These workers help train robots who could one day steal their jobs',
    authors: ['Diaa Hadid'],
    year: 2026,
    venue: 'NPR',
    url: 'https://www.npr.org/2026/10/14/g-s1-146907/these-workers-help-train-robots-who-could-one-day-steal-their-jobs',
    type: 'press',
  },
  // globe-gig-robot-data-2026: read 2026-11-14 (dated 2026-10-09). Atlas Capture US$2.86 and US$2.94 an hour
  // of approved footage; Human Motion Data 38,000 h from 3,900 contributors, US$3 per approved hour; XDOF
  // raised US$70-million this year, "arm farms" in Southeast Asia.
  {
    id: 'globe-gig-robot-data-2026',
    title: 'Startups are hiring low-paid gig workers to train robots on manual labour',
    authors: ['Joe Castaldo'],
    year: 2026,
    venue: 'The Globe and Mail',
    url: 'https://www.theglobeandmail.com/business/article-startups-are-hiring-low-paid-gig-workers-to-train-robots-on-manual/',
    type: 'press',
  },
  // mittr-micro1-gig-2026: read 2026-11-14 (dated 2026-04-01). A Micro1 recorder in Nigeria "is paid $15 an
  // hour".
  {
    id: 'mittr-micro1-gig-2026',
    title: 'The gig workers who are training humanoid robots at home',
    authors: ['Michelle Kim'],
    year: 2026,
    venue: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/2026/04/01/1134863/humanoid-data-training-gig-economy-2026-breakthrough-technology/',
    type: 'press',
  },
  // cnn-micro1-2026: read 2026-11-14 (dated 2026-04-04). Micro1: about 4,000 recorders in 71 countries
  // sending more than 160,000 hours of video a month.
  {
    id: 'cnn-micro1-2026',
    title: 'How filming your chores could train the android butlers of the future',
    authors: ['Stephanie Yang'],
    year: 2026,
    venue: 'CNN Business',
    url: 'https://www.cnn.com/2026/04/04/tech/humanoid-robot-training-jobs-intl-hnk-dst',
    type: 'press',
  },
  // bi-robot-data-labor-2026: read 2026-11-14 (dated 2026-10-15). Shift pays more than 35,000 people, "up to
  // $30 an hour", about $10 million paid out in 2026 (CEO Bercan Kilic).
  {
    id: 'bi-robot-data-labor-2026',
    title: 'Inside the global race to train robots on human work',
    authors: ['Rya Jetha'],
    year: 2026,
    venue: 'Business Insider',
    url: 'https://www.businessinsider.com/ai-companies-human-workers-robot-training-data-2026-10',
    type: 'press',
  },
  // scale-physical-ai-2025: read 2026-11-14 (dated 2025-09-24). "more than 100,000 production hours
  // completed at our prototyping laboratory in San Francisco"; customers Physical Intelligence, Generalist
  // AI, Cobot.
  {
    id: 'scale-physical-ai-2025',
    title: 'Expanding Our Data Engine for Physical AI',
    authors: ['Ben Levin'],
    year: 2025,
    venue: 'Scale AI blog',
    url: 'https://scale.com/blog/physical-ai',
    type: 'blog',
  },
  // mecka-series-b-2026: read 2026-11-14 (dated 2026-10-07; byline "Josh, Jason and the Mecka team"). Own
  // multi-sensor hardware; run-rate revenue over $100 million in June 2026; "multiple Mag 7 companies".
  {
    id: 'mecka-series-b-2026',
    title: 'Mecka raises $60M Series B led by Sequoia Capital',
    authors: ['Mecka'],
    year: 2026,
    venue: 'Mecka news',
    url: 'https://www.mecka.ai/news/series-b',
    type: 'press',
  },
  // technode-genrobot-2026: read 2026-11-14 (dated 2026-11-02). $100 million Series A+, disclosed 2 November;
  // recording systems for human demonstrations and the Matrix platform.
  {
    id: 'technode-genrobot-2026',
    title: 'Robot-training data startup GenRobot AI raises $100 million in Series A+ funding',
    authors: ['TechNode Feed'],
    year: 2026,
    venue: 'TechNode',
    url: 'https://technode.com/2026/11/02/robot-training-data-startup-genrobot-ai-raises-100-million-in-series-a-funding/',
    type: 'press',
  },
  // abc-130k-card-2026: Hugging Face card read 2026-11-14: 3,590.7 hours, 130,703 episodes on two-arm YAM
  // stations, "Released under the Apache License 2.0", gated by accepted conditions; "the largest open-source
  // robot teleoperation dataset".
  {
    id: 'abc-130k-card-2026',
    title: 'ABC-130k',
    authors: ['XDOF'],
    year: 2026,
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/XDOF/ABC-130k',
    type: 'docs',
  },
  // abc-behavior-cloning-2026: arXiv abstract read 2026-11-15 (v1 25 Jun 2026, the only version).
  // "ABC-130K: the largest open-source teleoperation dataset to date, featuring 3,500 hours of data
  // spanning over 130K episodes across 195 diverse tasks"; "We also release 400 hours of sim-teleop data".
  // Not the 2018 CAD-model dataset ABC (abc-models-2018).
  {
    id: 'abc-behavior-cloning-2026',
    title: 'Scalable Behavior Cloning with Open Data, Training, and Evaluation',
    authors: [
      'Arthur Allshire', 'Himanshu Gaurav Singh', 'Ritvik Singh', 'Adam Rashid', 'Hongsuk Choi',
      'David McAllister', 'Justin Yu', 'Yiyuan Chen', 'Huang Huang', 'Pieter Abbeel', 'Xi Chen',
      'Rocky Duan', 'Phillip Isola', 'Jitendra Malik', 'Fred Shentu', 'Guanya Shi', 'Philipp Wu',
      'Angjoo Kanazawa',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2606.27375',
    url: 'https://arxiv.org/abs/2606.27375',
    type: 'paper',
  },
  // roboticscenter-marketplace: read 2026-12-05 (undated page; operator DeepAware, Inc., per the page's
  // structured data). 26 datasets priced per recorded hour, 10-hour minimum: egocentric $90-270,
  // teleoperation $450-1,200, handheld gripper $375-600, motion capture $250-900, hands and tactile
  // $225-1,800.
  {
    id: 'roboticscenter-marketplace',
    title: 'Robotics Data Marketplace: Buy Robot Training Data',
    authors: ['Robotics Center'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'Robotics Center',
    url: 'https://www.roboticscenter.ai/marketplace',
    type: 'docs',
  },
  // restofworld-china-data-centers-2026: read 2026-11-14 (dated 2026-01-07). Citing Interact Analysis: by
  // December more than 40 state-owned centers announced, about two dozen operating.
  {
    id: 'restofworld-china-data-centers-2026',
    title: 'In Chinese data factories, workers teach humanoid robots boring tasks',
    authors: ['Viola Zhou'],
    year: 2026,
    venue: 'Rest of World',
    url: 'https://restofworld.org/2026/china-robots-training-centers-workers/',
    type: 'press',
  },
  // standard-umi-collectors-2026: read 2026-11-14 (dated 2026-08-19; no reporter named). UMI data
  // collectors offered "around 20 yuan (HK$22) an hour or 200 yuan a day"; at least 30 data-collection
  // facilities by the end of 2025.
  {
    id: 'standard-umi-collectors-2026',
    title: 'China’s embodied AI boom fuels demand for human-collected training data',
    authors: ['The Standard'],
    year: 2026,
    venue: 'The Standard (Hong Kong)',
    url: 'https://www.thestandard.com.hk/china/article/340377/Chinas-embodied-AI-boom-fuels-demand-for-human-collected-training-data',
    type: 'press',
  },
  // interact-analysis-centers-2026: read 2026-11-14 (dated 2026-05-27). At end-April 2026 at least 90
  // centers operating or planned, at least 64 of them operating; scope: state-backed centers plus larger
  // company centers, no university labs.
  {
    id: 'interact-analysis-centers-2026',
    title: '中国国内の90カ所超のヒューマノイドロボット向けデータ収集センターを総覧する',
    authors: ['Interact Analysis'],
    year: 2026,
    venue: 'Interact Analysis on note, 2026-05-27',
    url: 'https://note.com/interactanalysis/n/n0de3a347c001',
    type: 'blog',
  },
  // sedaily-kimm-data-factory-2026: read 2026-11-14 (dated 2026-11-03). Byline printed "Cho Yun-Jin",
  // recorded given name first so the chip prints the family name. KIMM operates 12 humanoids.
  {
    id: 'sedaily-kimm-data-factory-2026',
    title: 'Korea Opens First Data Factory to Train Humanoid Robots',
    authors: ['Yun-Jin Cho'],
    year: 2026,
    venue: 'Seoul Economic Daily',
    url: 'https://en.sedaily.com/business/2026/11/03/korea-opens-first-data-factory-to-train-humanoid-robots',
    type: 'press',
  },
  // latimes-encord-2026: read 2026-11-14 (dated 2026-05-31). "Encord charges clients up to $1,000 per hour
  // for training data"; clients Toyota Research Institute and Weave.
  {
    id: 'latimes-encord-2026',
    title: 'How Silicon Valley robot training and teleoperating startups are teaching humanoids to do everyday tasks',
    authors: ['Nilesh Christopher'],
    year: 2026,
    venue: 'Los Angeles Times',
    url: 'https://www.latimes.com/business/story/2026-05-31/how-silicon-valley-robot-training-teleoperating-startups-are-teaching-humanoids-to-do-everyday-tasks',
    type: 'press',
  },
  // The seller lists the corpus volume and a starting purchase price without specifying the hours in that offer.
  {
    id: 'unidata-datarade-egocentric',
    title: 'Egocentric Video Dataset: 4,050 Hours of First-Person Videos for Physical AI, Robotics & Egocentric Vision',
    authors: ['Unidata'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'Datarade',
    url: 'https://datarade.ai/data-products/egocentric-video-dataset-239-3-hours-for-egocentric-action-unidata',
    type: 'docs',
  },
  // pi-robot-operator-posting: read 2026-11-14 (live posting). "Compensation: $25/hour".
  {
    id: 'pi-robot-operator-posting',
    title: 'Robot Operator',
    authors: ['Physical Intelligence'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'Physical Intelligence careers (Ashby)',
    url: 'https://jobs.ashbyhq.com/physicalintelligence/eb3ed968-630f-429a-9e44-5508b77d554b',
    type: 'docs',
  },
  // onex-senior-operator-posting: read 2026-11-14 (job-board copy; 1X's own page redirected). San Carlos,
  // CA, "36-46 Hourly".
  {
    id: 'onex-senior-operator-posting',
    title: 'Senior Operator - Data Collection (Day Shift)',
    authors: ['1X Technologies'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'Built In San Francisco',
    url: 'https://www.builtinsf.com/job/senior-operator-data-collection-day-shift/9043676',
    type: 'docs',
  },
  // ay-robots-pricing: read 2026-11-14 (undated page). Operator pay: Beginner EUR 6-10, Skilled EUR 10-15,
  // Expert EUR 15-22 an hour; rates vary by region.
  {
    id: 'ay-robots-pricing',
    title: 'Pricing - Pay-Per-Hour Robot Teleoperation',
    authors: ['AY-Robots'],
    year: 'n.d.',
    accessedOn: '2026-12-16',
    venue: 'AY-Robots',
    url: 'https://www.ay-robots.com/en/pricing',
    type: 'docs',
  },
  // techcrunch-human-archive-2026: read 2026-11-14 (dated 2026-05-26). "base rate of $1 per hour"; more than
  // 1,000 active headsets; $8.2 million raised.
  {
    id: 'techcrunch-human-archive-2026',
    title: 'This startup is betting India’s gig economy can train the world’s robots',
    authors: ['Ivan Mehta'],
    year: 2026,
    venue: 'TechCrunch',
    url: 'https://techcrunch.com/2026/05/26/human-archive-taps-into-indias-services-startups-to-collect-data-for-physical-ai/',
    type: 'press',
  },
  // The same URL now describes project-specific quotes for accepted output.
  {
    id: 'exylos-pricing-2026',
    title: 'EXYLOS VR Egocentric Dataset Pricing: What Shapes a Quote',
    authors: ['Vadym Lorens'],
    year: 2026,
    accessedOn: '2026-12-16',
    venue: 'EXYLOS blog',
    url: 'https://www.exylos.ai/blog/exylos-vr-egocentric-dataset-pricing/',
    type: 'blog',
  },
  // xperience-10m-card-2026: Hugging Face card read 2026-11-14 (creator Ropedia; card citation year 2026).
  // 10,000 hours; "released for research and other non-commercial uses"; access reviewed manually.
  {
    id: 'xperience-10m-card-2026',
    title: 'Xperience-10M',
    authors: ['Ropedia'],
    year: 2026,
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/ropedia-ai/xperience-10m',
    type: 'docs',
  },
  // open-humanwam-50k-card-2026: Hugging Face card read 2026-11-14. "This project's original contributions
  // are released under the Apache License 2.0. The underlying third-party datasets remain subject to their
  // original licenses and terms."
  {
    id: 'open-humanwam-50k-card-2026',
    title: 'Open-HumanWAM-50K',
    authors: ['DAGroup-PKU'],
    year: 2026,
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/DAGroup-PKU/Open-HumanWAM-50K',
    type: 'docs',
  },
  // egodex-repo: GitHub README read 2026-11-14 (github.com/apple/ml-egodex redirects here). 829 hours; "The
  // dataset is available under CC-by-NC-ND terms."
  {
    id: 'egodex-repo',
    title: 'EgoDex: Learning Dexterous Manipulation from Large-Scale Egocentric Video',
    authors: ['Apple'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'GitHub repository apple-aiml-research/ml-egodex',
    url: 'https://github.com/apple-aiml-research/ml-egodex',
    type: 'docs',
  },
  // techtimes-tesla-optimus-data-2026: read 2026-11-14 (dated 2026-09-29). "According to The Information,
  // Tesla has accumulated more than 500,000 hours of Optimus training data ... from a person familiar with
  // the company's efforts rather than a public Tesla disclosure."
  {
    id: 'techtimes-tesla-optimus-data-2026',
    title: 'Tesla’s Robot Future Runs Into a Human Problem: Some Workers Pushed Back on Training Optimus',
    authors: ['Grace Hisona'],
    year: 2026,
    venue: 'TechTimes',
    url: 'https://www.techtimes.co.uk/tesla-workers-optimus-training-data-production-1808825',
    type: 'press',
  },
  // jd-data-center-2026: read 2026-11-14 (dated 2026-03-16, source Southern Finance). JD.com targets 5
  // million hours of real-scene human video within a year and over 10 million within two.
  {
    id: 'jd-data-center-2026',
    title: '京东将建成全球最大具身数据采集中心',
    authors: ['Southern Finance'],
    year: 2026,
    venue: 'Eastmoney, from Southern Finance, 2026-03-16',
    url: 'https://finance.eastmoney.com/a/202603163673254172.html',
    type: 'press',
  },
  // jiangsu-data-exchange-2026: read 2026-11-14 (dated 2026-01-06; reporter 万承源). Jiangsu Data Exchange's
  // "全国首例具身智能数据集场内交易", about 25,000 structured records; no price given.
  {
    id: 'jiangsu-data-exchange-2026',
    title: '全国首例具身智能数据集场内交易在江苏完成，可“培训”机器人保姆',
    authors: ['Chengyuan Wan'],
    year: 2026,
    venue: 'Yangtse Evening Post (yzwb.net), 2026-01-06',
    url: 'https://www.yzwb.net/news/jiangsu/202601/t20260106_308264.html',
    type: 'press',
  },
  // robopilots-providers-2026: read 2026-11-14 (dated 2026-11-11). RoboPilots' own guide: its operators at "a
  // starting price of $12 an hour".
  {
    id: 'robopilots-providers-2026',
    title: 'Teleoperation service providers compared (2026): managed operators, data labs and software',
    authors: ['RoboPilots'],
    year: 2026,
    venue: 'RoboPilots guides',
    url: 'https://www.robopilots.ai/guides/teleoperation-service-providers',
    type: 'blog',
  },
  // maxinsights-seed-2026: Business Wire release read 2026-11-14 on Yahoo Finance (corrected release dated
  // 2026-10-26; announced 22 Oct). $30 million seed led by PeakXV; MaxGlove. No hour count.
  {
    id: 'maxinsights-seed-2026',
    title: 'Waymo, Google and Microsoft Alums Raise $30M to Build the Data Layer for Physical AI',
    authors: ['Maxinsights'],
    year: 2026,
    venue: 'Business Wire, via Yahoo Finance',
    url: 'https://finance.yahoo.com/technology/ai/articles/waymo-google-microsoft-alums-raise-160000050.html',
    type: 'press',
  },
  // ecb-reference-rates-2026-11-13: read 2026-11-14 (rates of 13 November 2026: US dollar 1.1052, Chinese
  // yuan renminbi 7.3738 per euro, so RMB 1 = $0.1499).
  {
    id: 'ecb-reference-rates-2026-11-13',
    title: 'Euro foreign exchange reference rates for 13 November 2026 (CSV)',
    authors: ['European Central Bank'],
    year: 2026,
    venue: 'European Central Bank, rates of 13 November 2026',
    url: 'https://data-api.ecb.europa.eu/service/data/EXR/D.USD+CNY.EUR.SP00.A?startPeriod=2026-11-13&endPeriod=2026-11-13&format=csvdata',
    type: 'docs',
  },
  // airoa-0-2026: AIRoA news release read 2026-11-12 (dated 2026-11-06).
  {
    id: 'airoa-0-2026',
    title: 'AIRoA Releases "AIRoA-0" Robot Foundation Model',
    authors: ['AI Robot Association (AIRoA)'],
    year: 2026,
    venue: 'AIRoA news',
    url: 'https://airoa.org/updates/20261106/832/',
    type: 'press',
  },
  // meituan-mr0-2026: arXiv Atom API and abstract read 2026-11-12 (v1 5 Nov 2026).
  {
    id: 'meituan-mr0-2026',
    title: 'Meituan-Robotics-0: A Vision-Language-Action Foundation Model for Desktop Manipulation',
    authors: ['Meituan Robotics Team', 'Caicheng Wang', 'Chen Zhao', 'Chengpeng Jin', 'Duo Xu', 'Fengjiao Chen', 'Guanglu Wan', 'Heqing Yang', 'Jia Wang', 'Jiacong Zhou', 'Jie Hu', 'Jiyuan Ru', 'Lingfeng Zhang', 'Linjiang Huang', 'Manyuan Zhang', 'Ningchu Liu', 'Shijie Zhou', 'Si Liu', 'Shuo Li', 'Tianyi Zhang', 'Xi Zhang', 'Xin Chen', 'Xuezhi Cao', 'Xunliang Cai', 'Yanbin Zeng', 'Yang Yang', 'Yang Yi', 'Yanli Tan', 'Yifu Xu', 'Yimeng Jia', 'Yuchen Tang', 'Yuchen Xie', 'Yuxiang Zheng', 'Zerwei Chng', 'Zilong Huang', 'Zipeng Ye', 'Ziyuan Qin', 'Ziqin Wang'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.08577',
    url: 'https://arxiv.org/abs/2611.08577',
    type: 'paper',
  },
  // goldberg-agentic-robotics-2026: Berkeley News article read 2026-11-12 (dated 9 Nov 2026).
  {
    id: 'goldberg-agentic-robotics-2026',
    title: "Recent advances in AI are creating a 'paradigm shift' for robotics",
    authors: ['Jason Pohl'],
    year: 2026,
    venue: 'Berkeley News',
    url: 'https://news.berkeley.edu/2026/11/09/recent-advances-in-ai-are-creating-a-paradigm-shift-for-robotics/',
    type: 'press',
  },
  // lafan1-2021: arXiv Atom API read 2026-11-12; the paper that released the Ubisoft LaFAN1 dataset.
  {
    id: 'lafan1-2021',
    title: 'Robust Motion In-betweening',
    authors: ['Félix G. Harvey', 'Mike Yurick', 'Derek Nowrouzezahrai', 'Christopher Pal'],
    year: 2021,
    venue: 'arXiv preprint',
    arxiv: '2102.04942',
    url: 'https://arxiv.org/abs/2102.04942',
    type: 'paper',
  },
  // motion-x-plus-plus-2025: arXiv Atom API read 2026-11-12.
  {
    id: 'motion-x-plus-plus-2025',
    title: 'Motion-X++: A Large-Scale Multimodal 3D Whole-body Human Motion Dataset',
    authors: ['Yuhong Zhang', 'Jing Lin', 'Ailing Zeng', 'Guanlin Wu', 'Shunlin Lu', 'Yurong Fu', 'Yuanhao Cai', 'Ruimao Zhang', 'Haoqian Wang', 'Lei Zhang'],
    year: 2025,
    venue: 'arXiv preprint',
    arxiv: '2501.05098',
    url: 'https://arxiv.org/abs/2501.05098',
    type: 'paper',
  },
  // zero-hlm-2026: arXiv Atom API and HTML read 2026-11-15 (v1 26 Oct 2026). Table 8: Real-Only(100) 46.7,
  // Sim-Ours(800) 66.7 mean full-task success over Tasks A to C, 20 real trials a task; Table 9: pooled
  // Expanded success 23.0 against 69.0 over 100 trials. GR00T N1.7 fine-tuned in every setting.
  {
    id: 'zero-hlm-2026',
    title: 'Zero-HLM: Generalizable Humanoid Loco-Manipulation without Real Robot Data',
    authors: ['Dianyi Yang', 'Mengya Liu', 'Zhumei Wang', 'Yu Liu', 'Xiaochen Zhang', 'Yixuan Li', 'Le Ma', 'Yuhang Yang', 'Weiqi Huang', 'Wei Liang', 'Baoxiong Jia', 'Siyuan Huang'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.35075',
    url: 'https://arxiv.org/abs/2610.35075',
    type: 'paper',
  },
  // simvla-2026: arXiv Atom API and HTML read 2026-11-15 (v1 8 Oct 2026). Table 13 (mock kitchen ID,
  // 20 trials a task): binary successes SimVLA 9+6+6+9+8 = 38, pi0.5 on 50 demos 33, on 200 demos 58.
  // Table 17 (pantry 3 tasks x 20, real home 2 tasks x 10): SimVLA 26 + 9 = 35, pi0.5 on 50 0, on 200 3.
  {
    id: 'simvla-2026',
    title: 'SimVLA: Zero-Shot Sim-to-Real VLA Learning for Mobile Manipulation',
    authors: ['Kyoungin Baik', 'Youngwoon Lee'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.11248',
    url: 'https://arxiv.org/abs/2610.11248',
    type: 'paper',
  },
  // apple-halo-2026: arXiv Atom API and HTML read 2026-11-15 (v1 4 Nov 2026), Apple. Abstract: "a 91%
  // success rate across 360 trials in six unmapped real-world environments"; Table II single-task real
  // mean 91 over six skills, 10 trials per skill per environment, Unitree G1. No real-data baseline.
  // No robot demonstrations, but human ones: App. A3 and Table IV take Crawl and Crouch keyframes from
  // phone videos of a person and Push from a motion-capture recording of a person.
  // Not to be confused with halo-payload-2026 (payload estimation).
  {
    id: 'apple-halo-2026',
    title: 'Perceptive Humanoid Motion from Simulation',
    authors: ['Siyuan Hu', 'Abulikemu Abuduweili', 'Yue Meng', 'Shipeng Liu', 'Quentin Leboutet', 'Chen Chen', 'Matthias Müller', 'Vladlen Koltun'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.06908',
    url: 'https://arxiv.org/abs/2611.06908',
    type: 'paper',
  },
  // oxe-auge-2025: arXiv Atom API and abstract read 2026-11-12 (v1 15 Dec 2025); ICML 2026 poster page
  // (icml.cc/virtual/2026/poster/64619) lists it.
  {
    id: 'oxe-auge-2025',
    title: 'OXE-AugE: A Large-Scale Robot Augmentation of OXE for Scaling Cross-Embodiment Policy Learning',
    authors: ['Guanhua Ji', 'Harsha Polavaram', 'Lawrence Yunliang Chen', 'Sandeep Bajamahal', 'Zehan Ma', 'Simeon Adebola', 'Chenfeng Xu', 'Ken Goldberg'],
    year: 2025,
    venue: 'ICML 2026',
    arxiv: '2512.13100',
    url: 'https://arxiv.org/abs/2512.13100',
    type: 'paper',
  },
  // human-1m-100k-2026: Hugging Face dataset card read 2026-11-12 (created 2026-11-04; license CC BY 4.0;
  // "100,000 hours / Open-source subset"; 3,405,573 episodes; 41,288 collector IDs).
  {
    id: 'human-1m-100k-2026',
    title: 'Human-1M: Scaling Physical AI through Human Experience (PhysicalAI-Human-1M-100K)',
    authors: ['NVIDIA'],
    year: 2026,
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/nvidia/PhysicalAI-Human-1M-100K',
    type: 'docs',
  },
  // egoverse-2026: arXiv Atom API and abstract read 2026-11-12 (v1 8 Apr 2026).
  {
    id: 'egoverse-2026',
    title: 'EgoVerse: An Egocentric Human Dataset for Robot Learning from Around the World',
    authors: ['Ryan Punamiya', 'Simar Kareer', 'Zeyi Liu', 'Josh Citron', 'Ri-Zhao Qiu', 'Xiongyi Cai', 'Alexey Gavryushin', 'Jiaqi Chen', 'Davide Liconti', 'Lawrence Y. Zhu', 'Patcharapong Aphiwetsa', 'Baoyu Li', 'Aniketh Cheluva', 'Pranav Kuppili', 'Yangcen Liu', 'Dhruv Patel', 'Aidan Gao', 'Hye-Young Chung', 'Ryan Co', 'Renee Zbizika', 'Jeff Liu', 'Xiaomeng Xu', 'Haoyu Xiong', 'Geng Chen', 'Sebastiano Oliani', 'Wenkai Xuan', 'Chenyu Yang', 'Xi Wang', 'James Fort', 'Richard Newcombe', 'Josh Gao', 'Jason Chong', 'Garrett Matsuda', 'Aseem Doriwala', 'Marc Pollefeys', 'Robert Katzschmann', 'Xiaolong Wang', 'Shuran Song', 'Judy Hoffman', 'Danfei Xu'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2604.07607',
    url: 'https://arxiv.org/abs/2604.07607',
    type: 'paper',
  },
  // tacclaw-infinity-2026: arXiv Atom API and abstract read 2026-11-12 (v1 14 Oct 2026; Daimon Robotics and others).
  {
    id: 'tacclaw-infinity-2026',
    title: 'TacClaw-Infinity: A Large-Scale Vision-Tactile-Language-Action Dataset for Dexterous Manipulation',
    authors: ['Fucai Zhu', 'Xidong Zhang', 'Yichi Zhang', 'Yipan Wang', 'Fubo Wang', 'Zibin Wu', 'Kaiqi Li', 'Jianhao Jiao', 'Shihan Lu', 'Di Hu', 'Mengdi Xu', 'Siyu Zhu', 'Xiaoxiao Long', 'Yao Yao', 'Xun Cao', 'Zhuo Xu', 'Koichi Hashimoto', 'Qifeng Chen', 'Zhe Li', 'Jianfei Yang', 'Haofei Lu', 'Danica Kragic', 'Shuicheng Yan', 'Jianghua Duan', 'Michael Yu Wang', 'Weihao Yuan'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.20320',
    url: 'https://arxiv.org/abs/2610.20320',
    type: 'paper',
  },
  // sharpadex-v1-2026: Hugging Face dataset card read 2026-11-12 (license CC BY-NC 4.0; 28,993 episodes,
  // 59 tasks, about 300.0 hours at 30 FPS; two 7-DoF arms, two 22-DoF hands, fingertip tactile sensors).
  {
    id: 'sharpadex-v1-2026',
    title: 'SharpaDex v1.0',
    authors: ['Sharpa Robotics'],
    year: 2026,
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/Sharpa-Robotics/SharpaDex-v1.0',
    type: 'docs',
  },
  // xr2-bimanual-2026: arXiv abstract and HTML v1 read 2026-11-15 (v1 3 Sep 2026). "we release 1,500 hours";
  // real-robot subset "32,518 trajectories, 57.4 million frames, and 531.7 hours" on the X2W, "a mobile
  // bimanual robotic platform"; "approximately 1,000 hours of in-the-wild bimanual UMI demonstrations".
  // The CC BY-SA 4.0 on the arXiv page is the paper's licence; the data licence is on the dataset card.
  {
    id: 'xr2-bimanual-2026',
    title: 'Scaling Bimanual Household Manipulation from 1,500 hours of Demonstrations to On-Policy Corrections',
    authors: ['Jiafeng Xu', 'Qi Li', 'Yan Shen', 'Yiyu Ren', 'Travis Davies', 'Shaowen He', 'Ze Wang', 'Yifan Yang', 'Ran Cheng', 'Hao Dong'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2609.03591',
    url: 'https://arxiv.org/abs/2609.03591',
    type: 'paper',
  },
  // xr2-dataset-card: Hugging Face card read 2026-11-15 (created 2026-08-06, last modified 2026-09-23).
  // license: cc-by-sa-4.0. Change log: "All 500+ hours of real robot data released open source" (2026-08-06);
  // UMI batches of 5, 100 and 100 hours (2026-08-10, 09-08, 09-23). Robot data: head and two wrist cameras,
  // 1280x720 at 30 FPS; UMI data: left and right wrist-mounted cameras, 960x960, plus IMU.
  {
    id: 'xr2-dataset-card',
    title: 'PrimeBot Household Bimanual Manipulation Challenge Dataset',
    authors: ['PrimeBot Research Institute'],
    year: 2026,
    accessedOn: '2026-11-15',
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/challenge-2026/challenge_data',
    type: 'docs',
  },
  // touchscale-dataset-card: Hugging Face card read 2026-11-15 (last modified 2026-10-23; gated). "currently
  // hosts 100 hours of the 500-hour TouchScale dataset: 15,324 episodes"; "released under CC BY-NC 4.0";
  // "you have to accept the conditions to access its files". Head RGB-D (Orbbec Gemini 345Lg), two wrist
  // cameras (Intel RealSense D405), tactile gloves with 880 taxels per hand.
  {
    id: 'touchscale-dataset-card',
    title: 'TouchScale (dataset card)',
    authors: ['2077AI'],
    year: 2026,
    accessedOn: '2026-11-15',
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/2077AIDataFoundation/TouchScale',
    type: 'docs',
  },
  {
    id: 'taxel-placement-2026',
    title: 'Which Taxels, Not How Many: Tactile Sensor Placement for Dexterous Policies',
    authors: ['Taeyun Kim', 'Jinsoo Shin', 'Taehwa Kim', 'Taeyoon Kim', 'Jinyoung Choi'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.10647',
    url: 'https://arxiv.org/abs/2611.10647',
    type: 'paper',
  },
  // ff-nova-2026: FF EAI Robotics / Faraday Future release on PR Newswire read 2026-11-12 (dated 2026-10-16):
  // "The FF Nova device is priced at $2,490"; Phase One limited to 100 units by invitation.
  {
    id: 'ff-nova-2026',
    title: 'FF EAI Robotics (FFR) and FF Jointly Launch FF Nova, First Embodied AI Humanoid Robot Priced Below $2,500 in U.S., FF Nova Mini, Physical AI Spark Program Curriculum, Nova Reinforcement Learning Developer Program and Developer Community Recruitment',
    authors: ['FF EAI Robotics Ecosystem Inc.'],
    year: 2026,
    venue: 'PR Newswire',
    url: 'https://www.prnewswire.com/news-releases/ff-eai-robotics-ffr-and-ff-jointly-launch-ff-nova-first-embodied-ai-humanoid-robot-priced-below-2-500-in-us-ff-nova-mini-physical-ai-spark-program-curriculum-nova-reinforcement-learning-developer-program-and-developer-com-302910863.html',
    type: 'press',
  },
  // intel-robotics-platform: Intel product page read 2026-11-12 (undated page): "Intel Core Ultra Series 3
  // processors integrate CPU, GPU, and NPU on one platform, allowing control, perception, and Physical AI
  // policies to run together".
  {
    id: 'intel-robotics-platform',
    title: 'Intel Robotics Platform for Intelligent Robots',
    authors: ['Intel'],
    year: 'n.d.',
    accessedOn: '2026-11-12',
    venue: 'Intel',
    url: 'https://www.intel.com/content/www/us/en/products/details/robotics.html',
    type: 'docs',
  },
  // DA 26-957, released 9 Sep 2026, p. 2: Husqvarna's 305v IQ, 310v IQ, 420v IQ and 440v IQ.
  {
    id: 'fcc-da-26-957',
    title: 'FCC’s Public Safety and Homeland Security Bureau Announces Conditional Approval and Exemption of Certain Routers and Advanced Robotic Devices from FCC Covered List',
    authors: ['Federal Communications Commission'],
    year: 2026,
    venue: 'FCC Public Notice DA 26-957',
    url: 'https://docs.fcc.gov/public/attachments/DA-26-957A1.pdf',
    type: 'docs',
  },
  // fcc-da-26-1130: FCC Public Notice DA 26-1130, released 21 Oct 2026, PDF read 2026-11-12.
  {
    id: 'fcc-da-26-1130',
    title: 'The Public Safety and Homeland Security Bureau Announces Conditional Approval and Exemption of Certain Routers and Advanced Robotic Devices from FCC Covered List',
    authors: ['Federal Communications Commission'],
    year: 2026,
    venue: 'FCC Public Notice DA 26-1130',
    url: 'https://docs.fcc.gov/public/attachments/DA-26-1130A1.pdf',
    type: 'docs',
  },
  // fcc-da-26-1181: FCC Public Notice DA 26-1181, released 30 Oct 2026, PDF read 2026-11-12 (lists ATI Motors'
  // Sherpa Mecha and OMRON's LD-150 and LD-300 among Department of War Conditional Approvals).
  {
    id: 'fcc-da-26-1181',
    title: 'The Public Safety and Homeland Security Bureau Announces Conditional Approval and Exemption of Certain Uncrewed Aircraft Systems, Advanced Robotic Devices, and Power Inverters from FCC Covered List',
    authors: ['Federal Communications Commission'],
    year: 2026,
    venue: 'FCC Public Notice DA 26-1181',
    url: 'https://docs.fcc.gov/public/attachments/DA-26-1181A1.pdf',
    type: 'docs',
  },
  // airoa-0-paper-2026: arXiv Atom API and abstract read 2026-11-12 (v1 2 Nov 2026).
  {
    id: 'airoa-0-paper-2026',
    title: 'AIRoA-0: Long-Horizon, Precise, Cross-Embodiment Manipulation from Handheld Data',
    authors: ['Yueh-Hua Wu', 'Kei Ota', 'Hanlong Li', 'Hayata Yuasa', 'Jason Wang', 'Kengo Ikeuchi', 'Kensuke Chiyoma', 'Makoto Sugiura', 'Masafumi Takahashi', 'Masatoshi Tateno', 'Naoaki Kanazawa', 'Nicola Scianca', 'Petr Khrapchenkov', 'Satoshi Otsubo', 'Takehiko Ohkawa', 'Takuya Okubo', 'Tatsuya Matsushima', 'Yuki Noguchi', 'Yuma Shin', 'Zixuan Zhong'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.03815',
    url: 'https://arxiv.org/abs/2611.03815',
    type: 'paper',
  },
  // umi-live-2026: arXiv Atom API and abstract read 2026-11-12 (v1 29 Oct 2026).
  {
    id: 'umi-live-2026',
    title: 'UMI-Live for In-The-Wild Bimanual Robotics Data Collection',
    authors: ['Govind Velamoor', 'Adrian Lin', 'Sam Jung', 'Spencer Mateega', 'Brandon Y. Yang', 'Amish Sethi'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.39385',
    url: 'https://arxiv.org/abs/2610.39385',
    type: 'paper',
  },
  // fomi-2026: arXiv Atom API and abstract read 2026-11-12 (v1 14 Oct 2026).
  {
    id: 'fomi-2026',
    title: 'FOMI: A Force-Feedback Manipulation Interface for Teaching Contact-Rich Manipulation',
    authors: ['Yishu Shen', 'Yiming Luo', 'Ruilin Wang', 'Bowen Yang', 'Shuai Yang', 'Fangyi Xu', 'Yujun Shen', 'Fu Zhang', 'Boyu Zhou', 'Yinghao Xu'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.19839',
    url: 'https://arxiv.org/abs/2610.19839',
    type: 'paper',
  },
  // head-camera-umi-glove-2026: arXiv Atom API and abstract read 2026-11-12 (v1 20 Oct 2026).
  {
    id: 'head-camera-umi-glove-2026',
    title: 'A Head Camera Is (Almost) All You Need: An Electronics-Free UMI Glove Labelled and Observed by One Moving Camera',
    authors: ['Yosub Shin', 'Yuan Liu', 'Igor Molybog'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.27622',
    url: 'https://arxiv.org/abs/2610.27622',
    type: 'paper',
  },
  // dexport-2026: arXiv Atom API and abstract read 2026-11-12 (v1 23 Oct 2026).
  {
    id: 'dexport-2026',
    title: 'DexPort: A Hand-Held Skill Interface for Dexterous Hand Data Collection',
    authors: ['Amber Xie', 'Jiawei Fu', 'Xiaofeng Guo', 'Carmelo Sferrazza', 'Guanya Shi', 'Haozhi Qi'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.32969',
    url: 'https://arxiv.org/abs/2610.32969',
    type: 'paper',
  },
  // meta-quest-3s-page-2026: Meta product page read 2026-11-12 ("$349.99 for 128GB, $449.99 for 256GB").
  {
    id: 'meta-quest-3s-page-2026',
    title: 'Meta Quest 3S: Next-Gen Virtual Reality Headset',
    authors: ['Meta'],
    year: 'n.d.',
    accessedOn: '2026-11-12',
    venue: 'Meta',
    url: 'https://www.meta.com/quest/quest-3s/',
    type: 'docs',
  },
  // behavior-2026-second-place: arXiv Atom API and abstract read 2026-11-12 (v1 10 Nov 2026); team report,
  // official private-test figures as the team states them.
  {
    id: 'behavior-2026-second-place',
    title: 'WAM is capable in BEHAVIOR-1K: the 2nd-place solution to the 2026 BEHAVIOR Challenge',
    authors: ['Yelin He', 'Jiaquan Ye', 'Xinming Wei', 'Wenjie Xiao', 'Gengming Zhang', 'Guoting Wei', 'Xianbiao Qi', 'Rong Xiao'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.13818',
    url: 'https://arxiv.org/abs/2611.13818',
    type: 'paper',
  },
  // molmospaces-commonsense-2026: arXiv Atom API and abstract read 2026-11-12 (v1 30 Oct 2026).
  {
    id: 'molmospaces-commonsense-2026',
    title: 'MolmoSpaces-CommonSense: Evaluating Commonsense in Robotic Manipulation Policies',
    authors: ['Arjun Guru', 'Max Argus', 'Jae Sung Park', 'Jiafei Duan', 'Ali Farhadi', 'Ranjay Krishna'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.41377',
    url: 'https://arxiv.org/abs/2610.41377',
    type: 'paper',
  },
  // stochastic-challenges-2026: arXiv Atom API and abstract read 2026-11-12 (v1 9 Nov 2026).
  {
    id: 'stochastic-challenges-2026',
    title: 'Benchmarking Real-World Robotic Manipulation through Stochastic Challenges',
    authors: ['Elias Gläßer', 'Gülhan Şikaroğlu', 'Pavlo Kupyn', 'Marc Pollefeys', 'Zuria Bauer', 'Hermann Blum'],
    year: 2026,
    venue: 'arXiv preprint (CoRL 2026)',
    arxiv: '2611.12804',
    url: 'https://arxiv.org/abs/2611.12804',
    type: 'paper',
  },
  {
    id: 'liber-0-2026',
    title: 'Liber-0: Emergent Zero-Shot Capabilities in Multi-Step Manipulation from 2.2 Million-Hour Human Experience',
    authors: ['Liberai Team'],
    year: 2026,
    venue: 'LiberAI',
    url: 'https://www.liberai.com/blog/liber0/',
    type: 'blog',
  },
  // rollout-then-recycle-2026: arXiv Atom API and abstract read 2026-11-12 (v1 2 Nov 2026).
  {
    id: 'rollout-then-recycle-2026',
    title: 'Rollout then Recycle: 3,718 Labelled Real-Robot Episodes from Benchmarking 7 Policies on 12 Tasks',
    authors: ['Praveen Selvaraj', 'Lorenzo Uttini', 'Ville Kuosmanen'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.03168',
    url: 'https://arxiv.org/abs/2611.03168',
    type: 'paper',
  },
  {
    id: 'libero-pro2-2026',
    title: 'LIBERO-Pro2.0: A Benchmark for Evaluating the Robustness of Embodied Foundation Models',
    authors: ['Xueyang Zhou', 'Yangming Xu', 'Qianjiang Li', 'Guiyao Tie', 'Junhao Wu', 'Ziheng Huang', 'Guowen Zhang', 'Zhijie Yuan', 'Di Wu', 'Duanfeng Chu', 'Pan Zhou', 'Lichao Sun', 'Yongchao Chen'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.24587',
    url: 'https://arxiv.org/abs/2610.24587',
    type: 'paper',
  },
  // knn-vla-libero-2026: arXiv Atom API, abstract and HTML full text read 2026-11-15 (v1 9 Nov 2026). Table 1:
  // multimodal kNN 91.7% on LIBERO (four suites, 50 episodes per task), 82.4% on 420 LIBERO-Plus variants, a
  // 9.3-point drop, the smallest of all evaluated policies.
  {
    id: 'knn-vla-libero-2026',
    title: 'How Much of Your VLA Is kNN',
    authors: ['Denis Grachev', 'Damien LaRocque', 'Omar Moured'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.13160',
    url: 'https://arxiv.org/abs/2611.13160',
    type: 'paper',
  },
  // libero-rig-2026: arXiv Atom API, abstract and HTML full text read 2026-11-15 (v1 13 Oct 2026). Table 3:
  // pooled success over the eight models run on all four suites, nominal 0.932, severity 3 0.767, severity 5 0.509.
  {
    id: 'libero-rig-2026',
    title: 'LIBERO-RIG: A Hardware-Setup Robustness Benchmark for Vision-Language-Action Models',
    authors: ['Andrea Yaoyun Cui', 'Hanyu Wang', 'Xinyi Wang', 'Bangzheng Li', 'Lin Zhang', 'Zhenggang Tang', 'Shyamal Buch', 'Dejia Xu', 'Matthew Tancik'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.18843',
    url: 'https://arxiv.org/abs/2610.18843',
    type: 'paper',
  },
  {
    id: 'so101-bench-2026',
    title: 'SO-101 Bench: Accessible Spatial Manipulation',
    authors: ['Truman Hickok'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.36420',
    url: 'https://arxiv.org/abs/2610.36420',
    type: 'paper',
  },
  // race-checkpoint-selection-2026: arXiv Atom API and abstract read 2026-11-12 (v1 4 Nov 2026).
  {
    id: 'race-checkpoint-selection-2026',
    title: 'RACE: Calibrated Cumulative Scoring for Rollout-Free Robot Policy Checkpoint Selection',
    authors: ['Changyeon Kim', 'Yekyung Nah', 'Kimin Lee'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.05838',
    url: 'https://arxiv.org/abs/2611.05838',
    type: 'paper',
  },
  // agility-s4a-2026: SEC Form S-4/A (filed 2026-09-30, file no. 333-298781), read 2026-11-12. Agility 2025 total
  // net sales $1,782 thousand ($1,132 thousand related parties); Digit 5 orders "as of May 2026 ... relates to
  // 1,000 Digit 5 robots with three-year term RaaS contract".
  {
    id: 'agility-s4a-2026',
    title: 'Churchill Capital Corp XI and Agility Robotics, Inc.: Amendment to Form S-4 Registration Statement',
    authors: ['Churchill Capital Corp XI', 'Agility Robotics, Inc.'],
    year: 2026,
    venue: 'U.S. Securities and Exchange Commission',
    url: 'https://www.sec.gov/Archives/edgar/data/2074973/000121390026105334/ea0297114-05.htm',
    type: 'docs',
  },
  // ubtech-interim-2026: HKEX interim results announcement dated 2026-08-28, PDF read 2026-11-12: full-size
  // humanoid revenue RMB590.3 million, 921 units sold in 1H 2026; annual production target of 10,000 units.
  {
    id: 'ubtech-interim-2026',
    title: 'UBTECH Robotics Corp Ltd Interim Results Announcement for the Six Months Ended June 30, 2026',
    authors: ['UBTECH Robotics Corp Ltd'],
    year: 2026,
    venue: 'HKEXnews',
    url: 'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0828/2026082801691.pdf',
    type: 'docs',
  },
  // sag-humanoid-shipments-q3-2026: Smart Analytics Global release dated 2026-11-08, read 2026-11-12. Single
  // analyst source: 16.5K units in Q3 2026; AGIBOT 4,900, UBTech 4,500, Unitree about 4,400; China 87%.
  {
    id: 'sag-humanoid-shipments-q3-2026',
    title: 'SAG: Global Humanoid Robot Shipments Surge 347% YoY in Q3 2026; AGIBOT Leads While UBTech Overtakes Unitree for No. 2',
    authors: ['Linda Sui'],
    year: 2026,
    venue: 'Smart Analytics Global',
    url: 'https://smartanalyticsglobal.com/global-humanoid-robot-shipments-q3-2026-agibot-ubtech-unitree/',
    type: 'press',
  },
  // symbotic-walmart-2026: Symbotic release on GlobeNewswire dated 2026-10-29, read 2026-11-12: 25 U.S. regional
  // distribution centers; "initial commitment of approximately $6 billion in spend".
  {
    id: 'symbotic-walmart-2026',
    title: 'Walmart and Symbotic Expand Commercial Agreement to Support Supply Chain Transformation',
    authors: ['Symbotic'],
    year: 2026,
    venue: 'GlobeNewswire',
    url: 'https://www.globenewswire.com/news-release/2026/10/29/3391812/0/en/walmart-and-symbotic-expand-commercial-agreement-to-support-supply-chain-transformation.html',
    type: 'press',
  },
  // loopwam-2026: arXiv Atom API and abstract read 2026-11-12 (v1 13 Oct 2026).
  {
    id: 'loopwam-2026',
    title: 'LoopWAM: Closed-Loop Generalist Policy Improvement from Deployment Rollouts',
    authors: ['Wenxuan Guo', 'Yingping Liang', 'Zhaoguo Wang', 'Ziyuan Li', 'Angyuan Ma', 'Zhenyu Wu', 'Chengkun Wang', 'Bingyao Yu', 'Ze Chen', 'Borui Zhang', 'Xiuwei Xu', 'Meng Zhang', 'Erjin Zhou', 'Jiwen Lu'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.18873',
    url: 'https://arxiv.org/abs/2610.18873',
    type: 'paper',
  },
  // flora-2026: arXiv abstract and HTML v1 read 2026-11-15 (submitted 22 Oct 2026). "an industrial-quality data
  // engine used to train GR00T models"; three models produce "timestamped captions, process rewards, and outcome
  // rewards"; "labeling up to 200,000 hours of data per day across 512 GB300 GPUs" (Introduction).
  {
    id: 'flora-2026',
    title: 'FLORA: An Open Model Suite for Scaling Robotics Data Engines',
    authors: ['Sicong Leng', 'Yunze Man', 'Zhiqi Li', 'Jing Wang', 'Yuhe Zhang', 'Ryan Punamiya', 'Siddharth Patki', 'Kaiyuan Zheng', 'Zi-ang Cao', 'Zhiding Yu', 'Sifei Liu', 'Danfei Xu', 'Ben Levin', 'Jan Kautz', 'Yuke Zhu', 'Johan Bjorck', 'Linxi "Jim" Fan'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.31779',
    url: 'https://arxiv.org/abs/2610.31779',
    type: 'paper',
  },
  // flora-code-2026: NVlabs/Flora README and LICENSE read 2026-11-15. Rewarder "judges an episode: did it succeed,
  // where did it slip, and why"; LICENSE 3.3: "only may be used or intended for use non-commercially", meaning "for
  // research or evaluation purposes only"; the README says the Hugging Face weights carry the same license.
  {
    id: 'flora-code-2026',
    title: 'FLORA inference code and NVIDIA License',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-11-15',
    venue: 'GitHub repository NVlabs/Flora',
    url: 'https://github.com/NVlabs/Flora',
    type: 'docs',
  },
  // wensing-cheetah-actuator-2017: author's proof PDF (mit.edu/~pwensing) read 2026-11-13; DOI printed on it.
  {
    id: 'wensing-cheetah-actuator-2017',
    title: 'Proprioceptive Actuator Design in the MIT Cheetah: Impact Mitigation and High-Bandwidth Physical Interaction for Dynamic Legged Robots',
    authors: ['Patrick M. Wensing', 'Albert Wang', 'Sangok Seok', 'David Otten', 'Jeffrey Lang', 'Sangbae Kim'],
    year: 2017,
    venue: 'IEEE Transactions on Robotics',
    url: 'https://doi.org/10.1109/TRO.2016.2640183',
    type: 'paper',
  },
  // agiloped-2025: arXiv Atom API and HTML read 2026-11-13 (v1 11 Sep 2025; IEEE ARM 2025).
  {
    id: 'agiloped-2025',
    title: 'AGILOped: Agile Open-Source Humanoid Robot for Research',
    authors: ['Grzegorz Ficht', 'Luis Denninger', 'Sven Behnke'],
    year: 2025,
    venue: 'arXiv preprint',
    arxiv: '2509.09364',
    url: 'https://arxiv.org/abs/2509.09364',
    type: 'paper',
  },
  // harmonic-drive-csf-catalog-2025: the maker removed the PDF by 2026-12-23. The July 2025 capture has the same
  // reading: table 043-5, CSF series, size 20 at 100:1, backdriving torque 4.5 Nm; ratios 30 to 160.
  {
    id: 'harmonic-drive-csf-catalog-2025',
    title: 'Speed Reducers for Precision Motion Control: Reducer Catalog, Component Sets CSG/CSF, Engineering Data',
    authors: ['Harmonic Drive LLC'],
    year: 2025,
    venue: 'Harmonic Drive LLC, archived July 2025',
    url: 'https://web.archive.org/web/20250708093103/https://www.harmonicdrive.net/_hd/content/documents1/CSG-CSF_Component.pdf',
    type: 'docs',
  },
  // Sources for data-hardware/research-arms-compared (Robot Arms for Robot Learning Compared), opened and checked 2026-11-14.
  // lerobot-robots-source-2026: GitHub contents API at fe1c545 (main, 2026-11-13) and tag v0.7.0 (2026-11-05), identical 16 packages.
  {
    id: 'lerobot-robots-source-2026',
    title: 'LeRobot robots package at fe1c545',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/tree/fe1c54594f6ba275fccf210b9f7b11f0e2324b89/src/lerobot/robots',
    type: 'docs',
  },
  // lerobot-il-robots-docs-2026: docs/source/il_robots.mdx at fe1c545, H1 "Imitation Learning on Real-World Robots";
  // "lerobot-record paces the loop at --dataset.fps", examples at 30 Hz.
  {
    id: 'lerobot-il-robots-docs-2026',
    title: 'Imitation Learning on Real-World Robots',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'LeRobot documentation',
    url: 'https://huggingface.co/docs/lerobot/il_robots',
    type: 'docs',
  },
  // lerobot-third-party-robots-docs-2026: docs/source/third_party_robots.mdx at fe1c545.
  {
    id: 'lerobot-third-party-robots-docs-2026',
    title: 'Third-Party Robots & Teleoperators',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'LeRobot documentation',
    url: 'https://huggingface.co/docs/lerobot/third_party_robots',
    type: 'docs',
  },
  // koch-v1-1-repo-2026: README read 2026-11-14 (leader total $199, follower total $278, US column).
  {
    id: 'koch-v1-1-repo-2026',
    title: 'Koch v1.1',
    authors: ['Jess Moss'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://github.com/jess-moss/koch-v1-1',
    type: 'docs',
  },
  // trossen-vx300s-specs: read 2026-11-14 (6 DoF, 750 mm reach, 1 mm repeatability, 5 - 8 mm accuracy, 750 g working payload, 1 Mbps).
  {
    id: 'trossen-vx300s-specs',
    title: 'ViperX-300 6DOF',
    authors: ['Trossen Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'Interbotix X-Series Arms Documentation',
    url: 'https://docs.trossenrobotics.com/interbotix_xsarms_docs/specifications/vx300s.html',
    type: 'docs',
  },
  // trossen-wx250s-specs: read 2026-11-14 (6 DoF, 650 mm, 1 mm, 5 - 8 mm, 250 g working payload, 1 Mbps).
  {
    id: 'trossen-wx250s-specs',
    title: 'WidowX-250 6DOF',
    authors: ['Trossen Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'Interbotix X-Series Arms Documentation',
    url: 'https://docs.trossenrobotics.com/interbotix_xsarms_docs/specifications/wx250s.html',
    type: 'docs',
  },
  // trossen-vx300s-product: read 2026-11-14, "THIS PRODUCT HAS BEEN DISCONTINUED", no price.
  {
    id: 'trossen-vx300s-product',
    title: 'ViperX 300 S',
    authors: ['Trossen Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'Trossen Robotics product page',
    url: 'https://www.trossenrobotics.com/viperx-300',
    type: 'docs',
  },
  // trossen-wx250s-product: read 2026-11-14, "THIS PRODUCT HAS BEEN DISCONTINUED", no price.
  {
    id: 'trossen-wx250s-product',
    title: 'WidowX 250 S',
    authors: ['Trossen Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'Trossen Robotics product page',
    url: 'https://www.trossenrobotics.com/widowx-250',
    type: 'docs',
  },
  // trossen-wxai-docs-2026: read 2026-11-14 (6 + Gripper, 1.5 kg, 0.769 m, Ethernet); footer "Copyright 2026, Trossen Robotics."
  {
    id: 'trossen-wxai-docs-2026',
    title: 'WidowX AI',
    authors: ['Trossen Robotics'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'Trossen Arm Documentation (main)',
    url: 'https://docs.trossenrobotics.com/trossen_arm/main/specifications/wxai.html',
    type: 'docs',
  },
  // trossen-arms-docs-2026: read 2026-11-14 ("The WidowX AI is the previous-generation arm"; Core, Pro, Heavy at 2, 4, 6 kg; marked preliminary).
  {
    id: 'trossen-arms-docs-2026',
    title: 'Arms',
    authors: ['Trossen Robotics'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'Trossen Arm Documentation (main)',
    url: 'https://docs.trossenrobotics.com/trossen_arm/main/specifications/arms.html',
    type: 'docs',
  },
  // interbotix-ros-manipulators-repo: branches read 2026-11-14 (humble, iron, jazzy, rolling among them).
  {
    id: 'interbotix-ros-manipulators-repo',
    title: 'interbotix_ros_manipulators',
    authors: ['Trossen Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://github.com/Interbotix/interbotix_ros_manipulators',
    type: 'docs',
  },
  // agilex-piper-2026: rendered in a browser 2026-11-14; global.agilex.ai/products/piper now redirects here. FAQ "1.5kg payload,
  // a 626mm working reach, ±0.1mm repeatability"; "CAN"; "ROS 1/ROS 2"; Shopify price amount 1999.0 USD.
  {
    id: 'agilex-piper-2026',
    title: 'PiPER 6-DoF Lightweight Robotic Arm',
    authors: ['AgileX Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'AgileX Robotics product page',
    url: 'https://global.agilex.ai/products/piper-6-dof-robotic-arm',
    type: 'docs',
  },
  // openarm-docs-2026: live page "Last updated on Nov 10, 2026"; source website/docs/hardware/openarm-2.0/general.mdx at e15e09e
  // (2026-11-10). Payload text in the page; 7DOF, 606mm, 1kHz CAN-FD in its key-features image.
  {
    id: 'openarm-docs-2026',
    title: 'OpenArm 2.0: General',
    authors: ['Enactic'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'OpenArm documentation',
    url: 'https://docs.openarm.dev/hardware/openarm-2.0/general/',
    type: 'docs',
  },
  // openarm-repo-2026: README at e15e09e (2026-11-10): "$6,500 USD for a complete bimanual system"; hardware CERN-OHL-S-2.0.
  {
    id: 'openarm-repo-2026',
    title: 'OpenArm',
    authors: ['Enactic'],
    year: 2026,
    accessedOn: '2026-11-14',
    url: 'https://github.com/enactic/openarm',
    type: 'docs',
  },
  // ufactory-xarm7-2026: rendered in a browser 2026-11-14; www.ufactory.cc/product-page/ufactory-xarm-7 now redirects here.
  // 3.5 kg, 700 mm, ±0.1 mm, 7 DoF; variants 999900, 1008900, 1019400 cents USD.
  {
    id: 'ufactory-xarm7-2026',
    title: 'UFACTORY xArm 7',
    authors: ['UFACTORY'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    venue: 'UFACTORY store product page',
    url: 'https://www.shop.ufactory.cc/products/xarm-7',
    type: 'docs',
  },
  // ufactory-servo-mode-guide: read 2026-11-14 ("maximum frequency of 250Hz"); "Last updated" field blank.
  {
    id: 'ufactory-servo-mode-guide',
    title: 'UFACTORY Robot Arm Servo Mode Usage Guide',
    authors: ['UFACTORY'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://docs.supportarticle.ufactory.cc/support_articles/developer/ufactory-servo-mode-guide.html',
    type: 'docs',
  },
  // xarm-ros2-repo: GitHub API 2026-11-14, last push 2026-10-20, not archived.
  {
    id: 'xarm-ros2-repo',
    title: 'xarm_ros2',
    authors: ['UFACTORY'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://github.com/xArm-Developer/xarm_ros2',
    type: 'docs',
  },
  // franka-fr3-datasheet-2026: PDF read 2026-11-14 (7 DoF, 3 kg, 855 mm, <+/- 0.1 mm ISO 9283, link-side torque sensors, 1 kHz FCI).
  {
    id: 'franka-fr3-datasheet-2026',
    title: 'Datasheet Franka Research 3',
    authors: ['Franka Robotics'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'Franka Robotics datasheet R02212, release 2.6 (July 2026)',
    url: 'https://franka.de/hubfs/Datasheet%20Franka%20Research%203_R02212_2.6_EN_July%202026.pdf',
    type: 'docs',
  },
  // franka-ros2-repo: GitHub API 2026-11-14, last push 2026-10-27, not archived.
  {
    id: 'franka-ros2-repo',
    title: 'franka_ros2',
    authors: ['Franka Robotics'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://github.com/frankarobotics/franka_ros2',
    type: 'docs',
  },
  // ur5e-datasheet-2026: serves UR5e_techsheet_en.pdf, "Updated October 2026" (5 kg, 850 mm, ±0.03 mm ISO 9283, Ethernet 1 Gb/s).
  {
    id: 'ur5e-datasheet-2026',
    title: 'UR5e Technical specification',
    authors: ['Universal Robots'],
    year: 2026,
    accessedOn: '2026-11-14',
    venue: 'Universal Robots datasheet, updated October 2026',
    url: 'https://www.universal-robots.com/manuals/latest/en/datasheets/ur5e/',
    type: 'docs',
  },
  // ur-rtde-guide: read 2026-11-14 ("500 Hz on e-Series and ur-Series robots").
  {
    id: 'ur-rtde-guide',
    title: 'Real-Time Data Exchange (RTDE) Guide',
    authors: ['Universal Robots'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://docs.universal-robots.com/tutorials/communication-protocol-tutorials/rtde-guide.html',
    type: 'docs',
  },
  // ur-ros2-driver-repo: GitHub API 2026-11-14, last push 2026-11-13, not archived.
  {
    id: 'ur-ros2-driver-repo',
    title: 'Universal_Robots_ROS2_Driver',
    authors: ['Universal Robots'],
    year: 'n.d.',
    accessedOn: '2026-11-14',
    url: 'https://github.com/UniversalRobots/Universal_Robots_ROS2_Driver',
    type: 'docs',
  },
  // kinova-gen3-specs-2026: PDF read 2026-11-14 (7 DoF: 2.0 / 4.0 kg without gripper, 902 mm, Kortex, 1 kHz, ROS 2 Humble);
  // year from the 2026 file name, footer "© Kinova inc 2024".
  {
    id: 'kinova-gen3-specs-2026',
    title: 'Kinova Gen3 Ultra Lightweight Robot: Technical Specifications',
    authors: ['Kinova'],
    year: 2026,
    accessedOn: '2026-11-14',
    url: 'https://www.kinovarobotics.com/uploads/Kinova_Onepager_Gen3_2026_EN.pdf',
    type: 'docs',
  },
  // mole-vla-2025: arXiv abstract and HTML read 2026-11-14 (v2; first submitted 2025-03-26). Real-world tests on a Franka Research 3.
  {
    id: 'mole-vla-2025',
    title: 'MoLe-VLA: Dynamic Layer-skipping Vision Language Action Model via Mixture-of-Layers for Efficient Robot Manipulation',
    authors: ['Rongyu Zhang', 'Menghang Dong', 'Yuan Zhang', 'Liang Heng', 'Xiaowei Chi', 'Gaole Dai', 'Li Du', 'Yuan Du', 'Shanghang Zhang'],
    year: 2025,
    venue: 'arXiv preprint',
    arxiv: '2503.20384',
    url: 'https://arxiv.org/abs/2503.20384',
    type: 'paper',
  },
  // lift3d-vla-2026: arXiv read 2026-11-14 (v1, 2026-07-07). Franka Research 3, single and dual arm.
  {
    id: 'lift3d-vla-2026',
    title: 'Lift3D-VLA: Lifting VLA Models to 3D Geometry and Dynamics-Aware Manipulation',
    authors: ['Jiaming Liu', 'Qingpo Wuwu', 'Nuowei Han', 'Hao Chen', 'Zhuoyang Liu', 'Fan Fei', 'Yueru Jia', 'Chenyang Gu', 'Yandong Guo', 'Boxin Shi', 'Shanghang Zhang'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2607.06564',
    url: 'https://arxiv.org/abs/2607.06564',
    type: 'paper',
  },
  // closed-form-diffusion-policy-2026: arXiv read 2026-11-14 (v1, 2026-05-31). "PushT task on UR5e robot".
  {
    id: 'closed-form-diffusion-policy-2026',
    title: 'Training-Free Imitation Learning with Closed-Form Diffusion Policies',
    authors: ['Raghav Mishra', 'Ian R. Manchester'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2606.01238',
    url: 'https://arxiv.org/abs/2606.01238',
    type: 'paper',
  },
  // fingertip-anchoring-2026: arXiv read 2026-11-14 (v1, 2026-09-24). "The robot is a UR5e with a Robotiq 2F-140 gripper".
  {
    id: 'fingertip-anchoring-2026',
    title: 'Self-Supervised Anchoring of Fingertip Sensing to Proprioception and Proactive Actions for Robot Imitation Learning',
    authors: ['Tomohiro Motoda', 'Masaki Murooka', 'Keisuke Shirai', 'Hanbit Oh', 'Ryoichi Nakajo', 'Shotaro Miwa', 'Roman Mykhailyshyn', 'Hugo Duarte', 'Yukiyasu Domae'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2609.29822',
    url: 'https://arxiv.org/abs/2609.29822',
    type: 'paper',
  },
  // trajectory-standardization-2026: arXiv read 2026-11-14 (v1, 2026-06-22). AgileX Piper; "three real-world manipulation tasks".
  {
    id: 'trajectory-standardization-2026',
    title: 'Improving Robotic Imitation Learning via Trajectory Standardization',
    authors: ['Licheng Yang', 'Lingfeng Qian', 'Fei Zheng', 'Yonghao He', 'Wei Sui', 'Shuangshuang Li', 'Hu Su'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2606.22907',
    url: 'https://arxiv.org/abs/2606.22907',
    type: 'paper',
  },
  // retry-value-learning-2026: arXiv read 2026-11-14 (v2; first submitted 2026-06-23). "4 real-robot manipulation tasks using a Piper robot arm".
  {
    id: 'retry-value-learning-2026',
    title: 'Beyond Monotonic Progress: Retry-Supervised Value Learning for Robot Imitation',
    authors: ['Xinyao Qin', 'Junjie Lu', 'Kaixin Wang', 'Chuheng Zhang', 'Sinjae Kang', 'Kimin Lee', 'Min Xu', 'Bin Liang', 'Jun Yang', 'Li Zhao'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2606.24633',
    url: 'https://arxiv.org/abs/2606.24633',
    type: 'paper',
  },
  // online-world-model-irl-2026: arXiv read 2026-11-14 (v3; first submitted 2026-02-27; comment "CoRL 2026"). Kinova Gen3 6-DoF.
  {
    id: 'online-world-model-irl-2026',
    title: 'Online World Modeling Enables Real-World Inverse Reinforcement Learning from Observation',
    authors: ['Tyler Han', 'Bat Nemekhbold', 'Siyang Shen', 'Rohan Baijal', 'Richard Ebock', 'Harine Ravichandiran', 'Sanghun Jung', 'Kevin Huang', 'Byron Boots'],
    year: 2026,
    venue: 'CoRL 2026',
    arxiv: '2602.24121',
    url: 'https://arxiv.org/abs/2602.24121',
    type: 'paper',
  },
  // glam-heterogeneous-demos-2026: arXiv read 2026-11-14 (v1, 2026-06-19). 7-DoF Kinova Gen3; "100 teleoperated Kinova trajectories".
  {
    id: 'glam-heterogeneous-demos-2026',
    title: 'Imitation from Heterogeneous Demonstrations using Grounded Latent-Action World Models',
    authors: ['Tianyou Wang', 'Anson Lei', 'Joe Watson', 'Ingmar Posner'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2606.21672',
    url: 'https://arxiv.org/abs/2606.21672',
    type: 'paper',
  },
  {
    id: 'hubego-v1-2026',
    title: 'HubEgo-100K: In-the-Wild Egocentric Video of Skilled Work for Robot Learning',
    authors: ['Javad Amirian', 'Armin Kiani', 'Loïc Schaeffer', 'Tim Sprecher', 'Mohamed Taha', 'Karthik Yadati'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.21938',
    url: 'https://arxiv.org/abs/2611.21938',
    type: 'paper',
  },
  {
    id: 'ropedia-xperience-2-2026',
    title: 'Ropedia Xperience 2: A Gold Standard for Scaling Physical AI Environments and Behaviors',
    authors: [
      'Hao Li', 'Fangzhou Hong', 'Zhaoxi Chen', 'Hui En Pang', 'Kairui Hu', 'Mingze Sun', 'Runmao Yao',
      'Xinhao Ji', 'Xiyuan Zheng', 'Xuanli Chen', 'Yalun Dai', 'Yap Kim Hui', 'Dingwen Zhang', 'Yuanyuan Gao',
      'Ziang Cao', 'Cheng Huang Yean', 'Jackson Peng', 'Yichen Zhao', 'Rui Duan', 'Yaobo Liu', 'Zetong Wang', 'Ziwei Liu',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.17060',
    url: 'https://arxiv.org/abs/2611.17060',
    type: 'paper',
  },
];
