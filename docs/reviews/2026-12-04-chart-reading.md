# Can a reader recover the number from the figure?

On 4 December 2026, production still served `3a543a60b` from 24 November. Its robotics overview was dated 20 November. The comparison below starts from the local editorial export at `c99a70e20`. It covers all 54 shared chart-data tables on 35 routes, including the two different tables in the action-chunking figure. The other 33 registered descriptions present lists of states. Matching the final export against the figure ledger accounted for all 128 figure IDs at 134 placements. [Public overview](https://robot-wiki.com/now/) · [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Full figure inventory](2026-12-04-figures.md)

## Reading a row on a phone

Opening the camera figure's method at a 390 px viewport used to reveal four hand speeds. Every corresponding gap was off the right edge of the 308 px reading area. The table reserved at least 480 px even for two columns. At the same width, only eight of 305 rows across the corpus showed their name and final value together at the initial scroll position.

| Viewport | Tables needing horizontal scroll, before → after | Rows with name and last value visible initially, before → after | Rows with both visible at the right edge, after |
| --- | --- | --- | --- |
| 320 px | 53 → 31 of 54 | 8/305 → 134/306 | 306/306 |
| 390 px | 53 → 16 of 54 | 8/305 → 219/306 | 306/306 |
| 1,280 px | 0 → 0 of 54 | 305/305 → 306/306 | 306/306 |

The extra row is the stopped hand. All twelve two-column tables fit at 320 px. Wider comparisons keep the task name in view while the reader pans. In the six-column EXPO-FT table, I opened the two disclosures, tabbed into the scroll region and used the right-arrow key until I could read Egg Flip and 30/30 under EXPO-FT together. Tab then left the region. Row and column headers now use 14 px type. [Before and after, for every table and width](2026-12-04-chart-tables.tsv)

The first revision made the longest world-model timing row 437 px tall on a 390 px phone. That buried the hardware and the measurement caveat in narrow columns. The revised table puts the time beside the output and hardware. Immediately below it, the six systems have individually labelled notes and links to their respective sources. The longest table row is now 117 px at that width. I followed all six note links in Chromium. All five distinct primary-source destinations returned HTTP 200. Reading the two planning rows gives 16 seconds and four minutes for one chosen move on one RTX 4090. The source used 800 samples for V-JEPA 2-AC and 80 for the Cosmos baseline. The 1X row instead combines 11 seconds to generate video with one second to extract a five-second sequence of moves. [Planning experiment, Table 3](https://arxiv.org/html/2506.09985v1#S4.T3) · [1X measurement](https://www.1x.tech/discover/world-model-self-learning)

## Can a late photo show the hand in exactly the right place?

The calibration bench has one speed slider and a fixed 55 ms offset. Previously, changing speed recalculated the whole path, including the interval before the change. Setting speed to zero made the hand jump back to the starting mark and erased the gap in the next frame. The old readout also called the image “behind” as the hand changed direction.

The revised bench keeps the hand's path through speed changes and samples that path 55 ms in the past. On a straight pass at 50 cm/s, the gap is 27.5 mm. At 100 cm/s it is 55 mm. Halfway through the delay after an idealised reversal, the hand crosses its photographed position and the gap is zero. A zero gap at one instant cannot tell a reader how old the image is.

In the browser, I set the slider to zero during a run at 50 cm/s. The hand held its current position. One animation frame later the gap still read 26.8 mm, then the photo caught up. Starting again at 100 cm/s left the old photo in place while the hand moved off. The Stop button returned the bench to its labelled starting example. Switching to reduced motion during playback did the same, with the speed comparison available in the still. The rail uses instantaneous reversals and plays twelve times slower than the model clock.

Yang and colleagues measured two distinct intervals on their DOS W1 rig with a RealSense D435. Exposure preceded the frame timestamp by about 55 ms. The image reached the computer another 33 ms later. The bench models the first interval. The revised article also follows Hong's hardware experiment across six policy families and six tasks. Correcting the image and joint-state pairing during training and deployment yielded 827 successes against 681 on 1,800 matched pairs. Of the pairs that changed outcome, 210 succeeded only with correction and 64 only with the original timing. The net increase was 146/1,800, or 8.1 percentage points, across 3,600 executions. [Realtime-VLA V2, sections 3.1–3.2](https://openaccess.thecvf.com/content/CVPR2026W/GigaBrainChallenge/papers/Yang_Realtime-VLA_V2_Learning_to_Run_VLAs_Fast_Smooth_and_Accurate_CVPRW_2026_paper.pdf#page=4) · [SyncHeC, section 4.6 and appendix E](https://arxiv.org/html/2611.02999v1)

## Reproduce the reading checks

Use the project's locked dependencies and Node 24. The measurement script serves the static export, opens the disclosures and waits for fonts. It measures each row at both ends of its scroll region, checking the visible text against both the region edge and the pinned header. The TSV records measurements in CSS pixels and allows one pixel for fractional layout. The separate browser tests reach the data through the article's controls.

```sh
git rev-parse HEAD
npm run vercel-build
npm run typecheck
npm run lint
node scripts/review-chart-tables.mjs 320 390 1280 > /tmp/robot-wiki-chart-tables.tsv
npx playwright test tests/e2e/chart-coverage-sweep.spec.ts
npx vitest run tests/component/time-offset-miss.test.tsx tests/component/world-model-owed-figures.test.tsx
```

I entered Calibration from the Classical Foundations page at 320, 390 and 1,280 px, tried all 21 speed settings by keyboard, and tapped both ends of the phone slider. Chromium and Firefox preserved the row label while panning and kept the slider endpoints fixed as its number changed. With scripting disabled, the figure gives the 50 cm/s still and an ordinary text instruction leading to the five sample rows. With Orca, the speed slider announced the steady gap. Table navigation read the units, 50 with 27.5, and 100 with 55. At native 200% Chromium zoom the table fit its 550 CSS pixel region. [Desktop render](2026-12-04-chart-desktop.jpg) · [Phone render](2026-12-04-chart-phone.jpg)

The three visual fixes were the missing phone values, the narrow column of source notes and the speed readout that displaced the end of the phone slider by 16 px. I examined the desktop and phone renders again after each change. Josef's Taste and Redesign skills used v2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246`. Source lint flagged eight failures and one warning across the five reviewed files, down from nine and one over the same baseline files. The public-page inspector flagged five failures and seven warnings for Calibration, and six failures and eight warnings each for RL Fine-Tuning and World Models vs Physics Simulators. The inspector flags the wiki's ruled tables and tabular numerals. Small labels in some figures and long desktop lines remain open legibility issues. Local captures, the inspector reports, the native screen-reader transcript and individual speed readings are under `../interaction-audit-evidence-dec04/chart-reading/`.

The production build, TypeScript and project lint passed. The export checked 60 articles, 134 figure placements and 19,828 internal links across 86 pages. All ten tests in the chart browser suite passed. The complete Vitest suite covered 417 files with 6,872 passes and one existing skip. Its completed partitions were `--shard=1/4`, `--shard=2/4` and `--shard=2/2`, each with two workers. An additional run covered the three directly affected component suites.

First-time and low-vision readers have yet to attempt the tasks unaided. In particular, the measurements establish that a value can be read once the data is open. Whether a reader finds the method fold, recognises that a wide table pans or can explain the reversal from the still needs a participant's answer. [Standing editorial goal and next reader tasks](../interaction-review.md#standing-goal)
