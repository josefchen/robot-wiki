/**
 * The scene-representation ladder for the classical/scene-representation
 * module. Pure data and geometry; no rendering.
 *
 * The instrument asks one question of five representations over one fixed
 * synthetic scene: what does the robot actually have in memory, and what
 * can it answer from it. Three capabilities are graded per representation
 * (is this cell free, give me a surface normal for contact, render this
 * from a viewpoint I never visited), and a memory footprint is computed
 * from the same physical scene at four working resolutions.
 *
 * Two invariants the module's assertions depend on, so keep them:
 *
 * 1. Capability grades are a property of the REPRESENTATION alone. The
 *    resolution slider changes how much memory the map costs and how
 *    finely it is drawn, and it never changes what the map can answer: a
 *    point cloud at 6 mm spacing still carries no free-space label, and a
 *    finer occupancy grid still has no surface normal to hand a contact
 *    solver. Wiring resolution into capability would be a physics error
 *    as well as a test failure.
 *
 * 2. Footprint is strictly increasing as the voxel or sample spacing
 *    shrinks, for every representation, because every model here is
 *    proportional to a negative power of the spacing.
 *
 * The footprint models are declared approximations of published storage
 * layouts, not measurements of any particular implementation, and the
 * component says so on screen. Volumetric representations pay for the
 * whole volume; surface representations pay for the observed area only,
 * which is the reason a narrow-band signed-distance field holds fewer cells
 * than the occupancy grid it resembles and grows more slowly as the spacing
 * shrinks, even though each of its cells costs more bytes.
 */

export type RepresentationId =
  | 'point-cloud'
  | 'occupancy-grid'
  | 'tsdf'
  | 'mesh'
  | 'gaussian-splat';

export type CapabilityId = 'free-space' | 'contact-normal' | 'novel-view';

/** Grade of one capability. "partial" means it needs work the raw store does not do. */
export type CapabilityState = 'yes' | 'partial' | 'no';

export const CAPABILITIES: ReadonlyArray<{
  id: CapabilityId;
  /** Reader-facing question the capability answers. */
  label: string;
}> = [
  { id: 'free-space', label: 'Is this cell free' },
  { id: 'contact-normal', label: 'Surface normal for contact' },
  { id: 'novel-view', label: 'Render a novel view' },
];

export const CAPABILITY_STATE_TEXT: Record<CapabilityState, string> = {
  yes: 'yes',
  partial: 'only after work',
  no: 'no',
};

export interface Capability {
  state: CapabilityState;
  /** One clause naming why, for the on-screen indicator. */
  note: string;
}

/** Bytes per stored element, and what an element is. */
export interface FootprintModel {
  /**
   * 'volume' bills the whole scene volume at spacing^3; 'surface' bills
   * the observed surface area at spacing^2.
   */
  kind: 'volume' | 'surface';
  /** Bytes per cell or per surface element. */
  bytesPerElement: number;
  /**
   * Elements per cell (volumetric) or per surface cell (surface), so a
   * narrow-band field and a triangle soup can both be expressed against
   * the same spacing.
   */
  elementsPerCell: number;
  /** What one element is, for the on-screen readout. */
  elementName: string;
}

export interface Representation {
  id: RepresentationId;
  /** Button label and readout text. */
  short: string;
  /** Full name used in prose-adjacent readouts. */
  name: string;
  /** Indefinite article for `name`, so the readouts read as English. */
  article: 'a' | 'an';
  /** What the store literally holds. */
  stores: string;
  /** What it does with the region the sensor never saw. */
  unobserved: string;
  capabilities: Record<CapabilityId, Capability>;
  footprint: FootprintModel;
}

/** Scene volume actually mapped, cubic metres: a 3.0 x 3.0 x 2.0 m cell. */
export const SCENE_VOLUME_M3 = 18;

/** Observed surface area in that cell, square metres. */
export const SCENE_SURFACE_M2 = 14;

/**
 * Working resolutions, centimetres of voxel edge or sample spacing,
 * coarsest first. The slider indexes this array, so a higher slider value
 * is a finer map and a larger footprint.
 */
