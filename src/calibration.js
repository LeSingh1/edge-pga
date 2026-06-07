import { readFileSync } from "node:fs";

// Linear interpolation over an isotonic (monotonic) calibration curve.
function interp(x, y, p) {
  if (p <= x[0]) return y[0];
  if (p >= x[x.length - 1]) return y[y.length - 1];
  let lo = 0, hi = x.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (x[mid] <= p) lo = mid; else hi = mid; }
  const span = x[hi] - x[lo] || 1;
  return y[lo] + ((p - x[lo]) / span) * (y[hi] - y[lo]);
}

// Load a trained calibrator shipped in models/.
export function loadCalibrator(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

// Map a raw model probability to the observed hit rate using the trained curve
// for this stat. The swing is clamped to +/-0.20 so a sparse or overfit bucket
// cannot turn a coinflip into a near lock. This clamp is the single most
// important guardrail in the model. Without it, thin buckets produced fake 95%
// calls that contradicted the projection.
export function calibrate(model, rawP, stat, oddsType = "standard", clamp = 0.2) {
  const bucket = model.buckets[`${stat}|${oddsType}`] || model.buckets[`${stat}|standard`];
  if (!bucket) return rawP; // no curve for this stat, trust the raw model
  const corrected = interp(bucket.x, bucket.y, rawP);
  const swing = Math.max(-clamp, Math.min(clamp, corrected - rawP));
  return Math.max(0.02, Math.min(0.98, rawP + swing));
}
