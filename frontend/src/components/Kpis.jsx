import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const Card = ({ label, value, sub }) => (
  <div className="rounded-xl bg-white p-4 shadow">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="text-2xl font-semibold">{value}</p>
    {sub && <p className="text-xs text-slate-400">{sub}</p>}
  </div>
);

export default function Kpis({ summary, metrics }) {
  if (!summary || !metrics) return <p>Loading...</p>;
  return (
    <section className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
      <Card label="Customers" value={summary.customers.toLocaleString()} />
      <Card label="High-risk" value={summary.high_risk.toLocaleString()} sub="risk ≥ 60%" />
      <Card label="Monthly revenue at risk" value={`$${summary.revenue_at_risk.toLocaleString()}`} />
      <Card label="Precision (test)" value={metrics.precision} />
      <Card label="Recall (test)" value={metrics.recall} />
      <Card label="ROC-AUC (test)" value={metrics.roc_auc} sub={`baseline ${metrics.baseline_auc}`} />

      <div className="col-span-full rounded-xl bg-white p-4 shadow">
        <p className="mb-2 text-sm font-medium">Risk score distribution</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={summary.distribution}>
            <XAxis dataKey="bin" fontSize={11} />
            <YAxis fontSize={11} />
            <Tooltip />
            <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}