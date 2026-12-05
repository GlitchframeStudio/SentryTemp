-- SentryTemp Enterprise Database Schema
-- PostgreSQL 14+
-- Date: October 2, 2025

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- USERS & AUTHENTICATION
-- =============================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'analyst', 'user', 'guest')),
    two_factor_enabled BOOLEAN DEFAULT false,
    two_factor_secret VARCHAR(255),
    last_login TIMESTAMP WITH TIME ZONE,
    login_attempts INTEGER DEFAULT 0,
    account_locked_until TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- SECURITY EVENTS & THREATS
-- =============================================

CREATE TABLE security_events (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    source_ip INET,
    source_port INTEGER,
    destination_ip INET,
    destination_port INTEGER,
    protocol VARCHAR(50),
    description TEXT,
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Investigating', 'Resolved', 'False_Positive')),
    resolved_by INTEGER REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    blocked BOOLEAN DEFAULT false,
    isolated BOOLEAN DEFAULT false,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE threat_intelligence (
    id SERIAL PRIMARY KEY,
    threat_type VARCHAR(100) NOT NULL,
    indicator VARCHAR(255) NOT NULL,
    indicator_type VARCHAR(50) CHECK (indicator_type IN ('IP', 'Domain', 'Hash', 'URL', 'Email')),
    confidence_score INTEGER CHECK (confidence_score BETWEEN 0 AND 100),
    severity VARCHAR(20) CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    description TEXT,
    source VARCHAR(100),
    first_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- DATA BREACHES
-- =============================================

CREATE TABLE data_breaches (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    breach_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    source VARCHAR(255),
    affected_records INTEGER DEFAULT 0,
    data_types TEXT[],
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Investigating', 'Contained', 'Resolved')),
    description TEXT,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    contained_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by INTEGER REFERENCES users(id),
    impact_assessment TEXT,
    remediation_steps TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- NETWORK MONITORING
-- =============================================

CREATE TABLE network_devices (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    name VARCHAR(255) NOT NULL,
    ip_address INET UNIQUE NOT NULL,
    mac_address MACADDR,
    device_type VARCHAR(50) CHECK (device_type IN ('desktop', 'laptop', 'server', 'mobile', 'iot', 'unknown')),
    operating_system VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'idle', 'offline', 'blocked', 'isolated')),
    risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    owner VARCHAR(255),
    location VARCHAR(255),
    is_trusted BOOLEAN DEFAULT false,
    blocked BOOLEAN DEFAULT false,
    isolated BOOLEAN DEFAULT false,
    first_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE network_events (
    id SERIAL PRIMARY KEY,
    device_id INTEGER REFERENCES network_devices(id),
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('info', 'warning', 'alert', 'critical')),
    description TEXT,
    source_ip INET,
    destination_ip INET,
    protocol VARCHAR(50),
    port INTEGER,
    bytes_transferred BIGINT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE firewall_rules (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    name VARCHAR(255) NOT NULL,
    rule_type VARCHAR(50) CHECK (rule_type IN ('allow', 'block', 'monitor')),
    priority INTEGER DEFAULT 100,
    source_ip CIDR,
    destination_ip CIDR,
    source_port INTEGER,
    destination_port INTEGER,
    protocol VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'testing')),
    blocked_count INTEGER DEFAULT 0,
    allowed_count INTEGER DEFAULT 0,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- DATA LOSS PREVENTION (DLP)
-- =============================================

CREATE TABLE dlp_policies (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    policy_type VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'testing')),
    sensitivity_level VARCHAR(50) CHECK (sensitivity_level IN ('Low', 'Medium', 'High', 'Critical')),
    file_patterns TEXT[],
    content_patterns TEXT[],
    actions VARCHAR(50)[] DEFAULT ARRAY['log', 'block'],
    monitored_files_count INTEGER DEFAULT 0,
    violations_count INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE dlp_violations (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    policy_id INTEGER REFERENCES dlp_policies(id),
    violation_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    file_name VARCHAR(500),
    file_path TEXT,
    file_size BIGINT,
    user_id INTEGER REFERENCES users(id),
    user_email VARCHAR(255),
    action_taken VARCHAR(50) CHECK (action_taken IN ('Logged', 'Blocked', 'Quarantined', 'Encrypted')),
    description TEXT,
    matched_patterns TEXT[],
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE data_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category_type VARCHAR(100),
    sensitivity_level VARCHAR(50) CHECK (sensitivity_level IN ('Low', 'Medium', 'High', 'Critical')),
    files_count INTEGER DEFAULT 0,
    risk_score INTEGER CHECK (risk_score BETWEEN 0 AND 100),
    description TEXT,
    patterns TEXT[],
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- ASSET MANAGEMENT
-- =============================================

CREATE TABLE assets (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    asset_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(500) NOT NULL,
    asset_type VARCHAR(100) CHECK (asset_type IN ('Database', 'Document', 'Configuration', 'Report', 'Image', 'Video', 'Other')),
    classification VARCHAR(50) CHECK (classification IN ('Public', 'Internal', 'Confidential', 'Secret', 'Top Secret')),
    file_path TEXT,
    file_size BIGINT,
    file_hash VARCHAR(128),
    encrypted BOOLEAN DEFAULT false,
    encryption_method VARCHAR(100),
    access_level VARCHAR(100),
    owner_id INTEGER REFERENCES users(id),
    owner_name VARCHAR(255),
    department VARCHAR(100),
    last_accessed TIMESTAMP WITH TIME ZONE,
    access_count INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted', 'quarantined')),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE asset_access_logs (
    id SERIAL PRIMARY KEY,
    asset_id INTEGER REFERENCES assets(id),
    user_id INTEGER REFERENCES users(id),
    user_email VARCHAR(255),
    action VARCHAR(50) CHECK (action IN ('View', 'Download', 'Edit', 'Delete', 'Share', 'Upload')),
    ip_address INET,
    location VARCHAR(255),
    status VARCHAR(20) CHECK (status IN ('Success', 'Denied', 'Failed', 'Pending')),
    reason TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE software_licenses (
    id SERIAL PRIMARY KEY,
    software_name VARCHAR(255) NOT NULL,
    version VARCHAR(100),
    license_key VARCHAR(500),
    license_type VARCHAR(100),
    total_licenses INTEGER,
    used_licenses INTEGER DEFAULT 0,
    available_licenses INTEGER GENERATED ALWAYS AS (total_licenses - used_licenses) STORED,
    purchase_date DATE,
    expiration_date DATE,
    vendor VARCHAR(255),
    cost DECIMAL(10, 2),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'suspended')),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- DATA SURVEILLANCE
-- =============================================

CREATE TABLE surveillance_activities (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    user_email VARCHAR(255),
    activity_type VARCHAR(100),
    action VARCHAR(100),
    file_name VARCHAR(500),
    file_path TEXT,
    file_size VARCHAR(50),
    location VARCHAR(255),
    ip_address INET,
    risk_level VARCHAR(20) CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE surveillance_anomalies (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    anomaly_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    user_id INTEGER REFERENCES users(id),
    user_email VARCHAR(255),
    description TEXT,
    details TEXT,
    indicators TEXT[],
    risk_score INTEGER CHECK (risk_score BETWEEN 0 AND 100),
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Investigating', 'Resolved', 'False_Positive')),
    investigated_by INTEGER REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE watched_directories (
    id SERIAL PRIMARY KEY,
    directory_path TEXT NOT NULL UNIQUE,
    sensitivity_level VARCHAR(50) CHECK (sensitivity_level IN ('Low', 'Medium', 'High', 'Critical')),
    files_count INTEGER DEFAULT 0,
    watchers_count INTEGER DEFAULT 0,
    last_scan TIMESTAMP WITH TIME ZONE,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- SECURITY LOGS
-- =============================================

CREATE TABLE security_logs (
    id SERIAL PRIMARY KEY,
    log_type VARCHAR(50) CHECK (log_type IN ('security', 'system', 'audit', 'access')),
    severity VARCHAR(20) CHECK (severity IN ('Info', 'Warning', 'Critical')),
    source VARCHAR(255),
    event_name VARCHAR(255),
    description TEXT,
    user_id INTEGER REFERENCES users(id),
    user_email VARCHAR(255),
    ip_address INET,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    user_email VARCHAR(255),
    action VARCHAR(255) NOT NULL,
    resource_type VARCHAR(100),
    resource_id VARCHAR(100),
    result VARCHAR(20) CHECK (result IN ('Success', 'Failed', 'Pending')),
    ip_address INET,
    user_agent TEXT,
    changes JSONB,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- SYSTEM CONFIGURATION
-- =============================================

CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(50) CHECK (setting_type IN ('string', 'number', 'boolean', 'json')),
    category VARCHAR(100),
    description TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    last_modified_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notification_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) UNIQUE,
    email_enabled BOOLEAN DEFAULT true,
    push_enabled BOOLEAN DEFAULT true,
    sms_enabled BOOLEAN DEFAULT false,
    desktop_enabled BOOLEAN DEFAULT true,
    severity_threshold VARCHAR(20) CHECK (severity_threshold IN ('Low', 'Medium', 'High', 'Critical')),
    notification_types TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Security events indexes
CREATE INDEX idx_security_events_severity ON security_events(severity);
CREATE INDEX idx_security_events_status ON security_events(status);
CREATE INDEX idx_security_events_created_at ON security_events(created_at);
CREATE INDEX idx_security_events_source_ip ON security_events(source_ip);

-- Network devices indexes
CREATE INDEX idx_network_devices_ip ON network_devices(ip_address);
CREATE INDEX idx_network_devices_status ON network_devices(status);
CREATE INDEX idx_network_devices_risk_level ON network_devices(risk_level);

-- DLP indexes
CREATE INDEX idx_dlp_violations_policy_id ON dlp_violations(policy_id);
CREATE INDEX idx_dlp_violations_severity ON dlp_violations(severity);
CREATE INDEX idx_dlp_violations_created_at ON dlp_violations(created_at);

-- Assets indexes
CREATE INDEX idx_assets_classification ON assets(classification);
CREATE INDEX idx_assets_owner_id ON assets(owner_id);
CREATE INDEX idx_assets_created_at ON assets(created_at);

-- Logs indexes
CREATE INDEX idx_security_logs_created_at ON security_logs(created_at);
CREATE INDEX idx_security_logs_severity ON security_logs(severity);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- =============================================
-- TRIGGERS FOR UPDATED_AT
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_security_events_updated_at BEFORE UPDATE ON security_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_breaches_updated_at BEFORE UPDATE ON data_breaches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_network_devices_updated_at BEFORE UPDATE ON network_devices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dlp_policies_updated_at BEFORE UPDATE ON dlp_policies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- VIEWS FOR COMMON QUERIES
-- =============================================

-- Active threats view
CREATE VIEW active_threats AS
SELECT 
    id, uuid, event_type, severity, source_ip, 
    description, status, created_at
FROM security_events
WHERE status = 'Active' AND severity IN ('High', 'Critical')
ORDER BY created_at DESC;

-- Recent violations view
CREATE VIEW recent_dlp_violations AS
SELECT 
    v.id, v.severity, v.file_name, v.user_email,
    v.action_taken, v.created_at, p.name as policy_name
FROM dlp_violations v
LEFT JOIN dlp_policies p ON v.policy_id = p.id
ORDER BY v.created_at DESC
LIMIT 100;

-- System health metrics view
CREATE VIEW system_health_metrics AS
SELECT 
    (SELECT COUNT(*) FROM security_events WHERE status = 'Active') as active_threats,
    (SELECT COUNT(*) FROM security_events WHERE severity = 'Critical' AND status = 'Active') as critical_alerts,
    (SELECT COUNT(*) FROM data_breaches WHERE status = 'Active') as active_breaches,
    (SELECT COUNT(*) FROM network_devices WHERE status = 'active') as active_devices,
    (SELECT COUNT(*) FROM assets WHERE status = 'active') as total_assets;




