import { query } from '../config/database';

async function listTables() {
  console.log('ðŸ” Listing all tables in backend/database/SentryTemp.db:');
  try {
    const res = await query("SELECT name, sql FROM sqlite_master WHERE type='table'");
    for (const row of res.rows) {
      console.log(`\n=========================================`);
      console.log(`Table: ${row.name}`);
      console.log(`=========================================`);
      console.log(row.sql);
    }
  } catch (err: any) {
    console.error('Error listing tables:', err.message);
  }
}

listTables().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});

