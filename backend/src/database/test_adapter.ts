
import { UserService } from '../services/UserService';
import { query } from '../config/database';

async function testAdapter() {
    console.log('ðŸ§ª Testing SQLite Adapter...');

    try {
        // 1. Direct Query Test
        console.log('1. Testing direct query with $1 syntax...');
        const result = await query('SELECT * FROM users WHERE username = $1', ['admin']);
        console.log(`   Result: Found ${result.rowCount} rows`);

        if (result.rows.length > 0) {
            console.log(`   User: ${result.rows[0].username} (ID: ${result.rows[0].id})`);
        } else {
            console.error('   âŒ Default admin user not found! customization failed?');
        }

        // 2. Service Integration Test
        console.log('2. Testing UserService.findByEmail...');
        const user = await UserService.findByEmail('admin@SentryTemp.studio');

        if (user) {
            console.log(`   âœ… Success! Found user via Service: ${user.email}`);
        } else {
            console.log('   âŒ Service returned null');
        }

    } catch (error) {
        console.error('âŒ Test failed:', error);
    }
}

testAdapter();


