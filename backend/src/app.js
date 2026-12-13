const express = require('express');
const cors = require('cors');
const routes = require('./routes');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api', routes);

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

module.exports = { createApp };
