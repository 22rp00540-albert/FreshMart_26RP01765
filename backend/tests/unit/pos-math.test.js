const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

/**
 * Pure unit tests — no database.
 * Loyalty rule: 1 point per 1000 RWF spent.
 */
function loyaltyPoints(totalAmount) {
  return Math.floor(Number(totalAmount) / 1000);
}

function lineTotal(unitPrice, quantity) {
  return Number(unitPrice) * Number(quantity);
}

describe('POS pricing helpers', () => {
  it('computes line totals', () => {
    assert.equal(lineTotal(1200, 3), 3600);
    assert.equal(lineTotal(8500, 2), 17000);
  });

  it('awards loyalty points correctly', () => {
    assert.equal(loyaltyPoints(999), 0);
    assert.equal(loyaltyPoints(1000), 1);
    assert.equal(loyaltyPoints(8500), 8);
  });
});
