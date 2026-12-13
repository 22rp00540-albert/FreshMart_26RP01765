import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Pos from './pages/Pos.jsx';
import Inventory from './pages/Inventory.jsx';
import Suppliers from './pages/Suppliers.jsx';
import Loyalty from './pages/Loyalty.jsx';
import Reports from './pages/Reports.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <strong>FreshMart</strong>
          <span>Supermarket Management · Kigali</span>
        </div>
        <nav className="nav">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/pos">POS</NavLink>
          <NavLink to="/inventory">Inventory</NavLink>
          <NavLink to="/suppliers">Suppliers</NavLink>
          <NavLink to="/loyalty">Loyalty</NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pos" element={<Pos />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/loyalty" element={<Loyalty />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </div>
  );
}
