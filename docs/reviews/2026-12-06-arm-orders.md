# What an arm price buys and what a wrist camera changes

Reviewed on 6 December 2026 against upstream `f4e939cd0`, the published Hardware Taxonomy page and the previous editorial export.

## Following the data-market articles

KGeN’s 4 December X article led to Human Archive’s camera experiment. The head-camera policy finished 18 of 100 physical attempts. Adding wrist vision during training and execution raised that to 29 of 100. Both used the same clips and ten robot demonstrations per task. The wrist policy grasped fewer objects, 46 versus 56. The market guide now explains what a buyer can infer about an extra camera. [KGeN on X](https://x.com/KGeN_IO/status/2128807547243037083) · [Human Archive’s five tasks](https://www.humanarchive.ai/hard3.html)

The same post led to Mecka’s attempt records. Across 538 physical trials, the controllers signalled completion 222 times. Reviewers accepted 143 of those runs as complete. The RoboJev article uses the remaining 79 to explain how a buyer could accept an unfinished task. Mecka did not run RoboJev on these videos. [Mecka’s graded attempts](https://www.mecka.ai/blog/wetlab-three-models#all-runs)

Slow Ventures’ Will Quist wrote about robot leases and resale. Slow also identifies Coco Robotics as a portfolio company. We followed that connection to BlindSquare, which describes receiving obstacle observations from delivery robots to warn pedestrians. Neither party disclosed a training-data license or a price. We checked Slow’s public archive, Sam Lessin’s 1 December letter and indexed X articles via Context.dev. The searchable public posts are a partial record. [Quist’s essay and original X post](https://snailmail.slow.co/p/will-quist-lets-build-robots-that-eat-the-world) · [Slow on Coco](https://snailmail.slow.co/p/deep-tech-isn-t-your-get-out-of-software-free-card) · [Lessin’s letter](https://wlessin.com/newsletters/2026-12-01) · [BlindSquare’s account](https://www.blindsquare.com/2026/10/29/how-delivery-robots-can-help-blindsquare-users-navigate-more-safely/)

The market guide places completed deliveries beside conditional orders and replaces its duplicate ten-row dataset table with examples of commercial-use terms, inherited licenses and download gates. The dataset comparison holds the sizes. The weekly publisher check now includes Mecka’s research posts alongside Slow Ventures and five other indexes.

## Following the hardware prices

- The SO-101 US parts lists total $121.94 for one follower and $229.88 for both arms. Koch v1.1’s leader costs $199 in parts and its follower costs $278. [SO-101 parts at the checked revision](https://github.com/TheRobotStudio/SO-ARM100/blob/141aea7bcac2744d92998e30268c413202a56f96/README.md#sourcing-parts) · [Koch parts at the checked revision](https://github.com/jess-moss/koch-v1-1/blob/1a553e1fa7d5404b51bbd83b99b0f7eba54888e0/README.md)
- Seeed’s default selection totals $297.31 for the servo kit, printed parts and USB camera. Its assembled leader and follower cost $299 from China or Germany and $316.99 from the US warehouse. The unassembled product page gives conflicting stock information, so the guide leaves availability open. [Configured kit](https://www.seeedstudio.com/SO-ARM101-Pro-Unassembled-Bundle.html) · [Assembled pair and warehouses](https://www.seeedstudio.com/SO-ARM-101-Assembled-Kit-Pro-p-6691.html)
- Trossen’s $4,545.95 base price buys one arm. The separately listed leader and follower total $9,681.90. The guide, article, plotted values and accessible chart table now agree to the cent. [Trossen’s order options](https://store.trossenrobotics.com/products/widowx-ai)
- All 16 plotted values were traced to 12 listings or launch announcements. The G1 maker abbreviates $13,500 as $13.5K. LimX announced 158,000 yuan in July 2025. The chart identifies $21,800 as the approximate dollar equivalent reported at the time. The dated list includes past launch prices. [Unitree’s store](https://shop.unitree.com/collections/humanoid-robot/products/unitree-g1) · [LimX’s launch](https://www.limxdynamics.com/zh/news/BK000022) · [Contemporaneous conversion](https://technode.com/2025/07/31/limx-dynamics-launches-humanoid-robot-limx-oli-starting-at-21800/)

## Reading the comparisons

At 390 pixels the original arms table extended 538 pixels beyond its container, cutting off price notes and every source. On desktop the last column also clipped. The revised catalogue links each product name to its source. A phone reader can keep the name in view while choosing price, joints, category, availability or distinguishing features. A rendered check caught the sort caption below the entire table. It now appears above the rows. The compact price notes read from the left margin.

Chromium returned the expected products for all 1,080 combinations of the four hardware filters. Of those combinations 223 had results and 857 correctly offered to clear the filters. Chromium and Firefox exercised the field selector, keyboard, reset, source links and sort order. The native selector also worked with scripting disabled. The table fit at 320, 390, 768 and 1,280 pixels. The dataset comparison retains its seven selectable fields. [Phone screenshot](./2026-12-06-hardware-phone.jpg) · [Desktop screenshot](./2026-12-06-hardware-desktop.jpg)

The corpus sweep covered 71 articles and all 2,485 article pairs. All 50 live numerical checks matched, including four new comparisons with parts lists, order variants, physical camera trials and human grades. At 390 pixels 21 of 270 visible tables still required horizontal scrolling. At 320 pixels 80 did. The scheduled review checks seven publisher indexes and 143 project repositories. A first-time reader study remains outstanding.

The A3 standards store blocked the automatic source-title check. ANSI’s public catalogue confirms the three-part industrial robot standard and the scope of its US supplement. Its catalogue entry does not give the approval date printed on the A3 listing. [ANSI’s three-part catalogue record](https://webstore.ansi.org/standards/ria/ansia3r15062025partspart)

Taste 2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246` supplied the source lint and browser inspector. The hardware catalogue cleared the horizontal-scroll warning. The full article still drew six findings for numerical typography, rules, outlines, body size, small labels and the phone statistic headings. The source lint passed. The narrower table no longer accounts for the cluster of small price notes. [Earlier figure-by-figure inventory](./2026-12-04-figures.md)

To reproduce the checks, build the production export with `npm run vercel-build`, run `npm run review:corpus -- --live --out-dir <review-directory>`, and run `npx playwright test tests/e2e/catalog-filter-readiness.spec.ts` against the site.
