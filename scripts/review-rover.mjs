// Independent calculation for the worked example in State Estimation.
// The rover drives straight, so its two position variances stay independent.
function normalSamples(seed) {
  let state = seed;
  function uniform() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 2 ** 32;
  }
  return () => Math.sqrt(-2 * Math.log(Math.max(uniform(), 1e-9))) * Math.cos(2 * Math.PI * uniform());
}

const wheelNoise = normalSamples(2);
const stepMetres = 0.5;
const processVariance = [0.015, 0.05].map(perMetre => perMetre * stepMetres);
const truth = [0, 0];
const prior = [0, 0];
const priorVariance = [0.03 ** 2, 0.03 ** 2];
for (let step = 0; step < 3; step++) {
  truth[0] += stepMetres;
  prior[0] += stepMetres;
  for (let axis = 0; axis < 2; axis++) {
    truth[axis] += Math.sqrt(processVariance[axis]) * wheelNoise();
    priorVariance[axis] += processVariance[axis];
  }
}

const ellipseArea = variance => 4 * Math.PI * Math.sqrt(variance[0] * variance[1]);
const errorCm = mean => 100 * Math.hypot(mean[0] - truth[0], mean[1] - truth[1]);
console.log('sensor\tsighting\tarea_before_m2\tarea_after_m2\tarea_remaining_pct\terror_before_cm\terror_after_cm');
for (const [sensor, spreadMetres, count] of [['good', 0.05, 3], ['poor', 0.25, 1]]) {
  const readingNoise = normalSamples(10);
  const mean = [...prior];
  const variance = [...priorVariance];
  for (let sighting = 1; sighting <= count; sighting++) {
    const before = ellipseArea(variance);
    const miss = errorCm(mean);
    for (let axis = 0; axis < 2; axis++) {
      const observation = truth[axis] + spreadMetres * readingNoise();
      const gain = variance[axis] / (variance[axis] + spreadMetres ** 2);
      mean[axis] += gain * (observation - mean[axis]);
      variance[axis] *= 1 - gain;
    }
    const after = ellipseArea(variance);
    console.log([sensor, sighting, before.toFixed(6), after.toFixed(6),
      (100 * after / before).toFixed(2), miss.toFixed(1), errorCm(mean).toFixed(1)].join('\t'));
  }
}
