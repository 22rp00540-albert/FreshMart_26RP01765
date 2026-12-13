const { pool } = require('../db/pool');

/**
 * Process a POS sale: deduct stock, create sale + items, award loyalty points.
 * items: [{ productId, quantity }]
 */
async function checkout({ branchId, customerId, items }) {
  if (!items || items.length === 0) {
    const err = new Error('Sale must include at least one item');
    err.status = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let total = 0;
    const pricedItems = [];

    for (const item of items) {
      const { rows } = await client.query(
        `SELECT id, name, unit_price, stock_qty FROM products WHERE id = $1 FOR UPDATE`,
        [item.productId]
      );
      const product = rows[0];
      if (!product) {
        const err = new Error(`Product ${item.productId} not found`);
        err.status = 404;
        throw err;
      }
      if (product.stock_qty < item.quantity) {
        const err = new Error(`Insufficient stock for ${product.name}`);
        err.status = 400;
        throw err;
      }
      const lineTotal = Number(product.unit_price) * item.quantity;
      total += lineTotal;
      pricedItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: Number(product.unit_price),
        lineTotal,
      });
    }

    const saleResult = await client.query(
      `INSERT INTO sales (branch_id, customer_id, total_amount)
       VALUES ($1, $2, $3) RETURNING *`,
      [branchId, customerId || null, total]
    );
    const sale = saleResult.rows[0];

    for (const line of pricedItems) {
      await client.query(
        `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5)`,
        [sale.id, line.productId, line.quantity, line.unitPrice, line.lineTotal]
      );
      await client.query(
        `UPDATE products SET stock_qty = stock_qty - $2 WHERE id = $1`,
        [line.productId, line.quantity]
      );
    }

    // 1 loyalty point per 1000 RWF
    if (customerId) {
      const points = Math.floor(total / 1000);
      if (points > 0) {
        await client.query(
          `UPDATE customers SET loyalty_points = loyalty_points + $2 WHERE id = $1`,
          [customerId, points]
        );
      }
    }

    await client.query('COMMIT');
    return { sale, items: pricedItems, total };
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { checkout };
