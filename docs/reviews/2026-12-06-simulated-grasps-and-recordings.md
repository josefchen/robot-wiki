# What counts as a robot recording?

On 6 December 2026 we compared the public wiki and upstream main at `5d8944aac852` with editorial revision `c4548c6184fd`. The public data-market article was available. The open-project guide was in the editorial edition. [Previous review](2026-12-06-recording-quality-and-maker-files.md)

## What a data buyer pays for

Yoni Rechtman’s latest Slow Ventures essay in his feed was his 4 December piece on businesses that can license data from their everyday work. On X he credits Shelby Newsad, who examined what happens when a buyer needs the supplier to perform separate experiments. Animesh Garg’s 4 December interview describes how a factory might record contact forces, task completion and inspection results. The market guide uses the warehouse example to ask who had to do extra work. Neither newsletter discloses a market-wide price. [Rechtman’s essay](https://99d.substack.com/p/building-an-incidental-producer) · [His reply on X](https://x.com/yrechtman/status/2128898274669334939) · [Newsad’s essay](https://shelbyann.substack.com/p/the-sirens-of-data-sales) · [Garg’s interview](https://read.corematter.com/p/microagi-animesh-garg-robotics-data)

PyRUA-DataFarm’s table 4 prices one hour of synchronized robot motion with three camera views. Averaging the five task rows gives $107 for the first generated hour of a new task and $81 for a further hour. The first hour ranges from $79 for opening a drawer to $132 for folding a towel. The North American teleoperation comparison prices labor per usable hour. In the Chinese supplier section, quoted prices, collection costs and workers’ hourly pay now have separate headings or labels. The worker and intermediary pay ranges in the Cailian investigation span different projects. [Paper and cost rows](https://arxiv.org/html/2611.05320v1#S6.T4) · [Cailian reporting](https://m.21jingji.com/article/20261111/herald/4fb59aec91c1d17ef8059497e7a2b001.html) · [Market article](../../content/data-hardware/data-market.mdx)

## Reading the cereal clip

The DataFarm branch added the RealBot-01 clip at 08:06 UTC on 6 December. We decoded the 326 frames and inspected the sequence alongside its caption. Only the middle panel shows the physical recording. The two surrounding panels show a generated motion and its rendering. The clip cycles through two examples, five episodes passed review and the team reports no training on this batch. Figure 4 of the paper describes a separate hardware experiment on five tasks. With the new tablecloth and coloured light, the policies trained on rendered data completed 87 of 100 attempts. The randomized-rendering comparison completed 21 of 100. [Cereal demo and caption](https://github.com/DAGroup-PKU/PyRUA-Lean/blob/bf52b633065d6b083aa6b339b175c5dc59313e00/README.md#demo-on-another-robot-realbot-01) · [Hardware trials](https://arxiv.org/html/2611.05320v1#S6.F4) · [Transfer article](../../content/rl-sim2real/sim2real-transfer.mdx)

## Replaying a simulated grasp

OpenPhysGraspGen 1.0.0 reached PyPI on 26 November. Its Apache-2.0 code and the CC BY-NC 4.0 dataset have different reuse terms. The December dataset manifest contains 2,749,581 frames across 6,733 selected successful simulated grasp episodes. Grouping the files by episode keeps the paired camera videos from counting twice. The stronger test counted 2,593 lifts to 12 cm and 2,561 four-second holds. These are counts within the published selection. A fresh physical success rate requires a record of all attempted hardware grasps. [PyPI release](https://pypi.org/project/openphysgraspgen/1.0.0/) · [Dataset card and counts](https://huggingface.co/datasets/Official-Space-AI/physgraspgen-dataset/blob/a2a510286b0ff9ebb6e41c0a2abea9660f031d81/README.md) · [Benchmark rules](https://github.com/Official-Space-AI/OpenPhysGraspGen/blob/v1.0.0/docs/benchmark/pg-t1.md)

The sponge episode has 375 frames in each camera video at 30 Hz. The trajectory has 751 rows at 60 Hz. Its centroid peaks at step 570, 10.1726 cm above its initial height. In steps 324 through 443 inclusive, the centre rises by at least 5 cm and the bottom by at least 5 mm. That is the two-second window the weaker rule evaluates. Download the linked Parquet file and run the following calculation with PyArrow. [Sponge trajectory](https://huggingface.co/datasets/Official-Space-AI/physgraspgen-dataset/blob/a2a510286b0ff9ebb6e41c0a2abea9660f031d81/trajectories/sponge/sponge-s26266211-d3-e000.parquet) · [Open-project guide](../../content/data-hardware/open-source-robotics.mdx)

```python
from pyarrow import parquet

rows = parquet.read_table("sponge-s26266211-d3-e000.parquet")
height = [point[2] for point in rows["object.centroid"].to_pylist()]
bottom = [point[2] for point in rows["object.bbox_min"].to_pylist()]
step = rows["sim_step"].to_pylist()
print(len(height), step[height.index(max(height))], 100 * (max(height) - height[0]))
window = [i for i, s in enumerate(step) if 324 <= s <= 443]
assert len(window) == 120
assert all(height[i] - height[0] >= 0.05 and bottom[i] - bottom[0] >= 0.005 for i in window)
```

## Finding the experiment on a phone

Searching for “OpenPhysGraspGen” displayed the matching excerpt but sent the reader to the top of a 19-minute guide. The heading was 12,416 pixels below the top on a 390-pixel phone and 6,787 pixels below on desktop. The same result now opens the heading 100 pixels below the top at both widths. Broader searches still open the guide. A reader without JavaScript can reach it through the A–Z index. The structured search suite covers this case alongside ORCA, the two RoboJev projects, paper matches and error recovery. [Phone capture](2026-12-06-grasp-search-phone.jpg) · [Desktop capture](2026-12-06-grasp-search-desktop.jpg) · [Browser regression](../../tests/e2e/search-structured.spec.ts)

The figure and reading-check comparison covered 175 exported placements. One had changed markup, the scanned-twin comparison in the transfer article. We replayed all ten controls across its three figures at 390 and 1,280 pixels. Their recorded outputs matched the starting edition. The review measures what the reader can see and operate. It has no learner comprehension data. [Figure questions and coverage](2026-12-04-figures.md)

## Repeating the checks

Run `npm run vercel-build` then `npm run review:corpus -- --live --out-dir /tmp/robot-wiki-review`. The weekly review recalculates the two cost averages from the task rows and counts the SpaceAI frames and episodes from the manifest. Where an article cites an explicit GitHub branch history, the review checks that branch alongside the default branch. A default-branch-only watch would have missed the cereal demo. The workstation timer runs each Monday at 07:15 UTC. [Dataset check](../../scripts/review-dataset-evidence.mjs) · [Price check](../../scripts/review-market-prices.mjs) · [Branch check](../../scripts/review-source-updates.mjs)

The desktop and phone captures above show the first view after opening the search result by keyboard. The centre height, trial count and two camera links fit in the phone reading column. Taste 2.0.0 at `f624f37a8c65` and its existing-site review were used at 390, 768 and 1,280 pixels. The open-project and transfer pages retained their earlier flags for the shared typefaces, fine rules and image count. The transfer figures also contain labels smaller than 13 pixels. The source lint’s sole warning is inside a previously attributed Digit announcement. In local WebKit runs the reader reached the target, but a Next.js background route request sometimes failed when navigating away. The normal result and the console error were recorded separately.
