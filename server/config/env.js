const allowedEnvironments = new Set(['development', 'test', 'production']);
const exampleSecret = 'replace_with_a_random_secret_at_least_32_characters';

function requiredString(value, name) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${name} is required`);
  return value.trim();
}

export function validateJwtSecret(value) {
  const secret = requiredString(value, 'JWT_SECRET');
  const normalized = secret.toLowerCase();
  const repeated = /^(.)\1+$/.test(secret) || (/^(..+)\1+$/.test(secret) && new Set(secret).size < 6);
  if (normalized === exampleSecret || normalized.includes('replace_with') || normalized.includes('change_me')) {
    throw new Error('JWT_SECRET must not use the documented example placeholder');
  }
  if (secret.length < 32 || repeated || ['password', 'secret', 'development', 'production', 'test'].includes(normalized)) {
    throw new Error('JWT_SECRET must be a strong secret with at least 32 characters');
  }
  return secret;
}

export function validateClientOrigin(value) {
  const urlText = requiredString(value, 'CLIENT_URL');
  let url;
  try { url = new URL(urlText); } catch { throw new Error('CLIENT_URL must be a valid URL'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('CLIENT_URL must be an HTTP or HTTPS origin without credentials, path, query, or fragment');
  }
  return url.origin;
}

export function validateMongoUri(value, nodeEnv = 'development') {
  const uri = requiredString(value, 'MONGO_URI');
  let url;
  try { url = new URL(uri); } catch { throw new Error('MONGO_URI must be a valid MongoDB connection string'); }
  if (!['mongodb:', 'mongodb+srv:'].includes(url.protocol)) throw new Error('MONGO_URI must use the MongoDB protocol');
  const database = decodeURIComponent(url.pathname.replace(/^\//, '').split('/')[0] || '');
  const expected = nodeEnv === 'test' ? 'applytrack_test' : 'applytrack';
  if (database !== expected) throw new Error(`MONGO_URI must target the ${expected} database`);
  return uri;
}

export function loadConfig(source = process.env) {
  const port = Number(source.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be a valid TCP port');
  const nodeEnv = source.NODE_ENV || 'development';
  if (!allowedEnvironments.has(nodeEnv)) throw new Error('NODE_ENV must be development, test, or production');

  const defaultMongoUri = nodeEnv === 'test' ? undefined : 'mongodb://127.0.0.1:27017/applytrack';
  const mongoUri = validateMongoUri(source.MONGO_URI || defaultMongoUri, nodeEnv);
  const jwtSecret = validateJwtSecret(source.JWT_SECRET);
  const clientUrl = validateClientOrigin(source.CLIENT_URL || 'http://localhost:5173');

  return { port, mongoUri, jwtSecret, clientUrl, nodeEnv, production: nodeEnv === 'production' };
}
