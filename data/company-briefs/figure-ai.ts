import type { CompanyBrief } from '../schemas/company-brief.ts';

export const FIGURE_AI_BRIEF: CompanyBrief = {
  slug: 'figure-ai',
  companyId: 'figure-ai',
  title: 'Figure AI: Humanoid Robots and the Helix Model',
  description:
    'Figure AI builds the Figure humanoid robots and the Helix model: how Helix is built and trained, what it scored, and how the BMW pilot went.',
  lead: 'Figure AI is a San Jose company that builds the Figure humanoid robots and Helix, the vision-language-action model that controls them',
  asOf: '2026-12-24',
  summary: [
    'Helix, Figure\'s robot model, runs a 7-billion-parameter vision-language model that updates a task representation 7 to 9 times a second. [[helix-2025]] An 80-million-parameter policy turns that representation into wrist, finger, torso and head targets 200 times a second, on embedded low-power GPUs. [[helix-2025]] The first Helix trained on about 500 hours of teleoperated robot data. [[helix-2025]] Helix 02 (2026) adds S0, a 10-million-parameter whole-body controller that drives the motors 1,000 times a second. [[helix-02-2026]] S0 trained on over 1,000 hours of retargeted human motion in more than 200,000 parallel simulated environments. [[helix-02-2026]] Helix 02 is Figure\'s first policy family to read fingertip touch sensors. [[helix-02-2026]]',
    'Figure showed Helix 02 unloading and reloading a dishwasher in one four-minute run, without a reset or human help. [[helix-02-2026]] Figure reports 56% zero-shot success for Helix 2.5 on three whole-body tasks in 30 unseen homes, 237 of 420 trials. [[helix-2-5-2026]] Without pretraining on Figure\'s Index human videos, the score was 9%. [[helix-2-5-2026]] Figure committed $3.5 billion of compute to training Helix. [[helix-2-5-2026]] Its Index contributor app had logged over 63 million uploads by December 2026; it had paid out $35 million by the time it reached 28.5 million. [[figure-index-contributions]]',
    'Figure 03 is designed for high-volume manufacturing, and the first BotQ line is planned for up to 12,000 robots a year. [[figure-03-2025]] [[figure-botq-2025]] At BMW Spartanburg, Figure set targets of an 84-second cycle, 99%+ success per shift and zero interventions. [[figure-bmw-production-2025]] Over 11 months it reported 1,250+ hours and 90,000+ parts, but no achieved rates and no teleoperated share. [[figure-bmw-production-2025]] BMW told Forbes that only one Figure robot worked at a time, and that a 2026 non-production test of two or three robots has ended. [[forbes-adcock-figure-2026]] Figure retired its F.02 fleet by September 2026. [[figure-f02-decommission-2026]] A livestreamed logistics run, planned as one shift, lasted 200 hours at one task and one site, with no published success rate. [[adcock-figure-livestream-2026]] [[helix-2-5-2026]]',
  ],
};
