
import { osiService } from './OSIService';
import { query } from '../../config/database';

async function testOSI() {
    console.log('🧪 Testing SentryTemp OSI Integration...');

    // 1. Start Sensors
    osiService.start();

    // 2. Wait for data collection (SystemCollector polls immediately + every 5s)
    console.log('⏳ Waiting 6 seconds for sensors to collect data...');
    await new Promise(resolve => setTimeout(resolve, 6000));

    // 3. Stop Sensors
    osiService.stop();

    // 4. Verify DB
    console.log('📊 Verifying Database Persistence...');

    // Check System Metrics
    const metrics = await query('SELECT * FROM system_metrics ORDER BY id DESC LIMIT 1');
    if (metrics.rowCount > 0) {
        console.log(`✅ System Metrics: Captured! CPU: ${metrics.rows[0].cpu_usage}%, RAM: ${metrics.rows[0].ram_usage}`);
    } else {
        console.error('❌ System Metrics: No data found.');
    }

    // Check Network Devices (Scanner might take 30s, so we manually trigger it effectively via start(), but it runs immediately)
    // Actually NetworkScanner runs immediately on start()
    const devices = await query('SELECT * FROM network_devices');
    if (devices.rowCount > 0) {
        console.log(`✅ Network Devices: Found ${devices.rowCount} devices. First: ${devices.rows[0].ip_address}`);
    } else {
        console.log('⚠️ Network Devices: None found (might need more time or permissions).');
    }

    process.exit(0);
}

testOSI();


