-- Seed data for system_settings table
-- Default system configuration settings

INSERT INTO system_settings (setting_key, setting_value, setting_type, description) VALUES
-- Security Settings
('session_timeout', '3600', 'number', 'Session timeout in seconds (default: 1 hour)'),
('max_login_attempts', '5', 'number', 'Maximum failed login attempts before account lockout'),
('password_min_length', '8', 'number', 'Minimum password length requirement'),
('require_mfa', 'false', 'boolean', 'Require multi-factor authentication for all users'),
('password_expiry_days', '90', 'number', 'Number of days before password expires'),

-- Monitoring Settings
('alert_email', 'admin@SentryTemp.studio', 'string', 'Email address for system alerts'),
('scan_interval', '300', 'number', 'Network scan interval in seconds (default: 5 minutes)'),
('log_retention_days', '90', 'number', 'Number of days to retain security logs'),
('threat_notification', 'true', 'boolean', 'Send notifications for detected threats'),

-- System Settings
('company_name', 'SentryTemp Enterprise', 'string', 'Company or organization name'),
('timezone', 'UTC', 'string', 'System timezone'),
('date_format', 'YYYY-MM-DD', 'string', 'Date format for display'),
('enable_audit_log', 'true', 'boolean', 'Enable comprehensive audit logging'),

-- Network Settings
('auto_block_threats', 'true', 'boolean', 'Automatically block detected threats'),
('quarantine_suspicious', 'true', 'boolean', 'Quarantine suspicious devices automatically'),
('network_scan_depth', 'full', 'string', 'Network scanning depth (quick/full/deep)'),

-- DLP Settings
('dlp_enabled', 'true', 'boolean', 'Enable Data Loss Prevention monitoring'),
('dlp_block_enabled', 'true', 'boolean', 'Enable automatic blocking of DLP violations'),
('dlp_scan_archives', 'true', 'boolean', 'Scan compressed files and archives')
ON CONFLICT (setting_key) DO NOTHING;




