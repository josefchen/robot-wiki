# Open robotics projects, 5 December 2026

The published hardware taxonomy had one ORCA row, and the two new article URLs returned 404. The public news overview had 14 development entries. Upstream main was at `3a543a60b5c5d0f3739117f22dbe561670521abe`. The local editorial edition contains 70 articles and 64 dated developments. The new timeline entry uses 24 October, the day Josef Chen posted the paper. [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Projects guide](../../content/data-hardware/open-source-robotics.mdx) · [Video-judge lesson](../../content/data-hardware/robojev-success-detection.mdx)

## What a reader can verify

| Initiative | Artifact inspected | Check a reader can repeat |
| --- | --- | --- |
| ORCA Dexterity | Mechanical files at `0ce2646`, simulator descriptions at `78580a5`, Base and Touch datasheets and the maker’s prices | Both hands drive 17 motions including the wrist. Only the Touch measures fingertip force. It lists 0.1 N, 363 sensing locations and a starting price of $6,100. The Base starts at $3,500. The design repository supplies mechanical files. The Touch includes proprietary sensor hardware and firmware. |
| Josef Chen’s RoboJev-27B | Twelve model shards at the evaluated revision `e089a9b`, inference code at `79a5e2f` and episode records at `5605d71` | Recount 106 correctly accepted successes and 149 correctly rejected failures on the SO-101. Record 185 contains a failed ring insertion scored 0.73993. Two cameras show the empty peg in the last two seconds. |
| Steerix Robotics’ robo-jev | Apache-2.0 text-only checkpoint, adapter and scoring code | The published 0.44 is a skill score on 1,100 written judgments. Its authors compare with TypeSafe Jev at 0.28. |
| lykycy123’s RoboJEV | Franka simulation, TypeSafe Jev, independent rule baseline and failure records at `2c920c2` | Both methods finish ten of ten peg insertions. At the gate Jev finishes five and the rule baseline eight of ten. The videos skip the time spent waiting for the API. |
| Guobao Tegong’s RoboJev | MIT implementation with symbolic kitchen state, local decisions and MuJoCo display | In the clean apple-to-fridge example the gated system requests one plan and the baseline requests six. |
| Other projects | Maintainers’ repositories, data cards, hardware licences, benchmark releases and model cards | MABEL credits mechanically derived ORCA hands and OpenArm arms. Aero Hand Open has separate terms for code and designs. AgiBot World 2026 has noncommercial dataset terms. A GR00T N1.7 checkpoint and the Human-1M data linked by the GR00T 2 research team are different assets. |

