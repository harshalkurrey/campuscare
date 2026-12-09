const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const jwtSecret = (process.env.JWT_SECRET || '').trim();
if (!jwtSecret) {
  throw new Error(
    'Missing required JWT_SECRET environment variable in backend/.env'
  );
}

function normalizeOrigin(origin) {
  return String(origin || '')
    .trim()
    .replace(/\/+$/, '');
}

function parseOriginList(raw) {
  return String(raw || '')
    .split(',')
    .map((item) => normalizeOrigin(item))
    .filter(Boolean);
}

const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5175',
];

const frontendOrigins = parseOriginList(process.env.FRONTEND_URL);
const explicitCorsOrigins = parseOriginList(process.env.CORS_ORIGIN);
const wildcardCors = explicitCorsOrigins.includes('*');

const allowedOrigins = Array.from(
  new Set([
    ...defaultAllowedOrigins,
    ...frontendOrigins,
    ...explicitCorsOrigins.filter((item) => item !== '*'),
  ])
);

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret,
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),
  corsOrigin: (process.env.CORS_ORIGIN || '*').trim(),
  frontendUrl: (process.env.FRONTEND_URL || '').trim(),
  allowedOrigins,
  wildcardCors,
  normalizeOrigin,
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  brevoApiKey: (process.env.BREVO_API_KEY || '').trim(),
  senderEmail: (process.env.SENDER_EMAIL || '').trim(),
  smtpEmail: (process.env.SMTP_EMAIL || '').trim(),
  smtpPass: (process.env.SMTP_PASS || '').trim(),
};

module.exports = env;
