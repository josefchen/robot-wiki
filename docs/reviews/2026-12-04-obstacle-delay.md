# How much time is left when the camera reports an obstacle?

4 December 2026. Upstream main and the last successful production deployment both pointed to `3a543a60b5c5d0f3739117f22dbe561670521abe`. The production deployment succeeded at 02:05 UTC on 24 November. The public site listed 60 articles and dated its robotics overview 20 November. The changes in this entry are local to the editorial branch. [Published drone article](https://robot-wiki.com/adjacent/drones/) · [Published overview](https://robot-wiki.com/now/) · [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe)

## What the two figures taught

The adjustable figure and its four-step companion both chose a new forward speed whenever the delay changed. Even at the longest delay the aircraft always finished its swerve just as it reached the wall. The heading called the result a safe speed. The gauge divided the distance travelled **along** the corridor, but the readout described the second segment as a swerve of several metres. The paper’s sideways displacement is only 0.75 m.

On public desktop and phone, the event-camera preset kept the same delay at every acceleration. It reproduced only one of the four published 8 m event-camera limits. With JavaScript disabled on a phone, moving the slider from 70 to 200 ms left the reading at 69 km/h. The new controls appear when ready to respond. The initial calculation, method and fixed-speed comparison are in the exported HTML.

| Sideways acceleration | Published wiki preset | Study and corrected figure |
| --- | --- | --- |
| 10 m/s² | 14.27 m/s | 13.88 m/s |
| 25 m/s² | 22.26 m/s | 21.94 m/s |
| 50 m/s² | 31.03 m/s | 31.03 m/s |
| 200 m/s² | 59.10 m/s | 62.06 m/s |

In Table I of Falanga, Kim and Scaramuzza, a stereo case holds delay at 70 ms. An event-camera detection depends on image motion, so each acceleration in the 8 m case has its own speed and effective delay. The figure reads the four published speeds and backs out the delay using the study’s equation. The displayed 29, 18, 13 and 6 ms are rounded. The paper prints 12 ms in the 50 m/s² row. The published 31.03 m/s implies 12.87 ms from the equation. A reader who sets a delay by hand can still keep it fixed across all four accelerations. [Study, Section IV-D and Table I](https://rpg.ifi.uzh.ch/docs/RAL19_Falanga.pdf#page=7)

## A comparison a reader can check

Follow the space article’s drone link or open `/adjacent/drones/#sense-avoid`. The old player address now opens a static question. At a fixed 16 m/s, an obstacle 8 m ahead is 500 ms away. The illustrative swerve takes approximately 346 ms. Subtracting a 70 ms delay leaves 430 ms to turn, or 84 ms to spare. Subtracting a 200 ms delay leaves 300 ms, or 46 ms short. The extra delay uses 2.08 m of forward travel. The worked speed and the 200 ms delay are editorial choices. They give the reader two different outcomes while keeping the rest of the encounter identical.

The remaining animation lets the reader watch detection and movement in sequence. A solid segment and a dashed segment show forward distance before and after the report. The written reading gives both distances and the zero time margin. Checking a clearance on a real aircraft requires flight measurements.

## What was measured

- The 2019 paper’s physical test used a ball entering a 2 m sensing range. Its 8 m table reports model calculations. [Study, Sections IV and V](https://rpg.ifi.uzh.ch/docs/RAL19_Falanga.pdf#page=7)
- Chassagnol and colleagues measured individual pixel latency on three cameras. They identify light level, camera configuration and the number of active pixels as factors. A change in one pixel comes before recognizing an obstacle. [NIST measurement study](https://www.nist.gov/publications/pixel-latency-measurements-event-cameras)
- Falanga, Kleber and Scaramuzza’s separate hardware study reports 3.5 ms for the algorithm and encounters at relative speeds up to 10 m/s. The 10 m/s describes how quickly aircraft and obstacle approached one another. [Hardware study](https://pubmed.ncbi.nlm.nih.gov/33022598/)
- On 27 November 2026 Akanbi and Ayomoh published two single simulated encounters, one in each simulator. Their closing paragraph expressly leaves repeated trials, other approach angles and real hardware open. [Primary paper, Results and Conclusions](https://www.mdpi.com/2673-4591/163/1/124)

## Shared heading links

Following the space article’s link to the worked example exposed a second script-free control. The public heading offered “Copy link” before JavaScript could write to the clipboard. A browser that rejected the clipboard request also gave no feedback. The actual heading text was already a working fragment link.

The revised heading keeps that link in the static export. It adds the copy button when the handler is ready. A successful write announces “Copied.” If the browser denies the write, the heading shows the complete section address in a focused field with the text selected. A reader can copy it with the keyboard or the phone’s native menu. The permission to use the clipboard stays with the browser.

## Reproduce the reading path

1. Open the space article, follow “drone obstacle model” with Enter, and read both rows at the original `#sense-avoid` address. The contents link also opens the worked question by name. With scripting disabled, the question and its source material are available immediately.
2. Move up to the corridor. Select each camera and then 10, 25, 50 and 200 m/s². Under “How this was made,” compare each speed with the paper’s 8 m row. With the event camera selected, 25 and 50 m/s² give different delays. Open “Adjust more,” set a manual delay, and change acceleration again. The delay stays fixed.
3. Use Home, End and the arrow keys to move the fixed-delay slider from 0 to 200 ms. For sideways acceleration `u` in m/s², compute `swerve_seconds = 2 × √(0.75 / u)`. Forward speed in m/s is `8 / (delay_ms / 1000 + swerve_seconds)`. The first band equals forward speed multiplied by delay. Together the bands span 8 m.
4. Start the replay, stop it, change a setting during travel, and switch on reduced motion during travel. Each interruption returns the rig to the gate. With reduced motion already enabled, change a camera or acceleration and read the result in the still. Reset restores the 70 ms stereo case.
5. Copy a heading in a normal tab. With clipboard writing unavailable, activate the same button and copy the selected address manually. With scripting disabled, follow the heading text itself. The browser regression also holds scripts in transit, opens the method, and checks that the first camera selection works when the scripts arrive.

From the audit checkout, run the standard build and figure census. The figure review starts its own static server. Its output holds a digest of each route, the control values and readings, and a screenshot per placement.

```sh
npm run typecheck
npm run lint
npm run vercel-build
npm test -- --maxWorkers=4
node scripts/review-figures.mjs /tmp/robot-wiki-figures 390
node scripts/review-figures.mjs /tmp/robot-wiki-figures 1280
```

For heading and bibliography checks, serve `out` locally with `python3 -m http.server 3200 --bind 127.0.0.1 --directory out`. From a second terminal in the same checkout, run these commands. The heading check uses a private Chromium session and compares the address copied by each control with the native section link, including Unicode fragments.

```sh
node scripts/review-heading-links.mjs /tmp/robot-wiki-headings.json 390
node scripts/review-bibliographies.mjs /tmp/robot-wiki-references.json 390 noscript
npx playwright test tests/e2e/motion-written-steps.spec.ts --workers=1
```

## Observed reading paths

- At 320, 390 and 1280 CSS pixels, Chromium matched the four published speeds for each camera. On each viewport the keyboard traversed all 201 whole-millisecond delays at each of the four accelerations. We checked the selected delay, forward speed, length flown before the report, and whether the two bands added to 8 m. That makes 2,412 manual settings plus 24 study settings across the three viewports. Reset restored the initial reading. The changed figure and worked example had zero scoped axe findings at each width.
- In ordinary motion, the replay moved, stopped on command, stopped on a setting change, stopped when reduced motion was enabled during travel, and returned to the gate after a complete run. Firefox at phone width with scripts off and Chromium on desktop with script requests blocked both showed the initial calculation, method and fixed-speed example. During delayed hydration the method stayed open, and the event-camera button worked on its first activation.
- Orca with Chromium announced the event-camera result, forward distances and zero time margin. It read the fixed-delay control with its units. After a clipboard denial, it announced a read-only address field and its selected contents. In a private Chromium session at 390 px, every one of the 490 enhanced section links across 61 articles copied an address resolving to its native section. At all three widths, a rejected clipboard write left the entire section URL selected, with zero scoped axe findings and no page overflow. The final citation sweep checked 2,986 bibliography entries and opened and closed all 1,103 expandable bylines with scripts off.
- The production-style build checked 87 pages, 20,117 link entries, 6,162 section links, 1,926 distinct cited sources and 133 framed placements. It found no unresolved link or missing fragment target. TypeScript, ESLint, both new citation bylines and the eight browser regressions passed. The full component and unit suite passed 6,895 tests across 417 files, with one skipped.

At both 390 and 1280 px, a fresh browser sweep visited all 65 routes containing a figure or prediction. Each yielded 133 screenshots for 127 distinct figure IDs, 480 visible figure controls, and 54 selected answers with feedback across 18 questions. The browser recorded 565 readings from 479 operable controls. Switching from “At execution” to “The attempt” also enabled the remaining episode-time slider. Home showed the reach at 0 s and End showed the outcome at 40 s. All route digests, figure IDs, question counts and screenshot files matched the static export. There were no page exceptions or control errors in the sweep. The 12 loaded 3D lessons have a dedicated record covering 57 steps and 37 prediction options. The evidence files are `site-final-reconciliation.json`, `episode-time.json` and `site-final/{390,1280}/` in the directory below.

## Visual review

Josef’s installed Taste and Redesign skills were version 2.0.0 at `f624f37a8c650b9cc550253104925efe4c8de246`. The layout keeps the existing research article, drawing and typography. In the published views the long preset names wrapped on the phone, and the caption let a forward distance read like lateral movement. The corrected presets give the acceleration in its own units, and both bands name the direction. In the first revision the prose touched the bottom table rule and the result wrapped at 390 px. Shorter headings and a gap below the table fixed both issues. The question now appears in the contents at heading level two. The smallest final viewport fits the intact result text on one line. [Desktop question](2026-12-04-obstacle-desktop.jpg) · [Phone question](2026-12-04-obstacle-phone.jpg) · [Manual section link on a phone](2026-12-04-section-address-phone.jpg)

Source lint had zero findings. The full-page browser inspector recorded five failures and eight warnings on Drones, and four failures and seven warnings on Space. Its rules flag monospaced readings, rules and figure frames across both pages. On Drones it also flags the number of raster images and small type. On Space it flags body size. Both reports also flag a horizontally scrollable row. The worked time-margin table and section-address field fit a 320 px viewport. The phone rig’s fine gauge marks remain difficult to read by eye. Its numerical reading and written comparison carry the result at that size. We have yet to observe first-time readers distinguish forward distance, sideways clearance and a measured flight margin.

The raw screenshots, per-route digests, keyboard records, Orca output and inspector reports are in the sibling directory `../interaction-audit-evidence-dec04/avoidance-latency/`. The inspector used its original probes and rules with the recorded Playwright transport for Chromium. Its reports are `taste-release/report.json` and `taste-space/report.json`. The latest source lint and installation check are `taste-lint.log` and `taste-doctor.log`. The node and browser paths are recorded there.