export const RESOLUTION_CM: readonly number[] = [30, 20, 15, 10];

export const DEFAULT_RESOLUTION_INDEX = 1;
export const DEFAULT_REPRESENTATION: RepresentationId = 'occupancy-grid';

export const REPRESENTATIONS: readonly Representation[] = [
  {
    id: 'point-cloud',
    short: 'Point cloud',
    name: 'point cloud',
    article: 'a',
    stores: 'One 3D sample per returned ray, with no ordering and no connectivity.',
    unobserved:
      'Nothing at all, which reads exactly like free space: an empty region and an unseen region are the same absence of points.',
    capabilities: {
      'free-space': {
        state: 'no',
        note: 'a missing point can mean empty or unobserved, and the store does not distinguish them',
      },
      'contact-normal': {
        state: 'partial',
        note: 'a normal has to be fitted from a local neighbourhood, and the fit is noisy on thin geometry',
      },
      'novel-view': {
        state: 'no',
        note: 'samples splat into gaps from any viewpoint the sensor did not occupy',
      },
    },
    footprint: {
      kind: 'surface',
      bytesPerElement: 16,
      elementsPerCell: 1,
      elementName: 'points',
    },
  },
  {
    id: 'occupancy-grid',
    short: 'Occupancy grid',
    name: 'occupancy grid',
    article: 'an',
    stores:
      'One occupancy probability per voxel, held as log-odds and updated by every ray that passes through.',
    unobserved:
      'An explicit unknown label, held apart from free and from occupied, which is the property the planner needs.',
    capabilities: {
      'free-space': {
        state: 'yes',
        note: 'free, occupied and unknown are three distinct cell states',
      },
      'contact-normal': {
        state: 'no',
        note: 'the surface sits somewhere inside an occupied voxel and the grid never says where',
      },
      'novel-view': {
        state: 'no',
        note: 'no appearance is stored, only occupancy',
      },
    },
    footprint: {
      kind: 'volume',
      bytesPerElement: 1,
      elementsPerCell: 1,
      elementName: 'voxels',
    },
  },
  {
    id: 'tsdf',
    short: 'Signed-distance field',
    name: 'truncated signed-distance field',
    article: 'a',
    stores:
      'A truncated projective signed-distance estimate plus a fusion weight, used to reconstruct the observed surface.',
    unobserved:
      'Voxels with zero weight, which is an honest unknown, though it is easy to read a zero-weight voxel as a zero distance if the weight is ignored.',
    capabilities: {
      'free-space': {
        state: 'yes',
        note: 'the sign says which side of the surface a query point is on',
      },
      'contact-normal': {
        state: 'yes',
        note: 'KinectFusion estimates a normal from numerical field derivatives near the surface, under an orthogonality assumption',
      },
      'novel-view': {
        state: 'partial',
        note: 'geometry renders, but only with whatever color was fused alongside it',
      },
    },
    footprint: {
      kind: 'surface',
      bytesPerElement: 8,
      elementsPerCell: 3,
      elementName: 'band voxels',
    },
  },
  {
    id: 'mesh',
    short: 'Mesh',
    name: 'triangle mesh',
    article: 'a',
    stores: 'Vertices and the triangles connecting them, with per-face normals.',
    unobserved:
      'A hole, unless somebody closes it, and hole filling invents geometry that was never measured.',
    capabilities: {
      'free-space': {
        state: 'partial',
        note: 'inside and outside are only defined once the mesh is watertight, which a scanned mesh is not',
      },
      'contact-normal': {
        state: 'yes',
        note: 'every face carries a normal by construction',
      },
      'novel-view': {
        state: 'partial',
        note: 'renders from any pose, at whatever fidelity the texture and the triangle budget allow',
      },
    },
    footprint: {
      kind: 'surface',
      bytesPerElement: 24,
      elementsPerCell: 2,
      elementName: 'triangles',
    },
  },
  {
    id: 'gaussian-splat',
    short: 'Gaussian splat',
    name: '3D Gaussian splat',
    article: 'a',
    stores:
      'Anisotropic Gaussians carrying position, covariance, opacity and view-dependent color.',
    unobserved:
      'Whatever the optimization found convenient, rendered with the same confidence as measured geometry. The store has no unknown state to report.',
    capabilities: {
      'free-space': {
        state: 'no',
        note: 'in original 3DGS, opacity controls alpha compositing rather than a calibrated free/occupied/unknown cell classification',
      },
      'contact-normal': {
        state: 'no',
        note: 'the stored volumetric Gaussian is not an explicit contact surface with normals; deriving contact geometry is separate work',
      },
      'novel-view': {
        state: 'yes',
        note: 'this is the objective the representation was optimized for',
      },
    },
    footprint: {
      kind: 'surface',
      bytesPerElement: 236,
      elementsPerCell: 1,
      elementName: 'Gaussians',
    },
  },
];

