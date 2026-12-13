import { useEffect, useState } from 'react';
import { api, formatRwf } from '../api/client.js';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [low, setLow] = useState([]);

  useEffect(() => {
    api.products().then(setProducts);
    api.lowStock().then(setLow);
  }, []);

  return (
    <div className="grid">
      <section className="panel">
        <h2>Inventory control</h2>
        <p className="sub">Stock levels across Kimironko, Nyabugogo and Remera.</p>
        <div className="stat-row">
          <div className="stat">
            <strong>{products.length}</strong>
            <span>SKU lines</span>
          </div>
          <div className="stat">
            <strong>{low.length}</strong>
            <span>Below reorder</span>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Branch</th>
                <th>Stock</th>
                <th>Reorder</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.sku}</td>
                  <td>{p.name}</td>
                  <td>{p.branch_name}</td>
                  <td>{p.stock_qty}</td>
                  <td>{p.reorder_level}</td>
                  <td>{formatRwf(p.unit_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
