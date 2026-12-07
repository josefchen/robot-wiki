# Did the robot do as asked? Editorial review, 4 December 2026

The published wiki had 60 articles. At 12:28 UTC, upstream `main` was at `3a543a60b5c5d0f3739117f22dbe561670521abe`. GitHub recorded production deployment `8016437182` succeeding on 24 November at 02:05 UTC. The public overview still said 20 November. The new article URL returned 404 in production. The 61-article export described here is on local branch `editorial/interaction-audit-dec04`. [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Deployment record](https://api.github.com/repos/josefchen/robot-wiki/deployments/8016437182/statuses) · [Published overview](https://robot-wiki.com/now/)

## Why give this question an article?

In the existing VLA chapter, a reader could see how words become actions without having a way to test whether the words selected the object. The new article starts with two reachable cups. Hold the layout fixed and change the request, then swap the cups and repeat. Put the four picks side by side so the reader can check both instructions in each layout. The two previous chapters link directly to the experiment and the evidence table. The rolling developments list gives the 3 December handover study a place. The 11 November Praxis release remains documented in the generalist-policies chapter. [New article](../../content/manipulation/instruction-following.mdx) · [VLA chapter](../../content/manipulation/vla-models.mdx) · [Evaluation chapter](../../content/data-hardware/evaluation-crisis.mdx) · [Generalist policies](../../content/manipulation/generalist-policies.mdx)

Four invented trials give A and B two correct picks apiece. A always picks the left cup and gets one request right in each layout. B picks the correct cup for both requests when red is on the left, then reverses both answers with blue on the left. Only B passes both requests on one layout. Its wrong pair shows why movement that changes with the words can still miss their meaning. Keeping the table still lets the reader compare all four rows while choosing an answer. The script-free comparison gives each answer's reasoning and a link back to the picks. [Three choices and their recorded feedback](2026-12-04-reader-questions.tsv)

## Primary evidence and reproducible counts

The article cites 31 distinct primary works in its text. Thirteen are new registry records. I checked their titles, author order and source URLs against arXiv and read the scoring and results sections for the numerical claims. These counts are re-readings of the authors' results. The review involved no robot runs or model training.

| Evidence | How to reproduce the article's reading |
| --- | --- |
| ManipScope, 20 November, simulation | Table 4 has ten included checkpoints. Each was evaluated on the same ten starting layouts in each of ten scenes. The counts that passed every request are 17, 9, 8, 2, 1, 1, 1, 0, 0 and 0. Their sum is 39 of 1,000 checkpoint–layout combinations across 100 unique layouts. The fixed-choice column sums to 679. The selection event was the first candidate to move at least 5 cm. A later drop can follow a correct choice. [Paper, Table 4](https://arxiv.org/html/2611.27305v1#S5.T4) · [Authors' scoring code at the reviewed revision](https://github.com/USTC-AIR-Lab/ManiScope/blob/82760d7f565461a2b7702d5fa65a8876f1d03950/diagnostics/analysis/rotation.py) |
| ManipScope chance comparator | Six of the ten scenes had two candidate objects, three had three, and one had four. Under independent uniform guesses, all requests match with probability `(6 × 1/4 + 3 × 1/27 + 1/256) / 10 = 0.16150`. This expectation depends on the candidate counts and the policy used for guessing. [Authors' scene definitions](https://github.com/USTC-AIR-Lab/ManiScope/blob/82760d7f565461a2b7702d5fa65a8876f1d03950/diagnostics/conditions.py) |
| Jiang and colleagues, physical trials | In Table 1, read the real-world π0.5 row under target replacement. It approached or attempted the new target in 10.8% of trials, finished with it in 5.8%, and finished with the original target in 74.2%. These are three observable events in the same experiment. [Paper, Table 1](https://arxiv.org/html/2610.06235v1#S3.T1) |
| HuGEM, 3 December, physical Unitree G1 | Read the first three execution-level rows of Table VI. Twelve setups each had two requests, giving 24 conditions per policy. For each percentage find the integer `n` for which `100 × n/24` rounds to that value at one decimal. The basket and full-request counts are 22 and 22 for detailed-only training, 23 and 15 for standard mixed training, and 24 and 12 for double-budget mixed training. The last policy saw both captions for each recording and had twice the training steps. The lower body was fixed. Each condition allowed up to three attempts with manual resets. These entries cannot supply a first-attempt success rate. [Paper, protocol and Table VI](https://arxiv.org/html/2612.05026v1#S4.T6) |

## Following the question and its sources

The first review followed the Manipulation hub into the article, used the phone contents to reach the four picks, selected all three answers, opened the comparison and followed its evidence link back to the table. I repeated the route from the VLA and evaluation chapters, then tested home, changes, A–Z, a search for “HuGEM” and the new item on the overview. Space selected an answer and the arrow keys changed it. A selected, focused answer received its own explanation. Without scripting, Enter opened the comparison. The empty question initially gave away no answer.

The first mobile render had a three-line headline. The second table used “double budget” before explaining what doubled. Shortening the title and naming both the labels and the extra training steps made those passages easier to scan. Both tables fit their content widths of 272, 342 and 776 pixels in 320-, 390- and 1280-pixel Chromium viewports. I also followed the article in Firefox at 390 pixels and with reduced motion. The WCAG A/AA axe check on the new article returned zero findings at each Chromium width. In a native Orca session I heard the focused choices, the correct and incorrect explanations, and the collapsed seven-author button and its expanded state. At real 200% Chromium zoom, the viewport changed from 1279 to 639 CSS pixels. Both tables used 584 pixels and the browser framebuffer showed all three hardware rows. [Desktop four-trial comparison](2026-12-04-instruction-desktop.jpg) · [Phone hardware table](2026-12-04-instruction-phone.jpg) · [Native 200% zoom](2026-12-04-handover-zoom.jpg)

The original script-free bibliography put focus on “Show all 7 authors” and accepted Enter while still withholding Jiahu Qin. Every long byline now offers a native disclosure when scripting is off. Enter or a tap reveals the remaining authors in registry order. Space closes it and keyboard focus stays on the disclosure. With scripting on, the existing button expands the whole byline in place. The printed URL grew from 12 to 14 pixels. A component test caught a lost metadata paragraph during the repair. The final markup keeps that paragraph and puts the native disclosure beside it. [Script-free citation on a phone](2026-12-04-authors-phone.jpg) · [Browser regression test](../../tests/e2e/article-references.spec.ts)

The per-article ledger records all 2,980 source entries on 61 local articles, including 1,103 long bylines. Several articles cite the same work. Appending `#ref-` and a listed citation ID to its article route opens that placement. The browser check compared every displayed URL with its link and registry entry, measured its size and overflow, and opened and closed each long byline by keyboard. It compared the revealed names, order and final focus. The same cases were read at 1280 and 390 pixels both with and without scripting, and at 320 pixels without scripting. Chromium and Firefox touch checks covered both versions of the seven-author example. This sweep verifies what a reader can obtain from the bibliography. The primary-source checks above cover the new lesson's evidence. [Bibliography placements by route and citation](2026-12-04-bibliographies.tsv) · [Repeatable browser audit](../../scripts/review-bibliographies.mjs)

## Reproduction

Type checking, ESLint and the production export passed. The export checked 134 framed figures and 61 articles. Each article met the 30-source requirement. Across four shards, 6,889 unit and component tests passed with one existing skip. All 13 article-header, question and bibliography browser regressions passed against the final export. A fresh inventory returned 65 routes with frames or questions, 134 frames with 128 distinct IDs, and 18 article questions with 54 choices. All five bibliography runs returned the same article, URL and byline counts. The site-wide count of 1,920 distinct sources includes works that appear in several bibliographies.

From the repository root, build the export, then run the question audit. The figure audit starts its own static server.

```sh
npm run typecheck
npm run lint
npm run vercel-build
npm test -- --maxWorkers=2
node scripts/review-figures.mjs /tmp/robot-wiki-question 320 instruction-following
node scripts/review-figures.mjs /tmp/robot-wiki-question 390 instruction-following
node scripts/review-figures.mjs /tmp/robot-wiki-question 1280 instruction-following
```

To check the bibliographies and browser regressions against that same export, serve `out` on port 3200 in another terminal with `python3 -m http.server 3200 --bind 127.0.0.1 --directory out`. `ROBOT_REVIEW_URL` can point the bibliography script at another copy.

```sh
node scripts/review-bibliographies.mjs /tmp/refs-390.json 390 hydrated
node scripts/review-bibliographies.mjs /tmp/refs-390-static.json 390 noscript
node scripts/review-bibliographies.mjs /tmp/refs-1280.json 1280 hydrated
node scripts/review-bibliographies.mjs /tmp/refs-1280-static.json 1280 noscript
node scripts/review-bibliographies.mjs /tmp/refs-320-static.json 320 noscript
npx playwright test tests/e2e/article-references.spec.ts tests/e2e/article-questions.spec.ts tests/e2e/article-header.spec.ts
```

## Remaining editorial work

The article uses the wiki's existing reading layout. Taste and Redesign 2.0.0 were pinned to `f624f37a8c650b9cc550253104925efe4c8de246`. The edited article sources passed Taste lint. Shared source lint still flags monospace source numbers and URLs, the border identifying a linked reference, and an existing quoted phrase in the overview. The rendered page had three failures and six warnings after revision. The failures concern monospace, shared divider lines and the absence of photographs. Warnings include the existing palette, the outlined control, three typefaces, absence of video, a 97-character desktop line and the small phone contents label. A photograph of a basket cannot show which hand moved the object. A reader can check all four cup picks and the hardware counts directly in the tables. The long desktop measure and small contents label remain open for a site-wide reading review. The local raw transcripts, calculation, browser JSON, screenshots and inspector report are in `../interaction-audit-evidence-dec04/instruction-following/`.

First-time comprehension and low-vision reading remain unmeasured. Ask a reader to count both individual successes and successful pairs, then explain the 24/24 and 12/24 result without opening the comparison. For the physical claim, look for first-attempt logs and paired trials from an independent laboratory. The project page linked from the HuGEM abstract returned HTTP 404 at 12:40 UTC on 4 December. Table VI in the preprint was available. Record both the conditions and the observed event when adding a result to this article. [Authors' preprint and project link](https://arxiv.org/abs/2612.05026)
