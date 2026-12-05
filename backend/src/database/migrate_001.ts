
import { readFileSync } from 'fs';
import { join } from 'path';
import { pool } from '../config/database';

const MIGRATION_FILE = join(__dirname, '../../db/migrations/001_initial_schema.sql');

async function runMigration() {
    console.log('ðŸš€ Starting Migration: 001_initial_schema.sql');

    try {
        const sql = readFileSync(MIGRATION_FILE, 'utf-8');
        await pool.query(sql);
        console.log('âœ… Migration applied successfully.');
    } catch (error) {
        console.error('âŒ Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runMigration();

