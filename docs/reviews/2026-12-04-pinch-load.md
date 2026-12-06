# Can a block slip with the grip inside both cones?

On 4 December 2026 the public gripper said **Holds** for a level pinch on ice. It gave the same verdict for a 12° tilt on plastic and offered no weight or squeeze setting. At that tilt the geometric line between the contacts was inside both cones. That observation alone cannot tell a reader whether the fingers can carry a load. On the published phone view, selecting Ice at step 4 could also end with Rubber selected after the camera moved. The latest successful deployment and upstream `main` were still at `3a543a60b`. The local starting point for this follow-up was `2c5c68a95`. [Published article](https://robot-wiki.com/classical/grasp-planning/) · [Published guided lesson](https://robot-wiki.com/how-robots-work/#grip) · [Upstream revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Production deployment](https://api.github.com/repos/josefchen/robot-wiki/deployments/8016437182)

## Try the lift

In **Grasp Planning**, find **A fingertip pushes only inside its friction cone**, start the figure, and choose step 5. The block weighs 2 N. A proposed pair of contacts stays on screen as you change one quantity. Friction is positive upward in the table. A negative value means that finger would have to push down to keep the block from turning.

| Surface and gripper tilt | Squeeze per finger | Upward force needed at the left and right fingers | Friction limit per finger | Predicted lift |
| --- | ---: | --- | ---: | --- |
| Plastic, level | 5 N | 1.00 N, 1.00 N | 1.50 N | Holds |
| Plastic, level | 3 N | 1.00 N, 1.00 N | 0.90 N | Slips |
| Plastic, +12° | 5 N | 2.32 N, −0.32 N | 1.50 N | Slips with the contact line inside both cones |
| Plastic, −12° | 5 N | −0.32 N, 2.32 N | 1.50 N | Slips, with the load now higher on the right |
| Rubber, +25° | 5 N | 3.89 N, −1.89 N | 5.00 N | Holds |
| Ice, level | 10 N | 1.00 N, 1.00 N | 1.00 N | At limit, with no spare friction |

The two plastic pads have an illustrative static friction coefficient of 0.3. At 12° of gripper tilt, the line joining the contacts makes a 14.8° angle to the horizontal and the cone reaches 16.7°. The horizontal squeeze forces act at different heights. Their turning moment explains why one finger needs more upward force than the whole block weighs. With the same contacts, more squeeze increases the available friction and also increases the moment that must be balanced. [Modern Robotics, force closure and actuator limits](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-3-force-closure/)

## What the model tests

Let the block's half-width be $a = 25$ mm and the spherical pad radius be $r = 6$ mm. The pads touch the vertical faces at $(-a,-h)$ and $(a,h)$, where $h = (a+r)\tan\theta$. With equal inward normal forces $N$, weight $W$ applied at the center, and upward contact forces $T_L,T_R$, force and torque balance require

$$
T_L+T_R=W, \qquad a(T_R-T_L)+2hN=0.
$$

Each finger must stay within its own static friction limit $\mu N$. The larger required magnitude is $W/2+N|h/a|$. Equality uses the entire allowance. The model assumes a slow lift in one plane with rigid point contacts. The material names select example coefficients of 0.1, 0.3 and 1.0. There is no measured friction coefficient for a particular gripper in this figure, and the calculation supplies no damage threshold, slip speed or travel distance. [Implementation](../../lib/pinch-lift.ts) · [Independent force-and-moment check](../../scripts/review-pinch-lift.py)

The independent check reconstructs the contact locations from jaw opening and pad radius, then solves for the four Cartesian contact-force components with SciPy's linear-programming solver. It compares both signed tangential forces, the friction limit and the verdict at every integer tilt from −40° to +40°, squeeze from 0 to 10 N, and all three surfaces. Across the 2,673 settings it found 672 with spare friction, two at the limit and 1,999 that could not lift the load. The same sweep through the browser's native control events returned those verdicts and displayed distinct forces whenever one exceeded the other. At 22° on rubber with 2 N per finger, showing only hundredths would conceal a demand of 2.0020 N against a 2.0000 N limit. The extra digits describe this calculation. An actual surface pair still needs measurement. [Browser regression](../../tests/e2e/grip-load.spec.ts)

## What a real gripper measured

Beveridge and Nayar report experiments on 29 real fruits and vegetables. They used three poses per item for their material-aware method and relaxed the grip at the executed pose until gross slip to measure the minimum force. A fixed 3 N per jaw had a reported success rate of 1.00 and a mean absolute force error of 1.99 N per jaw. Their touch-and-vision method achieved 0.97 and 0.21 N. A gripper sorting fruit must control both missed lifts and excess squeeze. Their apple and banana images provide individual examples of possible damage. The paper gives no bruise rate across the 29 items. [How Firm Should a Grasp Be?, Figure 6 and hardware protocol](https://arxiv.org/html/2610.11221v1#S6.F6)

The published lesson said 53% of grasps “would fail.” FIRMGrasp reports that 849 of 1,599 nominally force-closed grasps lost **computed force closure** under adverse friction. Its separate execution tests were simulations. The revised method identifies the computation, and the article uses the produce experiment for measured slip. [FIRMGrasp, aggregate metric divergence](https://arxiv.org/html/2607.25049v2#S10.SS1)

## What the reader can operate

- Steps 1 and 2 introduce the supported weight and the cone. Step 3 shows the contact line before the learner makes a prediction. Both guesses reveal the explanation. The fingers rise while the failed block stays on the table. They return to the block for the next trial.
- In steps 3–5 the tilt slider and gripper drag reach both directions. The force slider reports squeeze per finger. Steps 4 and 5 keep the chosen surface when the camera settles. In the live trials the fixed pose keeps both contact locations available for comparison. The lower-finger label appears only when one finger needs more friction than the other.
- The readout states the outcome, demand, limit and whether the contact line is inside the cones. Native keyboard controls expose the units. The worked answer is also available in the article, the figure's method and the guide's written lesson. The glossary now gives the planar and available-squeeze conditions for the two-contact closure test. [Control readings](2026-12-04-controls.tsv) · [Questions and answers](2026-12-04-reader-questions.tsv) · [Guided reading paths](2026-12-04-guided-reading.tsv)

## Reproduction

Run these checks from the reviewed checkout with the repository's Node environment, Python 3 and SciPy. The browser test uses the project's local server and Chromium configuration.

```sh
git ls-remote origin refs/heads/main
python3 scripts/review-pinch-lift.py
npx vitest run tests/unit/pinch-lift.test.ts tests/component/explainer-figure.test.tsx tests/unit/explainer-mounts.test.ts
npm run vercel-build
npx playwright test tests/e2e/grip-load.spec.ts tests/e2e/guided-reading.spec.ts tests/e2e/guided-object-position.spec.ts --workers=1
```

The desktop browser ran at 1280 × 960 with motion enabled and the touch viewport at 390 × 844 with reduced motion. Both followed the article's **Start in 3D** action, all five steps, both prediction answers, surface choices, slider limits, the method and the final self-check. Dragging to either side changed the signed tilt on both devices. At 390 pixels, Firefox and Chromium with scripting disabled exposed the full written experiment and source. At 320 pixels, Chromium with WebGL unavailable showed the poster and all five written steps. Following a numbered citation on that narrow hydrated layout opened its note, and **Full reference** led to the paper. The guide's concept link returned to the relevant article heading.

With Orca and Chromium, the native keyboard path announced the squeeze slider with its unit, the outcome and both friction readings as the settings changed. Testing included zero squeeze and selecting rubber or plastic while the tilt stayed fixed. The bibliography sweep covered all 61 local articles. They contained 2,984 source placements and 1,103 expandable bylines on both desktop and phone. The grasp article had 49 sources.

The live article figure returned zero WCAG A/AA violations in axe at 320, 390 and 1280 pixels. Axe left contrast for manual review. The numerical readout's computed text and background colors give a 16.3:1 contrast ratio. At 200% browser zoom the focused slider still worked, and changing plastic squeeze to 4 N at 12° produced 2.05 N required versus 1.20 N available. The readout wrapped inside a 639 CSS-pixel viewport without document-wide horizontal overflow. The zoom capture is `pinch-zoom.jpg` in the evidence directory.

The UI review used Josef's **Design Taste Frontend 2.0.0** and **Redesign Existing Projects**, pinned at `f624f37a8c650b9cc550253104925efe4c8de246`. The first captures showed a verdict without a force and an unsigned tilt control. After the calculation and controls changed, the label at the lower contact covered part of the line readers had to judge. The final label points higher on the finger shaft. The live trial keeps the contacts still while the reader compares forces. [Desktop trial](2026-12-04-pinch-desktop.jpg) · [Phone trial](2026-12-04-pinch-phone.jpg)

The whole-article Taste inspector flagged monospace readings, dividers, bordered figure frames, the picture count, small type and stat labels at 1280, 768 or 390 pixels. Its seven warnings cover color, fonts, size variety, video, line length and the contents label. These categories also appeared before the edit. Matched source lint flagged four existing mentions of Three.js scene shadows and three uses of technical vocabulary in the article. The visual review kept the existing figure system and documented the wider findings. No first-time reader study has yet established whether learners can predict the second lift unaided.

To repeat the visual comparison, run `taste-check lint` on the grasp article and the changed explainer sources, then `taste-check inspect` on the served article with `--widths 1280,768,390`. On this Linux host the installed inspector used its original probes and screenshot sequence with Chromium driven through Playwright because the standalone DevTools connection had timed out. Raw results and screenshots are in the sibling evidence directory `interaction-audit-evidence-dec04/loaded-grip/`, including `taste-before/report.json`, `taste-release/report.json` and the per-setting browser and screen-reader logs.

For a physical check of this particular model, look for a rigid block with known weight, measured pad friction, synchronized per-finger force, contact height and observed slip onset. Those measurements would permit a comparison between a predicted threshold and an actual lift at the same pose. The 29-item produce experiment supplies a different comparison because its objects deform and its sensing method adapts during the grasp.

## Hand lesson startup

The site-wide browser check also found a pause when starting the illustrated hand lesson. On the first run, the browser's main thread spent 72 ms on one task while mounting the hand and 53 ms while mounting the path planner. On an isolated rerun only the hand exceeded the repository's 50 ms budget, at 52 ms. In four profiled visits following the arm and humanoid lessons, two visits recorded 53 and 57 ms tasks. Both profiles sampled Three.js constructing rounded finger links and motor housings in a single JavaScript task.

The hand builder now checks the viewer's existing time budget after each finger so the browser can handle input and paint during setup. The poster stays visible until the full hand is ready. The desktop guide and phone article both reached a count of 21 human finger movements, then showed 16 motors on the illustrated robot hand. [Hand mesh construction](../../components/explainers/models/hand.js) · [Site-wide startup and access checks](../../tests/e2e/how-robots-work-robustness.spec.ts)

Three consecutive site-wide budget runs and four additional profiled visits detected no hand startup task above 50 ms after the change. The gripper and path lessons also met the threshold in all three runs. The entire twelve-lesson check passed twice. In the middle run the humanoid lesson recorded a 58 ms task. It stayed under the threshold in the other two runs. The browser's Long Tasks observer only records long tasks, so a displayed zero cannot be used as a mounting time. The remaining humanoid spike warrants measurement on another device. The before and after hand captures and per-run logs are in `interaction-audit-evidence-dec04/loaded-grip/hand-*`.

Both hand source files passed Taste lint. The standalone guide inspector reported five failures for heading and navigation labels, rules, body size and picture count, and five warnings for the palette, footage, line length, small text and horizontal scrolling. The phone lesson rail scrolls horizontally. The screenshots of the 16-motor step are `hand-after-1280.jpg` and `hand-after-390.jpg` beside `hand-taste/report.json` in the same evidence directory.

## Project checks

The final application revision for this pass is `2f444da96`. ESLint, type checking and the production export passed. The export checked 134 figure placements and 20,111 links across 87 pages. Its 61 articles cited 1,924 distinct sources. All 418 unit and component test files passed, with 6,897 tests passing and one existing skip. The broad browser run passed 27 of 28 tests before the hand fix. The timing case is reported above, including all three reruns. The gripper-specific regressions, written reading paths, live screen-reader checks and both hand reading paths passed. The work is committed on the local editorial branch.
