import { useEffect, useState } from "react";
import { api } from "./api";
import Kpis from "./components/Kpis";
import RiskTable from "./components/RiskTable";
import WhatIf from "./components/WhatIf";
import BatchUpload from "./components/BatchUpload";

export default function App() {
  const [summary, setSummary] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([api.get("/summary"), api.get("/metrics"), api.get("/customers?limit=100")]).then(
      ([s, m, c]) => {
        setSummary(s);
        setMetrics(m);
        setCustomers(c);
        setSelected(c[0]);
      }
    );
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-slate-900 px-6 py-4 text-white">
        <h1 className="text-xl font-semibold">Churn Prediction & What-If Dashboard</h1>
        <p className="text-sm text-slate-300">XGBoost + SHAP explainability · FastAPI · React</p>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <Kpis summary={summary} metrics={metrics} />
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <RiskTable customers={customers} selected={selected} onSelect={setSelected} />
          </div>
          <div className="lg:col-span-2">{selected && <WhatIf customer={selected} />}</div>
        </div>
        <BatchUpload />
      </main>
    </div>
  );
}