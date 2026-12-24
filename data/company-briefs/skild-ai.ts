import type { CompanyBrief } from '../schemas/company-brief.ts';

export const SKILD_AI_BRIEF: CompanyBrief = {
  slug: 'skild-ai',
  companyId: 'skild-ai',
  title: 'Skild AI: Skild Brain, S1 and Steel Solver',
  description:
    'Skild AI builds a robot foundation model for many bodies: what its S1 model, practice tests and Steel simulator report, and what they leave out.',
  lead: 'Skild AI is a US company that builds the Skild Brain, one robot foundation model meant to run many robot bodies',
  asOf: '2026-12-16',
  summary: [
    'Skild S1, pretrained on 100,000 hours, takes a task as a demonstration video. [[skild-s1-2026]] After watching one demonstration of each unfamiliar four-to-eight-minute task, it scored 66%, against 9% for a language-prompted model trained on the same data. [[skild-s1-2026]] The score averages progress per step, and a person could help the robot recover after a failure. [[skild-s1-2026]] A separately fine-tuned policy matched that score at an estimated 380 episodes. [[skild-s1-2026]] Skild\'s S1 report omits the fraction of tasks completed without help, the command rate and a downloadable model. [[skild-s1-2026]]',
    'In a Skild self-improvement test, FlowDPG seated both earbuds in a case in 16 of 25 at baseline. [[flowdpg-skild-2026]] It reached 22 with recorded experience and 23 after practice. [[flowdpg-skild-2026]] Skild\'s demonstration shows two arms working through 25 earbud cases in an hour, a throughput figure rather than a count of seated pairs. [[flowdpg-skild-2026]] Skild also trained a soccer policy against recent copies of itself, scored on goals. [[skild-self-play-2026]]',
    'Skild reported training on 100,000 simulated robots and testing zero-shot on new ones. [[skild-omni-bodied-2025]] Skild reports that its Steel solver reaches 9.2 to 13.0 times the peak throughput of PhysX on mixed bodies and tasks. [[skild-steel-2026]] Over 20 benchmarks in Skild\'s own tests, Steel reached 3.8 times the throughput of PhysX. [[skild-steel-2026]] Newton 1.8.0 added Steel as an experimental solver in November 2026, with run-to-run determinism listed as a feature. [[newton-v1-8-0-2026]]',
  ],
};
