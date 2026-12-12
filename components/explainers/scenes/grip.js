// A fixed squeeze must carry the load and balance the moment from unequal contact heights.
import { THREE, shapes, lerp, clamp, ease, reduceMotion } from '../kit.js';
import { makeGripper } from '../models/gripper.js';
import { EXPLAINER_WORDS } from '../words.ts';
import { BLOCK_WIDTH_M as W, PAD_RADIUS_M as R, START_SQUEEZE_N, pinchBalance } from '../../../lib/pinch-lift.ts';

const DEG = Math.PI / 180;
const H = 0.08, D = 0.045;                     // block height and depth in metres
const HOLD = new THREE.Vector3(0, 0.092, 0);   // block centre while held
const REST_Y = H / 2;                          // block centre when it sits on the table
const CONE_H = 0.04;                           // drawn length of each cone
const MAX_TILT_DEG = 40;
const TRY_TILT = 25 * DEG;                     // the tilt the reader is asked about
// Illustrative static friction for the pad and block together.
const SURF = { rubber: { mu: 1.0, name: 'Rubber' }, plastic: { mu: 0.3, name: 'Plastic' }, ice: { mu: 0.1, name: 'Ice' } };
const gapFor = (th) => (2 * (W / 2 + R)) / Math.cos(th);           // ball-centre spacing that just touches both faces

// Wall-clock animation, so motion keeps its timing on slow machines. A new step silences older animations.
function animator(stage) {
  let gen = 0;
  const now = () => performance.now() / 1000;
  const A = {
    next: () => ++gen,
    alive: (my) => my === gen,
    run(d, fn) {
      const my = gen;
      return new Promise((res) => {
        if (reduceMotion || d <= 0) { fn(1); res(); return; }
        const t0 = now();
        const off = stage.onFrame(() => {
          if (my !== gen) { off(); res(); return; }
          const k = Math.min(1, (now() - t0) / d); fn(ease(k));
          if (k >= 1) { off(); res(); }
        });
      });
    },
    // Ease the camera to look at `target` from `dir` (a direction), backed off far enough to fit halfW x halfH metres.
    frame(target, dir, halfW, halfH, d = 1.0) {
      const t = Math.tan((stage.camera.fov / 2) * DEG), dist = 1.08 * Math.max(halfH / t, halfW / (t * stage.camera.aspect));
      const T = new THREE.Vector3(...target), P = T.clone().addScaledVector(new THREE.Vector3(...dir).normalize(), dist);
      const t0 = stage.controls.target.clone(), p0 = stage.camera.position.clone();
      return A.run(d, (k) => { stage.controls.target.lerpVectors(t0, T, k); stage.camera.position.lerpVectors(p0, P, k); });
    },
  };
  return A;
}


const STEP_TEXT = EXPLAINER_WORDS.grip.steps;

