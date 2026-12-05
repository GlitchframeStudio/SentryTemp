import { getDb } from '../config/database';

/**
 * Migration 005: Add token_blacklist table for refresh token rotation.
 * A blacklisted refresh token cannot be reused â€” even if unexpired.
 */
export async function runMigration005() {
  const db = await getDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS token_blacklist (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      token_hash TEXT    NOT NULL UNIQUE,
      expires_at TEXT    NOT NULL,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_token_blacklist_hash ON token_blacklist(token_hash);
    CREATE INDEX IF NOT EXISTS idx_token_blacklist_expires ON token_blacklist(expires_at);
  `);

  console.log('[Migration 005] token_blacklist table created.');
}

// Auto-run when executed directly
if (require.main === module) {
  runMigration005()
    .then(() => { console.log('Done.'); process.exit(0); })
    .catch((err) => { console.error(err); process.exit(1); });
}

