/**
 * Primary sources for the December 2026 guides to world action models, robot
 * benchmarks, home robots and underwater robots. Same schema and author-field
 * policy as data/citations.ts: every entry was opened and checked against the
 * page it names, and the comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // Sources first used in the world-action-models guide.
  // Abstract and section 1: WAMs "unify predictive state modeling with action generation, targeting
  // a joint distribution over future states and actions rather than actions alone". Cascaded WAMs
  // first model future states "from which actions are subsequently derived"; a Joint WAM is
  // "directly modeling the joint distribution". Table: UniPi is listed as cascaded with a
  // "Lightweight IDM (CNN + MLP)".
  {
    id: 'wam-next-frontier-survey-2026',
    title: 'World Action Models: The Next Frontier in Embodied AI',
    authors: [
      'Siyin Wang', 'Junhao Shi', 'Zhaoyang Fu', 'Xinzhe He', 'Feihong Liu', 'Chenchen Yang',
      'Yikang Zhou', 'Zhaoye Fei', 'Jingjing Gong', 'Jinlan Fu', 'Mike Zheng Shou',
      'Xuanjing Huang', 'Xipeng Qiu', 'Yu-Gang Jiang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2605.12090',
    url: 'https://arxiv.org/abs/2605.12090',
    type: 'paper',
  },
  // "Recent WAMs repurpose large video generation models"; "Large-scale pretrained video generation
  // models serve as a major source of such components". The survey also notes a parallel line
  // without a video backbone.
  {
    id: 'wam-survey-2026',
    title: 'World Action Models: A Survey',
    authors: [
      'Qiuhong Shen', 'Shihua Zhang', 'Yue Liao', 'Qi Li', 'Zhenxiong Tan', 'Shizun Wang',
      'Shuicheng Yan', 'Xinchao Wang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2606.20781',
    url: 'https://arxiv.org/abs/2606.20781',
    type: 'paper',
  },
  // Table 2 and abstract: "improves average real-world folding success rate from 92.5% to 96.3%";
  // four garment categories, "resulting in 20 trials per category"; "matched robot platform,
  // pretraining data, post-training data, and evaluation criteria"; comparisons are "often
  // confounded by differences in data sources, robot embodiments, and task protocols". The article's
  // 77 and 74 of 80 are those rates times 80.
  {
    id: 'dswam-2026',
    title: 'DSWAM: A Dual-System World Action Foundation Model for Fine-Grained Robot Manipulation',
    authors: [
      'Jian Zhu', 'Jianjun Zhang', 'Taiyi Su', 'Tianbin Liu', 'Zhangyuan Wang', 'Kai Xie',
      'Zitai Huang', 'Chong Ma', 'Youzhang He', 'Tianjian Wang', 'Hanyang Wang', 'Weihao Ding',
      'Yi Xu',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2607.04927',
    url: 'https://arxiv.org/abs/2607.04927',
    type: 'paper',
  },
  // "We train a small model to estimate actions given input images"; "it can take a minute to
  // generate highly photorealistic videos".
  {
    id: 'unipi-2023',
    title: 'Learning Universal Policies via Text-Guided Video Generation',
    authors: [
      'Yilun Du', 'Mengjiao Yang', 'Bo Dai', 'Hanjun Dai', 'Ofir Nachum', 'Joshua B. Tenenbaum',
      'Dale Schuurmans', 'Pieter Abbeel',
    ],
    year: 2023,
    accessedOn: '2026-12-24',
    venue: 'NeurIPS 2023',
    arxiv: '2302.00111',
    url: 'https://arxiv.org/abs/2302.00111',
    type: 'paper',
  },
  // "UWM can flexibly represent a policy, a forward dynamics, an inverse dynamics, and a video
  // generator". Venue read in the RSS XXI proceedings, paper 15.
  {
    id: 'uwm-2025',
    title: 'Unified World Models: Coupling Video and Action Diffusion for Pretraining on Large Robotic Datasets',
    authors: [
      'Chuning Zhu', 'Raymond Yu', 'Siyuan Feng', 'Benjamin Burchfiel', 'Paarth Shah',
      'Abhishek Gupta',
    ],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'RSS 2025',
    arxiv: '2504.02792',
    url: 'https://arxiv.org/abs/2504.02792',
    type: 'paper',
  },
  // "a single model can tackle diverse functions beyond policy learning, such as forward and inverse
  // dynamics modeling and video generation". Venue read in the RSS XXI proceedings, paper 74.
  {
    id: 'uva-2025',
    title: 'Unified Video Action Model',
    authors: ['Shuang Li', 'Yihuai Gao', 'Dorsa Sadigh', 'Shuran Song'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'RSS 2025',
    arxiv: '2503.00200',
    url: 'https://arxiv.org/abs/2503.00200',
    type: 'paper',
  },
  // Standings the site loads, read on 24 December 2026: DreamZero 1735 (standard deviation 42.6, 190
  // comparisons), pi05_droid 1608 (30.7, 745). The official list takes policies with at least 100
  // A/B evaluations. Evaluator organizations for DreamZero: nvidia 111, frodobots 46, KAIST 16,
  // UPenn 11, CTU Prague 6. Against pi05_droid, DreamZero won 23 of 36 comparisons in the site's data:
  // 12 of 20 made at NVIDIA and 11 of 16 made at four other organizations. The last counted
  // evaluation is from September 2026. The /leaderboard
  // address answers with a 404 status, so the entry uses the root page.
  {
    id: 'roboarena-leaderboard-2026-12',
    title: 'RoboArena leaderboard',
    authors: ['RoboArena'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboArena project site',
    url: 'https://robo-arena.github.io/',
    type: 'docs',
  },
  // Table 4: DeMaVLA 95.0, 100.0, 75.0 and 100.0 on the four garments, 92.5% average, 2:18. DSWAM's
  // table prints the same figures for it.
  {
    id: 'demavla-2026',
    title: 'DeMaVLA: A Vision-Language-Action Foundation Model for Generalizable Deformable Manipulation',
    authors: [
      'Taiyi Su', 'Jian Zhu', 'Tianjian Wang', 'Youzhang He', 'Zitai Huang', 'Jianjun Zhang',
      'Chong Ma', 'Hanyang Wang', 'Tianjiao Zhang', 'Munan Yin', 'Weihao Ding', 'Yi Xu',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2605.31286',
    url: 'https://arxiv.org/abs/2605.31286',
    type: 'paper',
  },
  // Table 3, six physical results, three of 30 trials and three of 50. Added up, 240 trials per
  // method: LaWAM 148 successes, π0.5 117, Fast-WAM 67. Fold Towel, 30 trials: LingBot-VA 0.0,
  // π0.5 83.3. Table 1, latency: π0.5 220, Fast-WAM 486, LingBot-VA 4482. "LaWAM predicts an
  // action chunk in 187 ms", all methods "on the same A100 GPU". "compact latent visual subgoals
  // instead of reconstructed future video". The arXiv comment says accepted at CoRL 2026.
  {
    id: 'lawam-2026',
    title: 'LaWAM: Latent World Action Models for Efficient Dynamics-Aware Robot Policies',
    authors: [
      'Jialei Chen', 'Kai Wang', 'Kang Chen', 'Shuaihang Chen', 'Feng Gao', 'Wenhao Tang',
      'Zhiyuan Li', 'Weilin Liu', 'Zhuyu Yao', 'Boxun Li', 'Yuanbo Xu', 'Chao Yu',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint (CoRL 2026)',
    arxiv: '2606.15768',
    url: 'https://arxiv.org/abs/2606.15768',
    type: 'paper',
  },
  // Table I, average of four UR5 tasks: 43.4% after supervised fine-tuning, 75.1% after
  // reinforcement learning, 61.4% for π0.5, 4.0% for Fast-WAM. No run count is printed. "the WAM
  // visual predictions increasingly depict task completion, rising from 18% to 50%, while the
  // corresponding action-conditioned predictions remain at 6–13% throughout". First affiliation KTH.
  {
    id: 'imagine-to-achieve-2026',
    title: 'Achieve What You Imagined: Learning to Align Actions with Visual Plans',
    authors: [
      'Yuheng Qiao', 'Ziran Wei', 'Xiaohan Wang', 'Daqiang Guo', 'Yichen Luo', 'Zhibo Pang',
      'Peng Zhou', 'Sichao Liu',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2609.33832',
    url: 'https://arxiv.org/abs/2609.33832',
    type: 'paper',
  },
  // Demonstrations: "1h 33m (512 episodes) for sorting and 2h 14m (480 episodes)"; the video model
  // was "finetuned on a broader 200-hour corpus"; mimic-video 72.2 and 92.6 against a single-task
  // DiT-Block Policy at 42.6 and 74.1 and the team's own "π0.5-style VLA" at 22.2 and 60.7, "54
  // rollouts per task". Title and authors match the proceedings page. The arXiv
  // preprint is 2512.15692, with two fewer authors.
  {
    id: 'mimic-video-2026',
    title: 'mimic-video: Video-Action Models for Generalizable Robot Control Beyond VLAs',
    authors: [
      'Jonas Pai', 'Liam Achenbach', 'Oliver Sanchez', 'Stefanos Charalambous',
      'Victoriano Montesinos', 'Benedek Forrai', 'Oier Mees', 'Elvis Nava',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RSS 2026',
    url: 'https://www.roboticsproceedings.org/rss22/p077.pdf',
    type: 'paper',
  },
  // Table 3, median latency "on a single RTX 6000 Ada GPU": π0.5 100 ms, Cosmos Policy 956, Fast-WAM
  // 1,418, LingBot-VA 4,701. Table 10, on RoboTwin tasks: π0.5 159, Fast-WAM 687.
  {
    id: 'wam-vla-diagnostics-2026',
    title: 'Beyond Task Success: Behavioral and Representational Diagnostics for WAM and VLA',
    authors: ['Hung Mai', 'Bin Zhu', 'Tuan Do'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2606.01095',
    url: 'https://arxiv.org/abs/2606.01095',
    type: 'paper',
  },
  // Table 5, on one A6000: ImageWAM 263 ms, Fast-WAM 302 ms, Fast-WAM-IDM, which generates video
  // first, 1,081 ms. "it only needs to model a target-frame transformation". Table 4, four physical
  // tasks: ImageWAM 84.5, Fast-WAM 79.0, π0.5 72.3. The text says "over 100 trials" and the appendix
  // "over 50 trials per task".
  {
    id: 'imagewam-2026',
    title: 'ImageWAM: Do World Action Models Really Need Video Generation, or Just Image Editing?',
    authors: [
      'Yuyang Zhang', 'Wenyao Zhang', 'Zekun Qi', 'He Zhang', 'Haitao Lin', 'Jingbo Zhang',
      'Yao Mu', 'Xiaokang Yang', 'Wenjun Zeng', 'Xin Jin',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2606.19531',
    url: 'https://arxiv.org/abs/2606.19531',
    type: 'paper',
  },
  // "12.2 ms inference latency with ∼25× speedup on an NVIDIA H100 GPU"; "We qualitatively evaluate
  // RealtimeWAM* on a real-world T-shirt-folding task", so success is measured only in simulation.
  {
    id: 'realtimewam-2026',
    title: 'RealtimeWAM: One-Step Asynchronous World Action Models',
    authors: [
      'Chengtao Lv', 'Jinyang Du', 'Shuyi Feng', 'Yang Yong', 'Shiqiao Gu', 'Shunzi Yang',
      'Ruihao Gong', 'Shen Ren', 'Tianwei Zhang', 'Wenya Wang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2610.06617',
    url: 'https://arxiv.org/abs/2610.06617',
    type: 'paper',
  },
  // Offline on held-out episodes of a drink-mixing routine, both models "learned from 2,932
  // glove-teleoperated demonstrations". "with the dense visual history it was trained on, the WAM is
  // 1.9 mm more accurate than the VLA"; with one frame per request and the measured delays "the VLA
  // is 4.0 mm more accurate".
  {
    id: 'qwam-history-2026',
    title: 'Imagination Needs the Right History: World-Action Models versus VLAs for Long-Horizon Dexterous Bimanual Manipulation',
    authors: ['Ji Pei'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2611.37173',
    url: 'https://arxiv.org/abs/2611.37173',
    type: 'paper',
  },
  // "the route-enabled variants outperform their matched controls by 16.14% and 14.93%" on
  // LIBERO-Plus and "underperform their controls by 2.33% and 4.00%" on RoboCasa-GR1. Reversal
  // "reduces success by 6.08-11.08% on RoboCasa-GR1" and by 24.24-32.37% on LIBERO-Plus; corruption
  // "produces no substantial change in success rate". Eight of the twelve authors list a Samsung
  // affiliation, the first author included.
  {
    id: 'wam-design-study-2026',
    title: 'What Matters in Designing World Action Models: An Empirical Study',
    authors: [
      'Chao Tang', 'Haoqing Wang', 'Zilang Cen', 'Weishi Mi', 'Wei Xia', 'Fangcheng Liu',
      'Anda Cheng', 'Yeqing Shen', 'Xiaohui Cui', 'Xiaoyuan Zhang', 'Yehui Tang', 'Tingguang Li',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2609.24048',
    url: 'https://arxiv.org/abs/2609.24048',
    type: 'paper',
  },
  // "the imagined video may move an object above its target but continue holding it instead of
  // releasing it". The first page prints the NeurIPS 2026 workshop.
  {
    id: 'cag-wam-2026',
    title: 'Completion Aware Guidance for World Action Models',
    authors: ['Seungyeon Kim', 'Junhoo Lee', 'Baekseung Kim', 'Minkyu Kim', 'Nojun Kwak'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Robot Learning with World Models workshop, NeurIPS 2026',
    arxiv: '2610.01559',
    url: 'https://arxiv.org/abs/2610.01559',
    type: 'paper',
  },
  // Abstract: "WAMs for policy reinforcement learning move the arm as commanded yet can show the
  // object outcome of a different action".
  {
    id: 'opie-wam-2026',
    title: 'A Case of Mistaken Identity: Repairing Consequence Identity in World Action Models',
    authors: ['Zhiruo Zhou', 'Zelin Li', 'Xiwen Chen', 'Yucheng Chen', 'Xiaojun Zhu', 'Houde Liu'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2611.39268',
    url: 'https://arxiv.org/abs/2611.39268',
    type: 'paper',
  },
  // Table 6 and section 5.6: WAtcher "succeeds in 148 of its 200 trials (74.0%)", π0.5 59.5%,
  // Fast-WAM 48.5%; five UR7e tasks, 40 trials each, "All methods are trained on the same 50
  // teleoperated demonstrations per task". "hazards fall from 43 to 6 of 60 runs, against 19 for a
  // depth-based collision check, 13 without imagined frames". It "scores each candidate chunk from
  // its imagined outcome".
  {
    id: 'watcher-wam-2026',
    title: 'WAtcher: Watching Ahead for Safe Robotic Manipulation with Efficient World-Action Models',
    authors: [
      'Ziyu Shan', 'Xiao Ma', 'Kangrui Yu', 'Changjie Wang', 'Gaoyuan Wu', 'Zaijia Yang',
      'Chuanrui Zhang', 'Qirui Li', 'Yanbo Zhang', 'Duomin Wang', 'Ziwei Wang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2611.34124',
    url: 'https://arxiv.org/abs/2611.34124',
    type: 'paper',
  },
  // Sources first used in the robot-benchmarks guide.
  // Table 4 gives simulated and robot success for each of the ten tasks, with the best of 19
  // finalists: water pouring 94, 0 and 75. "68.4% (684 of 1,000 episodes)" is the authors' own run:
  // "we run the organisers' evaluation code with the same seeds and settings". "PeaceVLA succeeds in
  // 54 of 200 trials (27.0%)" is the organizers' robot final, "with 20 trials per task spread over
  // five scene settings". "Simulated success does not predict success on the robot (Spearman ρ =
  // 0.22 over the ten tasks)". For the preliminary model, the organizers' run and the authors' "agree
  // within seven episodes on nine tasks. They differ on handle basket, with 11 against 90 successes".
  {
    id: 'peacevla-2026',
    title: 'Time-Aligned Sim-Real Co-Training and Guarded Execution for Dual-Arm Manipulation',
    authors: ['Wenhao Li', 'Yurong Liu', 'Kai Kang', 'Yilong Yin', 'Liqiang Nie'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2612.27965',
    url: 'https://arxiv.org/abs/2612.27965',
    type: 'paper',
  },
  // "features 100 completely unique, hand-designed tasks"; "each task comes with an infinite supply
  // of demos through the use of motion planners".
  {
    id: 'rlbench-2019',
    title: 'RLBench: The Robot Learning Benchmark & Learning Environment',
    authors: ['Stephen James', 'Zicong Ma', 'David Rovick Arrojo', 'Andrew J. Davison'],
    year: 2019,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '1909.12271',
    url: 'https://arxiv.org/abs/1909.12271',
    type: 'paper',
  },
  // "consisting of 50 distinct robotic manipulation tasks"; "generalize to accelerate the
  // acquisition of entirely new, held-out tasks".
  {
    id: 'meta-world-2019',
    title: 'Meta-World: A Benchmark and Evaluation for Multi-Task and Meta Reinforcement Learning',
    authors: [
      'Tianhe Yu', 'Deirdre Quillen', 'Zhanpeng He', 'Ryan Julian', 'Avnish Narayan',
      'Hayden Shively', 'Adithya Bellathur', 'Karol Hausman', 'Chelsea Finn', 'Sergey Levine',
    ],
    year: 2019,
    accessedOn: '2026-12-24',
    venue: 'CoRL 2019',
    arxiv: '1910.10897',
    url: 'https://arxiv.org/abs/1910.10897',
    type: 'paper',
  },
  // CALVIN: "from 4.54 to 4.75 and from 4.67 to 4.80 on the ABC→D and ABCD→D split, respectively";
  // "prompted with 1000 unique instruction chains, each containing five instructions". LIBERO:
  // "report success rates on each split and the average success rate across all splits".
  {
    id: 'xiaomi-robotics-0-2026',
    title: 'Xiaomi-Robotics-0: An Open-Sourced Vision-Language-Action Model with Real-Time Execution',
    authors: [
      'Rui Cai', 'Jun Guo', 'Xinze He', 'Piaopiao Jin', 'Jie Li', 'Bingxuan Lin', 'Futeng Liu',
      'Wei Liu', 'Fei Ma', 'Kun Ma', 'Feng Qiu', 'Heng Qu', 'Yifei Su', 'Qiao Sun', 'Dong Wang',
      'Donghao Wang', 'Yunhong Wang', 'Rujie Wu', 'Diyun Xiang', 'Yu Yang', 'Hangjun Ye',
      'Yuan Zhang', 'Quanyun Zhou',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2602.12684',
    url: 'https://arxiv.org/abs/2602.12684',
    type: 'paper',
  },
  // "the definition of 1,000 everyday activities, grounded in 50 scenes". Robot test of one
  // trash-collecting activity: "different success rates in simulation (50 runs, ∼40% success) and in
  // the real world with optimal (27 runs, ∼22%) and trained policies (26 runs, 0%)".
  {
    id: 'behavior-1k-2024',
    title: 'BEHAVIOR-1K: A Human-Centered, Embodied AI Benchmark with 1,000 Everyday Activities and Realistic Simulation',
    authors: [
      'Chengshu Li', 'Ruohan Zhang', 'Josiah Wong', 'Cem Gokmen', 'Sanjana Srivastava',
      'Roberto Martín-Martín', 'Chen Wang', 'Gabrael Levine', 'Wensi Ai', 'Benjamin Martinez',
      'Hang Yin', 'Michael Lingelbach', 'Minjune Hwang', 'Ayano Hiranaka', 'Sujay Garlanka',
      'Arman Aydin', 'Sharon Lee', 'Jiankai Sun', 'Mona Anvari', 'Manasi Sharma', 'Dhruva Bansal',
      'Samuel Hunter', 'Kyu-Young Kim', 'Alan Lou', 'Caleb R Matthews', 'Ivan Villa-Renteria',
      'Jerry Huayang Tang', 'Claire Tang', 'Fei Xia', 'Yunzhu Li', 'Silvio Savarese',
      'Hyowon Gweon', 'C. Karen Liu', 'Jiajun Wu', 'Li Fei-Fei',
    ],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2403.09227',
    url: 'https://arxiv.org/abs/2403.09227',
    type: 'paper',
  },
  // Page updated 24 December 2026. "The Overall score is the average task success rate on the
  // 50-task benchmark"; "Composite-Unseen tasks are held out from pretraining and evaluated
  // zero-shot". Xiaomi-Robotics-2, a VLA: 69.2 overall, 72.1 on composite tasks seen in training,
  // 44.8 on unseen ones; its submission record says "Evaluated by RoboCasa team with private access
  // to model weights and code". TermiAgent-RSI, an agent: 93.2 overall, 93.3 on unseen composite
  // tasks; its record says "Author-run results, pending official verification".
  {
    id: 'robocasa365-leaderboard-2026',
    title: 'RoboCasa Leaderboard',
    authors: ['RoboCasa'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboCasa project site',
    url: 'https://robocasa.ai/leaderboard.html',
    type: 'docs',
  },
  // Latest notice December 2026. silos-0, an agent: "1070 / 1200", "89.2 %", labeled "Submission",
  // "Gripper physics modified". Astranomy Agentic, from NVIDIA: "449 / 600", "74.8 %". The best entry
  // without an agent is CamUVA-Cosmos3-Nano, from NVIDIA Cosmos: "2404 / 3600", "66.8 %", flagged
  // "Deviation from standard procedure" for "A second wrist camera" and two moved exterior cameras.
  // Both are labeled "Verified", which means "RoboLab organizers were able to independently run this
  // policy and/or cross-check its reported results".
  {
    id: 'robolab-leaderboard-2026',
    title: 'RoboLab Leaderboard',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'NVIDIA Research',
    url: 'https://research.nvidia.com/labs/srl/projects/robolab/leaderboard.html',
    type: 'docs',
  },
  // data/results.jsonl, last changed in October 2026. The North Star, the best entry: "q_score":
  // 0.6828, "success_rate": 0.482, "verified": true. The board labels the second figure Full Task
  // Success Rate. README: "Evaluation is run manually by the challenge organizers on the official
  // OmniGibson setup"; of the self-reported scores it says "Scores are averaged over all 100
  // challenge tasks, with unsubmitted tasks contributing zero".
  {
    id: 'behavior-challenge-leaderboard-2026',
    title: 'BEHAVIOR-1K 2026 Challenge Leaderboard',
    authors: ['Stanford Vision and Learning Lab'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Hugging Face Space run by the organizers',
    url: 'https://huggingface.co/spaces/behavior-1k/2026-challenge-leaderboard',
    type: 'docs',
  },
  // Table 30 V2 data, last changed in December 2026: LoopWAM, "success_ratio": 0.4333, with runs on
  // 25 of the 30 tasks. Table 30 data, last changed in May 2026: Era0, "success_ratio": 0.6433.
  {
    id: 'robochallenge-leaderboard-2026',
    title: 'RoboChallenge Leaderboard',
    authors: ['RoboChallenge'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboChallenge project site',
    url: 'https://robochallenge.ai/leaderboard',
    type: 'docs',
  },
  // Score, then success rate: "Add PhysBrain-1.5-VLA-3B (50.47 / 45.78%, contributed by DeepCybo) to
  // the sim leaderboard."; "Add SLA-Preview (42.33 / 33.89%, contributed by HKUST(GZ) & OLA) to the
  // real-world leaderboard." Submissions are "not considered officially verified until all required
  // open-source artifacts have been released and passed review", and the board marks none of the
  // entries cited here as verified. Agent track: KnowinAgent-Uni Lite, 85.45 / 83.69%, is the best
  // entry without the asterisk for a documented rule deviation; HexaShell* has 89.8 / 87.52%. "Agent
  // Track average scores are calculated from Generalization, Precision, Long-Horizon, and Memory; the
  // Open dimension is not included." Open holds 8 of the 42 tasks (robodojo-2026). Latest note
  // December 2026.
  {
    id: 'robodojo-agent-leaderboard-2026',
    title: 'RoboDojo Leaderboard: Robot Manipulation Policy Rankings',
    authors: ['RoboDojo Team'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboDojo',
    url: 'https://robodojo-benchmark.com/leaderboard',
    type: 'docs',
  },
  // "(No video loss) still retains 97% of full-WAM success (95.4% vs. 98.3%)" on LIBERO;
  // "RoboLab-120 (7%, or 2.6% vs. 38.4%)". Reading predicted frames adds "+1.3 points" on LIBERO;
  // without it RoboLab-120 falls to 13.9%. "Camera perturbation is the one setting where future
  // conditioning hurts". Table 4, 160 physical trials per policy: WAMology-1 80.0, 60.6 without
  // history, DreamZero 71.3, Cosmos 3-Nano 61.9, π0.5 46.3; 237, 238, 1974, 399 and 17 ms on one
  // GB300. The RoboLab policies were trained on real DROID data. The
  // project page is hosted by the NVIDIA lab that runs RoboLab.
  {
    id: 'wamology-2026',
    title: 'WAMology: What Matters in World Action Modeling',
    authors: [
      'Elie Aljalbout', 'Moritz Reuss', 'Alperen Degirmenci', 'Jenai Xuning Yang', 'Yashraj Narang',
      'Fabio Ramos',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2612.29375',
    url: 'https://arxiv.org/abs/2612.29375',
    type: 'paper',
  },
  // "Training data is fixed to 50 demo_clean trajectories × 50 tasks (2,500 demos total)", then
  // "evaluated 100 trials/task under demo_clean and demo_randomized". Noe-0-Preview, contributed by
  // Noematrix, leads on randomized scenes with 87.44. The contributor is the "team that produced the
  // numbers". Updated December 2026.
  {
    id: 'robotwin-2-leaderboard-2026',
    title: 'RoboTwin 2.0 Leaderboard',
    authors: ['RoboTwin Team'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboTwin project site',
    url: 'https://robotwin-platform.github.io/leaderboard',
    type: 'docs',
  },
  // "as the SOTA entries accumulate, the benchmark itself is prone to saturation"; "18 freshly
  // designed bimanual tasks, and 12 tasks carried from Table30"; "the benchmark will be multi-task
  // models only (the generalist setting in Table30)". It adds the DOS-W1 robot and phases out the
  // Franka arm, which leaves four types.
  {
    id: 'robochallenge-table30-v2-2026',
    title: 'Table30 V2: Evaluating Generalized Models by Real Robots at Scale',
    authors: ['RoboChallenge Dexmal Team'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboChallenge technical report',
    url: 'https://robochallenge.ai/robochallenge_techreport_V2.pdf',
    type: 'paper',
  },
  // Simulation Round 2, bar chart: JD-TFS 596 of "a total possible score of 600". Real-world round,
  // bar chart: TSAIL-HRL 26.4 and JD-TFS 6.1 of "a total possible score of 100"; "even the
  // best-performing team achieved only 26.4 points". The five physical tasks differ from the
  // simulated ones.
  {
    id: 'robotwin-challenge-2025',
    title: 'Benchmarking Generalizable Bimanual Manipulation: RoboTwin Dual-Arm Collaboration Challenge at CVPR 2025 MEIS Workshop',
    authors: [
      'Tianxing Chen', 'Kaixuan Wang', 'Zhaohui Yang', 'Yuhao Zhang', 'Zanxin Chen', 'Baijun Chen',
      'Wanxi Dong', 'Ziyuan Liu', 'Dong Chen', 'Tianshuo Yang', 'Haibao Yu', 'Xiaokang Yang',
      'Yusen Qin', 'Zhiqiang Xie', 'Yao Mu', 'Ping Luo', 'Tian Nian', 'Weiliang Deng', 'Yiheng Ge',
      'Yibin Liu', 'Zixuan Li', 'Dehui Wang', 'Zhixuan Liang', 'Haohui Xie', 'Rijie Zeng',
      'Yunfei Ge', 'Peiqing Cong', 'Guannan He', 'Zhaoming Han', 'Ruocheng Yin', 'Jingxiang Guo',
      'Lunkai Lin', 'Tianling Xu', 'Hongzhe Bi', 'Xuewu Lin', 'Tianwei Lin', 'Shujie Luo',
      'Keyu Li', 'Ziyan Zhao', 'Ke Fan', 'Heyang Xu', 'Bo Peng', 'Wenlong Gao', 'Dongjiang Li',
      'Feng Jin', 'Hui Shen', 'Jinming Li', 'Chaowei Cui', 'Yu Chen', 'Yaxin Peng', 'Lingdong Zeng',
      'Wenlong Dong', 'Tengfei Li', 'Weijie Ke', 'Jun Chen', 'Erdemt Bao', 'Tian Lan',
      'Tenglong Liu', 'Jin Yang', 'Huiping Zhuang', 'Baozhi Jia', 'Shuai Zhang', 'Zhengfeng Zou',
      'Fangheng Guan', 'Tianyi Jia', 'Ke Zhou', 'Hongjiu Zhang', 'Yating Han', 'Cheng Fang',
      'Yixian Zou', 'Chongyang Xu', 'Qinglun Zhang', 'Shen Cheng', 'Xiaohe Wang', 'Ping Tan',
      'Haoqiang Fan', 'Shuaicheng Liu', 'Jiaheng Chen', 'Chuxuan Huang', 'Chengliang Lin',
      'Kaijun Luo', 'Boyu Yue', 'Yi Liu', 'Jinyu Chen', 'Zichang Tan', 'Liming Deng', 'Shuo Xu',
      'Zijian Cai', 'Shilong Yin', 'Hao Wang', 'Hongshan Liu', 'Tianyang Li', 'Long Shi', 'Ran Xu',
      'Huilin Xu', 'Zhengquan Zhang', 'Congsheng Xu', 'Jinchang Yang', 'Feng Xu',
    ],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2506.23351',
    url: 'https://arxiv.org/abs/2506.23351',
    type: 'paper',
  },
  // Table 1: HD-Robo with Sim Score 0.256 and Real Score 0.000, the winner IIGroup with 0.126 and
  // 0.344. "Team HD-Robo secured the highest score in simulation"; "normalized score (S ∈ [0, 1])".
  {
    id: 'roco-challenge-2026',
    title: 'RoCo Challenge at AAAI 2026: Benchmarking Robotic Collaborative Manipulation for Assembly Towards Industrial Automation',
    authors: [
      'Haichao Liu', 'Yuheng Zhou', 'Zhenyu Wu', 'Ziheng Ji', 'Ziyu Shan', 'Qianzhun Wang',
      'Ruixuan Liu', 'Zhiyuan Yang', 'Yejun Gu', 'Shalman Khan', 'Shijun Yan', 'Jun Liu',
      'Haiyue Zhu', 'Changliu Liu', 'Jianfei Yang', 'Jingbing Zhang', 'Ziwei Wang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2603.15469',
    url: 'https://arxiv.org/abs/2603.15469',
    type: 'paper',
  },
  // Simulation round, October 2026: 47 teams, ten tasks, 100 episodes a task; fmc3-no1 80.8%, GDMEC
  // 62.4% (fourth), OC-Manip 60.8% (fifth). Robot round, December 2026: 19 teams, the same ten
  // tasks, 20 trials a task; fmc3-no1 78.0%, GDMEC 18.0%, OC-Manip 9.5%. The robot round also gives
  // every task result of PeaceVLA and of the best finalist. Final-round rules: "During the final
  // round, only the real-robot manipulation data we have already released may be used."
  {
    id: 'robosynchallenge-leaderboard-2026',
    title: 'RoboSynChallenge Leaderboard',
    authors: ['RoboSynChallenge organizers'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'RoboSynChallenge project site, NeurIPS 2026 competition',
    url: 'https://robosyn-bench.net/#/leaderboard',
    type: 'docs',
  },
  // Version 2, July 2026: "The best aggregate tabletop score (WALL-OSS-0.5-Specialist) reaches
  // 951/1500 (63.4%)"; "(950.8/1500, 38% SR)". The project leader's printed affiliation is X Square
  // Robot. Version 2 prints a new title, "ManipArena: A Controlled Benchmark for Diagnosing
  // Generalization in Real-Robot Manipulation"; arXiv still lists the first.
  {
    id: 'maniparena-2026',
    title: 'ManipArena: Comprehensive Real-world Evaluation of Reasoning-Oriented Generalist Robot Manipulation',
    authors: [
      'Yu Sun', 'Meng Cao', 'Yang Ping', 'Kaidong Zhang', 'Qingxuan Chen', 'Rongtao Xu',
      'Liangwang Ruan', 'Xuecheng Chen', 'Dongxiu Liu', 'Yunxiao Yan', 'Zunnan Xu', 'Runze Xu',
      'Charles Yang', 'Peilun Zhang', 'Xiaofan Li', 'Ruyi Gan', 'Liang Ma', 'Yuehao Yin',
      'Jincheng Yu', 'Lufang Chen', 'Yuxin Liang', 'Peng Zhai', 'Hao Wang', 'Ivan Laptev',
      'Ian Reid', 'Qian Wang', 'Xiaodan Liang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2603.28545',
    url: 'https://arxiv.org/abs/2603.28545',
    type: 'paper',
  },
  // Byline "X Square Robot Team"; "We introduce Wall-OSS-0.5, an open-source 4B VLA".
  {
    id: 'wall-oss-05-2026',
    title: 'Wall-OSS-0.5 Technical Report',
    authors: [
      'Ryan Yu', 'Pushi Zhang', 'Starrick Liu', 'Brae Liu', 'Miracle Kang', 'Shalfun Li',
      'Lights Shi', 'Ellie Ma', 'Ping Yang', 'Chris Pan', 'Jerry Chen', 'Dongxiu Liu', 'Rain Sun',
      'Miles Guo', 'Byron Zhang', 'Hugo Zhou', 'Zach Xu', 'Vincent Chen', 'Harrison Huang',
      'James Wang', 'Dance Kuzi', 'Andy Zhai', 'Hang Su', 'Roy Gan', 'Lucy Liang', 'Hao Wang',
      'Qian Wang',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2605.30877',
    url: 'https://arxiv.org/abs/2605.30877',
    type: 'paper',
  },
  // Sources first used in the home-robots guide.
  // "Isaac 0 is a stationary laundry folding robot, and it's already in our first customers' home";
  // "if it gets stuck on a particularly difficult garment, or makes a mistake it doesn't yet know
  // how to correct, a Weave specialist can sub in remotely for a 5–10 second correction and hand
  // back off to the robot"; "We're first shipping out to residents in the San Francisco Bay Area in
  // February of 2026."
  {
    id: 'weave-isaac-0-announcement-2026',
    title: 'When can I get a home robot?',
    authors: ['Weave Robotics'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Weave stories, February 2026',
    url: 'https://www.weaverobotics.com/stories/isaac-0-announcement',
    type: 'blog',
  },
  // "Total shipments: 32.72 million units (+20.1%)"; "Smart Vacuums: 24.12 million (+17.1%)"; "Lawn
  // Mower Robotics : 1.99 million (+63.8%)"; "Window Cleaning Robots: 2.37 million (+70.4%)";
  // "In-ground cleaners—the core segment—reached 2.75 million units"; "Smart Vacuum account for
  // nearly three-quarters of total shipments"; "Wire-free models reached 1.32 million units,
  // accounting for 66.2% of shipments". The post gives no total for pool robots. The 1.49 million it
  // does not itemize is 32.72 minus the four named counts.
  {
    id: 'idc-home-cleaning-robots-2025',
    title: 'Global Home Cleaning Robot Market 2025: Chinese Brands Dominate as Lawn, Window, and Pool Robots Surge',
    authors: ['Claire Zhao'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'IDC blog, March 2026',
    url: 'https://www.idc.com/resource-center/blog/global-home-cleaning-robot-market-2025/',
    type: 'blog',
  },
  // "a nationally representative sample of 1,070 US adults"; "robot vacuum cleaners are owned by 15%
  // of Americans"; "Fieldwork was undertaken between 13th - 14th May 2025".
  {
    id: 'yougov-vacuums-2025',
    title: 'How Americans use and replace their vacuum cleaners',
    authors: ['Kineree Shah'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'YouGov, May 2025',
    url: 'https://yougov.com/en-us/articles/52206-how-americans-use-and-replace-their-vacuum-cleaners',
    type: 'press',
  },
  // "strategic transaction with Shenzhen PICEA Robotics Co., Ltd. and Santrum Hong Kong Co., Limited
  // (collectively 'Picea'), through which Picea has acquired 100% of the equity interests in
  // iRobot"; "the Company's emergence from the pre-packaged chapter 11 process"; "the Company's
  // primary contract manufacturer and secured lender"; "iRobot introduced the first Roomba robot
  // vacuum in 2002".
  {
    id: 'irobot-picea-2026',
    title: 'iRobot Completes Court-Supervised Transaction with Picea, Enabling the Next Chapter of Growth',
    authors: ['iRobot Corporation'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'iRobot press release, January 2026',
    url: 'https://media.irobot.com/2026-01-23-iRobot-Completes-Court-Supervised-Transaction-with-Picea,-Enabling-the-Next-Chapter-of-Growth',
    type: 'press',
  },
  // List prices on the page run from $449.99 (Roomba 105 Vac Robot + AutoEmpty Dock) to $1,199.99,
  // beside limited-time sale prices. "takes more work off your to-do list with bin emptying"; "set
  // schedules, check your robot's health, tailor your SmartMap"; "robot vacuum and mops".
  {
    id: 'irobot-roomba-range-2026',
    title: 'Roomba® Robot Vacuum Cleaners',
    authors: ['iRobot'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'iRobot store page',
    url: 'https://www.irobot.com/en_US/roomba.html',
    type: 'docs',
  },
  // "you need to tidy up before the robot can go in"; "I ran more than 40 tests with paper balls and
  // the occasional sock, and it only managed to put a ball of paper into the sorting box once."
  {
    id: 'gizmodo-saros-z70-2025',
    title: 'Roborock Saros Z70 Review: This Robovac\'s Robotic Arm Is a Swing and a Miss',
    authors: ['Brent Rose'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'Gizmodo, May 2025',
    url: 'https://gizmodo.com/roborock-saros-z70-review-this-robovacs-robotic-arm-is-a-swing-and-a-miss-2000607909',
    type: 'press',
  },
  // Regular price $2,599.99, shown beside a sale price in December 2026. "Socks? Toward the
  // closet."; sandals toward the entrance rug; "Crumpled tissues? Toward the Store Box."; "can pick
  // up items up to 300g", the limit Notebookcheck's review gives too.
  {
    id: 'roborock-saros-z70-page-2026',
    title: 'Roborock Saros Z70 Robot Vacuum with OmniGrip™ Mechanical Arm',
    authors: ['Roborock'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Roborock US Official Store',
    url: 'https://us.roborock.com/products/roborock-saros-z70',
    type: 'docs',
  },
  // "This can be used to control the arm manually - including live video."; "Since the last update
  // to version 02.55.42, however, the reliability and quality of the OmniGrip function has improved
  // significantly. At least there have been significantly fewer problems since then, even if not
  // everything worked perfectly."; "the arm can only lift up to 300 g".
  {
    id: 'notebookcheck-saros-z70-2025',
    title: 'Innovative and spectacular, but also useful? Roborock Saros Z70 robot vacuum with robotic arm review',
    authors: ['Marcus Schwarten'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'Notebookcheck, August 2025',
    url: 'https://www.notebookcheck.net/Innovative-and-spectacular-but-also-useful-Roborock-Saros-Z70-robot-vacuum-with-robotic-arm-review.1100881.0.html',
    type: 'press',
  },
  // "Die Preise reichen von etwa 300 bis 1 700 Euro"; "Unsere Tabelle zeigt Bewertungen für 14
  // Rasenroboter, darunter acht Modelle, die ohne Begrenzungsdraht auskommen"; "Die Mähroboter
  // fuhren zwischen April und November 2025"; "Rund um die Ladestation und an den Rändern blieben im
  // Test je nach Modell bis zu 20 Zentimeter breite Rasenstreifen stehen, die nachgemäht werden
  // müssen"; "ob die Rasenroboter Attrappen von Erwachsenen- und Kinderfüßen rechtzeitig erkennen.
  // Viele tun das nicht."
  {
    id: 'stiftung-warentest-mower-database-2026',
    title: 'Mähroboter im Test: Gute Rasenpflege geht auch drahtlos',
    authors: ['Henning Withöft'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Stiftung Warentest, test.de, March 2026',
    url: 'https://www.test.de/Maehroboter-im-Test-4698387-0/',
    type: 'press',
  },
  // "$449/month on our subscription plan, or $7,999 up-front"; "First shipments begin in fall of
  // 2026."; "autonomous for Laundry Flow and Daily Reset by default, with teleoperation assistance
  // when needed"; "Makes beds"; "Puts kids' and pets' toys, shoes, and clutter back where they
  // belong."
  {
    id: 'weave-isaac-1-2026',
    title: 'Isaac 1',
    authors: ['Weave Robotics'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Weave Robotics product page',
    url: 'https://www.weaverobotics.com/isaac-1',
    type: 'docs',
  },
  // "By mid-December 2026 Weave had not announced that any Isaac 1 had reached a customer."; Isaac 1
  // deliveries: "Planned for fall 2026; no first deliveries announced (checked December 2026)".
  {
    id: 'everyboti-weave-2026',
    title: 'Weave Robotics: humanoid robots, news and status',
    authors: ['Everyboti'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Everyboti company page, checked December 2026',
    url: 'https://everyboti.com/companies/weave-robotics',
    type: 'press',
  },
  // Reports a company statement that "NEO would ship to developers and some consumers in December",
  // then "but as of December 21, 1X had not officially confirmed any deliveries."
  {
    id: 'humanoids-daily-2026-review',
    title: 'The Year in Humanoids: What Happened in Humanoid Robotics and Physical AI in 2026',
    authors: ['Pontus Armini'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Humanoids Daily, December 2026',
    url: 'https://www.humanoidsdaily.com/features/humanoid-robotics-physical-ai-2026-year-in-review',
    type: 'press',
  },
  // "Memo will go on general sale once what he learns in beta is built into production."
  {
    id: 'sunday-home-page-2026',
    title: 'Sunday Robotics: The helpful robotics company',
    authors: ['Sunday Robotics'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Sunday Robotics home page',
    url: 'https://www.sunday.ai/',
    type: 'docs',
  },
  // "Positioned as an AI companion for households"; "priced between 119,800 yuan ($17,600) and
  // 990,000 yuan ($145,000)".
  {
    id: 'technode-ubtech-u1-2026',
    title: 'UBTECH unveils consumer humanoid robot U1, says orders secure 11,000 ahead of first deliveries',
    authors: ['TechNode Feed'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'TechNode, July 2026',
    url: 'https://technode.com/2026/07/01/ubtech-unveils-consumer-humanoid-robot-u1-says-orders-secure-11000-ahead-of-first-deliveries/',
    type: 'press',
  },
  // "9月16日に公表された最初の納入先は、上海の自動車販売大手・永達集団、北京の自動車販売会社・波士集団、韓国のGalaxy Robot
  // Parkだった。現時点でUBTECHは個人消費者への具体的な納入台数を明らかにしていない。" The first buyers were two car dealers and a robot
  // park, and UBTECH had given no count for private consumers.
  {
    id: '36kr-ubtech-u1-deliveries-2026',
    title: '受注1.3万台、年内納入は最大2000台？中国UBTECHの「人間そっくりヒューマノイド」、量産の壁',
    authors: ['36Kr Japan'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: '36Kr Japan, September 2026',
    url: 'https://36kr.jp/502788/',
    type: 'press',
  },
  // "a boxy white robot named Quanta X1 Pro"; "a three-hour cleaning service that costs 149 yuan
  // (S$28), available in Shenzhen and Beijing"; "fitted on a wheeled base with two mechanical arms";
  // "Folding and stacking them took nearly nine minutes apiece"; "the used garbage bag from the
  // trash can. It did not succeed"; "She also cleaned the kitchen, scrubbed the toilet, mopped the
  // floor"; "A three-hour house-cleaning costs the same with or without the robot."; "A fleet of
  // robots has now worked in nearly 200 homes so far, the firm said."
  {
    id: 'lim-robot-cleaner-2026',
    title: 'I hired a humanoid robot to help clean my home. An auntie did most of the chores',
    authors: ['Joyce ZK Lim'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'The Straits Times, republished by Asia News Network, June 2026',
    url: 'https://asianews.network/i-hired-a-humanoid-robot-to-help-clean-my-home-an-auntie-did-most-of-the-chores/',
    type: 'press',
  },
  // "We distributed 30 Roombas to 30 households"; "the use over six months"; "he stopped running
  // Roomba after a few trials because he had to pick up clutters before each operation"; "one
  // household (P9) gave up using it after five months due to the frequent technical failures".
  {
    id: 'sung-domestic-robot-ecology-2010',
    title: 'Domestic Robot Ecology: An Initial Framework to Unpack Long-Term Acceptance of Robots at Home',
    authors: ['JaYoung Sung', 'Rebecca E. Grinter', 'Henrik I. Christensen'],
    year: 2010,
    accessedOn: '2026-12-24',
    venue: 'International Journal of Social Robotics 2(4)',
    url: 'https://faculty.cc.gatech.edu/~beki/j16.pdf',
    type: 'paper',
  },
  // "The Miele upright picked up more than half of the debris"; "the Samsung robovac picked up less
  // than 20 percent"; "each embedded with 100 grams of talc and sand"; "The Powerbot SR20H9051 has
  // been discontinued."; "also appeared in the January 2018 issue".
  {
    id: 'consumer-reports-robot-upright-2020',
    title: 'Can a Robotic Vacuum Replace Your Upright?',
    authors: ['Haniya Rae'],
    year: 2020,
    accessedOn: '2026-12-24',
    venue: 'Consumer Reports, November 2020',
    url: 'https://www.consumerreports.org/appliances/vacuum-cleaners/can-a-robotic-vacuum-replace-your-canister-or-upright-a1557864633/',
    type: 'press',
  },
  // "Deutlich kleiner wird die Auswahl, wenn Sie zu Hause einen staubarmen Teppichboden wünschen
  // oder der Roboter Hartböden gründlich wischen soll. Hier hapert es bei vielen Modellen."
  {
    id: 'stiftung-warentest-robot-vacuums-2026',
    title: 'Saugroboter im Test: So finden Sie gutes Bodenpersonal',
    authors: ['Reiner Metzger'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Stiftung Warentest, test.de, December 2026',
    url: 'https://www.test.de/Saugroboter-im-Test-4806685-0/',
    type: 'press',
  },
  // "acht aktuelle Robos"; "Auch das Umfahren von Hindernissen klappt im Vergleich zu früher meist
  // besser."; "Bis auf ein Modell fuhren alle Mähroboter gegen die beheizbare Igel-Attrappe im
  // Gras."
  {
    id: 'stiftung-warentest-mowers-2026',
    title: 'Mähroboter: Bye-bye Begrenzungsdraht',
    authors: ['Stiftung Warentest'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Stiftung Warentest press release, March 2026',
    url: 'https://www.test.de/presse/pressemitteilungen/Maehroboter-Bye-bye-Begrenzungsdraht-6291196-0/',
    type: 'press',
  },
  // "We tested the effects of 18 models of robotic lawn mowers in collision with dead European
  // hedgehogs"; "None of the robotic lawn mowers tested was able to detect the presence of dependent
  // juvenile hedgehogs (<200 g) and all models had to touch the hedgehogs to detect them."
  {
    id: 'rasmussen-mowers-hedgehogs-2021',
    title: 'Wildlife Conservation at a Garden Level: The Effect of Robotic Lawn Mowers on European Hedgehogs (Erinaceus europaeus)',
    authors: [
      'Sophie Lund Rasmussen', 'Ane Elise Schrøder', 'Ronja Mathiesen', 'Jeppe Lund Nielsen',
      'Cino Pertoldi', 'David W. Macdonald',
    ],
    year: 2021,
    accessedOn: '2026-12-24',
    venue: 'Animals 11(5)',
    url: 'https://doi.org/10.3390/ani11051191',
    type: 'paper',
  },
  // "We tested 19 models"; "some models of robotic lawn mowers may injure hedgehogs, whereas others
  // are not harmful to them".
  {
    id: 'rasmussen-mower-safety-test-2023',
    title: 'Testing the Impact of Robotic Lawn Mowers on European Hedgehogs (Erinaceus europaeus) and Designing a Safety Test',
    authors: [
      'Sophie Lund Rasmussen', 'Bettina Thuland Schrøder', 'Anne Berger', 'Rahel Sollmann',
      'David W. Macdonald', 'Cino Pertoldi', 'Aage Kristian Olsen Alstrup',
    ],
    year: 2023,
    accessedOn: '2026-12-24',
    venue: 'Animals 14(1)',
    url: 'https://doi.org/10.3390/ani14010122',
    type: 'paper',
  },
  // "When an obstacle is detected, such as a toy or garden tool, the mower slows down or reroutes."
  {
    id: 'husqvarna-vision-mowers-2026',
    title: 'Husqvarna unveils a trio of robotic mowers with AI-empowered vision tech for suburban gardens',
    authors: ['Husqvarna'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Husqvarna UK press room, February 2026',
    url: 'https://www.husqvarna.com/uk/learn-and-discover/press-room/2026/husqvarna-unveils-a-trio-of-robotic-mowers-with-ai-empowered-vision-tech-for-suburban-gardens/',
    type: 'press',
  },
  // "loading a few dishes into a dishwasher took more than five minutes"; "every task was operated
  // remotely by a human pilot wearing a VR headset".
  {
    id: 'decrypt-neo-demo-2025',
    title: 'Humanoid Hype Meets Reality: 1X\'s $20K NEO Home Robot Draws Skepticism, Memes',
    authors: ['Jason Nelson'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'Decrypt, October 2025',
    url: 'https://decrypt.co/346648/humanoid-hype-meets-reality-1xs-20k-home-robot-draws-skepticism-memes',
    type: 'press',
  },
  // "we took our robots to 10 homes and ran 171 pick-and-drop experiments"; "58.5% success rate
  // across 10 unseen, cluttered home environments, and 82.4% on cleaner, decluttered environments";
  // "with improving the queries, decluttering the space, and excluding objects that are clearly
  // adversarial (too large, too translucent, too slippery), this success rate reaches 82.4%"; "Eight
  // out of the ten New York home environments in which we evaluated OK-Robot".
  {
    id: 'ok-robot-2024',
    title: 'OK-Robot: What Really Matters in Integrating Open-Knowledge Models for Robotics',
    authors: [
      'Peiqi Liu', 'Yaswanth Orru', 'Jay Vakil', 'Chris Paxton', 'Nur Muhammad Mahi Shafiullah',
      'Lerrel Pinto',
    ],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'arXiv',
    arxiv: '2401.12202',
    url: 'https://arxiv.org/abs/2401.12202',
    type: 'paper',
  },
  // "we test our system in 10 homes, with a total of 109 tasks in different environments, and
  // finally achieve a success rate of 81%"; "with five minutes of demonstrations and fifteen minutes
  // of adapting".
  {
    id: 'dobb-e-2023',
    title: 'On Bringing Robots Home',
    authors: [
      'Nur Muhammad Mahi Shafiullah', 'Anant Rai', 'Haritheja Etukuru', 'Yiqian Liu', 'Ishan Misra',
      'Soumith Chintala', 'Lerrel Pinto',
    ],
    year: 2023,
    accessedOn: '2026-12-24',
    venue: 'arXiv',
    arxiv: '2311.16098',
    url: 'https://arxiv.org/abs/2311.16098',
    type: 'paper',
  },
  // "Across 785 autonomous attempts spanning 9 major garment types, ACT-2 achieved an overall
  // success rate of 99.1%"; "99.1% zero-shot success on laundry folding in diverse, unseen homes";
  // "Socks, bras, underwear, and accessories are excluded."
  {
    id: 'sunday-act-2-preview-2026',
    title: 'ACT-2 Preview: Generalizing Reliability',
    authors: ['Sunday Team'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Sunday Robotics blog, July 2026',
    url: 'https://www.sunday.ai/blog/act-2-preview',
    type: 'blog',
  },
  // "home for five days, feeding himself 10 meals"; "We worked with two community researchers (CRs)
  // with motor impairments to co-design and evaluate the feeding"; "for 6/10 meals the robot
  // successfully autonomously transferred ≥ 80% of bites"; "for 5/10 meals it successfully
  // autonomously acquired ≥ 80% of bites". Other meals combined autonomy with teleoperation.
  {
    id: 'nanavati-feeding-2025',
    title: 'Lessons Learned from Designing and Evaluating a Robot-assisted Feeding System for Out-of-lab Use',
    authors: [
      'Amal Nanavati', 'Ethan K. Gordon', 'Taylor A. Kessler Faulkner', 'Yuxin (Ray) Song',
      'Jonathan Ko', 'Tyler Schrenk', 'Vy Nguyen', 'Bernie Hao Zhu', 'Haya Bolotski',
      'Atharva Kashyap', 'Sriram Kutty', 'Raida Karim', 'Liander Rainbolt', 'Rosario Scalise',
      'Hanjun Song', 'Ramon Qu', 'Maya Cakmak', 'Siddhartha S. Srinivasa',
    ],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'ACM/IEEE International Conference on Human-Robot Interaction (HRI) 2025',
    url: 'https://hcrlab.cs.washington.edu/assets/pdfs/2025/nanavati2025lessons.pdf',
    type: 'paper',
  },
  // "In the fall of 2020, gig workers in Venezuela posted a series of images to online forums"; "15
  // screenshots of these private photos, which had been posted to closed social media groups";
  // "special development robots"; "They were given to 'paid collectors and employees' who signed
  // written agreements".
  {
    id: 'guo-roomba-images-2022',
    title: 'A Roomba recorded a woman on the toilet. How did screenshots end up on Facebook?',
    authors: ['Eileen Guo'],
    year: 2022,
    accessedOn: '2026-12-24',
    venue: 'MIT Technology Review, December 2022',
    url: 'https://www.technologyreview.com/2022/12/19/1065306/roomba-irobot-robot-vacuums-artificial-intelligence-training-data-privacy/',
    type: 'press',
  },
  // "Robot vacuums in multiple US cities were hacked in the space of a few days, with the attacker
  // physically controlling them and yelling obscenities through their onboard speakers."
  {
    id: 'abc-ecovacs-hacks-2024',
    title: 'Hackers take control of robot vacuums in multiple cities, yell racial slurs',
    authors: ['Julian Fell'],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'ABC News (Australia), October 2024',
    url: 'https://www.abc.net.au/news/2024-10-11/robot-vacuum-yells-racial-slurs-at-family-after-being-hacked/104445408',
    type: 'press',
  },
  // "Roughly 7,000 of them, all around the world"; "He could remotely control them, and look and
  // listen through their live camera feeds, he tells me, saying he tested that out with a friend.";
  // "he simply extracted his own DJI Romo's private token".
  {
    id: 'hollister-dji-romo-2026',
    title: 'The DJI Romo robovac had security so poor, this man remotely accessed thousands of them',
    authors: ['Sean Hollister'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'The Verge, February 2026',
    url: 'https://www.theverge.com/tech/879088/dji-romo-hack-vulnerability-remote-control-camera-access-mqtt',
    type: 'press',
  },
  // DJI's statement: "The issue was addressed through two updates, with an initial patch deployed on
  // February 8 and a follow-up update completed on February 10."
  {
    id: 'popsci-dji-romo-2026',
    title: 'Man accidentally gains control of 7,000 robot vacuums',
    authors: ['Mack DeGeurin'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Popular Science, February 2026',
    url: 'https://www.popsci.com/technology/robot-vacuum-army/',
    type: 'press',
  },
  // "he counted 1,517,605 unique Shark serial numbers, of which 673,816, or 44%, replied to a
  // command probe. Those are devices observed responding, not devices he tested or compromised.";
  // "completely addressed the identified vulnerability".
  {
    id: 'toms-shark-flaw-2026',
    title: 'Robot vacuum flaw lets one stolen certificate run root commands on other Shark robovacs in the same AWS region',
    authors: ['Luke James'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Tom\'s Hardware, July 2026',
    url: 'https://www.tomshardware.com/tech-industry/cyber-security/shark-robot-vacuum-flaw-lets-one-stolen-certificate-run-root-commands-on-others-in-the-same-aws-region',
    type: 'press',
  },
  // "network header metadata remains unencrypted"; "it is feasible to identify certain events using
  // only the captured Internet traffic metadata". One Roomba i7, six event types.
  {
    id: 'ulsmaag-vacuum-metadata-2024',
    title: 'Investigating the Privacy Risk of Using Robot Vacuum Cleaners in Smart Environments',
    authors: ['Benjamin Ulsmaag', 'Jia-Chun Lin', 'Ming-Chang Lee'],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'arXiv; ICICS 2024',
    arxiv: '2407.18433',
    url: 'https://arxiv.org/abs/2407.18433',
    type: 'paper',
  },
  // "On-device processing means camera feeds and maps stay on Matic by default, not in the cloud."
  {
    id: 'matic-product-page-2026',
    title: 'Matic: The Floor-Cleaning Robot Rated 10/10 by WIRED',
    authors: ['Matic'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Matic product page',
    url: 'https://maticrobots.com/',
    type: 'docs',
  },
  // "The rule appears to apply to many home robotics products, such as robotic vacuums, lawn mowers
  // and comparable products."
  {
    id: 'cooley-fcc-robots-2026',
    title: 'Foreign-Produced Power Inverters and Advanced Robotic Devices Added to FCC Covered List',
    authors: ['Cooley LLP'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Cooley, July 2026',
    url: 'https://www.cooley.com/news/insight/2026/2026-07-31-foreign-produced-power-inverters-and-advanced-robotic-devices-added-to-fcc-covered-list',
    type: 'press',
  },
  // Sources first used in the underwater-robots guide.
  // "The best INS can achieve a drift of 0.1% of the distance"; "modestly priced units can easily
  // achieve a drift of 2%", and the line goes on to 5% of the distance traveled; "rapid attenuation
  // of Global Positioning System" and radio signals in water.
  {
    id: 'paull-auv-navigation-2014',
    title: 'AUV Navigation and Localization: A Review',
    authors: ['Liam Paull', 'Sajad Saeedi', 'Mae Seto', 'Howard Li'],
    year: 2014,
    accessedOn: '2026-12-24',
    venue: 'IEEE Journal of Oceanic Engineering 39(1), 131-149',
    url: 'https://doi.org/10.1109/JOE.2013.2278891',
    type: 'paper',
  },
  // "speed of the underwater acoustic signal is around 1500 m/s"; acoustic "links are typically in
  // the order of kbps" and reach "long distances up to tens of kilometers"; "delay performance of
  // acoustic systems are not desirable for realtime communication and control applications"; optical
  // links run "over distances of tens of meters".
  {
    id: 'saeed-underwater-optical-2018',
    title: 'Underwater Optical Wireless Communications, Networking, and Localization: A Survey',
    authors: ['Nasir Saeed', 'Abdulkadir Celik', 'Tareq Y. Al-Naffouri', 'Mohamed-Slim Alouini'],
    year: 2018,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '1803.02442',
    url: 'https://arxiv.org/abs/1803.02442',
    type: 'paper',
  },
  // "PSK Rate 5 Throughput (1) Channel: 3343 bps", which the page calls "The best-case throughput
  // (with a host computer that can respond immediately to each data request)"; "80-5400 bps The
  // Micromodem supports several FSK and PSK packet types", which are burst rates. At 3,343 bits per
  // second, 8,000,000 bits take 2,393 seconds, about 40 minutes.
  {
    id: 'whoi-micromodem',
    title: 'Micromodem',
    authors: ['Acoustic Communications Group, Woods Hole Oceanographic Institution'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'WHOI product documentation',
    url: 'https://acomms.whoi.edu/micro-modem/',
    type: 'docs',
  },
  // A "reinforced fiber-optic cable delivers electrical power and commands from the ship to the
  // vehicle" and "returns data and live video imagery"; "In 2015, the remotely operated vehicle
  // Jason began a year-long, $2.4 million upgrade".
  {
    id: 'whoi-jason-rov',
    title: 'ROV Jason',
    authors: ['National Deep Submergence Facility, Woods Hole Oceanographic Institution'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'NDSF vehicle page',
    url: 'https://ndsf.whoi.edu/jason/',
    type: 'docs',
  },
  // The maker's own figures: "2.5 to 10 Mbps at ranges up to 75 m"; "Perfect for moderate to low
  // turbidity dark water".
  {
    id: 'sonardyne-bluecomm-200uv',
    title: 'BlueComm 200 UV',
    authors: ['Sonardyne'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Sonardyne product page',
    url: 'https://www.sonardyne.com/product/blue-comm/',
    type: 'docs',
  },
  // "where a 1 MB file was transmitted between a static and a moving platform at 2 Mbps"; 1,000
  // packets "each containing a 1000 B payload were transmitted with a transmission interval gap of
  // 300 ms", which makes about five minutes; "inside a harbor with increased levels of water
  // turbidity", in the Oslofjord; "Beam misalignment caused two brief optical dropouts"; "the PDR
  // recovered to approximately 88 % by the end of transmission", so about 12% of the packets were
  // lost.
  {
    id: 'proteus-optical-2026',
    title: 'PROTEUS: Towards an Optical Wireless Underwater Communication Protocol',
    authors: ['Ivar Bjørgo Saksvik', 'Vahid Hassani'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2612.15502',
    url: 'https://arxiv.org/abs/2612.15502',
    type: 'paper',
  },
  // "$ 8,710.00", read in December 2026. The same page also says "From less than $8,000 US". "Device
  // diameter 66 mm"; "The A50 provides accurate velocity data relative to the seabed".
  {
    id: 'water-linked-dvl-a50',
    title: 'DVL A50',
    authors: ['Water Linked'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Water Linked shop page',
    url: 'https://www.waterlinked.com/shop/dvl-a50-1248',
    type: 'docs',
  },
  // The maker's own figures for models I, S and X, aided by a DVL: "Typical survey 0.03% 0.02%
  // 0.01%"; "Distance from origin 0.10% 0.06% 0.04%".
  {
    id: 'sonardyne-sprint-nav',
    title: 'SPRINT-Nav',
    authors: ['Sonardyne'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Sonardyne product page',
    url: 'https://www.sonardyne.com/product/sprint-nav/',
    type: 'docs',
  },
  // Open copy at nora.nerc.ac.uk/id/eprint/534996. "a distance of approximately 2000km which
  // consumed half of the installed energy"; "five week continuous deployment"; "unaccompanied
  // throughout the mission"; "to surface roughly every 24 h"; "is a 1500 m depth-rated LRAUV"; on
  // early missions in shallow coastal waters, where the DVL "maintained consistent bottom lock", the
  // vehicle "typically surfaced with a navigation error of <2% of distance travelled"; "a failed
  // compass calibration lead to the AUV being unable to correctly navigate for a period of several
  // days".
  {
    id: 'autosub-long-range-2023',
    title: 'Autosub Long Range 1500: A continuous 2000 km field trial',
    authors: [
      'Alexander B. Phillips', 'Robert Templeton', 'Daniel Roper', 'Richard Morrison',
      'Miles Pebody', 'Philip M. Bagley', 'Rachel Marlow', 'Ed Chaney', 'James Burris',
      'Alberto Consensi', 'Davide Fenucci', 'Francesco Fanelli', 'Achille Martin',
      'Georgios Salavasidis', 'Owain Jones', 'Ashley Morris', 'Catherine A. Harris',
      'Alvaro Lorenzo', 'Maaten Furlong',
    ],
    year: 2023,
    accessedOn: '2026-12-24',
    venue: 'Ocean Engineering 280, 114626',
    url: 'https://doi.org/10.1016/j.oceaneng.2023.114626',
    type: 'paper',
  },
  // "we compare ten recent open-source packages"; "several packages failed to track the complete
  // trajectory". IROS 2019, pages 7227 to 7233, doi 10.1109/IROS40897.2019.8968049; the arXiv
  // version was read.
  {
    id: 'joshi-underwater-vio-2019',
    title: 'Experimental Comparison of Open Source Visual-Inertial-Based State Estimation Algorithms in the Underwater Domain',
    authors: [
      'Bharat Joshi', 'Sharmin Rahman', 'Michail Kalaitzakis', 'Brennan Cain', 'James Johnson',
      'Marios Xanthidis', 'Nare Karapetyan', 'Alan Hernandez', 'Alberto Quattrini Li',
      'Nikolaos Vitzilaios', 'Ioannis Rekleitis',
    ],
    year: 2019,
    accessedOn: '2026-12-24',
    venue: 'IROS 2019',
    arxiv: '1904.02215',
    url: 'https://arxiv.org/abs/1904.02215',
    type: 'paper',
  },
  // "extensively evaluated in a tank environment with ground truth, and validated for offshore
  // applications in the North Sea"; "wind turbine in the North Sea"; "Due to the lack of ground
  // truth data in open-sea environments". Table IV averages ten runs in SLAM mode: a translation
  // error of 0.06 to 0.31 m across the eight WaveTank sequences.
  {
    id: 'aqua-slam-2025',
    title: 'AQUA-SLAM: Tightly-Coupled Underwater Acoustic-Visual-Inertial SLAM with Sensor Calibration',
    authors: ['Shida Xu', 'Kaicheng Zhang', 'Sen Wang'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2503.11420',
    url: 'https://arxiv.org/abs/2503.11420',
    type: 'paper',
  },
  // "the evaluated sequences span 33 min to 2 h 12 min"; "sequences are replayed at 0.5× speed to
  // prevent frame loss"; the camera "was handheld on a custom rig during the cave deployments and
  // mounted on a diver propulsion vehicle" elsewhere; "OmniSVIn maintained uninterrupted tracking",
  // on the authors' own recordings. Table I gives the Otoch Ha cave dive as 2 h 12 min and about
  // 1.8 km; its endpoint drift was 7.708 m, against 11.942 m for the monocular baseline.
  {
    id: 'omnisvin-2026',
    title: 'OmniSVIn: Omnidirectional Underwater Visual-Inertial SLAM',
    authors: ['Jinyuan Guo', 'Ioannis Rekleitis'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2612.06509',
    url: 'https://arxiv.org/abs/2612.06509',
    type: 'paper',
  },
  // "221 days"; "7409.60 km", which the article rounds to 7,410 km; "On April 27, 2009, students and
  // scientists from Rutgers University launched a small underwater robotic glider".
  {
    id: 'rutgers-scarlet-knight-2009',
    title: 'Flight Across the Atlantic',
    authors: ['Rutgers University Coastal Ocean Observation Lab'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Rutgers mission page',
    url: 'https://rucool.marine.rutgers.edu/atlantic/index.html',
    type: 'docs',
  },
  // "executing her tasks for over 24 hours without communication"; "For 27 days, the submarine
  // travelled a total of over 1.000 kilometres back and forth under the glacier", where the point
  // separates thousands; "In January 2024, the group returned"; "They were only able to repeat one
  // dive below Dotson ice shelf before Ran disappeared without a trace".
  {
    id: 'gothenburg-ran-2024',
    title: 'A whole new view on glacier melting in Antarctica',
    authors: ['University of Gothenburg'],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'University of Gothenburg news, July 2024',
    url: 'https://www.gu.se/en/news/a-whole-new-view-on-glacier-melting-in-antarctica',
    type: 'press',
  },
  // Open copy at Europe PMC, PMC11290488. The underside was mapped "across an area of 140 km2".
  {
    id: 'wahlin-dotson-2024',
    title: 'Swirls and scoops: Ice base melt revealed by multibeam imagery of an Antarctic ice shelf',
    authors: [
      'Anna Wåhlin', 'Karen E. Alley', 'Carolyn Begeman', 'Øyvind Hegrenæs', 'Xiaohan Yuan',
      'Alastair G. C. Graham', 'Kelly Hogan', 'Peter E. D. Davis', 'Tiago S. Dotto', 'Clare Eayrs',
      'Robert A. Hall', 'David M. Holland', 'Tae Wan Kim', 'Robert D. Larter', 'Li Ling',
      'Atsuhiro Muto', 'Erin C. Pettit', 'Britney E. Schmidt', 'Tasha Snow', 'Filip Stedt',
      'Peter M. Washam', 'Stina Wahlgren', 'Christian Wild', 'Julia Wellner', 'Yixi Zheng',
      'Karen J. Heywood',
    ],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'Science Advances 10(31), eadn9188',
    url: 'https://doi.org/10.1126/sciadv.adn9188',
    type: 'paper',
  },
  // "the hybrid remotely operated vehicle Nereus was confirmed lost at 9,990 meters".
  {
    id: 'whoi-nereus-lost-2014',
    title: 'Robotic Deep-sea Vehicle Lost on Dive to 6-Mile Depth',
    authors: ['Woods Hole Oceanographic Institution'],
    year: 2014,
    accessedOn: '2026-12-24',
    venue: 'WHOI news release, May 2014',
    url: 'https://www.whoi.edu/press-room/news-release/nereus-lost/',
    type: 'press',
  },
  // Reports the Malaysian accident bureau's statement: "seabed search conducted by marine robotics
  // company Ocean Infinity" "between March 2025 and January 2026"; "The search was carried out for
  // 28 days in two phases"; "covering about 7,571 square kilometers".
  {
    id: 'npr-mh370-2026',
    title: '12 years on, renewed hunt for missing Malaysia Airlines flight comes up empty',
    authors: ['The Associated Press'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'NPR, March 2026',
    url: 'https://www.npr.org/2026/03/09/g-s1-112960/12-years-missing-flight-mh370',
    type: 'press',
  },
  // The search has resumed, intermittently over 60 days in all, says Malaysia's transport ministry;
  // the contract follows a "no find, no fee" principle, "meaning the firm will only be paid $70m if
  // the wreckage is located", and runs "until June 30, 2027".
  {
    id: 'aljazeera-mh370-resumes-2026',
    title: 'Search for missing Malaysia Airlines Flight MH370 resumes',
    authors: ['Al Jazeera Staff', 'AFP', 'Reuters'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Al Jazeera, December 2026',
    url: 'https://www.aljazeera.com/news/2026/12/7/search-for-missing-malaysia-airlines-flight-mh370-resumes',
    type: 'press',
  },
  // From $5,200.00, read in December 2026; "The acrylic enclosures are rated to a depth of 100
  // meters (330 ft), and the aluminum enclosures are rated to a depth of 300 meters"; tethers "with
  // lengths from 25 to 300 meters".
  {
    id: 'bluerov2-product',
    title: 'BlueROV2',
    authors: ['Blue Robotics'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Blue Robotics store page',
    url: 'https://bluerobotics.com/store/rov/bluerov2/',
    type: 'docs',
  },
  // "6,500m two-body mode". In single-body mode the limit is 4,500 m.
  {
    id: 'whoi-jason-specifications',
    title: 'Specifications (ROV Jason)',
    authors: ['National Deep Submergence Facility, Woods Hole Oceanographic Institution'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'NDSF vehicle page',
    url: 'https://ndsf.whoi.edu/jason/specifications-jason/',
    type: 'docs',
  },
  // "It may be piloted remotely through a fiberoptic cable attached to a ship or released from its
  // tether to follow pre-programmed missions or autonomously track a target at depths up to 1,000
  // meters"; "Mesobot successfully tracked two gelatinous animals without human intervention"
  // "during a 2019 research cruise in Monterey Bay".
  {
    id: 'whoi-mesobot-2021',
    title: 'Underwater robot offers new insight into mid-ocean “twilight zone”',
    authors: ['Woods Hole Oceanographic Institution'],
    year: 2021,
    accessedOn: '2026-12-24',
    venue: 'WHOI news release, June 2021',
    url: 'https://www.whoi.edu/press-room/news-release/underwater-robot-offers-new-insight-into-mid-ocean-twilight-zone/',
    type: 'press',
  },
  // "about 800 cumulative days on the seabed at Njord, including 240 days of continuous operation,
  // according to Saipem"; "recharging at a subsea docking station"; "through the end of 2034";
  // "Saipem's control center in Stavanger oversees both the WROV and the drone"; "Pilots can operate
  // the vehicles in real time or upload instructions".
  {
    id: 'world-oil-hydrone-2026',
    title: 'Saipem wins Equinor extension for Njord subsea drone services through 2034',
    authors: ['World Oil'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'World Oil, November 2026',
    url: 'https://worldoil.com/news/2026/11/25/saipem-wins-equinor-extension-for-njord-subsea-drone-services-through-2034/',
    type: 'press',
  },
  // "Signed in 2019, the contract is worth around €40m ($44.5m)" over ten years and "includes the
  // Hydrone-W work-class remote operating vehicle (ROV)"; Equinor's head of marine robotics says
  // "deployment is still in an experimental phase"; Saipem says "the concept of a resident subsea
  // drone has reached tangible commercial maturity".
  {
    id: 'offshore-technology-resident-2026',
    title: 'Resident AUVs are reshaping vessel demand',
    authors: ['Sally Turner'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Offshore Technology, November 2026',
    url: 'https://www.offshore-technology.com/features/resident-auvs-are-reshaping-vessel-demand/',
    type: 'press',
  },
  // "three Yellow Moray UUV sorties of about 6-10 hours each"; "executed a pre-programmed mission
  // profile"; "first-ever forward deployed submarine torpedo tube launch and recovery"; earlier "the
  // vehicle failed to recover to the torpedo tube after multiple attempts".
  {
    id: 'navy-yellow-moray-2025',
    title: 'USS Delaware Completes First Yellow Moray UUV Operations',
    authors: ['Oliver Cole'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'DVIDS, Submarine Force Atlantic release, May 2025',
    url: 'https://www.dvidshub.net/news/499523/uss-delaware-completes-first-yellow-moray-uuv-operations',
    type: 'press',
  },
  // "ROV revenue per day utilized increased to $11,781".
  {
    id: 'oceaneering-q3-2026',
    title: 'Oceaneering Reports Third Quarter 2026 Results',
    authors: ['Oceaneering International'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Business Wire release, October 2026, FinancialContent copy',
    url: 'https://www.financialcontent.com/article/bizwire-2026-10-21-oceaneering-reports-third-quarter-2026-results',
    type: 'press',
  },
  // "agreed to acquire four new electric work-class ROVs from Argus Remote Systems for EUR11
  // million".
  {
    id: 'mermaid-argus-rov-2025',
    title: 'Mermaid boosts subsea fleet with four ROVs',
    authors: ['Offshore Magazine'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'Offshore Magazine, April 2025',
    url: 'https://www.offshore-mag.com/equipment-engineering/news/55283734/mermaid-subsea-services-uk-mermaid-boosts-subsea-fleet-with-four-rovs',
    type: 'press',
  },
  // "spending 165 days at a depth of 330 metres"; "The drone was recovered on 2 December 2023, after
  // having been on the seafloor since 18 July", which makes 137 days. The article says over four
  // months, which fits both.
  {
    id: 'equinor-drones-robots',
    title: 'Drones and robots in Equinor',
    authors: ['Equinor'],
    year: 'n.d.',
    accessedOn: '2026-12-24',
    venue: 'Equinor company page',
    url: 'https://www.equinor.com/energy/drones-and-robots',
    type: 'docs',
  },
  // "more than 90 MK 18 Mod 2 UUV vehicles have been provided to the fleet"; "Expeditionary Mine
  // Countermeasures".
  {
    id: 'mk18-mod2-complete-2023',
    title: 'US Navy and HII Complete Production of Mk 18 Mod 2 UUV',
    authors: ['Naval News Staff'],
    year: 2023,
    accessedOn: '2026-12-24',
    venue: 'Naval News, February 2023',
    url: 'https://www.navalnews.com/naval-news/2023/02/us-navy-and-hii-complete-production-of-mk-18-mod-2-uuv/',
    type: 'press',
  },
  // "the XLUUV effort is at least $242 million or 64 percent over its" original cost estimate and at
  // least 3 years late.
  {
    id: 'gao-xluuv-2022',
    title: 'Extra Large Unmanned Undersea Vehicle: Navy Needs to Employ Better Management Practices to Ensure Swift Delivery to the Fleet',
    authors: ['U.S. Government Accountability Office'],
    year: 2022,
    accessedOn: '2026-12-24',
    venue: 'GAO-22-105974, September 2022',
    url: 'https://www.gao.gov/assets/gao-22-105974.pdf',
    type: 'docs',
  },
  // On the Orca Extra Large Unmanned Undersea Vehicle: "The ORCA prototype experienced approximately
  // 5 years of delays"; "the Navy received an ORCA XLUUV prototype in September 2025".
  {
    id: 'gao-weapon-systems-2026',
    title: 'Weapon Systems Annual Assessment: Requiring Mature Technologies Could Enable Shift to Rapid Delivery',
    authors: ['U.S. Government Accountability Office'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'GAO-26-108457, July 2026, pages 159 and 160',
    url: 'https://www.gao.gov/assets/gao-26-108457.pdf',
    type: 'docs',
  },
  // Quotes the Australian government: "The Albanese Government is investing $1.7 billion to acquire
  // a new fleet", in Australian dollars, "with all three prototypes delivered on budget and ahead of
  // schedule".
  {
    id: 'naval-news-ghost-shark-2025',
    title: 'Anduril Ghost Shark Becomes A$1.7BN Australian Defence Program Of Record',
    authors: ['Alex Luck'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'Naval News, September 2025',
    url: 'https://www.navalnews.com/naval-news/2025/09/anduril-ghost-shark-now-australian-1-7-bn-program-of-record/',
    type: 'press',
  },
  // "a single XLAUV can clandestinely deploy a dozen sea mines".
  {
    id: 'defense-news-ghost-shark-2026',
    title: 'Australia unveils secretive Ghost Shark underwater drone payloads',
    authors: ['Gordon Arthur'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'Defense News, November 2026',
    url: 'https://www.defensenews.com/naval/2026/11/02/australia-unveils-secretive-ghost-shark-underwater-drone-payloads/',
    type: 'press',
  },
  // Ukraine says the submarine "was effectively put out of action"; "Russia denied the attack caused
  // any damage"; NBC News verified where the video was filmed "but not the specific target or the
  // extent of the damage"; the satellite firm Vantor says "A section of a quay in the port has been
  // damaged by the attack" and "It is unclear if that specific submarine was damaged in the attack".
  {
    id: 'nbc-sub-sea-baby-2025',
    title: 'Satellite images show damage to Russian naval base after Ukraine says it hit submarine with underwater drone',
    authors: ['Babak Dehghanpisheh', 'Colin Sheeley'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'NBC News, December 2025',
    url: 'https://www.nbcnews.com/world/ukraine/satellite-images-russian-naval-base-ukraine-submarine-underwater-drone-rcna249634',
    type: 'press',
  },
  // "transfer onto a real AUV that produces comparable results to hand-tuned PID controllers", with
  // no tuning; "simulate 2048 environments in parallel"; "training time was roughly 10-20 minutes";
  // position measured as "global position in the tank". The arXiv comment says "To appear at ICRA
  // 2025".
  {
    id: 'learning-to-swim-2024',
    title: 'Learning to Swim: Reinforcement Learning for 6-DOF Control of Thruster-driven Autonomous Underwater Vehicles',
    authors: ['Levi Cai', 'Kevin Chang', 'Yogesh Girdhar'],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2410.00120',
    url: 'https://arxiv.org/abs/2410.00120',
    type: 'paper',
  },
  // The fastest method "consistently converged in under three minutes", the slowest in about eight;
  // "while MPC shows the largest errors in both position and attitude"; "indoor test tank facility".
  {
    id: 'tuncay-fast-auv-policy-2025',
    title: 'Fast Policy Learning for 6-DOF Position Control of Underwater Vehicles',
    authors: ['Sümer Tunçay', 'Alain Andres', 'Ignacio Carlucho'],
    year: 2025,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2512.13359',
    url: 'https://arxiv.org/abs/2512.13359',
    type: 'paper',
  },
  // "On 15 identical segments in the ocean, we observe median gains of 19% in mean tracking error",
  // against an equivalent inertia box drag model; "In a relatively calm area of Lameshur Bay, USVI";
  // "drag, which is a large contributor to sim-to-real gaps".
  {
    id: 'corl-auv-2026',
    title: 'CORL-AUV: CFD Oriented Reinforcement Learning for Autonomous Underwater Vehicles',
    authors: [
      'Steven Roche', 'Milo Van Mooy', 'Nathan McGuire', 'Levi Cai', 'Jonathan P. How',
      'Yogesh Girdhar',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2607.09557',
    url: 'https://arxiv.org/abs/2607.09557',
    type: 'paper',
  },
  // "achieved a success rate of over 90% in simulation"; in the tank, "In total 10 missions are
  // performed, eight were successful".
  {
    id: 'chaarani-docking-2026',
    title: 'Sim-to-reality adaptation for Deep Reinforcement Learning applied to an underwater docking application',
    authors: ['Alaaeddine Chaarani', 'Narcis Palomeras', 'Pere Ridao'],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2603.12020',
    url: 'https://arxiv.org/abs/2603.12020',
    type: 'paper',
  },
  // The journal prints initials, and so does this entry. "The RL agent was a Wave Glider" that
  // tracked a "long range autonomous underwater vehicle" in "more than 15 hours of at-sea field
  // experiments"; "The policy learned in the simulated environment can be used with real vehicles".
  // Read in the accepted manuscript at UPCommons, item 2117/393215.
  {
    id: 'masmitja-tracking-2023',
    title: 'Dynamic robotic tracking of underwater targets using reinforcement learning',
    authors: [
      'I. Masmitja', 'M. Martin', 'T. O\'Reilly', 'B. Kieft', 'N. Palomeras', 'J. Navarro',
      'K. Katija',
    ],
    year: 2023,
    accessedOn: '2026-12-24',
    venue: 'Science Robotics 8(80), eade7811',
    url: 'https://doi.org/10.1126/scirobotics.ade7811',
    type: 'paper',
  },
  // "With only 120 trials, our accelerated policy outperforms the human operator by 41%", for
  // grasping, "both calculated from 10 trials"; "cameras at two corners of the pool".
  {
    id: 'aquabot-2024',
    title: 'Self-Improving Autonomous Underwater Manipulation',
    authors: ['Ruoshi Liu', 'Huy Ha', 'Mengxue Hou', 'Shuran Song', 'Carl Vondrick'],
    year: 2024,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2410.18969',
    url: 'https://arxiv.org/abs/2410.18969',
    type: 'paper',
  },
  // "achieves 78.75% success in laboratory-pool robot trials", "conducting 20 trials per task" on
  // four tasks, so 63 of 80.
  {
    id: 'nereidvla-2026',
    title: 'NereidVLA: Learning to Understand and Navigate the Underwater World',
    authors: [
      'Chenjie Zhao', 'Zhiliang Zhu', 'Quan Chen', 'Yuquan Xue', 'Xingxue Shi', 'Puyue Wang',
      'Zhiqiang Zhao', 'Kangye Zheng', 'Boyang Xu', 'Mingwei Lin', 'Dejun Li',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2611.24864',
    url: 'https://arxiv.org/abs/2611.24864',
    type: 'paper',
  },
  // Table II: "best grab result was grab green rod in the pool (63.6%)" in 22 trials, and 33.3% of
  // 150 trials on the red rod at the shipwreck; "ACT produces short, temporally coherent action
  // chunks"; "WWII wreck Coralita X127".
  {
    id: 'embodied-at-sea-2026',
    title: 'Embodied at Sea: Imitation Learning for Multi-Task Underwater Manipulation',
    authors: [
      'Greta Perez-Haiek', 'Luca Macesanu', 'Kevin Angers', 'Mohammed Imam', 'Timothy Gambin',
      'Christopher Clark',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2610.38199',
    url: 'https://arxiv.org/abs/2610.38199',
    type: 'paper',
  },
  // "We compare seven models from four families"; "This gives 50 episodes per model"; "no policy
  // completes more than a fifth of the episodes"; "the best policies succeed in only 18–20% of their
  // episodes", at best 10 of 50 in Table III.
  {
    id: 'aquaact-2026',
    title: 'AQUAACT: A Joystick-Level Underwater Teleoperation Dataset and Closed-Loop Benchmark',
    authors: [
      'Zhenqi Wu', 'Trung Tien Dong', 'Aditya Penumarti', 'Mohamed A. Fouad', 'Menna A. Fouad',
      'Mingyang Mao', 'Jane Jaejeong Shin', 'Xiaomin Lin',
    ],
    year: 2026,
    accessedOn: '2026-12-24',
    venue: 'arXiv preprint',
    arxiv: '2610.25534',
    url: 'https://arxiv.org/abs/2610.25534',
    type: 'paper',
  },
];
