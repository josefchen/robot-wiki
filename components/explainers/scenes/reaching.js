// Move 4: Reaching. Takeaway: the robot works backwards from where the hand must go to an angle
// for every joint, and some places it simply cannot reach.
import { THREE, shapes, slicer } from '../kit.js';
import { loadSO101 } from '../models/so101.js';
import { EXPLAINER_WORDS } from '../words.ts';

const DEG = 180 / Math.PI;
const HOME = { shoulder_pan: 0, shoulder_lift: -0.9, elbow_flex: 0.9, wrist_flex: 0.9, wrist_roll: 0, gripper: 0.5 };

const STEP_TEXT = EXPLAINER_WORDS.reaching.steps;

/** Where the elbow joint is, in world metres. The base stands on the table at height 0. */
export function elbowAt(arm, out = new THREE.Vector3()) {
  arm.root.updateMatrixWorld(true);
  return arm.joints.elbow_flex.spin.getWorldPosition(out);
}

/**
 * Two poses that put the tip on one target. They are named by the measured height of the elbow, lower
 * `down` and higher `up`, never by the pose the solver started from, so a name cannot disagree with the arm.
 */
export function elbowPoses(arm, target) {
  const starts = [
    { pose: { ...HOME, elbow_flex: 1.2, shoulder_lift: -1.0 } },
    { pose: { ...HOME, shoulder_lift: 0.6, elbow_flex: -1.2, wrist_flex: 1.6 }, iterations: 60 },
  ];
  const [down, up] = starts
    .map(({ pose, iterations }) => {
      arm.setPose(pose);
      const { error } = arm.solveIK(target, { iterations });
      return { pose: arm.getPose(), error, height: elbowAt(arm).y };
    })
    .sort((a, b) => a.height - b.height);
  return { down, up };
}

/**
 * /how-robots-work/ is not to be edited, so its choice keeps the names it shipped with, which are the
 * wrong way round. To correct that page too, drop the second set and use ELBOW_NAMES everywhere.
 */
const ELBOW_NAMES = { down: 'Elbow down', up: 'Elbow up' };
const FROZEN_ELBOW_NAMES = { down: 'Elbow up', up: 'Elbow down' };

const HOW = `
    <li>Arm: SO-101 (<a href="https://github.com/TheRobotStudio/SO-ARM100" target="_blank" rel="noopener">TheRobotStudio</a>, Apache-2.0), with joint limits from its URDF.</li>
    <li>The arm solves for four joints (shoulder pan, shoulder lift, elbow, wrist flex) with cyclic coordinate descent, a simple inverse-kinematics method that turns one joint at a time toward the target. Real controllers usually use faster Jacobian-based solvers; the idea is the same.</li>
    <li>The sliders place the cup relative to the model origin. At 0° it is straight ahead. Each mark is a tested target on that line. From the same starting pose the solver tried a target every 0.5 cm, 8.5 cm above the table. A mark means the modeled tip finished within 1 cm. Turning the cup to another angle runs a fresh solve.</li>
`;

