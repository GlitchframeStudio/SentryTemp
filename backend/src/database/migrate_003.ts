
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';

async function migrate() {
    console.log('ðŸ“¦ Starting Migration 003: Add Customers...');

    try {
        const dbPath = path.resolve(__dirname, '../../SentryTemp.db');
        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        const migrationPath = path.resolve(__dirname, '../../db/migrations/003_add_customers.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        // Split by semicolon to run statements individually if needed, 
        // but exec supports multiple statements usually.
        await db.exec(sql);

        console.log('âœ… Migration 003 Applied Successfully!');
    } catch (error) {
        console.error('âŒ Migration Failed:', error);
        process.exit(1);
    }
}

migrate();


