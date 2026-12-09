const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const prisma = require('./lib/prisma');
const { UPLOADS_DIR, ensureUploadsDir } = require('./middleware/upload');
const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');
const complaintsRoutes = require('./routes/complaints.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

ensureUploadsDir();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      const normalized = env.normalizeOrigin(origin);
      if (
        (env.wildcardCors && env.nodeEnv !== 'production') ||
        env.allowedOrigins.includes(normalized)
      ) {
        return callback(null, true);
      }

      const corsError = new Error(`Origin ${origin} not allowed by CORS`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (err) {
    console.error('[HealthCheck] Database check failed:', err);
    return res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/notifications', notificationsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
