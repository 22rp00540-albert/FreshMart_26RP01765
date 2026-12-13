const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  branches: () => request('/branches'),
  products: (branchId) =>
    request(branchId ? `/products?branchId=${branchId}` : '/products'),
  lowStock: () => request('/inventory/low-stock'),
  customers: () => request('/customers'),
  checkout: (body) =>
    request('/pos/checkout', { method: 'POST', body: JSON.stringify(body) }),
  suppliers: () => request('/suppliers'),
  supplierOrders: () => request('/supplier-orders'),
  createOrder: (body) =>
    request('/supplier-orders', { method: 'POST', body: JSON.stringify(body) }),
  receiveOrder: (id) =>
    request(`/supplier-orders/${id}/receive`, { method: 'POST', body: '{}' }),
  dailyReport: (date) =>
    request(date ? `/reports/daily?date=${date}` : '/reports/daily'),
};

export function formatRwf(amount) {
  return new Intl.NumberFormat('en-RW', {
    style: 'currency',
    currency: 'RWF',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}
