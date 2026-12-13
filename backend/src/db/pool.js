const { Pool } = require('pg');

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://freshmart:freshmart@localhost:5432/freshmart',
});

module.exports = { pool };
