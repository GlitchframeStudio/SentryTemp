import { getDb } from '../config/database';
import bcrypt from 'bcryptjs';

async function seedSqlite() {
  console.log('ðŸš€ Initializing and Seeding SQLite Database...');

  try {
    const db = await getDb();

    // Disable foreign key constraints during table recreate
    await db.run('PRAGMA foreign_keys = OFF');

    // 1. Drop existing tables
    const tablesToDrop = [
      'users',
      'user_sessions',
      'network_devices',
      'surveillance_logs',
      'system_metrics',
      'security_events',
      'data_breaches',
      'dlp_policies',
      'dlp_violations',
      'audit_logs',
      'network_events',
      'assets',
      'asset_maintenance',
      'firewall_rules',
      'system_settings',
      'customers',
      'threat_intelligence',
      'ai_predictions'
    ];

    for (const table of tablesToDrop) {
      await db.run(`DROP TABLE IF EXISTS ${table}`);
    }
    console.log('ðŸ—‘ï¸ Cleaned up old tables.');

    // Re-enable foreign key constraints
    await db.run('PRAGMA foreign_keys = ON');

    // 2. Create tables matching service models
    
    // Users
    await db.run(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT,
        role TEXT NOT NULL DEFAULT 'user', -- admin, user, analyst, auditor
        department TEXT,
        status TEXT NOT NULL DEFAULT 'active', -- active, inactive, locked
        last_login DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        settings TEXT DEFAULT '{"theme": "dark", "notifications": {"email": true, "push": true, "security_alerts": true}, "dashboard_layout": "default"}'
      )
    `);

    // User Sessions
    await db.run(`
      CREATE TABLE user_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        refresh_token TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Network Devices (Must support name as optional/defaulted, and hostname for background scanner)
    await db.run(`
      CREATE TABLE network_devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT DEFAULT 'Unknown Device',
        hostname TEXT,
        ip_address TEXT NOT NULL,
        mac_address TEXT UNIQUE,
        device_type TEXT NOT NULL, -- router, switch, server, workstation, printer, camera
        status TEXT NOT NULL DEFAULT 'active', -- active, inactive, maintenance, quarantined
        risk_level TEXT NOT NULL DEFAULT 'low', -- low, medium, high, critical
        owner TEXT,
        location TEXT,
        blocked BOOLEAN DEFAULT 0,
        isolated BOOLEAN DEFAULT 0,
        last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Network Events
    await db.run(`
      CREATE TABLE network_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER,
        event_type TEXT NOT NULL,
        severity TEXT NOT NULL, -- info, low, medium, high, critical
        description TEXT,
        source_ip TEXT,
        destination_ip TEXT,
        protocol TEXT,
        port INTEGER,
        bytes_transferred INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(device_id) REFERENCES network_devices(id)
      )
    `);

    // Surveillance Logs (File system events)
    await db.run(`
      CREATE TABLE surveillance_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_id TEXT,
        event_type TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_size INTEGER,
        process_name TEXT,
        severity TEXT DEFAULT 'low',
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        metadata TEXT DEFAULT '{}'
      )
    `);

    // System Metrics
    await db.run(`
      CREATE TABLE system_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_id TEXT,
        cpu_usage REAL,
        ram_usage INTEGER,
        network_in INTEGER,
        network_out INTEGER,
        disk_usage REAL,
        latency INTEGER,
        recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Security Events
    await db.run(`
      CREATE TABLE security_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        severity TEXT NOT NULL, -- Low, Medium, High, Critical
        source_ip TEXT,
        target_ip TEXT,
        user_id INTEGER,
        description TEXT,
        details TEXT, -- JSON string
        status TEXT NOT NULL DEFAULT 'Active', -- Active, Investigating, Resolved, False_Positive
        resolved_at DATETIME,
        resolved_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(resolved_by) REFERENCES users(id)
      )
    `);

    // Data Breaches
    await db.run(`
      CREATE TABLE data_breaches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        organization TEXT NOT NULL,
        breach_date DATE NOT NULL,
        discovered_date DATE,
        affected_records INTEGER DEFAULT 0,
        data_types TEXT, -- JSON array of strings
        severity TEXT NOT NULL, -- low, medium, high, critical
        description TEXT,
        source TEXT,
        status TEXT NOT NULL DEFAULT 'active', -- active, investigating, mitigated, resolved
        mitigation_steps TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // DLP Policies
    await db.run(`
      CREATE TABLE dlp_policies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        policy_name TEXT NOT NULL,
        policy_type TEXT NOT NULL, -- data-classification, access-control, encryption, transfer, retention
        description TEXT,
        severity TEXT NOT NULL, -- low, medium, high, critical
        status TEXT NOT NULL DEFAULT 'active', -- active, inactive, testing, archived
        enforcement_action TEXT NOT NULL DEFAULT 'alert', -- alert, block, quarantine, encrypt
        applies_to TEXT, -- JSON array
        data_types TEXT, -- JSON array
        file_patterns TEXT, -- JSON array
        conditions TEXT, -- JSON string
        actions TEXT, -- JSON string
        compliance_frameworks TEXT, -- JSON array
        risk_score INTEGER DEFAULT 0,
        enabled BOOLEAN DEFAULT 1,
        notification_emails TEXT, -- JSON array
        auto_remediation BOOLEAN DEFAULT 0,
        created_by TEXT,
        last_modified_by TEXT,
        last_triggered DATETIME,
        trigger_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // DLP Violations
    await db.run(`
      CREATE TABLE dlp_violations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        policy_id INTEGER,
        violation_type TEXT NOT NULL, -- unauthorized-access, data-leak, policy-breach, suspicious-activity
        severity TEXT NOT NULL, -- low, medium, high, critical
        status TEXT NOT NULL DEFAULT 'open', -- open, investigating, resolved, false-positive, ignored
        user_id TEXT,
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
        file_size INTEGER,
        source_ip TEXT,
        destination_ip TEXT,
        protocol TEXT,
        detection_method TEXT,
        detection_confidence INTEGER DEFAULT 0,
        action_taken TEXT, -- blocked, alerted, quarantined, logged
        response_time_seconds INTEGER,
        remediation_notes TEXT,
        assigned_to TEXT,
        investigated_by TEXT,
        investigation_notes TEXT,
        resolved_at DATETIME,
        resolution_type TEXT,
        impact_assessment TEXT,
        business_impact TEXT,
        potential_data_loss BOOLEAN DEFAULT 0,
        tags TEXT, -- JSON array
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(policy_id) REFERENCES dlp_policies(id)
      )
    `);

    // Audit Logs
    await db.run(`
      CREATE TABLE audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action_type TEXT NOT NULL,
        resource_type TEXT,
        resource_id TEXT,
        description TEXT,
        ip_address TEXT,
        user_agent TEXT,
        status TEXT NOT NULL, -- success, failure, warning
        details TEXT, -- JSON string
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    // Assets (IT equipment)
    await db.run(`
      CREATE TABLE assets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asset_tag TEXT UNIQUE NOT NULL,
        asset_name TEXT NOT NULL,
        asset_type TEXT NOT NULL, -- hardware, software, network, mobile, cloud
        category TEXT NOT NULL,
        manufacturer TEXT,
        model TEXT,
        serial_number TEXT,
        assigned_to TEXT,
        department TEXT,
        location TEXT,
        ip_address TEXT,
        mac_address TEXT,
        status TEXT NOT NULL DEFAULT 'active', -- active, inactive, maintenance, retired, lost
        health_status TEXT NOT NULL DEFAULT 'good', -- good, warning, critical, unknown
        compliance_status TEXT NOT NULL DEFAULT 'compliant', -- compliant, non-compliant, pending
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
        encryption_status BOOLEAN DEFAULT 0,
        notes TEXT,
        tags TEXT, -- JSON array
        created_by TEXT,
        last_modified_by TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Asset Maintenance
    await db.run(`
      CREATE TABLE asset_maintenance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asset_id INTEGER NOT NULL,
        maintenance_type TEXT NOT NULL, -- repair, upgrade, patch, inspection
        description TEXT NOT NULL,
        performed_by TEXT NOT NULL,
        performed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        cost REAL,
        downtime_minutes INTEGER,
        status TEXT NOT NULL DEFAULT 'scheduled', -- scheduled, in-progress, completed, cancelled
        notes TEXT,
        FOREIGN KEY(asset_id) REFERENCES assets(id) ON DELETE CASCADE
      )
    `);

    // Firewall Rules
    await db.run(`
      CREATE TABLE firewall_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        rule_type TEXT NOT NULL, -- inbound, outbound, internal
        status TEXT NOT NULL DEFAULT 'active', -- active, inactive
        blocked_count INTEGER DEFAULT 0,
        allowed_count INTEGER DEFAULT 0,
        description TEXT,
        priority INTEGER DEFAULT 100,
        enabled BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // System Settings
    await db.run(`
      CREATE TABLE system_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        setting_key TEXT UNIQUE,
        setting_value TEXT,
        setting_type TEXT,
        description TEXT,
        settings_json TEXT DEFAULT '{}',
        updated_by INTEGER,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(updated_by) REFERENCES users(id)
      )
    `);

    // Customers
    await db.run(`
      CREATE TABLE customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        environment TEXT NOT NULL DEFAULT 'Cloud',
        status TEXT NOT NULL DEFAULT 'Active', -- Active, Warning
        systems_count INTEGER DEFAULT 0,
        users_count INTEGER DEFAULT 0,
        network_cidr TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Threat Intelligence Indicators
    await db.run(`
      CREATE TABLE threat_intelligence (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        indicator TEXT NOT NULL,
        type TEXT NOT NULL, -- IP, File Hash, Domain, Email
        risk TEXT NOT NULL, -- Low, Medium, High, Critical
        source TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // AI Threat Predictions
    await db.run(`
      CREATE TABLE ai_predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        threat TEXT NOT NULL,
        probability INTEGER NOT NULL,
        timeframe TEXT,
        reasoning TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('âœ… Created all SQLite tables successfully.');

    // 3. SEEDING MOCK DATA
    console.log('ðŸŒ± Seeding database...');

    // Hashed password
    const hashedAdminPassword = await bcrypt.hash('SecureAdmin@123!', 10);
    const hashedUserPassword = await bcrypt.hash('SecureUser@123!', 10);
    const hashedWorkerPassword = await bcrypt.hash('SecureWorker@123!', 10);
    const hashedGenericPassword = await bcrypt.hash('password123', 10);

    // Users
    await db.run(`
      INSERT INTO users (username, email, password_hash, full_name, role, department, status, last_login) VALUES
      ('admin', 'admin@sentrytemp.studio', '${hashedAdminPassword}', 'System Administrator', 'admin', 'IT Security', 'active', datetime('now', '-2 hours')),
      ('user', 'user@sentrytemp.studio', '${hashedUserPassword}', 'Normal User', 'user', 'Engineering', 'active', datetime('now', '-1 day')),
      ('worker', 'worker@sentrytemp.studio', '${hashedWorkerPassword}', 'Remote Worker', 'analyst', 'Security Operations', 'active', datetime('now', '-4 hours')),
      ('john.doe', 'john.doe@sentrytemp.studio', '${hashedGenericPassword}', 'John Doe', 'admin', 'IT Security', 'active', datetime('now', '-1 day')),
      ('sarah.smith', 'sarah.smith@sentrytemp.studio', '${hashedGenericPassword}', 'Sarah Smith', 'analyst', 'Security Operations', 'active', datetime('now', '-3 hours')),
      ('mike.johnson', 'mike.johnson@sentrytemp.studio', '${hashedGenericPassword}', 'Mike Johnson', 'analyst', 'Network Security', 'active', datetime('now', '-5 hours')),
      ('emily.chen', 'emily.chen@sentrytemp.studio', '${hashedGenericPassword}', 'Emily Chen', 'analyst', 'Threat Intelligence', 'active', datetime('now', '-12 hours')),
      ('lisa.brown', 'lisa.brown@sentrytemp.studio', '${hashedGenericPassword}', 'Lisa Brown', 'user', 'Finance', 'active', datetime('now', '-2 days')),
      ('david.lee', 'david.lee@sentrytemp.studio', '${hashedGenericPassword}', 'David Lee', 'user', 'Human Resources', 'active', datetime('now', '-3 days'))
    `);

    // Network Devices
    await db.run(`
      INSERT INTO network_devices (id, name, hostname, ip_address, mac_address, device_type, status, risk_level, owner, location, blocked, isolated) VALUES
      (1, 'CORE-ROUTER-01', 'CORE-ROUTER-01', '10.0.0.1', '00:1A:2B:3C:4D:01', 'router', 'active', 'low', 'IT Infrastructure', 'Data Center - Rack A1', 0, 0),
      (2, 'CORE-SWITCH-01', 'CORE-SWITCH-01', '10.0.0.2', '00:1A:2B:3C:4D:02', 'switch', 'active', 'low', 'IT Infrastructure', 'Data Center - Rack A2', 0, 0),
      (3, 'FIREWALL-01', 'FIREWALL-01', '10.0.0.10', '00:1A:2B:3C:4D:10', 'firewall', 'active', 'low', 'IT Security', 'Data Center - Perimeter', 0, 0),
      (4, 'WEB-SERVER-01', 'WEB-SERVER-01', '192.168.1.50', '00:1A:2B:3C:4D:50', 'server', 'active', 'medium', 'DevOps Team', 'Data Center - Rack B1', 0, 0),
      (5, 'APP-SERVER-01', 'APP-SERVER-01', '192.168.1.51', '00:1A:2B:3C:4D:51', 'server', 'active', 'low', 'DevOps Team', 'Data Center - Rack B2', 0, 0),
      (6, 'DB-SERVER-01', 'DB-SERVER-01', '192.168.1.52', '00:1A:2B:3C:4D:52', 'server', 'active', 'low', 'Database Admin', 'Data Center - Rack B3', 0, 0),
      (7, 'FILE-SERVER-01', 'FILE-SERVER-01', '192.168.1.53', '00:1A:2B:3C:4D:53', 'server', 'active', 'high', 'IT Infrastructure', 'Data Center - Rack B4', 0, 0),
      (8, 'WS-ENG-001', 'WS-ENG-001', '192.168.3.10', '00:1A:2B:3C:4D:W1', 'workstation', 'active', 'low', 'Alex Martinez', 'Engineering - Desk 10', 0, 0),
      (9, 'WS-ENG-002', 'WS-ENG-002', '192.168.3.11', '00:1A:2B:3C:4D:W2', 'workstation', 'active', 'low', 'Sarah Smith', 'Engineering - Desk 11', 0, 0),
      (10, 'WS-HR-001', 'WS-HR-001', '192.168.3.20', '00:1A:2B:3C:4D:W3', 'workstation', 'active', 'medium', 'David Lee', 'HR - Desk 01', 0, 0),
      (11, 'WS-FIN-001', 'WS-FIN-001', '192.168.3.30', '00:1A:2B:3C:4D:W4', 'workstation', 'active', 'low', 'Lisa Brown', 'Finance - Desk 05', 0, 0),
      (12, 'PRINTER-01', 'PRINTER-01', '192.168.4.10', '00:1A:2B:3C:4D:P1', 'printer', 'active', 'medium', 'Office Admin', 'Office - Print Room', 0, 0),
      (13, 'CAMERA-LOBBY', 'CAMERA-LOBBY', '192.168.5.10', '00:1A:2B:3C:4D:C1', 'camera', 'active', 'medium', 'Physical Security', 'Building - Lobby', 0, 0),
      (14, 'SUSPECT-PC-01', 'SUSPECT-PC-01', '192.168.3.199', '00:1A:2B:3C:4D:S1', 'workstation', 'quarantined', 'critical', 'Unknown', 'IT Lab - Quarantine', 1, 1)
    `);

    // Network Events
    await db.run(`
      INSERT INTO network_events (device_id, event_type, severity, description, source_ip, destination_ip, protocol, port, bytes_transferred) VALUES
      (1, 'high_traffic', 'medium', 'High traffic volume detected on CORE-ROUTER-01', '10.0.0.1', '192.168.1.50', 'HTTPS', 443, 104857600),
      (3, 'blocked_connection', 'high', 'Blocked unauthorized SSH attempt', '203.0.113.45', '192.168.1.50', 'SSH', 22, 0),
      (8, 'port_scan', 'medium', 'Port scanning activity detected from WS-ENG-001', '192.168.3.10', '192.168.1.0/24', 'TCP', NULL, 1024),
      (7, 'bandwidth_spike', 'low', 'Unusual SMB bandwidth spike', '192.168.1.53', '10.0.0.100', 'SMB', 445, 524288000),
      (14, 'malware_communication', 'critical', 'Suspected C2 contact from quarantined host', '192.168.3.199', '198.51.100.123', 'HTTP', 8080, 51200)
    `);

    // Security Events (Threat Monitor)
    await db.run(`
      INSERT INTO security_events (event_type, severity, source_ip, target_ip, user_id, description, details, status, created_at) VALUES
      ('Advanced Persistent Threat', 'Critical', '185.220.101.42', '192.168.1.52', NULL, 'Suspicious database access patterns from known Tor exit node.', '{"db_user": "postgres", "queries": 1500}', 'Active', datetime('now', '-2 hours')),
      ('Ransomware Detection', 'Critical', '192.168.3.199', '192.168.1.53', NULL, 'Ransomware activity detected on quarantined workstation.', '{"files_encrypted": 25, "extension": ".locked"}', 'Investigating', datetime('now', '-4 hours')),
      ('SQL Injection Attempt', 'High', '45.33.22.11', '192.168.1.50', NULL, 'SQL injection query blocks blocked by Web Application Firewall.', '{"url": "/api/auth/login", "payload": "UNION SELECT ALL"}', 'Open', datetime('now', '-1 day')),
      ('Malware Infection', 'High', '192.168.3.10', NULL, NULL, 'Trojan.Generic downloader detected on WS-ENG-001.', '{"file_path": "C:\\\\Users\\\\Downloads\\\\invoice.exe"}', 'Resolved', datetime('now', '-12 hours')),
      ('Port Scan', 'Low', '192.168.3.10', '192.168.1.0/24', NULL, 'Internal subnet port sweep detected.', '{"ports_scanned": 150}', 'Resolved', datetime('now', '-2 days'))
    `);

    // Data Breaches
    await db.run(`
      INSERT INTO data_breaches (organization, breach_date, discovered_date, affected_records, data_types, severity, description, source, status) VALUES
      ('TechCorp Industries', '2026-04-10', '2026-04-15', 2500000, '["email", "password_hash", "name"]', 'critical', 'Exposed cloud storage bucket containing user passwords.', 'Dark Web Scanner', 'mitigated'),
      ('Global Finance Co', '2026-05-20', '2026-05-22', 850000, '["ssn", "credit_card", "address"]', 'critical', 'Financial details exfiltrated via SQL injection.', 'Bug Bounty Report', 'investigating'),
      ('Retail Chain XYZ', '2026-06-05', '2026-06-08', 500000, '["email", "username", "purchase_history"]', 'high', 'E-commerce platform breach.', 'Vendor Notification', 'active'),
      ('Local Hospital Plus', '2026-03-01', '2026-03-12', 120000, '["medical_records", "insurance_id"]', 'critical', 'Ransomware locking patient files.', 'Security Incident Team', 'resolved')
    `);

    // DLP Policies
    await db.run(`
      INSERT INTO dlp_policies (id, policy_name, policy_type, description, severity, status, enforcement_action, applies_to, data_types, file_patterns, compliance_frameworks, risk_score, enabled, notification_emails, auto_remediation) VALUES
      (1, 'PII Protection Policy', 'data-classification', 'Prevent sharing of SSN, Passport, or Credit Card details.', 'critical', 'active', 'block', '["email", "usb", "cloud"]', '["ssn", "credit_card", "passport"]', '["*ssn*", "*passport*"]', '["GDPR", "PCI-DSS"]', 90, 1, '["security@sentrytemp.studio"]', 1),
      (2, 'Intellectual Property Protection', 'transfer', 'Monitor source code transfers and designs.', 'high', 'active', 'quarantine', '["usb", "cloud"]', '["source_code", "patent_designs"]', '["*.zip", "*.tar.gz", "*.go", "*.py", "*.ts"]', '["ISO-27001"]', 80, 1, '["ip-admin@sentrytemp.studio"]', 0),
      (3, 'HIPAA Health Records Policy', 'data-classification', 'Protect patient medical history and insurance identifiers.', 'critical', 'active', 'block', '["email", "print"]', '["medical_history", "patient_id"]', '["*medical*"]', '["HIPAA"]', 95, 1, '["hipaa-compliance@sentrytemp.studio"]', 1),
      (4, 'Test Policy - Audit Only', 'access-control', 'Log general business communications to external domains.', 'low', 'testing', 'alert', '["email"]', '["business_confidential"]', '[]', '[]', 20, 1, '[]', 0)
    `);

    // DLP Violations
    await db.run(`
      INSERT INTO dlp_violations (policy_id, violation_type, severity, status, user_email, username, department, data_type, data_classification, affected_records, source_location, destination_location, file_name, file_path, file_size, source_ip, destination_ip, protocol, detection_method, detection_confidence, action_taken, business_impact, potential_data_loss, tags) VALUES
      (1, 'data-leak', 'critical', 'open', 'alex.martinez@sentrytemp.studio', 'alex.martinez', 'Engineering', 'ssn', 'Confidential PII', 15, 'Workstation WS-ENG-001', 'External Mail server', 'customer_ssn_list.xlsx', 'C:\\\\Projects\\\\customer_ssn_list.xlsx', 1048576, '192.168.3.10', '203.0.113.88', 'SMTP', 'regex_matching', 98, 'blocked', 'High compliance risk. Customer SSNs leaked.', 1, '["PII", "SSN", "Compliance"]'),
      (2, 'policy-breach', 'high', 'investigating', 'sarah.smith@sentrytemp.studio', 'sarah.smith', 'Security Operations', 'source_code', 'Internal Intellectual Property', 1, 'Workstation WS-ENG-002', 'USB Removable Drive', 'sentrytemp_backend_src.zip', '/Users/sarah/sentrytemp_backend_src.zip', 52428800, '192.168.3.11', NULL, 'USB_WRITE', 'file_type_signature', 95, 'quarantined', 'Potential IP exposure. Backups copied to flash drive.', 1, '["IP", "Source Code"]'),
      (1, 'data-leak', 'critical', 'resolved', 'lisa.brown@sentrytemp.studio', 'lisa.brown', 'Finance', 'credit_card', 'PCI-Data', 230, 'WS-FIN-001', 'Cloud Storage GDrive', 'q2_invoices.csv', 'D:\\\\Finance\\\\q2_invoices.csv', 512000, '192.168.3.30', '142.250.190.46', 'HTTPS', 'content_inspection', 100, 'blocked', 'PCI compliance event. Blocked upload of credit cards to personal cloud.', 0, '["PCI", "Credit Card"]')
    `);

    // Audit Logs
    await db.run(`
      INSERT INTO audit_logs (user_id, action_type, resource_type, resource_id, description, ip_address, user_agent, status, details) VALUES
      (1, 'login', 'user', '1', 'Admin login successful via dashboard.', '192.168.1.100', 'Mozilla/5.0 Chrome/120.0', 'success', '{"auth_type": "password"}'),
      (1, 'dlp_policy_updated', 'dlp_policy', '1', 'Admin updated PII Protection Policy action to block.', '192.168.1.100', 'Mozilla/5.0 Chrome/120.0', 'success', '{"previous_action": "alert", "new_action": "block"}'),
      (4, 'password_change_forced', 'user', '8', 'John Doe forced password rotation for user alex.martinez.', '192.168.1.101', 'Mozilla/5.0 Firefox/121.0', 'success', '{}'),
      (NULL, 'failed_login', 'user', NULL, 'Failed login attempt with unregistered email admin@hacker.com', '203.0.113.44', 'curl/8.4.0', 'failure', '{"reason": "user_not_found"}')
    `);

    // Assets (IT equipment)
    await db.run(`
      INSERT INTO assets (id, asset_tag, asset_name, asset_type, category, manufacturer, model, serial_number, assigned_to, department, location, ip_address, mac_address, status, health_status, compliance_status, purchase_date, warranty_expiry, purchase_cost, current_value, vulnerability_count, encryption_status, notes, tags) VALUES
      (1, 'SRV-001', 'Dell PowerEdge R740 WebServer', 'hardware', 'Server', 'Dell', 'PowerEdge R740', 'DPR740-2023-001', 'DevOps Team', 'Engineering', 'Data Center Rack B1', '192.168.1.50', '00:1A:2B:3C:4D:50', 'active', 'good', 'compliant', '2023-01-15', '2026-01-15', 8500.00, 6000.00, 2, 1, 'Primary application host.', '["Production", "Critical"]'),
      (2, 'SRV-002', 'Dell PowerEdge R740 DataServer', 'hardware', 'Server', 'Dell', 'PowerEdge R740', 'DPR740-2023-002', 'Database Admin', 'Engineering', 'Data Center Rack B3', '192.168.1.52', '00:1A:2B:3C:4D:52', 'active', 'good', 'compliant', '2023-01-15', '2026-01-15', 9200.00, 6500.00, 0, 1, 'Hosts SQL Server Instance.', '["Database", "Critical"]'),
      (3, 'NET-001', 'Cisco ASR 1001-X Router', 'network', 'Router', 'Cisco', 'ASR 1001-X', 'CASR1001X-2022-001', 'IT Network Team', 'IT', 'Data Center Rack A1', '10.0.0.1', '00:1A:2B:3C:4D:01', 'active', 'good', 'compliant', '2022-06-01', '2025-06-01', 15000.00, 9000.00, 0, 0, 'Core perimeter router.', '["Network", "Core"]'),
      (4, 'SEC-001', 'Palo Alto PA-5220 Firewall', 'network', 'Firewall', 'Palo Alto', 'PA-5220', 'PA5220-2023-001', 'IT Security', 'IT Security', 'Data Center Perimeter', '10.0.0.10', '00:1A:2B:3C:4D:10', 'active', 'good', 'compliant', '2023-03-10', '2026-03-10', 45000.00, 32000.00, 1, 0, 'Main threat prevention gateway.', '["Firewall", "Security"]'),
      (5, 'LAP-001', 'Dell Precision 5570 Laptop', 'mobile', 'Workstation Laptop', 'Dell', 'Precision 5570', 'DP5570-2024-001', 'Alex Martinez', 'Engineering', 'Engineering - Desk 10', '192.168.3.10', '00:1A:2B:3C:4D:W1', 'active', 'good', 'compliant', '2024-01-20', '2027-01-20', 2800.00, 2500.00, 4, 1, 'Engineering CAD workstation.', '["Engineering"]'),
      (6, 'LAP-002', 'MacBook Pro M3 Max', 'mobile', 'Workstation Laptop', 'Apple', 'MacBook Pro M3', 'MBP-2024-001', 'Sarah Smith', 'Security Operations', 'Engineering - Desk 11', '192.168.3.11', '00:1A:2B:3C:4D:W2', 'active', 'good', 'compliant', '2024-02-01', '2027-02-01', 3200.00, 2900.00, 0, 1, 'Operations response machine.', '["Security", "Laptop"]'),
      (7, 'LAP-003', 'HP EliteBook 850', 'mobile', 'Workstation Laptop', 'HP', 'EliteBook 850', 'HPE850-2023-001', 'David Lee', 'Human Resources', 'HR - Desk 01', '192.168.3.20', '00:1A:2B:3C:4D:W3', 'active', 'warning', 'pending', '2023-11-15', '2026-11-15', 1800.00, 1200.00, 12, 1, 'HR laptop pending antivirus update.', '["HR", "Needs attention"]'),
      (8, 'LAP-004', 'Lenovo ThinkPad X1 Carbon', 'mobile', 'Workstation Laptop', 'Lenovo', 'ThinkPad X1', 'LTX1-2024-001', 'Lisa Brown', 'Finance', 'Finance - Desk 05', '192.168.3.30', '00:1A:2B:3C:4D:W4', 'active', 'good', 'compliant', '2024-03-01', '2027-03-01', 2100.00, 1800.00, 1, 1, 'Finance operations machine.', '["Finance"]')
    `);

    // Asset Maintenance
    await db.run(`
      INSERT INTO asset_maintenance (asset_id, maintenance_type, description, performed_by, cost, status, notes) VALUES
      (1, 'patch', 'Applied operating system updates and security patches.', 'Sarah Smith', 0.00, 'completed', 'Server rebooted. Downtime: 5 mins.'),
      (2, 'upgrade', 'Upgraded database instance storage to SSD array.', 'John Doe', 750.00, 'completed', 'I/O operations speed doubled.'),
      (3, 'inspection', 'Annual hardware warranty inspection.', 'Cisco Engineer', 250.00, 'completed', 'Passed. Status green.'),
      (7, 'repair', 'Re-imaging machine to remove detected adware.', 'IT Service Desk', 80.00, 'scheduled', 'Waiting for user to hand over device.')
    `);

    // Firewall Rules
    await db.run(`
      INSERT INTO firewall_rules (name, rule_type, status, blocked_count, allowed_count, description, priority, enabled) VALUES
      ('Allow Web traffic HTTPS', 'inbound', 'active', 0, 1254300, 'Allows external clients to connect to WebServer dashboard.', 10, 1),
      ('Allow DNS query resolution', 'outbound', 'active', 0, 943200, 'Allows internal machines to query public DNS (8.8.8.8).', 20, 1),
      ('Block known Tor node IPs', 'inbound', 'active', 3840, 0, 'Perimeter block for known Tor exit node IP addresses.', 5, 1),
      ('Block inbound ssh to database', 'internal', 'active', 156, 0, 'Blocks direct SSH access from workstation VLAN to Database Server.', 12, 1),
      ('Allow external SMTP email', 'outbound', 'active', 0, 48300, 'Allows Exchange server to route email outbound.', 15, 1)
    `);

    // System Settings
    await db.run(`
      INSERT INTO system_settings (id, settings_json, updated_by) VALUES
      (1, '{"theme": {"mode": "dark", "primaryColor": "emerald"}, "accessibility": {"reduceMotion": false, "highContrast": false, "fontSize": "medium"}, "system": {"orgName": "SentryTemp Enterprise", "supportEmail": "support@sentrytemp.studio", "timezone": "UTC", "dateFormat": "YYYY-MM-DD", "logRetentionDays": 90, "debugMode": false, "maintenanceMode": false, "autoBackup": true, "backupFrequency": "daily"}, "notifications": {"email": {"security": true, "marketing": false, "updates": true, "summaries": "daily"}, "push": {"security": true, "mentions": true, "comments": false}, "sms": {"security": true}}, "securityPolicies": {"twoFactorEnforced": true, "passwordComplexity": "high", "sessionTimeout": 30, "ipAllowlist": []}}', 1)
    `);

    // Customers
    await db.run(`
      INSERT INTO customers (name, email, environment, status, systems_count, users_count, network_cidr) VALUES
      ('Acme Operations', 'admin@acme.com', 'Cloud', 'Active', 45, 120, '10.0.0.0/16'),
      ('Globex Security Ltd', 'sec@globex.com', 'On-Prem', 'Warning', 12, 40, '192.168.1.0/24'),
      ('Soylent Data Systems', 'ops@soylent.com', 'Hybrid', 'Active', 88, 350, '172.16.0.0/12')
    `);

    // Threat Intelligence Indicators
    await db.run(`
      INSERT INTO threat_intelligence (indicator, type, risk, source) VALUES
      ('185.220.101.42', 'IP', 'High', 'ThreatFeed-Alpha'),
      ('malware_backdoor.exe', 'File Hash', 'Critical', 'VirusTotal'),
      ('suspicious-phish-domain.net', 'Domain', 'Medium', 'DNS Monitor Gateway'),
      ('phish-sender@fakebank-portal.com', 'Email', 'High', 'Email Sec Gateway'),
      ('103.20.15.1', 'IP', 'Critical', 'SentryTemp Global Threat Feed')
    `);

    // AI Predictions
    await db.run(`
      INSERT INTO ai_predictions (threat, probability, timeframe, reasoning) VALUES
      ('DDoS Attack Scenario', 72, 'Next 48 hours', 'Increased DNS amplification queries observed globally targeting our perimeter switches.'),
      ('Ransomware Spread', 45, 'Next 7 days', 'Antivirus quarantine logs indicate active Trojan activity matching lateral propagation signatures.'),
      ('Privilege Escalation Threat', 30, 'Next 30 days', 'Multiple service accounts exhibiting anomalous login hour windows.')
    `);

    // Surveillance Logs
    await db.run(`
      INSERT INTO surveillance_logs (agent_id, event_type, file_path, file_size, process_name, severity, timestamp, metadata) VALUES
      ('LOCAL_HOST', 'FILE_CREATE', 'C:\\Windows\\System32\\drivers\\etc\\hosts.tmp', 1024, 'notepad.exe', 'medium', datetime('now', '-5 minutes'), '{"user": "SYSTEM"}'),
      ('LOCAL_HOST', 'FILE_MODIFY', 'D:\\Finance\\q2_invoices.csv', 512000, 'excel.exe', 'low', datetime('now', '-10 minutes'), '{"user": "lisa.brown"}'),
      ('LOCAL_HOST', 'FILE_DELETE', 'C:\\Users\\Downloads\\invoice.exe', 2048576, 'explorer.exe', 'low', datetime('now', '-30 minutes'), '{"user": "john.doe"}'),
      ('LOCAL_HOST', 'FILE_READ', 'C:\\Projects\\customer_ssn_list.xlsx', 1048576, 'python.exe', 'high', datetime('now', '-1 hour'), '{"user": "alex.martinez"}'),
      ('LOCAL_HOST', 'FILE_MODIFY', 'C:\\Windows\\System32\\cmd.exe', 289280, 'unknown_process.exe', 'critical', datetime('now', '-2 hours'), '{"user": "SYSTEM"}'),
      ('LOCAL_HOST', 'FILE_READ', 'D:\\Confidential\\patent_designs.pdf', 15728640, 'chrome.exe', 'high', datetime('now', '-3 hours'), '{"user": "sarah.smith"}'),
      ('LOCAL_HOST', 'FILE_CREATE', 'C:\\Users\\john.doe\\AppData\\Local\\Temp\\tmp992.js', 4096, 'wscript.exe', 'high', datetime('now', '-4 hours'), '{"user": "john.doe"}'),
      ('LOCAL_HOST', 'FILE_MODIFY', '/etc/shadow', 2048, 'sudo', 'critical', datetime('now', '-5 hours'), '{"user": "root"}'),
      ('LOCAL_HOST', 'FILE_READ', '/var/log/auth.log', 10240, 'ssh_scanner', 'medium', datetime('now', '-6 hours'), '{"user": "auditor"}'),
      ('LOCAL_HOST', 'FILE_CREATE', 'D:\\Backups\\db_backup_2026-06-22.sql', 1073741824, 'mysqldump', 'low', datetime('now', '-7 hours'), '{"user": "db_admin"}')
    `);

    console.log('âœ… Seeding completed successfully!');

  } catch (error) {
    console.error('âŒ Schema initialization and seeding failed:', error);
    throw error;
  }
}

// Run direct execution
seedSqlite()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

