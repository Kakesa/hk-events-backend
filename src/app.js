const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const routes = require('./routes');
const { errorHandler } = require('./middlewares/error.middleware');
const { getAllowedOrigins, corsOptions } = require('./config/cors');
const { globalLimiter } = require('./middlewares/rateLimit.middleware');

const app = express();

const allowedOrigins = getAllowedOrigins();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(cors(corsOptions(allowedOrigins)));
app.options(/.*/, cors(corsOptions(allowedOrigins)));

app.use(express.json({ type: 'application/json', limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(globalLimiter);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/healthz', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

routes(app);

app.use(errorHandler);

module.exports = app;
