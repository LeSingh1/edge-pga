# edge-pga

PGA player prop projection model. One of the [edge-models](https://github.com/LeSingh1/edge-models) family.

Give it a player's recent game log and a betting line. It returns a calibrated
probability that the player goes over, plus a quarter Kelly stake. Trained on
14.8M synthesized lines pulled from real PGA game logs.

## Results

Held out test split (3.03M rows that the model never trained on):

| accuracy | brier | log loss | baseline | lift |
| -------- | ----- | -------- | -------- | ---- |
| 91.4% | 0.064 | 0.227 | 0.259 | +12.4% |

Lift is how much lower the calibrated log loss is than a no-skill baseline
(0.032 absolute, 12.4% relative). Golf variance is high, so the model stays cautious. Strokes and birdies calibrate okay but the lift is middle of the pack.

## Run it

```
git clone https://github.com/LeSingh1/edge-pga
cd edge-pga
node src/predict.js --stat "Birdies" --line 3.5 --log 4,2,5,3,4
```

Output is the projection, the raw over probability, the calibrated probability,
and a suggested stake.

## How it works

1. Weight the recent games up and fit a mean and standard deviation.
2. Turn the line into a raw over probability with a normal model.
3. Correct that probability with the trained isotonic calibrator in
   `models/calibration.json`. The correction is clamped to +/-0.20 so a thin
   bucket cannot fake confidence.
4. Size the bet with quarter Kelly.

The calibrator is keyed by stat type, so "Birdies" gets a different correction
than other stats.

## What is not here

The scraping pipeline and the raw training rows live in the private app this
came out of. This repo ships the trained model and the code to run it, which is
the useful part.

## License

MIT. Not financial advice. The house edge is real, bet responsibly.
