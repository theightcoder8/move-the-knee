"""Load the Osteoarthritis Initiative (OAI) files and build the analysis table.

Shared by train_model.py and evaluate_model.py so both use exactly the same people.
The OAI data files are NOT in this repository (NDA data use terms).
"""
from pathlib import Path
import numpy as np
import pandas as pd

FEATURES = ["age", "female", "bmi", "pain_now", "function_now", "activity_PASE"]
OUTCOME = "pain_2yrs"


def load(clin_dir, gen_dir):
    """Return one row per person with knee OA and complete data."""
    clin, gen = Path(clin_dir), Path(gen_dir)
    c0 = pd.read_sas(clin / "allclinical00.sas7bdat", encoding="latin1")  # baseline visit
    c3 = pd.read_sas(clin / "allclinical03.sas7bdat", encoding="latin1")  # 24-month visit
    enr = pd.read_sas(gen / "enrollees.sas7bdat", encoding="latin1")      # sex

    df = (c0[["ID", "V00AGE", "P01BMI", "V00WOMKPR", "V00WOMKPL", "V00WOMADLR", "V00WOMADLL",
              "V00PASE", "P01RXRKOA", "P01LXRKOA"]]
          .merge(enr[["ID", "P02SEX"]], on="ID")
          .merge(c3[["ID", "V03WOMKPR", "V03WOMKPL"]], on="ID"))

    # 1. People with radiographic knee OA in at least one knee
    oa_r, oa_l = df.P01RXRKOA == 1, df.P01LXRKOA == 1
    oa = df[oa_r | oa_l].copy()

    # 2. One knee per person: the OA knee; if both, the more painful one at baseline
    use_r = oa_r[oa.index] & (~oa_l[oa.index] | (oa.V00WOMKPR.fillna(-1) >= oa.V00WOMKPL.fillna(-1)))
    oa["pain_now"] = np.where(use_r, oa.V00WOMKPR, oa.V00WOMKPL)          # WOMAC pain 0-20
    oa["function_now"] = np.where(use_r, oa.V00WOMADLR, oa.V00WOMADLL)    # WOMAC function 0-68
    oa["pain_2yrs"] = np.where(use_r, oa.V03WOMKPR, oa.V03WOMKPL)         # outcome
    oa["female"] = (oa.P02SEX == 2).astype(float)
    oa = oa.rename(columns={"V00AGE": "age", "P01BMI": "bmi", "V00PASE": "activity_PASE"})

    data = oa.dropna(subset=FEATURES + [OUTCOME]).reset_index(drop=True)
    return data, len(oa)
