# What a robot-data price buys, and what a cube trial counts

This review started from editorial revision `a33ce0d1669e` on 6 December 2026. The public homepage and locomotion article responded, and upstream main was `f4e939cd0f49`. Main then received simulator-search change `bdceb973eb89`, which the editorial branch incorporated. The changes are on the editorial preview.

## Reading the price

The 5 December English headline puts robot data at RMB 20 per hour. In the underlying Chinese account, Fan Junchen gives RMB 15 to 20 as the low end for first-person footage, down from a reported RMB 300 to 500. He separately reports worker pay as low as RMB 5. Neither article supplies a market average or a series of purchases for comparable footage. The source checker now reads OFweek’s GBK encoding and matches the Chinese headline against the citation. Later that morning OFweek’s hostname repeatedly failed to resolve. The guide links to Fan’s bylined text on The Paper, where both figures and the original outlet credit can be checked. The weekly review now identifies the URL and connection error when a source is unreachable. [4 December copy on OFweek](https://robot.ofweek.com/2026-12/ART-8321205-8420-30715043.html) · [Fan’s article on The Paper](https://www.thepaper.cn/newsDetail_forward_34623524) · [5 December English account](https://robotbelt.com/robot-data-prices-crash-from-rmb-500-an-hour-to-rmb-20-6/)

Yoni Rechtman’s 4 December essay remained the latest item in his newsletter. He describes a business earning money from records of work it already does. One concrete question for that business is who may sell a second copy. Kinetic Blocks records the supplier’s right to sell to multiple buyers separately from the buyer’s rights. Its Commercial Standard terms allow commercial use of trained models and restrict resale of the recordings and distribution of a model that could reconstruct them. A second license to the same 100 hours adds a customer and zero hours of filming. [Slow Ventures partner Yoni Rechtman](https://99d.substack.com/p/building-an-incidental-producer) · [Kinetic Blocks agreement, clauses 1 and 3 and annex C.1](https://www.kineticblocks.com/agreements/dla/read)

The other December writing raised different questions. Core Matter’s interview with Animesh Garg asks whether factory data connects an action to a later test result. KGeN’s X article points to a wrist-camera gain. In the underlying experiment the two setups finished 18 and 29 out of 100 physical attempts. Those findings already have worked examples in the market guide. The weekly review now also checks Fan’s two units and the marketplace agreement directly. [Core Matter interview](https://read.corematter.com/p/microagi-animesh-garg-robotics-data) · [Michelle Sun’s December X article](https://x.com/michellelsun/status/2127768892579913926) · [KGeN on X](https://x.com/KGeN_IO/status/2128807547243037083) · [Human Archive experiment](https://www.humanarchive.ai/hard3.html)

## Counting a physical trial

OpenAI tested its largest policy with ten runs per sensing setup. Both used cameras to locate the cube. One also read the face angles from the cube’s internal sensors. Each run started solved and attempted the same scramble, comprising 26 face rotations and 17 whole-cube flips. After a complete sequence, the trial continued with the moves reversed, up to 50 steps. Table 21 lists each run’s step count in sorted order. Counting the runs that reached or exceeded each threshold reproduces table 6. [OpenAI paper, table 6 and appendix D](https://arxiv.org/pdf/1910.07113)

| Runs reaching the threshold | Cube sensors and cameras | Cameras alone |
| --- | ---: | ---: |
| At least 22 steps | 6 of 10 | 2 of 10 |
| At least 43 steps | 2 of 10 | 0 of 10 |

The reader now changes the threshold while both setups stay visible. Each filled square represents one physical attempt. The method disclosure includes the full comparison with scripts disabled. [Phone, halfway selected](2026-12-06-cube-trials-phone.jpg) · [Desktop, full sequence selected](2026-12-06-cube-trials-desktop.jpg)

## Reading the sensor

Isaac Lab’s 6 December changelog collects the 5 December contact-filter fix already covered in the digital-twin article. The two-cube test compares the top cube’s total normal contact force with its force against the lower cube. They agree because the lower cube is its only contact. The lower cube also touches the floor, which the two-cube filter leaves out. The revision adds that distinction to the existing lesson. The evidence is an upstream simulation test. [Implementation and assertions](https://github.com/isaac-sim/IsaacLab/blob/061fa8bd3be5c2a51e76158bd9c8fcfec62dc47d/source/isaaclab_ov/test/sensors/test_contact_sensor.py#L413-L481) · [6 December changelog](https://github.com/isaac-sim/IsaacLab/commit/b394817136b0411788b3498fe132b548298e7e73)

## What a reader can see on a phone

At 320 CSS pixels, 113 visible SVG labels fell below 10 pixels in the original export. The smallest measured 9.65. At 360 pixels seven text boxes crossed their drawing boundaries. We gave the plots some of the page gutter and added space around the affected labels. Visual inspection exposed two more problems the bounding boxes missed. A line ran through the EgoScale axis title, and two action diagrams drew a bar through the text for an unavailable input. The projected value now sits below the EgoScale plot. The two action cells show “No input.”

After a static build, `node scripts/review-plot-labels.mjs /tmp/robot-wiki-labels.json` measures visible SVG text at 320, 360, 390 and 1,280 pixels. Across 63 figure routes, the revised export contained 133 placements of 127 distinct figures. Forty figures had visible SVG text at rest. The weekly sweep records the stage, text, rendered size and distance outside the drawing for each finding.

The first sweep sometimes counted the public-company map before it filled its column. The map draws a narrow layout first, then uses the available width to decide which company names fit. The audit now waits for the map and the funding timeline to finish resizing before it measures or photographs them. At 320 pixels the company map showed 20 labels. At 1,280 it showed 68, with a minimum size of 12.01 CSS pixels in both cases.

Keyboard checks switched both cube thresholds and opened the source notes. A separate check opened the results with scripts disabled. The existing [figure inventory](2026-12-04-figures.md) records the teaching question for each figure.

Taste 2.0.0 (`f624f37a8c65`) was run before and after the changes. The locomotion article retained eight whole-page findings and seven warnings, including small type, framing rules and image coverage. The six changed UI sources returned the same seven findings and one warning as their baseline, all in the shared stage stylesheet. Desktop and phone screenshots were examined after both revisions.
