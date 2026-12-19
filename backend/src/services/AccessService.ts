import type { Request } from 'express';
import { query } from '../config/database';

/**
 * Open mode vs. locked mode.
 *
 * SentryTemp is fully open (no login) on a fresh install. As soon as an admin
 * creates a login account with a real password, the app is locked and every
 * request needs a valid session. Open mode only applies to requests coming from
 * this machine (loopback), so exposing the port never exposes an open app.
 */
const CACHE_MS = 3000;

let cachedLocked: boolean | null = null;
let cachedAt = 0;

export class AccessService {
  /** True once at least one active admin account can sign in. */
  static async isLocked(): Promise<boolean> {
    const now = Date.now();
    if (cachedLocked !== null && now - cachedAt < CACHE_MS) return cachedLocked;

    const result = await query(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND status = 'active' AND password_hash NOT LIKE '!%'"
    );
    cachedLocked = parseInt(result.rows[0].count, 10) > 0;
    cachedAt = now;
    return cachedLocked;
  }

  /** Call after any user create, role change, password change or delete. */
  static invalidate(): void {
    cachedLocked = null;
  }

  static isLoopback(req: Pick<Request, 'socket' | 'ip'>): boolean {
    // Docker: the published port is bound to 127.0.0.1 on the host, but inside the
    // container requests arrive from the bridge gateway, so the compose file opts in.
    if (process.env['OPEN_MODE_ANY_ADDRESS'] === 'true') return true;
    const addr = req.socket?.remoteAddress || req.ip || '';
    return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
  }

  /** The identity used for requests while the app is in open mode. */
  static readonly OPEN_USER = { userId: 0, email: 'local@localhost', role: 'admin' } as const;
}
