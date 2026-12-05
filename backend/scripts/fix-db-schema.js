
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.resolve(__dirname, '../database/SentryTemp.db');
const db = new sqlite3.Database(DB_PATH);

const run = (sql) => new Promise((resolve, reject) => {
    db.run(sql, (err) => {
        if (err) reject(err);
        else resolve();
    });
});

async function migrate() {
    console.log(`Migrating database at: ${DB_PATH}`);

    try {
        // 1. Assets Table
        console.log('Recreating assets table...');
        await run(`DROP TABLE IF EXISTS assets`);
        await run(`
            CREATE TABLE assets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                asset_tag TEXT UNIQUE,
                asset_name TEXT NOT NULL,
                asset_type TEXT NOT NULL,
                category TEXT,
                manufacturer TEXT,
                model TEXT,
                serial_number TEXT,
                assigned_to TEXT,
                department TEXT,
                location TEXT,
                ip_address TEXT,
                mac_address TEXT,
                status TEXT DEFAULT 'active',
                health_status TEXT DEFAULT 'healthy',
                compliance_status TEXT DEFAULT 'compliant',
                purchase_date DATE,
                warranty_expiry DATE,
                purchase_cost REAL,
                current_value REAL,
                license_key TEXT,
                license_expiry DATE,
                license_seats INTEGER,
                version TEXT,
                last_scan_date DATE,
                vulnerability_count INTEGER DEFAULT 0,
                patch_level TEXT,
                encryption_status TEXT DEFAULT 'unknown',
                notes TEXT,
                tags TEXT,
                created_by INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. Asset Maintenance
        console.log('Recreating asset_maintenance table...');
        await run(`DROP TABLE IF EXISTS asset_maintenance`);
        await run(`
            CREATE TABLE asset_maintenance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                asset_id INTEGER NOT NULL,
                maintenance_type TEXT NOT NULL,
                description TEXT NOT NULL,
                performed_by TEXT NOT NULL,
                performed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                cost REAL,
                downtime_minutes INTEGER,
                status TEXT DEFAULT 'completed',
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (asset_id) REFERENCES assets (id) ON DELETE CASCADE
            )
        `);

        // 3. Security Events
        console.log('Recreating security_events table...');
        await run(`DROP TABLE IF EXISTS security_events`);
        await run(`
            CREATE TABLE security_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                severity TEXT NOT NULL,
                source_ip TEXT,
                target_ip TEXT,
                user_id INTEGER,
                description TEXT NOT NULL,
                details TEXT,
                status TEXT DEFAULT 'Active',
                resolved_by INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                resolved_at DATETIME,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 4. Data Breaches
        console.log('Recreating data_breaches table...');
        await run(`DROP TABLE IF EXISTS data_breaches`);
        await run(`
            CREATE TABLE data_breaches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                organization TEXT NOT NULL,
                breach_date DATE NOT NULL,
                reported_date DATE,
                affected_records INTEGER DEFAULT 0,
                data_types TEXT,
                severity TEXT DEFAULT 'Medium',
                status TEXT DEFAULT 'Active',
                description TEXT,
                source TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 5. DLP Policies
        console.log('Recreating dlp_policies table...');
        await run(`DROP TABLE IF EXISTS dlp_policies`);
        await run(`
            CREATE TABLE dlp_policies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                policy_name TEXT NOT NULL,
                policy_type TEXT DEFAULT 'standard',
                description TEXT,
                severity TEXT DEFAULT 'medium',
                status TEXT DEFAULT 'active',
                enforcement_action TEXT DEFAULT 'block',
                applies_to TEXT DEFAULT 'all_users',
                data_types TEXT,
                file_patterns TEXT,
                compliance_frameworks TEXT,
                risk_score INTEGER DEFAULT 0,
                enabled BOOLEAN DEFAULT 1,
                notification_emails TEXT,
                auto_remediation BOOLEAN DEFAULT 0,
                created_by INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_triggered DATETIME,
                trigger_count INTEGER DEFAULT 0
            )
        `);

        // 6. DLP Violations (Preserve or recreate?)
        // Let's recreate to be safe and match schema
        console.log('Recreating dlp_violations table...');
        await run(`DROP TABLE IF EXISTS dlp_violations`);
        await run(`
            CREATE TABLE dlp_violations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                policy_id INTEGER,
                violation_type TEXT DEFAULT 'pattern_match',
                severity TEXT,
                status TEXT DEFAULT 'open',
                user_email TEXT,
                username TEXT,
                department TEXT,
                data_type TEXT,
                data_classification TEXT,
                affected_records INTEGER DEFAULT 0,
                source_location TEXT,
                destination_location TEXT,
                file_name TEXT,
                file_path TEXT,
                source_ip TEXT,
                destination_ip TEXT,
                detection_method TEXT,
                detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                detection_confidence REAL,
                action_taken TEXT,
                business_impact TEXT,
                potential_data_loss BOOLEAN DEFAULT 0,
                investigation_notes TEXT,
                investigated_by TEXT,
                resolved_at DATETIME,
                resolution_type TEXT,
                tags TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
         `);

        // 7. Audit logs (user_email)
        console.log('Updating audit_logs...');
        try {
            await run(`ALTER TABLE audit_logs ADD COLUMN user_email TEXT`);
        } catch (e) { }
        try { await run(`ALTER TABLE audit_logs ADD COLUMN action_type TEXT`); } catch (e) { }


        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        db.close();
    }
}

migrate();

