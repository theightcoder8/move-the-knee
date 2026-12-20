"""Move the Knee: train the 2-year knee pain model on Osteoarthritis Initiative (OAI) data.

Usage:  python train_model.py /path/to/AllClinical_SAS /path/to/General_SAS
Needs:  pandas, numpy, scikit-learn
Output: model.json (the trained model: one formula, no participant data).
        The website (app.js) reads this file.
"""
import sys, json
from pathlib import Path
import numpy as np
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from oai_data import load, FEATURES, OUTCOME

data, n_oa = load(sys.argv[1], sys.argv[2])
X, y = data[FEATURES].values, data[OUTCOME].values
print(f"people with knee OA: {n_oa}, complete for the model: {len(data)}")

# Fair test: 5-fold cross-validation (each person predicted by a model that never saw them)
kf = KFold(5, shuffle=True, random_state=1)
base = np.zeros_like(y)
for tr, te in kf.split(X):
    base[te] = y[tr].mean()
linear = lambda: make_pipeline(StandardScaler(), LinearRegression())
p_lin = cross_val_predict(linear(), X, y, cv=kf)
p_rf = cross_val_predict(RandomForestRegressor(300, min_samples_leaf=20, random_state=1), X, y, cv=kf)
p_pain = cross_val_predict(linear(), data[["pain_now"]].values, y, cv=kf)
results = {}
for name, p in [("guess the average", base), ("pain now only", p_pain),
                ("linear regression, 6 inputs", p_lin), ("random forest, 6 inputs", p_rf)]:
    results[name] = {"MAE": round(mean_absolute_error(y, p), 2), "R2": round(r2_score(y, p), 2)}
    print(f"{name:30s} average error {results[name]['MAE']:.2f}  R2 {results[name]['R2']:.2f}")

# Error range shown on the website: 10th and 90th percentile of (real - predicted)
resid = y - p_lin
lo, hi = np.percentile(resid, [10, 90])

# Final model: linear regression trained on everyone, written as a plain formula
fit = linear().fit(X, y)
sc, lr = fit[0], fit[1]
coef = lr.coef_ / sc.scale_
intercept = lr.intercept_ - np.sum(lr.coef_ * sc.mean_ / sc.scale_)
model = {
    "model": "linear regression",
    "predicts": "WOMAC knee pain (0-20) at 24 months",
    "intercept": round(float(intercept), 4),
    "coefficients": {f: round(float(c), 4) for f, c in zip(FEATURES, coef)},
    "means": {f: round(float(data[f].mean()), 2) for f in FEATURES},
    "error_range_80pct": {"low": round(float(lo), 2), "high": round(float(hi), 2)},
    "inputs": {"age": "years", "female": "1 = female, 0 = male", "bmi": "kg/m2",
               "pain_now": "WOMAC pain 0-20", "function_now": "WOMAC function 0-68",
               "activity_PASE": "PASE questionnaire score"},
    "trained_on": int(len(data)),
    "test_results_5fold": results,
    "within_2_points_pct": round(float((np.abs(resid) <= 2).mean() * 100), 1),
    "within_3_points_pct": round(float((np.abs(resid) <= 3).mean() * 100), 1),
    "data": "Osteoarthritis Initiative (NDA Collection 2343)",
}
Path("model.json").write_text(json.dumps(model, indent=2))
print("saved model.json")
