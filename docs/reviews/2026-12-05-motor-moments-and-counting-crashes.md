# What moved and which crashes counted

The previous whole-wiki sweep flagged two long figure descriptions. Reading them against the drawings exposed two different problems. The motor bench displayed invented angular errors next to a real robot’s walking result. The driving chart called for “perfect driving” when each row only required zero events of one kind. The starting editorial revision was `000b8a3c8`. The public site was on `3a543a60b` with 60 articles and 14 developments. This editorial edition has 71 articles and 92 developments. The weekly comparison covers all 2,485 pairs of articles.

## Two cranks at the same instant

The old Play control said “Running” with reduced motion enabled. The recorder trace and readout stayed fixed. The bench now offers three instants. Pick one, change the right motor, and compare both cranks without having to pause a moving trace.

| Moment | Left reference | Right instant motor | Right spring model |
| --- | ---: | ---: | ---: |
| The command arrives | 0% | 100% | 0% |
| The left crank reaches its peak | 121% | 100% | 120% |
| Both have settled, to the nearest percent | 100% | 100% | 100% |

At the peak, the phone showed 121% on the left and 100% on the right. A final wording change makes 100% the reference angle for both cranks. The readout gives their positions at the selected moment. These are computed angles in the illustration. The paper used three samples of joint position error and speed to predict torque. On physical data collected with the locomotion policies, the errors were 5.74 newton-meters for the ideal model and 0.966 for the learned network. The physical walking trials are a separate result. [Hwangbo and colleagues, page 9](https://arxiv.org/pdf/1901.08652#page=9)

The review looked for the same playback problem outside the flagged lesson. Starting from the previous 390-pixel census, it exercised 21 other distinct visible action controls with names such as Play, Run, Push and Replay. Seven replays offered the picture readers already had. In those seven figures, reduced-motion readers can select a different robot, probability, search region, data split, action frame or communication mode. The hierarchical controller also exposes its time slider. Switching motion preference during playback stops the replay. A video whose clock advanced and a training-round button that changed its results retained their behavior.

[Motor bench on a phone](./2026-12-05-actuator-moments-phone.jpg) · [Motor bench on desktop](./2026-12-05-actuator-moments-desktop.jpg)

## Two fleets with zero deaths

RAND’s calculation gives a one-sided 95% upper limit of 3.00 deaths per 100 million miles after 100 million miles without a death. At 275 million miles, the limit reaches 1.09, the paper’s 2013 US benchmark. The model assumes independent miles with a common event probability. A nonfatal crash can occur during the deaths test. Both the visible comparison and the written alternative now explain what the zero refers to. [RAND study and assumptions](https://www.rand.org/pubs/research_reports/RR1478.html)

Waymo’s June 2026 download illustrates a different calculation. CSV 1 gives 271.329 million rider-only miles for the comparison areas. CSV 2 contains 184 surface-street crash rows with a reported injury. Excluding an Orange County, Florida record outside the comparison areas leaves **183**. Two eligible rows share SGO report ID 30270-13817 and have different flags for airbag deployment in the Waymo vehicle. Counting distinct report IDs gives 182. CSV 3 confirms 183 crash rows and gives the adjusted human benchmark of 3.774 per million miles. The comparison uses surface streets and gives a reduction of 82.1% before rounding. [Waymo data and methodology](https://waymo.com/safety/impact/#downloads)

[Driving chart on a phone](./2026-12-05-mileage-bound-phone.jpg) · [Driving chart on desktop](./2026-12-05-mileage-bound-desktop.jpg)

## Developments added to existing lessons

**Support2Sim.** From one photograph, which objects actually hold up a spoon? In the 16-scene ablation, initial poses realized 72 of 129 intended supports after ten simulated seconds. Positioning objects against their inferred supports raised the count to 116. The full method reached 123. The authors’ site provides interactive scenes. The paper leaves physical transfer for future work. [Table 2](https://arxiv.org/html/2611.32727v1#S4.T2) · [Project scenes](https://support2sim.github.io/#scenes)

**Ego2Real.** Whose hands supplied the contact signal? A person wore tactile gloves during the demonstrations. The physical robot completed 2 of 15 bottle handovers with uncorrected references and 12 of 15 with tactile correction. Box rotations went from 0 of 15 to 15 of 15. Both papers were submitted on 24 November. Each now has one worked explanation and a link from the news archive. [Ego2Real physical trials](https://arxiv.org/html/2611.32101v1#S4.T2)

**MuJoCo, 5 December at 16:05 UTC.** The repository watch found a new compiler warning for tendon inertia spanning multiple branches. Its regression test expects the model to compile with a warning. Cross-branch inertial coupling remains unmodeled. In the same commit a zero-length segment received a numerical fix, while an unsupported curved routing with actuator armature received a clearer error message. Version 4.1.0 was released on 1 December. The RLinf watch also found an extension to its advantage-computation hooks. That change supplies an interface and no measured robot improvement. [MuJoCo change and tests](https://github.com/google-deepmind/mujoco/commit/d6f805fc5ccf3e72d9bb90d71b4742fd921f86d0) · [RLinf change](https://github.com/RLinf/RLinf/commit/db0a529cefa2e2423d9f08adc0f52751750a02c2)

At 16:52 UTC the repository watch picked up Isaac Lab’s corrected RLinf setup instructions. The change touches seven documentation files. It gives maintainers a launch procedure to use when reproducing a result and supplies no new task score. [Isaac Lab documentation change](https://github.com/isaac-sim/IsaacLab/commit/737fa9de965d394c6a167d3e4312a9ce7dcc2e9a)

The workstation’s Monday 07:15 UTC review now repeats these two table checks and the three-file Waymo calculation. Changing the printed counts to 999 caused each check to flag the article. Four earlier source fetches briefly failed. After one retry, all 24 calculations matched, including a deliberately interrupted OpenCaP download. The A3 store returned 403 to the automated identity check. Its official store page and the association’s publication notice identified the standard independently. [A3 publication notice](https://www.automate.org/robotics/standards/robot-standard-r15-06-2025-available-purchase) Context.dev returned 343 records from 15:08 through 16:24 UTC on 5 December, representing 249 distinct URLs. A December market forecast repackaged earlier surgical-system news. Searches of public X indexing supplied no additional primary evidence in this window. The two research entries came from the authors’ dated papers.

The open-project guide distinguishes the ORCA 2.1 Base and Touch hands, links the mechanical and simulator licences, and identifies the proprietary tactile components. Three projects use variants of the RoboJev name. Josef Chen’s video judge accepted a failed ring insertion, and its episode file links both camera views. Steerix scores text descriptions of physical situations. The lykycy123 experiments use TypeSafe Jev with a simulated Franka arm. [ORCA files and worked RoboJev example](../../content/data-hardware/open-source-robotics.mdx)

The phone view exposed a repetition that exact sentence matching missed. The MuJoCo row said the coupling was omitted, then said it remained unmodeled. The shorter row gives the result once and dates its release status. Reading the archived one-shot and cross-robot rows showed why some repetition earns its place. On the Dobot story, 62% uses the target arm’s trials as its denominator. The reported 84% uses the source arm’s successes. The weekly report now groups all three fields of every news item, including the source link. It selects the last seven days and rotates seven entries through the full archive. Once the retrieval study moved into the archive, its browser test tried to find the summary through a hidden link. The corrected test opens the visible archive summary first, then follows the study with Enter. All seven active-perception tests passed, including the scripted and plain HTML reading paths.

A remaining 53-word text alternative in Surgical Robotics puts three experiments, their specimens, and the operator’s role into one sentence. Read it alongside the figure’s existing comparison table before shortening it. Preserve how much of each decision the operator made. The corpus report also pairs Generalist Policies with the policy comparison matrix because they cite much of the same evidence. Compare the questions each article answers before combining material.

## Reproduce the review

Run `npm run vercel-build` and `npm run review:corpus -- --live`. The latter compares every article pair, checks rendered figures and tables, selects primary sources for review and records new repository revisions. Run `node scripts/review-figures.mjs /tmp/robot-wiki-390 390` and repeat at 1280 pixels to exercise the exported figures and quizzes. The seven mid-replay preference changes have browser regressions in `tests/e2e/reader-controlled-figures.spec.ts`.

The Taste frontend and existing-project skills were version 2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246`. Lint found no violations in the ten changed UI files. Whole-page inspection still flags the shared figure outlines, small marginal text and monospace instrument numerals. The published screenshot links show the active controls after hydration. The no-script reading path exposes the three moments in the data table. A comprehension study with readers would be needed to establish whether they can transfer the lesson to a new example.
