# What changed when only the scorer changed?

On 4 December 2026, Robot Wiki’s public deployment still served revision `3a543a60b` from 24 November. Its robotics overview was dated 20 November. This pass began at local revision `c5c6fc52b`. The evaluation article in that draft used a rise of 0.79 points to illustrate a scoring change. Both the simulated environment and the scoring code changed in that comparison. [Public overview](https://robot-wiki.com/now/) · [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe)

## Reproduce the comparison

RoboDojo published one row per solution for three experiments on matched starting layouts. The 12 leaderboard models averaged five dimensions. The team’s internal solution averaged four, omitting Open. The comparison used seed 0, with 25 layouts per task for ten solutions and 15 for the other three. Matching the starting layouts does not establish that the trajectories were identical. The authors’ old-scoring branch retained shared repairs and the updated handling of invalid layouts. [RoboDojo report, sections 2.1 and 5.2](https://robodojo-benchmark.com/report/simulation-lessons) · [Original scoring rules on the repaired simulator](https://github.com/RoboDojo-Benchmark/RoboDojo/tree/2a81cba45bd68ed5d99d92e4e82f42da73f8159e) · [Revised comparison version](https://github.com/RoboDojo-Benchmark/RoboDojo/tree/498efa14b9ef6a87f7ea225367c8fb0ed55acb9f)

The [13 published rows](2026-12-04-robodojo-scores.tsv) give WallX 42.67 points in the original environment, 49.35 in the updated environment under the original scorer, and 49.13 under the revised scorer. Switching the scorer in the updated environment lowered the score by 0.22. Changing both raised it by 6.46. Sorting the 12 public models under each scorer also reverses seventh and eighth place. MachEmbodied-U0 moved from 17.40 to 17.55 and Xiaomi Robotics 1 moved from 17.54 to 17.40. These are reported simulation scores and observed ranks from this sample.

| Solutions | Original environment and scorer | Updated environment, original scorer | Updated environment and scorer | Scorer change with environment fixed |
| --- | ---: | ---: | ---: | ---: |
| 12 leaderboard models | 22.75 | 23.75 | 23.61 | −0.14 |
| All 13, including the internal solution | 27.12 | 28.32 | 27.91 | −0.40 |

To reproduce the last column, subtract the two scores within each solution and then take the mean. The individual scores are already rounded in the report. Subtracting the rounded means for all 13 gives −0.41. Averaging the differences between the published rows gives −0.40462, which rounds to the team’s −0.40.

```sh
python3 - <<'PY'
import csv
from decimal import Decimal
from statistics import mean

with open("docs/reviews/2026-12-04-robodojo-scores.tsv") as source:
    rows = list(csv.DictReader(source, delimiter="\t"))
for cohort in ([row for row in rows if row["cohort"] == "leaderboard"], rows):
    delta = [Decimal(row["updated_sim_revised_scorer"])
             - Decimal(row["updated_sim_original_scorer"]) for row in cohort]
    print(len(cohort), round(mean(delta), 5))
PY
```

The egg task explains the unit. Four eggs released correctly with the lid open earn 90 points. Completion also requires closing the lid and returning the arms. Both versions checked height. The updated task tests whether the egg’s enclosing box fits a marked volume. The team also reports correcting an early revision which rejected some properly seated eggs. The table and egg rule answer different questions. The table pools tasks and the report supplies no hardware measurements for the comparison. [Earlier task](https://github.com/RoboDojo-Benchmark/RoboDojo/blob/c3af1ac6ad7302c0c09d17f4b050fd3a5c68c921/task/RoboDojo/tasks/fill_egg_holder.py) · [Task at the 1 December public revision](https://github.com/RoboDojo-Benchmark/RoboDojo/blob/87c83151bcd040c9d22dfeb81873321b60e4f477/task/RoboDojo/tasks/fill_egg_holder.py) · [Authors’ correction](https://robodojo-benchmark.com/report/simulation-lessons)

## What counts as exposure on the road?

Waymo’s 19 November filing covered 4,488 potentially affected automated driving systems. It documented route restrictions as an interim response to entries into closed freeway lanes. NHTSA’s 23 November acknowledgment still described a final remedy as under development. The autonomous-vehicles article asks what a car could have encountered on the miles in a safety claim. It now gives the recall alongside the earlier school-bus investigation. The overview keeps the 17 November public statement and the 19 November filing together, with a source for each. No later final remedy or evidence measuring closed-lane performance was verified in this pass. [Waymo’s Part 573 filing](https://static.nhtsa.gov/odi/rcl/2026/RCLRPT-26E086-1357.pdf) · [NHTSA acknowledgment](https://static.nhtsa.gov/odi/rcl/2026/RCAK-26E086-9086.pdf) · [17 November company and DMV statements](https://techcrunch.com/2026/11/17/waymo-suspends-freeway-rides-nationwide-after-california-dmv-order/)

EMR’s submission history still listed its 2 December version. The project’s December material describes kinematic retargeting and links to code, data and a demonstration video. I found no measured physical tracking result on those pages that would change the article’s treatment of the 1.4 mm foot crossing. [Version history](https://arxiv.org/abs/2612.03948) · [Authors’ project page](https://rcl-robotics.github.io/emr-project/)

## Reading it in the browser

1. Open **Data, Hardware & Evaluation**, then **The Robot Learning Stack**. In the section about reporting conditions, follow **Compare WallX under two scoring rules**. The destination opens at the scoring question. The three rows fit at 320, 390, 640 and 1280 CSS pixels.
2. Read across the last two rows. Use Tab to enter and leave the named table region. Open the egg task’s source number. Desktop jumps to the reference list. On a phone the source opens inline and offers a link to the full reference. With JavaScript disabled, the number links directly to the reference.
3. In **Now**, follow **What changed**. Find the mean for the 12 public models and the two sources on the 19 November recall. On a phone, the date and source links move into the two visible columns. Open **Autonomous Vehicles** from **Adjacent Domains**, read the recall and then the hypothetical zero-death mileage figure. The article identifies the recall filer as Waymo.

I followed those paths in Chromium with keyboard, touch, reduced motion and JavaScript disabled. The static score table and explanation were present in every mode. Orca announced the three column headings, then 42.67, 49.35 and 49.13 down the score column. Moving left on the final row announced the revised scoring rule and updated simulator. The table also fit at native 200% zoom. First-time readers have yet to explain the two comparisons unaided.

I examined the desktop and phone renders, shortened the egg example and fixed the citation that originally displayed as “LLC 2026.” I then checked fresh renders of the scoring, learning-stack, driving and overview sections. The score columns align on both the desktop and phone captures. [Desktop section](2026-12-04-scorer-desktop.jpg) · [Phone comparison](2026-12-04-scorer-phone.jpg)

Josef’s Taste and Redesign skills used v2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246`. Source lint reported zero failures and one warning for existing wording elsewhere in the overview data. The real-browser inspector used its Playwright transport. It reported seven failures and seven warnings on the evaluation article, six and seven on the learning stack, six and eight on autonomous vehicles, and six and three on the overview. The inspector flags the wiki’s ruled tables and small labels. Long desktop lines and small source text remain legibility concerns.

The production export checked 134 figure placements, 60 articles and 19,822 internal links across 86 pages. Type checking, project lint and 2,187 tests in the 12 relevant unit and component suites passed. The complete reading-path script, source captures, screen-reader transcript, screenshots and inspector JSON files are in `../interaction-audit-evidence-dec04/scorer-review/` beside the checkout. To repeat that script, serve `out/` on port 46937 and run `node ../interaction-audit-evidence-dec04/scorer-review/read-path.cjs` from the project directory.
