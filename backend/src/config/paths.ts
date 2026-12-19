import path from 'path';

/**
 * Resolves where the SQLite database (and other per-install data such as the
 * generated JWT secret) lives. Honours DB_FILE so the location is configurable
 * for Docker volumes, the desktop app and tests.
 */
export const getDbPath = (): string => {
  const fromEnv = process.env['DB_FILE'];
  if (fromEnv && fromEnv.trim()) {
    return path.resolve(fromEnv.trim());
  }
  return path.resolve(__dirname, '../../database/SentryTemp.db');
};

export const getDataDir = (): string => path.dirname(getDbPath());