export default {
  id: 'reaching',
  how: `<ul>${HOW}</ul>`,
  howInArticle: `<ul>${HOW}
    <li>The two poses in step 4 are named by the height of the elbow joint above the table, about 23 cm up and 19 cm down. The elbow bends the same way in both, and the wrist makes up the difference.</li>
  </ul>`,

  async mount(stage, ui, { inArticle = false } = {}) {
    const elbowNames = inArticle ? ELBOW_NAMES : FROZEN_ELBOW_NAMES;
    stage.setScale(0.5);
    const arm = await loadSO101(stage, { pose: HOME });
    stage.world.add(arm.root); arm.seat();
    const SIDE = { t: [0.2, 0.12, 0], p: [0.2, 0.3, 0.95] };
    stage.camera.position.set(...SIDE.p); stage.controls.target.set(...SIDE.t);

    // The cup: the thing the reader moves, so it carries the focus colour.
    const cup = new THREE.Group();
    const cupMat = stage.material('focus');
    const body = shapes.mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.06, 40, 1, true), cupMat);
    body.position.y = 0.03;
    const base = shapes.mesh(new THREE.CircleGeometry(0.02, 32), cupMat); base.rotation.x = -Math.PI / 2; base.position.y = 0.001;
    const handle = shapes.mesh(new THREE.TorusGeometry(0.014, 0.004, 10, 24, Math.PI), cupMat); handle.position.set(0.024, 0.032, 0); handle.rotation.z = -Math.PI / 2;
    cup.add(body, base, handle);
    cup.position.set(0.22, 0, 0.0);
    stage.world.add(cup);
    const grab = () => cup.position.clone().add(new THREE.Vector3(0, 0.085, 0));

    // Plot only the positions where the radial sampling actually found a pose.
    const J = arm.joints;
    const saved = arm.getPose();
    const samples = [];
    const breathe = slicer();
    for (let r = 0.04; r <= 0.6; r += 0.005) {
      arm.setPose(HOME);
      const ok = arm.solveIK(new THREE.Vector3(r, 0.085, 0), { iterations: 40 }).error < 0.01;
      if (ok) samples.push(r);
      await breathe();
    }
    arm.setPose(saved);
    const marker = new THREE.CircleGeometry(0.004, 12).rotateX(-Math.PI / 2);
    const cloud = new THREE.InstancedMesh(marker, stage.material('ok'), samples.length);
    samples.forEach((r, i) => cloud.setMatrixAt(i, new THREE.Matrix4().makeTranslation(r, 0.002, 0)));
    cloud.computeBoundingBox(); cloud.visible = false; stage.world.add(cloud);
    const zoneLabel = stage.label('Reached in the forward test', () => new THREE.Vector3(samples.at(-1), 0.005, 0), { tone: 'ok' }).show(false);

    // Ghost arm for the second solution.
    const ghost = await loadSO101(stage, { pose: HOME });
    ghost.root.traverse((o) => { if (o.isMesh) { o.material = stage.mats.flat.ref; o.castShadow = false; } });
    ghost.root.visible = false; stage.world.add(ghost.root); ghost.seat();

    // Hand trace for step 1.
    const trace = shapes.line(stage, [new THREE.Vector3(), new THREE.Vector3()], 'ref', { dashed: true });
    trace.visible = false; stage.world.add(trace);
    const tracePts = [];

    const handLabel = stage.label('Hand', () => arm.tipWorld(), { tone: 'plain' }).show(false);
    const cupLabel = stage.label('Cup', () => cup.position.clone().add(new THREE.Vector3(0, 0.07, 0)), { tone: 'focus' }).show(false);

    // How far each joint is turned, without a sign: which way it turns is plain on the stage, and a minus sign is not.
    const turned = (rad) => `${Math.abs(Math.round(rad * DEG))}°`;
    const angles = () => `Joint angles from zero: ${['shoulder_pan', 'shoulder_lift', 'elbow_flex', 'wrist_flex'].map((k) => `${{ shoulder_pan: 'base', shoulder_lift: 'shoulder', elbow_flex: 'elbow', wrist_flex: 'wrist' }[k]} <b>${Math.round(J[k].value * DEG)}°</b>`).join(', ')}.`;
    let state = 'idle';
    // Next to the green reach zone, a reached cup turns green too, so the step keeps one colour.
    let reachedRole = 'focus';
    const solve = () => {
      const r = arm.solveIK(grab());
      const ok = r.error < 0.01;
      cupMat.color.copy(ok ? stage.colors[reachedRole] : stage.colors.fail);
      cupLabel.set(ok ? 'Reached' : 'Missed target').tone(ok ? reachedRole : 'fail');
      ui.readout(ok ? 'Reached within 1 cm. ' + angles() : `This solve ended <b>${(r.error * 100).toFixed(1)} cm</b> from the target.`);
      return ok;
    };
    const position = ui.positionSliders([
      { label: 'Cup distance', min: 7, max: 60, unit: 'cm' },
      { label: 'Cup angle', min: -180, max: 180, unit: '°' },
    ], (distance, angle) => {
      cup.position.set(distance / 100 * Math.cos(angle / DEG), 0, distance / 100 * Math.sin(angle / DEG));
      position.set(distance, angle);
      solve();
    });
    const syncCup = () => position.set(Math.hypot(cup.position.x, cup.position.z) * 100, Math.atan2(cup.position.z, cup.position.x) * DEG);
    const enableCup = () => { syncCup(); position.show(); drag.enable(true); };
    const drag = stage.draggable(cup, { handle: cup, plane: 'horizontal',
      constrain: (q) => { q.y = 0; if (q.lengthSq() === 0) q.copy(cup.position); return q.clampLength(0.07, 0.6); },
      onMove: (q) => { cup.position.copy(q); syncCup(); if (state === 'drag') solve(); } });
    drag.enable(false);
    let visit = 0;
    const tween = (duration, update) => {
      const current = visit;
      return stage.tween(duration, (k) => { if (current === visit) update(k); });
    };
    const moveCup = (to, d = 0.9) => { const from = cup.position.clone(); return tween(d, (k) => { cup.position.lerpVectors(from, to, k); solve(); }); };
    // Before the guess the cup slides away on its own, so the stage does not give the answer away.
    const slideCup = (to, d) => { const from = cup.position.clone(); return tween(d, (k) => { cup.position.lerpVectors(from, to, k); }); };
    const reachToward = (from, to, d) => tween(d, (k) => { arm.solveIK(new THREE.Vector3().lerpVectors(from, to, k).add(new THREE.Vector3(0, 0.085, 0))); });

    const shoulder = ui.slider({ label: 'Shoulder', left: 'Tilt back', right: 'Tilt forward', min: J.shoulder_lift.lower, max: J.shoulder_lift.upper, value: HOME.shoulder_lift,
      onInput: (v) => { J.shoulder_lift.set(v); tracePts.push(arm.tipWorld()); trace.update(tracePts); trace.visible = true; ui.readout(`Shoulder turned <b>${turned(v)}</b>. The dashed line is the hand's path.`); } });
    const sol = ui.choice({ label: 'Same cup,', options: [{ id: 'down', label: elbowNames.down }, { id: 'up', label: elbowNames.up }], value: 'down', onChange: (id) => showSolution(id) });
    shoulder.show(false); sol.show(false);

    // 4 cm above the joint, so the label clears the arm.
    const elbowLabel = stage.label(elbowNames.down, () => elbowAt(arm).add(new THREE.Vector3(0, 0.04, 0)), { tone: 'plain' }).show(false);
    let poses = null;
    const showSolution = (id) => {
      const other = id === 'up' ? 'down' : 'up';
      arm.setPose(poses[id].pose); ghost.setPose(poses[other].pose);
      if (inArticle) elbowLabel.set(elbowNames[id]).show(true);
      ui.readout(inArticle ? `Elbow <b>${Math.round(poses[id].height * 100)} cm</b> above the table. ${angles()}` : angles());
    };

    const reset = () => { state = 'idle'; reachedRole = 'focus'; drag.enable(false); position.show(false); cloud.visible = false; zoneLabel.show(false); ghost.root.visible = false; shoulder.show(false); sol.show(false); trace.visible = false; handLabel.show(false); cupLabel.show(false); elbowLabel.show(false); ui.hint(''); cup.visible = true; cupMat.color.copy(stage.colors.focus); return ++visit; };

    return {
      steps: [
        { text: STEP_TEXT[0],
          enter: async () => { reset(); stage.focus(arm.root); cup.visible = false; arm.setPose(HOME); shoulder.set(HOME.shoulder_lift); tracePts.length = 0; shoulder.show(true); handLabel.show(true); ui.readout(''); await stage.view([0.12, 0.14, 0], [0.12, 0.28, 0.8], 1); } },
        { text: STEP_TEXT[1],
          enter: async () => { const current = reset(); stage.focus(arm.root, cup); arm.setPose(HOME); cupLabel.set('Cup').tone('focus').show(true);
            await moveCup(new THREE.Vector3(0.22, 0, 0.0)); if (current !== visit) return;
            state = 'drag'; enableCup();
            await stage.view(SIDE.t, [0.45, 0.4, 0.85], 1); } },
        { text: STEP_TEXT[2],
          enter: async () => { const current = reset(); stage.focus(arm.root, cup, cloud); state = 'idle';
            const near = new THREE.Vector3(0.22, 0, 0.0), far = new THREE.Vector3(0.56, 0, 0.0);
            await moveCup(near, 0.4); if (current !== visit) return;
            ui.readout('');
            await stage.view([0.25, 0.12, 0], [0.25, 0.32, 1.15], 0.8); if (current !== visit) return;
            await slideCup(far, 1.0); if (current !== visit) return;
            await ui.predict({ question: 'Can the arm reach the cup over there?', answer: 'no',
              options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }],
              explain: 'At 56 cm the cup is over 52 cm horizontally from the base joint. The links from that joint to the tip total less than 48 cm. The marks on the line show forward targets the model reached.' });
            if (current !== visit) return;
            await reachToward(near, far, 1.2); if (current !== visit) return;
            state = 'drag'; reachedRole = 'ok'; solve(); cupLabel.show(true);
            cloud.visible = true; zoneLabel.show(true);
            await stage.fit([arm.root, cup, cloud], [0.12, 0.95, 1.0], { margin: 0.86, duration: 1.0 });
            if (current !== visit) return;
            enableCup(); ui.hint('Move the cup onto the marked line'); } },
        { text: STEP_TEXT[3],
          enter: async () => { reset(); stage.focus(arm.root, ghost.root, cup); state = 'idle';
            cup.position.set(0.2, 0, 0.0); poses = elbowPoses(arm, grab());
            ghost.root.visible = true; sol.show(true); sol.set('down'); showSolution('down');
            await stage.view([0.12, 0.13, 0], [0.12, 0.2, 0.8], 1.1); } },
        { text: STEP_TEXT[4],
          enter: async () => { reset(); stage.focus(arm.root, cup); state = 'drag'; arm.setPose(HOME); cup.position.set(0.22, 0, 0.06); solve(); cupLabel.show(true); enableCup(); ui.hint('Move the cup by dragging or using the sliders');
            await stage.view(SIDE.t, [0.45, 0.4, 0.85], 1); } },
      ],
      dispose() { visit++; drag.remove(); },
    };
  },
};
