# What a reader can infer from a robot experiment

On 4 December the public robotics overview still ended on 20 November. The latest successful production deployment was `3a543a60b5c5` on 24 November at 02:05 UTC. I compared those pages with the local editorial export starting at `db44d3c98b55`. The source changes in this pass are local commits `7a328315e`, `e829704aa` and `5e11d50a9`. [Public overview](https://robot-wiki.com/now/) · [Deployment history](https://github.com/josefchen/robot-wiki/deployments)

I checked every one of the 51 options in 17 article questions and the 37 options in 12 guided lessons. The ledger preserves the exact choice and feedback, which option the page endorses, and the assumption that makes the answer defensible. Each row describes one choice, regardless of how many screen sizes it was tested at. [Answer ledger, including later additions](2026-12-04-reader-questions.tsv) · [Figure inventory](2026-12-04-figures.md)

## What changed the answer

| Reading path | What the reader had to assume | What the revised lesson lets them check |
| --- | --- | --- |
| Model-based robot learning | A block staying still under three different commands was treated as a failed model. | An out-of-reach gripper leaves the block still in both trials. In the contact example, the measured displacements are −2 and +2 cm. Swapping the two predictions keeps the 4 cm separation and sends the planner the wrong way. The figures in this example are explicitly invented. |
| World-model taxonomy and evaluation | A moving camera was enough to infer a physics engine. Agreement with a reported hardware ranking counted even if the trials could not resolve it. | Predict cup motion under a push and compare it with measurement. When comparing policies, use matched conditions and check that hardware trials distinguish the policies. |
| Calibration, dataset records and actuator simulation | A systematic miss proved the transform was wrong, a versioned record was sufficient by name, and one actuator repair was declared the most data-efficient. | Test a known calibration target at several distances. Save the original clocks and transform for reprocessing. Fit the remaining actuator error after parameter calibration and check it on held-out commands. |
| Behavior cloning and ROS 2 | A long failing rollout identified missing recovery examples. An action client could unilaterally cancel a job. | The revised imitation question supplies the missing off-centre view. Expert corrections pair that view with a recovery move. A ROS client requests cancellation and the server decides whether to accept it. |
| Pendulum control | The text described 9.5 as half a unit below 9.81 and left the direction of the stability threshold ambiguous. | Hold proportional gain at 9.5 and integral gain at zero, then vary damping. At 5 simulated seconds the library gives 50.5° with Kd 3 and 34.3° with Kd 10. Both are 50.4° after 60 seconds. Those values belong to the simulation with its specified payload. |
| Guided mug, path and balance lessons | A point probe established the fastest method for whole-arm collisions. Finite random sampling found every gap without obstacle geometry. A scripted step established that a moving robot had to step. | The probe tests occupied cells along one fingertip path. The planner checks sampled moves against the shelf and boxes and can miss a narrow passage. The balance animation prescribes an 18 cm shift and shows the support edge crossing. Momentum also matters for dynamic recovery. |

The new section in *Model-Based Robot Learning* puts the test next to the question. Gaggar, Berry and Murphey measured different responses to action perturbations in two simulated tasks despite similar ordinary state-prediction errors. WhatIf, posted 25 November, describes a protocol that clones a simulator and its random seed before trying alternative commands. Its experimental-design section supplies a method. Hardware repeats can estimate the spread of outcomes across resets. They cannot replay the unchosen action on the same physical attempt. [Gaggar et al.](https://arxiv.org/html/2611.15048v1) · [Yang et al., experimental design](https://arxiv.org/html/2611.33745v1#S4)

The original Gaussian-splatting work demonstrates novel-view rendering. The Veo study checked eight policy checkpoints across five tasks in more than 1,600 physical evaluations. DAgger’s learner visits states on which an expert supplies labels. ROS 2’s action design assigns the cancellation decision to the server. The public methods for occupancy and tree search also distinguish a collision query from an elapsed-time benchmark. [Gaussian splatting](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) · [Veo evaluation](https://arxiv.org/abs/2512.10675) · [DAgger](https://proceedings.mlr.press/v15/ross11a.html) · [ROS 2 actions](https://design.ros2.org/articles/actions.html) · [OctoMap](https://octomap.github.io/) · [LaValle’s RRT](https://lavalle.pl/rrtpubs.html)

## What a reader can operate

On the published evaluation article, with the prediction at the top of a 390 × 844 viewport, the selected explanation started at y = 1,138 CSS pixels. The experiment sat between the choice and the explanation. In the new export the explanation starts at y = 433 in the same reading position, above both the comparison and the experiment. Radio focus stays on the choice. Another pick replaces the feedback. “Compare the answers” opens all the explanations and names the best answer in text. It also works before JavaScript loads or when the reader skips the question. [Desktop](2026-12-04-question-desktop.jpg) · [Phone](2026-12-04-question-phone.jpg)

Orca previously read several competing explanations when the article disclosure opened. In the 3D mug scene, answering disabled all four buttons, returned DOM focus to the body and allowed Tab to pass straight to the following concept link. The article now announces the explanation for the selected choice. In a guided step, keyboard focus moves to the explanation when the answer buttons close. Revisiting the step lets the reader make another prediction.

| Browser check | Observation |
| --- | --- |
| Chromium, 320, 390 and 1280 CSS pixels | Entered through the topic indexes, selected all 51 options at each width with Space and arrow keys, opened and closed the comparison, and checked all eight explanation links. Each answer label had a target at least 44 pixels high. At 320 pixels, the longest answer needed a short scroll to read its last line. |
| Firefox desktop | Repeated the 17 questions and 51 choices, including focus, answer replacement, comparison and source targets. |
| Scripting disabled, 390 pixels, forced colours | Opened all 17 native disclosures, read all 51 explanations and located each best answer without choosing. A separate delayed-hydration test selected an answer and opened the comparison before scripts resumed, then checked both states survived. |
| Chromium with Orca and native 200% zoom | Heard the selected article explanations, the best-answer wording in the comparison and the mug’s explanation after choosing Dots. At double zoom the document fit the 639 CSS-pixel viewport. |
| Guided lessons at 390 and 1280 with reduced motion | Started all 12, traversed all 57 steps and selected all 37 options at each width. The explanation received focus after all 37 choices. Opened the changed lessons from their ordinary article embeds as well as the guide. |
| Automated accessibility | Scanned the article questions before a pick and with the comparison open on all 15 routes at desktop and phone widths. The 60 scoped axe runs had zero violations or incomplete rules. The scope covered the questions and excluded their separately reviewed figures. |

In two separate phone-width browser sessions, the live pendulum showed 50.5° and 34.8° after approximately 5.2 seconds. Both displayed 50.4° when paused after about a minute. An earlier virtual-clock run gave the default approach speed for both controls, so I repeated the observation with native timers, checked the accessible gain value and kept the real-time readings. The embedded-scene test also waits for the live canvas before selecting a step. The poster already exposes step buttons as a text fallback.

## Reproduction and limits

Build the static export in the editorial worktree. The figure review records individual answer text. For the guided predictions, revisit the same numbered step before choosing the next option. The TSV gives the order and expected explanation for every choice. The per-article browser tests cover the phone, no-script and delayed-script paths. Before the Playwright command, serve the export in a second terminal with `python3 -m http.server 3200 --bind 127.0.0.1 --directory out`.

```sh
npm ci
npm run typecheck
npm run vercel-build
npm run lint
npx vitest run --maxWorkers=4
node scripts/review-figures.mjs /tmp/robot-questions-390 390
node scripts/review-figures.mjs /tmp/robot-questions-1280 1280
node scripts/check-explainer-labels.ts --ids upright,path,mug --widths 1280,390
npx playwright test tests/e2e/article-questions.spec.ts tests/e2e/how-robots-work.spec.ts
```

The production build checked 60 articles, 134 figures and 19,870 internal links across 86 pages. TypeScript and ESLint passed. The full unit and component run passed 6,875 tests in 417 files with one existing skip. Twelve focused browser tests passed against the export, including the changed scenes at desktop and phone widths, the WebGL fallback, reduced motion and focus travel. A separate WebGL check measured labels on 60 settled views across the three revised lessons at both widths. None overlapped or clipped. Firefox and Orca used the same export. The phone checks used browser viewports, with touch enabled for the guided walkthroughs.

The visual review used Taste and Redesign 2.0.0, pinned at `f624f37a8c650b9cc550253104925efe4c8de246`. I inspected the actual first-screen and scrolled screenshots at 1280 and 390 pixels. The first version put the article explanation below a full phone screen of experiment, identified the best option by type weight and colour alone, and repeated the balance question in the scene narration. The final rendering puts one explanation in reach, labels the best answer in text, and states the 18 cm starting condition once.

The shared article-question component passed the Taste source lint. The wider source lint still flags six uses of shadows in the 3D renderer and two existing prose phrases. The public-page inspector still flags small reference and interface text, article framing and long lines, among other site-wide findings. The local reports are in `../interaction-audit-evidence-dec04/reader-questions/` under `taste-model/`, `taste-eval/`, `taste-how/` and `taste-final-upright/`. The same directory holds the Chromium and Firefox choice records, Orca transcript, real-time pendulum readings and both guided walkthroughs.

No learner study accompanied this pass. A useful comprehension test would ask readers to explain the out-of-reach case and then detect a model that reverses left and right. The subsequent spatial-control review tested arbitrary placement of the cup, shelf and leader hand. The answer ledger incorporates its measured bound for the far cup. The grasp scene also offers a labelled Tilt slider. [Spatial-control review](2026-12-04-object-position.md)
