import type { CompanyBrief } from '../schemas/company-brief.ts';

export const AGIBOT_BRIEF: CompanyBrief = {
  slug: 'agibot',
  companyId: 'agibot',
  title: 'AgiBot: AgiBot World, GO Models and Humanoids',
  description:
    'AgiBot builds humanoid robots, the GO models and the AgiBot World dataset: what its data holds, what its models report and how many robots it ships.',
  lead: 'AgiBot is a Shanghai company that builds embodied AI models and the Yuanzheng (A2) and Lingxi series of humanoid robots',
  asOf: '2026-12-16',
  summary: [
    "AgiBot World Beta holds 1,001,552 trajectories from AgiBot's G1 robot: 2,976 hours over 217 tasks. [[agibot-world-2025]] AgiBot reports a 30% average gain from pretraining on it over Open X-Embodiment, a vendor figure without independent replication. [[agibot-world-2025]] The G2 release, AgiBot World 2026, holds 17.5 TB but gives no hour count. [[agibot-world-2026]] [[agibot-world-feedback-2026]] Both releases use CC BY-NC-SA 4.0, which bars commercial use. [[agibot-world-2026]] [[cc-by-nc-sa-4-0-deed]] AgiBot also sells data through Mifeng, which records with MEgo rigs and no robot and targets ten million hours of capacity in 2026. [[yicai-mifeng-2026]]",
    "GO-1 learns a representation of movement from consecutive video frames, so it can train on human video without action labels. [[agibot-world-2025]] On AgiBot World, one study found more task variety beat more demonstrations per task, while more operator variety hurt. [[diversity-scaling-2025]] Modeling each operator's style improved GO-1-Pro by 15%, which the authors equate to 2.5 times more pretraining data. [[diversity-scaling-2025]] GO-2 pairs a lower-rate System 2, which writes action intents, with a higher-rate System 1, and gives neither rate. [[agibot-go2-2026]] AgiBot reports 98.5% for GO-2 on LIBERO and 86.6% zero-shot on the perturbed LIBERO-Plus, without trial counts or versions. [[agibot-go2-2026]] The best of ten existing models that the LIBERO-Plus authors tested, OpenVLA-OFT, scored 69.6%. [[libero-plus-cvpr-2026]] GO-3 Preview adds future-state prediction. [[agibot-go3-preview-2026]]",
    "Omdia counted about 13,000 humanoids shipped in 2025, 5,168 of them (39 percent) from AgiBot, whose count includes mobile manipulators. [[agibot-omdia-ranking-2026]] [[agibot-omdia-2026]] WorldOracle scored AgiBot's GE-Sim 2.0 world model against 100 AgiBot G2 episodes of about two minutes each. [[worldoracle-2026]] [[ge-sim-2-2026]] Over full episodes it scored 63.33 of 100 for a single view, against 27.08 for DreamDojo. [[worldoracle-2026]] Both models share authors with the benchmark. [[worldoracle-2026]] [[ge-sim-2-2026]] [[dreamdojo-2026]] With NVIDIA's DreamZero, an AgiBot G1 averaged 62.2% task progress on familiar tasks with new objects and scenes. [[dreamzero-2026]] The strongest pretrained VLA baseline averaged 27.4%. [[dreamzero-2026]]",
  ],
};
