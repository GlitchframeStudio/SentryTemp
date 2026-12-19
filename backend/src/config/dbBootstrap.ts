import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import type { Database } from 'sqlite';

const SCHEMA_FILE = path.resolve(__dirname, '../../db/schema.sqlite.sql');
const SEED_FILE = path.resolve(__dirname, '../../db/seed.sqlite.sql');

const runSqlFile = async (db: Database, file: string, stripComments: boolean): Promise<void> => {
  let sql = fs.readFileSync(file, 'utf-8').replace(/^﻿/, '');
  if (stripComments) {
    sql = sql
      .split('\n')
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n');
  }
  for (const statement of sql.split(';').filter((s) => s.trim().length > 0)) {
    await db.run(statement);
  }
};

const tableExists = async (db: Database, table: string): Promise<boolean> => {
  const row = await db.get("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?", [table]);
  return !!row;
};

const addColumnIfMissing = async (db: Database, table: string, column: string, ddl: string): Promise<boolean> => {
  const cols: Array<{ name: string }> = await db.all(`PRAGMA table_info(${table})`);
  if (cols.length === 0 || cols.some((c) => c.name === column)) return false;
  await db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
  return true;
};

// Passwords that shipped in earlier demo data and setup screens. They are public, so
// any account still using one is switched to "sign-in disabled".
const KNOWN_DEFAULT_PASSWORDS = ['password123', 'SecureAdmin@123!', 'SecureUser@123!', 'SecureWorker@123!'];

export const disableKnownDefaultLogins = async (db: Database): Promise<void> => {
  const rows: Array<{ id: number; password_hash: string }> = await db.all(
    "SELECT id, password_hash FROM users WHERE email LIKE '%@sentrytemp.studio' AND password_hash NOT LIKE '!%'"
  );
  for (const row of rows) {
    for (const candidate of KNOWN_DEFAULT_PASSWORDS) {
      if (await bcrypt.compare(candidate, row.password_hash).catch(() => false)) {
        await db.run("UPDATE users SET password_hash = '!disabled' WHERE id = ?", [row.id]);
        console.log(`Security: disabled sign-in for demo account (id ${row.id}) that used a published default password.`);
        break;
      }
    }
  }
};

/**
 * Brings older databases in line with what the service layer queries.
 * Idempotent and cheap: safe to run on every start.
 */
export const ensureSchemaUpgrades = async (db: Database): Promise<void> => {
  if (await tableExists(db, 'users')) await disableKnownDefaultLogins(db);
  if (await addColumnIfMissing(db, 'audit_logs', 'user_email', 'TEXT')) {
    await db.run(
      'UPDATE audit_logs SET user_email = (SELECT email FROM users WHERE users.id = audit_logs.user_id) WHERE user_email IS NULL'
    );
  }
  if (await addColumnIfMissing(db, 'dlp_violations', 'detected_at', 'DATETIME')) {
    await db.run('UPDATE dlp_violations SET detected_at = created_at WHERE detected_at IS NULL');
  }
  if (await addColumnIfMissing(db, 'data_breaches', 'reported_date', 'DATETIME')) {
    await db.run('UPDATE data_breaches SET reported_date = COALESCE(discovered_date, created_at) WHERE reported_date IS NULL');
  }

  // Keep the new columns filled for rows inserted by code that does not know about them.
  if (await tableExists(db, 'dlp_violations')) {
    await db.run(`CREATE TRIGGER IF NOT EXISTS trg_dlp_detected_at AFTER INSERT ON dlp_violations
      WHEN NEW.detected_at IS NULL
      BEGIN UPDATE dlp_violations SET detected_at = COALESCE(NEW.created_at, CURRENT_TIMESTAMP) WHERE id = NEW.id; END`);
  }
  if (await tableExists(db, 'data_breaches')) {
    await db.run(`CREATE TRIGGER IF NOT EXISTS trg_breach_reported_date AFTER INSERT ON data_breaches
      WHEN NEW.reported_date IS NULL
      BEGIN UPDATE data_breaches SET reported_date = COALESCE(NEW.discovered_date, CURRENT_TIMESTAMP) WHERE id = NEW.id; END`);
  }
  if (await tableExists(db, 'audit_logs')) {
    await db.run(`CREATE TRIGGER IF NOT EXISTS trg_audit_user_email AFTER INSERT ON audit_logs
      WHEN NEW.user_email IS NULL AND NEW.user_id IS NOT NULL
      BEGIN UPDATE audit_logs SET user_email = (SELECT email FROM users WHERE users.id = NEW.user_id) WHERE id = NEW.id; END`);
  }
};

/**
 * First start on an empty database: create the schema, optionally load the demo data
 * (SEED_DEMO_DATA=true), then apply upgrades. Docker, the desktop app and a plain
 * `npm start` all work without a manual setup step.
 */
export const bootstrapDatabase = async (db: Database): Promise<void> => {
  if (!(await tableExists(db, 'users'))) {
    if (!fs.existsSync(SCHEMA_FILE)) {
      console.error(`Database schema not found at ${SCHEMA_FILE}`);
      return;
    }
    console.log('Empty database detected: creating schema...');
    await runSqlFile(db, SCHEMA_FILE, false);
    if (process.env['SEED_DEMO_DATA'] === 'true' && fs.existsSync(SEED_FILE)) {
      console.log('SEED_DEMO_DATA=true: loading demo data...');
      await runSqlFile(db, SEED_FILE, true);
    }
  }
  await ensureSchemaUpgrades(db);
};