export function representationById(id: RepresentationId): Representation {
  const found = REPRESENTATIONS.find((r) => r.id === id);
  if (!found) throw new Error(`unknown scene representation: ${id}`);
  return found;
}

export function capabilityLabel(id: CapabilityId): string {
  const found = CAPABILITIES.find((c) => c.id === id);
  if (!found) throw new Error(`unknown capability: ${id}`);
  return found.label;
}

export function resolutionCm(index: number): number {
  const value = RESOLUTION_CM[index];
  if (value === undefined) throw new Error(`resolution index out of range: ${index}`);
  return value;
}

export interface Footprint {
  /** Number of stored elements at this resolution. */
  elements: number;
  /** Total bytes those elements occupy. */
  bytes: number;
  elementName: string;
}

/**
 * Storage cost of one representation at one voxel or sample spacing.
 *
 * Volumetric models bill SCENE_VOLUME_M3 at spacing cubed; surface models
 * bill SCENE_SURFACE_M2 at spacing squared. Both are strictly decreasing
 * in spacing, so both are strictly increasing in the slider.
 */
export function footprint(id: RepresentationId, cellCm: number): Footprint {
  if (!(cellCm > 0)) throw new Error(`cell size must be positive: ${cellCm}`);
  const model = representationById(id).footprint;
  const cellM = cellCm / 100;
  const cells =
    model.kind === 'volume'
      ? SCENE_VOLUME_M3 / cellM ** 3
      : SCENE_SURFACE_M2 / cellM ** 2;
  const elements = Math.round(cells * model.elementsPerCell);
  return {
    elements,
    bytes: elements * model.bytesPerElement,
    elementName: model.elementName,
  };
}

/** Human-readable byte count, two significant figures past the unit. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

/** Compact element count: 1,650 rather than 1650.0. */
export function formatCount(count: number): string {
  return count.toLocaleString('en-US');
}

/* ------------------------------------------------------------------ */
/* The fixed synthetic scene, in plan view                             */
/* ------------------------------------------------------------------ */

/**
 * Plan-view geometry, centimetres, x to the right and y away from the
 * viewer. The sensor sits at the bottom edge looking up the y axis, which
 * is what makes the occluder cast a region nothing ever measured.
 *
 * Three features earn their place: a thin object (a 2 cm post) far
 * narrower than any spacing on the slider, a transparent object whose depth
 * returns land behind where the surface really is, and an occluder with a
 * genuinely unobserved region behind it.
 */
export const SCENE_WIDTH_CM = 300;
export const SCENE_DEPTH_CM = 200;

export const SENSOR = { x: 150, y: 196 } as const;

export interface SceneRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Placed so that one row of boxes holds the whole strip at every size on the
 * slider, and ending where the bottle's shadow starts, so that only the box
 * hides part of it.
 */
export const BACK_WALL: SceneRect = { x: 20, y: 20, width: 235, height: 8 };
export const OCCLUDER: SceneRect = { x: 86, y: 88, width: 44, height: 20 };
/** Placed so that one box holds the whole post at every size on the slider. */
export const THIN_POST: SceneRect = { x: 204, y: 96, width: 2, height: 2 };
export const TRANSPARENT_BOTTLE: SceneRect = {
  x: 228,
  y: 62,
  width: 24,
  height: 24,
};

