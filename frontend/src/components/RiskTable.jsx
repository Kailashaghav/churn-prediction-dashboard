import { useMemo, useState } from "react";

const COLS = [
  ["customerID", "Customer"],
  ["tenure", "Tenure (mo)"],
  ["MonthlyCharges", "Monthly $"],
  ["Contract", "Contract"],
  ["risk", "Risk"],
  ["top_reason", "Top driver"],
];

export default function RiskTable({ customers, selected, onSelect }) {
  const [sort, setSort] = useState({ key: "risk", dir: -1 });

  const rows = useMemo(
    () =>
      [...customers].sort((a, b) => {
        const x = a[sort.key], y = b[sort.key];
        return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
      }),
    [customers, sort]
  );

  const toggle = (key) =>
    setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }));

  return (
    <div className="rounded-xl bg-white p-4 shadow">
      <h2 className="mb-3 font-medium">High-Risk Customers</h2>
      <div className="max-h-[520px] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-50">
            <tr>
              {COLS.map(([key, label]) => (
                <th key={key} onClick={() => toggle(key)} className="cursor-pointer whitespace-nowrap p-2 hover:text-indigo-600">
                  {label} {sort.key === key ? (sort.dir === 1 ? "▲" : "▼") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr
                key={c.customerID}
                onClick={() => onSelect(c)}
                className={`cursor-pointer border-t hover:bg-indigo-50 ${
                  selected?.customerID === c.customerID ? "bg-indigo-100" : ""
                }`}
              >
                <td className="p-2">{c.customerID}</td>
                <td className="p-2">{c.tenure}</td>
                <td className="p-2">{c.MonthlyCharges}</td>
                <td className="p-2">{c.Contract}</td>
                <td className="p-2">
                  <span className={`rounded px-2 py-0.5 text-xs font-medium ${
                    c.risk >= 0.6 ? "bg-red-100 text-red-700" : c.risk >= 0.3 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                  }`}>
                    {(c.risk * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="p-2 text-xs text-slate-500">{c.top_reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}