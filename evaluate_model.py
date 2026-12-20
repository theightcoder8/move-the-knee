"""Move the Knee: check how fair and how reliable the model is.

Usage:  python evaluate_model.py /path/to/AllClinical_SAS /path/to/General_SAS
Output: evaluation.json (no participant data). make_figures.py draws the figures from it.

Questions it answers:
  1. How sure are we of the average error? (bootstrap 95% confidence interval)
  2. Is the model equally accurate for different groups? (sex, age, pain, BMI)
  3. Are the predictions well calibrated? (predicted vs real pain, by tenth of prediction)
"""
import sys, json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from oai_data import load, FEATURES, OUTCOME

data, _ = load(sys.argv[1], sys.argv[2])
X, y = data[FEATURES].values, data[OUTCOME].values
kf = KFold(5, shuffle=True, random_state=1)
pred = cross_val_predict(make_pipeline(StandardScaler(), LinearRegression()), X, y, cv=kf)
base = np.zeros_like(y)
for tr, te in kf.split(X):
    base[te] = y[tr].mean()
err, err_base = np.abs(y - pred), np.abs(y - base)

# 1. Bootstrap confidence interval for the average error and for the gain over the baseline
rng = np.random.default_rng(1)
boot = rng.integers(0, len(y), size=(2000, len(y)))
mae_b = err[boot].mean(axis=1)
gain_b = err_base[boot].mean(axis=1) - mae_b
ci = lambda v: [round(float(np.percentile(v, 2.5)), 2), round(float(np.percentile(v, 97.5)), 2)]

# 2. Error by group
d = data.assign(err=err)
groups = {
    "Sex": pd.Series(np.where(d.female == 1, "Women", "Men")),
    "Age": pd.cut(d.age, [44, 59, 69, 79], labels=["45-59", "60-69", "70-79"]),
    "Pain today": pd.cut(d.pain_now, [-1, 4, 9, 20], labels=["0-4", "5-9", "10-20"]),
    "BMI": pd.cut(d.bmi, [0, 25, 30, 99], labels=["under 25", "25-30", "over 30"]),
}
by_group = {}
for gname, g in groups.items():
    tab = d.groupby(g.values, observed=True).err.agg(["mean", "count"])
    by_group[gname] = {str(k): {"MAE": round(float(r["mean"]), 2), "n": int(r["count"])} for k, r in tab.iterrows()}

# 3. Calibration: mean predicted vs mean real pain in tenths of the prediction
dec = pd.qcut(pred, 10, labels=False, duplicates="drop")
cal = pd.DataFrame({"pred": pred, "real": y, "dec": dec}).groupby("dec").mean()

out = {
    "n": int(len(y)),
    "MAE": round(float(err.mean()), 2), "MAE_95CI": ci(mae_b),
    "MAE_baseline": round(float(err_base.mean()), 2),
    "gain_over_baseline": round(float(err_base.mean() - err.mean()), 2), "gain_95CI": ci(gain_b),
    "error_by_group": by_group,
    "calibration": [{"mean_predicted": round(float(r.pred), 2), "mean_real": round(float(r.real), 2)} for _, r in cal.iterrows()],
}
Path("evaluation.json").write_text(json.dumps(out, indent=2))
print(json.dumps({k: out[k] for k in ["n", "MAE", "MAE_95CI", "MAE_baseline", "gain_over_baseline", "gain_95CI"]}))
for gname, tab in by_group.items():
    print(gname, tab)

print("saved evaluation.json (run make_figures.py for the figures)")
