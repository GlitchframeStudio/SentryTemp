-- =====================================================
-- SentryTemp Enterprise - Database Schema
-- PostgreSQL 14+
-- =====================================================

-- Drop existing tables (for clean setup)
DROP TABLE IF EXISTS security_events CASCADE;
DROP TABLE IF EXISTS data_breaches CASCADE;
DROP TABLE IF EXISTS network_devices CASCADE;
DROP TABLE IF EXISTS network_events CASCADE;
DROP TABLE IF EXISTS assets CASCADE;
DROP TABLE IF EXISTS asset_maintenance CASCADE;
DROP TABLE IF EXISTS dlp_policies CASCADE;
DROP TABLE IF EXISTS dlp_violations CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS firewall_rules CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS system_settings CASCADE;

-- =====================================================
-- USERS & AUTHENTICATION
-- =====================================================

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  department VARCHAR(100),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_role CHECK (role IN ('admin', 'user', 'analyst', 'auditor')),
  CONSTRAINT check_status CHECK (status IN ('active', 'inactive', 'locked'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

CREATE TABLE user_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token VARCHAR(500) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(refresh_token);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);

-- =====================================================
-- SECURITY EVENTS & THREAT MONITORING
-- =====================================================

CREATE TABLE security_events (
  id SERIAL PRIMARY KEY,
  event_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  source VARCHAR(255),
  destination VARCHAR(255),
  description TEXT,
  details JSONB,
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  assigned_to INTEGER REFERENCES users(id),
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_event_severity CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
  CONSTRAINT check_event_status CHECK (status IN ('open', 'investigating', 'resolved', 'false_positive'))
);

CREATE INDEX idx_security_events_type ON security_events(event_type);
CREATE INDEX idx_security_events_severity ON security_events(severity);
CREATE INDEX idx_security_events_status ON security_events(status);
CREATE INDEX idx_security_events_created ON security_events(created_at DESC);
CREATE INDEX idx_security_events_assigned ON security_events(assigned_to);

-- =====================================================
-- DATA BREACH MONITORING
-- =====================================================

CREATE TABLE data_breaches (
  id SERIAL PRIMARY KEY,
  organization VARCHAR(255) NOT NULL,
  breach_date DATE NOT NULL,
  discovered_date DATE,
  affected_records INTEGER NOT NULL DEFAULT 0,
  data_types TEXT[],
  severity VARCHAR(20) NOT NULL,
  description TEXT,
  source VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  mitigation_steps TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_breach_severity CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  CONSTRAINT check_breach_status CHECK (status IN ('active', 'investigating', 'mitigated', 'resolved'))
);

CREATE INDEX idx_data_breaches_org ON data_breaches(organization);
CREATE INDEX idx_data_breaches_severity ON data_breaches(severity);
CREATE INDEX idx_data_breaches_status ON data_breaches(status);
CREATE INDEX idx_data_breaches_date ON data_breaches(breach_date DESC);

-- =====================================================
-- NETWORK MONITORING
-- =====================================================

CREATE TABLE network_devices (
  id SERIAL PRIMARY KEY,
  device_name VARCHAR(255) NOT NULL,
  device_type VARCHAR(100) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  mac_address VARCHAR(17),
  location VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  last_seen TIMESTAMP,
  firmware_version VARCHAR(100),
  vendor VARCHAR(255),
  model VARCHAR(255),
  ports_open INTEGER,
  vulnerabilities INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_device_status CHECK (status IN ('active', 'inactive', 'maintenance', 'quarantined'))
);

CREATE INDEX idx_network_devices_ip ON network_devices(ip_address);
CREATE INDEX idx_network_devices_type ON network_devices(device_type);
CREATE INDEX idx_network_devices_status ON network_devices(status);

CREATE TABLE network_events (
  id SERIAL PRIMARY KEY,
  device_id INTEGER REFERENCES network_devices(id),
  event_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  source_ip VARCHAR(45),
  destination_ip VARCHAR(45),
  port INTEGER,
  protocol VARCHAR(20),
  description TEXT,
  bandwidth_used BIGINT,
  packet_count INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_network_severity CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info'))
);

CREATE INDEX idx_network_events_device ON network_events(device_id);
CREATE INDEX idx_network_events_type ON network_events(event_type);
CREATE INDEX idx_network_events_severity ON network_events(severity);
CREATE INDEX idx_network_events_created ON network_events(created_at DESC);

-- =====================================================
-- ASSET MANAGEMENT
-- =====================================================

CREATE TABLE assets (
  id SERIAL PRIMARY KEY,
  asset_name VARCHAR(255) NOT NULL,
  asset_type VARCHAR(100) NOT NULL,
  asset_tag VARCHAR(100) UNIQUE,
  serial_number VARCHAR(255),
  location VARCHAR(255),
  department VARCHAR(100),
  assigned_to VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  purchase_date DATE,
  warranty_expiry DATE,
  last_maintenance DATE,
  value DECIMAL(12,2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_asset_status CHECK (status IN ('active', 'inactive', 'maintenance', 'retired', 'disposed'))
);

CREATE INDEX idx_assets_type ON assets(asset_type);
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_assets_tag ON assets(asset_tag);
CREATE INDEX idx_assets_department ON assets(department);

CREATE TABLE asset_maintenance (
  id SERIAL PRIMARY KEY,
  asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  maintenance_type VARCHAR(100) NOT NULL,
  description TEXT,
  performed_by VARCHAR(255),
  cost DECIMAL(10,2),
  scheduled_date DATE,
  completed_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_maintenance_status CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled'))
);

CREATE INDEX idx_asset_maintenance_asset ON asset_maintenance(asset_id);
CREATE INDEX idx_asset_maintenance_status ON asset_maintenance(status);
CREATE INDEX idx_asset_maintenance_scheduled ON asset_maintenance(scheduled_date);

-- =====================================================
-- DATA LOSS PREVENTION (DLP)
-- =====================================================

CREATE TABLE dlp_policies (
  id SERIAL PRIMARY KEY,
  policy_name VARCHAR(255) NOT NULL,
  description TEXT,
  data_type VARCHAR(100) NOT NULL,
  pattern TEXT,
  action VARCHAR(50) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  notification_email VARCHAR(255),
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_dlp_action CHECK (action IN ('block', 'alert', 'quarantine', 'encrypt')),
  CONSTRAINT check_dlp_severity CHECK (severity IN ('critical', 'high', 'medium', 'low'))
);

CREATE INDEX idx_dlp_policies_type ON dlp_policies(data_type);
CREATE INDEX idx_dlp_policies_enabled ON dlp_policies(enabled);
CREATE INDEX idx_dlp_policies_severity ON dlp_policies(severity);

CREATE TABLE dlp_violations (
  id SERIAL PRIMARY KEY,
  policy_id INTEGER REFERENCES dlp_policies(id),
  user_id INTEGER REFERENCES users(id),
  file_name VARCHAR(255),
  file_path TEXT,
  file_size BIGINT,
  action_taken VARCHAR(50),
  severity VARCHAR(20) NOT NULL,
  matched_patterns TEXT[],
  destination VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'detected',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_violation_severity CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  CONSTRAINT check_violation_status CHECK (status IN ('detected', 'reviewed', 'resolved', 'false_positive'))
);

CREATE INDEX idx_dlp_violations_policy ON dlp_violations(policy_id);
CREATE INDEX idx_dlp_violations_user ON dlp_violations(user_id);
CREATE INDEX idx_dlp_violations_severity ON dlp_violations(severity);
CREATE INDEX idx_dlp_violations_status ON dlp_violations(status);
CREATE INDEX idx_dlp_violations_created ON dlp_violations(created_at DESC);

-- =====================================================
-- FIREWALL & SECURITY RULES
-- =====================================================

CREATE TABLE firewall_rules (
  id SERIAL PRIMARY KEY,
  rule_name VARCHAR(255) NOT NULL,
  rule_type VARCHAR(50) NOT NULL,
  source_ip VARCHAR(45),
  destination_ip VARCHAR(45),
  port INTEGER,
  protocol VARCHAR(20),
  action VARCHAR(20) NOT NULL,
  priority INTEGER NOT NULL DEFAULT 100,
  enabled BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_firewall_action CHECK (action IN ('allow', 'deny', 'log')),
  CONSTRAINT check_firewall_type CHECK (rule_type IN ('inbound', 'outbound', 'internal'))
);

CREATE INDEX idx_firewall_rules_type ON firewall_rules(rule_type);
CREATE INDEX idx_firewall_rules_enabled ON firewall_rules(enabled);
CREATE INDEX idx_firewall_rules_priority ON firewall_rules(priority);

-- =====================================================
-- AUDIT LOGS
-- =====================================================

CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action_type VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id VARCHAR(255),
  description TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  status VARCHAR(20) NOT NULL,
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_audit_status CHECK (status IN ('success', 'failure', 'warning'))
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action_type);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_status ON audit_logs(status);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- =====================================================
-- SYSTEM SETTINGS
-- =====================================================

CREATE TABLE system_settings (
  id SERIAL PRIMARY KEY,
  settings_json TEXT NOT NULL DEFAULT '{}',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_by INTEGER REFERENCES users(id)
);



