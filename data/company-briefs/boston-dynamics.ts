import type { CompanyBrief } from '../schemas/company-brief.ts';

export const BOSTON_DYNAMICS_BRIEF: CompanyBrief = {
  slug: 'boston-dynamics',
  companyId: 'boston-dynamics',
  title: 'Boston Dynamics: Atlas, Spot and Robot Learning',
  description:
    'Boston Dynamics builds the Atlas humanoid and the Spot quadruped: how it trains their controllers with reinforcement learning, and where Atlas will work.',
  lead: 'Boston Dynamics is a Waltham company and Hyundai Motor Group subsidiary that builds the electric Atlas humanoid for industrial work and the Spot quadruped',
  asOf: '2026-12-19',
  summary: [
    'Spot keeps model-predictive control but runs a learned policy alongside it, which avoids solving several MPC problems in parallel. [[bd-spot-rl-2024]] Boston Dynamics reports fewer falls with the policy, even on very slick floors. [[bd-spot-rl-2024]] It tests policies on an internal fleet for over 2,000 hours a week. [[bd-spot-rl-2024]] In a study by the RAI Institute, an RL policy ran Spot at over 5.2 m/s, more than triple its stock controller\'s top speed. [[miller-spot-2025]]',
    'The electric Atlas has 56 degrees of freedom and reaches 2.3 m. [[bd-atlas-2026]] [[bd-atlas-ces-2026]] Boston Dynamics trains controllers in simulation and used one to lift a loaded mini-fridge weighing over 100 pounds. [[bd-atlas-hard-work-2026]] Its October 2026 hand has 13 degrees of freedom in four fingers, with fingertip and palm pressure sensors. [[bd-atlas-hand-2026]] In joint work with Toyota Research Institute, a language-conditioned model controlled the whole robot at 30 Hz. [[bd-atlas-lbm-2025]]',
    'Boston Dynamics unveiled the product Atlas at CES in January 2026, with all 2026 fleets committed to Hyundai and Google DeepMind. [[bd-atlas-ces-2026]] The plan with Hyundai calls for 25,000 Atlas units in Hyundai plants and a US factory for 30,000 robots a year. [[bd-rmac-2026]] In a weeklong test at Hyundai, Atlas put trim pieces into order for assembly. [[bd-atlas-sequencing-2026]] Boston Dynamics reports 98% completion with human help about once every 20 minutes, at speeds still too slow for production. [[bd-atlas-sequencing-2026]]',
  ],
};
