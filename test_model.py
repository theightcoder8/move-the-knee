"""Checks that the website runs the same model as Python.

Usage:  python -m pytest tests      (or: python tests/test_model.py)
Needs no OAI data.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODEL = json.loads((ROOT / "model.json").read_text())
APP = (ROOT / "app.js").read_text()
KEYS = {"age": "age", "female": "female", "bmi": "bmi", "pain": "pain_now",
        "fun": "function_now", "act": "activity_PASE"}


def js_number(name, block):
    m = re.search(name + r":(-?[0-9.]+)", block)
    assert m, f"{name} not found in app.js"
    return float(m.group(1))


def fallback_block(part):
    m = re.search(part + r":\{([^}]*)\}", APP)
    assert m, f"{part} block not found in app.js"
    return m.group(1)


def predict(x):
    """Same formula as app.js and train_model.py."""
    return MODEL["intercept"] + sum(MODEL["coefficients"][f] * v for f, v in x.items())


def test_fallback_matches_model_json():
    assert abs(js_number("b0", APP) - MODEL["intercept"]) < 1e-9
    w, mean = fallback_block("w"), fallback_block("mean")
    for js, py in KEYS.items():
        assert abs(js_number(js, w) - MODEL["coefficients"][py]) < 1e-9, js
        assert abs(js_number(js, mean) - MODEL["means"][py]) < 1e-9, js
    assert abs(js_number("lo", APP) - MODEL["error_range_80pct"]["low"]) < 1e-9
    assert abs(js_number("hi", APP) - MODEL["error_range_80pct"]["high"]) < 1e-9


def test_average_person_prediction():
    # The average person in the data should get a prediction near the average outcome range.
    p = predict(MODEL["means"])
    assert 0 <= p <= 20


def test_pain_raises_prediction():
    base = dict(MODEL["means"])
    more = dict(base, pain_now=base["pain_now"] + 5)
    assert predict(more) > predict(base)


def test_model_beats_baseline():
    res = MODEL["test_results_5fold"]
    assert res["linear regression, 6 inputs"]["MAE"] < res["guess the average"]["MAE"]


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok", name)
