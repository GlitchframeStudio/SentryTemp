/**
 * Database Initialization Script
 * Sets up PostgreSQL database with schema and seed data
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { pool } from '../config/database';

const SCHEMA_FILE = join(__dirname, 'schema.sql');
const SEED_FILE = join(__dirname, 'seed.sql');

/**
 * Initialize database with schema
 */
export async function initializeSchema(): Promise<void> {
  console.log('📊 Initializing database schema...');
  
  try {
    const schema = readFileSync(SCHEMA_FILE, 'utf-8');
    await pool.query(schema);
    console.log('✅ Database schema created successfully');
  } catch (error) {
    console.error('❌ Error creating schema:', error);
    throw error;
  }
}

/**
 * Seed database with initial data
 */
export async function seedDatabase(): Promise<void> {
  console.log('🌱 Seeding database with sample data...');
  
  try {
    const seedData = readFileSync(SEED_FILE, 'utf-8');
    await pool.query(seedData);
    console.log('✅ Database seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

/**
 * Reset database (drop and recreate)
 */
export async function resetDatabase(): Promise<void> {
  console.log('🔄 Resetting database...');
  
  try {
    await initializeSchema();
    await seedDatabase();
    console.log('✅ Database reset complete');
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    throw error;
  }
}

/**
 * Check database connection and status
 */
export async function checkDatabase(): Promise<void> {
  console.log('🔍 Checking database connection...');
  
  try {
    const client = await pool.connect();
    
    // Check connection
    const result = await client.query('SELECT NOW()');
    console.log('✅ Database connection: OK');
    console.log(`   Server time: ${result.rows[0].now}`);
    
    // Check if tables exist
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    
    const tables = await client.query(tablesQuery);
    
    if (tables.rows.length === 0) {
      console.log('⚠️  No tables found - database needs initialization');
    } else {
      console.log(`✅ Found ${tables.rows.length} tables:`);
      tables.rows.forEach((row: any) => {
        console.log(`   - ${row.table_name}`);
      });
    }
    
    client.release();
  } catch (error) {
    console.error('❌ Database check failed:', error);
    throw error;
  }
}

/**
 * Get table statistics
 */
export async function getTableStats(): Promise<void> {
  console.log('📈 Getting table statistics...');
  
  try {
    const client = await pool.connect();
    
    const statsQuery = `
      SELECT 
        schemaname,
        tablename,
        n_live_tup as row_count
      FROM pg_stat_user_tables
      WHERE schemaname = 'public'
      ORDER BY tablename;
    `;
    
    const stats = await client.query(statsQuery);
    
    console.log('📊 Table Statistics:');
    stats.rows.forEach((row: any) => {
      console.log(`   ${row.tablename}: ${row.row_count} rows`);
    });
    
    client.release();
  } catch (error) {
    console.error('❌ Error getting table stats:', error);
    throw error;
  }
}

/**
 * Main CLI interface
 */
async function main() {
  const command = process.argv[2];
  
  try {
    switch (command) {
      case 'init':
        await initializeSchema();
        break;
        
      case 'seed':
        await seedDatabase();
        break;
        
      case 'reset':
        await resetDatabase();
        break;
        
      case 'check':
        await checkDatabase();
        break;
        
      case 'stats':
        await getTableStats();
        break;
        
      default:
        console.log(`
SentryTemp Enterprise - Database Management

Usage: npm run db:<command>

Commands:
  init   - Initialize database schema
  seed   - Seed database with sample data
  reset  - Reset database (drop & recreate)
  check  - Check database connection and status
  stats  - Show table statistics

Examples:
  npm run db:reset
  npm run db:check
  npm run db:stats
        `);
    }
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database operation failed:', error);
    await pool.end();
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}


