# PGA model card

- Task: binary classification, P(player goes over the line) for PGA props.
- Inputs: a player's recent game log for the stat, plus the line.
- Output: calibrated over/under probability.
- Training data: 14,825,712 synthesized (player, line, outcome) rows from real game logs.
- Held out test: 3,027,376 rows.
- Accuracy 91.4%, Brier 0.064, log loss 0.227 vs 0.259 baseline.
- Calibration: per stat isotonic regression, swing clamped to +/-0.20.
- Known limits: Golf variance is high, so the model stays cautious. Strokes and birdies calibrate okay but the lift is middle of the pack.
- Status: deployed, healthy.
