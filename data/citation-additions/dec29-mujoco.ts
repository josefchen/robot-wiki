/**
 * Primary sources for the December 2026 guide to MuJoCo. Same schema and
 * author-field policy as data/citations.ts: every entry was opened and checked
 * against the page it names, and the comment above it holds the words that
 * support it. Documentation pages were read in the source of tag 4.2.0, and
 * other repositories at the tag or commit in the link.
 */
import type { Citation } from '../schemas/citation.ts';

const DOCS = 'https://mujoco.readthedocs.io/en/4.2.0';
const VENUE = 'MuJoCo Documentation, version 4.2.0';
const MAKER = ['Google DeepMind'];
const WARP_MAKERS = ['Google DeepMind', 'NVIDIA'];
const READ = '2026-12-27';

export const ADDITIONS: Citation[] = [
  // Published 2026-12-16; the notes match the changelog of tag 4.2.0. Deformables: "~2x faster across unchanged
  // deformable models on x86-64". "Spatial tendons now support capstan friction, friction at a bend that grows with
  // the tension". "Dropped Intel (x86_64) and universal2 support from pre-built macOS releases and nightly Python
  // wheels". "The model-wide <flag ipc="enable"/> is now deprecated". "Fixed mesh collisions collapsing to one contact
  // ... (letting flat objects rock and drift)".
  {
    id: 'mujoco-4-2-0-2026',
    title: 'MuJoCo 4.2.0',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'GitHub release 4.2.0, google-deepmind/mujoco',
    url: 'https://github.com/google-deepmind/mujoco/releases/tag/4.2.0',
    type: 'docs',
  },
  // Published 2026-12-01. "Substantially improved CPU stepping performance in both double and single precision,
  // averaging ~1.4x faster on x86-64 and ARM64 across our benchmark suite". "Continuous CPU performance across commits
  // can be tracked at mjbench". Cables "now have a pull-only spring-damper".
  {
    id: 'mujoco-4-1-0-2026',
    title: 'MuJoCo 4.1.0',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'GitHub release 4.1.0, google-deepmind/mujoco',
    url: 'https://github.com/google-deepmind/mujoco/releases/tag/4.1.0',
    type: 'docs',
  },
  // Published 2026-11-06. "Added the speculative enable flag for speculative contacts to prevent fast-moving convex
  // geoms from tunneling through thin obstacles". "Added elasto-plasticity". "When upgrading from a pre-split mujoco
  // installation with pip, uninstall first (pip uninstall -y mujoco && pip install mujoco)". "Removed the cable plugin
  // (plugin/elasticity) and the composite element, which are superseded by 1D flexcomp with elasticity". "Models with
  // these flexes become stiffer, except 3D models with zero Poisson's ratio". "This changes the simulation of models
  // with ball or free joints that use RK4." sidesite: "This can change the behavior of existing models." "Removed
  // support for Python 3.10". "Removed sample/record.cc".
  {
    id: 'mujoco-4-0-0-2026',
    title: 'MuJoCo 4.0.0',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'GitHub release 4.0.0, google-deepmind/mujoco',
    url: 'https://github.com/google-deepmind/mujoco/releases/tag/4.0.0',
    type: 'docs',
  },
  // Every version in one page. 3.7.0: "URDF parsing no longer hardcodes strippath to "true". The setting is now
  // respected and the default is "false"." 3.10.0: "Changed the signature of mj_fullM from mj_fullM(m, dst, M) to
  // mj_fullM(m, d, dst)". 3.11.0: "Removed the legacy sparse ancestor-walk inertia matrix mjData.qM." 3.15.0:
  // "actuators using dampratio on multi-link kinematic chains may exhibit lower damping than before". The 3.7.0 note
  // sets spec.compiler.strippath in Python, which 4.2.0 does not have; spec.strippath works.
  {
    id: 'mujoco-changelog-2026',
    title: 'Changelog',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/changelog.html`,
    type: 'docs',
  },
  // Read through the package index, not the web page. 3.10.0 has mujoco-3.10.0-cp312-cp312-macosx_10_16_x86_64.whl. No
  // version from 3.11.0 to 3.17.0 has a file for Intel Macs, and neither has mujoco-core, which 4.x needs.
  {
    id: 'mujoco-pypi-files-2026',
    title: 'mujoco 3.11.0, list of files',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'Python Package Index',
    url: 'https://pypi.org/project/mujoco/3.11.0/#files',
    type: 'docs',
  },
  // "From 3.5.0 onwards MuJoCo uses well-defined versioning": "SUPERMAJOR: breaking changes and/or significant new
  // features", "MAJOR: breaking changes, possibly new features", "MINOR_OR_PATCH: new features or bug fixes".
  // "numerical reproducibility is never guaranteed."
  {
    id: 'mujoco-versioning-2026',
    title: 'MuJoCo Versioning',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco, version 4.2.0',
    url: 'https://github.com/google-deepmind/mujoco/blob/4.2.0/VERSIONING.md',
    type: 'docs',
  },
  // Apache License, Version 2.0: "a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright
  // license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute".
  // Its patent grant covers "make, have made, use, offer to sell, sell, import, and otherwise transfer the Work".
  {
    id: 'mujoco-license-2026',
    title: 'License of google-deepmind/mujoco',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco, version 4.2.0',
    url: 'https://github.com/google-deepmind/mujoco/blob/4.2.0/LICENSE',
    type: 'docs',
  },
  // "Pre-built dynamic libraries are available for Linux (x86_64 and aarch64), Windows (x86_64), and macOS (arm64)."
  // "requires a processor with AVX instructions". "To try MuJoCo in your browser with nothing to install, visit
  // mujoco.org, or open and drag and drop your own models at live.mujoco.org".
  {
    id: 'mujoco-programming-docs-2026',
    title: 'Programming: Getting started',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/programming/index.html#getting-started`,
    type: 'docs',
  },
  // The 4.2.0 documentation: "To inspect or drag and drop your own models in the browser, open live.mujoco.org, which
  // runs the WebAssembly version of the MuJoCo Studio app". The address itself was not opened.
  {
    id: 'mujoco-live-2026',
    title: 'MuJoCo Live',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'MuJoCo Studio in the browser',
    url: 'https://live.mujoco.org/',
    type: 'docs',
  },
  // "pip install mujoco"; "pip install mujoco-core: Minimal core simulation bindings depending only on numpy (ideal for
  // headless servers and RL training)". "python -m mujoco.viewer --mjcf=/path/to/some/mjcf.xml". "On MacOS,
  // launch_passive requires that the user script is executed via a special mjpython launcher". The example loop calls
  // mujoco.MjModel.from_xml_path, mujoco.MjData(m) and mujoco.mj_step(m, d).
  {
    id: 'mujoco-python-docs-2026',
    title: 'Python',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/python.html`,
    type: 'docs',
  },
  // "MuJoCo Studio is a Python and C++ SDK for building interactive simulations, research tools, and custom visualizers
  // that run in a native desktop window or in a web browser". "It is the next iteration of the simulate application".
  {
    id: 'mujoco-studio-docs-2026',
    title: 'MuJoCo Studio',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/studio/index.html`,
    type: 'docs',
  },
  // "This model is inherently soft, in the sense that pushing harder against a constraint will always result in larger
  // acceleration". "it yields a convex optimization problem". "gradual contact slip cannot be avoided ... because it is
  // not trying to prevent slip in the first place". Slip from too little friction "is rarely the case in MuJoCo".
  {
    id: 'mujoco-softness-docs-2026',
    title: 'Softness and slip',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/overview.html#softness-and-slip`,
    type: 'docs',
  },
  // Model tuning: "Several of MuJoCo's internal defaults ... date back to early versions of the engine and are not
  // what we recommend for new models today." Table: integrator "implicitfast"; cone "elliptic", impratio "10"; solref
  // "0.004" to "0.01"; fricmix "geometric" (or "min"). Timestep: 2 ms default, thin objects "often prefer 0.5–2 ms,
  // whereas 5–15 ms can work well for locomotion". 20 ms time constant: "roughly speaking, a hard rubber surface".
  // noslip_iterations of 1–3 "at roughly 2x step time". Newton: "converging quadratically in ~2--3 iterations".
  // "concave collision meshes replaced by their convex hulls". "rest penetration and static-friction creep".
  // Preventing tunneling: "Collision detection only inspects geom poses at discrete timesteps, so thin or fast-moving
  // geoms ... can pass through each other within a single step." "Height fields, SDFs and flexes are not supported."
  // "Speculative contacts were added in October 2026; their behavior may still change."
  {
    id: 'mujoco-modeling-docs-2026',
    title: 'Modeling',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/modeling.html`,
    type: 'docs',
  },
  // "MuJoCo XLA (MJX) provides a JAX API for various implementations of MuJoCo." MJX-JAX runs on "Nvidia and AMD GPUs,
  // Apple Silicon, and Google Cloud TPUs"; "performant for small scenes and that roughly supports gradients". "unlike
  // MJX-JAX, MJX-Warp does not support automatic differentiation". "pip install mujoco-mjx".
  {
    id: 'mjx-docs-4-2-2026',
    title: 'MuJoCo XLA (MJX)',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/mjx.html`,
    type: 'docs',
  },
  // class EnableBit: "# unsupported: OVERRIDE, ENERGY, FWDINV, ISLAND, DIAGEXACT, SPECULATIVE, PRIMALNOSLIP".
  {
    id: 'mjx-types-2026',
    title: 'MJX option flags, types.py',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco, version 4.2.0',
    url: 'https://github.com/google-deepmind/mujoco/blob/4.2.0/mjx/mujoco/mjx/_src/types.py',
    type: 'docs',
  },
  // "Scales better than MJX on nearly every workload". "a simulation step with MJWarp will be less performant than a
  // step with MuJoCo for the same simulation"; "well suited for ... reinforcement learning, while MuJoCo is likely
  // more useful for real-time applications like online control ... or simulation-based teleoperation". "not as well as
  // MuJoCo for single large kinematic trees"; "beyond ~60 DoFs remains an active priority". "By default, GPU execution
  // in MJWarp is non-deterministic"; "bitwise run-to-run reproducibility on the same GPU with the same nworld".
  // "MJWarp does not auto-reset unstable worlds". Renderer: "optimized for high throughput and low fidelity". "MJWarp
  // is not currently differentiable".
  {
    id: 'mjwarp-docs-4-2-2026',
    title: 'MuJoCo Warp (MJWarp)',
    authors: WARP_MAKERS,
    year: 2026,
    accessedOn: READ,
    venue: VENUE,
    url: `${DOCS}/mjwarp/index.html`,
    type: 'docs',
  },
  // "MJWarp is maintained by Google DeepMind and NVIDIA as part of the Newton project." "requires an NVIDIA GPU for
  // fast simulation but supports CPU for development and debugging". "Flex: experimental". "Differentiability via Warp
  // is not yet available." "MJWarp is released under the Apache 2.0 license." "pip install mujoco-warp".
  {
    id: 'mujoco-warp-readme-4-2-2026',
    title: 'MuJoCo Warp (MJWarp)',
    authors: WARP_MAKERS,
    year: 2026,
    accessedOn: READ,
    venue: 'README of google-deepmind/mujoco_warp at version 4.2.0',
    url: 'https://github.com/google-deepmind/mujoco_warp/blob/v4.2.0/README.md',
    type: 'docs',
  },
  // Three scenes "exercising speculative contacts (<flag speculative="enable"/>) across thin plates, interlocking
  // capsule links, and high-speed linear and rotational sweeps". The code came in pull request 2013, merged on 1
  // December 2026, after version 4.1.0.
  {
    id: 'mujoco-warp-speculative-2026',
    title: 'Speculative Contacts benchmark',
    authors: WARP_MAKERS,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco_warp, version 4.2.0',
    url: 'https://github.com/google-deepmind/mujoco_warp/blob/v4.2.0/benchmarks/speculative/README.md',
    type: 'docs',
  },
  // Run of 21 December 2026 at commit f2d09aeae, read in the gh-pages data. "GPU: NVIDIA RTX PRO 6000 Blackwell
  // Workstation Edition". steps_per_second and ncon_mean: franka_emika_panda 67,304,144 and 0.0 (32,768 worlds);
  // unitree_g1_flat 7,852,168 and 13.0 (8,192); aloha_pot 6,560,288 and 7.2 (8,192); aloha_clutter 775,365 and 51.0
  // (2,048); franka_threading 343,701 and 1,439.5 (8,192); aloha_cloth 23,701 and 892.6 (256).
  {
    id: 'mujoco-warp-nightly-2026',
    title: 'MuJoCo Warp Nightly Benchmarks',
    authors: WARP_MAKERS,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco_warp, run of 21 December 2026',
    url: 'https://google-deepmind.github.io/mujoco_warp/nightly/',
    type: 'docs',
  },
  // One README per scene. Timestep and solver: franka_emika_panda 0.005 s, Newton; unitree_g1_flat 0.005 s, Newton;
  // aloha_pot and aloha_clutter 0.002 s, Newton; franka_threading 0.001 s, Newton; aloha_cloth 0.002 s, CG.
  {
    id: 'mujoco-warp-benchmarks-2026',
    title: 'MuJoCo Warp Benchmark Suite',
    authors: WARP_MAKERS,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco_warp, version 4.2.0',
    url: 'https://github.com/google-deepmind/mujoco_warp/tree/v4.2.0/benchmarks',
    type: 'docs',
  },
  // "Nightly mj_step benchmarks for every engine commit of MuJoCo." Files in data/threadripper-7960x: "AMD Threadripper
  // 7960X, Ubuntu 22.04", five pairs a scene, timed on 19 December 2026.
  {
    id: 'mjbench-2026',
    title: 'mjbench',
    authors: ['Kevin Zakka'],
    year: 2026,
    accessedOn: READ,
    venue: 'GitHub repository kevinzakka/mjbench, as of 2026-12-24',
    url: 'https://github.com/kevinzakka/mjbench/tree/b074431f95d4c415e05e9615cfee202e56984658',
    type: 'docs',
  },
  // 73 rows in the tables of the README: 26 arms, 11 humanoids, 11 end-effectors, 8 quadrupeds, 7 mobile manipulators,
  // 3 biomechanical, 2 dual arms, 2 drones, 1 biped, 1 mobile base, 1 other. Licenses: Apache-2.0 33, BSD 27, MIT 13.
  // "XML and asset files in each individual model directory of this repository are subject to different license
  // terms." "the current state of many models is not necessarily as good as it could be." "The grading system will be
  // applied to each model once a proper system identification toolbox is created". "uvx mujoco-menagerie view
  // unitree_go2".
  {
    id: 'mujoco-menagerie-2026',
    title: 'MuJoCo Menagerie',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'README of google-deepmind/mujoco_menagerie, as of 2026-12-22',
    url: 'https://github.com/google-deepmind/mujoco_menagerie/blob/0b8773ab17a2472e819ac366cd9f73d4df352435/README.md',
    type: 'docs',
  },
  // "uvx mujoco-menagerie names | info NAME | path NAME [ENTRY] | view NAME [ENTRY] | prefetch [NAME...] | ...".
  // mm.get('franka_emika_panda'). Run on 2026-12-27 with release 2026.12.10: names printed 74 names.
  {
    id: 'mujoco-menagerie-python-2026',
    title: 'MuJoCo Menagerie Python Library',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco_menagerie, as of 2026-12-22',
    url: 'https://github.com/google-deepmind/mujoco_menagerie/blob/0b8773ab17a2472e819ac366cd9f73d4df352435/python/DOC.md',
    type: 'docs',
  },
  // "mujoco_warp>=4.2.0" and "mujoco[sysid]>=4.2.0".
  {
    id: 'mujoco-playground-requirements-2026',
    title: 'MuJoCo Playground 1.1.1 requirements',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'google-deepmind/mujoco_playground, version 1.1.1',
    url: 'https://github.com/google-deepmind/mujoco_playground/blob/v1.1.1/pyproject.toml',
    type: 'docs',
  },
  // Supported robots: SO-101, I2RT YAM Pro and Trossen WXAI arms, "29-DoF humanoid robot for whole-body motion
  // tracking" (Unitree G1) and "31-actuator bimanual mobile manipulator" (Dyna Taku), the last in simulation only.
  {
    id: 'mujoco-playground-robots-2026',
    title: 'Robots',
    authors: MAKER,
    year: 2026,
    accessedOn: READ,
    venue: 'MuJoCo Playground documentation, version 1.1.1',
    url: 'https://github.com/google-deepmind/mujoco_playground/blob/v1.1.1/mujoco_playground/docs/robots.rst',
    type: 'docs',
  },
  // "mujoco-warp~=3.11.0" and "mujoco~=3.11.0", which admits only 3.11 releases.
  {
    id: 'mjlab-requirements-2026',
    title: 'mjlab 1.6.2 requirements',
    authors: ['The mjlab Developers'],
    year: 2026,
    accessedOn: READ,
    venue: 'mujocolab/mjlab, version 1.6.2',
    url: 'https://github.com/mujocolab/mjlab/blob/v1.6.2/pyproject.toml',
    type: 'docs',
  },
  // "mujoco-warp~=4.1.0" and "mujoco-core~=4.1.0".
  {
    id: 'newton-requirements-2026',
    title: 'Newton 1.9.0 requirements',
    authors: ['Newton project (Linux Foundation)'],
    year: 2026,
    accessedOn: READ,
    venue: 'newton-physics/newton, version 1.9.0',
    url: 'https://github.com/newton-physics/newton/blob/v1.9.0/pyproject.toml',
    type: 'docs',
  },
  // "Isaac Lab owns the Newton, MuJoCo, and torch versions." "mujoco~=4.1.0", "mujoco-warp~=4.1.0".
  {
    id: 'isaac-lab-requirements-file-2026',
    title: 'Isaac Lab 3.1 requirements',
    authors: ['The Isaac Lab Project Developers'],
    year: 2026,
    accessedOn: READ,
    venue: 'isaac-sim/IsaacLab, version 3.1.0',
    url: 'https://github.com/isaac-sim/IsaacLab/blob/v3.1.0/pyproject.toml',
    type: 'docs',
  },
];
