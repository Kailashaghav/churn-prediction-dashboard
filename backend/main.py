import io
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from features import encode

ART = Path("artifacts")
model = joblib.load(ART / "model.joblib")
COLUMNS = json.loads((ART / "columns.json").read_text())
RAW_COLUMNS = json.loads((ART / "raw_columns.json").read_text())
METRICS = json.loads((ART / "metrics.json").read_text())
explainer = shap.TreeExplainer(model)

app = FastAPI(title="Churn Prediction API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
@app.get("/")
def root():
    return {"service": "churn-api", "docs": "/docs", "health": "/api/health"}


def level(p: float) -> str:
    return "High" if p >= 0.6 else "Medium" if p >= 0.3 else "Low"


def score(df: pd.DataFrame, top_k: int = 8):
    X = encode(df, COLUMNS)
    risk = model.predict_proba(X)[:, 1]
    sv = explainer.shap_values(X)
    contribs, reasons = [], []
    for row in sv:
        idx = np.argsort(-np.abs(row))[:top_k]
        contribs.append([{"feature": COLUMNS[i], "impact": round(float(row[i]), 4)} for i in idx])
        reasons.append(COLUMNS[int(np.argmax(row))])  # biggest churn driver
    return risk, contribs, reasons


# Score the demo customer base once at startup
RAW = pd.read_csv("data/Telco-Customer-Churn.csv")
_risks, _reasons = [], []
for i in range(0, len(RAW), 500):
    r, _, rs = score(RAW.iloc[i:i + 500], top_k=1)
    _risks.extend(r.tolist())
    _reasons.extend(rs)
RAW["risk"] = np.round(_risks, 4)
RAW["top_reason"] = _reasons



@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/metrics")
def metrics():
    return METRICS["xgboost"] | {"baseline_auc": METRICS["logistic_baseline"]["roc_auc"]}


@app.get("/api/summary")
def summary():
    high = RAW[RAW.risk >= 0.6]
    hist, _ = np.histogram(RAW.risk, bins=10, range=(0, 1))
    return {
        "customers": int(len(RAW)),
        "high_risk": int(len(high)),
        "avg_risk": round(float(RAW.risk.mean()), 4),
        "revenue_at_risk": round(float(high.MonthlyCharges.sum()), 2),
        "distribution": [{"bin": f"{i*10}-{(i+1)*10}%", "count": int(c)} for i, c in enumerate(hist)],
    }


@app.get("/api/customers")
def customers(limit: int = 100):
    top = RAW.sort_values("risk", ascending=False).head(limit)
    return top.replace({np.nan: None}).to_dict("records")


@app.post("/api/predict")
def predict(payload: dict):
    try:
        risk, contribs, _ = score(pd.DataFrame([payload]))
    except Exception as e:
        raise HTTPException(422, f"Bad input: {e}")
    return {
        "risk": round(float(risk[0]), 4),
        "level": level(float(risk[0])),
        "contributions": contribs[0],  # SHAP values in log-odds
        "base_value": round(float(np.ravel(explainer.expected_value)[0]), 4),
    }


@app.post("/api/predict/batch")
async def predict_batch(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(io.BytesIO(await file.read()))
    except Exception:
        raise HTTPException(400, "Could not read CSV")
    missing = [c for c in RAW_COLUMNS if c not in df.columns]
    if missing:
        raise HTTPException(422, f"Missing columns: {missing}")
    risk, _, reasons = score(df, top_k=1)
    out = df.copy()
    out["risk"] = risk.round(4)
    out["risk_level"] = [level(float(r)) for r in risk]
    out["top_reason"] = reasons
    out = out.sort_values("risk", ascending=False)
    return {
        "rows": int(len(out)),
        "high_risk": int((out.risk >= 0.6).sum()),
        "results": out.replace({np.nan: None}).to_dict("records"),
    }