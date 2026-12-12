# What robot agents actually did this month

**December 12, 2026** · Research window November 21 through December 12 UTC

If you follow two posts, read [Artificial Analysis](https://x.com/ArtificialAnlys/status/2131542968603668871) and [Robocurve](https://x.com/robocurve/status/2131789585038676179). Both teams tested GPT-6.3 Astra on physical robots. Robocurve publishes all 120 binary outcomes behind its headline. Its bottle judge accepts the cap sitting on the opening. It never checks for a leak.

## Public X posts, ordered by displayed views

These are 19 editorial picks from 98 distinct in-window post links surfaced by Context.dev across 26 public profile feeds. Counts are the rounded displays on the parent posts when retrieved on December 12. X changes those counts and can surface older posts on profiles. A signed-in search ranking was unavailable. This sample favors primary announcements and posts with a specific claim a reader can check. Some widely viewed posts about unrelated products, entertainment and research in other fields are excluded.

[Read the 19 posts with their view counts, evidence and caveats on Robot Wiki](https://robot-wiki.com/now/#robotics-on-x). The [dated selection](../../data/now-posts.ts) supplies the page.

## Three studies to read after the posts

1. [PyRUA-Coder, figure 10](https://arxiv.org/html/2612.17172v1#S5.F10) shows all ten tower attempts. Two operator stops and a broken connection explain why seven reached the pictured order. Count all ten when estimating the chance of getting a tower.
2. [Robot Daily Exam](https://arxiv.org/html/2612.15352v1#S6.SS1) cleared an agent’s workspace overnight. The two models did better with retained files in the simulated restaurant and supermarket. GPT-6.2 Astra was one of the models in this experiment. It predates 6.3.
3. [OneExo, table 3](https://arxiv.org/html/2612.10940v1#S3.T3) separates the source demonstration, generated training examples and physical test pours. Go from 100 to 800 simulated examples and the number of successful pours goes from seven to twelve out of twenty.

## How to repeat the review

The upstream and public baseline was [d7e1ef2b8](https://github.com/josefchen/robot-wiki/commit/d7e1ef2b80b7353518c931c68a8f0500520490f0). A body and figure comparison covered the 71 public articles and 115 news items. The next edition adds an [agentic robotics guide](../../content/frontier/agentic-robotics.mdx), a question about the bottle judge and fourteen news items. [Open projects](../../content/data-hardware/open-source-robotics.mdx) distinguishes code, training data and measured hardware outcomes. [The data market](../../content/data-hardware/data-market.mdx) distinguishes funding, forecasts and purchase prices.

* Query the [arXiv API](https://export.arxiv.org/api/query?search_query=cat%3Acs.RO%20AND%20submittedDate%3A%5B202611210000%20TO%20202612122359%5D&sortBy=submittedDate&sortOrder=descending&max_results=100) in batches of 100. At review time there were 1,850 unique records. The newest returned submission was dated December 10. Later announcements can change that population. An initial title and abstract screen flagged 130 robot-agent candidates. The categories overlap and include false positives. Full-text checks concentrated on work with named tasks, scoring rules and clear simulation or hardware boundaries.
* For X, revisit the linked posts and publisher profiles. Record the main post’s views separately from likes and replies. Exclude unrelated results, deduplicate by status ID and keep the capture date with the count. The reach of a post has no weight in a reliability estimate.
* On the [Robocurve archive](https://robocurve.org/all-runs/), filter for `six-easy-tasks-codex-gpt-6-3-astra-2026-12-11`. Check that every task has trials 1 through 20 exactly once, that the 120 identifiers are unique and that each score is binary. The batch has 105 automatic grades and 15 human labels. The passing IDs are `set-codex63-02da171d` and `set-codex63-7bad775e`, bottle trials 10 and 17. Both were automatically graded. I inspected frames near the end of trials 9 to 11 and 16 to 18. Trial 9 shows why the overhead view can mislead. The two passes are the archive’s automatic decisions. This review did not independently regrade all 120 videos.
* Run `npm run vercel-build` and `node scripts/review-corpus.mjs --live --out-dir /tmp/robot-wiki-editorial`. The weekly checks detect changes to that batch, mismatches in the article and news item, and new work on agentic control, tools, robot-use agents and transfer. The review collects leads for a person to verify before publication.
* At 390 and 1280 pixels, follow the first Six Easy Tasks link from the news table, choose each response, compare the reasons, follow the archive citation and return. At 320 pixels without scripts, open the answer list and follow the citation backlink. Change the ROS camera queue from one slot to ten, then try every arrival count from 0 through 12. A queue at capacity spans nine frame intervals. Reading immediately takes the oldest retained frame. The empty queue must show no age.

## Three comparisons to reproduce

* [Playground’s December 12 entry](https://www.withplayground.ai/leaderboard/models/gpt-6-3-astra) places GPT-6.3 Astra first of three on Six Easy Tasks and first of 44 overall. The third input to its rating is [EFE-98](https://www.withplayground.ai/leaderboard/benchmarks/efe-98), a simulation. In [the sensitivity analysis](https://www.withplayground.ai/leaderboard/methodology), find the row that omits each benchmark in turn. Without EFE-98 the model loses eligibility. The index reuses both physical results, so counting it as another physical test would count the same evidence twice.
* [e2RUA Table 5](https://arxiv.org/html/2612.10501v1#S5.T5) shows 15, 6 and 19 successes for GPT-6.1 Sol in revisions 3, 4 and 5 on the 100 simulated refinement cases. Both later revisions descend from revision 3. The separate group of 25 cases tests transfer.
* [Kinex Table 2](https://arxiv.org/html/2612.12448v1#S5.T2) compares physical bowl stacking on three layouts. Read the wall time column for Kinex Basic and Code-as-Policy. The faster program was developed in simulation before these timed runs.

## What did the first submission miss?

A submission-date search misses new versions of older papers. Two changed titles and a new coauthor led to these checks against the December 9 and 10 revisions. The weekly review now looks up current version numbers for the preprints cited in articles and the news table. It retains the previous number through failed lookups and names the pages to revisit when a revision appears.

* [Zero-Tracker, table C.2](https://arxiv.org/html/2612.05294v2#A3.T2) still gives the same two averages across 27 simulated bodies. [Appendix E.4](https://arxiv.org/html/2612.05294v2#A5.SS4.p2.1) adds ten physical runs. Each used a Unitree G1 on rubber matting. The December 3 entry describes the original simulation result, and the December 9 item covers the hardware test.
* [WorldSimProbe, section 5.4](https://arxiv.org/html/2608.09298v2#S5.SS4) shifts the goal for the video generator. Both policy training sets contain both goals. In the appendix, subtract 25.8 from 50.8 to recover the 25 percentage point gap. The revised paper adds Ning Chen to the byline.
* [Selectable Headroom, figure 4](https://arxiv.org/html/2610.37196v2#S5.F4) separates two estimates. For Cosmos Policy on LIBERO-Plus, choosing on 16 continuations and testing on the remaining one retained 24% of the apparent gain. Choosing and scoring on the same 17 retained 52%. These numbers answer different questions.

## What would change the reading?

Look for the task-level GPT-6.3 scores on AA-Robotics, a seal test on the bottle, an intervention count by laundry mission, and physical trial tables for Unitree’s six pending household skills. New scores on a different harness or model version should get a separate row. A useful market update would document a purchase with acceptance terms and a price per usable hour of failure footage.
