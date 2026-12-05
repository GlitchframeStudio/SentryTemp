-- SentryTemp Enterprise Database Initialization Script
-- This script creates all necessary tables and initial data for the application

-- Drop existing tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS threat_responses;
DROP TABLE IF EXISTS vulnerability_scans;
DROP TABLE IF EXISTS security_events;
DROP TABLE IF EXISTS data_breaches;
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS system_settings;

-- Create Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'analyst', 'user')),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create User Roles table (for more granular permissions)
CREATE TABLE user_roles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role_name VARCHAR(50) NOT NULL,
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create User Sessions table
CREATE TABLE user_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT true,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Data Breaches table
CREATE TABLE data_breaches (
    id SERIAL PRIMARY KEY,
    organization VARCHAR(100) NOT NULL,
    breach_date DATE,
    reported_date DATE DEFAULT CURRENT_DATE,
    affected_records INTEGER,
    data_types TEXT[], -- Array of data types (email, password, etc.)
    severity VARCHAR(20) DEFAULT 'Medium' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Resolved', 'Investigating')),
    description TEXT,
    source VARCHAR(100), -- Where the breach was discovered
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Security Events table
CREATE TABLE security_events (
    id SERIAL PRIMARY KEY,
    event_type VARCHAR(50) NOT NULL, -- 'threat_detected', 'login_attempt', 'data_access', etc.
    severity VARCHAR(20) DEFAULT 'Medium' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    source_ip INET,
    target_ip INET,
    user_id INTEGER REFERENCES users(id),
    description TEXT,
    details JSON, -- Additional event-specific data
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Investigating', 'Resolved', 'False_Positive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    resolved_by INTEGER REFERENCES users(id)
);

-- Create Vulnerability Scans table
CREATE TABLE vulnerability_scans (
    id SERIAL PRIMARY KEY,
    scan_name VARCHAR(100) NOT NULL,
    target_system VARCHAR(100) NOT NULL,
    scan_type VARCHAR(50) NOT NULL, -- 'network', 'web_app', 'database', etc.
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    status VARCHAR(20) DEFAULT 'Running' CHECK (status IN ('Pending', 'Running', 'Completed', 'Failed', 'Cancelled')),
    vulnerabilities_found INTEGER DEFAULT 0,
    critical_count INTEGER DEFAULT 0,
    high_count INTEGER DEFAULT 0,
    medium_count INTEGER DEFAULT 0,
    low_count INTEGER DEFAULT 0,
    scan_results JSON, -- Detailed scan results
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Create Threat Responses table
CREATE TABLE threat_responses (
    id SERIAL PRIMARY KEY,
    security_event_id INTEGER REFERENCES security_events(id),
    response_type VARCHAR(50) NOT NULL, -- 'block', 'quarantine', 'alert', 'ignore'
    action_taken TEXT,
    automated BOOLEAN DEFAULT false,
    response_time INTERVAL, -- Time taken to respond
    effectiveness VARCHAR(20) CHECK (effectiveness IN ('Successful', 'Partial', 'Failed')),
    notes TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    type VARCHAR(50) NOT NULL, -- 'threat_alert', 'system_update', 'breach_report', etc.
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'Info' CHECK (severity IN ('Info', 'Warning', 'Critical')),
    is_read BOOLEAN DEFAULT false,
    action_url VARCHAR(255), -- Link to related page/action
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP
);

-- Create Activity Logs table
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50), -- 'user', 'breach', 'scan', etc.
    resource_id INTEGER,
    details JSON,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create System Settings table
CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(20) DEFAULT 'string' CHECK (setting_type IN ('string', 'number', 'boolean', 'json')),
    description TEXT,
    is_public BOOLEAN DEFAULT false, -- Whether setting can be read by non-admin users
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_security_events_type ON security_events(event_type);
CREATE INDEX idx_security_events_severity ON security_events(severity);
CREATE INDEX idx_security_events_created_at ON security_events(created_at);
CREATE INDEX idx_data_breaches_severity ON data_breaches(severity);
CREATE INDEX idx_data_breaches_status ON data_breaches(status);
CREATE INDEX idx_data_breaches_reported_date ON data_breaches(reported_date);
CREATE INDEX idx_vulnerability_scans_status ON vulnerability_scans(status);
CREATE INDEX idx_vulnerability_scans_created_at ON vulnerability_scans(created_at);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, is_public) VALUES
('app_name', 'SentryTemp Enterprise', 'string', 'Application name', true),
('app_version', '1.0.0', 'string', 'Current application version', true),
('max_login_attempts', '5', 'number', 'Maximum login attempts before lockout', false),
('session_timeout', '3600', 'number', 'Session timeout in seconds', false),
('threat_monitoring_enabled', 'true', 'boolean', 'Enable real-time threat monitoring', false),
('auto_scan_interval', '24', 'number', 'Automatic vulnerability scan interval in hours', false),
('notification_retention_days', '30', 'number', 'Days to keep notifications', false),
('log_retention_days', '90', 'number', 'Days to keep activity logs', false);

