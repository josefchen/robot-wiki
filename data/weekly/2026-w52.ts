import type { WeeklyEdition } from './index.ts';

export const WEEK_2026_52: WeeklyEdition = {
  week: '2026-w52',
  lead: [
    'world-model-rl-228-tasks',
    'waymo-925k-rides',
    'taught-robot-changeover',
    'japan-no-driver-seat',
    'wedex-two-hands',
    'raiden-twins',
    'comebench-memory-gap',
  ],
  meaning: [
    'Two large studies checked simulated worlds against real robots. [Toyota’s copies of its own stations](raiden-twins) ranked five policies correctly by steps completed, but finished far fewer trials than the real robots did. Practice in [ByteDance’s video model](world-model-rl-228-tasks) raised a real robot’s overall success, though the model misjudged insertion. It took physical trials, task by task, to find those errors.',
    'A total hides which jobs failed, and how often. [Two humanoid policies](comebench-memory-gap) finished one trial apart, and only one finished any of the memory trials. [GPT-6.3 Astra](wedex-two-hands) managed 22 of 33 tasks on a two-handed robot at least once and five every time. Ask for results per task and for repeated trials.',
    'Saving a person’s time can cost robot time. [Showing a robot each new job](taught-robot-changeover) took less operator time than programming it, but the robot was out of use for longer while its policy trained. With no price on robot time, showing cost less over all 27 jobs only when operators could do other work during part of the training.',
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
      guide: 'data-hardware/industrial-deployment',
      why: 'It works out how labor and stoppages decide whether a robot cell pays for itself.',
    },
    {
      guide: 'adjacent/autonomous-vehicles',
      why: 'It explains how a robotaxi’s crash rate is compared with human drivers.',
    },
  ],
};
