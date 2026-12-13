import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(20);
  const [message, setMessage] = useState(null);

  async function refresh() {
    const [s, p, o] = await Promise.all([
      api.suppliers(),
      api.products(),
      api.supplierOrders(),
    ]);
    setSuppliers(s);
    setProducts(p);
    setOrders(o);
    if (!supplierId && s[0]) setSupplierId(String(s[0].id));
    if (!productId && p[0]) setProductId(String(p[0].id));
  }

  useEffect(() => {
    refresh().catch((e) => setMessage({ type: 'err', text: e.message }));
  }, []);

  async function createOrder() {
    try {
      await api.createOrder({
        supplierId: Number(supplierId),
        productId: Number(productId),
        quantity: Number(quantity),
      });
      setMessage({ type: 'ok', text: 'Supplier order created.' });
      await refresh();
    } catch (e) {
      setMessage({ type: 'err', text: e.message });
    }
  }

  async function receive(id) {
    try {
      await api.receiveOrder(id);
      setMessage({ type: 'ok', text: `Order #${id} received — stock updated.` });
      await refresh();
    } catch (e) {
      setMessage({ type: 'err', text: e.message });
    }
  }

  return (
    <section className="panel">
      <h2>Supplier ordering</h2>
      <p className="sub">Raise restock orders and receive deliveries into inventory.</p>
      {message && <div className={`banner ${message.type}`}>{message.text}</div>}

      <div className="grid two">
        <div>
          <div className="field">
            <label>Supplier</label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Product</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <button className="btn" type="button" onClick={createOrder}>
            Place order
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.supplier_name}</td>
                  <td>{o.product_name}</td>
                  <td>{o.quantity}</td>
                  <td>{o.status}</td>
                  <td>
                    {o.status !== 'received' && (
                      <button
                        className="btn secondary"
                        type="button"
                        onClick={() => receive(o.id)}
                      >
                        Receive
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
