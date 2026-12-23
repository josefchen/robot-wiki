/**
 * Sources added to the manipulation-b articles in the November 2026 review.
 * Same schema and author-field policy as data/citations.ts: every entry was
 * opened and checked against the page it names.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  {
    id: 'collaparte-2026', title: 'Benchmarking and Improving Robot Policies under Timing Shifts of Uncontrolled Partners',
    authors: ['Hyeongmin Lee', 'Seonghu Jeon', 'Sunghwan Hong', 'Jaeyoon Jung', 'Suhwan Choi', 'Jin Hyeon Kim', 'Seungryong Kim', 'Yunsung Lee'],
    year: 2026, venue: 'arXiv preprint, Table 4', arxiv: '2612.17541',
    url: 'https://arxiv.org/abs/2612.17541v2', type: 'paper',
  },
  {
    id: 'duobench-2026', title: 'DuoBench: A Reproducible Benchmark for Bimanual Manipulation in Simulation and the Real World',
    authors: ['Tobias Jülg', 'Seongjin Bien', 'Simon Hilber', 'Yannik Blei', 'Pierre Krack', 'Maximilian Li', 'Sven Parusel', 'Rudolf Lioutikov', 'Florian Walter', 'Wolfram Burgard'],
    year: 2026, venue: 'arXiv preprint, Tables 4 and 6', arxiv: '2606.11901',
    url: 'https://arxiv.org/abs/2606.11901v2', type: 'paper',
  },
  {
    id: 'phabs-2026', title: 'PHABS: A Handheld Haptic Device for Force-Annotated Bimanual Teleoperation Data',
    authors: ['Calvin Joyce', 'Vela Benedicto', 'Jake Honma', 'Thejo Tattala', 'Florian Richter', 'Tania Morimoto', 'Ananya Rao', 'Michael Yip'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.20216',
    url: 'https://arxiv.org/abs/2612.20216v1', type: 'paper',
  },
  {
    id: 'cooperative-bimanual-grasp-2026', title: 'Learning Cooperative Bimanual Dexterous Grasp of Large Objects with Tactile Sensing',
    authors: ['Ziming Li', 'Mingxuan Wu', 'Jiaqi Zhang', 'Hongfei Li', 'Yan Gan', 'Deqiang Ouyang', 'Ning Wang'],
    year: 2026, venue: 'arXiv preprint (IROS 2026)', arxiv: '2608.10383',
    url: 'https://arxiv.org/abs/2608.10383v3', type: 'paper',
  },
  {
    id: 'bicoord-2026', title: 'BiCoord: A Bimanual Manipulation Benchmark towards Long-Horizon Spatial-Temporal Coordination',
    authors: ['Xingyu Peng', 'Chen Gao', 'Liankai Jin', 'Annan Li', 'Si Liu'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2604.05831',
    url: 'https://arxiv.org/abs/2604.05831v1', type: 'paper',
  },
  {
    id: 'pa-bicoop-2026', title: 'PA-BiCoop: A Primary-Auxiliary Cooperative Framework for General Bimanual Manipulation',
    authors: ['Bai Qicheng', 'Wang Ziru', 'Ma Teli', 'Dai Guang', 'Wang Jingdong', 'Wang Mengmeng'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2606.28192',
    url: 'https://arxiv.org/abs/2606.28192v1', type: 'paper',
  },
  {
    id: 'equibim-2026', title: 'EquiBim: Learning Symmetry-Equivariant Policy for Bimanual Manipulation',
    authors: ['Zhiyuan Zhang', 'Aditya Mohan', 'Seungho Han', 'Wan Shou', 'Dongyi Wang', 'Yu She'],
    year: 2026, venue: 'arXiv preprint (IROS 2026)', arxiv: '2603.08541',
    url: 'https://arxiv.org/abs/2603.08541v3', type: 'paper',
  },
  {
    id: 'symbolic-bimanual-costs-2026', title: 'Closed-Loop Symbolic Cost Learning for Bimanual Trajectory Optimization',
    authors: ['Alinjar Dan', 'Iryna Hurova', 'Arun Kumar Singh', 'Karl Kruusamäe'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.18632',
    url: 'https://arxiv.org/abs/2612.18632v1', type: 'paper',
  },
  {
    id: 'duo-coordination-2026', title: 'Duo: Towards Spatiotemporal Action Coordination in Bimanual Policies',
    authors: ['Zhimu Zhou', 'Yuqi Yang', 'Yixin Lin', 'Junsen Zhang', 'Jian Zhao', 'Jiayu Zhong', 'Jiaxun Sun', 'Bingxin Wang', 'Binhua Zuo', 'Bo Zhao'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2611.32108',
    url: 'https://arxiv.org/abs/2611.32108v1', type: 'paper',
  },
  {
    id: 'dynamac-2026', title: 'One Hand Watches The Other: Dynamic Multi-Agent Cooperation for Sample-Efficient Bimanual Manipulation in Dynamic Environments',
    authors: ['Jan Ole von Hartz', 'Abhinav Valada', 'Joschka Boedecker'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2607.22119',
    url: 'https://arxiv.org/abs/2607.22119v1', type: 'paper',
  },
  {
    id: 'bicompodiff-2026', title: 'Grasp, Handover, Rotate: Bimanual Object Reorientation via Compositional Diffusion and Energy-Based Optimization',
    authors: ['Wun Lam Yeung', 'Wenjun Liu', 'Yui Cheung Yu', 'Zhengyan Lambo Qin', 'Qijin She', 'Heng Li', 'Ziqi Wang', 'Ping Tan'],
    year: 2026, venue: 'arXiv preprint (IROS 2026)', arxiv: '2607.21341',
    url: 'https://arxiv.org/abs/2607.21341v1', type: 'paper',
  },
  {
    id: 'human-handover-reach-2026', title: 'Modeling Direction-Conditioned Human Reaching Prediction for Object Handover',
    authors: ['Muhammad Akmal Mohammed Zaffir', 'Sumitaka Honji', 'Takahiro Wada'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.21302',
    url: 'https://arxiv.org/abs/2612.21302v1', type: 'paper',
  },
  {
    id: 'hantoken-2026', title: 'HanToken: Compact Visuomotor Policies for Bimanual Dexterous Imitation',
    authors: ['Yanan Zhou', 'Zhaoyan Qian', 'Zihao Li', 'Weiming Zhi'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.12561',
    url: 'https://arxiv.org/abs/2612.12561v1', type: 'paper',
  },
  {
    id: 'kitting-collaboration-2026', title: 'Human-Robot Collaboration Performance and Failure Taxonomy in Generative Visuomotor Models',
    authors: ['Amanuel Ergogo', 'Grant Henderson', 'Miguel Mateo Osorio Vela', 'Vidhi Mudaliar', 'Zhao Han'],
    year: 2026, venue: 'arXiv preprint (HRI 2027)', arxiv: '2612.19197',
    url: 'https://arxiv.org/abs/2612.19197v1', type: 'paper',
  },
  {
    id: 'legato-2025',
    title: 'LEGATO: Cross-Embodiment Imitation Using a Grasping Tool',
    authors: ['Mingyo Seo', 'H. Andy Park', 'Shenli Yuan', 'Yuke Zhu', 'Luis Sentis'],
    year: 2025, venue: 'IEEE Robotics and Automation Letters',
    arxiv: '2411.03682', url: 'https://arxiv.org/abs/2411.03682v3', type: 'paper',
  },
  {
    id: 'anyh-2026', title: 'AnyH: One Action-Chunking Policy for Any Execution Horizon',
    authors: ['Guian Fang', 'Hai Ci', 'Mike Zheng Shou'], year: 2026,
    venue: 'arXiv preprint', arxiv: '2612.04360', url: 'https://arxiv.org/abs/2612.04360', type: 'paper',
  },
  {
    id: 'anyh-code-2026', title: 'AnyH: One Action-Chunking Policy for Any Execution Horizon',
    authors: ['Guian Fang', 'Hai Ci', 'Mike Zheng Shou'], year: 2026, venue: 'AnyH implementation',
    url: 'https://github.com/Enderfga/AnyH/blob/6c8be6a3eb0fbab7e5ce68a844ef231d0f6cdb4a/README.md', type: 'docs',
  },
  {
    id: 'manipisa-2026', title: 'Lower Cost, Better Actions: ManipISA for Open-Weight Robot Agents',
    authors: ['Lei Ye', 'Xin Li', 'Annan Wang', 'Zunhan Wang', 'Lei Yang', 'Ziying Song', 'Jingyang Hu',
      'Xiaotian Chen', 'Kehua Yang', 'Chau Yuen', 'Jie Xiong', 'Hongbo Jiang'],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.05002',
    url: 'https://arxiv.org/abs/2612.05002', type: 'paper',
  },
  {
    id: 'neso-2026',
    title: 'Neso: Unlocking Robot-Use Capability in LLMs Efficiently via Reinforcement Learning',
    authors: [
      'Kehan Li', 'Kun Xiang', 'Zesen Cheng', 'Pengchong Qiao', 'Minghao Zhu', 'Bohan Hou', 'Xin Li', 'Minghua Zeng',
      'Siteng Huang', 'Yaxi Zhao', 'Xu Wang', 'Siheng Li', 'Chengju Liu', 'Jianfei Yang', 'Deli Zhao', 'Mingxiu Chen',
    ],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.02557', url: 'https://arxiv.org/abs/2612.02557', type: 'paper',
  },
  {
    id: 'neso-data-2026', title: 'Neso-18K', authors: ['MolinX Team'], year: 2026,
    venue: 'Hugging Face dataset card',
    url: 'https://huggingface.co/datasets/molinx-ai/Neso-18K/blob/68c367810eb45a50b61722440dd9f293f9b1e8f2/README.md', type: 'docs',
  },
  {
    id: 'neso-student-2026', title: 'Neso-4B', authors: ['MolinX Team'], year: 2026,
    venue: 'Hugging Face model card',
    url: 'https://huggingface.co/molinx-ai/Neso-4B/blob/76f75446e79cadde4990f2fce670cb3d394f69b4/README.md', type: 'docs',
  },
  {
    id: 'neso-harness-2026', title: 'Neso README', authors: ['MolinX Team'], year: 2026,
    venue: 'MolinX evaluation harness and results on GitHub',
    url: 'https://github.com/molinx-ai/Neso/blob/ed0608090fa7ba6d2c4b841a2dfc26cfa221d89e/README.md', type: 'docs',
  },
  {
    id: 'loopengine-2026',
    title: 'LoopEngine: Recursive Self-Improvement of Generalist Robot Policies from Deployment Rollouts',
    authors: [
      'Bofang Jia', 'Runxu He', 'Xinyang Song', 'Fengyin Ke',
      'Jingbo Gao', 'Qi Zhang', 'Wei Xiao', 'Zhenyu Wu',
      'Haichao Liu', 'Haoqian Wang', 'Shizhe Zhang', 'Jingsong Liang',
      'Yingqi Zheng', 'Peizhi Tang', 'Minghui Lin', 'Yuquan Xue',
      'Xiaofeng Wang', 'Zheng Zhu', 'Wanhua Li', 'Ziwei Wang',
    ],
    year: 2026, venue: 'arXiv preprint', arxiv: '2612.06147',
    url: 'https://arxiv.org/abs/2612.06147', type: 'paper',
  },
  // rl-finetuning also cites gr00t-2-2026, registered in world-models.ts (project page re-read 2026-11-12).
  // rl-finetuning, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 2 Nov 2026).
  {
    id: 'repair-vla-distill-2026',
    title: 'Beyond Policy Patches: Distilling RL Specialists into Vision-Language-Action Policies',
    authors: [
      'Zhennan Jiang', 'Tingying Xie', 'Shilong Ji', "Shu'ang Yu", 'Tianxing Zhou', 'Yuhui Chen', 'Jiahuan Gao',
      'Kaizhi Xie', 'Yuanfan Xu', 'Feng Gao', 'Yu Wang', 'Haoran Li', 'Dongbin Zhao', 'Chao Yu',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.02777',
    url: 'https://arxiv.org/abs/2611.02777',
    type: 'paper',
  },
  // rl-finetuning, 2026-11-12. arXiv Atom API and HTML read 2026-11-12 (v1 4 Nov 2026).
  {
    id: 'generalist-rl-improvement-2026',
    title: 'Reinforcement Learning Enables Scaling Generalist Robot Policy Improvement',
    authors: [
      'Michal Korniak', 'Marco Bagatella', 'Ralf Römer', 'Michal Nauman', 'Yarden As', 'Pranav Vignesh', 'Manan Agarwal',
      'Leander Diaz-Bone', 'Piotr Zalewski', 'Mikołaj Czarnecki', 'Lenart Treven', 'Shashwat Saxena',
      'Sreyas Venkataraman', 'Sarvesh Patil', 'Zhiyuan Zhou', 'Daniel Marta', 'Oier Mees',
      'Nur Muhammad Mahi Shafiullah', 'Carmelo Sferrazza', 'Bhavya Sukhija', 'Angela P. Schoellig', 'Andreas Krause',
      'Max Simchowitz', 'Andrew Wagenmaker',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.06905',
    url: 'https://arxiv.org/abs/2611.06905',
    type: 'paper',
  },
  // rl-finetuning, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 13 Oct 2026).
  {
    id: 'accrue-2026',
    title: 'ACCRUE: Continual Off-Policy Reinforcement Learning for Robot Foundation Models',
    authors: ['Changyeon Kim', 'Kimin Lee', 'Yashraj Narang', 'Yijie Guo'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.18596',
    url: 'https://arxiv.org/abs/2610.18596',
    type: 'paper',
  },
  // rl-finetuning, 2026-11-12. arXiv Atom API read 2026-11-12 (v3; v1 19 Oct 2026).
  {
    id: 'collective-experience-learning-2026',
    title: 'Learning from Fleet Experience: Collective Experience Learning Across 96 Robots',
    authors: [
      'Chao Yu', "Shu'ang Yu", 'Hao Lin', 'Hongzhi Zang', 'Yuxiang Yan', 'Chenxi Jiang', 'Zhen Guo', 'Chuankang Li',
      'Yihao Chen', 'Xin Xu', 'Xu Fu', 'Jiakai Zhou', 'Liangzhi Shi', 'Hongyi Ren', 'Yiwei Liu', 'Jing Wu',
      'Yuanqing Wang', 'Chen Wu', 'Bo Dai', 'Chunyu Yang', 'Hongliang Huang', 'Shuoyu Yue', 'Weiqi Yin', 'Yinuo Chen',
      'Ruihua Chen', 'Chunyang Zhu', 'Han Xiao', 'Yanghao Li', 'Ruipu Wu', 'Zhikai Cai', 'Xiu Chen', 'Xu Tan', 'Si Liu',
      'Yuchen Yan', 'Jialin Zhang', 'Wen Zeng', 'Yiming Zhou', 'Zixiao Huang', 'Xinlei Chen', 'Guanghui Ren',
      'Quanlu Zhang', 'Boxun Li', 'Maoqing Yao', 'Yu Wang',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.25736',
    url: 'https://arxiv.org/abs/2610.25736',
    type: 'paper',
  },
  // rl-finetuning, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 3 Nov 2026).
  {
    id: 'cronos-2026',
    title: 'CRONOS: Benchmarking Non-Episodic Reinforcement Learning for Robotic Manipulation',
    authors: ['Po-Yi Wu', 'Djengo Cyun-Jyun Fang', 'Dian Cheng', 'Tsung-Wei Ke'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.05080',
    url: 'https://arxiv.org/abs/2611.05080',
    type: 'paper',
  },
  {
    id: 'so101-demo-scaling-2026',
    title: 'From 12 to 200 Demonstrations: How ACT, Diffusion Policy, SmolVLA and π0.5 Scale on a Low-Cost Arm',
    authors: ['Simon Cowling'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.37170',
    url: 'https://arxiv.org/abs/2610.37170',
    type: 'paper',
  },
  // realtime-execution, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 2 Nov 2026).
  {
    id: 'vla-lagbench-2026',
    title: 'VLALagBench: Understanding When and Why VLA Inference Latency Matters',
    authors: [
      'Qi Wen', 'Borui Xu', 'Hussein Amro', 'Hongshi Tan', 'Hanmin Lin', 'Chaoyi Ruan', 'Shanghao Liu', 'Gang Yang',
      'Yuejiang Liu', 'Jiafei Duan', 'Bingsheng He', 'Jason Clemons', 'Christos Kozyrakis', 'Wenqi Jiang',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.03103',
    url: 'https://arxiv.org/abs/2611.03103',
    type: 'paper',
  },
  // realtime-execution, 2026-11-12. arXiv Atom API read 2026-11-12 (v2 26 Oct 2026).
  {
    id: 'vla-hwbench-2026',
    title: 'VLA-HWBench: Where the Time Goes When VLA Models Run on Edge Hardware',
    authors: ['Borui Xu', 'Hongshi Tan', 'Wenqi Jiang', 'Bingsheng He', 'Ming Wu', 'Jason Zeng', 'Michael Heinrich'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.34717',
    url: 'https://arxiv.org/abs/2610.34717',
    type: 'paper',
  },
  // realtime-execution, 2026-11-12. arXiv Atom API and abstract page read 2026-11-12 (v1 17 Oct 2026).
  {
    id: 'flashrt-pai-2026',
    title: 'FlashRT-PAI: Fast Kernels Are Not Fast Pipelines for Physical AI',
    authors: ['Liang Su', 'David Chen', 'Jason Li', 'Kevin Guo', 'Teresa Lv'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.24349',
    url: 'https://arxiv.org/abs/2610.24349',
    type: 'paper',
  },
  // realtime-execution, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 17 Oct 2026).
  {
    id: 'libero-dynamic-2026',
    title: 'LIBERO-Dynamic: Benchmarking Robotic Manipulation in Dynamic Environments',
    authors: ['Shaojie Ren', 'Jingwen Sun', 'Zezhi Liu', 'Hongjin Chen', 'Xin Jin', 'Wei Zou', 'Zhibo Chen'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.24579',
    url: 'https://arxiv.org/abs/2610.24579',
    type: 'paper',
  },
  {
    id: 'dash-asynchronous-2026',
    title: 'Decoupled Asynchronous System for Humanoids (DASH): Latency-Agnostic Scaling of Vision-Language-Action Models for Humanoid Manipulation',
    authors: [
      'Bingzhang Wang', 'Nathan Zhao', 'Jialeng Ni', 'Jiayin Zheng', 'Yin Zhang', 'Kehua Chen',
      'Jian Yao',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.11854',
    url: 'https://arxiv.org/abs/2611.11854',
    type: 'paper',
  },
  {
    id: 'vla-reactive-execution-2026',
    title: 'What Makes a VLA Reactive? A Study of Execution Strategies for Dynamic Manipulation',
    authors: ['Zhuoyue Li', 'Zhendong Han', 'Pankhuri Vanjani', 'Wenting Li', 'Rudolf Lioutikov'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.15491',
    url: 'https://arxiv.org/abs/2611.15491',
    type: 'paper',
  },
  // realtime-execution, 2026-11-12. Blog post read 2026-11-12 (published 13 October 2026).
  {
    id: 'pi-api-beta-2026',
    title: 'Frontier Models for Every Robot: Announcing our API beta',
    authors: ['Physical Intelligence'],
    year: 2026,
    venue: 'Physical Intelligence blog',
    url: 'https://www.pi.website/blog/api-beta',
    type: 'blog',
  },
  // cross-embodiment, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 10 Nov 2026).
  {
    id: 'ciallo-2026',
    title: 'CIALLO: Learning Shared Intent Representations for Cross-Embodiment Manipulation',
    authors: [
      'Choo Sin Wai', 'Dake Zhong', 'Jingye Zhang', 'Zhifang Liu', 'Siyao Xiao', 'Zirong Ding', 'Yuhong Zhang',
      'Kangjie Chen', 'Dongbin Zhang', 'Guorui Song', 'Guocun Wang', 'Peng Jiao', 'Haoqian Wang',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.13732',
    url: 'https://arxiv.org/abs/2611.13732',
    type: 'paper',
  },
  // cross-embodiment, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 20 Oct 2026).
  {
    id: 'multiview-lam-2026',
    title: 'Multi-View Latent Action Pretraining for Cross-Embodiment Robot Learning from Videos',
    authors: [
      'Oliver Hausdörfer', 'Felix Minzenmay', 'Mani Majd', 'Maximilian P. Christof', 'Shiyuan Zhang',
      'Angela P. Schoellig',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.27794',
    url: 'https://arxiv.org/abs/2610.27794',
    type: 'paper',
  },
  // cross-embodiment, 2026-11-12. Skild AI blog read 2026-11-12 (dated "Nov 2026"; byline "Skild Team in
  // collaboration with NVIDIA").
  {
    id: 'skild-steel-2026',
    title: 'Steel: Scaling Simulation Across Robots, Tasks, and Worlds',
    authors: ['Skild Team'],
    year: 2026,
    venue: 'Skild AI blog',
    url: 'https://skild.ai/blogs/steel',
    type: 'blog',
  },
  // knowledge-insulation, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 3 Nov 2026).
  {
    id: 'gradient-routing-mot-vla-2026',
    title: 'Should the Action Expert Train the VLM? Action-Token Supervision and Gradient Routing in Mixture-of-Transformer VLAs',
    authors: [
      'Asher James Hancock', 'Boyi Li', 'Yuxiao Chen', 'Shuhan Tan', 'Wenhao Ding', 'Thomas Tian', 'Yan Wang',
      'Boris Ivanovic', 'Marco Pavone',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.05249',
    url: 'https://arxiv.org/abs/2611.05249',
    type: 'paper',
  },
  // knowledge-insulation, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 12 Aug 2026).
  {
    id: 'g0-5-2026',
    title: 'G0.5: One Autoregressive Stream for Robot Reasoning and Action',
    authors: [
      'Yicheng Liu', 'Zibin Dong', 'Baijun Ye', 'Tianyuan Yuan', 'Tao Jiang', 'Anqi Yang', 'Shicheng Cao', 'Haonan Liu',
      'Yue Sun', 'Zihan Guo', 'Xiao Liu', 'Dong Ke', 'Changxun Pan', 'Chenru Wu', 'Tailai Cheng', 'Xiaoshu Ren',
      'Xinlei Zhang', 'Jianning Cui', 'Zijie Zhao', 'Haoyu Zhang', 'Kaiming Xu', 'Haodong Yang', 'Bowen Zhang',
      'Jiahui Niu', 'Shaoting Zhu', 'Shiduo Zhang', 'Hang Zhao',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2608.11739',
    url: 'https://arxiv.org/abs/2608.11739',
    type: 'paper',
  },
  // knowledge-insulation, 2026-11-12. arXiv Atom API and HTML read 2026-11-12 (v1 15 Oct 2026; Kyutai).
  {
    id: 'reki-2026',
    title: 'REKI: Registering Knowledge in VLAs',
    authors: ['Juliette Marrie', 'Paul Pacaud', 'Adrien Ramanana Rahary', 'Shizhe Chen', 'Moritz Böhle'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.22178',
    url: 'https://arxiv.org/abs/2610.22178',
    type: 'paper',
  },
  // robot-learning-roadmap, 2026-11-12. Hugging Face blog read 2026-11-12 (published 5 November 2026).
  {
    id: 'lerobot-v0-7-2026',
    title: 'LeRobot v0.7.0: From Terabytes to Prompting Robots',
    authors: ['LeRobot'],
    year: 2026,
    venue: 'Hugging Face blog',
    url: 'https://huggingface.co/blog/lerobot/lerobot-release-v070',
    type: 'blog',
  },
  // action-spaces, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 28 Oct 2026).
  {
    id: 'same-label-interface-2026',
    title: 'Same Label, Different Interface: Beyond Action-Space Labels in Robot Learning',
    authors: ['Arshia Sangwan', 'Zhongyang Zhang'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.38104',
    url: 'https://arxiv.org/abs/2610.38104',
    type: 'paper',
  },
  // action-spaces, 2026-11-12. arXiv Atom API read 2026-11-12 (v1 1 Nov 2026).
  {
    id: 'ode-policy-2026',
    title: 'ODE Policy: Robot Learning via Action Dynamics, Not Actions',
    authors: [
      'Jindou Jia', 'Jingliang Li', 'Kuangji Zuo', 'Tuo An', 'Yuxuan Hu', 'Mengfei Zhao', 'Bofan Lyu', 'Jiaqi Bai',
      'Daoyuan Zhu', 'Hengyu Dai', 'Junpeng Zhang', 'Jianfei Yang',
    ],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2611.01729',
    url: 'https://arxiv.org/abs/2611.01729',
    type: 'paper',
  },
  // action-spaces, 2026-11-12. arXiv Atom API read 2026-11-12 (v2; v1 9 Oct 2026).
  {
    id: 'reat-2026',
    title: 'ReAT: Residual Action Tokenization for Autoregressive Robot Policies',
    authors: ['Dijia Zhan', 'Zhuo Li', 'Xuemiao Xu', 'Sun Zheng', 'Jinyi Li', 'Wenjun Wang', 'Jie Tang'],
    year: 2026,
    venue: 'arXiv preprint',
    arxiv: '2610.13093',
    url: 'https://arxiv.org/abs/2610.13093',
    type: 'paper',
  },
  // foundation-models, 2026-11-12. Dyna Robotics research post read 2026-11-12 (dated "August 2026"; author
  // "Dyna Robotics").
  {
    id: 'dyna-2-2026',
    title: 'Dyna-2: A 1-Million-Hour Scaling Law for World-Action Models',
    authors: ['Dyna Robotics'],
    year: 2026,
    venue: 'Dyna Robotics research',
    url: 'https://www.dyna.co/dyna-2',
    type: 'blog',
  },
  // rl-finetuning methods table, 2026-11-14. Project page read 2026-11-14: links "Code (Robomimic/Gym/WidowX)"
  // to github.com/ajwagen/dsrl and "Code (π0)" to github.com/nakamotoo/dsrl_pi0; same eight authors as dsrl-2025.
  {
    id: 'dsrl-site-2025',
    title: 'Steering Your Diffusion Policy with Latent Space Reinforcement Learning: project page',
    authors: [
      'Andrew Wagenmaker', 'Mitsuhiko Nakamoto', 'Yunchu Zhang', 'Seohong Park', 'Waleed Yagoub',
      'Anusha Nagabandi', 'Abhishek Gupta', 'Sergey Levine',
    ],
    year: 2025,
    url: 'https://diffusion-steering.github.io/',
    type: 'docs',
  },
  // rl-finetuning methods table, 2026-11-14. GitHub API read 2026-11-14: one commit, 8d21b9c (5 Aug 2025),
  // license null. README links the base diffusion-policy checkpoints for the Robomimic and Gym experiments.
  {
    id: 'dsrl-repo-2025',
    title: 'DSRL official implementation (8d21b9c)',
    authors: ['ajwagen'],
    year: 2025,
    url: 'https://github.com/ajwagen/dsrl/tree/8d21b9cf55459f022c0e769bca1343edd9d30e5a',
    type: 'docs',
  },
];
