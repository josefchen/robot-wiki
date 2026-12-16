import type { CompanyBrief } from '../schemas/company-brief.ts';

export const FOURIER_BRIEF: CompanyBrief = {
  slug: 'fourier',
  companyId: 'fourier-intelligence',
  title: 'Fourier: GR-1 and GR-3 Humanoid Robots',
  description:
    'Fourier builds the GR series of humanoid robots: how its GR-3 is built and what research groups measured on the GR-1 humanoid.',
  lead: 'Fourier is a Shanghai company that began in rehabilitation robotics, including exoskeletons, and now builds the GR series of humanoid robots',
  asOf: '2026-12-16',
  summary: [
    "Fourier's documentation lists up to 55 actuators on the GR-3, counting optional 12-DoF hands. [[fourier-gr3-docs-2026]] GMR, MIT-licensed motion retargeting code for a single performer without objects, is configured for Fourier, Unitree, Booster and other humanoids. [[gmr-repo-2025]]",
    "NVIDIA's GR00T N1.5 keeps its vision-language model frozen in training. [[gr00t-n1-5-2025]] With N1.5, language following on a real GR-1 humanoid rose from 46.6% to 93.3%. [[gr00t-n1-5-2025]] A co-training study ran six tasks on a Panda arm and a GR-1 humanoid. [[sim-real-cotraining-2025]] Adding simulated to real demonstrations raised average physical success from 45.3% to 83.2%. [[sim-real-cotraining-2025]]",
  ],
};