/**
 * How far behind a transparent surface its depth returns land, in
 * centimetres. Illustrative, not a datasheet figure: no depth-sensor
 * datasheet publishes an accuracy for a transparent surface at all, which
 * is the point the perception module makes about the same failure.
 */
export const TRANSPARENT_DEPTH_BIAS_CM = 16;

export interface Point {
  x: number;
  y: number;
}

/**
 * The region the box hides from the sensor, as a plan-view polygon: the
 * shadow the box casts away from the sensor, clipped at the back wall. The
 * sensor also sees the side of the box that faces it, so on that side the
 * shadow starts at the far corner.
 */
export function occlusionShadow(
  sensor: Point = SENSOR,
  box: SceneRect = OCCLUDER,
  clipY: number = BACK_WALL.y + BACK_WALL.height,
): Point[] {
  const seen = seenBoxOutline(sensor, box);
  const project = (corner: Point): Point => {
    const t = (clipY - sensor.y) / (corner.y - sensor.y);
    return { x: sensor.x + (corner.x - sensor.x) * t, y: clipY };
  };
  // Left to right along what the sensor sees of the box, then back along the wall.
  return [...seen, project(seen.at(-1)!), project(seen[0]!)];
}

/** The corners of the box that the sensor sees, left to right: its front, and the side turned towards the sensor. */
export function seenBoxOutline(sensor: Point = SENSOR, box: SceneRect = OCCLUDER): Point[] {
  const front = box.y + box.height;
  if (front >= sensor.y) throw new Error('occluder must sit in front of the sensor');
  const left = box.x;
  const right = box.x + box.width;
  return [
    ...(sensor.x < left ? [{ x: left, y: box.y }] : []),
    { x: left, y: front },
    { x: right, y: front },
    ...(sensor.x > right ? [{ x: right, y: box.y }] : []),
  ];
}

/**
 * A point behind the box that lies in an "unknown" cell at every spacing on
 * the slider, so the figure's arrow always ends on the dotted patch.
 */
export const HIDDEN_POINT: Point = { x: 78, y: 64 };

/** True when a plan-view point falls inside a convex polygon. */
export function pointInPolygon(point: Point, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]!;
    const b = polygon[j]!;
    const straddles = a.y > point.y !== b.y > point.y;
    if (!straddles) continue;
    const cross = ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
    if (point.x < cross) inside = !inside;
  }
  return inside;
}

export type CellState = 'free' | 'occupied' | 'unknown';

export interface GridCell {
  x: number;
  y: number;
  size: number;
  state: CellState;
}

export type SurfaceKind = 'wall' | 'occluder' | 'thin' | 'transparent';

/** Distance along a ray from the sensor to a rectangle, or Infinity when the ray misses it. */
function distanceToRect(rect: SceneRect, dx: number, dy: number): number {
  const xs = [(rect.x - SENSOR.x) / dx, (rect.x + rect.width - SENSOR.x) / dx];
  const ys = [(rect.y - SENSOR.y) / dy, (rect.y + rect.height - SENSOR.y) / dy];
  const enter = Math.max(Math.min(...xs), Math.min(...ys));
  const leave = Math.min(Math.max(...xs), Math.max(...ys));
  return enter > 0 && enter <= leave ? enter : Infinity;
}

/** The same distance to the round bottle. */
function distanceToBottle(dx: number, dy: number): number {
  const radius = TRANSPARENT_BOTTLE.width / 2;
  const ox = SENSOR.x - (TRANSPARENT_BOTTLE.x + radius);
  const oy = SENSOR.y - (TRANSPARENT_BOTTLE.y + radius);
  const along = ox * dx + oy * dy;
  const inside = along * along - (ox * ox + oy * oy - radius * radius);
  return inside < 0 ? Infinity : -along - Math.sqrt(inside);
}

/**
 * What the sensor reports along one unit direction: the first surface the
 * ray meets, and the distance of the depth reading. The reading lands on
 * the surface, except on glass, where it lands TRANSPARENT_DEPTH_BIAS_CM
 * too far away. A ray that leaves the room gives no reading.
 */
