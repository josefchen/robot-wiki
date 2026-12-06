# Which movement did the robot record?

On 6 December the public driving guide said DAgger made errors grow linearly with task length. In the editorial build at `21987f860`, selecting “A teacher corrects it” in the copy-tracing figure also turned on a setting labelled DAgger. The simulation simply removed three quarters of the gap every 20 moves. The evaluation and reliability guides counted a quadratic cost bound as mistakes. Reading these passages together exposed a problem that a working animation and a correct citation could both conceal. [Original task-cost analysis, pages 3–4](https://proceedings.mlr.press/v15/ross11a/ross11a.pdf#page=3)

## What changes along the trace?

At a 5% toy slip, the uncorrected gaps sum to 370 units over 120 moves and 1,505 over 240. With the pullback selected, the totals are 89 and 187. At the last move the gap is just 0.336 units. The darker dots mark the pullbacks. The caption gives the last gap, while the readout adds every move. DAgger asks an expert to label states the learner visited and trains a new policy.

The driving guide gives the original game’s measure, falls per lap, and the 15 training laps from its report. The reliability guide follows the cost of an early mistake through a 20-move assembly. The evaluation guide distinguishes that cost from the probability of finishing consecutive steps. The imitation lesson explains why recovery cost matters to the linear bound. [Game results, page 6](https://proceedings.mlr.press/v15/ross11a/ross11a.pdf#page=6) · [Continuous-control example](https://proceedings.mlr.press/v291/simchowitz25a.html)

## What is in a seller’s file?

Slow Ventures investor Yoni Rechtman argues that a business can license the by-products of work it already does. Wake’s 3 December release gives a buyer a concrete field to inspect. Its public card lists 100.30 hours from head-mounted phones. Commercial tasks account for 5.27 hours across 38 of the 926 episodes. The phone measured its own motion. Wake says the robot state and action fields contain only zeros. The card was readable without signing in. The recording files required registration, so the article attributes their contents to Wake. [Rechtman’s essay](https://99d.substack.com/p/building-an-incidental-producer) · [Rechtman’s X post](https://x.com/yrechtman/status/2128851141639151668) · [Wake’s dated release card](https://huggingface.co/datasets/wake-inc/egocentric-100h/blob/35923b0fc580096905f7df16ee4359b37008965c/README.md#at-a-glance)

The market guide links to a physical example of an action record. ARISE saved the path the arm proposed and the human’s edits before execution. On cable routing after one training round, full editing finished 47 of 60 trials and endpoint editing finished 40 of 60. The comparison covers that task, arm and training round. The paper’s other percentages use other tasks, rounds or denominators. [Authors’ interface](https://seeple.github.io/arise/) · [Cable comparison in table IV](https://arxiv.org/html/2612.00146v1#S5.T4)

RoboIntervene is another candidate. Its authors describe 12,230 successful corrections collected in simulation and say that the data will be released. On 6 December no dataset or repository under that name appeared in the public Hugging Face or GitHub searches. A downloadable release with terms and a sample linked to its failed rollout would support a catalogue entry. [RoboIntervene preprint](https://arxiv.org/abs/2612.05133v1)

## Repeating the checks

The weekly corpus review reads Wake’s task subset and action specification and recomputes both ARISE completion counts from the named table rows and their shared denominator. A swapped editing condition or a whole-release hour count assigned to the commercial subset fails the check. Run `npm run vercel-build`, then `npm run review:corpus -- --live --out-dir /tmp/robot-wiki-review`.

Taste 2.0.0, pinned at `f624f37a8c650b9cc550253104925efe4c8de246`, supplied the public-page and existing-interface review. At phone width the first revision’s dots nearly disappeared against the groove. Enlarging them and putting each sum beside its move count made them readable with the animation stopped. The source lint passed. The page-wide inspector flagged shared typography, dividers, framed figures and image density. A new reader’s understanding still needs a reader study. [Phone figure](2026-12-06-correction-phone.jpg) · [Desktop figure](2026-12-06-correction-desktop.jpg)
