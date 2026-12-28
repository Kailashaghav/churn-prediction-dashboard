import { useState } from "react";
import { api } from "../api";

export default function BatchUpload() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true); setError(""); setData(null);
    try {
      setData(await api.upload("/predict/batch", file));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const download = () => {
    const cols = Object.keys(data.results[0]);
    const csv = [cols.join(","), ...data.results.map((r) => cols.map((c) => JSON.stringify(r[c] ?? "")).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "scored_customers.csv";
    a.click();
  };

  return (
    <section className="rounded-xl bg-white p-4 shadow">
      <h2 className="mb-2 font-medium">Batch Scoring (CSV upload)</h2>
      <input type="file" accept=".csv" onChange={onFile} />
      {loading && <p className="mt-2 text-sm">Scoring...</p>}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {data && (
        <div className="mt-3">
          <p className="text-sm">
            Scored <b>{data.rows}</b> customers · <b className="text-red-600">{data.high_risk}</b> high-risk
            <button onClick={download} className="ml-4 rounded bg-indigo-600 px-3 py-1 text-white">Download scored CSV</button>
          </p>
          <table className="mt-2 w-full text-left text-sm">
            <thead><tr><th>Customer</th><th>Risk</th><th>Level</th><th>Top driver</th></tr></thead>
            <tbody>
              {data.results.slice(0, 10).map((r, i) => (
                <tr key={i} className="border-t">
                  <td>{r.customerID}</td><td>{(r.risk * 100).toFixed(0)}%</td><td>{r.risk_level}</td><td>{r.top_reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}