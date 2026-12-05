/**
 * Database Connection Test
 * Quick test to verify database connectivity
 */

import { testConnection } from '../config/database';
import { checkDatabase } from './init';

async function test() {
  console.log('🧪 Testing database connection...\n');
  
  // Test basic connection
  const connected = await testConnection();
  
  if (!connected) {
    console.error('\n❌ Database connection failed!');
    console.error('   Please check:');
    console.error('   1. PostgreSQL is running');
    console.error('   2. Database "SentryTemp_enterprise" exists');
    console.error('   3. User "SentryTemp_user" has access');
    console.error('   4. .env file has correct credentials\n');
    process.exit(1);
  }
  
  // Check database structure
  await checkDatabase();
  
  console.log('\n✅ Database test passed!\n');
  process.exit(0);
}

test().catch((error) => {
  console.error('\n❌ Database test failed:', error);
  process.exit(1);
});