export function depthReading(dx: number, dy: number): { kind: SurfaceKind | null; distance: number } {
  const hits: ReadonlyArray<readonly [SurfaceKind, number]> = [
    ['wall', distanceToRect(BACK_WALL, dx, dy)],
    ['occluder', distanceToRect(OCCLUDER, dx, dy)],
    ['thin', distanceToRect(THIN_POST, dx, dy)],
    ['transparent', distanceToBottle(dx, dy)],
  ];
  const [kind, distance] = hits.reduce((first, hit) => (hit[1] < first[1] ? hit : first));
  if (!Number.isFinite(distance)) return { kind: null, distance };
  return { kind, distance: kind === 'transparent' ? distance + TRANSPARENT_DEPTH_BIAS_CM : distance };
}

/** One ray every tenth of a degree over the half circle in front of the sensor: 0.4 cm apart at the wall. */
export const RAY_COUNT = 1800;

/** The unit direction of ray `i`; the half step keeps every ray off the exact vertical. */
export function rayDirection(i: number): { dx: number; dy: number } {
  const angle = (Math.PI * (i + 0.5)) / RAY_COUNT;
  return { dx: Math.cos(angle), dy: -Math.sin(angle) };
}

/** A surface on the border between two cells belongs to the cell behind it. */
const BORDER_NUDGE_CM = 1e-6;

/**
 * The occupancy grid at one cell size, filled in from the sensor's rays.
 *
 * A cell is occupied when a ray ends in it. Of the others, a cell is free
 * when the sensor sees its middle and unknown when something hides it. An
 * end outweighs the rays that pass through the same cell, the rule OctoMap
 * applies to one scan. The transparent bottle is deliberately NOT occupied
 * at its true position: its readings land TRANSPARENT_DEPTH_BIAS_CM further
 * away, so the grid marks the wrong cells occupied and leaves the real
 * surface free. That is the failure the reader is meant to see, not a
 * modelling slip.
 */
export function occupancyCells(cellCm: number): GridCell[] {
  if (!(cellCm > 0)) throw new Error(`cell size must be positive: ${cellCm}`);
  const ends = new Set<string>();
  for (let i = 0; i < RAY_COUNT; i += 1) {
    const { dx, dy } = rayDirection(i);
    const reach = depthReading(dx, dy).distance + BORDER_NUDGE_CM;
    if (!Number.isFinite(reach)) continue;
    ends.add(
      `${Math.floor((SENSOR.x + dx * reach) / cellCm)},${Math.floor((SENSOR.y + dy * reach) / cellCm)}`,
    );
  }
  const cells: GridCell[] = [];
  for (let row = 0; (row + 1) * cellCm <= SCENE_DEPTH_CM + 0.001; row += 1) {
    for (let col = 0; (col + 1) * cellCm <= SCENE_WIDTH_CM + 0.001; col += 1) {
      const dx = (col + 0.5) * cellCm - SENSOR.x;
      const dy = (row + 0.5) * cellCm - SENSOR.y;
      const range = Math.hypot(dx, dy);
      const state: CellState = ends.has(`${col},${row}`)
        ? 'occupied'
        : depthReading(dx / range, dy / range).distance < range
          ? 'unknown'
          : 'free';
      cells.push({ x: col * cellCm, y: row * cellCm, size: cellCm, state });
    }
  }
  return cells;
}

export interface SurfaceSample {
  x: number;
  y: number;
  kind: SurfaceKind;
}

/**
 * Samples along the surfaces the sensor can actually see, at one spacing.
 *
 * Used by every surface-based panel (point cloud, signed-distance field,
 * mesh, splat) so they draw the same measured geometry and differ only in
 * how they store it. Two deliberate artefacts survive into the samples:
 * the thin post drops out entirely once the spacing exceeds its width, and
 * the transparent bottle's samples sit TRANSPARENT_DEPTH_BIAS_CM behind
 * the surface that produced them.
 */
