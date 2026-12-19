
import { query } from '../config/database';

async function migrate() {
    console.log('🔄 Running Metrics Schema Migration...');
    try {
        // SQLite doesn't support multiple ADD COLUMN in one statement easily in some versions, 
        // and we want to avoid errors if they already exist.

        try {
            await query('ALTER TABLE system_metrics ADD COLUMN disk_usage REAL');
            console.log('✅ Added disk_usage column');
        } catch (e) {
            console.log('â„¹ï¸ disk_usage column already exists or failed to add');
        }

        try {
            await query('ALTER TABLE system_metrics ADD COLUMN latency REAL');
            console.log('✅ Added latency column');
        } catch (e) {
            console.log('â„¹ï¸ latency column already exists or failed to add');
        }

        console.log('✨ Migration Complete');
    } catch (error) {
        console.error('❌ Migration Failed:', error);
    }
}

migrate();

