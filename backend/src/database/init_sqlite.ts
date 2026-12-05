import { readFileSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { getDb } from '../config/database';

const SCHEMA_FILE = join(__dirname, '../../db/schema.sqlite.sql');
const SEED_FILE = join(__dirname, '../../db/seed.sqlite.sql');
const DB_FILE = join(__dirname, '../../database/SentryTemp.db');

async function initSqlite() {
    console.log('🚀 Initializing SQLite Database...');

    try {
        // Clear existing database file for a clean reset
        if (existsSync(DB_FILE)) {
            console.log('🧹 Cleaning old database file...');
            try {
                unlinkSync(DB_FILE);
                console.log('✅ Old database removed.');
            } catch (err) {
                console.log('⚠️ Could not remove database file (it might be locked by another process). Proceeding with delete commands.');
            }
        }

        const db = await getDb();

        // 1. Run Schema
        console.log('📐 Applying database schema...');
        const sql = readFileSync(SCHEMA_FILE, 'utf-8');
        const statements = sql.split(';').filter(s => s.trim().length > 0);

        for (const statement of statements) {
            await db.run(statement);
        }
        console.log('✅ Schema applied successfully.');

        // 2. Run Seed Data
        if (existsSync(SEED_FILE)) {
            console.log('🌱 Seeding database with mock data...');
            const seedSql = readFileSync(SEED_FILE, 'utf-8');
            
            // Split seed file by semicolon, but clean comments first to avoid parsing issues
            const cleanSeedSql = seedSql
                .split('\n')
                .filter(line => !line.trim().startsWith('--'))
                .join('\n');
            const seedStatements = cleanSeedSql.split(';').filter(s => s.trim().length > 0);

            for (const statement of seedStatements) {
                await db.run(statement);
            }
            console.log('✅ Seeding completed successfully.');
        }

        console.log('🎉 SQLite Database setup completed.');
        console.log(`📁 Location: backend/database/SentryTemp.db`);
    } catch (error) {
        console.error('❌ Initialization failed:', error);
    }
}

initSqlite();
