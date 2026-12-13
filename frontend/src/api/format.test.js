import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

function formatRwf(amount) {
  return new Intl.NumberFormat('en-RW', {
    style: 'currency',
    currency: 'RWF',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

describe('formatRwf', () => {
  it('formats positive amounts', () => {
    const out = formatRwf(8500);
    assert.ok(out.includes('8') && out.includes('500'));
  });

  it('handles zero', () => {
    const out = formatRwf(0);
    assert.ok(out.includes('0'));
  });
});
