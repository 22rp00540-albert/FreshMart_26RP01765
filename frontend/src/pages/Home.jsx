import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Home() {
  const [branches, setBranches] = useState([]);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.branches().then(setBranches).catch(() => setBranches([]));
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  return (
    <>
      <section className="hero">
        <h1>FreshMart</h1>
        <p>
          Point of sale, inventory, supplier orders, loyalty and daily reports
          across three Kigali branches.
        </p>
      </section>

      <div className="grid two">
        <section className="panel">
          <h2>Branches</h2>
          <ul>
            {branches.map((b) => (
              <li key={b.id}>
                <strong>{b.name}</strong>, {b.location}
              </li>
            ))}
            {branches.length === 0 && <li>Loading branches…</li>}
          </ul>
        </section>

        <section className="panel">
          <h2>Start trading</h2>
          <p className="sub">
            API status:{' '}
            {health ? (
              <strong style={{ color: 'var(--leaf)' }}>online</strong>
            ) : (
              <strong style={{ color: 'var(--danger)' }}>offline</strong>
            )}
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link className="btn" to="/pos">
              Open POS
            </Link>
            <Link className="btn secondary" to="/reports">
              Daily report
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
