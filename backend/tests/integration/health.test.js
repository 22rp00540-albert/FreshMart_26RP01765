const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../../src/app');

/**
 * Integration-style HTTP tests against the Express app.
 * These do not require PostgreSQL — they hit routes that don't need DB
 * or assert the app wires correctly. DB-backed routes are covered when
 * DATABASE_URL is available (Docker Compose / Jenkins integration stage).
 */
describe('API health', () => {
  let app;

  before(() => {
    app = createApp();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'freshmart-api');
  });

  it('unknown route falls through to error handler shape', async () => {
    const res = await request(app).get('/api/does-not-exist');
    // Express default 404 — no custom handler; just ensure app responds
    assert.ok(res.status === 404 || res.status >= 400);
  });
});
