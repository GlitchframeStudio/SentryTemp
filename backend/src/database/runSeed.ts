#!/usr/bin/env node
/**
 * Database Seed Script
 * Populates the database with realistic test data
 */

import { pool } from '../config/database';
import fs from 'fs';
import path from 'path';

async function runSeed() {
  const client = await pool.connect();
  
  try {
    console.log('ðŸŒ± Starting database seed...\n');
    
    // Read seed file
    const seedSQL = fs.readFileSync(
      path.join(__dirname, 'seed.sql'),
      'utf8'
    );
    
    // Execute seed SQL
    console.log('ðŸ“ Executing seed SQL...');
    await client.query(seedSQL);
    
    // Get counts
    const results = await Promise.all([
      client.query('SELECT COUNT(*) FROM users'),
      client.query('SELECT COUNT(*) FROM security_events'),
      client.query('SELECT COUNT(*) FROM data_breaches'),
      client.query('SELECT COUNT(*) FROM network_devices'),
      client.query('SELECT COUNT(*) FROM assets'),
      client.query('SELECT COUNT(*) FROM dlp_policies'),
      client.query('SELECT COUNT(*) FROM dlp_violations'),
      client.query('SELECT COUNT(*) FROM audit_logs')
    ]);
    
    console.log('\nâœ… Seed completed successfully!\n');
    console.log('ðŸ“Š Data Summary:');
    console.log(`   Users: ${results[0].rows[0].count}`);
    console.log(`   Security Events: ${results[1].rows[0].count}`);
    console.log(`   Data Breaches: ${results[2].rows[0].count}`);
    console.log(`   Network Devices: ${results[3].rows[0].count}`);
    console.log(`   Assets: ${results[4].rows[0].count}`);
    console.log(`   DLP Policies: ${results[5].rows[0].count}`);
    console.log(`   DLP Violations: ${results[6].rows[0].count}`);
    console.log(`   Audit Logs: ${results[7].rows[0].count}`);
    
    console.log('\nðŸ”‘ Test Credentials:');
    console.log('   Email: admin@SentryTemp.io | Password: password123');
    console.log('   Email: sarah.smith@SentryTemp.io | Password: password123');
    console.log('   Email: mike.johnson@SentryTemp.io | Password: password123\n');
    
  } catch (error) {
    console.error('âŒ Seed failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run if called directly
if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export default runSeed;


