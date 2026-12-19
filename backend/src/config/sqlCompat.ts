/**
 * Translates the few Postgres-only constructs used by the service layer into
 * SQLite equivalents, so the same queries run on both databases.
 *
 *   ILIKE                      -> LIKE   (SQLite LIKE is case-insensitive for ASCII)
 *   NOW() - INTERVAL 'N unit'  -> datetime('now', '-N unit')
 *   NOW()                      -> CURRENT_TIMESTAMP
 *   DATE_TRUNC('hour', col)    -> strftime('%Y-%m-%d %H:00:00', col)
 *   DATE_TRUNC('day', col)     -> strftime('%Y-%m-%d 00:00:00', col)
 *   version()                  -> sqlite_version()
 */
export const toSqlite = (sql: string): string =>
  sql
    .replace(/\bILIKE\b/gi, 'LIKE')
    .replace(
      /\bNOW\(\)\s*-\s*INTERVAL\s*'(\d+)\s*(second|minute|hour|day|month|year)s?'/gi,
      (_m, n: string, unit: string) => `datetime('now', '-${n} ${unit.toLowerCase()}s')`
    )
    .replace(/\bNOW\(\)/gi, 'CURRENT_TIMESTAMP')
    .replace(/\bDATE_TRUNC\(\s*'hour'\s*,\s*([^)]+?)\s*\)/gi, "strftime('%Y-%m-%d %H:00:00', $1)")
    .replace(/\bDATE_TRUNC\(\s*'day'\s*,\s*([^)]+?)\s*\)/gi, "strftime('%Y-%m-%d 00:00:00', $1)")
    .replace(/\bversion\(\)/gi, 'sqlite_version()');