The hand paper’s roughly 3,500 cycles describe opening and closing one hand over five hours. Counting completed grasps would require trials with objects. The guide also identifies ORCA in navigation as the reciprocal collision avoidance algorithm in RVO2. [Base datasheet](https://www.orcahand.com/docs/orcahand-v2.1-base-datasheet.pdf) · [Touch datasheet, page 2](https://www.orcahand.com/docs/orcahand-v2.1-touch-datasheet.pdf#page=2) · [Sensor and firmware scope](https://www.orcahand.com/models/touch) · [Hand research](https://arxiv.org/abs/2606.14561) · [RVO2](https://github.com/snape/RVO2)

## How the video results were checked

The dataset contains 927 episodes and 20,628 numerical predictions across 29 model and input combinations. There are 862 scored episodes. The 65 unclear community clips stay in the file. One person supplied the community labels. The SO-101 and unseen-domain subsets include both the adapted checkpoint and a base model given the same ten primary frames and auxiliary views. The public release contains incomplete historical training provenance. We reviewed its scores and footage without running inference on a GPU. [Paper](https://arxiv.org/abs/2610.33718) · [Evaluated weights](https://huggingface.co/josefchen/RoboJev-27B/tree/e089a9b69a365744b80765057d86583647af95a9) · [Ring episode](https://huggingface.co/datasets/josefchen/RoboJev-evals/viewer/benchmark/test?row=185)

Download the pinned episode file, save it as `benchmark.jsonl`, then run this Python from its directory. The output gives the number of correctly accepted successes and correctly rejected failures with the human-label totals for each. [Episode file](https://huggingface.co/datasets/josefchen/RoboJev-evals/resolve/5605d71129e4407c85381d2cefbc3c71ed8eeb71/benchmark.jsonl)

```python
import json
from pathlib import Path

episodes = [json.loads(line) for line in Path("benchmark.jsonl").read_text().splitlines()]
for suite in ("so101", "unseen", "community"):
    scored = [row for row in episodes if row["suite"] == suite and row["scored"]]
    successes = [row["predictions"]["RoboJev-27B"] for row in scored if row["label"] == "success"]
    failures = [row["predictions"]["RoboJev-27B"] for row in scored if row["label"] == "failure"]
    print(suite, sum(p >= 0.5 for p in successes), len(successes),
          sum(p < 0.5 for p in failures), len(failures))
```

| Suite | Successes recognised | Failures recognised |
| --- | --- | --- |
| SO-101 | 106 / 111 | 149 / 157 |
| Unseen setup | 183 / 263 | 170 / 196 |
| Clear community episodes | 56 / 60 | 70 / 75 |

On the unfamiliar setups the adapted model’s AUROC was 0.89039. The base row named `JEV-27B-VL (10 frames)` scored 0.89963. The paper’s paired interval includes zero. The source protocol matters because another base row in the same file uses a different input. We retrieved both 26.95-second front and overhead videos for record 185 and inspected their final frames. [Matched comparison](https://robo-jev.com/paper) · [Original camera dataset](https://huggingface.co/datasets/armnet/armnetbench_v01_robometer)

## Scope of the open-source check

Context.dev and public web searches identified project releases. A spelling-only search initially surfaced three similarly named projects and missed the video judge. An author, paper and model-hub search recovered the October release and its evaluation. A targeted public X search supplied no additional verified release in this pass. The news search window from the preceding research sweep remains recorded separately. [Earlier news search](2026-12-05-student-transfer.md) · [Steerix weights](https://huggingface.co/Steerix-org/robo-jev-2b) · [Simulated gate records](https://github.com/lykycy123/RoboJEV/blob/2c920c29e5e76cc57908b3c05907d7c5d91565c1/docs/challenge-evaluation.md) · [Symbolic kitchen](https://robojev.github.io/)

Coverage spans hardware, teleoperation, public data, checkpoints, middleware, simulation, real-to-sim and benchmarks. Follow up when the GR00T 2 checkpoint is publicly downloadable, the commercial sensor design is released under reusable terms, or a group publishes held-out physical results for the named RoboJEV controllers. The next review starts with the maintainer, release, licence and evaluation for each lead. [GR00T 2 releases](https://research.nvidia.com/labs/gear/gr00t-2/) · [AgiBot World terms](https://huggingface.co/datasets/agibot-world/AgiBotWorld2026) · [Aero component licences](https://github.com/Chestnut-Robotics/aero-hand-open/blob/7bb2f23485a7d440960c21046da642de132b7745/LICENSE.md)

## What was exercised

On the 70-article export, the inventory found 133 figure placements, 127 distinct figure IDs and 27 article questions. Comparison with the preceding export found changes in two route inventories. Each was exercised at 390 and 1280 CSS pixels. All three choices of the new question produced the corresponding explanation. Both widths produced the following counts. [Preceding route ledger](2026-12-05-interaction-checks.tsv) · [Browser walkthrough in the repository](../../tests/e2e/open-robotics.spec.ts)

| Reading path | Figures | Controls operated | State readings | Article answers checked |
| --- | ---: | ---: | ---: | ---: |
| Dexterity, including the two new ORCA options | 3 | 13 | 13 | 0 |
| How RoboJev Scores a Run | 0 | 0 | 0 | 3 |

The other 71 interactive routes matched their earlier figure and question markup. Across all 73 routes, the combined evidence accounts for 487 operated controls, 574 state readings and 81 article answers per width. The bibliography walkthrough checked 3,341 reference links and opened and closed the 1,249 expandable bylines across all 70 articles. The two new entries in the maker files register link to different files and licences. Both rows fit a 342-pixel content column on a 390-pixel phone.

Chromium and Firefox used the wiki search box to find “RoboJev”, “ORCA” and “open-source robotics” at 320, 390 and 1280 pixels with reduced motion. The keyboard walkthrough followed a guide link into the lesson, graded the ring question, compared both hands, reversed the order and reset the selection. With scripts disabled, the news entry still reached the count table, all three answer explanations unfolded and the seven hand configurations remained available. Both original camera links opened native video players at 25 seconds in a 26.95-second clip. [Hand comparison and no-script tests](../../tests/e2e/contact-feedback.spec.ts) · [Raw public episode predictions](https://huggingface.co/datasets/josefchen/RoboJev-evals)

Josef’s Design Taste and Redesign Existing Projects skills used release 2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246`. Real-browser inspections covered the new guides, the hand figure, the maker register, the domain index, hardware taxonomy, planning, scoring and news at 1280, 768 and 390 pixels. The first screenshots showed a three-line video-lesson title, count pairs that wrapped on phones and a motion-count explanation still visible under “Lowest price”. The final title takes two lines, the count pairs stay together and the explanation changes with the selected sort. The figure shows the year and scope of Shadow’s price alongside ORCA’s starting prices. Long directory entries use subheadings that can stack on a phone.

The source inspector reported one existing “next-generation” phrase in an attributed company announcement. The browser inspector still flags elements of the wiki template, including reference typography, thin dividers and text-led articles. It also reports a horizontal row on the maker-files page in both the before and after captures. At 390 pixels the two new rows fit exactly, and neither new article caused horizontal document overflow at any tested width. The browser checks exercise software behaviour. A learner study would be needed to measure comprehension.

[Phone cost comparison](2026-12-05-orca-prices-phone.jpg) · [Desktop cost comparison](2026-12-05-orca-prices-desktop.jpg) · [Phone episode counts](2026-12-05-robojev-counts-phone.jpg) · [Desktop episode counts](2026-12-05-robojev-counts-desktop.jpg)

## Release checks

The final production build, TypeScript check and repository lint all passed. The unit and component suite passed 7,012 tests across 417 files with one existing skip. All seven focused end-to-end tests passed. The export checker resolved 22,557 links across 96 pages, including 6,974 section links, and the figure-system check passed all 133 placements. Both new articles appear in the sitemap and the search index.

All 76 direct external links across the two articles returned HTTP 200, covering 75 distinct destinations. All 22 added bibliography records matched their source identity. Eighteen matched HTML, three matched PDFs and one used Crossref. The figures, footage checks, source identities, test logs and final Taste inspector reports are under `../interaction-audit-evidence-dec04/open-initiatives-dec05/` relative to the worktree. The verification index is `verified.json`. The changes are committed locally on `editorial/interaction-audit-dec04`.
