"""Move the Knee: train the 2-year knee pain model on Osteoarthritis Initiative (OAI) data.

Usage:  python train_model.py /path/to/AllClinical_SAS /path/to/General_SAS
Needs:  pandas, numpy, scikit-learn
Output: model.json (the trained model: one formula, no participant data)

The OAI data files are NOT in this repository (NDA data use terms). Download
them yourself from https://nda.nih.gov/oai (Full Downloads: All Clinical - SAS,
General - SAS).
"""
import sys, json
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score

clin, gen = Path(sys.argv[1]), Path(sys.argv[2])
c0 = pd.read_sas(clin / "allclinical00.sas7bdat", encoding="latin1")   # baseline visit
c3 = pd.read_sas(clin / "allclinical03.sas7bdat", encoding="latin1")   # 24-month visit
enr = pd.read_sas(gen / "enrollees.sas7bdat", encoding="latin1")       # sex

df = (c0[["ID", "V00AGE", "P01BMI", "V00WOMKPR", "V00WOMKPL", "V00WOMADLR", "V00WOMADLL",
          "V00PASE", "P01RXRKOA", "P01LXRKOA"]]
      .merge(enr[["ID", "P02SEX"]], on="ID")
      .merge(c3[["ID", "V03WOMKPR", "V03WOMKPL"]], on="ID"))

# 1. Keep people with radiographic knee OA in at least one knee
oaR, oaL = df.P01RXRKOA == 1, df.P01LXRKOA == 1
oa = df[oaR | oaL].copy()
# 2. One knee per person: the OA knee; if both, the more painful one at baseline
useR = oaR[oa.index] & (~oaL[oa.index] | (oa.V00WOMKPR.fillna(-1) >= oa.V00WOMKPL.fillna(-1)))
oa["pain_now"] = np.where(useR, oa.V00WOMKPR, oa.V00WOMKPL)        # WOMAC pain 0-20
oa["function_now"] = np.where(useR, oa.V00WOMADLR, oa.V00WOMADLL)  # WOMAC function 0-68
oa["pain_2yrs"] = np.where(useR, oa.V03WOMKPR, oa.V03WOMKPL)       # outcome
oa["female"] = (oa.P02SEX == 2).astype(float)
oa = oa.rename(columns={"V00AGE": "age", "P01BMI": "bmi", "V00PASE": "activity_PASE"})

feats = ["age", "female", "bmi", "pain_now", "function_now", "activity_PASE"]
data = oa.dropna(subset=feats + ["pain_2yrs"])
X, y = data[feats].values, data.pain_2yrs.values
print(f"people with knee OA: {len(oa)}, complete for the model: {len(data)}")

# 3. Fair test: 5-fold cross-validation (each person predicted by a model that never saw them)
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

# 4. Final model: linear regression trained on everyone, written as a plain formula
fit = linear().fit(X, y)
sc, lr = fit[0], fit[1]
coef = lr.coef_ / sc.scale_
intercept = lr.intercept_ - np.sum(lr.coef_ * sc.mean_ / sc.scale_)
model = {
    "model": "linear regression",
    "predicts": "WOMAC knee pain (0-20) at 24 months",
    "intercept": round(float(intercept), 4),
    "coefficients": {f: round(float(c), 4) for f, c in zip(feats, coef)},
    "inputs": {"age": "years", "female": "1 = female, 0 = male", "bmi": "kg/m2",
               "pain_now": "WOMAC pain 0-20", "function_now": "WOMAC function 0-68",
               "activity_PASE": "PASE questionnaire score"},
    "trained_on": int(len(data)),
    "test_results_5fold": results,
    "data": "Osteoarthritis Initiative (NDA Collection 2343)",
}
Path("model.json").write_text(json.dumps(model, indent=2))
print("saved model.json")
