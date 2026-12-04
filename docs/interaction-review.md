# Robot Wiki editorial review

## 4 December 2026

The published wiki had 60 articles. The latest successful production deployment I could verify was 24 November at 02:05 UTC, from `3a543a60b5c5d0f3739117f22dbe561670521abe`. Its latest dated robotics overview was 20 November. This pass used a fresh checkout of that revision, compared it with the published reading paths and tested the revised static export. The changes below are local to the editorial branch. [Published site](https://robot-wiki.com/) · [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Deployment record](https://github.com/josefchen/robot-wiki/deployments)

The most consequential failure was in the trial-count experiment. Its timer could replace the reader's sample in the middle of interpreting it. A second failure was factual. The arm lesson singled out the base motor when the gravitational load it asked about is on the shoulder lift. The corrected experiment holds its state, labels the two simulated success probabilities and explains its 95% intervals. The arm lesson lets the reader find the shoulder, make a prediction and see the load on that joint. [Published experiment](https://robot-wiki.com/data-hardware/evaluation-crisis/) · [Published arm lesson](https://robot-wiki.com/how-robots-work/#arm) · [LeRobot SO-101 documentation](https://huggingface.co/docs/lerobot/en/so101)

### What was reviewed

| Population | Evidence and reader task |
| --- | --- |
| 134 framed placements and 128 distinct IDs in production. 133 placements and 127 IDs on the editorial branch | All 64 original routes with a framed figure or a prediction/self-check were exercised at 1280 and 390 CSS pixels. For each ID the ledger names a question, an experiment or comparison, its limits and all reading paths. It includes static charts, authored animations, seven step-through motion scenes, the captioned Kalman clip and all twelve guided 3D lessons. The instruction-following, transfer, task-scoring, digital twin and training-data articles each add a self-check. The teleoperation article also asks which requests reached the operator. The active-perception article adds a question about disturbance during retrieval. The lighting article asks how to test a blinking lamp. The editorial branch has 71 such routes. A fixed-speed worked example replaces the second drone animation at its original address. [Figure-by-figure review](reviews/2026-12-04-figures.md) |
| 25 in-article questions, 75 options on the editorial branch | Selected each option by keyboard at 320, 390 and 1280 pixels. Checked the individual feedback, ability to change answers, evidence links and script-free comparison. The published inventory had 17 questions and 51 options. With the 37 choices inside guided lessons, the local answer ledger covers 112 options. [Answer-by-answer evidence and limits](reviews/2026-12-04-reader-questions.tsv) |
| 12 guided 3D lessons | At each width, started all twelve, visited all 57 steps, selected all 37 prediction options and inspected the 23 selectable part entries. Exercised available slider endpoints, viewpoint and reset controls. Checked the initial still, loading state, fallback text and the running WebGL version. A model photograph or rendering alone cannot establish actuator torque, hand configuration or dynamic balance. |
| 364 distinct credited stills | The export contained 144 credited image placements on articles and 364 on Credits, or 508 placements in all. Of the 364 assets, 68 are catalogued as photographs, 62 as paper figures and 234 as official marks. The new paper figure contains paired photographs from robot cameras. Each ledger entry identifies its uses, caption, alt text and credit. Marks identify organizations. Photographs identify a setup. Paper illustrations inherit the study's conditions. This records attribution availability and use, without independently clearing every license or remeasuring every paper plot. [Still-image ledger](reviews/2026-12-04-stills.tsv) |
| 3,206 bibliography entries across 67 local articles | Matched every displayed URL to its source link and its registry record. Opened and closed all 1,205 expandable bylines with the keyboard, with scripting enabled and disabled. The ledger identifies the entries by article and citation ID. [Bibliography ledger](reviews/2026-12-04-bibliographies.tsv) |

On the 67-article export the browser exercised all 71 routes with figures or article questions at 390 and 1280 CSS pixels under reduced motion. At each width it saved 133 figure screenshots, visited 481 figure controls, operated 480 and recorded 566 readings. Every choice in all 25 article questions returned feedback. The visual review covered the 127 distinct figure IDs at each width. The episode-time slider was disabled in the execution view. Returning to “The attempt” enabled it, and Home and End selected 0 and 40 seconds on both desktop and phone. The policy-timeline sweep restores all records between filters so that each of its 25 named controls gets a turn. In the separate filtered walkthrough, each of the 18 model cards was selected in both applicable views. The pendulum angle depends on when the reader presses the control. The 3D viewers, native media and direct manipulation have their own checks. [Control readings and 3D steps](reviews/2026-12-04-controls.tsv) · [Time-slider checks](reviews/2026-12-04-espresso.md#reading-and-visual-checks) · [Policy selections and sources](reviews/2026-12-04-policy-access.tsv)

With motion enabled in the first sweep, 44 named play, run or step actions changed the drawing, playback time or visible reading. The RRT single-step button lives in the adjustment fold. Opening it and pressing Enter advanced its counter from 0 to 1. We have no observed first-time learner-comprehension results for this pass.

### Other ways readers interact

| Reading path | Purpose and behavior exercised |
| --- | --- |
| Home, sidebar, contents and breadcrumbs | Find an article and return to the passage. Open and collapse a topic, enter its module, open the phone drawer, navigate and dismiss with Escape. Check keyboard focus and active route. |
| Article heading, citation and glossary links | Copy a section address, expand a long author list and follow its reference. At phone width, a numbered citation first opens an inline note. Keyboard focus reveals a term's definition and its link opens the matching glossary entry. Method folds expose quantities and assumptions. |
| Teleoperation rig comparison | Read each of four dimensions across four rigs. The notes open with native keyboard or touch controls, including before and without scripting. With scripting, sort five headings in both directions and reset to price order. [Study and control readings](reviews/2026-12-04-fleet-supervision.md) |
| Search and directories | Search from the shell. Check idle, loading where applicable, matching, mixed and empty results, type filters, exact paper IDs and direct links to a passage, company, funding row, method or dataset. Compose and clear directory filters and exercise sort directions. |
| Map and company sheet | Filter by name, segment and status, check empty sets, switch map views, open a company and follow its source. Enter, Escape, browser Back and the phone sheet all matter because the selected company has a shareable URL. Funding axes exclude unknown amounts. |
| Manufacturer models | Load the SO-101 and Unitree G1, orbit, zoom and reset. Check a failed asset request followed by a successful retry and a browser without WebGL. The viewer gives a static explanation while loading. |
| SO-101 playground | Move all six joint controls to their limits, reset, try a reachable and unreachable target, record and replay keyframes, and export and import a trajectory. Check invalid input and the missing-mesh fallback. The displayed joint space and reach belong to this model. |
| Direct drawing and video | Drag the pantograph stylus, camera instrument, grasp contact and twin-arm handle. Compare the changed reading with the offered control or example stroke. A 15 mm pointer or touch stroke at 3 to 1 produced 5 mm at the tip. The published 16-second Kalman clip played, paused and exposed four English caption cues. Focus reached the native timeline. Six right-arrow presses advanced it by 0.96 seconds and a mouse click or tap sought to about 10 seconds. |
| Reader motion preference | Check both preference values. Replay the examples with motion enabled, then check a static result and useful controls with motion reduced. Changing to reduced motion during a replay should stop it. |

### Where the lessons changed

- Removed idle timers from trial count, the free-floating arm, gear ratio, teacher–student training, the friction transfer bench, the terrain curriculum and replay reuse. The reader decides when to repeat or change the experiment. A gear-ratio run now reports the model's load limit even when animation is suppressed.
- Eleven drawings exposed a replay control with no visible motion under the reduced-motion preference. Each now says what to compare in its still. The queue shows the age of the sample being processed. The grasp lab separates its eight sampled planar disturbances from a force-closure result. The other nine are action conditioning, compounding error, execution modes, flow matching, latency comparison, linearization, perception delay, receding-horizon control and time offset.
- Twenty distinct drawings used a long description as their accessible name across 21 placements. Each now has a short name, and its detailed geometry and live reading follow in its accessible description. The method or data table remains associated with the same drawing.
- The arm explains shoulder lift and base yaw separately. The live readout identifies its percentages as modeled holding torque for the empty arm, relative to the 1.9 N·m stall torque. The humanoid differentiates the standard 23-joint configuration and the optional EDU hardware. The remaining guided edits distinguish sensor noise from tilt, static support from recovery while moving, upward thrust from weight, grasp force from friction, and a scripted demonstration or model from hardware evidence. Removed the decorative loading pulses from the manufacturer model viewer and the arm playground. Both retain a text status. On a phone, returning to the arm after changing its reach could briefly put the torque labels on top of each other at the stage origin. New labels now wait for their first projected position before they appear. [Unitree G1 specification](https://www.unitree.com/g1/) · [LeRobot SO-101](https://huggingface.co/docs/lerobot/en/so101)
- Hand–eye calibration calls for rotations about different axes. A growing number of redundant poses cannot stand in for them. The ROS queue now names which buffered sample goes next. The surgery chart names its selected systems and tissue setting. The driving chart dates the 2013 US benchmark and states the zero-fatality assumption behind the 275-million-mile example. [OpenCV hand–eye calibration](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html) · [RAND mileage study](https://www.rand.org/pubs/research_reports/RR1478.html)

### Sources that changed an article

| Date and source | What a reader can now explain |
| --- | --- |
| 1 December, RoboDojo technical report | An egg resting on a rim could earn placement credit. With repaired physics and assets held fixed, changing the scoring rules moved the 12 leaderboard models’ mean from 23.75 to 23.61 points. The rise from 27.12 to 27.91 across all 13 solutions includes simulator repairs. [RoboDojo evaluation revision](https://robodojo-benchmark.com/report/simulation-lessons) |
| 18 November, Song and colleagues | Across three simulated benchmarks, the authors confirmed 61 scoring defects in 49 tasks. Forty accepted incomplete work and 21 rejected valid work. The evaluation article identifies what was counted and avoids inferring an error rate for all episodes. [Authors' preprint](https://arxiv.org/abs/2611.25179) |
| 2 December, Lu and colleagues | The reported maximum for EMR was 1.4 mm of floor penetration on three motion datasets and the G1 and H2 models. A metric counting crossings deeper than 10 mm can read zero. The retargeting article explains how to inspect that threshold and why the measurement cannot establish balance on hardware. [EMR preprint](https://arxiv.org/abs/2612.03948) · [Results and appendix D](https://arxiv.org/html/2612.03948v1#A4.SS1) |
| 2 December, Runway | Praxis-1 DROID completed 555 of 1,200 simulated episodes. The separate physical Franka study counted 88 successes in 100 attempts across ten tasks. Readers can find the tested checkpoint and its robot-specific output layers in the model card. [Technical report](https://arxiv.org/abs/2612.04352) · [DROID model card](https://huggingface.co/runwayml/praxis-1-droid) |

The first editorial update to the robotics overview included evidence through 3 December, including a study that measures how much warning a failure monitor gives and a physical test of requested handovers. Each trajectory, funding figure and deployment retains the date of its own source. That stage revised 26 existing articles and added a guide to testing instruction following. The later news pass below brings the overview through 4 December. [Monitor timing and its denominator](reviews/2026-12-04-trial-intervals.md) · [Paired requests and the handover table](reviews/2026-12-04-instruction-following.md)

### Reproduce the pass

Use the Node version and locked dependencies in the repository. The static export must exist before running the browser inventory.

```sh
git rev-parse HEAD
npm ci
npm run refresh
npm run vercel-build
npm run typecheck
npm run lint
npm test -- --maxWorkers=3
node scripts/review-figures.mjs ../interaction-audit-evidence-dec04/release-figures 1280
node scripts/review-figures.mjs ../interaction-audit-evidence-dec04/release-figures 390
npx playwright test tests/e2e/reader-controlled-figures.spec.ts
npx playwright test tests/e2e/policy-access.spec.ts
npx playwright test tests/e2e/how-robots-work.spec.ts tests/e2e/how-robots-work-robustness.spec.ts
node scripts/check-explainer-labels.ts --out out --widths 1280,390 --record ../interaction-audit-evidence-dec04/explainer-labels.json
```

Each route JSON lists the export digest, placements, control values, labels and quiz answers. Each placement also has a real-browser screenshot. Supply a route substring as the third argument to repeat one article. To resume an interrupted sweep, pass an empty route substring and `--resume`. The command skips a saved route only when its digest matches and its checks and screenshots are present.

The initial unit and component suite passed 6,861 tests and skipped one. The build checked the rendered prose, chart descriptions, citation integrity, page metadata, links and all 134 figure placements. The required refresh also picked up reading-time and sharing-card changes from the November upstream edits. All 60 articles met the source floor, with a minimum of 35 distinct cited sources. The guided 3D browser suite passed 27 cases. A separate layout check visited 228 settled states across all twelve lessons at both widths. None of the 384 measured labels or stage overlays overlapped or clipped. The reader-control and follow-up navigation and playground browser run passed 26. A 127-case sweep of site accessibility, chart descriptions and navigation history passed 125 on the first run. Follow-up checks passed for the corrected font probe, short accessible names, computed descriptions, named quantities and the initial mobile label position. Software Chromium supplied the desktop, touch, keyboard and motion-preference tests. These results do not measure hardware performance or describe a screen-reader listening session.

Visual review used Josef's `design-taste-frontend` v2.0.0 and `redesign-existing-projects` at upstream commit `f624f37a8c650b9cc550253104925efe4c8de246`. I compared real desktop and phone images with the wiki's paper-and-ink figure system, including before and after changes to the grasp headline, calibration readout and still alternatives. The source lint reported 57 failures and seven warnings across the changed components. The browser inspector also ran. The inspector's direct browser connection stalled on this machine. The pinned inspector completed through Playwright Chromium using the same audit rules. I inspected five reading paths with that tool. Its evaluation-article report has seven failures and seven warnings. The four other reports cover the 3D lesson hub, the robot learning stack, motion retargeting and the robotics overview. Several flag existing choices such as rules, tabular numerals and an article without video. The reading-size and line-length findings warrant attention in their own right. There was no horizontal page overflow in either inspected viewport.

The local evidence directory is the sibling `interaction-audit-evidence-dec04/`. It contains `release-figures/{1280,390}/`, paired overview sheets in `sheets/`, the inspector's fold and scroll captures and `taste-final/report.json`, `taste-lint.txt`, and the per-step and shared-control browser records, and the 3D label measurements in `explainer-labels.json`. The three ledgers in this repository preserve the editorial decisions independently of that directory.

### Follow-up on confidence intervals and failure counts, 4 December

The trial board now gives both interval endpoints, the observed rates and the pass counts in a table. Selecting 300 trials after Reset shows how individual intervals can overlap while a direct comparison favors one policy. The follow-up also corrects ArmnetBench’s failure denominator and adds primary evidence through 3 December on how early a monitor raises an alarm. The record includes the exact inputs and methods, desktop and phone checks, native screen-reader results and open comprehension questions. [Follow-up record](reviews/2026-12-04-trial-intervals.md)

### Follow-up on centered pulls and torque, 4 December

The grasp lesson now lets readers place fingers that balance all eight centered pulls on a square and supply zero torque at that pose. An independent force-balance calculation agreed with the figure on 8,060 pull and twist cases. A native screen-reader session exposed a missing spoken result on the friction slider. The follow-up records the correction, the mechanics and the limits of the cited simulation. [Grasp review and reproduction steps](reviews/2026-12-04-grasp-closure.md)

### Follow-up on scoring rules and driving exposure, 4 December

The previous draft used the result of changing both simulator and scorer to explain the effect of changing the scorer alone. Recalculating RoboDojo’s published rows gave opposite signs for WallX in the two comparisons. A three-row table lets readers reproduce the difference and follow a versioned task rule from the article. The driving article now uses a November recall to show why the number of potentially affected systems and the number of encounters with a hazard answer different questions. [Source data, reproduction and browser checks](reviews/2026-12-04-scorer-and-exposure.md)

### Follow-up on chart reading and camera timing, 4 December

The chart-table follow-up covered all 54 tables on 35 reading paths at three widths. At 390 pixels, the number requiring horizontal scroll fell from 53 to 16. All 306 rows kept their name visible with their final value after panning. The calibration bench now preserves earlier hand positions when the reader changes speed. The world-model timing comparison gives the measurement notes the width of the reading column. [Evidence, source checks and screenshots](reviews/2026-12-04-chart-reading.md) · [Before and after by placement](reviews/2026-12-04-chart-tables.tsv)

### Follow-up on action words and chart state, 4 December

The public token rack hid enough precision to change the predicted word in 10 of its 112 settings. All 112 can now be reproduced from the visible command. The VLA and action-chunking articles explain three different things a partial token sequence can specify. The world-model console now distinguishes a weak response from an identical future. The review also covers all 33 state disclosures, including the fixed reference diagrams, with desktop, phone and keyboard readings. [Sources, controls and reproduction](reviews/2026-12-04-state-reading.md) · [State-list ledger](reviews/2026-12-04-state-readings.tsv)

### Follow-up on the evidence behind predictions, 4 December

Nine articles now state the conditions that support their answers. The worked block example shows why identical predictions can be right, and why two predictions the correct distance apart can still send a planner the wrong way. Three guided lessons ask readers to identify an occupied cell, predict a branch around a shelf or spot a balance point crossing the support edge. Article feedback is next to the selected choice. Guided choices pass focus to the explanation when their buttons close. [Review, source checks and reading paths](reviews/2026-12-04-reader-questions.md)

### Follow-up on moving the objects in three guided lessons, 4 December

The cup, shelf and leader hand now have two position controls each. Readers can test a new cup angle, move the shelf across a planned route or put the teleoperated block on its mark using the keyboard. The cup lesson shows its actual forward samples. A recorded sample now requires elapsed simulation time, including when reduced motion is on. [Measurements, sources and reproduction](reviews/2026-12-04-object-position.md)

### Follow-up on instruction following and source bylines, 4 December

Two robots can each pick the right cup twice in four attempts while responding quite differently to a changed instruction. The new manipulation article gives readers the four picks, then lets them apply the same question to published simulation results and to a physical handover. Following the first citation also exposed a broken script-free author button shared by all article bibliographies. The new disclosure lets a reader see the remaining names with Enter or a tap. [Evidence, reading paths and screenshots](reviews/2026-12-04-instruction-following.md)

### Follow-up on where each lesson leads and what a rover can know, 4 December

The twelve guided lessons now lead to the passages that explain their models. The written versions include the same questions and answers, reachable from the guide and each figure’s method. The rover’s third landmark sighting reduces the area of its uncertainty ellipse to 67% of its previous value while the position error grows from 5.0 to 5.5 cm. Readers can reproduce that example with Look or read the numbers. [Guided reading review](reviews/2026-12-04-guided-reading.md) · [All twelve questions and destinations](reviews/2026-12-04-guided-reading.tsv)

### Follow-up on flight recordings and written motion lessons, 4 December

The state-estimation article now follows its stationary rover with 18 recorded flights. Readers can check how often the aircraft was inside the filter’s 95% region and see that widening a region leaves the estimate in place. The simulated rail reports its actual miss. All seven step-through scenes offer their full sequence before scripts load, with matching captions during playback. [Flight results, sources and reproduction](reviews/2026-12-04-flight-coverage.md)

### Follow-up on the load a pinch can lift, 4 December

The published 3D gripper called a level pinch on ice a success without asking how much the block weighed. The revised trial lets a reader vary the squeeze on a 2 N block. On plastic, a 12° tilt puts the contact line inside both friction cones, but the lower finger needs 2.32 N of upward friction and can supply only 1.50 N. All 2,673 available settings agree with a separate force-and-torque solver. The article also follows a real gripper as its operators relax the jaws until produce slips. [Worked lifts, hardware evidence and reading paths](reviews/2026-12-04-pinch-load.md)

### Follow-up on obstacle detection and shared heading links, 4 December

The public drone figure reproduced one of the paper’s four event-camera limits. The local figure reproduces all four and says how far the aircraft travels forward before the report. The second animation repeated an encounter that always succeeded. At the same address, a fixed-speed example now shows how 84 ms to spare becomes a 46 ms shortfall. The article distinguishes pixel measurements, an onboard hardware experiment and a 27 November simulation paper. The shared heading control now offers a selectable address if clipboard access fails. [Published observations, source table and browser checks](reviews/2026-12-04-obstacle-delay.md)

### Follow-up on a bad espresso grip, 4 December

On both public viewports, pressing Play with reduced motion enabled held the espresso episode at the same finished picture. The revised figure lets the reader compare the crooked grip at 12 s with the failed lock at 32 s by keyboard. The axis names the invented score. The article gives a way to test whether straightening the grip fixes the insertion. [Primary evidence, reading paths and screenshots](reviews/2026-12-04-espresso.md)

### Follow-up on downloadable robot policies, 4 December

The published download filter kept Helix selected. Its card left downloads unverified. Two articles also disagreed about π0.6. The revised timelines agree, keep the selected policy inside the filter and give script-free readers the evidence behind each row. Runway's 2 December report identifies the DROID checkpoint in 555 successful simulated episodes out of 1,200. The article gives the separate counts from the physical Franka arm and explains what the Base checkpoint needs before it can control that arm. [Primary sources, release dates and browser tests](reviews/2026-12-04-policy-access.md)

### News discovery and transfer, 4 December

At the 17:39 UTC cutoff the editorial branch had 62 articles, including two added since the published revision, and revisions to 31 existing articles. Its news overview included twelve additional developments, and distinguished five repeated measures from five comparisons across reports. The new guide asks readers to count the example shown to the robot separately from the ten attempts that test it. The search covered the complete five-day arXiv Robotics title list plus Context.dev, original X posts and startup releases. The dated record preserves the candidates, evidence and six questions worth a further article. [News findings and article leads](reviews/2026-12-04-news-discovery.md)

### Scoring task progress and checking sources, 4 December

The 63rd article shows why the unfinished packing run delivered three of four objects and why equally valid whiteboard score sheets leave individual runs unknown. The overview adds the CrossWAM hardware study, SageVLA-A2 simulation and AV&R–INTEC announcement. All 60 article answers were checked with and without scripting. Selecting an answer with an evidence link makes that link the next tab stop. [Results, source window and reading paths](reviews/2026-12-04-task-progress.md)

### Predicting force and branch motion, 4 December

The 64th article checks what an apple-picking simulator predicted on a real rig. Fitting the simulator improved force prediction. The researchers found similar errors in junction displacement. The news row leads to the measured comparison, and the worked question sends readers back to the appropriate evidence. The new export adds one question to 153 previously tested figures and questions whose rendered subtrees matched the preceding export. A public X post led to Sydekick’s calibration of a real cable. The guide and overview distinguish its 36 simulated bottle cells from its physical insertion footage. The news search ran through 19:22 UTC. [Measurements, sources and browser evidence](reviews/2026-12-04-digital-twin.md)

### Contact predictions, one demonstration and a simulated replay, 4 December

A source demonstration helped a robot learn USB insertion after practicing on the connector. A startup counted intact egg pickups. Its film shows one egg slipping free and rolling away uncracked. DexFaith checked whether a simulated object followed the object that the camera filmed. Each example now leads to the physical trial count, video timestamp or reconstructed path that defines success. The hand comparison and the slip scene have new readings, and stepping back from the poster now moves the timeline with the drawing in all six players. News intake through 20:08:33 UTC includes FOFO’s 20:00 announcement of a firm $1 million robot-data order. [Article changes, evidence and interaction checks](reviews/2026-12-04-contact-feedback.md)

### Which simulated demonstrations help a real arm stack a cube?

The fifth new guide follows 64 physical replays into the choice of 600 training examples, then compares five trained policies on the real arm. In a separate study found through a researcher’s X post, a robot carried a box seven times in 20 simulated attempts. The news overview links to each experiment. On a phone, the original cube photograph now shows the two starting positions together, with their different outcomes immediately below. The world-model track also has a reduced-motion control that holds each prediction for inspection. The drawing, text description and table now report the same step. The source window closes at 20:29:24 UTC. [Primary sources, reading checks and follow-up questions](reviews/2026-12-04-selecting-demonstrations.md)

### Which robots reached an operator?

The December fleet study gave 24 people a physical input device to supervise simulated arms. At nine arms, 15.6% of recorded needs reached a person. The wait estimate includes only that group. The worked comparison also explains what a buyer would need to check Lute’s account of remote support. The rig notes now separate ALOHA’s 50 Hz demonstration recording from Trossen’s 500 Hz controller, and can be opened before scripts load. The UMI comparison names the arm and the two joint-limit failures in its 20 cross-robot cup trials. The source window closes at 21:32:43 UTC. [Fleet evidence, founder’s post and interaction review](reviews/2026-12-04-fleet-supervision.md)

### What moved while the gripper pulled the target out?

The sixth new article uses two photographs from a physical can-retrieval trial and three measured ways out of a crowded shelf. A separate real-to-sim study in the training-data guide shows which handover gains came from lighting changes. The news overview has 43 dated developments. The latest intake ends at 22:31:57 UTC on 4 December. [Source checks, experimental limits and reading tests](reviews/2026-12-04-active-perception.md)

With page scripts disabled, 392 controls stayed available across 81 figure placements even though they could not update a reading. The shared controls now wait for the drawing to respond. Native methods and source links stay available. The camera lesson gives an explicit two-distance comparison and all seven thesis entries expose their supporting and contrary evidence. [Placement ledger](reviews/2026-12-04-static-controls.tsv)

### What changed between the light meter, the camera and the completed task?

The seventh article added to the editorial branch compares measurements from two cameras on one arm with physical trials under a fixed spotlight. Six dated entries take readers from the news to the underlying experiments or operations. They cover one demonstrated task expanded into thousands of simulated attempts, learning from failed grasps, two lighting studies, a warehouse pick’s route to its order and a startup that connects robots to building lifts. The script-free question now gives a reason as soon as the reader makes a choice. [News, primary sources and browser record](reviews/2026-12-04-lighting-and-failed-attempts.md) · [Seventh article](../content/classical/lighting-and-robot-vision.mdx)

### Next pass

1. Start at the current production revision, compare the exported route and figure IDs with these ledgers, and repeat the relevant tests for every new or changed placement. Record any new input modality or change to a model's assumptions.
2. Test the dense trial board with first-time readers on a phone. Ask them to predict whether the weaker policy can win, change the sample size and explain overlapping intervals. In the revised grasp lesson, have readers predict the effect of four frictionless midpoint contacts, then explain why the dial can stay at zero with all eight pins raised. Record their own explanations and where they looked.
3. Test the smallest numerical labels and densest charts with low-vision readers. The camera table and token assignment have Orca and 200% zoom baselines. Ask a reader to find Egg Flip's EXPO-FT result, predict the sideways action word and explain what a controller can execute after two words. Record whether they discover the data, horizontal scroll and source notes unaided.
4. Compare any new RoboDojo reruns with the recorded 13 solutions using the same scorer, layouts and set of models. Look for Waymo’s final remedy or measured performance at closed lanes and for a physical tracking study of EMR. Advance the affected claims when their sources supply that evidence. Add an article when a new reader question needs its own reading path.
5. Give first-time readers the cup experiment. Ask them to distinguish a target proven beyond the arm’s length from a target the solver missed. In the teleoperation lesson, ask why recording more samples while the hand rests adds little information about moving the block. Record whether readers can reproduce both examples using their preferred input.
6. Ask first-time readers to score the four cup picks twice, once by individual pick and once by layout. Have them explain how the robot could reach the basket in all 24 conditions while satisfying the full request in only 12. Revisit the hardware example when first-attempt records or a second group's paired trials are available.
7. Give a first-time reader a stationary rover and three new sightings. Ask for a prediction about the cloud and the actual miss, then ask what would happen if the same camera frame were replayed. Record their reasoning using either the model or the written lesson.
8. Give readers the two flight rows before revealing the explanation. Ask which position moved when the region grew, and how they would check a claimed 95% on a different radio layout. Recheck against a second, independently collected set of flights when its posterior covariances and reference timing are available.
9. Give readers the level and 12° plastic grips at the same squeeze. Ask which block will lift and why the lower finger could need more upward force than the block's entire weight. Ask what they would measure before using that squeeze on a real piece of fruit.
10. Profile the humanoid lesson's cold start on a second device. After the hand mesh fix, the humanoid exceeded the 50 ms main-thread budget once in three otherwise identical site-wide runs. [Startup measurements](reviews/2026-12-04-pinch-load.md#hand-lesson-startup)
11. Give readers the two camera delays at a fixed 16 m/s. Ask which encounter runs out of time, which distance is sideways, and whether the cited November study supplies a hardware success rate. [Worked example and evidence](reviews/2026-12-04-obstacle-delay.md)
12. Give a reader the two drops in the espresso score, then ask which one proves what caused the failed lock and what trial would help decide. Check whether the two static moments and the written comparison let them explain the difference.
13. Give readers the GO-1 report and its release history. Ask what they could have done in March and in September. Then ask which Praxis checkpoint they would choose to repeat the simulation and what evidence would predict success on their own arm. Recheck NVIDIA and AgiBot when their promised releases acquire model cards or files.
14. Give readers one demonstration video and ten evaluation attempts. Ask how many shots and how many tests the robot received, then change only the robot arm. Follow up on environmental calibration, partial-credit scoring and real-to-sim fidelity as new tables or hardware records appear. [This week’s sources and six leads](reviews/2026-12-04-news-discovery.md)

15. Ask readers to recover the tenth packing run and two possible whiteboard score sheets. Follow up if either team releases per-attempt scoring or video that resolves the remaining ambiguity. [Experiments and scoring rules](reviews/2026-12-04-task-progress.md)

16. Ask a reader which held-out result matters for predicting where the branch moves. Recheck the apple study for learned-policy trials on living trees. For the Humanoids Summit, look for first-party material identifying which Optimus appeared and what it did. [Evidence to revisit](reviews/2026-12-04-digital-twin.md)

17. Ask a reader which set of trials they would use to choose a cube-stacking policy. Change just the physical starting position and ask what evidence they would gather next. Check for broader hardware trials, public release of the RoboHome furniture collection, and tests of its learned policies in real homes. [Study conditions and open questions](reviews/2026-12-04-selecting-demonstrations.md)

18. Ask a first-time reader which fleet reached a larger share of its needs when the observed wait fell from 22.0 to 21.1 seconds. Look for physical shift records that retain still-waiting cells and the time the operator actually spent providing help. [Fleet study and definitions](reviews/2026-12-04-fleet-supervision.md)

19. Ask a reader to choose a retrieval method from the two hardware columns and explain which experiment could isolate camera selection. Look for an implementation beyond the paper’s pinned README, per-attempt marker tracks, a matched real-data lighting comparison and intervention counts by route and operating hour. [Sources and conditions](reviews/2026-12-04-active-perception.md)

20. Resume the news search at 23:25:41 UTC on 4 December. Look for matched exposure-locked trials, condition-specific steady and blinking lamp measurements, hardware comparisons isolating success-only training, full mug-hanging scores, and observed lift-trip and completed-order logs. Ask a first-time reader to design the blinking-light trial, explain the unit of the SimScale headline and name the event that completes a warehouse order. [Evidence and gaps](reviews/2026-12-04-lighting-and-failed-attempts.md)

## Standing goal

Maintain robot-wiki as a trustworthy field guide that lets a reader predict, test, and explain how robots work. Start each editorial pass from the verified upstream revision and published site. Inventory every shipped animation, figure, and distinct reader interaction, including shared controls and small-screen alternatives. For each, name the question it answers, test the effect of changing each control and its limits, check the model and evidence against the article, and record ambiguity, accessibility barriers, or decorative motion. Fix reproducible teaching and usability failures, using a clear static explanation when motion adds nothing. Check dated claims against current primary sources, distinguish demonstrations from measurements and simulations from hardware, and write or revise articles when new evidence changes the lesson. Leave a dated, reproducible record of coverage, sources, changes, and outstanding work. Verify changes through the actual reading path on desktop, phone, keyboard, and reduced motion. Report what was observed, what shipped, and what remains uncertain. Repeat from the record as evidence and the wiki change.

Start the news search at the last recorded cutoff. Check the complete intervening arXiv Robotics listings, Context.dev news and web results, public posts by researchers and founders on X, paper revisions, release notes, repositories, model cards, and customer or investor announcements. Use both the vocabulary readers know and the researchers’ synonyms for zero-shot, one-shot, cross-robot transfer, real-to-sim and sim-to-real. Search new names, equipment, sensing and deployment methods as they emerge. Follow references outside the robotics listing. Record the window, sources and gaps, merge duplicate reports, and date each finding to the original event. For the strongest leads, inspect the versioned artifact and find the row or hardware observation behind the claim. Write down what the learner would predict, what changed for the robot, the test conditions and what would change the conclusion. Put a new development on the overview, revise the nearest lesson or write a new article when the evidence answers a distinct question. Carry promising unanswered questions and the evidence needed to settle them into the next pass.

For startup claims, seek the customer, investor or release artifact that can confirm the event. Identify whether the number describes a product preview, a purchased service, a pilot or a full operating shift. For a “one-shot” result follow the example from its origin, through any generated training data, to a separately counted physical evaluation. For a real-to-sim result, record which physical observation entered the simulator and which later measurement the model had to predict. A quiet news window is a valid result. Save its cutoff and return to the open question where a reader could learn the most.
