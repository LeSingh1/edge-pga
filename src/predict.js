#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { project, pOver } from "./projection.js";
import { loadCalibrator, calibrate } from "./calibration.js";
import { kelly } from "./ev.js";

// Usage:
//   node src/predict.js --stat "Points" --line 24.5 --log 27,19,31,22,28
//   node src/predict.js --sport nba --stat Points --line 24.5 --log 27,19,31,22,28 --odds standard --payout 1.0
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith("--")) args[a.slice(2)] = process.argv[i + 1];
}
const sport = (args.sport || "pga").toLowerCase();
const stat = args.stat || "Points";
const line = Number(args.line);
const odds = args.odds || "standard";
const payout = Number(args.payout ?? 1.0);
const log = (args.log || "").split(",").map(Number).filter((x) => !Number.isNaN(x));

if (!log.length || Number.isNaN(line)) {
  console.log('usage: node src/predict.js --stat "Points" --line 24.5 --log 27,19,31,22,28 [--odds standard] [--payout 1.0]');
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const modelPath = join(here, "..", "models", "calibration.json");
const cal = loadCalibrator(modelPath);

const { mean, sigma, sampleSize } = project(log);
const raw = pOver(mean, sigma, line);
const cOver = calibrate(cal, raw, stat, odds);
const cUnder = 1 - cOver;
const side = cOver >= cUnder ? "OVER" : "UNDER";
const p = Math.max(cOver, cUnder);
const stake = kelly(p, 1 + payout);

console.log(`${sport.toUpperCase()} ${stat} line ${line}  (last ${sampleSize} games)`);
console.log(`  projection   ${mean.toFixed(1)} +/- ${sigma.toFixed(1)}`);
console.log(`  raw P(over)  ${(raw * 100).toFixed(1)}%`);
console.log(`  calibrated   over ${(cOver * 100).toFixed(1)}%  under ${(cUnder * 100).toFixed(1)}%`);
console.log(`  lean         ${side} ${(p * 100).toFixed(1)}%`);
console.log(`  1/4 Kelly    ${(stake * 100).toFixed(1)}% of bankroll`);
