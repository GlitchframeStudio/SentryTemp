import { toSqlite } from '../../config/sqlCompat';

describe('toSqlite', () => {
  it('turns ILIKE into LIKE', () => {
    expect(toSqlite('SELECT * FROM users WHERE email ILIKE $1')).toBe('SELECT * FROM users WHERE email LIKE $1');
  });

  it('translates NOW() - INTERVAL', () => {
    expect(toSqlite("WHERE created_at >= NOW() - INTERVAL '24 hours'")).toBe(
      "WHERE created_at >= datetime('now', '-24 hours')"
    );
    expect(toSqlite("WHERE created_at >= NOW() - INTERVAL '7 days'")).toBe(
      "WHERE created_at >= datetime('now', '-7 days')"
    );
    expect(toSqlite("WHERE created_at >= NOW() - INTERVAL '1 hour'")).toBe(
      "WHERE created_at >= datetime('now', '-1 hours')"
    );
  });

  it('translates bare NOW()', () => {
    expect(toSqlite('SET updated_at = NOW()')).toBe('SET updated_at = CURRENT_TIMESTAMP');
  });

  it('translates DATE_TRUNC and version()', () => {
    expect(toSqlite("SELECT DATE_TRUNC('hour', created_at) as hour")).toBe(
      "SELECT strftime('%Y-%m-%d %H:00:00', created_at) as hour"
    );
    expect(toSqlite('SELECT version() as version')).toBe('SELECT sqlite_version() as version');
  });

  it('leaves plain SQL untouched', () => {
    const sql = 'SELECT id, name FROM assets WHERE id = $1';
    expect(toSqlite(sql)).toBe(sql);
  });
});
