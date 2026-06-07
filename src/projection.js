// Build a projection from a player's recent game log, then turn a betting line
// into a probability they go over. This is the raw model, before calibration.

// Standard normal CDF (Abramowitz and Stegun 26.2.17). Good to ~1e-7.
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-(z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

// Recent games count more. recentHalfLife is how many games back the weight
// halves, so a player's last game counts about twice their 5th-last.
export function project(values, { recentHalfLife = 5 } = {}) {
  const n = values.length;
  if (n === 0) return { mean: 0, sigma: 1, sampleSize: 0 };
  const w = values.map((_, i) => Math.pow(0.5, (n - 1 - i) / recentHalfLife));
  let wsum = 0, msum = 0;
  for (let i = 0; i < n; i++) { wsum += w[i]; msum += w[i] * values[i]; }
  const mean = msum / wsum;
  let vsum = 0;
  for (let i = 0; i < n; i++) vsum += w[i] * (values[i] - mean) ** 2;
  const sigma = Math.sqrt(vsum / wsum) || 1;
  return { mean, sigma, sampleSize: n };
}

// P(stat > line). Use half point lines so a result can never land on the
// number and void the bet.
export function pOver(mean, sigma, line) {
  if (sigma <= 0) return mean > line ? 0.99 : 0.01;
  return 1 - normCdf((line - mean) / sigma);
}
