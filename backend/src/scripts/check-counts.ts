import { query } from '../config/database';

async function checkCounts() {
  const tables = [
    'users',
    'security_events',
    'data_breaches',
    'network_devices',
    'network_events',
    'assets',
    'asset_maintenance',
    'dlp_policies',
    'dlp_violations',
    'audit_logs',
    'firewall_rules',
    'system_settings'
  ];

  console.log('ðŸ“Š SQLite Database Row Counts:');
  for (const table of tables) {
    try {
      const res = await query(`SELECT COUNT(*) as count FROM ${table}`);
      console.log(`   ${table}: ${res.rows[0].count} rows`);
    } catch (err: any) {
      console.log(`   ${table}: Error (${err.message})`);
    }
  }
}

checkCounts().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});

