const { pool } = require('../db/pool');

async function listSuppliers() {
  const { rows } = await pool.query(`SELECT * FROM suppliers ORDER BY name`);
  return rows;
}

async function listOrders() {
  const { rows } = await pool.query(
    `SELECT o.*, s.name AS supplier_name, p.name AS product_name
     FROM supplier_orders o
     JOIN suppliers s ON s.id = o.supplier_id
     JOIN products p ON p.id = o.product_id
     ORDER BY o.ordered_at DESC`
  );
  return rows;
}

async function createOrder({ supplierId, productId, quantity }) {
  const { rows } = await pool.query(
    `INSERT INTO supplier_orders (supplier_id, product_id, quantity)
     VALUES ($1, $2, $3) RETURNING *`,
    [supplierId, productId, quantity]
  );
  return rows[0];
}

async function receiveOrder(orderId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `SELECT * FROM supplier_orders WHERE id = $1 FOR UPDATE`,
      [orderId]
    );
    const order = rows[0];
    if (!order) {
      const err = new Error('Order not found');
      err.status = 404;
      throw err;
    }
    if (order.status === 'received') {
      const err = new Error('Order already received');
      err.status = 400;
      throw err;
    }
    await client.query(
      `UPDATE products SET stock_qty = stock_qty + $2 WHERE id = $1`,
      [order.product_id, order.quantity]
    );
    const updated = await client.query(
      `UPDATE supplier_orders SET status = 'received' WHERE id = $1 RETURNING *`,
      [orderId]
    );
    await client.query('COMMIT');
    return updated.rows[0];
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { listSuppliers, listOrders, createOrder, receiveOrder };
