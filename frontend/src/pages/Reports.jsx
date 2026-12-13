import { useEffect, useState } from 'react';
import { api, formatRwf } from '../api/client.js';

export default function Reports() {
  const [report, setReport] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    api.dailyReport(date).then(setReport);
  }, [date]);

  const totalRevenue =
    report?.branches?.reduce((s, b) => s + Number(b.total_revenue || 0), 0) || 0;
  const totalSales =
    report?.branches?.reduce((s, b) => s + Number(b.sale_count || 0), 0) || 0;

  return (
    <section className="panel">
      <h2>Daily sales reporting</h2>
      <p className="sub">Branch revenue for the selected trading day.</p>

      <div className="field" style={{ maxWidth: 240 }}>
        <label>Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="stat-row">
        <div className="stat">
          <strong>{formatRwf(totalRevenue)}</strong>
          <span>Total revenue</span>
        </div>
        <div className="stat">
          <strong>{totalSales}</strong>
          <span>Sales count</span>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Branch</th>
              <th>Sales</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {(report?.branches || []).map((b) => (
              <tr key={b.branch_id}>
                <td>{b.branch_name}</td>
                <td>{b.sale_count}</td>
                <td>{formatRwf(b.total_revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
