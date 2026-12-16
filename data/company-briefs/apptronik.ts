import type { CompanyBrief } from '../schemas/company-brief.ts';

export const APPTRONIK_BRIEF: CompanyBrief = {
  slug: 'apptronik',
  companyId: 'apptronik',
  title: 'Apptronik: Apollo Humanoid Robot',
  description:
    'Apptronik builds the Apollo humanoid robot: what Google DeepMind\'s Gemini Robotics models achieved on it, including a Mercedes-Benz kitting trial.',
  lead: 'Apptronik is an Austin company that builds Apollo humanoid robots for manufacturing, warehouses and retail, and works with Google DeepMind on a generation powered by Gemini Robotics',
  asOf: '2026-12-16',
  summary: [
    'Gemini Robotics 1.5, from Google DeepMind, is one checkpoint trained on web data, ALOHA, a two-armed Franka and Apptronik\'s Apollo. [[gemini-robotics-15-2025]] Its Motion Transfer recipe helped on tasks shown only on another robot, less so for Apollo. [[gemini-robotics-15-2025]] Gemini Robotics On-Device, trained only on ALOHA data, was adapted to Apollo. [[gemini-robotics-on-device-2025]]',
    'One Gemini Robotics 2 checkpoint (July 2026) controls Apollo 2 "from feet to fingertips," along with a two-armed Franka Duo. [[gemini-robotics-2-2026]] With Inspire hands and Gemini Robotics 2, Apollo 2 succeeded 76.3% of the time picking from a shelf and 45.7% picking from the floor. [[gemini-robotics-2-2026]] Each score averages several picking tasks, and no trial count is given. [[gemini-robotics-2-2026]] With SharpaWave hands, it unscrewed a light bulb in 92% of attempts and screwed one in on 36%. [[gemini-robotics-2-2026]]',
    'Google DeepMind reports that Gemini Robotics 2.5 kitted car parts on Apollo 2 with 96% success in a proof of concept with Mercedes-Benz. [[gemini-robotics-2-5-2026]] Genie 4, released to trusted testers in October 2026, simulated Apollo playing checkers. [[genie-4-2026]] Tested zero-shot on 27 unseen simulated humanoids, Zero-Tracker scored 11.5% on SEED-200 motions with Apollo, against 96.5% with a Unitree G1. [[zero-tracker-2026]]',
  ],
};
