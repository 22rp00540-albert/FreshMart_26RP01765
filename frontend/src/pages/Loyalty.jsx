import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function Loyalty() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.customers().then(setCustomers);
  }, []);

  return (
    <section className="panel">
      <h2>Customer loyalty</h2>
      <p className="sub">1 point per 1,000 RWF spent at checkout.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.phone}</td>
                <td>
                  <strong>{c.loyalty_points}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
