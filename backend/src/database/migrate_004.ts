
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';

async function migrate() {
    console.log('ðŸ“¦ Starting Migration 004: Threat Intelligence...');

    try {
        const dbPath = path.resolve(__dirname, '../../SentryTemp.db');
        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        const migrationPath = path.resolve(__dirname, '../../db/migrations/004_threat_intel.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        // SQLite exec runs multiple statements if separated by semicolons
        await db.exec(sql);

        console.log('âœ… Migration 004 Applied Successfully!');
    } catch (error) {
        console.error('âŒ Migration Failed:', error);
        process.exit(1);
    }
}

migrate();


