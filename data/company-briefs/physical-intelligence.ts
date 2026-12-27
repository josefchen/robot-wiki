import type { CompanyBrief } from '../schemas/company-brief.ts';

export const PHYSICAL_INTELLIGENCE_BRIEF: CompanyBrief = {
  slug: 'physical-intelligence',
  companyId: 'physical-intelligence',
  title: 'Physical Intelligence: π Models and openpi',
  description:
    'Physical Intelligence builds the π robot models: how π0 to π1 differ, what openpi releases, and what the company and its rivals report.',
  lead: 'Physical Intelligence is a San Francisco company that builds the π robot foundation models, with open weights in openpi and hosted models through the Pi API',
  asOf: '2026-12-16',
  summary: [
    'The π models are vision-language-action models, from π0 in October 2024 to π1 in December 2026. [[pi0-blog-2024]] [[pi1-blog-2026]] π0 pairs a pretrained vision-language model with a 300M-parameter action expert that outputs 50 actions at a time. [[pi0-2024]] It controlled 7 robot configurations with one model, trained on over 10,000 hours of robot data. [[pi0-2024]] π0-FAST compressed actions into tokens and matched π0 with up to five times fewer GPU hours. [[pi0-fast-2025]] π0.5 cleaned kitchens and bedrooms in three held-out homes, with ten trials per task in each. [[pi05-2025]] π*0.6 added Recap, which more than doubled espresso and laundry throughput against offline RL plus demonstration fine-tuning. [[pistar06-2025]] PI reports that π0.7 folded laundry on a two-armed UR5e with no laundry data from that robot. [[pi07-2026]] Given generated goal images, it folded shirts at 80% success, against 80.6% for expert teleoperators new to that task on the robot. [[pi07-2026]] π1 runs on PI\'s own 8-billion-parameter model, started from Qwen3. [[pi1-2026]]',
    'PI released openpi in February 2025. [[openpi-blog-2025]] It lists checkpoints for π0, π0-FAST and π0.5, but none for π0.6, π0.7 or π1. [[openpi-repo-2024]] Since October 2026, a Pi API beta fine-tunes and serves its newer models remotely: customers upload data and call the tuned model over the network. [[pi-api-beta-2026]] PI reported connectivity problems with early partners on that cloud API. [[pi-api-beta-2026]]',
    'On 11 tasks from Benjie Holson\'s Humanoid Olympics, PI reports 52% average success for its fine-tuned model. [[pi-olympics-2025]] Holson wrote that PI won his "Use a key" event by passing the keys between two grippers, at about five times human time. [[holson-pi-deep-dive-2026]] In NVIDIA\'s conveyor-sorting task, demonstrated only with a handheld UMI gripper, GR00T 2 on a YAM arm sorted 86% of objects and π0.5 none. [[gr00t-2-2026]] Runway\'s Praxis-1 DROID checkpoint scored 46.2% against 28.0% for π0.5 on the simulated RoboLab-120. [[runway-praxis-1-open-2026]] On LIBERO-PRO, moving the target object far enough cut π0 to zero success. [[libero-pro-2025]]',
  ],
};
