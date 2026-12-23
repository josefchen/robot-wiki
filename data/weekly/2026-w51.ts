import type { WeeklyEdition } from './index.ts';

export const WEEK_2026_51: WeeklyEdition = {
  week: '2026-w51',
  lead: [
    'embodied-refusal',
    'pi1-task-horizon',
    'robosyn-sim-real',
    'atlas-trim',
    'plug-success-rule',
    'agility-one-customer',
    'texas-registry-tesla',
  ],
  meaning: [
    'Check what was counted, and where, before comparing two robots. π1’s seven minutes mark [half of the steps](pi1-task-horizon), by its maker’s own test. A plug pushed [most of the way in](plug-success-rule) passed one rule and failed the other. A contest entry that passed 68% of trials [in simulation](robosyn-sim-real) passed 27% on the real arms.',
    'A model that [refuses an unsafe task](embodied-refusal) when it writes instructions for a robot may still attempt it when it moves the arm itself. Test refusals in the mode the robot will use.',
    'Factory humanoids are still being proved. [Atlas](atlas-trim) needed a person about every 20 minutes in a week of tests at a Hyundai plant. [Agility’s $300 million order](agility-one-customer) depends on targets for uptime, accuracy and throughput.',
  ],
  read: [
    {
      guide: 'data-hardware/evaluation-crisis',
      why: 'Pass marks, partial credit and blind votes can each give a different score for the same robot.',
    },
    {
      guide: 'frontier/safety-and-assurance',
      why: 'A separate safety layer can stop a move that the model does not refuse.',
    },
    {
      guide: 'data-hardware/robot-learning-stack',
      why: 'It sets out what a simulator has to show before its scores count as evidence.',
    },
    {
      guide: 'frontier/agentic-robotics',
      why: 'It follows the part Atlas dropped, and who noticed.',
    },
  ],
};
