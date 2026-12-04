# Where the twelve lessons lead

On 4 December 2026 the public wiki had 60 articles. Upstream `main` still pointed to `3a543a60b5c5d0f3739117f22dbe561670521abe`. Its successful production deployment was on 24 November at 02:05 UTC, and the public robotics overview was dated 20 November. The editorial branch has 61 articles and covers primary results through 3 December. This pass started at its preceding review, `a27eb32f3`, and compared the lessons with the public site again. [Published overview](https://robot-wiki.com/now/) · [Production deployment](https://api.github.com/repos/josefchen/robot-wiki/deployments/8016437182/statuses) · [Preceding article and its evidence](2026-12-04-instruction-following.md)

## Follow a question into its article

On the public guide, eight final-step links led to the top of an article. The drone link reached its intended section. The path planner, mug and rover named headings that no longer existed. With scripts disabled, selecting “Knowing where you are” left the arm poster and “Loading…” on screen. At 1280 and 390 pixels the URL changed, the twelve written lessons stayed folded and the new address had no matching heading.

A separate count of the public sitemap covered 82 HTML pages. They contained 6,003 internal section-link placements and 3,792 distinct destination addresses. Twenty-nine placements pointed to the twelve absent native guide headings. The three broken links in the live viewer appeared after a reader completed a lesson and were measured separately. [Each experiment, its limits, the original result, revised passage and written answer](2026-12-04-guided-reading.tsv)

Each lesson now leads to a particular article heading. The rover leads to the Kalman update, the mug to what each representation can answer, and the gripper to the friction cone. Readers can reach the same concept link and self-check from the last interactive step, the guide's written lesson or the figure's method in its home article. The written headings own the shared addresses before scripts start. A working viewer takes over the active address. In a desktop browser without scripts, going Back from an article could collapse the entire lesson. The export now serves the text open, so the passage survives that return. When the browser blocked every client script download, the written lesson still worked.

Four chapters needed more than a link correction.

| Chapter | What the passage now explains |
| --- | --- |
| State Estimation | A new independent observation can reduce the reported uncertainty while increasing this trial’s actual error. Repeating a saved camera frame would count the same evidence twice. The ROS authors give the related example of several odometry fields derived from one encoder. [Kalman filter equations](https://www.cs.utexas.edu/~pstone/Courses/393Rfall15/readings/Welch%2BBishop-TR-95.pdf#page=4) · [ROS sensor integration](https://github.com/cra-ros-pkg/robot_localization/blob/rolling-devel/doc/configuring_robot_localization.rst) |
| Legged Locomotion | On level ground at rest, the center of mass must project inside the support polygon. Lifting a foot changes that polygon. Catching a moving body can require a step. [Wieber, Tedrake and Kuindersma, Figure 48.5](https://groups.csail.mit.edu/robotics-center/public_papers/Wieber15.pdf#page=13) |
| Hardware Taxonomy | Six powered joints in each leg account for twelve of the standard G1’s 23. The EDU model has different waist, wrist and hand options. [Unitree configuration table](https://www.unitree.com/g1/) |
| Drones | The attitude controller requests angular rates. Motor allocation changes thrust and torque. An indoor position estimate can use other references when GPS is unavailable. [PX4 controller diagrams](https://docs.px4.io/main/en/flight_stack/controller_diagrams) |

## Does a tighter estimate put the rover closer?

The old readout gave a number of “times smaller” without saying what shrank. Follow the wheels for three 0.5 m moves. In step 2, answer the landmark question to take the first sighting, then press **Look** twice while the wheels stay still. The two columns below measure different things. Ellipse area comes from the filter. Measuring how far the guess missed requires the rover position supplied by the simulator.

| Sighting | Ellipse area before → after, m² | Share of previous area | Miss before → after |
| --- | ---: | ---: | ---: |
| First, good sensor | 0.529589 → 0.029381 | 5.55% | 32.7 → 5.3 cm |
| Second, good sensor | 0.029381 → 0.015180 | 51.67% | 5.3 → 5.0 cm |
| Third, good sensor | 0.015180 → 0.010234 | 67.42% | 5.0 → 5.5 cm |
| First, poor sensor, same starting state | 0.529589 → 0.303567 | 57.32% | 32.7 → 20.2 cm |

The two axes have independent variances here. Each sighting uses the gain `P / (P + R)` on each axis and leaves variance `(1 − gain) × P`. The drawn ellipse extends two standard deviations along each principal axis. Its area is `4π × √det(P)`. Under the assumed two-dimensional Gaussian distribution it encloses about 86.5%. These numbers come from an illustrative noise model with a known landmark and fixed seeds. A sensor on hardware needs a separate position reference to reproduce the error column. [Independent calculation](../../scripts/review-rover.mjs) · [Rover implementation and model notes](../../components/explainers/scenes/whereami.js)

On the public model, pressing Good and immediately pressing Poor left Good selected and showed its result. In the revised comparison both choices use the same starting estimate and standardized noise sample. Switching immediately changes the selected sensor, its outline and the numbers. The written answer includes the third sighting’s area and miss. On a phone the readout uses body-size text with the three quantities emphasized. A label that covered the rover once the ellipse became small now steps out of the drawing at that scale.

## Reproduce the reading paths

Use the repository’s locked Node environment, then run these commands from the worktree. For the browser tests, serve the static export in another terminal with `python3 -m http.server 3200 --bind 127.0.0.1 --directory out`.

```sh
npm run typecheck
npm run lint
npm run vercel-build
npx vitest run --maxWorkers=3
node scripts/review-rover.mjs
node scripts/check-internal-links.ts
npx playwright test tests/e2e/guided-reading.spec.ts tests/e2e/how-robots-work.spec.ts tests/e2e/guided-object-position.spec.ts --workers=1
```

The final application revision was `893e9a6b9`. Type checking, ESLint and the production build completed successfully. Vitest passed 6,891 tests across 417 files, with one existing skip. In the 44-case browser sweep, 43 passed on the first run. The desktop arm timed out waiting 20 seconds for a step to settle. Its unchanged test passed against the rebuilt export on retry. All six new guided-reading regressions passed on that export.

The export contained 87 HTML pages, with 83 sitemap entries. The release checker inspected 20,092 links, including 6,145 internal section links. An independent crawl counted 3,858 distinct destination addresses among those section links. Both checks found every target. The 61 article bibliographies contained 2,981 source entries, including 1,103 expandable bylines.

The section checker reads heading IDs and legacy named anchors from the exported HTML. A build now fails if a local section link has no target. The prediction ledger records the three feedback messages. The control ledger records the rover’s individual choices, reset, and interleaved moves and sightings. [Regression cases](../../tests/e2e/guided-reading.spec.ts) · [Control ledger](2026-12-04-controls.tsv) · [Prediction ledger](2026-12-04-reader-questions.tsv)

## Browser and visual checks

The browser sweep followed all twelve questions from the guide to the specified heading, then used browser Back to return to the passage. It also opened the method and the self-check in all twelve home articles. Chromium covered keyboard input at 320 and 1280 pixels and touch at 390. Firefox covered a 390-pixel viewport with scripts enabled and disabled. Denying WebGL still exposed the last step, linked concept and worked answer. Blocking every script request left the native lesson and answer in view. The guide also kept working with reduced motion.

On desktop with motion enabled and on the reduced-motion phone article, four more half-metre moves after the introduction reached the 3.5 m limit. Start again restored the starting position and 3 cm spread. After a fresh start, the good and poor sensor readings agreed with all four independent calculations. The step 2 and step 4 controls also accepted interleaved moves and sightings.

Before the readout changed, actual Return presses on Look only produced a key echo in Orca’s speech output. After the change, Orca announced the 52% and 67% results, including the change from 5.0 to 5.5 cm, with focus on Look. In a separate session with scripts off, Orca spoke the named heading, the self-check’s expanded state and the explanation that the estimate can land farther away. These observations came from real keyboard input and the native screen reader’s speech log.

Visual review used Josef’s Taste v2.0.0 and Redesign at upstream commit `f624f37a8c650b9cc550253104925efe4c8de246`. Inspection at 1280, 768 and 390 pixels found zero page-level horizontal overflow on either page. Comparing the actual screens exposed the small monospaced readout, the label covering the rover and the unnumbered written steps. The revised screens show the unobstructed rover, the body-size numerical result and a numbered text alternative. [Desktop model](2026-12-04-guided-reading-desktop.jpg) · [Phone model](2026-12-04-guided-reading-phone.jpg) · [Written phone lesson](2026-12-04-guided-written-phone.jpg)

The source lint still reported 14 failures and six warnings across the inspected files. The browser inspector reported five failures and five warnings on the guide and four failures and six warnings on State Estimation. They include shared small labels, rules and outlined controls, the scrollable scripted phone lesson list and the guide’s lack of raster imagery. The native phone list now wraps. At 200% browser zoom the worked answer wrapped within the page in Firefox and Chromium, and the live numerical readout fit the Chromium article. I inspected the native browser windows at that scale. The automated imagery rule does not count the working 3D canvas. The compact rail labels and small article annotations remain relevant to low-vision reading. Full reports are in the sibling evidence directory `guided-reading/a-taste-guide/report.json` and `guided-reading/a-taste-article/report.json`.

## What to test with readers

Ask a first-time reader to predict what the third sighting will do to each quantity. Then give them a previously saved camera frame and ask whether counting it twice should supply more information. A reader who answers using the landmark geometry or the numbers can explain their reasoning in either version. First-time comprehension and performance on a physical rover remain unmeasured.

For a hardware follow-up, the UTIL flight dataset provides time-stamped radio and inertial readings and a motion-capture pose reference. Jang and colleagues report a substantial change in mean position error across 18 held-out recordings. The question for the next pass is how often the reference falls within a predicted region. Answering it requires matching the reference and filter uncertainty at the same instants and recording the dimensionality, timing, and test split. [UTIL dataset and reference setup](https://utiasdsl.github.io/util-uwb-dataset/) · [2026 flight evaluation, section 4.3](https://arxiv.org/html/2608.09807v1#S4.SS3)
