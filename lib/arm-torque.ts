/** One rigid, uniform horizontal link. Both forces act vertically. */
export function holdingTorque(lengthCm: number, armKg: number, loadKg: number) {
  const reach = lengthCm / 100;
  const arm = armKg * 9.81 * (reach / 2);
  const payload = loadKg * 9.81 * reach;
  return { arm, payload, total: arm + payload };
}
