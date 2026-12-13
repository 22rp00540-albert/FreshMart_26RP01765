const { pool } = require('./pool');

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS branches (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100) NOT NULL,
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 10,
  branch_id INTEGER REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  contact_email VARCHAR(200),
  phone VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS supplier_orders (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER REFERENCES suppliers(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  ordered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  phone VARCHAR(50) UNIQUE,
  loyalty_points INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0)
);

CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  branch_id INTEGER REFERENCES branches(id),
  customer_id INTEGER REFERENCES customers(id),
  total_amount NUMERIC(12, 2) NOT NULL,
  sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sale_items (
  id SERIAL PRIMARY KEY,
  sale_id INTEGER REFERENCES sales(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL,
  line_total NUMERIC(12, 2) NOT NULL
);
`;

const SEED_SQL = `
INSERT INTO branches (name, location)
SELECT * FROM (VALUES
  ('FreshMart Kimironko', 'Kimironko, Kigali'),
  ('FreshMart Nyabugogo', 'Nyabugogo, Kigali'),
  ('FreshMart Remera', 'Remera, Kigali')
) AS v(name, location)
WHERE NOT EXISTS (SELECT 1 FROM branches LIMIT 1);

INSERT INTO suppliers (name, contact_email, phone)
SELECT * FROM (VALUES
  ('Rwanda Fresh Produce', 'orders@rwfresh.rw', '+250788111001'),
  ('Kigali Dairy Co-op', 'supply@kigalidairy.rw', '+250788111002'),
  ('East Africa Staples', 'sales@eaststaples.rw', '+250788111003')
) AS v(name, contact_email, phone)
WHERE NOT EXISTS (SELECT 1 FROM suppliers LIMIT 1);

INSERT INTO products (sku, name, category, unit_price, stock_qty, reorder_level, branch_id)
SELECT * FROM (VALUES
  ('FM-RICE-01', 'Rice 5kg', 'Staples', 8500.00, 120, 30, 1),
  ('FM-MILK-01', 'Fresh Milk 1L', 'Dairy', 1200.00, 80, 25, 1),
  ('FM-BREAD-01', 'Whole Wheat Bread', 'Bakery', 1500.00, 45, 15, 1),
  ('FM-EGGS-01', 'Eggs (tray of 30)', 'Dairy', 4500.00, 60, 20, 2),
  ('FM-OIL-01', 'Cooking Oil 2L', 'Staples', 6200.00, 90, 25, 2),
  ('FM-BANANA-01', 'Bananas (kg)', 'Produce', 800.00, 200, 40, 3),
  ('FM-TOMATO-01', 'Tomatoes (kg)', 'Produce', 1100.00, 150, 35, 3),
  ('FM-SOAP-01', 'Bar Soap Pack', 'Household', 2500.00, 70, 20, 1)
) AS v(sku, name, category, unit_price, stock_qty, reorder_level, branch_id)
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);

INSERT INTO customers (name, phone, loyalty_points)
SELECT * FROM (VALUES
  ('Alice Uwase', '+250788200001', 120),
  ('Jean Habimana', '+250788200002', 45),
  ('Grace Mukamana', '+250788200003', 300)
) AS v(name, phone, loyalty_points)
WHERE NOT EXISTS (SELECT 1 FROM customers LIMIT 1);
`;

async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(SCHEMA_SQL);
    await client.query(SEED_SQL);
    console.log('Database schema ready and seed data applied.');
  } finally {
    client.release();
  }
}

module.exports = { initDb };