-- Insert default admin user (password: admin123 - should be changed in production)
INSERT INTO users (username, email, password_hash, first_name, last_name, role) VALUES
('admin', 'admin@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'System', 'Administrator', 'admin');

-- Insert sample data breaches for testing
INSERT INTO data_breaches (organization, breach_date, affected_records, data_types, severity, status, description, source) VALUES
('TechCorp Inc.', '2024-09-15', 50000, ARRAY['email', 'password', 'personal_info'], 'High', 'Investigating', 'Database breach exposing user credentials', 'Internal Security Scan'),
('DataSystems Ltd.', '2024-09-10', 25000, ARRAY['email', 'phone'], 'Medium', 'Resolved', 'Email database compromise', 'External Report'),
('SecureBank', '2024-09-05', 100000, ARRAY['account_numbers', 'personal_info'], 'Critical', 'Active', 'Banking data exposure', 'Security Researcher'),
('HealthcarePlus', '2024-08-30', 75000, ARRAY['medical_records', 'ssn'], 'Critical', 'Resolved', 'Medical records breach', 'Internal Audit'),
('RetailGiant', '2024-08-25', 200000, ARRAY['credit_card', 'personal_info'], 'High', 'Investigating', 'Payment system compromise', 'Payment Processor Alert');

-- Insert sample security events
INSERT INTO security_events (event_type, severity, source_ip, description, status) VALUES
('threat_detected', 'High', '192.168.1.100', 'Malware signature detected in network traffic', 'Active'),
('login_attempt', 'Medium', '10.0.0.50', 'Multiple failed login attempts detected', 'Investigating'),
('data_access', 'Low', '192.168.1.200', 'Unusual database access pattern', 'Resolved'),
('network_intrusion', 'Critical', '203.0.113.10', 'Suspected intrusion attempt from external IP', 'Active'),
('phishing_detected', 'High', '192.168.1.150', 'Phishing email intercepted', 'Resolved');

-- Insert sample vulnerability scans
INSERT INTO vulnerability_scans (scan_name, target_system, scan_type, status, vulnerabilities_found, critical_count, high_count, medium_count, low_count, created_by) VALUES
('Weekly Network Scan', 'Corporate Network', 'network', 'Completed', 15, 2, 5, 6, 2, 1),
('Web Application Audit', 'Main Website', 'web_app', 'Completed', 8, 1, 2, 3, 2, 1),
('Database Security Check', 'Primary Database', 'database', 'Running', 0, 0, 0, 0, 0, 1),
('Infrastructure Review', 'Cloud Environment', 'infrastructure', 'Completed', 12, 0, 3, 7, 2, 1);

-- Insert sample notifications for admin user
INSERT INTO notifications (user_id, type, title, message, severity) VALUES
(1, 'threat_alert', 'Critical Threat Detected', 'A critical security threat has been detected on the network. Immediate attention required.', 'Critical'),
(1, 'system_update', 'System Update Available', 'A new security update is available for the SentryTemp system.', 'Info'),
(1, 'breach_report', 'New Data Breach Reported', 'A new data breach has been added to the database for monitoring.', 'Warning'),
(1, 'scan_complete', 'Vulnerability Scan Complete', 'The weekly network vulnerability scan has completed successfully.', 'Info');

-- Insert sample activity logs
INSERT INTO activity_logs (user_id, action, resource_type, resource_id, details, ip_address) VALUES
(1, 'user_login', 'user', 1, '{"method": "username_password"}', '192.168.1.10'),
(1, 'breach_created', 'breach', 1, '{"organization": "TechCorp Inc."}', '192.168.1.10'),
(1, 'scan_initiated', 'scan', 1, '{"scan_type": "network"}', '192.168.1.10'),
(1, 'settings_updated', 'settings', NULL, '{"setting": "threat_monitoring_enabled"}', '192.168.1.10');

-- Create views for commonly used queries
CREATE VIEW active_threats AS
SELECT 
    se.id,
    se.event_type,
    se.severity,
    se.source_ip,
    se.description,
    se.created_at,
    u.username as resolved_by_user
FROM security_events se
LEFT JOIN users u ON se.resolved_by = u.id
WHERE se.status = 'Active'
ORDER BY se.created_at DESC;

CREATE VIEW recent_breaches AS
SELECT 
    id,
    organization,
    breach_date,
    affected_records,
    severity,
    status,
    description
FROM data_breaches
WHERE reported_date >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY reported_date DESC;

CREATE VIEW user_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM security_events WHERE status = 'Active') as active_threats,
    (SELECT COUNT(*) FROM data_breaches WHERE status = 'Active') as active_breaches,
    (SELECT COUNT(*) FROM vulnerability_scans WHERE status = 'Running') as running_scans,
    (SELECT COUNT(*) FROM notifications WHERE is_read = false) as unread_notifications;

-- Create functions for common operations
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update the updated_at column
CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_data_breaches_modtime BEFORE UPDATE ON data_breaches
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_system_settings_modtime BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- Grant permissions (adjust as needed for your security requirements)
-- Note: In production, create specific roles with limited permissions
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO SentryTemp_app;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO SentryTemp_app;

COMMIT;



