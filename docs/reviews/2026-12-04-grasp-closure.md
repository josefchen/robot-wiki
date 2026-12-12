# Eight centered pulls and an unbalanced torque

On 4 December 2026, the latest successful public deployment was still `3a543a60b` from 24 November. The earlier local audit had qualified the grasp figure’s headline. This pass started at local revision `2e11eff82` and tested whether a reader could actually construct the exception. The published article called three frictional contacts the planar minimum. The square itself can achieve force closure with two opposed contacts. [Published grasp article](https://robot-wiki.com/classical/grasp-planning/) · [Production revision](https://github.com/josefchen/robot-wiki/commit/3a543a60b5c5d0f3739117f22dbe561670521abe) · [Original figure inventory](2026-12-04-figures.md)

## Reproduce the distinction

Open **Classical foundations → Grasp Planning**. Start at the square, open **Adjust more** and choose **Reset**. A raised pin means the modeled fingers can balance the corresponding force through the center. The dial measures the worst direction across both forces and torques.

| From Reset | Centered pulls held | Pure twists held | Dial ε |
| --- | --- | --- | --- |
| Three starting contacts, μ = 0.70 | 8 of 8 | Both | 0.444 |
| Remove the bottom finger | 3 of 8, toward the right, top right and top | Neither | 0.000 |
| Reset, add one contact, set friction to 0 | 8 of 8 | Neither | 0.000 |
| Raise friction one step to 0.05 | 8 of 8 | Both | 0.050 |

With one frictionless finger at the midpoint of each edge, all four possible forces pass through the center. Their turning moments are zero. Moving the fourth finger from 0.375 to 0.370 moves one line of action off-center. The modeled contacts can now counter a counterclockwise twist while a clockwise twisting load is unbalanced. The dial uses a shared normal-force budget of one and scales torque by the square’s half-width. [Lynch and Park, force closure](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-3-force-closure/) · [Ferrari and Canny, force budgets](https://doi.org/10.1109/ROBOT.1992.219918)

This is static force balance at a specified pose. For a square of half-width one, a fixed fingertip at the right midpoint has block-frame coordinates (cos θ, −sin θ) after a turn about the center. For a small nonzero angle that point would lie inside the square. Predicting finite rotation also requires the contact constraints as the pose changes. The displacement in the animation marks an unbalanced load. [Rimon and Burdick, first- and second-order closure](https://authors.library.caltech.edu/records/bz00t-fy955)

## What changed

- The original friction slider stopped at 0.05. Adding the fourth finger used a coarser grid than dragging or moving the slider. It landed at 0.370, one step short of the left midpoint. The revised controls reach zero friction and place the added finger at the middle of the open edge. A prompt asks readers to predict which centered pulls and twisting loads the fingers can balance.
- The original open-grasp readout put zero outside the hull. This model includes zero as the result of applying no force. The text and chart now distinguish a three-dimensional interior, a boundary and a hull with no volume. The advanced results give the directions of the held pulls and each sign of pure twist. A change of friction, finger count or position ends an active replay so that its pins belong to a single grasp.
- The original phone rendering made the four short force lines look disconnected. The revised frictionless lines reach the block’s midline and meet at its marked center for the four-midpoint setup. The outcome uses larger type and the pull carriage is present in the static HTML. [Desktop rendering](2026-12-04-grasp-desktop.jpg) · [Phone rendering](2026-12-04-grasp-phone.jpg)
- Orca initially spoke the new slider value without the corresponding qualitative result. The shared announcer had treated any slider text as sufficient whenever the result contained no digits. It now checks whether the slider already says those words. The stroke control in **Safety and Assurance** includes its full pen-position result in the slider value so the stage can stay quiet after that action.

The article now distinguishes an achievable contact count from a guarantee over object shapes. Two suitably placed frictional point contacts can suffice in the plane and three can suffice in space. For a frictionless spatial object with a piecewise smooth boundary and no rotational symmetry, twelve is a sufficient bound. Seven can suffice for a broad class. [Lynch and Park, contact requirements](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-3-force-closure/) · [Markenscoff, Ni and Papadimitriou](https://doi.org/10.1177/027836499000900102)

FIRMGrasp’s nominal margin ranked a retained grasp ahead of a failed one with probability 0.53 in its simulated shake and 0.67 in its simulated lift. The friction-aware margin yielded 0.63 and 0.78. The shake used 302 grasps with established contact. The lift analysis involved the 51 of 105 attempted lifts that established contact. The article identifies the evaluation setting, the denominators and what the probabilities measure. [FIRMGrasp v2, section X-E and Table VIII](https://arxiv.org/html/2607.25049v2#S10.SS5)

## Verify the model and the reading path

Run `python3 scripts/review-grasp.py` with NumPy, SciPy and Node 24. The independent solver constructs normal and tangential forces at each contact, imposes Coulomb friction explicitly and solves force and torque balance. Qhull computes the margin independently. The sweep covers all 21 friction settings for six named configurations, all 200 positions of the fourth finger at three friction settings, and 80 seeded two- through six-finger configurations. All 8,060 directional checks across 806 configurations agreed. The largest difference in ε was below 6 × 10⁻¹⁶. This checks the implementation against the stated ideal model. [Reproducible computation](../../scripts/review-grasp.py)

The browser run recorded 22 reading states. It followed the domain index to the article and the FIRMGrasp citation to its reference. It exercised both ends of every contact slider, two- and six-finger limits, an empty set of held pulls, reset, mouse and touch dragging, and replay interruption. The ten-second replay reached all eight stations. Switching to reduced motion during a run returned to the still and kept the controls usable. The worked explanation and the initial geometry were readable with JavaScript disabled. The 1,280-, 390- and 320-pixel layouts fit their viewports.

In a separate native Chromium and Orca session, keyboard input took friction from 0 to 0.05. Orca announced both the unbalanced torque and the restored resistance to twisting. Browse mode read the boundary result and both directional twist rows in order. Native 200% zoom preserved the outcome and kept the page within the viewport. These were software and screen-reader checks. First-time readers have yet to make the prediction unaided.

Josef’s taste and redesign skills used v2.0.0, pinned at `f624f37a8c650b9cc550253104925efe4c8de246`. The source lint gave the starting and final files the same two monospace failures. It reported ten warnings before the edits and eleven afterward. The added warning flags “leverage” in the literal mechanical description of a twisting load. The pinned Chromium inspector, using its Playwright transport, reported six failures and seven warnings on both the public and revised grasp article. Its new label warning on the phone pointed to the notes beneath the first row of contact counts. The screenshot shows each note with its own number and contact type. The safety article had five failures and six warnings. Small labels and the nearly 97-character desktop line length remain open.

The production build checked 134 figure placements, 60 published articles and 19,808 internal links across 86 pages. Every internal link resolved directly. The browser scripts, screenshots, inspector reports, native speech transcript, zoom capture and build logs are in `../interaction-audit-evidence-dec04/grasp-closure/` beside the checkout. Serve the static export on `127.0.0.1:46327` to repeat the recorded browser and Orca runs.

The unit and component suite covered all 417 test files with 6,868 passes and one existing skip. The completed partitions were `--shard=1/4`, `--shard=2/4` and `--shard=2/2`, each with two workers. The three affected component suites passed all 66 tests again after the final wording change. Type checking and project lint passed.
