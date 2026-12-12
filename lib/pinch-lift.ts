export const BLOCK_WIDTH_M = 0.05;
export const PAD_RADIUS_M = 0.006;
export const BLOCK_WEIGHT_N = 2;
export const START_SQUEEZE_N = 5;

/** Static force and moment balance in the plane of the two vertical block faces. */
export function pinchBalance(tiltRadians: number, squeezeN: number, friction: number) {
  const halfWidth = BLOCK_WIDTH_M / 2;
  const contactSlope = (halfWidth + PAD_RADIUS_M) * Math.tan(tiltRadians) / halfWidth;
  // A higher right contact makes the two horizontal normal forces turn the block.
  // The vertical forces must cancel that moment as well as carry the weight.
  const leftN = BLOCK_WEIGHT_N / 2 + squeezeN * contactSlope;
  const rightN = BLOCK_WEIGHT_N / 2 - squeezeN * contactSlope;
  const requiredN = Math.max(Math.abs(leftN), Math.abs(rightN));
  const limitN = friction * squeezeN;
  const marginN = limitN - requiredN;
  const outcome = Math.abs(marginN) < 1e-10 ? 'At limit' : marginN > 0 ? 'Holds' : 'Slips';
  return {
    leftN, rightN, requiredN, limitN, outcome,
    lineAngle: Math.atan(Math.abs(contactSlope)),
    coneAngle: Math.atan(friction),
  };
}
