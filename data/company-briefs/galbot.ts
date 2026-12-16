import type { CompanyBrief } from '../schemas/company-brief.ts';

export const GALBOT_BRIEF: CompanyBrief = {
  slug: 'galbot',
  companyId: 'galbot',
  title: 'Galbot: Humanoid Robots and Embodied AI Models',
  description:
    'Galbot develops embodied AI models and the G1 and S1 humanoid robots: what its researchers measured when GPT-6 Astra acted as a robot policy.',
  lead: 'Galbot is a Beijing company that develops embodied AI models and the G1 and S1 humanoid robots',
  asOf: '2026-12-16',
  summary: [
    "Galbot researchers tested GPT-6 Astra as a robot policy on RoboDojo in simulation, over 50 episodes on 10 tasks. [[galbot-astra-policies-2026]] Controlling the motions directly, Astra succeeded 26% of the time. [[galbot-astra-policies-2026]] When π0.5, Physical Intelligence's vision-language-action model, performed the motions, success rose to 48%. [[galbot-astra-policies-2026]] [[pi05-2025]]",
    'RoboDojo holds 42 simulated and 18 real-world tasks. [[robodojo-2026]]',
  ],
};
