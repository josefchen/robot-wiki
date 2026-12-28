# Robot Wiki

A cited encyclopedia of modern robot learning, written for machine-learning
engineers moving into robotics.

<https://robot-wiki.com>

## What is inside

- **Articles across seven domains** cover manipulation and learned policies, RL
  and sim-to-real, world models, data and hardware, classical foundations,
  frontier problems and adjacent fields.
- **About a hundred interactive figures**, twelve 3D explainers on
  [How robots work](https://robot-wiki.com/how-robots-work/) and a
  [playground](https://robot-wiki.com/playground/) for the SO-101 arm.
- **Sources** for the articles include papers, technical reports, customer
  accounts and dataset cards. The home page counts articles, sources and
  glossary terms from the current edition.
- **A market map** links robotics companies to their sources. The dated
  [robotics overview](https://robot-wiki.com/now/) tracks releases, field
  results and company developments.

## All guides

The guides by subject. Every claim links to its source.

<!-- guides:start -->

<details>
<summary>Manipulation &amp; Learned Policies (22)</summary>

- [Behavior Cloning Foundations](https://robot-wiki.com/manipulation/bc-foundations/): DAgger adds expert actions for states the robot reaches.
- [Action Chunking (ACT and ALOHA)](https://robot-wiki.com/manipulation/action-chunking/): How many moves to predict and play at once.
- [Diffusion Policy](https://robot-wiki.com/manipulation/diffusion-policy/): When to pick it over ACT or a VLA.
- [Vision-Language-Action Models](https://robot-wiki.com/manipulation/vla-models/): RT-1, RT-2, Octo and OpenVLA, and what web-scale pretraining adds to robot control.
- [Physical Intelligence’s Pi Line](https://robot-wiki.com/manipulation/pi-line/): Which π model to start from.
- [Generalist Robot Policies](https://robot-wiki.com/manipulation/generalist-policies/): Which ones a company can use, and how often they work.
- [VLA Models Compared](https://robot-wiki.com/manipulation/comparison-matrix/): Compare planned moves, executed moves and downloadable weights.
- [Hierarchical Approaches](https://robot-wiki.com/manipulation/hierarchical/): From SayCan and Code as Policies to Helix and pi0.5.
- [RL Fine-Tuning of Policies](https://robot-wiki.com/manipulation/rl-finetuning/): Improving a pretrained policy from its own experience.
- [Real-Time Execution](https://robot-wiki.com/manipulation/realtime-execution/): Why an arm stutters, and how to keep it moving.
- [Cross-Embodiment Learning](https://robot-wiki.com/manipulation/cross-embodiment/): Can two robots share a demonstration?
- [Knowledge Insulation](https://robot-wiki.com/manipulation/knowledge-insulation/): A drawer test tracks which object the robot tries to pick up.
- [Robot Learning Curriculum for ML Engineers](https://robot-wiki.com/manipulation/robot-learning-roadmap/): From coordinate frames to a first policy experiment.
- [Action Spaces for Robot Learning](https://robot-wiki.com/manipulation/action-spaces/): Joint angles or gripper poses?
- [Foundation Models for Robotics](https://robot-wiki.com/manipulation/foundation-models/): What foundation means in robotics, and what adaptation still costs.
- [Bimanual Manipulation](https://robot-wiki.com/manipulation/bimanual-manipulation/): When can the first hand let go?
- [Mobile Manipulation](https://robot-wiki.com/manipulation/mobile-manipulation/): Robots that drive and grasp in one task.
- [Gemini Robotics](https://robot-wiki.com/manipulation/gemini-robotics/): Which models exist and who can use them.
- [NVIDIA GR00T and Isaac](https://robot-wiki.com/manipulation/nvidia-gr00t/): Which GR00T to download and use.
- [Cloth and Deformable Objects](https://robot-wiki.com/manipulation/deformable-objects/): How robots fold cloth and route cables.
- [Contact-Rich Manipulation and Assembly](https://robot-wiki.com/manipulation/contact-rich-assembly/): How robots insert pegs and plugs.
- [GPT-6.3 Astra in Robotics](https://robot-wiki.com/manipulation/gpt-6-3-astra/): What OpenAI's language model finishes on robots.

</details>

<details>
<summary>RL, Sim-to-Real &amp; Locomotion (12)</summary>

- [RL for Robotics](https://robot-wiki.com/rl-sim2real/rl-for-robotics/): Sample efficiency decides which RL algorithm a robot can use.
- [Learning to Walk and Grasp in Simulation](https://robot-wiki.com/rl-sim2real/why-rl-locomotion/): Footfalls, fingertip contact and trial resets.
- [Massively Parallel Sim RL](https://robot-wiki.com/rl-sim2real/parallel-sim-rl/): GPU-parallel simulation with Isaac Lab, Newton and MJX.
- [Sim-to-Real Transfer](https://robot-wiki.com/rl-sim2real/sim2real-transfer/): Domain randomization, distillation, system identification and real-to-sim reconstruction.
- [Legged Locomotion Lineage](https://robot-wiki.com/rl-sim2real/legged-locomotion/): How learned gaits became the default for legged robots.
- [Humanoid Whole-Body Control](https://robot-wiki.com/rl-sim2real/humanoid-wbc/): How humanoids track retargeted human motion.
- [Motion Retargeting for Humanoid Robots](https://robot-wiki.com/rl-sim2real/motion-retargeting/): How human motion clips become humanoid reference motion.
- [Reward Design and the MPC Debate](https://robot-wiki.com/rl-sim2real/reward-design-mpc/): How policies and planners handle slippery ground.
- [Offline Reinforcement Learning for Robotics](https://robot-wiki.com/rl-sim2real/offline-rl/): CQL and TD3+BC, and when behavior cloning is the stronger baseline.
- [Robot Simulators](https://robot-wiki.com/rl-sim2real/robot-simulators/): MuJoCo, Isaac Lab, Newton and others, and where contact limits them.
- [Isaac Lab](https://robot-wiki.com/rl-sim2real/isaac-lab/): What it is, how it differs from Isaac Sim, and what hardware it needs.
- [MuJoCo](https://robot-wiki.com/rl-sim2real/mujoco/): What it is, what version 4 changed, and how fast it runs.

</details>

<details>
<summary>World Models (10)</summary>

- [What Is a World Model?](https://robot-wiki.com/world-models/taxonomy/): Six example groups compared, from DreamerV3 to V-JEPA 2.
- [Latent-Dynamics World Models](https://robot-wiki.com/world-models/latent-dynamics/): Dreamer 4, TD-MPC2 and Newt: compact learned dynamics for imagination-based control.
- [Generative Video World Models](https://robot-wiki.com/world-models/generative-video/): Cosmos, Genie and GR-2 use action-conditioned video prediction as a simulator.
- [How JEPA Plans a Robot Move](https://robot-wiki.com/world-models/jepa/): A robot compares each possible move with a goal photo.
- [Generative Simulation](https://robot-wiki.com/world-models/generative-sim/): Generated tasks, scenes and assets inside a physics engine.
- [Model-Based Robot Learning](https://robot-wiki.com/world-models/model-based-robot-learning/): Learn dynamics, plan through them, and improve from imagined rollouts.
- [World Model Evaluation for Robotics](https://robot-wiki.com/world-models/evaluation/): Testing a world model on what a robot needs.
- [World Models vs Physics Simulators](https://robot-wiki.com/world-models/world-models-vs-simulators/): When can a robot trust a simulated grasp?
- [World Action Models](https://robot-wiki.com/world-models/world-action-models/): Policies that predict consequences.
- [NVIDIA Cosmos](https://robot-wiki.com/world-models/nvidia-cosmos/): Which model does what, and how well.

</details>

<details>
<summary>Data, Hardware &amp; Evaluation (19)</summary>

- [The Data Bottleneck](https://robot-wiki.com/data-hardware/data-bottleneck/): Why robots need so many demonstrations.
- [Major Datasets](https://robot-wiki.com/data-hardware/datasets/): Count robot attempts, camera views and hours of motion.
- [Robot Hardware and Prices](https://robot-wiki.com/data-hardware/hardware-taxonomy/): A buyer's guide from SO-101 to Jetson Thor.
- [Teleoperation Rigs](https://robot-wiki.com/data-hardware/teleop-rigs/): ALOHA, GELLO, UMI and VR rigs compared on cost.
- [Robot Policy Evaluation](https://robot-wiki.com/data-hardware/evaluation-crisis/): What does a success rate tell you?
- [Industrial Robot Deployment](https://robot-wiki.com/data-hardware/industrial-deployment/): Who pays when a robot stops?
- [The Robot Learning Stack](https://robot-wiki.com/data-hardware/robot-learning-stack/): Trace a bad move to its recording.
- [The Robot Data Market](https://robot-wiki.com/data-hardware/data-market/): Who sells robot training data and what an hour costs.
- [Robot Arms for Robot Learning Compared](https://robot-wiki.com/data-hardware/research-arms-compared/): Control rate, LeRobot and ROS 2 support.
- [Open-Source Robotics Projects](https://robot-wiki.com/data-hardware/open-source-robotics/): Find robot build files, model weights and tests.
- [Tactile Sensing](https://robot-wiki.com/data-hardware/tactile-sensing/): What touch adds to a policy.
- [Actuators and Motors](https://robot-wiki.com/data-hardware/actuators-and-motors/): What torque holds an arm level?
- [Warehouse Robots](https://robot-wiki.com/data-hardware/warehouse-robots/): Which assignment gets the truck out sooner?
- [Egocentric Video for Robot Learning](https://robot-wiki.com/data-hardware/egocentric-video/): What head cameras capture and miss.
- [Robot Hands and Grippers](https://robot-wiki.com/data-hardware/robot-hands-and-grippers/): What each kind drops.
- [Robot Computers](https://robot-wiki.com/data-hardware/robot-computers/): How long one plan takes.
- [LeRobot](https://robot-wiki.com/data-hardware/lerobot/): What each release changed.
- [Robot Learning Benchmarks](https://robot-wiki.com/data-hardware/robot-benchmarks/): Which scores still tell policies apart.
- [Robot Data Formats](https://robot-wiki.com/data-hardware/robot-data-formats/): What to record in and train from.

</details>

<details>
<summary>Classical Foundations (11)</summary>

- [Robot Kinematics](https://robot-wiki.com/classical/kinematics/): Where will the hand land?
- [Robot Motion Planning](https://robot-wiki.com/classical/motion-planning/): Configuration space, RRT and its variants, and trajectory optimization.
- [Control](https://robot-wiki.com/classical/control/): PID, LQR, MPC and whole-body QP, the stack under every learned policy.
- [State Estimation](https://robot-wiki.com/classical/state-estimation/): Kalman filters, factor graphs, and pose estimation from noisy sensors.
- [Grasp Planning](https://robot-wiki.com/classical/grasp-planning/): Contact mechanics, grasp quality metrics, and force closure.
- [Perception for Manipulation](https://robot-wiki.com/classical/perception/): How camera images become an object's position and orientation.
- [Scene Representation and Mapping](https://robot-wiki.com/classical/scene-representation/): Map space with point clouds and Gaussian splats.
- [Robot Calibration](https://robot-wiki.com/classical/calibration/): Align sensor coordinates with robot motion.
- [ROS 2 for Machine Learning Engineers](https://robot-wiki.com/classical/ros2-for-ml-engineers/): Connect a learned policy to ROS 2.
- [Active Perception in Clutter](https://robot-wiki.com/classical/active-perception-in-clutter/): Find hidden cherries and measure what their removal disturbs.
- [SLAM and Localization](https://robot-wiki.com/classical/slam-and-localization/): How a robot maps a place while tracking where it is.

</details>

<details>
<summary>Frontier &amp; Open Problems (10)</summary>

- [The Robot Reliability Gap](https://robot-wiki.com/frontier/reliability-gap/): How often must someone intervene?
- [Robot Dexterity](https://robot-wiki.com/frontier/dexterity/): How touch guides a grasp.
- [Generalization](https://robot-wiki.com/frontier/generalization/): Can a robot handle unfamiliar homes?
- [Competing Theses](https://robot-wiki.com/frontier/competing-theses/): Do robots need more data, better planning or different bodies?
- [The Bear Case](https://robot-wiki.com/frontier/bear-case/): Could robotics funding dry up?
- [Robot Safety Standards and Assurance](https://robot-wiki.com/frontier/safety-and-assurance/): How safety controllers constrain learned policies.
- [Agentic Robotics](https://robot-wiki.com/frontier/agentic-robotics/): Do robot-use agents work yet?
- [Humanoid Robots](https://robot-wiki.com/frontier/humanoid-robots/): Which humanoids exist, what they cost and what deployments show.
- [Quadruped Robots](https://robot-wiki.com/frontier/quadruped-robots/): Where robot dogs work and what they cost.
- [Robotics in 2026](https://robot-wiki.com/frontier/robotics-in-2026/): The year in numbers, and the promises that slipped.

</details>

<details>
<summary>Adjacent Domains (9)</summary>

- [Autonomous Vehicles](https://robot-wiki.com/adjacent/autonomous-vehicles/): Driving as a robotics problem.
- [Drones and Aerial Robotics](https://robot-wiki.com/adjacent/drones/): Autonomous flight, from state estimation to racing.
- [Surgical Robotics](https://robot-wiki.com/adjacent/surgical/): Who moves the instrument?
- [Space Robotics](https://robot-wiki.com/adjacent/space/): How rovers drive and arms catch spacecraft.
- [Agricultural Robots](https://robot-wiki.com/adjacent/agricultural-robots/): Robots that milk, weed and pick.
- [Construction Robots](https://robot-wiki.com/adjacent/construction-robots/): What works on real sites.
- [Home Robots](https://robot-wiki.com/adjacent/home-robots/): What sells, and what still needs help.
- [Underwater Robots](https://robot-wiki.com/adjacent/underwater-robots/): Robots on a cable, or alone.
- [Collaborative Robots](https://robot-wiki.com/adjacent/collaborative-robots/): What a cobot is, and what limits it.

</details>

<!-- guides:end -->

## Find a starting point

The [reading paths](https://robot-wiki.com/about/#paths-heading) group lessons on robot learning,
classical robotics and world models. Each path opens with a worked question and
an estimate of the reading time.

## Trace a source

Paste a DOI, arXiv ID, public link or quoted title into [Search](https://robot-wiki.com/search/).
Try [Kalman's 1960 paper](https://robot-wiki.com/search/?q=10.1115%2F1.3662552)
or [NVIDIA's Isaac GR00T repository](https://robot-wiki.com/search/?q=https%3A%2F%2Fgithub.com%2FNVIDIA%2FIsaac-GR00T).
The article title opens its numbered reference. **Read the passage** jumps
to the first use in the text. Exact source lookup covers inline citations
in technical articles. Further reading and company profiles are excluded.

## Compare two installations

[Change the picking schedule](https://robot-wiki.com/data-hardware/industrial-deployment/)
to see what happens when jam clearing takes more labor than the robot saves.
The [site comparison worksheet](https://robot-wiki.com/examples/compare-sites.xlsx)
has a worked packing example and a blank copy. Use totals for the same job
and acceptance rule. Both sheets work offline. Regenerate the file with
`uv run scripts/generate-site-comparison.py`.

## Read a guide as data

For one question, connect an MCP client to `https://robot-wiki.com/api/mcp/`
over Streamable HTTP. The public endpoint needs no key. Choose the command
for your client or paste the URL into a remote MCP connector.

```sh
codex mcp add robot-wiki --url https://robot-wiki.com/api/mcp/
claude mcp add --transport http robot-wiki https://robot-wiki.com/api/mcp/
```

Call `search` with `{"query":"V-JEPA 2 cup goal images"}` and pass a returned
`id` to `fetch`. The result links to the exact passage. In this example the
sources include the trial counts in Table 2 and the goal photos in Figure 14.
Search covers guide sections and the twelve introductory lessons. The two
tools are read-only. Tool logs record the operation and outcome. Keep
private information out of public search queries.

Open [the JEPA guide as JSON](https://robot-wiki.com/agents/world-models/jepa.json)
or use `/agents/{domain}/{slug}.json` for any published guide. The
[complete download](https://robot-wiki.com/agents/guides.json) contains the
same guides in `guides`, with a format version and license.

Each guide gives its review date and sections of text and tables. Interactive
controls and illustrations stay on the website. In a section, `[1]` points
to `sources[0]`. Additional links can lead to the exact table or figure.
An empty list means no sources were extracted for that section. Cite the
section URL, check the original sources and credit Robot Wiki under CC BY 4.0.

## Keep a bibliography

At the end of any guide, select **Download sources** in References.
The CSL JSON file opens in [Zotero](https://www.zotero.org/support/kb/importing_standardized_formats)
through File → Import. Try the [robot deployment bibliography](https://robot-wiki.com/data-hardware/industrial-deployment/references.json).
Records follow the numbered list. A note identifies further reading.
The registry stores bylines as full names, so check family names before
formatting a publication that requires initials or surname sorting.

## Follow a result

[Robotics now](https://robot-wiki.com/now/#what-changed) gives each finding
a date link. For example, [the whiteboard test](https://robot-wiki.com/now/#news-trustintervene-wiping)
links two tables that measure human help differently. The
[worked example](https://robot-wiki.com/frontier/reliability-gap/#operator-queue)
includes a [sample call log](https://robot-wiki.com/examples/operator-queue.csv).

[Download the developments CSV](https://robot-wiki.com/now/developments.csv)
to compare findings, limitations, lesson links and all supporting sources.
Each row represents one development. A primary source can be a company
describing its own product.

RSS readers can follow [research and field results](https://robot-wiki.com/now/feed.xml),
[article updates](https://robot-wiki.com/changes/feed.xml) or
[new articles only](https://robot-wiki.com/feed.xml).

## Run it

Node.js 22 or later.

```sh
npm install
npm run dev      # http://localhost:3200
npm run build    # static site in out/
```

## Layout

```
content/     the articles, in MDX, one folder per domain
data/        sources, glossary, companies, datasets and other registries
components/  pages, interactive figures, explainers, 3D playground
app/         routes
lib/         content pipeline, search, solvers and figure models
scripts/     build steps and checks
```

## Contributing

Corrections with a primary source are the most useful contribution. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is MIT ([LICENSE](LICENSE)). Articles, glossary definitions and figures
are CC BY 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)). The SO-101 arm model is
from [TheRobotStudio/SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100),
Apache 2.0.