export default {
  id: 'grip',
  how: `<ul>
    <li>The block weighs 2 N, with its center of mass halfway between two vertical faces 5 cm apart. Round pads of radius 6 mm press horizontally with equal force. Gravity acts through the center. The calculation balances forces and torque in this plane. It assumes rigid contacts and a slow lift.</li>
    <li>Each pad can supply friction up to its squeeze multiplied by the coefficient for the two surfaces. Rubber (1.0), plastic (0.3) and ice (0.1) are example settings. A real gripper needs a measurement for its own pad and object.</li>
    <li>At equal heights, the fingers each carry 1 N. Tilting the gripper makes its horizontal forces twist the block. The lower contact must supply extra upward friction to cancel that twist. “At limit” means the load just balances, with no friction to spare. The trial shows the proposed contacts. The illustrated lift has no measured slip speed.</li>
    <li>The line between contacts is a geometric test for planar force closure when squeeze can increase. A finite grip can still drop a load. <a href="https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-3-force-closure/" target="_blank" rel="noopener">Lynch and Park, Modern Robotics, §12.2.3</a>.</li>
    <li>In FIRMGrasp, 849 of 1,599 grasps lost computed force closure when friction was low. This was a model calculation. <a href="https://arxiv.org/html/2607.25049v2#S10.SS1" target="_blank" rel="noopener">Enwerem, Baras and Belta, 2026</a>.</li>
  </ul>`,

  async mount(stage, ui) {
    stage.setScale(0.32);
    const M = stage.mats;
    const A = animator(stage);

    // ---------- Gripper ----------
    const grip = makeGripper(stage, { pad: 'round', fingerLength: 0.075, padRadius: R });
    stage.world.add(grip.root);
    const knob = new THREE.Object3D(); knob.position.y = 0.105; grip.root.add(knob); // drag anchor on the housing

    // ---------- Block ----------
    const block = new THREE.Group();
    const solid = shapes.mesh(shapes.box(W, H, D, 0.004), M.clay);
    const glassMat = stage.material('clay', { opacity: 0.42 });
    const glass = shapes.mesh(shapes.box(W, H, D, 0.004), glassMat, { cast: true, receive: false });
    glass.renderOrder = 1;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)), stage.lineMaterial('dim', { opacity: 0.55 }));
    block.add(solid, glass, edges);
    stage.world.add(block);
    const blockPos = HOLD.clone();
    const setSee = (through) => { solid.visible = !through; glass.visible = through; edges.visible = through; };

    // ---------- Friction cones: apex at each contact, opening into the block along the face normal ----------
    const coneMats = { ok: stage.material('focus', { opacity: 0.3 }), bad: stage.material('fail', { opacity: 0.3 }) };
    const edgeMats = { ok: stage.lineMaterial('focus'), bad: stage.lineMaterial('fail') };
    const unitCone = new THREE.ConeGeometry(1, 1, 48, 1, true); unitCone.translate(0, -0.5, 0); // apex at origin, opens along -y
    const vGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1, -1, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, -1, 0)]);
    const rimGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 65 }, (_, i) => { const a = (i / 64) * Math.PI * 2; return new THREE.Vector3(Math.cos(a), -1, Math.sin(a)); }));
    const cones = [1, -1].map((nx) => {
      const g = new THREE.Group();
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(nx, 0, 0));
      const s = new THREE.Group(); g.add(s);
      const mesh = new THREE.Mesh(unitCone, coneMats.ok); mesh.renderOrder = 2;
      const v = new THREE.Line(vGeo, edgeMats.ok), rim = new THREE.Line(rimGeo, edgeMats.ok);
      s.add(mesh, v, rim);
      stage.world.add(g);
      return { g, s, mesh, lines: [v, rim] };
    });
    let coneGrow = 0;                        // 0..1, for the cones' entrance

    // ---------- Squeeze line between the contacts ----------
    const lineMats = { ok: stage.material('ink'), bad: stage.material('fail') };
    const squeeze = shapes.mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 10), lineMats.ok, { cast: false, receive: false });
    const dots = [0, 1].map(() => shapes.mesh(shapes.sphere(0.0024, 16), lineMats.ok, { cast: false, receive: false }));
    stage.world.add(squeeze, ...dots);

    // ---------- State ----------
    let theta = 0, surface = 'plastic', mode = 'script', showLine = false, showCones = false;
    let squeezeN = START_SQUEEZE_N;
    let balance = pinchBalance(theta, squeezeN, SURF[surface].mu);
    let revealOutcome = false, lastReadout = '';
    const alive = A.alive, run = A.run;

    const contacts = () => {
      const s = gapFor(theta) / 2, c = Math.cos(theta), sn = Math.sin(theta), G = grip.root.position;
      return [new THREE.Vector3(G.x - s * c + R, G.y - s * sn, 0), new THREE.Vector3(G.x + s * c - R, G.y + s * sn, 0)];
    };
    const applyGrip = () => { grip.root.rotation.z = theta; grip.setGap(gapFor(theta)); };

    // Labels (at most three on stage at once).
    const status = stage.label('Holds', () => new THREE.Vector3(blockPos.x, Math.max(blockPos.y - H / 2 - 0.016, 0.014), D / 2), { tone: 'plain' }).show(false);
    const coneLabel = stage.label('Fingertip cone', () => { const [a] = contacts(); return a.add(new THREE.Vector3(CONE_H * 0.55, CONE_H * Math.tan(balance.coneAngle) * 0.7 * coneGrow, 0)); }, { tone: 'focus' }).show(false);
    const lineLabel = stage.label('Line between contacts', () => { const [a, b] = contacts(); return a.lerp(b, 0.78).add(new THREE.Vector3(0, 0.004, 0)); }, { tone: 'plain' }).show(false);
    const lowerLabel = stage.label('Lower finger', () => {
      const finger = grip.fingers[theta > 0 ? 0 : 1];
      return finger.localToWorld(new THREE.Vector3(finger.userData.side * 0.014, 0.027, 0.012));
    }).show(false);
    ui.readoutEl.setAttribute('role', 'status');
    const tilt = ui.slider({ label: 'Tilt', unit: '°', min: -MAX_TILT_DEG, max: MAX_TILT_DEG, step: 1,
      value: 0, onInput: (degrees) => setTilt(degrees * DEG) });
    const squeezeControl = ui.slider({ label: 'Squeeze per finger', unit: 'N', min: 0, max: 10, step: 1,
      value: squeezeN, onInput: (value) => { squeezeN = value; updateTrial(); } });
    const surf = ui.choice({ label: 'Surface', value: 'plastic',
      options: Object.entries(SURF).map(([id, s]) => ({ id, label: s.name })), onChange: (id) => setSurface(id) });

    const updateTrial = () => {
      balance = pinchBalance(theta, squeezeN, SURF[surface].mu);
      status.set(balance.outcome).tone(balance.outcome === 'Slips' ? 'fail' : 'plain');
      lowerLabel.show(mode === 'live' && theta !== 0 && squeezeN > 0);
      if (mode !== 'live') return;
      const { leftN, rightN, requiredN, limitN, outcome, lineAngle, coneAngle } = balance;
      const digits = outcome !== 'At limit' && requiredN.toFixed(2) === limitN.toFixed(2) ? 4 : 2;
      const finger = leftN === rightN ? 'Each finger needs' : 'The lower finger needs';
      const spare = outcome === 'At limit' ? ' No friction to spare.' : '';
      const inside = lineAngle <= coneAngle ? 'inside' : 'outside';
      const html = `<b>${outcome}.</b> ${finger} <b>${requiredN.toFixed(digits)} N</b> of upward friction. Each can supply <b>${limitN.toFixed(digits)} N</b>.${spare}<br>The contact line is ${inside} the cones (${(lineAngle / DEG).toFixed(1)}° from horizontal, cone limit ${(coneAngle / DEG).toFixed(1)}°).`;
      if (html !== lastReadout) { ui.readout(html); lastReadout = html; }
    };
    const setTilt = (th) => {
      const degrees = clamp(Math.round(th / DEG), -MAX_TILT_DEG, MAX_TILT_DEG);
      theta = degrees * DEG;
      tilt.set(degrees); applyGrip(); updateTrial();
    };
    const setSurface = (id) => { surface = id; surf.set(id); updateTrial(); };
    const drag = stage.draggable(knob, { handle: grip.root, plane: 'vertical',
      onMove: (q) => setTilt(Math.atan2(-(q.x - grip.root.position.x), Math.max(0.01, q.y - grip.root.position.y))) });
    drag.enable(false);

    stage.onFrame(() => {
      block.position.copy(blockPos);
      const [a, b] = contacts();
      // Color marks the geometry only. A grip inside the cones can still be overloaded.
      const showBad = revealOutcome && balance.lineAngle > balance.coneAngle;
      cones.forEach((c, i) => {
        c.g.position.copy(i ? b : a); c.g.visible = showCones && coneGrow > 0.001;
        const r = Math.tan(balance.coneAngle) * CONE_H * coneGrow; c.s.scale.set(r, CONE_H * coneGrow, r);
        c.mesh.material = showBad ? coneMats.bad : coneMats.ok; c.lines.forEach((l) => { l.material = showBad ? edgeMats.bad : edgeMats.ok; });
      });
      const mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
      squeeze.position.copy(mid); squeeze.scale.set(1, len, 1);
      squeeze.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      squeeze.visible = showLine; dots[0].position.copy(a); dots[1].position.copy(b); dots.forEach((d) => { d.visible = showLine; });
      const lm = showBad ? lineMats.bad : lineMats.ok; squeeze.material = lm; dots.forEach((d) => { d.material = lm; });
    });

    const reset = () => {
      mode = 'script'; revealOutcome = false; lastReadout = '';
      drag.enable(false); tilt.show(false); squeezeControl.show(false); surf.show(false);
      ui.hint(''); ui.readout('');
      status.show(false); coneLabel.show(false); lineLabel.show(false);
      showLine = false; showCones = false; coneGrow = 0;
      squeezeN = START_SQUEEZE_N; squeezeControl.set(squeezeN);
      surface = 'plastic'; surf.set(surface);
      grip.root.position.copy(HOLD); setTilt(0);
      blockPos.copy(HOLD); setSee(false);
    };
    const growCones = (d = 0.8) => { showCones = true; const from = coneGrow; return run(d, (k) => { coneGrow = lerp(from, 1, k); }); };
    const goLive = () => {
      mode = 'live'; revealOutcome = true; lineLabel.show(false);
      drag.enable(true); tilt.show(true); squeezeControl.show(true);
      ui.hint('Drag the gripper to tilt it'); status.show(true); updateTrial();
    };

    stage.camera.position.set(0.12, 0.19, 0.52); stage.controls.target.set(0, 0.115, 0);

    return {
      steps: [
        { text: STEP_TEXT[0],
          enter: async () => {
            const my = A.next(); reset(); stage.focus(...grip.fingers, block);
            blockPos.set(0, REST_Y, 0);
            grip.root.position.set(0, REST_Y + 0.1, 0); grip.setGap(0.096);
            A.frame([0, 0.15, 0], [0.22, 0.14, 1], 0.075, 0.15);
            await run(0.7, (k) => { grip.root.position.y = lerp(REST_Y + 0.1, REST_Y, k); }); if (!alive(my)) return;
            await run(0.35, (k) => grip.setGap(lerp(0.096, gapFor(0), k))); if (!alive(my)) return;
            await run(0.8, (k) => { const y = lerp(REST_Y, HOLD.y, k); grip.root.position.y = y; blockPos.y = y; }); if (!alive(my)) return;
            status.show(true);
          } },
        { text: STEP_TEXT[1],
          enter: async () => {
            const my = A.next(); reset(); stage.focus(block, ...cones.map((c) => c.g)); setSee(true);
            A.frame([0, HOLD.y + 0.012, 0], [0.1, 0.1, 1], 0.07, 0.068);
            await growCones(0.9); if (!alive(my)) return;
            coneLabel.show(true);
          } },
        { text: STEP_TEXT[2],
          enter: async () => {
            const my = A.next(); reset(); stage.focus(...grip.fingers, block, ...cones.map((c) => c.g)); setSee(true);
            blockPos.set(0, REST_Y, 0);
            grip.root.position.set(0, REST_Y + 0.1, 0); grip.setGap(0.11);
            A.frame([0, 0.1, 0], [0.12, 0.12, 1], 0.075, 0.112);
            await run(0.6, (k) => { theta = lerp(0, TRY_TILT, k); grip.root.rotation.z = theta; }); if (!alive(my)) return;
            await run(0.6, (k) => { grip.root.position.y = lerp(REST_Y + 0.1, REST_Y, k); }); if (!alive(my)) return;
            await run(0.35, (k) => grip.setGap(lerp(0.11, gapFor(theta), k))); if (!alive(my)) return;
            setTilt(TRY_TILT);
            await growCones(0.5); if (!alive(my)) return;
            showLine = true; lineLabel.show(true);
            await ui.predict({ question: 'At 25° with plastic pads and 5 N per finger, will the 2 N block come up?', answer: 'slips',
              options: [{ id: 'holds', label: 'It comes up' }, { id: 'slips', label: 'It slips out' }],
              explain: 'It slips. The line between the contacts leans 30° from horizontal, outside the 17° plastic cones. After the lift, bring the tilt back to zero and try the same squeeze.' });
            if (!alive(my)) return;
            revealOutcome = true; status.show(true);
            await run(0.8, (k) => { grip.root.position.y = lerp(REST_Y, HOLD.y, k); }); if (!alive(my)) return;
            await run(0.55, (k) => { grip.root.position.y = lerp(HOLD.y, REST_Y, k); }); if (!alive(my)) return;
            goLive();
          } },
        { text: STEP_TEXT[3],
          enter: () => {
            A.next(); reset(); stage.focus(...grip.fingers, block, ...cones.map((c) => c.g)); setSee(true);
            showCones = true; showLine = true; coneGrow = 1;
            setTilt(TRY_TILT); setSurface('ice'); surf.show(true); goLive();
            return A.frame([0, 0.1, 0], [0.12, 0.12, 1], 0.075, 0.112);
          } },
        { text: STEP_TEXT[4],
          enter: () => {
            A.next(); reset(); stage.focus(block, ...cones.map((c) => c.g)); setSee(true);
            showCones = true; showLine = true; coneGrow = 1;
            surf.show(true); goLive();
            return A.frame([0, HOLD.y + 0.016, 0], [0.12, 0.12, 1], 0.07, 0.09);
          } },
      ],
      dispose() { A.next(); drag.remove(); ui.readoutEl.removeAttribute('role'); },
    };
  },
};
