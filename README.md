# Move the Knee

An educational website about exercise for people with knee osteoarthritis, with a machine learning model that estimates knee pain two years ahead.

Live site: https://theightcoder8.github.io/move-the-knee/

Course project, M1 PAEH, Université Paris-Saclay. Module: AI in Medicine, Physical Activity, Exercise and Health.

**Not a diagnostic tool.** For education only. It does not replace a doctor or physiotherapist.

## Files

- `index.html`, `style.css`, `app.js`: the website. It runs in the browser and reads the model from `model.json`.
- `i18n.js`: English / French switch (button in the top bar; the choice is remembered in the browser).
- `oai_data.py`: loads the OAI files and builds the analysis table (shared by the two scripts below).
- `train_model.py`: trains and tests the model, and writes `model.json`.
- `evaluate_model.py`: checks how reliable the model is (confidence interval, error by group, calibration) and writes `evaluation.json`.
- `make_figures.py`: draws the three figures shown on the Predict page from `model.json` and `evaluation.json` (no OAI data needed).
- `tests/test_model.py`: checks that the website's built-in copy of the model matches `model.json` and that the model beats the baseline. Run `python tests/test_model.py`.
- `model.json`: the trained model (one formula, no participant data).
- `evaluation.json`, `model_comparison.png`, `calibration.png`, `error_by_group.png`: evaluation results.

## The model

- Data: Osteoarthritis Initiative (OAI), 2,378 people with knee osteoarthritis on X-ray.
- Inputs (first visit): age, sex, BMI, WOMAC pain, WOMAC function, PASE activity score.
- Output: WOMAC knee pain (0 to 20) two years later.
- Method: linear regression, tested by 5-fold cross-validation (each person predicted by a model that never saw them).
- Result: average error 1.98 points (95% CI 1.91 to 2.06), against 2.79 when everyone is given the average.
- The error is larger for people with more pain today (about 1.5 points for 0 to 4, 3.4 for 10 or more).

## Data

The OAI data is **not** in this repository: its data use terms forbid sharing it. To rerun the training, request access yourself at https://nda.nih.gov/oai, download "All Clinical - SAS" and "General - SAS" from Full Downloads, then run:

```
python train_model.py /path/to/AllClinical_SAS /path/to/General_SAS
python evaluate_model.py /path/to/AllClinical_SAS /path/to/General_SAS
python make_figures.py
```

Data used in this project were obtained from the Osteoarthritis Initiative (OAI) database. The OAI is a public-private partnership comprised of five contracts (N01-AR-2-2258; N01-AR-2-2259; N01-AR-2-2260; N01-AR-2-2261; N01-AR-2-2262) funded by the National Institutes of Health, a branch of the Department of Health and Human Services, and conducted by the OAI Study Investigators. Private funding partners include Merck Research Laboratories; Novartis Pharmaceuticals Corporation, GlaxoSmithKline; and Pfizer, Inc. The results are the sole opinion of the authors and not of the NIH or the other funding partners.
