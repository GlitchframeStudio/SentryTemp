import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { getDataDir } from './paths';

const PLACEHOLDER_MARKERS = ['change_this', 'your_super_secure', 'your_secret', 'changeme'];
const MIN_SECRET_LENGTH = 32;

let cached: string | null = null;

const isPlaceholder = (value: string): boolean => {
  const lower = value.toLowerCase();
  return PLACEHOLDER_MARKERS.some((marker) => lower.includes(marker));
};

/**
 * Single source of truth for the JWT signing secret.
 *
 * 1. JWT_SECRET from the environment wins. Placeholder values copied from
 *    .env.example are rejected, and in production it must be 32+ characters.
 * 2. Otherwise a random secret is generated once per install and stored in the
 *    data directory (mode 0600), so every install gets a different secret and
 *    there is never a hardcoded fallback.
 */
export const getJwtSecret = (): string => {
  if (cached) return cached;

  const fromEnv = process.env['JWT_SECRET'];
  if (fromEnv) {
    if (isPlaceholder(fromEnv)) {
      throw new Error(
        'JWT_SECRET still contains the placeholder from .env.example. Generate one with: ' +
          "node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
      );
    }
    if (process.env['NODE_ENV'] === 'production' && fromEnv.length < MIN_SECRET_LENGTH) {
      throw new Error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters in production.`);
    }
    cached = fromEnv;
    return cached;
  }

  if (process.env['NODE_ENV'] === 'test') {
    cached = crypto.randomBytes(32).toString('hex');
    return cached;
  }

  const dir = getDataDir();
  const file = path.join(dir, '.jwt_secret');
  try {
    if (fs.existsSync(file)) {
      const stored = fs.readFileSync(file, 'utf-8').trim();
      if (stored.length >= MIN_SECRET_LENGTH) {
        cached = stored;
        return cached;
      }
    }
    fs.mkdirSync(dir, { recursive: true });
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(file, generated, { mode: 0o600 });
    console.warn('JWT_SECRET not set: generated a per-install secret in the data directory.');
    cached = generated;
    return cached;
  } catch (error) {
    // Read-only filesystem: fall back to a per-process secret (sessions reset on restart).
    console.warn('JWT_SECRET not set and data directory is not writable: using an ephemeral secret.');
    cached = crypto.randomBytes(48).toString('hex');
    return cached;
  }
};

/** Test helper. */
export const resetJwtSecretCache = (): void => {
  cached = null;
};