export function surfaceSamples(spacingCm: number): SurfaceSample[] {
  if (!(spacingCm > 0)) throw new Error(`spacing must be positive: ${spacingCm}`);
  const shadow = occlusionShadow();
  const out: SurfaceSample[] = [];

  const wallY = BACK_WALL.y + BACK_WALL.height;
  for (let x = BACK_WALL.x; x <= BACK_WALL.x + BACK_WALL.width; x += spacingCm) {
    if (pointInPolygon({ x, y: wallY }, shadow)) continue;
    out.push({ x, y: wallY, kind: 'wall' });
  }

  // The faces of the box that the sensor sees, corner to corner, at about the asked spacing.
  const seen = seenBoxOutline();
  out.push({ ...seen[0]!, kind: 'occluder' });
  for (let i = 1; i < seen.length; i += 1) {
    const from = seen[i - 1]!;
    const to = seen[i]!;
    const steps = Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / spacingCm));
    for (let step = 1; step <= steps; step += 1) {
      const share = step / steps;
      out.push({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share, kind: 'occluder' });
    }
  }

  // A 2 cm post is only sampled when the spacing can resolve it.
  if (spacingCm <= THIN_POST.width) {
    for (
      let x = THIN_POST.x;
      x <= THIN_POST.x + THIN_POST.width;
      x += spacingCm
    ) {
      out.push({ x, y: THIN_POST.y + THIN_POST.height, kind: 'thin' });
    }
  } else {
    out.push({
      x: THIN_POST.x + THIN_POST.width / 2,
      y: THIN_POST.y + THIN_POST.height,
      kind: 'thin',
    });
  }

  // Rays spread over the bottle as the sensor sees it, just inside its two edges.
  const radius = TRANSPARENT_BOTTLE.width / 2;
  const toBottleX = TRANSPARENT_BOTTLE.x + radius - SENSOR.x;
  const toBottleY = SENSOR.y - (TRANSPARENT_BOTTLE.y + radius);
  const middle = Math.atan2(toBottleY, toBottleX);
  const half = Math.asin(radius / Math.hypot(toBottleX, toBottleY)) * 0.99;
  const steps = Math.max(4, Math.round((Math.PI * radius) / spacingCm));
  for (let i = 0; i <= steps; i += 1) {
    const angle = middle + half * ((2 * i) / steps - 1);
    const dx = Math.cos(angle);
    const dy = -Math.sin(angle);
    const { distance } = depthReading(dx, dy);
    out.push({ x: SENSOR.x + dx * distance, y: SENSOR.y + dy * distance, kind: 'transparent' });
  }

  return out;
}

/**
 * The samples of one surface, split wherever the sensor lost sight of it,
 * so a mesh through them keeps the hole behind the box.
 */
export function surfaceRuns(kind: SurfaceKind, spacingCm: number): SurfaceSample[][] {
  const runs: SurfaceSample[][] = [];
  for (const sample of surfaceSamples(spacingCm)) {
    if (sample.kind !== kind) continue;
    const run = runs.at(-1);
    const last = run?.at(-1);
    if (run && last && Math.hypot(sample.x - last.x, sample.y - last.y) < spacingCm * 1.5) run.push(sample);
    else runs.push([sample]);
  }
  return runs;
}

/**
 * Where a Gaussian splat renders geometry it never measured: samples
 * scattered through the occlusion shadow.
 *
 * Deterministic by construction (a fixed low-discrepancy walk, no RNG), so
 * the panel renders identically on the server and in the browser and a
 * screenshot taken twice is byte-identical.
 */
export function hallucinatedSplats(spacingCm: number): Point[] {
  const shadow = occlusionShadow();
  const xs = shadow.map((p) => p.x);
  const ys = shadow.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const step = Math.max(spacingCm, 4);
  const out: Point[] = [];
  let row = 0;
  for (let y = minY + step / 2; y < maxY; y += step) {
    row += 1;
    // Half-step stagger so the fill reads as a cloud rather than a grid.
    const offset = row % 2 === 0 ? step / 2 : 0;
    for (let x = minX + offset; x < maxX; x += step) {
      if (pointInPolygon({ x, y }, shadow)) out.push({ x, y });
    }
  }
  return out;
}
