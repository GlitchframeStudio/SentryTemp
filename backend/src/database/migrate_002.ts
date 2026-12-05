import { query } from '../config/database';
import * as fs from 'fs';
import * as path from 'path';

async function migrate() {
    console.log('Running Migration 002: Add Assets Table...');

    try {
        const migrationPath = path.join(__dirname, '../../db/migrations/002_add_assets_table.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        // Split by semicolon to handle multiple statements if supported by driver, 
        // but explicit query call per statement is safer for simple drivers.
        // For this simple file, we can try running it as one block or split.
        // SQLite usually supports one statement per call unless enabled otherwise.
        // We will split by semicolon for safety.

        const statements = sql
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            await query(statement);
        }

        console.log('Migration 002 applied successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();

