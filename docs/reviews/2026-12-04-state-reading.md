# Reading the numbers behind a robot figure

On 4 December the published VLA lesson displayed the sideways command as 0.414 at the first moment of its sequence and assigned it word 181. On the figure’s grid, 0.414 selects word 180. I reproduced the discrepancy on the published phone page. Its deployment and upstream `main` still pointed to `3a543a60b5c5d0f3739117f22dbe561670521abe`. The local editorial pass began at `d6b1f8249`. [Published lesson](https://robot-wiki.com/manipulation/vla-models/) · [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe)

## What a reader can check

Move the slider to the first moment and choose **left/right** under **Adjust more**. The stored command is 0.4143. To reproduce the figure, add one, multiply by 128, round down and cap the result at 255. Word 181 covers commands from 0.4140625 up to 0.421875, with the upper boundary belonging to the next word. The midpoint is 0.41796875. The change from the input is positive 0.00366875. Rounding those last two readings gives 0.4180 and +0.0037. The original readouts hid the fourth decimal and reported the opposite sign without defining the subtraction.

Each of the 16 moments has seven coordinates. From the old visible commands a reader would predict the wrong word in 10 of the 112 settings. The revised display, sampled rows and text descriptions agree on all 112. The slider, sample table and definition list now count moments from 1 to 16. Word numbers run from 0 to 255. Seven words complete one move in this example. The sixteen moments are a made-up sequence.

“Write the next moment” took the reader’s motion preference only at the start. Switching to reduced motion at word two let the old tour keep going. The revised tour finishes the requested move at the next animation frame and leaves focus on the button. A second press advances one more moment. The previous move’s seven words remain labelled while the next move is being written. Without scripting, the complete example, bin calculation, samples and state list can all be read through the native method disclosure.

## What partial sequences mean

| Representation | What the reader can infer before the sequence is complete | Evidence checked |
| --- | --- | --- |
| One word per coordinate | The first two words in the rack specify forward and sideways displacement for the same instant. Five coordinates remain. RT-2’s own format also includes a separate termination flag. | [RT-2, section 3.2](https://arxiv.org/html/2307.15818#S3.SS2) · [OpenVLA, section 3.2](https://arxiv.org/html/2406.09246#S3.SS2) |
| Streamed actions in ActionCodec2 | Once the coordinates for the next instant are filled, its complete move can be released. In 2,000 simulated LIBERO episodes at 20 Hz, Table 8 reports mean client first-action latencies of 122 ms with streaming and 1,023 ms with full-chunk release for ACodec2+. The streaming server’s mean was 95 ms. | [Dong and colleagues, appendix D, Table 8](https://arxiv.org/html/2611.15490v1#A4.T8) |
| Ordered pairs in ROAT | One base token and its residual give the decoder a coarse reconstruction of the whole chunk. More pairs can refine it. The four simulation benchmarks used task IDs. The separate SO-101 experiments covered cube stacking and pen placement with 20 trials per task and setting. | [Zhao and colleagues, Algorithm 1 and physical evaluation](https://arxiv.org/html/2612.00919v1) |

The wiki’s word 181 is an example a reader can reproduce with pencil and paper. OpenVLA scales coordinates with training-data statistics. Its released code takes 255 adjacent midpoints from 256 edges and clips the last index into that array. The article and the figure identify the rack’s values as illustrative. [Training tokenizer](https://github.com/openvla/openvla/blob/9423e9cee3c82628603e2521b4122a642a07ff3a/prismatic/vla/action_tokenizer.py#L25-L59) · [Released inference implementation](https://huggingface.co/openvla/openvla-7b/blob/47a0ec7fc4ec123775a391911046cf33cf9ed83f/modeling_prismatic.py#L437)

## What the two video predictions measure

The same world-model figure appears in Evaluation and Generative Video. Its old “Ignores the action” setting reported “Same future” and a distance of 0.017 for a left push and a lift. The paths really are different. The weak model takes 4% of the displacement from its default endpoint toward the commanded endpoint. The dial averages the distances between corresponding points at one quarter, one half, three quarters and the end of the movement. For this pair those distances average to 0.419 in the strong setting and 0.017 in the weak setting. Identical commands give zero in both. The number 0.91 is assigned to visual realism in both settings.

The updated mode says “Barely follows the action”. Both command cables now stay connected when the reader switches models. The old unplugging animation implied loss of the input. The two predicted paths and the sensitivity dial show how much the response changes. The caption asks the reader to check which way the block goes. A high distance could also be produced by reversing the two commands. An independent calculation reproduced all 18 combinations of two modes and three choices per command on both articles at both interactive widths, giving 72 comparisons. The ordinary text explanation also worked with scripting disabled on both pages. [Model in the source tree](../../lib/action-conditioning.ts)

## Coverage of state lists

The export contained 33 state disclosures in 31 figure placements on 28 article routes. Three are fixed references, the ROS graph, the world-model evaluation ladder and the model-based control loop. Others include experiment inputs, computed outcomes, settings that deliberately stay fixed, or release metadata. The ledger gives every disclosure’s reader question, initial values, changing fields and interpretation limit. Counts in paired disclosures refer to the same controls. [Per-disclosure coverage](2026-12-04-state-readings.tsv) · [Questions and limits for all figures](2026-12-04-figures.md)

The baseline browser sweep exercised the controls at 390 and 1,280 CSS pixels and measured the initial layout at 320. The revised sweep exercised 222 controls and recorded 270 observations at each of the three widths. It activated buttons, selected the available options and visited both ends of native ranges. These observations sample each interaction. The two targeted experiments above also covered every combination of their finite settings. All 163 initial term/value pairs stayed inside the disclosure at each width, as did the 1,427 pairs observed after control changes at each width.

The old list wrapped individual terms and placed values at changing horizontal positions. On a narrow phone “drivers to state” broke into three lines beside its message. Each connection now stays together. Readers see two aligned columns where they fit and a full-width term followed by its definition where space is tight. Native markers indicate which data disclosures are open. Opening the token figure’s method reveals its data immediately. [Desktop reading](2026-12-04-state-desktop.jpg) · [Phone reading](2026-12-04-state-phone.jpg)

## Reproduce the checks

Use Node 24 and the locked project dependencies. The figure-review script writes the terms and values at rest and after each control action. Omitting the route filter covers every figure in the export. The browser tests also cover the worked example, the signed difference, wraparound, a mid-write preference change, the script-free lesson and the reflowing ROS graph.

```sh
git rev-parse HEAD
npm run vercel-build
npm run typecheck
npm run lint
node scripts/review-figures.mjs /tmp/robot-wiki-reading 390
node scripts/review-figures.mjs /tmp/robot-wiki-reading 1280
npx playwright test tests/e2e/reader-controlled-figures.spec.ts tests/e2e/chart-coverage-sweep.spec.ts
npx vitest run --maxWorkers=2
```

The production build checked 60 articles, 134 figure placements and 19,852 internal links across 86 pages. TypeScript and ESLint passed. The full unit and component run passed 6,874 tests in 417 files, with one existing skip. All 35 tests in the chart and reader-control browser suites passed during the review. Six focused tests passed on the final export, including all 112 commands at 320 pixels. During an earlier concurrent run Chromium timed out creating the context before the mid-write test began. Its isolated rerun passed, and the independent frame recording confirms the preference change completed exactly one move.

The desktop and touch-width journeys started on the Manipulation index, opened the VLA article, followed the link to Action Chunking and returned to the section on first moves. Chromium and Firefox completed this journey at 320, 390 and 1,280 pixels. The citations in that section led to the two registered papers. The final sample table fits the 238-pixel reading area at the narrowest width. The selected moment is marked beside its row number, so command and word stay together.

The visual review used Josef’s Taste and Redesign skills v2.0.0, pinned at `f624f37a8c650b9cc550253104925efe4c8de246`. Desktop and phone screenshots exposed three problems with reading the figures. Term/value pairs had no consistent alignment, a closed data heading looked like ordinary text, and the seven words wrapped into an uneven sequence on a phone. The revised layouts keep term and value together, show the native disclosure marker and give each word its own row on phones. Capture sets, browser JSON, the screen-reader transcript and the inspector reports are stored locally under `../interaction-audit-evidence-dec04/state-reading/`.

Orca in Chromium announced the selected motion, command 0.4143 and word 181. In browse mode it read the term/value pairs in order, including “decoded minus command” and +0.0037. At native 200% zoom the list occupied its 550 CSS pixel column without horizontal scrolling. In the six scoped axe runs on the token rack, video console and ROS diagram, the automated rules reported zero violations. The ROS diagram’s contrast assessment includes items that need manual review.

Taste source lint flagged one existing rule between actual table rows. The real-browser inspector reported six failures and six warnings on the VLA article, five and eight on Action Chunking, eight and eight on World Model Evaluation, six and six on Generative Video, and five and six on the ROS article. Those counts include the wiki’s figure borders, tabular numerals and image density. Small type in other parts of the figures and long lines on desktop remain open issues. The phone inspector also identified horizontally scrolling rows in Action Chunking and World Model Evaluation.

The browser and source checks establish what a reader can operate and calculate. First-time readers have yet to try the prediction without help. Ask one to find the command that just crosses a word boundary and explain what two words specify in each of the three encodings. For the video model, ask whether two visibly different predicted motions are enough to choose the correct one.

A useful next evidence check is a matched physical-robot experiment that reports client first-action latency and task success as the prefix budget changes. The LIBERO timing table and the SO-101 manipulation trials each answer one part of that question.
