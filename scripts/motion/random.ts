/** Seeded random numbers for the clip exporters, so a re-run writes identical bytes. */

export interface SeededRandom {
  /** A uniform draw from 0 up to, not including, 1. */
  uniform(): number;
  /** A draw from a normal distribution with mean 0 and standard deviation 1. */
  normal(): number;
}

/** mulberry32 for the uniforms and Box-Muller for the normals. */
export function seededRandom(seed: number): SeededRandom {
  let state = seed >>> 0;
  const uniform = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  const normal = () =>
    Math.sqrt(-2 * Math.log(1 - uniform())) *
    Math.cos(2 * Math.PI * uniform());
  return { uniform, normal };
}
