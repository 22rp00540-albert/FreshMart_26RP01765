import { useEffect, useMemo, useState } from 'react';
import { api, formatRwf } from '../api/client.js';

export default function Pos() {
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api.branches(), api.customers()]).then(([b, c]) => {
      setBranches(b);
      setCustomers(c);
      if (b[0]) setBranchId(String(b[0].id));
    });
  }, []);

  useEffect(() => {
    if (!branchId) return;
    api.products(branchId).then((rows) => {
      setProducts(rows);
      setProductId(rows[0] ? String(rows[0].id) : '');
    });
  }, [branchId]);

  const total = useMemo(
    () => cart.reduce((sum, line) => sum + line.unit_price * line.quantity, 0),
    [cart]
  );

  function addToCart() {
    const product = products.find((p) => String(p.id) === productId);
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id
            ? { ...l, quantity: l.quantity + Number(qty) }
            : l
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unit_price: Number(product.unit_price),
          quantity: Number(qty),
        },
      ];
    });
  }

  async function checkout() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await api.checkout({
        branchId: Number(branchId),
        customerId: customerId ? Number(customerId) : null,
        items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      });
      setMessage({
        type: 'ok',
        text: `Sale #${result.sale.id} complete — ${formatRwf(result.total)}`,
      });
      setCart([]);
      const rows = await api.products(branchId);
      setProducts(rows);
    } catch (e) {
      setMessage({ type: 'err', text: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <h2>Point of sale</h2>
      <p className="sub">Ring up items, attach loyalty customers, update stock instantly.</p>

      {message && <div className={`banner ${message.type}`}>{message.text}</div>}

      <div className="grid two">
        <div>
          <div className="field">
            <label>Branch</label>
            <select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Loyalty customer (optional)</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Walk-in</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.loyalty_points} pts)
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Product</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatRwf(p.unit_price)} (stock {p.stock_qty})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>
          <button className="btn secondary" type="button" onClick={addToCart}>
            Add to cart
          </button>
        </div>

        <div>
          <h3 style={{ marginTop: 0 }}>Cart</h3>
          {cart.length === 0 && <p className="sub">No items yet.</p>}
          {cart.map((line) => (
            <div className="cart-line" key={line.productId}>
              <span>
                {line.name} × {line.quantity}
              </span>
              <strong>{formatRwf(line.unit_price * line.quantity)}</strong>
            </div>
          ))}
          <p style={{ marginTop: '1rem' }}>
            Total: <strong>{formatRwf(total)}</strong>
          </p>
          <button
            className="btn"
            type="button"
            disabled={busy || cart.length === 0}
            onClick={checkout}
          >
            {busy ? 'Processing…' : 'Complete sale'}
          </button>
        </div>
      </div>
    </section>
  );
}
