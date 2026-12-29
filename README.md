# Churn Prediction & What-If Dashboard

Predicts which customers will cancel, explains **why** per customer with SHAP, and lets you
drag sliders to see churn risk update live. Full-stack ML: train → serve → explain → visualize.

**[Live demo](https://churn-prediction-dashboard-dhyi-h5m6qrwki.vercel.app/)** · **[API docs](https://churn-api.onrender.com/docs)**
> The API runs on a free tier and sleeps when idle. The first load can take ~45 seconds.

<img width="1680" height="1050" alt="08FC451A-BE54-45C9-B0D8-6A1E38D5AA2A" src="https://github.com/user-attachments/assets/e5094c0f-2bdf-4dfe-bf5c-c368702603f9" />


## Features
- XGBoost classifier trained on the IBM Telco churn dataset (7,043 customers), stratified 80/20 split
- SHAP explanations per customer (top churn drivers in log-odds)
- Interactive what-if simulator: monthly fee, tenure, contract type, tech support, internet service
- Sortable high-risk customer table, risk distribution chart, revenue-at-risk KPI
- Batch CSV upload with scored/downloadable results
- One-command Docker setup

## Model results (hold-out test set, 1,409 customers)
| Model | Precision | Recall | F1 | ROC-AUC |
|---|---|---|---|---|
| Logistic regression (baseline) | [x] | [x] | [x] | [x] |
| **XGBoost** | [x] | [x] | [x] | [x] |

Class imbalance (~26% churn) handled with `scale_pos_weight`.

## Architecture
React (Vite, Tailwind, Recharts) → nginx → FastAPI → XGBoost + SHAP TreeExplainer

## Run locally
```bash
git clone https://github.com/Kailashaghav/churn-prediction-dashboard.git
cd churn-prediction-dashboard
docker compose up --build
# open http://localhost:3000
```

Without Docker:
```bash
cd backend && pip install -r requirements.txt && python train.py && uvicorn main:app --port 8000
cd frontend && npm install && npm run dev
```

## API
| Endpoint | Description |
|---|---|
| `GET /api/summary` | KPIs and risk distribution |
| `GET /api/customers` | Highest-risk customers |
| `POST /api/predict` | Risk + SHAP breakdown for one customer |
| `POST /api/predict/batch` | Score an uploaded CSV |

## Limitations and next steps
- Demo customers are scored on data the model trained on; use the hold-out metrics above for performance claims.
- Probabilities are shifted by class weighting; next step is calibration (isotonic/Platt).
- The Telco dataset has no support-wait-time or usage-frequency fields, so the simulator uses tenure, contract and service features.
- Next: model versioning, drift monitoring, auth.

## Tech
Python · pandas · scikit-learn · XGBoost · SHAP · FastAPI · React · Tailwind · Recharts · Docker
