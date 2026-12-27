import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { EXPLAINER_MOUNTS } from '@/components/explainers/mounts';
import { EXPLAINER_WORDS } from '@/components/explainers/words';

/**
 * Step 4 of the reaching lesson names two poses "Elbow up" and "Elbow down". This loads the arm the
 * scene draws, from the URDF and meshes the site ships, and measures where each elbow really is.
 */
type Pose = Record<string, number>;
type Arm = {
  root: THREE.Object3D;
  joints: Record<string, { value: number; lower: number; upper: number; spin: THREE.Object3D }>;
  setPose: (pose: Pose) => void;
  tipWorld: () => THREE.Vector3;
  seat: () => void;
};
type Found = { pose: Pose; error: number; height: number };

const CUP = new THREE.Vector3(0.2, 0.085, 0);
let arm: Arm;
let poses: { up: Found; down: Found };

beforeAll(async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
  vi.stubGlobal('fetch', async (url: string) => {
    const text = readFileSync(`public${url}`, 'utf8');
    return { text: async () => text, json: async () => JSON.parse(text) };
  });
  const { loadSO101 } = await import('@/components/explainers/models/so101.js');
  const { elbowPoses } = await import('@/components/explainers/scenes/reaching.js');
  const flat = new THREE.MeshBasicMaterial();
  arm = (await loadSO101({ mats: { flat: { clay: flat, dark: flat } } } as never)) as unknown as Arm;
  new THREE.Group().add(arm.root);
  arm.seat();
  poses = elbowPoses(arm as never, CUP) as typeof poses;
});

const elbowHeight = (pose: Pose) => {
  arm.setPose(pose);
  return arm.joints.elbow_flex.spin.getWorldPosition(new THREE.Vector3()).y;
};

describe('the two poses of the reaching lesson', () => {
  it('names the higher elbow up and the lower one down, centimeters apart', () => {
    const [up, down] = [elbowHeight(poses.up.pose), elbowHeight(poses.down.pose)];
    expect(up - down).toBeGreaterThan(0.03);
    // The heights the readout and "How this was made" give, in centimeters.
    expect(Math.round(up * 100)).toBe(23);
    expect(Math.round(down * 100)).toBe(19);
    expect(poses.up.height).toBeCloseTo(up, 9);
    expect(poses.down.height).toBeCloseTo(down, 9);
  });

  it('puts the tip on the same cup in both, inside every joint limit', () => {
    for (const { pose, error } of [poses.up, poses.down]) {
      expect(error).toBeLessThan(0.01);
      arm.setPose(pose);
      expect(arm.tipWorld().distanceTo(CUP)).toBeLessThan(0.01);
      for (const [name, value] of Object.entries(pose)) {
        expect(value, name).toBeGreaterThanOrEqual(arm.joints[name].lower);
        expect(value, name).toBeLessThanOrEqual(arm.joints[name].upper);
      }
    }
  });

  it('opens on the pose in the still picture, whose solid arm has the lower elbow', () => {
    const scene = readFileSync('components/explainers/scenes/reaching.js', 'utf8');
    expect(scene).toContain("const ELBOW_NAMES = { down: 'Elbow down', up: 'Elbow up' };");
    expect(scene).toContain("{ id: 'down', label: elbowNames.down }, { id: 'up', label: elbowNames.up }");
    expect(scene).toContain("sol.set('down'); showSolution('down');");
    const { stills } = EXPLAINER_MOUNTS.reaching;
    expect(stills[3]).toMatch(/solid arm has its elbow low.*faint arm has it high/);
  });
});

describe('the frozen lesson page', () => {
  it('keeps the names and method note it shipped with; only the article gets the correction', async () => {
    const { default: reaching } = await import('@/components/explainers/scenes/reaching.js');
    expect(reaching.how).not.toContain('step 4');
    expect(reaching.howInArticle).toContain('about 23 cm up and 19 cm down');
    const viewer = readFileSync('components/explainers/viewer.ts', 'utf8');
    expect(viewer).toContain('mod.mount(st, ui, { inArticle: Boolean(embed) })');
  });
});

describe('the still pictures in the article', () => {
  it('have one short caption each and never ask for a control the reader does not have yet', () => {
    const { stills } = EXPLAINER_MOUNTS.reaching;
    expect(stills).toHaveLength(EXPLAINER_WORDS.reaching.steps.length);
    for (const still of stills) {
      expect(still.trim().split(/\s+/).length, still).toBeLessThanOrEqual(25);
      expect(still, still).not.toMatch(/\bdrag\b|\bslider/i);
    }
  });
});
