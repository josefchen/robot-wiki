import type { WeeklyEdition } from './index.ts';

export const WEEK_2026_52: WeeklyEdition = {
  week: '2026-w52',
  lead: [
    'world-model-rl-228-tasks',
    'waymo-925k-rides',
    'raiden-twins',
    'cpuc-waymo-minors',
    'self-fulfilling-views',
    'comebench-memory-gap',
    'kospo-inspection-dog',
  ],
  meaning: [
    'Two large studies checked simulated worlds against real robots. [Toyota’s copies of its own stations](raiden-twins) ranked five policies correctly by steps completed but scored them far too low. Practice in [ByteDance’s video model](world-model-rl-228-tasks) raised a real robot’s overall success, though the model misjudged insertion. It took physical trials, task by task, to find those errors.',
    'Two totals this week hide a gap. [Two humanoid policies](comebench-memory-gap) finished one trial apart, and only one finished any of the memory trials. A Korean utility says its [robot dog](kospo-inspection-dog) passed every inspection, yet it puts gauge image accuracy at 96%.',
  ],
  read: [
    {
      guide: 'world-models/evaluation',
      why: 'It shows how to test a learned world against real trials, one task at a time.',
    },
    {
      guide: 'rl-sim2real/robot-simulators',
      why: 'Simulators rank policies better than they predict success, and this guide compares the evidence.',
    },
    {
      guide: 'manipulation/realtime-execution',
      why: 'Several methods help a robot whose view is already out of date.',
    },
    {
      guide: 'adjacent/autonomous-vehicles',
      why: 'It explains how a robotaxi’s crash rate is compared with human drivers.',
    },
  ],
};
