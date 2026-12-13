const express = require('express');
const inventory = require('../services/inventory');
const pos = require('../services/pos');
const loyalty = require('../services/loyalty');
const suppliers = require('../services/suppliers');
const reports = require('../services/reports');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'freshmart-api', time: new Date().toISOString() });
});

router.get('/branches', async (_req, res, next) => {
  try {
    res.json(await reports.listBranches());
  } catch (e) {
    next(e);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    res.json(await inventory.listProducts(req.query.branchId));
  } catch (e) {
    next(e);
  }
});

router.get('/inventory/low-stock', async (_req, res, next) => {
  try {
    res.json(await inventory.getLowStock());
  } catch (e) {
    next(e);
  }
});

router.post('/pos/checkout', async (req, res, next) => {
  try {
    const result = await pos.checkout(req.body);
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
});

router.get('/customers', async (_req, res, next) => {
  try {
    res.json(await loyalty.listCustomers());
  } catch (e) {
    next(e);
  }
});

router.get('/customers/by-phone/:phone', async (req, res, next) => {
  try {
    const customer = await loyalty.findByPhone(req.params.phone);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (e) {
    next(e);
  }
});

router.post('/customers/:id/redeem', async (req, res, next) => {
  try {
    const customer = await loyalty.redeemPoints(req.params.id, req.body.points);
    if (!customer) return res.status(400).json({ error: 'Not enough points or customer missing' });
    res.json(customer);
  } catch (e) {
    next(e);
  }
});

router.get('/suppliers', async (_req, res, next) => {
  try {
    res.json(await suppliers.listSuppliers());
  } catch (e) {
    next(e);
  }
});

router.get('/supplier-orders', async (_req, res, next) => {
  try {
    res.json(await suppliers.listOrders());
  } catch (e) {
    next(e);
  }
});

router.post('/supplier-orders', async (req, res, next) => {
  try {
    const order = await suppliers.createOrder(req.body);
    res.status(201).json(order);
  } catch (e) {
    next(e);
  }
});

router.post('/supplier-orders/:id/receive', async (req, res, next) => {
  try {
    res.json(await suppliers.receiveOrder(req.params.id));
  } catch (e) {
    next(e);
  }
});

router.get('/reports/daily', async (req, res, next) => {
  try {
    res.json(await reports.dailySales(req.query.date));
  } catch (e) {
    next(e);
  }
});

module.exports = router;
