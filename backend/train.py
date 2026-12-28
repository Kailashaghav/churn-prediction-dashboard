import json
import urllib.request
from pathlib import Path

import joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, f1_score, precision_score,
                             recall_score, roc_auc_score)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

from features import encode

DATA = Path("data/Telco-Customer-Churn.csv")
URL = ("https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/"
       "master/data/Telco-Customer-Churn.csv")
ART = Path("artifacts")
ART.mkdir(exist_ok=True)

if not DATA.exists():
    DATA.parent.mkdir(exist_ok=True)
    print("Downloading dataset...")
    urllib.request.urlretrieve(URL, DATA)

df = pd.read_csv(DATA)
y = (df["Churn"] == "Yes").astype(int)
X = encode(df)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)


def evaluate(model):
    proba = model.predict_proba(X_test)[:, 1]
    pred = (proba >= 0.5).astype(int)
    return {
        "accuracy": round(accuracy_score(y_test, pred), 4),
        "precision": round(precision_score(y_test, pred), 4),
        "recall": round(recall_score(y_test, pred), 4),
        "f1": round(f1_score(y_test, pred), 4),
        "roc_auc": round(roc_auc_score(y_test, proba), 4),
    }


baseline = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000, class_weight="balanced"))
baseline.fit(X_train, y_train)

spw = (y_train == 0).sum() / (y_train == 1).sum()
model = XGBClassifier(
    n_estimators=300, max_depth=4, learning_rate=0.05,
    subsample=0.8, colsample_bytree=0.8,
    scale_pos_weight=spw, eval_metric="logloss", random_state=42,
)
model.fit(X_train, y_train)

metrics = {
    "xgboost": evaluate(model),
    "logistic_baseline": evaluate(baseline),
    "train_rows": int(len(X_train)),
    "test_rows": int(len(X_test)),
    "churn_rate": round(float(y.mean()), 4),
}
print(json.dumps(metrics, indent=2))

joblib.dump(model, ART / "model.joblib")
(ART / "columns.json").write_text(json.dumps(list(X.columns)))
(ART / "raw_columns.json").write_text(
    json.dumps([c for c in df.columns if c not in ("customerID", "Churn")])
)
(ART / "metrics.json").write_text(json.dumps(metrics, indent=2))
print("Saved artifacts.")