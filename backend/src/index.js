const { createApp } = require('./app');
const { initDb } = require('./db/init');
const { pool } = require('./db/pool');

const PORT = Number(process.env.PORT || 4000);

async function waitForDb(retries = 30) {
  for (let i = 1; i <= retries; i += 1) {
    try {
      await pool.query('SELECT 1');
      console.log('Connected to PostgreSQL');
      return;
    } catch (err) {
      console.log(`Waiting for database... (${i}/${retries})`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('Could not connect to PostgreSQL');
}

async function start() {
  await waitForDb();
  await initDb();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`FreshMart API listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
