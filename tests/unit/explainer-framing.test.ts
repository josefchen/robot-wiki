import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => { vi.unstubAllGlobals(); });

it('paired projections keep the same framing vertices as 26 independent searches', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  const { Stage, THREE } = await import('../../components/explainers/kit.js');
  const stage = Object.create(Stage.prototype);
  for (const geometry of [
    new THREE.BoxGeometry(1, 2, 3),
    new THREE.SphereGeometry(0.4, 24, 12),
    new THREE.CylinderGeometry(0.4, 0.9, 1.5, 17),
  ]) {
    const mesh = new THREE.Mesh(geometry);
    mesh.position.set(-0.2, 0.8, 0.1);
    mesh.rotation.x = 0.14;
    mesh.updateMatrixWorld();
    const check = () => {
      const position = geometry.getAttribute('position');
      const points = Array.from({ length: position.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(position, i));
      const expected = new Set<(typeof points)[number]>();
      for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
        if (!x && !y && !z) continue;
        const direction = new THREE.Vector3(x, y, z);
        expected.add(points.reduce((a, b) => b.dot(direction) > a.dot(direction) ? b : a));
      }
      expect(stage._subjectPoints([mesh])).toEqual([...expected].map(p => p.clone().applyMatrix4(mesh.matrixWorld)));
    };
    check();
    // Break ties on flat faces and invalidate the cached positions.
    geometry.rotateY(0.27).translate(0.13, -0.2, 0.31);
    check();
  }
});
