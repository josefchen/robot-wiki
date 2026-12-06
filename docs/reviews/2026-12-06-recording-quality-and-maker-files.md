# What a robot-data quality check can see

On 6 December the public wiki picked up the controller-clock correction from upstream `e0ab1bb3cc3a`. The editorial edition includes it. The paper’s four-step example uses four queued commands and takes the fifth from the fresh plan. [Public article](https://robot-wiki.com/manipulation/realtime-execution/) · [Diagram and timing convention](https://arxiv.org/html/2506.07339v2#S2.F3)

## From an investor’s post to a recording

Slow Ventures partner Yoni Rechtman’s newest newsletter entry was his 4 December essay about companies that can license data from work they already do. His X post followed two minutes later. The market guide already explains the idea with Rivian’s working assembly lines. It now links to the original post and follows a buyer’s quality check through to a recording. [Author’s feed](https://99d.substack.com/feed) · [4 December essay](https://99d.substack.com/p/building-an-incidental-producer) · [Original X post](https://x.com/yrechtman/status/2128851141639151668) · [Market guide](../../content/data-hardware/data-market.mdx)

Datum’s 4 December check returned a 404 for metadata at the top of NVIDIA’s Human-1M-100K repository. The pinned revision has three LeRobot sample folders. The motorcycle-brake sample contains one episode, two camera streams and 1,799 rows in its frame table, indexed from 0 through 1,798. The last timestamp is 59.93 seconds at 30 Hz. The public 12-second preview shows a person working at the wheel. Readers can now reproduce the episode count in the dataset article. [Datum’s check](https://datumrobotics.ai/d/nvidia__PhysicalAI-Human-1M-100K) · [NVIDIA’s sample](https://huggingface.co/datasets/nvidia/PhysicalAI-Human-1M-100K/tree/7e312e654818d1e0d3ebec3b78e50ee833b429f8/samples/lerobot/stereo_repair)

Pantheon’s Argus supplies a different check. In its three-minute factory clip, hands and a small frame are visible at 140 seconds. A camera-fault annotation begins at 153.5 seconds. At 164 and 176 seconds, the camera shows overhead fixtures. The episode’s completion field is empty. The program lists a medium-severity issue in 10 of its 112 selected Egocentric-100K clips. The open-project guide gives the timestamps for replay and links the Apache-2.0 annotation code at its 3 December revision. [Clip and timeline](https://pantheon.inc/data-board/?ds=egocentric100k&ep=episode_factory_197_worker_022_0138.json) · [Episode selection](https://d2j8yqjgvx2cuf.cloudfront.net/20261001-c2a8ee64/data/lists/egocentric100k.json) · [Argus code](https://github.com/Pantheon-Industries-Inc/argus/tree/1085e027ea8be774c1f655001537d94c5bf403eb)

## Which terms go with the model?

The restricted maker-file table extended 296 pixels past its reading column on a 640-pixel screen. It still extended 168 pixels at 768 and 36 at 900. The revised compact view places the terms and limiting clause directly below the maker and source. For the UR3e download, the source now has a readable name and a checked date. ORCA’s mechanical files and simulator descriptions keep their separate CC BY 4.0 and MIT links.

All four tables fit at 320, 390, 640, 768, 900, 1,024 and 1,280 pixels in Chromium. A second pass caught and corrected five pixels of overflow on the smallest screen. Body text and limiting clauses are 16 pixels. Dates and secondary text are 14. The screenshots show where the reader can follow the licence with the keyboard. [Phone](2026-12-06-maker-files-phone.jpg) · [Tablet](2026-12-06-maker-files-tablet.jpg) · [Desktop](2026-12-06-maker-files-desktop.jpg)

## Repeating the review

Build the edition with `npm run vercel-build`. Run `npm run review:corpus -- --live --out-dir /tmp/robot-wiki-review` to compare the corpus, inspect the rendered tables and figures, and check the active source list. The two new source checks follow NVIDIA’s sample directory and Pantheon’s counted fault. The workstation timer runs on Mondays at 07:15 UTC.

Run `node scripts/review-figures.mjs /tmp/robot-wiki-figures 390` and repeat at 1280. The capture now scrolls each figure into view before recording its first explanation and waits for the diagram to paint after each control change. The trajectory-stitching diagram writes its result on an animation frame even in reduced motion. Reading it earlier could pair “Copy one run” with the other route’s result. [Teaching questions by figure](2026-12-04-figures.md)

The no-script layout test follows the UR3e source to its terms by keyboard at four widths and checks both ORCA licences. Run `npx playwright test maker-files-layout.spec.ts --workers=1`. Taste 2.0.0 at `f624f37a8c65` was used with its existing-site review. Source lint cleared the register component. The shared stylesheet has the same 24 failures and three warnings as before the change. The long table and the two model stills are visible in the full-page inspection.
