# Buying a robot test and reading the result

6 December 2026. We compared the published wiki and the editorial branch at `9103ddff` before changing the articles. Upstream `main` was `f4e939cd`. [Published data market guide](https://robot-wiki.com/data-hardware/data-market/) · [Previous review](2026-12-06-world-models.md)

## What a lab can buy

Slow Ventures partner Yoni Rechtman’s 4 December essay considers a company that licenses recordings from work it already does. Michelle Sun’s 1 December X article traces the reverse trade too, with robot operators collecting data themselves. Eidon’s Sam Padilla describes another constraint. Of 47 suppliers his team vetted, only two had stereo footage ready to deliver. These accounts answer different questions about who records, who can sell and what a buyer can receive. [Rechtman](https://99d.substack.com/p/building-an-incidental-producer) · [Sun’s original article](https://x.com/michellelsun/status/2127768892579913926) · [Padilla’s original article](https://x.com/theSamPadilla/status/2119497107446878510)

In an interview with *PitchBook*, Tola Capital’s Sophia Lu described an opportunity for collectors to test customers’ models. XDOF’s service specifies a deliverable. The lab supplies a policy, XDOF runs the tasks on robots, and the lab receives trial recordings and scores. XDOF’s October report uses 30 attempts per task. Among the five models’ self-declared finishes, 57% met the task goal. That percentage has a smaller denominator than all attempts. The service page gives no price per trial. The weekly review now checks the protocol and monitors XDOF’s dated research posts alongside the eight existing publisher indexes. [Interview](https://pitchbook.com/news/articles/physical-ais-data-boom-is-a-race-to-get-out-of-the-data-business) · [Service](https://www.xdof.ai/products/evaluations) · [October protocol](https://www.xdof.ai/blog/evaluating-llms) · [Recorded trials](https://benchmarks.xdof.ai/)

ASRock Industrial’s SO-101 manual shows the other end of the process. A person started 30 demonstrations of moving a red block, discarded two recordings and saved 28. A policy trained on those recordings needs separate test attempts. The rig guide now identifies which actor controlled each attempt. The project check also revisited ORCA’s hardware files and control code, and RoboJev’s public weights and evaluation records. [SO-101 walkthrough, printed pages 17 to 20](https://download.asrock.com/IPC/Manual/Robotics-in-a-box_AiRoboStarter.pdf#page=18) · [ORCA designs and licence](https://github.com/orcahand/orcahand_hardware) · [ORCA controller](https://github.com/orcahand/orca_core) · [RoboJev weights](https://huggingface.co/josefchen/RoboJev-27B) · [Evaluation records](https://huggingface.co/datasets/josefchen/RoboJev-evals)

## What a reader can compare

At a 390-pixel viewport the swarm table extended 294 pixels past its reading area, the retargeting table 293 and the rig table 285. A phone reader could see a method name while its test conditions or source lay off-screen. Ten tables on eight pages now keep the row name beside the selected field. The original citations, units and rows travel with each field. “All columns” opens the full table for reading across a row. Print keeps every field.

| Article | Question |
| --- | --- |
| Teleoperation rigs | What does each price include, and where is the source? |
| Motion retargeting | Which features of the motion does each method preserve? |
| Research arms | What payload is rated? Which controllers and interfaces work with each arm? |
| Drones and autonomous vehicles | What does each controller or driving stage do, and where can it fail? |
| Data bottleneck | Which collection variable improved performance in the cited study? |
| Motion planning | How did time, path length and success compare for the arm and full-body benchmarks? |
| Competing theses | Which scores come from simulation, which from a physical arm, and what did each study count? |

The first phone revision put the score for NVIDIA’s agentic policy in a separate field from the word “simulation”. The final table keeps both in one cell. Artificial Analysis’s 69.4 is labelled as a benchmark score on a physical arm. SenseNova’s 17 of 18 rigid pick-and-place trials and 0 of 11 plug insertions stay together. The two planner selectors now name their distinct benchmarks. [NVIDIA protocol](https://research.nvidia.com/labs/srl/projects/astranomy/) · [Artificial Analysis](https://artificialanalysis.ai/articles/aa-robotics) · [RoboColosseum](https://arxiv.org/abs/2611.02497) · [SenseNova tasks](https://arxiv.org/html/2610.22471v1) · [ZAP hardware tests](https://arxiv.org/html/2610.35817v1)

The WidowX AI store lists 700 mm of reach. The specifications give 0.769 m. A keyboard test found that selecting “Reach” hid both datasheets, which had been attached to the repeatability column. Sources covering a whole arm now sit beside its name and remain available with any measurement selected. Sources for a single claim stay with that claim. The plain-text digest pairs each reach value with the same datasheet as the article. [Trossen product listing](https://store.trossenrobotics.com/products/widowx-ai) · [Trossen specifications](https://docs.trossenrobotics.com/trossen_arm/main/specifications/wxai.html)

## Verification

We measured 270 visible article tables at each phone width. The count requiring horizontal scrolling in the default view fell from 18 to 8 at 390 pixels, and from 77 to 67 at 320 pixels. The page itself fit at both widths. The largest remaining 390-pixel case was the Gemini Robotics 2 results table in the whole-body control article. Readers can scroll it horizontally. The closed full-size policy matrix is excluded from these counts.

The ten changed tables were exercised in Chromium and Firefox at 320, 390, 768 and 1280 pixels. The checks include keyboard selection with scripts disabled, reduced motion, sorting while its active column is hidden, resetting, printing all columns and following source links. The market audit checked all three ten-hour order totals, the cited five-model report and the operator’s retained episode count.

Taste 2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246`, the existing-site review and Minimalist UI guided the layout. We reviewed desktop and phone screenshots of all ten tables and the revised market section. The source lint passed. The browser inspector still flags the wiki’s shared typography, small labels, thin rules, outlined figures and illustration coverage. We removed legacy monospace and boxed table styles from the changed comparisons. These checks do not measure what a first-time reader understood. [Final phone view](2026-12-06-comparison-phone.jpg) · [Final desktop view](2026-12-06-comparison-desktop.jpg)

The corpus review compared all 2,485 pairs of articles. It found no repeated sentences or shared passages above its text-matching thresholds. All 52 numerical checks matched their sources. The source watch covered 145 public repositories and screened 840 recent arXiv robotics entries. The HTTP checker still received 403 from A3’s standards store. A3’s public announcement independently identifies the revised industrial robot standard. The previously withdrawn calibration preprint remains outside the published articles. [A3 announcement](https://www.automate.org/robotics/industry-insights/ansi-a3-publish-revised-r15-06-industrial-robot-safety-standard)

To repeat the edits’ checks, build with `npm run vercel-build`, run `npx playwright test tests/e2e/article-comparison-fields.spec.ts tests/e2e/table-citations.spec.ts tests/e2e/teleop-supervision.spec.ts tests/e2e/world-model-comparisons.spec.ts` and run `npm run review:corpus -- --live --out-dir <review-directory>`. For the figure and self-check inventory, run `node scripts/review-figures.mjs <review-directory> 390` and repeat at 1280.
