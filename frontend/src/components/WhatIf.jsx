import { useEffect, useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api";

const Select = ({ label, value, options, onChange }) => (
  <label className="block text-sm">
    {label}
    <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded border p-1.5">
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  </label>
);

export default function WhatIf({ customer }) {
  const [form, setForm] = useState(customer);
  const [result, setResult] = useState(null);

  useEffect(() => setForm(customer), [customer]);

  useEffect(() => {
    const payload = { ...form, TotalCharges: Number(form.tenure) * Number(form.MonthlyCharges) };
    delete payload.risk;
    delete payload.top_reason;
    const t = setTimeout(() => api.post("/predict", payload).then(setResult), 250);
    return () => clearTimeout(t);
  }, [form]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const pct = result ? Math.round(result.risk * 100) : 0;
  const color = pct >= 60 ? "text-red-600" : pct >= 30 ? "text-amber-600" : "text-green-600";

  return (
    <div className="space-y-4 rounded-xl bg-white p-4 shadow">
      <h2 className="font-medium">What-If Simulator · {customer.customerID}</h2>

      <div className="text-center">
        <p className={`text-5xl font-bold ${color}`}>{pct}%</p>
        <p className="text-sm text-slate-500">predicted churn risk ({result?.level})</p>
      </div>

      <label className="block text-sm">
        Monthly fee: ${Number(form.MonthlyCharges).toFixed(0)}
        <input type="range" min="18" max="120" value={form.MonthlyCharges}
          onChange={(e) => set("MonthlyCharges", Number(e.target.value))} className="w-full" />
      </label>
      <label className="block text-sm">
        Tenure: {form.tenure} months
        <input type="range" min="0" max="72" value={form.tenure}
          onChange={(e) => set("tenure", Number(e.target.value))} className="w-full" />
      </label>
      <Select label="Contract" value={form.Contract} options={["Month-to-month", "One year", "Two year"]} onChange={(v) => set("Contract", v)} />
      <Select label="Tech support" value={form.TechSupport} options={["Yes", "No", "No internet service"]} onChange={(v) => set("TechSupport", v)} />
      <Select label="Internet service" value={form.InternetService} options={["DSL", "Fiber optic", "No"]} onChange={(v) => set("InternetService", v)} />

      <div>
        <p className="mb-1 text-sm font-medium">Why? (SHAP, red = pushes churn up)</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={result?.contributions || []} layout="vertical" margin={{ left: 60 }}>
            <XAxis type="number" fontSize={11} />
            <YAxis type="category" dataKey="feature" fontSize={10} width={140} />
            <Tooltip />
            <Bar dataKey="impact">
              {(result?.contributions || []).map((c, i) => (
                <Cell key={i} fill={c.impact > 0 ? "#ef4444" : "#22c55e"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}