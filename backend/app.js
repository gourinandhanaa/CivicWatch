const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const errorMiddleware = require('./middlewares/error');

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// Behind Render/Heroku-style proxies: needed for correct client IPs and secure cookies
app.set('trust proxy', 1);

// Security headers (CSP left to the CDN/browser defaults so Cloudinary images load)
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));

// CORS: comma-separated list in FRONTEND_URL (defaults to the local React dev server)
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || allowedOrigins.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS')),
    credentials: true
  })
);

if (!isProd) {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Throttle brute-force attempts on login / register / password flows
app.use(
  '/api/v1/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' }
  })
);

app.get('/api/health', (req, res) => res.json({ success: true, status: 'ok' }));

app.use('/api/v1/admin', require('./routes/admin'));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/issue', require('./routes/issue'));

// In production the API also serves the built React app (single deployable)
if (isProd) {
  const build = path.join(__dirname, '..', 'frontend', 'build');
  app.use(express.static(build));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(build, 'index.html')));
} else {
  app.get('/', (req, res) => res.send('CivicWatch backend is operational'));
}

app.use(errorMiddleware);

module.exports = app;
