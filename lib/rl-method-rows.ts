/**
 * Rows for the RL fine-tuning comparison table. Kept in a .ts module so
 * the Markdown export can load them in Node without parsing the table's JSX.
 */
export type RlMethodEvidence = 'peer-reviewed' | 'preprint' | 'vendor-reported';

export type RlMethodRow = {
  method: string;
  year: number;
  mechanism: string;
  result: string;
  evidence: RlMethodEvidence;
  /** Canonical source scope for this row, not inferred from available evidence. */
  sourceIds: readonly [string, ...string[]];
  publication?: { name: string; url: string };
  release: { name: string; url: string };
  opennessNote: string;
};

export const RL_METHOD_ROWS: RlMethodRow[] = [
  {
    method: 'DPPO',
    year: 2024,
    mechanism:
      'The reward updates the last steps that turn a noise sample into a move. The robot can keep the earlier denoising steps fixed.',
    result: 'A policy trained in simulation assembled a furniture leg in 16 of 20 hardware trials at 10 Hz.',
    evidence: 'peer-reviewed',
    publication: {
      name: 'ICLR 2025',
      url: 'https://proceedings.iclr.cc/paper_files/paper/2025/hash/c0749c39aaff9e9e4c91f7118bf21b1e-Abstract-Conference.html',
    },
    sourceIds: ['dppo-2024'],
    release: {
      name: 'MIT code',
      url: 'https://github.com/irom-lab/dppo/tree/cc7234ad7ff39a8f32de3af903606723a16f0648',
    },
    opennessNote:
      'Training and evaluation scripts use separate settings. The README links pretrained policies for starting a run.',
  },
  {
    method: 'ConRFT',
    year: 2025,
    mechanism:
      'Octo keeps its vision and language backbone fixed. Its action head learns from demonstrations and from attempts a person can correct.',
    result:
      'On eight Franka tasks, the mean success rate was 96.3% over 20 trials per task. The timing table lists 15 to 90 minutes online. The text says 45 to 90.',
    evidence: 'peer-reviewed',
    publication: { name: 'RSS 2025', url: 'https://www.roboticsproceedings.org/rss21/p019.html' },
    sourceIds: ['conrft-2025'],
    release: {
      name: 'Apache-2.0 code',
      url: 'https://github.com/cccedric/conrft/tree/a779fde7fa5db5a469960a8490c100f35b41b49e',
    },
    opennessNote:
      'The release includes Octo fine-tuning, demonstration collection and reward-classifier training scripts.',
  },
  {
    method: 'Recap (π*0.6)',
    year: 2025,
    mechanism:
      'A value model estimates steps remaining and penalises failure. The policy learns a label for moves that did better than expected.',
    result:
      'The robot more than doubled successful double espressos per hour against offline RL plus imitation. The reported 90% success threshold excluded diverse laundry.',
    evidence: 'vendor-reported',
    sourceIds: ['pistar06-2025', 'pistar06-blog-2025', 'pi06-model-card-2025'],
    release: { name: 'Model card', url: 'https://website.pi-asset.com/pi06star/PI06_model_card.pdf' },
    opennessNote:
      'The company describes the base policy and its training. Repeating the espresso result requires the task-specific policy.',
  },
  {
    method: 'pi_RL',
    year: 2025,
    mechanism:
      'PPO updates the flow policy as its actions are denoised. The authors test both learned noise and a stochastic flow model.',
    result:
      'The authors trained π0 and π0.5 on four simulation benchmarks. Success on five held-out MetaWorld tasks fluctuated during training without significant improvement. A separate transfer test used a Franka arm.',
    evidence: 'preprint',
    sourceIds: ['pi-rl-2026'],
    release: {
      name: 'Apache-2.0 code',
      url: 'https://github.com/RLinf/RLinf/tree/a2d25716dbe1237535b666e80de29bc31c59516e',
    },
    opennessNote: 'RLinf supplies training and evaluation configurations. Each specifies which checkpoint to load.',
  },
  {
    method: 'Residual RL (PLD)',
    year: 2025,
    mechanism:
      'Specialist policies correct actions from a fixed base policy. The base policy then learns to copy the corrections.',
    result:
      'In simulation, OpenVLA reached 99.2% across three LIBERO suites and Octo reached 96.6% across four Simpler tasks. The Franka arm finished 30 of 30 trials on each of two tasks.',
    evidence: 'peer-reviewed',
    publication: { name: 'ICLR 2026', url: 'https://openreview.net/forum?id=eUGoqrZ6Ea' },
    sourceIds: ['pld-2026'],
    release: { name: 'Project page', url: 'https://wenlixiao.com/self-improve-VLA-PLD/' },
    opennessNote: 'The authors share the paper and videos. The project page has no download for the trained policies.',
  },
  {
    method: 'HIL-SERL',
    year: 2024,
    mechanism:
      'The robot learns from recorded demonstrations and new attempts. A person can intervene. The Jenga experiment used demonstrations alone for human guidance.',
    result:
      'Most tasks used 1 to 2.5 hours of training. Timing-belt assembly took six hours. The full IKEA assembly had 10 evaluation trials. Individual tasks had 100.',
    evidence: 'peer-reviewed',
    publication: { name: 'Science Robotics, 2025', url: 'https://doi.org/10.1126/scirobotics.ads5033' },
    sourceIds: ['hil-serl-2024'],
    release: {
      name: 'Apache-2.0 code',
      url: 'https://github.com/rail-berkeley/hil-serl/tree/c32939bccb65f3b8c43a9f9add3d322d4ab0264a',
    },
    opennessNote:
      'The release includes robot environments and examples for collecting demonstrations, training and evaluation.',
  },
  {
    method: 'EXPO-FT',
    year: 2026,
    mechanism:
      'An editor changes short sequences proposed by π0.5. A value model chooses between the original and edited sequences. A person can correct the arm.',
    result:
      'The arm finished 30 of 30 trials on each of eight task variants. It took an average of 19.1 minutes of online robot interaction per variant.',
    evidence: 'peer-reviewed',
    publication: { name: 'CoRL 2026', url: 'https://openreview.net/forum?id=U3Nmrhun8B' },
    sourceIds: ['expo-ft-2026', 'expo-ft-code-2026'],
    release: {
      name: 'MIT code',
      url: 'https://github.com/pd-perry/expo-ft/tree/88e9219cb307eef56fd9f36bf66a2d1f20a9570a',
    },
    opennessNote: 'The examples use demonstrations from a DROID arm and a checkpoint trained for the task.',
  },
  {
    method: 'DSRL',
    year: 2025,
    mechanism:
      'The policy keeps its weights fixed. A second policy chooses the starting noise that will lead to a better action.',
    result:
      'In the EXPO-FT comparison, DSRL pocketed 25 of 30 pool shots and inserted 12 of 30 flowers. Its four-task average was 19 of 30.',
    evidence: 'peer-reviewed',
    publication: { name: 'CoRL 2025', url: 'https://proceedings.mlr.press/v305/wagenmaker25a.html' },
    sourceIds: ['dsrl-2025', 'dsrl-site-2025', 'dsrl-repo-2025', 'expo-ft-2026'],
    release: {
      name: 'Simulation code',
      url: 'https://github.com/ajwagen/dsrl/tree/8d21b9cf55459f022c0e769bca1343edd9d30e5a',
    },
    opennessNote: 'The Robomimic and Gym repository links base policies. This revision has no license file.',
  },
];
