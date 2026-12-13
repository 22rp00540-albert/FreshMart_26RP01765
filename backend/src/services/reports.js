const { pool } = require('../db/pool');

async function dailySales(date) {
  const target = date || new Date().toISOString().slice(0, 10);
  const { rows } = await pool.query(
    `SELECT
       b.id AS branch_id,
       b.name AS branch_name,
       COUNT(s.id)::int AS sale_count,
       COALESCE(SUM(s.total_amount), 0)::float AS total_revenue
     FROM branches b
     LEFT JOIN sales s
       ON s.branch_id = b.id
      AND s.sold_at::date = $1::date
     GROUP BY b.id, b.name
     ORDER BY b.id`,
    [target]
  );
  return { date: target, branches: rows };
}

async function listBranches() {
  const { rows } = await pool.query(`SELECT * FROM branches ORDER BY id`);
  return rows;
}

module.exports = { dailySales, listBranches };
