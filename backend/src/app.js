require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { httpLogger } = require('./middleware/logger');
const errorHandler = require('./middleware/error');
const helmet = require('helmet');
const createError = require('http-errors');

const connectMongo = require('./config/mongo');

const routes = require('./routes');
const path = require('path');

const app = express();

// Security & logging
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors());
app.use(httpLogger);
app.use(morgan('dev'));
const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
const maxReq = Number(process.env.RATE_LIMIT_MAX || 120);
app.use(rateLimit({ windowMs, max: maxReq }));

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// DB
connectMongo();

// Static uploads (serve images) with explicit headers to avoid CORP blocking
app.use('/uploads', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', routes);

// 404 handler
app.use((req, res, next) => {
  next(createError(404, 'Not Found'));
});

// Error handler
app.use(errorHandler);

module.exports = app;


