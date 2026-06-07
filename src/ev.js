// PrizePicks style payouts and expected value.
// Flex pays partial hits. The bottom flex tier "cashes" but still pays less
// than the stake, so it is a loss. probProfit only counts tiers that pay > 1x.

export const POWER = { 2: 3, 3: 5, 4: 10, 5: 20, 6: 25 };
export const FLEX = {
  3: [{ hits: 3, mult: 3 }, { hits: 2, mult: 1 }],
  4: [{ hits: 4, mult: 6 }, { hits: 3, mult: 1.5 }],
  5: [{ hits: 5, mult: 10 }, { hits: 4, mult: 2 }, { hits: 3, mult: 0.4 }],
  6: [{ hits: 6, mult: 25 }, { hits: 5, mult: 2 }, { hits: 4, mult: 0.4 }],
};

// Probability of exactly h hits among independent picks (Poisson binomial).
export function hitDistribution(probs) {
  let dp = [1];
  for (const p of probs) {
    const next = new Array(dp.length + 1).fill(0);
    for (let k = 0; k < dp.length; k++) { next[k] += dp[k] * (1 - p); next[k + 1] += dp[k] * p; }
    dp = next;
  }
  return dp;
}

export function flexEV(probs, entry = 1) {
  const dist = hitDistribution(probs);
  const tiers = FLEX[probs.length] || [];
  let ev = -entry, pProfit = 0;
  for (const t of tiers) {
    ev += (dist[t.hits] || 0) * entry * t.mult;
    if (t.mult > 1) pProfit += dist[t.hits] || 0;
  }
  return { ev, pProfit, dist };
}

// Quarter Kelly stake for one pick, as a fraction of bankroll. Full Kelly is
// too aggressive for props where the probability estimate itself has error.
export function kelly(p, payoutMult, fraction = 0.25) {
  const b = payoutMult - 1;
  if (b <= 0) return 0;
  const edge = (b * p - (1 - p)) / b;
  return Math.max(0, edge * fraction);
}
