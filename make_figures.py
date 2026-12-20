"""Move the Knee: draw the result figures from model.json and evaluation.json.

Usage:  python make_figures.py
Needs:  matplotlib
Output: model_comparison.png, calibration.png, error_by_group.png

Works without the OAI data: it only reads the two result files.
"""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

TEAL, GREY, RUST = "#1F6F6A", "#BDBDBD", "#A33A1F"
plt.rcParams.update({"font.size": 9, "axes.labelsize": 9, "axes.titlesize": 9, "xtick.labelsize": 7,
                     "ytick.labelsize": 7, "axes.spines.top": False, "axes.spines.right": False,
                     "savefig.dpi": 300, "savefig.bbox": "tight"})

model = json.loads(Path("model.json").read_text())
ev = json.loads(Path("evaluation.json").read_text())


def lollipop(ax, labels, values, colors):
    y = np.arange(len(labels))[::-1]
    ax.hlines(y, 0, values, color=GREY, lw=1.2, zorder=1)
    ax.scatter(values, y, s=30, color=colors, zorder=2)
    ax.set_yticks(y)
    ax.set_yticklabels(labels)
    return y


# 1. Model comparison: average error of each method
res = model["test_results_5fold"]
names = {"guess the average": "Guess average", "pain now only": "Pain today only",
         "linear regression, 6 inputs": "All 6 (linear)", "random forest, 6 inputs": "All 6 (forest)"}
labels = [names[k] for k in res]
vals = [res[k]["MAE"] for k in res]
fig, ax = plt.subplots(figsize=(3.0, 2.3))
y = lollipop(ax, labels, vals, ["#9E9E9E", "#7FB3AE", TEAL, "#7FB3AE"])
for yy, v in zip(y, vals):
    ax.text(v + 0.08, yy, f"{v:.2f}", va="center", fontsize=7)
ax.set_xlim(0, max(vals) * 1.22)
ax.set_ylim(-0.6, len(vals) - 0.1)
ax.set_xlabel("Average error, pain at 24 months\n(WOMAC points, 0-20)")
ax.set_title("Today's pain does most of the work", loc="left")
ax.text(ax.get_xlim()[1], len(vals) - 0.25, "\u2190 lower = better", ha="right", fontsize=7, color="#6B6B6B")
fig.savefig("model_comparison.png")
plt.close(fig)

# 2. Calibration: mean predicted vs mean real pain, by tenth of the prediction
cal = ev["calibration"]
px = [c["mean_predicted"] for c in cal]
py = [c["mean_real"] for c in cal]
m = max(max(px), max(py)) * 1.1
fig, ax = plt.subplots(figsize=(3.3, 3.0))
ax.plot([0, m], [0, m], color="#9E9E9E", lw=1, ls="--", zorder=1)
ax.text(m * 0.97, m * 0.04, "dashed line = perfect match", ha="right", fontsize=7, color="#6B6B6B")
ax.scatter(px, py, s=28, color=TEAL, zorder=2)
ax.set_xlim(0, m)
ax.set_ylim(0, m)
ax.set_xlabel("Predicted pain at 2 years\n(mean per tenth, WOMAC 0-20)")
ax.set_ylabel("Real pain at 2 years (mean)")
ax.set_title("Predictions match reality on average", loc="left")
fig.savefig("calibration.png")
plt.close(fig)

# 3. Error by group
labels, vals = [], []
for gname, tab in ev["error_by_group"].items():
    for k, v in tab.items():
        labels.append(f"{gname}: {k} (n={v['n']})")
        vals.append(v["MAE"])
fig, ax = plt.subplots(figsize=(3.5, 3.4))
lollipop(ax, labels, vals, TEAL)
ax.axvline(ev["MAE"], color=RUST, lw=1, ls="--")
ax.text(ev["MAE"] + 0.05, len(labels) - 0.4, f"all: {ev['MAE']:.2f}", fontsize=7, color=RUST)
ax.set_xlabel("Average error (WOMAC points)")
ax.set_xlim(0, max(vals) * 1.25)
ax.set_ylim(-0.7, len(labels) - 0.1)
ax.set_title("Error grows with pain today", loc="left")
fig.savefig("error_by_group.png")
plt.close(fig)
print("saved model_comparison.png, calibration.png, error_by_group.png")
