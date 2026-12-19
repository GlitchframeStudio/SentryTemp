import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { getDbPath, getDataDir } from './paths';
import { toSqlite } from './sqlCompat';
import { bootstrapDatabase } from './dbBootstrap';

// Load env vars if not already loaded
dotenv.config();

// Enable verbose logging for development
sqlite3.verbose();

let dbPromise: Promise<Database> | null = null;
const DB_DIR = getDataDir();
const DB_PATH = getDbPath();

export const getDb = async () => {
    if (!dbPromise) {
        // Ensure directory exists
        if (!fs.existsSync(DB_DIR)) {
            fs.mkdirSync(DB_DIR, { recursive: true });
        }
        dbPromise = open({
            filename: DB_PATH,
            driver: sqlite3.Database
        }).then(async (db) => {
            await bootstrapDatabase(db);
            return db;
        });
    }
    return dbPromise;
};

// SQLite Adapter for Postgres-style queries
export const query = async (text: string, params: any[] = []) => {
    try {
        const db = await getDb();

        const newParams: any[] = [];
        let paramIndex = 0;

        const sqliteText = toSqlite(text).replace(/\$(\d+)/g, (match, index) => {
            const paramIdx = parseInt(index, 10) - 1; // $1 is index 0
            if (paramIdx >= 0 && paramIdx < params.length) {
                newParams.push(params[paramIdx]);
                return '?';
            }
            return match;
        });

        if (process.env.NODE_ENV === 'development' && process.env.DEBUG_DB) {
            console.log('[SQLite Adapter] Transformed:', {
                original: text,
                new: sqliteText,
                originalParams: params,
                newParams
            });
        }

        if (text.trim().toLowerCase().startsWith('select') || text.trim().toLowerCase().includes('returning')) {
            const isReturning = text.match(/RETURNING\s+(\*|[\w,]+)/i);

            if (isReturning && (text.toLowerCase().startsWith('insert') || text.toLowerCase().startsWith('update'))) {
                const result = await db.all(sqliteText, newParams);
                return { rows: result, rowCount: result.length };
            }

            const rows = await db.all(sqliteText, newParams);
            return { rows, rowCount: rows.length };
        } else {
            const result = await db.run(sqliteText, newParams);
            return {
                rows: [],
                rowCount: result.changes,
            };
        }
    } catch (err) {
        console.error('SQLite Query Error:', err);
        throw new Error(`DB Error: ${err instanceof Error ? err.message : String(err)} | Query: ${text}`);
    }
};

export const pool = {
    connect: async () => {
        return {
            query: query,
            release: () => { },
        } as any;
    },
    query: query,
    end: async () => {
        const db = await getDb();
        await db.close();
    }
};

export const testConnection = async () => {
    try {
        await getDb();
        return true;
    } catch (e) {
        console.error("DB Connection Test Failed:", e);
        return false;
    }
};


