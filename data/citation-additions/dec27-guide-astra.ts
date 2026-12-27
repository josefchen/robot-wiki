/**
 * Primary sources for the December 2026 guide to GPT-6.3 Astra in robotics.
 * Same schema and author-field policy as data/citations.ts: every entry was
 * opened and checked against the page it names, and the comment above it
 * holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "With the full harness the best model, GPT-6.3 Astra, succeeds in 45.2% of its trials"; "the best
  // model solves 22 tasks at least once but only 5 in all ten". GPT-6.2 Astra: 117 of 330 (35.5%).
  // "The 9.7-point difference in success rate is not significant after adjustment for the 21 pairs of
  // models (p=0.200)". "With 10 trials per task and model ... differences on a single task are not
  // conclusive." The byline is the team; the two core contributors are named in the appendix.
  {
    id: 'wedex-2026',
    title: 'WEDex: Can Frontier Models Control Two Dexterous Hands in the Real World?',
    authors: ['WorldEngine Team'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'arXiv preprint',
    arxiv: '2612.40532',
    url: 'https://arxiv.org/abs/2612.40532',
    type: 'paper',
  },
  // "Start without a robot. The keyboard demo runs in MuJoCo with no robot and no API key." The steps
  // that use GPT-6.3 Astra "make paid requests". "There are no built-in skills and no code execution".
  {
    id: 'wedex-harness-repo-2026',
    title: 'WEDex-Harness',
    authors: ['WorldEngine Team'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'GitHub repository',
    url: 'https://github.com/worldEngineDev/WEDex-Harness',
    type: 'docs',
  },
  // Section 1.1: "GPT-6.3 Astra was trained on diverse datasets that were processed and filtered to
  // reduce the amount of personal information they contained." No source is named. Also: "when
  // permission was required, GPT-6.3 Astra was also more likely to proceed without asking."
  {
    id: 'gpt-63-astra-system-card-2026',
    title: 'GPT-6.3 Astra System Card',
    authors: ['OpenAI'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'OpenAI Deployment Safety Hub',
    url: 'https://deploymentsafety.openai.com/gpt-6-3-astra',
    type: 'docs',
  },
  // "We ran both models on the same 150 tasks, one episode each, on one Franka arm." By 240 s: 113 of
  // 147 for GPT-6.3 Astra, 115 of 147 for GPT-6.2 Astra. "The arm waits for the model for 72 % of the
  // episode time." Push or slide: 14 of 20 against 19 of 20. "about $0.50 per success at list prices".
  {
    id: 'positronic-astra-droid-2026',
    title: 'GPT-6.3 Astra on DROID: a small step up from GPT-6.2 Astra',
    authors: ['Dmitry Matov'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Positronic Robotics blog, December',
    url: 'https://positronic.ro/gpt-6-3-astra-on-droid',
    type: 'blog',
  },
  // DROID board, reliability and successful tasks per minute: human operator 99.6 and 1.94, GPT-6.3
  // Astra 87.6 and 0.60, GPT-6.2 Astra 81.0 and 0.73, FLUX-mimic-x 69.7 and 2.90.
  {
    id: 'phail-board-2026',
    title: 'PhAIL: Physical AI Leaderboard',
    authors: ['Positronic Robotics'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'PhAIL, everyday tasks board',
    url: 'https://phail.ai',
    type: 'docs',
  },
  // "The success rate within 240 s, from the ranking model: the chance that the model does every step of
  // a task within the limit"; speed is "60 over the mean time to the success mark, over the successes
  // within 240 s". The operator "drives the robot by teleoperation, and the row shows the best run of
  // each task". "Every judged episode of a model counts". "a model ranks above another when the two
  // success rates differ by at least 1.96 standard errors of the difference".
  {
    id: 'phail-method-2026',
    title: 'About PhAIL: how each benchmark runs and how the numbers are computed',
    authors: ['Positronic Robotics'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'PhAIL',
    url: 'https://phail.ai/about',
    type: 'docs',
  },
  // Overall task success: Astra 6.3 52.7, Astra 6.2 40.5, Astra 6 19.6, Sol 6.1 19.3, Fable 5.2 19.2.
  {
    id: 'ember-0-leaderboard-2026',
    title: 'Ember-0: Robotics Leaderboard',
    authors: ['XDOF'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'XDOF Benchmarks',
    url: 'https://benchmarks.xdof.ai/ember-0',
    type: 'docs',
  },
  // "Coding agents only, in XDOF's harness at high reasoning effort. 30 trials per task; XDOF excludes
  // invalidated takes, leaving 449 to 480 scored runs per model." GPT-6.3 Astra: $9.53 and 16 min 53 s.
  {
    id: 'playground-ember-2026',
    title: 'Ember-0: Leaderboard, tasks and rubrics',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/benchmarks/ember-0',
    type: 'docs',
  },
  // Overall success over 900 episodes each: Claude Fable 5.2 65%, GPT-6.3 Astra 56%, GPT-6.2 Astra 39%.
  {
    id: 'poke-wiggle-leaderboard-2026',
    title: 'Poke & Wiggle Leaderboard',
    authors: ['Poke & Wiggle'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'PAW-GEN-10-Agentic, exported December 2026',
    url: 'https://pokeandwiggle.com/leaderboard',
    type: 'docs',
  },
  // "Share of episodes rated Ok or Excellent": 56% of 900. Practiced placements 65%, between them 67%,
  // outside them 36%. Tools in a standing toolbox 0%; cable through closed hoops 10%, 0% and 3%.
  {
    id: 'poke-wiggle-astra-2026',
    title: 'GPT-6.3 Astra on PAW-GEN-10-Agentic',
    authors: ['Poke & Wiggle'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Poke & Wiggle, December',
    url: 'https://pokeandwiggle.com/leaderboard/gpt-6-3-astra',
    type: 'docs',
  },
  // The first version on the same test: 34% of 900 episodes. "Released September 2026".
  {
    id: 'poke-wiggle-gpt-6-astra-2026',
    title: 'GPT-6 Astra on PAW-GEN-10-Agentic',
    authors: ['Poke & Wiggle'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Poke & Wiggle',
    url: 'https://pokeandwiggle.com/leaderboard/gpt-6-astra',
    type: 'docs',
  },
  // "coding agents that write robot code in Poke & Wiggle's harness from 10 demonstrations"; robot
  // "Franka FR3 Duo (two-arm)"; "runs every episode, rated by people, and publishes its video".
  {
    id: 'playground-poke-wiggle-2026',
    title: 'Poke & Wiggle: Leaderboard, tasks and rubrics',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/benchmarks/poke-wiggle',
    type: 'docs',
  },
  // "GPT-6.3 Astra's overall score of 96 comes from an Artificial Analysis post on X, Dec 11 2026;
  // harness and effort not stated". GPT-6.2 Astra 79.0 and GPT-6.2 Sol 78.0 come from a chart that
  // "gives no harness, effort setting or task scores".
  {
    id: 'playground-aa-robotics-2026',
    title: 'AA-Robotics: Leaderboard, tasks and rubrics',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/benchmarks/aa-robotics',
    type: 'docs',
  },
  // "One number per model across all five robots", recalculated as the boards change. On 27 December 2026, 29 models:
  // GPT-6.2 Astra first with 1,863 ± 26, GPT-6.3 Astra fifth with 1,767 ± 24. Ratings for GPT-6.3 against GPT-6.2:
  // Franka 1,937 and 1,644; two SO-101 arms 1,855 and 1,758; two YAM arms 1,754 and 1,875; one SO-101 arm 1,850 and
  // 2,023; Earth Rover Mini+ 1,449 and 1,778.
  {
    id: 'robocolosseum-leaderboard-2026',
    title: 'Physical Intelligence Index',
    authors: ['RoboColosseum'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'RoboColosseum',
    url: 'https://robocolosseum.ai/leaderboard?robot=index',
    type: 'docs',
  },
  // "Simulated robots in Genie Sim 3.0"; "AgiBot runs every entry on its platform, and also enters models".
  // As of 22 December 2026, 32 entries: GPT-6.3 Astra third with 39.3, GPT-6.2 Astra fifth with 27.4.
  {
    id: 'playground-robocoliseum-s2-2026',
    title: 'RoboColiseum S2: Leaderboard, tasks and rubrics',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/benchmarks/robocoliseum-s2',
    type: 'docs',
  },
  // Success rate: GPT-6.3 Astra 1.7, Claude Opus 5.6 0.83, GPT-6.2 Astra 0.00. "Coding agents only,
  // each in its developer's harness (Codex, Claude Code), writing and running its own control code."
  {
    id: 'playground-six-easy-2026',
    title: 'Six Easy Tasks: Leaderboard, tasks and rubrics',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/benchmarks/six-easy-tasks',
    type: 'docs',
  },
  // "released November 17, 2026"; "$8.00 / $40.00 per 1M tokens"; "20% below GPT-6 Astra's price".
  {
    id: 'playground-gpt-62-astra-2026',
    title: 'GPT-6.2 Astra: Benchmarks, cost and time',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/models/gpt-6-2-astra',
    type: 'docs',
  },
  // "released September 3, 2026"; "$10.00 / $50.00 per 1M tokens".
  {
    id: 'playground-gpt-6-astra-2026',
    title: 'GPT-6 Astra: Benchmarks, cost and time',
    authors: ['Playground'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Robot Intelligence Index',
    url: 'https://www.withplayground.ai/leaderboard/models/gpt-6-astra',
    type: 'docs',
  },
  // "The GPT-6 Astra launch never mentioned robots, yet within days the model was driving arms, hands,
  // and humanoids."
  {
    id: 'papers-with-code-astra-2026',
    title: 'GPT-6 Astra for Robotics',
    authors: ['Papers with Code'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Papers with Code collection',
    url: 'https://paperswithcode.co/astra-for-robotics',
    type: 'docs',
  },
  // "Across 700 simulated task instances ... it raises success from 63.1% to 71.7% over tool calling
  // with the same GPT-6 Astra planner and primitives".
  {
    id: 'pyrua-lean-2026',
    title: 'Fewer Tokens, Better Action: GPT-6 Astra Robot Agents with 14% Higher Success Rate but 65% Fewer Tokens',
    authors: [
      'Ruiyang Si', 'Jianxin Bi', 'Shunyu Yang', 'Rui Ni', 'Wenbo Huang', 'Qiang Wang',
      'Shulong Jiang', 'Yintianrun Zhang', 'Feixiang Ruan', 'Kewei Zhang', 'Duomin Wang',
      'Xiuyu Li', 'Haiwen Feng', 'Zhen Dong', 'Daquan Zhou',
    ],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'arXiv preprint',
    arxiv: '2610.01939',
    url: 'https://arxiv.org/abs/2610.01939',
    type: 'paper',
  },
  // Section 5: "Testing was halted after the model repeatedly issued physically unreasonable or unsafe
  // actions, including incidents that damaged hardware; no person was injured."
  {
    id: 'unexpected-robot-policy-2026',
    title: 'An Unexpected Robot Policy: Early Evaluations of GPT-6 Astra on RoboDojo and Beyond',
    authors: [
      'Wenbo Zhang', 'Kaixuan Wang', 'Yutao Ouyang', 'Xiaoyu Huang', 'Liyang Li', 'Kailun Su',
      'Weiyang Jin', 'Wenhao Chai', 'Haotian Liang', 'Zhiyang Dou', 'Yue Chen', 'Tianxing Chen',
    ],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'arXiv preprint',
    arxiv: '2609.24170',
    url: 'https://arxiv.org/abs/2609.24170v3',
    type: 'paper',
  },
];
