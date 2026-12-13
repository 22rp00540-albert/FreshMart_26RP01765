const { pool } = require('../db/pool');

async function listProducts(branchId) {
  if (branchId) {
    const { rows } = await pool.query(
      `SELECT p.*, b.name AS branch_name
       FROM products p
       JOIN branches b ON b.id = p.branch_id
       WHERE p.branch_id = $1
       ORDER BY p.name`,
      [branchId]
    );
    return rows;
  }
  const { rows } = await pool.query(
    `SELECT p.*, b.name AS branch_name
     FROM products p
     JOIN branches b ON b.id = p.branch_id
     ORDER BY p.name`
  );
  return rows;
}

async function getLowStock() {
  const { rows } = await pool.query(
    `SELECT p.*, b.name AS branch_name
     FROM products p
     JOIN branches b ON b.id = p.branch_id
     WHERE p.stock_qty <= p.reorder_level
     ORDER BY p.stock_qty ASC`
  );
  return rows;
}

async function adjustStock(productId, delta) {
  const { rows } = await pool.query(
    `UPDATE products
     SET stock_qty = stock_qty + $2
     WHERE id = $1 AND stock_qty + $2 >= 0
     RETURNING *`,
    [productId, delta]
  );
  return rows[0] || null;
}

module.exports = { listProducts, getLowStock, adjustStock };
