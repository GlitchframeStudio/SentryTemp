-- Seed data for audit_logs table
-- This provides sample audit log entries for testing and demonstration

-- Recent login attempts (success and failures)
INSERT INTO audit_logs (user_email, action, result, ip_address, user_agent, created_at) VALUES
('admin@SentryTemp.studio', 'login', 'Success', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', NOW() - INTERVAL '5 minutes'),
('user@SentryTemp.studio', 'login', 'Success', '192.168.1.105', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', NOW() - INTERVAL '15 minutes'),
('john.doe@company.com', 'login', 'Failed', '192.168.1.200', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', NOW() - INTERVAL '30 minutes'),
('admin@SentryTemp.studio', 'login', 'Failed', '10.0.0.50', 'Mozilla/5.0 (Linux; Android 10)', NOW() - INTERVAL '1 hour'),
('user@SentryTemp.studio', 'login', 'Success', '192.168.1.105', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', NOW() - INTERVAL '2 hours');

-- User management actions
INSERT INTO audit_logs (user_id, user_email, action, resource_type, resource_id, result, ip_address, metadata, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'user_created', 'user', '3', 'Success', '192.168.1.100', '{"new_user":"jane.smith@company.com","role":"user"}', NOW() - INTERVAL '3 hours'),
(1, 'admin@SentryTemp.studio', 'user_updated', 'user', '2', 'Success', '192.168.1.100', '{"updated_fields":["role","permissions"]}', NOW() - INTERVAL '4 hours'),
(1, 'admin@SentryTemp.studio', 'password_reset', 'user', '2', 'Success', '192.168.1.100', '{"target_user":"user@SentryTemp.studio"}', NOW() - INTERVAL '5 hours');

-- Security event actions
INSERT INTO audit_logs (user_id, user_email, action, resource_type, resource_id, result, ip_address, metadata, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'threat_resolved', 'security_event', '1', 'Success', '192.168.1.100', '{"threat_type":"port_scan","severity":"high"}', NOW() - INTERVAL '6 hours'),
(1, 'admin@SentryTemp.studio', 'threat_investigated', 'security_event', '2', 'Success', '192.168.1.105', '{"threat_type":"malware","action":"quarantine"}', NOW() - INTERVAL '7 hours'),
(1, 'admin@SentryTemp.studio', 'breach_contained', 'data_breach', '1', 'Success', '192.168.1.100', '{"breach_type":"unauthorized_access","systems_affected":3}', NOW() - INTERVAL '8 hours');

-- Network device actions
INSERT INTO audit_logs (user_id, user_email, action, resource_type, resource_id, result, ip_address, metadata, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'device_blocked', 'network_device', '5', 'Success', '192.168.1.100', '{"device_ip":"192.168.1.200","reason":"suspicious_activity"}', NOW() - INTERVAL '9 hours'),
(1, 'admin@SentryTemp.studio', 'device_isolated', 'network_device', '10', 'Success', '192.168.1.100', '{"device_ip":"192.168.1.240","reason":"malware_detected"}', NOW() - INTERVAL '10 hours'),
(1, 'admin@SentryTemp.studio', 'device_added', 'network_device', '11', 'Success', '192.168.1.105', '{"device_name":"New Laptop","device_type":"laptop"}', NOW() - INTERVAL '11 hours');

-- DLP policy actions
INSERT INTO audit_logs (user_id, user_email, action, resource_type, resource_id, result, ip_address, metadata, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'policy_created', 'dlp_policy', '1', 'Success', '192.168.1.100', '{"policy_name":"Financial Data Protection","sensitivity":"Critical"}', NOW() - INTERVAL '12 hours'),
(1, 'admin@SentryTemp.studio', 'policy_updated', 'dlp_policy', '2', 'Success', '192.168.1.100', '{"changes":["file_patterns","actions"]}', NOW() - INTERVAL '13 hours'),
(1, 'admin@SentryTemp.studio', 'violation_blocked', 'dlp_violation', '1', 'Success', '192.168.1.100', '{"file":"financial_report.xlsx","user":"john.doe@company.com"}', NOW() - INTERVAL '14 hours');

-- System configuration changes
INSERT INTO audit_logs (user_id, user_email, action, resource_type, resource_id, result, ip_address, metadata, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'settings_updated', 'system', 'config', 'Success', '192.168.1.100', '{"section":"security","changes":["session_timeout","mfa_required"]}', NOW() - INTERVAL '15 hours'),
(1, 'admin@SentryTemp.studio', 'firewall_rule_added', 'firewall', 'rule_1', 'Success', '192.168.1.100', '{"rule_name":"Block Malicious IP Range","rule_type":"block"}', NOW() - INTERVAL '16 hours');

-- Failed actions for testing
INSERT INTO audit_logs (user_email, action, resource_type, result, ip_address, metadata, created_at) VALUES
('unknown@external.com', 'login', NULL, 'Failed', '203.0.113.45', '{"reason":"invalid_credentials","attempts":3}', NOW() - INTERVAL '17 hours'),
('admin@SentryTemp.studio', 'user_deleted', 'user', 'Failed', '192.168.1.100', '{"reason":"user_has_active_sessions","target_user":"active.user@company.com"}', NOW() - INTERVAL '18 hours'),
('user@SentryTemp.studio', 'policy_updated', 'dlp_policy', 'Failed', '192.168.1.105', '{"reason":"insufficient_permissions"}', NOW() - INTERVAL '19 hours');

-- Bulk monitoring activities
INSERT INTO audit_logs (user_id, user_email, action, result, ip_address, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'dashboard_viewed', 'Success', '192.168.1.105', NOW() - INTERVAL '20 minutes'),
(1, 'admin@SentryTemp.studio', 'report_generated', 'Success', '192.168.1.100', NOW() - INTERVAL '25 minutes'),
(1, 'admin@SentryTemp.studio', 'threat_queue_viewed', 'Success', '192.168.1.105', NOW() - INTERVAL '35 minutes'),
(1, 'admin@SentryTemp.studio', 'network_scan_initiated', 'Success', '192.168.1.100', NOW() - INTERVAL '45 minutes'),
(1, 'admin@SentryTemp.studio', 'security_logs_exported', 'Success', '192.168.1.105', NOW() - INTERVAL '55 minutes');

-- Additional recent activity
INSERT INTO audit_logs (user_id, user_email, action, resource_type, result, ip_address, created_at) VALUES
(1, 'admin@SentryTemp.studio', 'backup_initiated', 'system', 'Success', '192.168.1.100', NOW() - INTERVAL '1 hour 10 minutes'),
(1, 'admin@SentryTemp.studio', 'alert_acknowledged', 'security_event', 'Success', '192.168.1.105', NOW() - INTERVAL '1 hour 20 minutes'),
(1, 'admin@SentryTemp.studio', 'system_health_checked', 'system', 'Success', '192.168.1.100', NOW() - INTERVAL '1 hour 30 minutes');



