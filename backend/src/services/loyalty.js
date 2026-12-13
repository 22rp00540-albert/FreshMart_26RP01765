const { pool } = require('../db/pool');

async function listCustomers() {
  const { rows } = await pool.query(
    `SELECT * FROM customers ORDER BY loyalty_points DESC`
  );
  return rows;
}

async function findByPhone(phone) {
  const { rows } = await pool.query(
    `SELECT * FROM customers WHERE phone = $1`,
    [phone]
  );
  return rows[0] || null;
}

async function redeemPoints(customerId, points) {
  const { rows } = await pool.query(
    `UPDATE customers
     SET loyalty_points = loyalty_points - $2
     WHERE id = $1 AND loyalty_points >= $2
     RETURNING *`,
    [customerId, points]
  );
  return rows[0] || null;
}

module.exports = { listCustomers, findByPhone, redeemPoints };
