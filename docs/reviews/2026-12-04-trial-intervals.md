# Reading two robot trial counts

On 4 December 2026, the latest verified production revision was still `3a543a60b` from 24 November. Its overview carried a 20 November date. This follow-up started from the audited local revision `0a1348998`. On a 390-pixel screen, selecting 300 trials gave an overlap of two points. The four endpoints were missing from the visible text and the drawing’s description. The blue mark answered “where do the ranges overlap?” but a reader could not use it to report how precisely either rate was estimated. [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Published article](https://robot-wiki.com/data-hardware/evaluation-crisis/) · [Original inventory](2026-12-04-figures.md)

## Try the comparison

Open *The Evaluation Crisis* and find “A small sample can reverse the ranking.” Choose **Adjust more**, then **Reset**, then each trial count. Increasing the count extends each policy’s original sequence. **Run the trials again** draws another sequence at the same fixed success rates.

| Trials per policy | 70% model, passes and observed rate | Its 95% interval | 85% model, passes and observed rate | Its 95% interval |
| --- | --- | --- | --- | --- |
| 10 | 9 of 10, 90% | 55.5% to 99.7% | 9 of 10, 90% | 55.5% to 99.7% |
| 50 | 39 of 50, 78% | 64% to 88.5% | 43 of 50, 86% | 73.3% to 94.2% |
| 300 | 224 of 300, 74.7% | 69.3% to 79.5% | 246 of 300, 82% | 77.2% to 86.2% |

Reset again and rerun twice at 10 trials. On the first rerun, all ten attempts pass for the 85% policy. Its lower limit is 69.2%. On the second, the 70% policy wins eight passes to six. Each outcome is a seeded simulation of independent attempts. Real robot rollouts can share an operator, starting scene or hardware fault.

The two calipers use equal-tailed Clopper-Pearson intervals for the individual policies. I compared every possible tally at 10, 50 and 300 attempts with SciPy’s beta quantiles. Across 726 endpoints, the largest absolute discrepancy was below 0.000000000001 in probability units. An independent sum over the pairs of binomial tallies also reproduced the chance of a tie or win for the weaker policy. Those chances were 29.09%, 4.39% and about 4.91 per million. The method note now specifies which policy’s full interval is above the other when quoting odds of separation. [NIST’s binomial interval definitions](https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/propconf.htm)

At 300 attempts, the observed lead is 7.33 percentage points. Newcombe’s method 10, without continuity correction, gives a 95% interval for the stronger policy’s lead of 0.73 to 13.86 points. This answers a different question from either caliper. Both limits are positive even though the calipers overlap, and this sample’s interval misses the known 15-point gap. A simple reproducible calculation follows. [Newcombe’s paper](https://pubmed.ncbi.nlm.nih.gov/9595617/) · [Schenker and Gentleman on interval overlap](https://hero.epa.gov/reference/90301/)

```python
from math import hypot, sqrt
from statistics import NormalDist

def wilson(p, n):
    z = NormalDist().inv_cdf(0.975)
    scale = 1 + z**2 / n
    center = (p + z**2 / (2*n)) / scale
    half = z * sqrt(p*(1-p)/n + z**2/(4*n**2)) / scale
    return center - half, center + half

strong, weak = 246/300, 224/300
low_s, high_s = wilson(strong, 300)
low_w, high_w = wilson(weak, 300)
gap = strong - weak
print(100*(gap - hypot(strong-low_s, high_w-weak)),
      100*(gap + hypot(high_s-strong, weak-low_w)))
```

## Evidence that changed the articles

- **Counting hardware failures.** ArmnetBench released 600 human demonstrations and 3,118 policy rollouts on SO-101 arms. The authors report a failure rate of 73% among the policy rollouts. The previous sentence attached that percentage to all 3,718 episodes. [ArmnetBench data note, 19 November revision](https://arxiv.org/abs/2611.03168v2)
- **Choosing a leaderboard winner.** Yang, Xia and Hu reanalyzed a fixed RoboTwin leaderboard. One entry led another by 14.70 points on clean scenes and trailed by 26.12 on randomized scenes. The clean-scene leader loses the weighted comparison once randomized scenes receive more than 14.70 / (14.70 + 26.12), about 36% of the total. This is a change in what the score measures, with every underlying score held fixed. [Authors’ 1 December analysis, section 3.6.2](https://arxiv.org/html/2612.01333v1#S3.SS6.SSS2)
- **Timing a failure alarm.** Shangguan, Song and Fitzgerald studied three policies in LIBERO-based simulations. For π0.5, their mean first-alarm time was 13.1% of episode length among correctly detected failures, with the threshold calibrated for a 10% episode-level false-positive rate. The publication measures detection timing. Hardware recovery and the time a person needs to intervene remain separate questions. The reliability article and the robotics overview now explain the denominator. The overview dates this evidence to 3 December, when the preprint was submitted. The November GR00T 2 release is still documented in the overview’s delivery table and the data article. [Authors’ table 5](https://arxiv.org/html/2612.06308v1#S6.SS2) · [Submission record](https://arxiv.org/abs/2612.06308)

## Reading and verification

The tested reader-facing source is `32899552d` on `editorial/interaction-audit-dec04`. The revised figure presents the model rates, observed rates, pass counts and numerical intervals in a native HTML table. Partial runs show only trials logged so far. Switching on reduced motion during a run completes it immediately. The first settled table is present in the static HTML. A text summary names the policy that led or reports a tie.

The browser run used 1280, 390 and 320 CSS pixels. It exercised the presets, reruns, keyboard focus, touch, Reset and the method disclosure. A 390-pixel browser with scripting disabled exposed the starting results and the worked example in the article. At a 640-pixel viewport and 200% root text size the table text grew to 28 pixels and reflowed. A separate headed Chromium window was zoomed to 200% using native keyboard input.

Orca 42 and Chromium ran on a private Linux display. With the 300-trial control focused, Enter produced one settled result. Orca’s next-table command reached “Simulated policy results.” Alt+Shift+arrow keys moved between the two columns and through the counts, observed rates and interval endpoints. On the first pass, Orca joined the percentage and row label into “70%back row.” Each heading now has one spoken phrase, “70% policy, back row” or “85% policy, front row.” The speech transcript included “69.3% to 79.5%” and “77.2% to 86.2%.” The desktop and phone reading-path check also followed the home page’s update links to both articles, opened the references, and verified the primary source in the new overview row.

Visual review used Josef’s taste and redesign skills at v2.0.0, commit `f624f37a8c650b9cc550253104925efe4c8de246`. The first render put the summary against the far right on desktop and broke the phone column headings across awkward lines. The next render aligned the summary with the table and put “back row” and “front row” under the rates. At 320 pixels the interval endpoints wrap within their own cells. The table, legend and results scale with the reader’s text size.

The pinned source lint recorded the same two monospace findings and eight warnings on the starting and revised figure files. The pinned browser inspector ran in Chromium through the Playwright transport. Its reports list seven failures and seven warnings on the evaluation article, six and seven on reliability, and six and three on the overview. The existing small caption text, reading width and dense overview tables still merit a site-wide reading-size review. All three pages fit horizontally at both widths.

The production build passed its checks on 134 figure placements, 86 pages, 19,805 internal links and 60 articles. Type checking and project lint passed. The full unit and component suite passed 6,865 tests across 417 files, with one existing skip. Its two final runs used `--shard=1/2` and `--shard=2/2`. Both exited successfully.

Run `npm run refresh`, then `node scripts/check-article-boxes.ts`, `node scripts/check-article-sources.ts`, `npm run typecheck`, `npm run lint` and `npm test -- --maxWorkers=3`. For a quick check of just the affected components and model, run `npx vitest run tests/component/trial-tally.test.tsx tests/unit/now.test.ts tests/component/now-page.test.tsx`. The local evidence folder is `../interaction-audit-evidence-dec04/trial-intervals/`. It includes `browser.cjs`, `browser.json`, the desktop and phone images, `verify-intervals.py`, `numbers.json`, `orca-session.sh`, `orca-transcript.json`, `reading-path.json` and the three inspector reports. The browser and Orca scripts run from the repository root against the static export served at `127.0.0.1:46326`.

First-time readers have yet to try the prediction and explain what overlapping intervals tell them. The grasp figure’s eight planar pulls and the smallest labels in the other charts also await reader sessions.
