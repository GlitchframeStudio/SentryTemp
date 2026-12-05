-- =====================================================
-- SentryTemp Enterprise - SQLite Schema
-- Aligned with Express backend services models
-- =====================================================

-- Users
CREATE TABLE IF NOT EXISTS users (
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
);

-- User Sessions
CREATE TABLE IF NOT EXISTS user_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Network Devices
CREATE TABLE IF NOT EXISTS network_devices (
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
);

-- Network Events
CREATE TABLE IF NOT EXISTS network_events (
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
);

-- Surveillance Logs (File system events)
CREATE TABLE IF NOT EXISTS surveillance_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id TEXT,
  event_type TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  process_name TEXT,
  severity TEXT DEFAULT 'low',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  metadata TEXT DEFAULT '{}'
);

-- System Metrics
CREATE TABLE IF NOT EXISTS system_metrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id TEXT,
  cpu_usage REAL,
  ram_usage INTEGER,
  network_in INTEGER,
  network_out INTEGER,
  disk_usage REAL,
  latency INTEGER,
  recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Security Events
CREATE TABLE IF NOT EXISTS security_events (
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
);

-- Data Breaches
CREATE TABLE IF NOT EXISTS data_breaches (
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
);

-- DLP Policies
CREATE TABLE IF NOT EXISTS dlp_policies (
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
);

-- DLP Violations
CREATE TABLE IF NOT EXISTS dlp_violations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  policy_id INTEGER,
  user_id INTEGER,
  violation_type TEXT NOT NULL, -- unauthorized-access, data-leak, policy-breach, suspicious-activity
  severity TEXT NOT NULL, -- low, medium, high, critical
  status TEXT NOT NULL DEFAULT 'open', -- open, investigating, resolved, false-positive, ignored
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
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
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
);

-- Assets (IT equipment)
CREATE TABLE IF NOT EXISTS assets (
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
  filename TEXT,
  size INTEGER,
  mime_type TEXT,
  classification TEXT,
  health INTEGER,
  last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT,
  last_modified_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Asset Maintenance
CREATE TABLE IF NOT EXISTS asset_maintenance (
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
);

-- Firewall Rules
CREATE TABLE IF NOT EXISTS firewall_rules (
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
);

-- System Settings
CREATE TABLE IF NOT EXISTS system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT UNIQUE,
  setting_value TEXT,
  setting_type TEXT,
  description TEXT,
  settings_json TEXT DEFAULT '{}',
  updated_by INTEGER,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(updated_by) REFERENCES users(id)
);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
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
);

-- Threat Intelligence Indicators
CREATE TABLE IF NOT EXISTS threat_intelligence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  indicator TEXT NOT NULL,
  type TEXT NOT NULL, -- IP, File Hash, Domain, Email
  risk TEXT NOT NULL, -- Low, Medium, High, Critical
  source TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- AI Threat Predictions
CREATE TABLE IF NOT EXISTS ai_predictions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  threat TEXT NOT NULL,
  probability INTEGER NOT NULL,
  timeframe TEXT,
  reasoning TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
