# What moving the cup, shelf and hand teaches

On 4 December 2026, upstream `main` and the latest successful production deployment both pointed to `3a543a60b5c5`. I started the three published lessons in Chromium at 1280 and 390 CSS pixels. In the free-placement steps each offered a draggable object and no keyboard control for its position. Arrow keys on the canvas turned the camera. This follow-up started at local commit `372ac9b2d`. Its source changes are in `e715852c1`, `f3f39b444`, `16ea913a7` and `6abdaaa11`. [Published guide](https://robot-wiki.com/how-robots-work/) · [Deployment history](https://github.com/josefchen/robot-wiki/deployments)

| Reader question | Experiment and result | Limits |
| --- | --- | --- |
| Can the arm reach this cup? | Set its distance from 7 to 60 cm and its angle from −180° to 180°, or drag it. The tip aims 2.5 cm above the rim. Read the signed joint angles when the tip finishes within 1 cm, or its remaining distance when it misses. | The solver changes four joints and tests position alone. The marks on the line show successful targets from a forward sweep at a height of 8.5 cm. The drawing previously extended that sweep over a full circle. Finger orientation and contact would matter to a grasp. |
| Does moving the shelf invalidate the route? | Move the shelf sideways between −20 and 20 cm and in depth between −18 and 28 cm, relative to its initial location. Read whether the previous path hits the shelf, then inspect the result of the new search. | The collision model checks the moving gripper against boxes. The time belongs to this device, layout and search. A finite unsuccessful search leaves the existence of a path open. |
| What is recorded when one arm follows another? | Set the leader target from 9 to 31 cm out and 1.3 to 22 cm high. Lower the hand at the block, lift it and lower it on the circle. The readout gives both modeled tip positions, whether the block is held and the sample count during recording. | The solver can finish a little away from the requested position. The follower normally copies the joint angles after a simulated 0.2 seconds. Reduced motion shows the settled pose when the reader moves the hand. The independent run is a scripted variation. |

### A reach bound readers can reproduce

The base pan joint in the shipped SO-101 model is 3.88353 cm forward of the origin. At a cup position of 56 cm, horizontal separation alone is 52.11647 cm. From the pan joint to the gripper frame the five joint-origin distances are about 6.4775, 11.6000, 13.5000, 6.3725 and 9.8445 cm. Their sum is 47.7945 cm. Any bending or change of height still leaves this target beyond the arm. Elsewhere, a numerical miss can depend on the starting pose or the iteration limit. [Upstream robot description](https://github.com/TheRobotStudio/SO-ARM100/blob/main/Simulation/SO101/so101_new_calib.urdf) · [Lynch and Park on numerical inverse kinematics](https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-1-of-2/)

The shelf search samples points and tests short connections against the obstacle model. Changing the shelf can preserve the old route even though a fresh tree follows a different one. In physical teleoperation, a recording can pair camera frames with joint observations and leader actions. In the lesson, dots mark samples at the simulated hand and the recording counter uses the scene clock. [LaValle on RRTs](https://lavalle.pl/rrtpubs.html) · [LeRobot’s recording guide](https://huggingface.co/docs/lerobot/en/il_robots)

### The recording clock

I opened the recording step with reduced motion on, let its scripted example settle and started a fresh recording. After five browser animation frames, the public version displayed **7,200 examples**. Its scene clock had advanced 0.1833 seconds. Fading dots kept the reduced-motion animation loop running and each internal tick added fictitious recording time. Elapsed wall time on this machine was 42.905 seconds. This observation is a reproduction of the counting failure. It is unsuitable as a device performance comparison.

With the correction, five frames in the same check advanced the scene clock by 0.1666 seconds. The counter read **four samples**, the integer part of 0.1666 × 30. Reader input, contact and static reduced-motion poses add no artificial time. The solo demonstration stops at the end, with an explicit replay control.

### What readers could operate

I entered all three lessons from their guide links and through their topic index and home article. At 1280 and 390 CSS pixels that made twelve reading paths. I tabbed between the coordinates, moved both to their limits, then dragged each object on its canvas and checked that the numeric controls followed. A single tap on a phone-width slider changed the same object in all six mobile paths. Every new range input was at least 44 pixels high. In the leader lesson the measured follower position continued to update with the controls visible and the canvas scrolled off screen.

At 320, 390 and 1280 pixels the forward line had 68 marked samples, from 12.5 to 46 cm at 0.5 cm intervals. At a fixed distance the two angle endpoints, −180° and 180°, place the cup at the same spot behind the origin. I checked the three steps that let a reader place the cup and the comparison step that hides the position controls. Nine accessibility scans of those control groups found zero violations or incomplete checks. In a native Orca session, setting the distance to its maximum announced “60 cm”. Tab moved to “Cup angle” at 0°, and the right arrow announced 1°. Phone sizes were emulated in Chromium.

In the first visual review the phone slider tracks started at different positions, the hand appeared to hover above the cup without saying where it aimed, and the instructions called dark marks green. The revised phone tracks line up. The prompt now gives the 2.5 cm clearance above the rim, and readers can identify the marked line by its label and position. [Desktop article](2026-12-04-position-desktop.jpg) · [Phone article](2026-12-04-position-phone.jpg)

Taste and Redesign 2.0.0 used the pinned revision `f624f37a8c650b9cc550253104925efe4c8de246`. The eight reviewed source files produced the same 17 lint findings and nine warnings before and after these changes, including shadows in the existing renderer and borders around controls. I also inspected the actual guide and article screenshots at desktop, tablet and phone widths. The first-screen reports retain findings about the existing navigation, small reference text and article line length. The local reports and walkthroughs are in `../interaction-audit-evidence-dec04/object-position/`. No first-time learner study or physical robot trial accompanied the review.

The production build checked 60 articles, all 134 figure placements and 19,877 internal links across 86 pages. TypeScript and ESLint passed. The full unit and component suite passed 6,875 tests with one existing skip. The last focused run passed 79 checks. All six placement tests passed against the final export, along with the four viewer checks for a reused context, off-screen rendering, the WebGL fallback and the reduced-motion poster. The guide inspector reported five findings and five warnings. The kinematics inspector reported five findings and eight warnings.

The normal-motion label walkthrough measured 56 settled views in both directions through the three lessons at 1280 and 390 pixels. No label overlapped or clipped. At each width I also interrupted the cup introduction, set the leader hand while its introduction was running and watched the solo demonstration to its end. The hand retained the chosen 9 cm reach. Both robots’ tip positions stayed still until I pressed the replay button, which started another visible run.

An intermediate off-screen test saw a frame drawn after scrolling away. Instrumenting the renderer recorded a draw with the stage bottom already 276 pixels above the viewport while its intersection observer still marked it visible. The renderer now checks the current bounds immediately before drawing a changed frame. The off-screen check passed three consecutive runs. Simulation can still update a visible numerical reading when its canvas has scrolled away.

The resting arm occupies a small part of the tall phone canvas. Whether first-time readers can identify the jaw unaided at that size remains a question for a reader session.

### Reproduce the review

Build the export and serve it on port 3200 in a separate terminal before running Playwright. The six placement tests use the desktop guide and phone article embeds. They exercise ranges, the reach question, replanning, picking up the block and recording. The label check goes forward and back through all three lessons at both widths.

```sh
npm ci
npm run typecheck
npm run vercel-build
python3 -m http.server 3200 --bind 127.0.0.1 --directory out
```

```sh
npx playwright test tests/e2e/guided-object-position.spec.ts
npx playwright test tests/e2e/how-robots-work-robustness.spec.ts
node scripts/check-explainer-labels.ts --ids reaching,path,puppeteer --widths 1280,390
```

For the counter reproduction, open the leader lesson’s second step and wait for **Record again**. Run this in the browser console. It starts and stops the same control a reader uses, and captures both clocks.

```js
const button = [...document.querySelectorAll('[data-controls] button')]
  .find((control) => control.innerText === 'Record again');
const stage = window.__explainer.stage;
const start = { scene: stage.time, wall: performance.now() };
button.click();
for (let frame = 0; frame < 5; frame++) {
  await new Promise(requestAnimationFrame);
}
button.click();
console.log(stage.time - start.scene, performance.now() - start.wall,
  document.querySelector('.explainers [data-readout]').innerText);
```
