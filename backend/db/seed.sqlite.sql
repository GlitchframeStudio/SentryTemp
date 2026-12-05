-- =====================================================
-- SentryTemp - SQLite Seed Data
-- Realistic mock data for all tables to populate views
-- =====================================================

-- Clean existing data from all tables
DELETE FROM user_sessions;
DELETE FROM surveillance_logs;
DELETE FROM system_metrics;
DELETE FROM security_events;
DELETE FROM data_breaches;
DELETE FROM dlp_violations;
DELETE FROM dlp_policies;
DELETE FROM audit_logs;
DELETE FROM asset_maintenance;
DELETE FROM assets;
DELETE FROM firewall_rules;
DELETE FROM system_settings;
DELETE FROM customers;
DELETE FROM threat_intelligence;
DELETE FROM ai_predictions;
DELETE FROM network_events;
DELETE FROM network_devices;
DELETE FROM users;

-- Reset SQLite autoincrement sequences
DELETE FROM sqlite_sequence;

-- =====================================================
-- USERS (Password: password123)
-- =====================================================
INSERT INTO users (id, username, email, password_hash, full_name, role, department, status, last_login, created_at) VALUES
(1, 'admin', 'admin@sentrytemp.studio', '$2a$12$/UXuRdRKArUbXsVsJW5l9.3txsy82yyisur8E1EYWEdd9lIyAOG5q', 'System Administrator', 'admin', 'IT Security', 'active', datetime('now', '-2 hours'), datetime('now', '-180 days')),
(2, 'sarah.smith', 'sarah.smith@sentrytemp.studio', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Sarah Smith', 'analyst', 'Security Operations', 'active', datetime('now', '-3 hours'), datetime('now', '-120 days')),
(3, 'mike.johnson', 'mike.johnson@sentrytemp.studio', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Mike Johnson', 'analyst', 'Network Security', 'active', datetime('now', '-5 hours'), datetime('now', '-90 days')),
(4, 'jane.wilson', 'jane.wilson@sentrytemp.studio', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Jane Wilson', 'auditor', 'Compliance', 'active', datetime('now', '-6 hours'), datetime('now', '-100 days')),
(5, 'alex.martinez', 'alex.martinez@sentrytemp.studio', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Alex Martinez', 'user', 'Engineering', 'active', datetime('now', '-1 day'), datetime('now', '-60 days')),
(6, 'lisa.brown', 'lisa.brown@sentrytemp.studio', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Lisa Brown', 'user', 'Finance', 'active', datetime('now', '-2 days'), datetime('now', '-45 days'));

-- =====================================================
-- NETWORK DEVICES
-- =====================================================
INSERT INTO network_devices (id, name, hostname, ip_address, mac_address, device_type, status, risk_level, owner, location, blocked, isolated, last_seen, created_at) VALUES
(1, 'Core Router 01', 'CORE-ROUTER-01', '10.0.0.1', '00:1A:2B:3C:4D:01', 'router', 'active', 'low', 'Infrastructure Team', 'Data Center - Rack A1', 0, 0, datetime('now', '-2 minutes'), datetime('now', '-360 days')),
(2, 'Core Switch 01', 'CORE-SWITCH-01', '10.0.0.2', '00:1A:2B:3C:4D:02', 'switch', 'active', 'low', 'Infrastructure Team', 'Data Center - Rack A2', 0, 0, datetime('now', '-3 minutes'), datetime('now', '-360 days')),
(3, 'Database Server 01', 'DB-SERVER-01', '10.0.0.50', '00:1A:2B:3C:4D:50', 'server', 'active', 'medium', 'Database Team', 'Data Center - Rack B3', 0, 0, datetime('now', '-1 minute'), datetime('now', '-200 days')),
(4, 'HR Workstation 12', 'HR-WORKSTATION-12', '192.168.1.105', '00:1B:44:11:3A:B7', 'workstation', 'active', 'high', 'Alex Martinez', 'HR Department', 0, 0, datetime('now', '-5 minutes'), datetime('now', '-90 days')),
(5, 'Shared Printer 02', 'PRINTER-02', '192.168.1.200', '00:1B:44:11:3A:C8', 'printer', 'active', 'low', 'Office Admin', 'HR Office', 0, 0, datetime('now', '-12 hours'), datetime('now', '-120 days')),
(6, 'Guest WiFi Client', 'GUEST-PHONE-88', '172.16.0.88', '00:1B:44:11:3A:D9', 'workstation', 'quarantined', 'critical', 'Guest User', 'Reception Lounge', 1, 1, datetime('now', '-10 minutes'), datetime('now', '-1 day'));

-- =====================================================
-- NETWORK EVENTS
-- =====================================================
INSERT INTO network_events (id, device_id, event_type, severity, description, source_ip, destination_ip, protocol, port, bytes_transferred, created_at) VALUES
(1, 1, 'traffic_allowed', 'info', 'Inbound connection allowed from trusted partner site', '203.0.113.12', '10.0.0.1', 'TCP', 443, 154200, datetime('now', '-5 minutes')),
(2, 6, 'unauthorized_ssh', 'high', 'SSH connection attempted from untrusted network segment', '172.16.0.88', '10.0.0.50', 'TCP', 22, 0, datetime('now', '-10 minutes')),
(3, 3, 'data_exfiltration_alert', 'critical', 'High bytes transfer rate detected on database server', '10.0.0.50', '203.0.113.45', 'TCP', 443, 5368709120, datetime('now', '-30 minutes'));

-- =====================================================
-- SURVEILLANCE LOGS
-- =====================================================
INSERT INTO surveillance_logs (id, agent_id, event_type, file_path, file_size, process_name, severity, timestamp, metadata) VALUES
(1, 'AGENT-WIN10-01', 'FILE_READ', 'C:\Users\amartinez\Documents\confidential_salary.xlsx', 45200, 'excel.exe', 'medium', datetime('now', '-10 minutes'), '{"user": "alex.martinez"}'),
(2, 'AGENT-WIN10-01', 'FILE_WRITE', 'C:\Users\amartinez\Desktop\exported_data.csv', 10500, 'chrome.exe', 'high', datetime('now', '-8 minutes'), '{"url": "https://personal-cloud-storage.com/upload"}'),
(3, 'AGENT-SRV-DB01', 'FILE_MODIFIED', '/etc/shadow', 2410, 'passwd', 'critical', datetime('now', '-12 minutes'), '{"process_owner": "root"}');

-- =====================================================
-- SYSTEM METRICS
-- =====================================================
INSERT INTO system_metrics (id, agent_id, cpu_usage, ram_usage, network_in, network_out, disk_usage, latency, recorded_at) VALUES
(1, 'AGENT-WIN10-01', 12.4, 4096, 250, 120, 65.4, 15, datetime('now', '-5 minutes')),
(2, 'AGENT-SRV-DB01', 88.2, 16384, 54200, 1024000, 88.9, 8, datetime('now', '-5 minutes')),
(3, 'AGENT-CORE-R01', 4.5, 2048, 12040, 9880, 22.1, 2, datetime('now', '-5 minutes'));

-- =====================================================
-- SECURITY EVENTS
-- =====================================================
INSERT INTO security_events (id, event_type, severity, source_ip, target_ip, description, details, status, resolved_at, resolved_by, created_at, updated_at) VALUES
(1, 'ransomware_detected', 'Critical', '192.168.1.105', '10.0.0.50', 'Ransomware activity detected on file server', '{"files_affected": 124, "encryption_type": "AES-256"}', 'Investigating', NULL, NULL, datetime('now', '-2 hours'), datetime('now', '-2 hours')),
(2, 'data_exfiltration', 'Critical', '172.16.0.88', '203.0.113.45', 'Large data transfer to external IP detected', '{"bytes_transferred": 5368709120, "protocol": "HTTPS"}', 'Active', NULL, NULL, datetime('now', '-30 minutes'), datetime('now', '-30 minutes')),
(3, 'brute_force_attack', 'High', '198.51.100.44', '192.168.1.10', 'Multiple failed SSH login attempts detected', '{"attempts": 156, "target_account": "root"}', 'Resolved', datetime('now', '-1 hour'), 2, datetime('now', '-5 hours'), datetime('now', '-1 hour')),
(4, 'sql_injection_attempt', 'High', '203.0.113.78', '192.168.1.50', 'SQL injection attempt on web application', '{"target_url": "/api/users", "payload": "1'' OR ''1''=''1"}', 'Resolved', datetime('now', '-2 hours'), 3, datetime('now', '-1 day'), datetime('now', '-2 hours'));

-- =====================================================
-- DATA BREACHES
-- =====================================================
INSERT INTO data_breaches (id, organization, breach_date, discovered_date, affected_records, data_types, severity, description, source, status, mitigation_steps, created_at, updated_at) VALUES
(1, 'TechCorp Industries', '2026-03-15', '2026-03-20', 2500000, '["email", "password_hash", "name", "phone"]', 'critical', 'Database breach exposing customer credentials', 'Dark web monitoring', 'mitigated', 'Reset all passwords, deployed security patches', datetime('now', '-45 days'), datetime('now', '-45 days')),
(2, 'Global Finance Co', '2026-04-01', '2026-04-05', 850000, '["ssn", "credit_card", "address", "dob"]', 'critical', 'Financial data breach via SQL injection', 'Internal audit', 'investigating', 'Isolating compromised database servers', datetime('now', '-30 days'), datetime('now', '-30 days')),
(3, 'Retail Chain XYZ', '2026-05-10', '2026-05-12', 500000, '["email", "purchase_history", "address"]', 'high', 'E-commerce platform breach', 'Security researcher report', 'resolved', 'Blocked attacker IP, updated proxy rules', datetime('now', '-20 days'), datetime('now', '-20 days'));

-- =====================================================
-- DLP POLICIES
-- =====================================================
INSERT INTO dlp_policies (id, policy_name, policy_type, description, severity, status, enforcement_action, applies_to, data_types, file_patterns, conditions, actions, compliance_frameworks, risk_score, enabled, notification_emails, auto_remediation, created_by, last_modified_by, last_triggered, trigger_count, created_at, updated_at) VALUES
(1, 'PII Protection Policy', 'data-classification', 'Detects SSN, credit cards, and driver licenses', 'critical', 'active', 'quarantine', '["all"]', '["ssn", "credit-card", "pii"]', '["*.docx", "*.pdf", "*.xlsx"]', '{"min_matches": 1}', '{"alert": true, "block": true}', '["gdpr", "ccpa"]', 95, 1, '["security-alerts@sentrytemp.studio"]', 1, 'System', 'System', datetime('now', '-15 minutes'), 12, datetime('now', '-90 days'), datetime('now', '-90 days')),
(2, 'Source Code Leak Prevention', 'transfer', 'Prevents uploads of source code files to personal clouds', 'high', 'active', 'block', '["developers"]', '["source-code"]', '["*.ts", "*.js", "*.py", "*.go"]', '{"dest_domain": "untrusted"}', '{"alert": true, "block": true}', '["iso27001"]', 85, 1, '["secops@sentrytemp.studio"]', 0, 'sarah.smith', 'sarah.smith', datetime('now', '-8 minutes'), 45, datetime('now', '-60 days'), datetime('now', '-60 days')),
(3, 'PCI-DSS Credit Card Policy', 'access-control', 'Monitors credit card number transfers in customer chats', 'high', 'active', 'alert', '["all"]', '["credit-card"]', '[]', '{}', '{"alert": true}', '["pci-dss"]', 80, 1, '["compliance@sentrytemp.studio"]', 0, 'jane.wilson', 'jane.wilson', datetime('now', '-2 days'), 8, datetime('now', '-45 days'), datetime('now', '-45 days'));

-- =====================================================
-- DLP VIOLATIONS
-- =====================================================
INSERT INTO dlp_violations (id, policy_id, user_id, violation_type, severity, status, user_email, username, department, data_type, data_classification, affected_records, source_location, destination_location, file_name, file_path, file_size, source_ip, destination_ip, protocol, detection_method, detection_confidence, action_taken, response_time_seconds, remediation_notes, assigned_to, investigated_by, investigation_notes, resolved_at, resolution_type, impact_assessment, business_impact, potential_data_loss, tags, created_at, updated_at) VALUES
(1, 1, 6, 'data-leak', 'critical', 'open', 'lisa.brown@sentrytemp.studio', 'lisa.brown', 'Finance', 'Credit Card', 'Secret', 1500, 'Local Server', 'External IP', 'quarterly_accounts.xlsx', 'C:\Finance\quarterly_accounts.xlsx', 1504200, '192.168.1.34', '198.51.100.89', 'HTTPS', 'DLP Network Agent', 98, 'quarantined', 4, NULL, 'sarah.smith', NULL, NULL, NULL, NULL, NULL, NULL, 1, '["pci", "finance"]', datetime('now', '-15 minutes'), datetime('now', '-15 minutes')),
(2, 2, 5, 'policy-breach', 'high', 'investigating', 'alex.martinez@sentrytemp.studio', 'alex.martinez', 'Engineering', 'Source Code', 'Internal', 15, 'Workstation', 'Personal Cloud', 'database.ts', 'C:\Projects\SentryTemp\backend\src\config\database.ts', 3190, '192.168.1.105', '203.0.113.45', 'HTTPS', 'DLP Endpoint Agent', 95, 'blocked', 2, 'Verifying source code contents', 'mike.johnson', 'mike.johnson', 'Analyzing logs...', NULL, NULL, NULL, NULL, 0, '["code", "git"]', datetime('now', '-8 minutes'), datetime('now', '-8 minutes')),
(3, 3, 6, 'unauthorized-access', 'medium', 'resolved', 'lisa.brown@sentrytemp.studio', 'lisa.brown', 'Finance', 'Credit Card', 'Confidential', 1, 'Local Server', 'Workstation', 'invoice_copy.pdf', 'C:\Finance\invoice_copy.pdf', 45000, '192.168.1.34', '192.168.1.120', 'SMB', 'DLP File Agent', 100, 'alerted', 1, 'False alarm. Valid business transaction.', 'jane.wilson', 'jane.wilson', 'Approved exception', datetime('now', '-1 hour'), 'approved-exception', 'None', 'None', 0, '["invoice", "pci"]', datetime('now', '-2 hours'), datetime('now', '-1 hour'));

-- =====================================================
-- AUDIT LOGS
-- =====================================================
INSERT INTO audit_logs (id, user_id, action_type, resource_type, resource_id, description, ip_address, user_agent, status, details, created_at) VALUES
(1, 1, 'user_register', 'user', '6', 'Registered new user Lisa Brown', '::1', 'Mozilla/5.0', 'success', '{"email": "lisa.brown@sentrytemp.studio"}', datetime('now', '-45 days')),
(2, 1, 'policy_created', 'dlp_policy', '1', 'Created PII Protection Policy', '::1', 'Mozilla/5.0', 'success', '{"name": "PII Protection Policy"}', datetime('now', '-40 days')),
(3, 1, 'policy_created', 'dlp_policy', '2', 'Created Source Code Leak Prevention', '::1', 'Mozilla/5.0', 'success', '{"name": "Source Code Leak Prevention"}', datetime('now', '-35 days')),
(4, 5, 'user_login', 'auth', '5', 'User Alex Martinez logged in', '192.168.1.105', 'Mozilla/5.0', 'success', '{}', datetime('now', '-1 day')),
(5, 6, 'user_login', 'auth', '6', 'User Lisa Brown logged in', '192.168.1.34', 'Mozilla/5.0', 'success', '{}', datetime('now', '-2 days')),
(6, 2, 'device_blocked', 'network_device', '6', 'Blocked suspicious guest WiFi device', '10.0.0.2', 'Mozilla/5.0', 'success', '{"ip": "172.16.0.88", "reason": "SSH brute force attempts"}', datetime('now', '-10 minutes')),
(7, 3, 'device_isolated', 'network_device', '6', 'Isolated guest phone agent from local network', '10.0.0.2', 'Mozilla/5.0', 'success', '{"ip": "172.16.0.88"}', datetime('now', '-8 minutes')),
(8, NULL, 'failed_login_attempt', 'auth', 'admin', 'Failed login attempt for user admin', '198.51.100.44', 'Mozilla/5.0', 'failure', '{"reason": "Invalid password"}', datetime('now', '-5 minutes'));

-- =====================================================
-- ASSETS
-- =====================================================
INSERT INTO assets (id, asset_tag, asset_name, asset_type, category, manufacturer, model, serial_number, assigned_to, department, location, ip_address, mac_address, status, health_status, compliance_status, purchase_date, warranty_expiry, purchase_cost, current_value, license_key, license_expiry, license_seats, version, last_scan_date, vulnerability_count, patch_level, encryption_status, notes, tags, created_by, last_modified_by, created_at, updated_at) VALUES
(1, 'AST-HW-001', 'Core Security Router', 'hardware', 'Network', 'Cisco', 'ASR 1001-X', 'SN-CSCO-12345', 'Infrastructure Team', 'IT Security', 'Data Center - Rack A1', '10.0.0.1', '00:1A:2B:3C:4D:01', 'active', 'good', 'compliant', '2025-01-10', '2028-01-10', 8500.0, 7200.0, NULL, NULL, NULL, '15.7.2', '2026-07-01', 0, 'Fully Patched', 0, 'Primary perimeter router', '["production", "critical"]', 'System', 'System', datetime('now', '-180 days'), datetime('now', '-180 days')),
(2, 'AST-SW-002', 'SentryTemp Agent Daemon', 'software', 'Security', 'SentryTemp Studio', 'HostAgent', 'SN-GF-8849', 'all-systems', 'All Departments', 'Endpoint Workstations', NULL, NULL, 'active', 'good', 'compliant', '2025-06-01', '2027-06-01', 12000.0, 12000.0, 'LIC-GF-ENTERPRISE-1000SEATS', '2027-06-01', 1000, 'v1.4.2', '2026-07-04', 1, 'v1.4.2-patch3', 1, 'Local endpoint monitoring agent', '["agent", "security"]', 'System', 'System', datetime('now', '-90 days'), datetime('now', '-90 days')),
(3, 'AST-CL-003', 'Azure DB Production Instance', 'cloud', 'Database', 'Microsoft', 'Azure SQL Managed', 'SN-AZURE-DB-8820', 'Database Team', 'Database Ops', 'Azure West US 2', '10.0.0.50', '00:1A:2B:3C:4D:50', 'active', 'warning', 'compliant', '2025-03-15', '2028-03-15', 25000.0, 25000.0, NULL, NULL, NULL, 'SQL Server 2022', '2026-07-03', 4, 'Cumulative Update 12', 1, 'Holds main operational logs', '["cloud", "database"]', 'System', 'System', datetime('now', '-120 days'), datetime('now', '-120 days')),
(4, 'AST-HW-004', 'HR Analyst Laptop', 'hardware', 'Computers', 'Apple', 'MacBook Pro 16', 'SN-APPL-77391', 'Alex Martinez', 'Engineering', 'Remote', '192.168.1.105', '00:1B:44:11:3A:B7', 'active', 'critical', 'non-compliant', '2025-11-20', '2026-11-20', 2499.0, 1800.0, NULL, NULL, NULL, 'macOS Sequoia 15.1', '2026-07-04', 8, 'Pending Security Update', 1, 'Assigned to senior dev/HR liaison', '["workstation", "developer"]', 'System', 'System', datetime('now', '-60 days'), datetime('now', '-60 days'));

-- =====================================================
-- ASSET MAINTENANCE
-- =====================================================
INSERT INTO asset_maintenance (id, asset_id, maintenance_type, description, performed_by, performed_at, cost, downtime_minutes, status, notes) VALUES
(1, 1, 'inspection', 'Quarterly hardware fan and power redundancy check', 'Cisco Technical Support', datetime('now', '-30 days'), 350.0, 0, 'completed', 'All components verified fully functional.'),
(2, 4, 'patch', 'Enforce endpoint encryption software and push updates', 'IT Operations Support', datetime('now', '-2 days'), 0.0, 15, 'completed', 'Forced upgrade because of policy alerts.'),
(3, 3, 'upgrade', 'Database version minor upgrade and backup validation', 'DBA Team Lead', datetime('now', '+5 days'), 1200.0, 30, 'scheduled', 'Downtime scheduled during midnight maintenance window.');

-- =====================================================
-- FIREWALL RULES
-- =====================================================
INSERT INTO firewall_rules (id, name, rule_type, status, blocked_count, allowed_count, description, priority, enabled, created_at, updated_at) VALUES
(1, 'Block Malicious Tor IPs', 'inbound', 'active', 4502, 0, 'Blocks incoming requests originating from known Tor exit nodes', 10, 1, datetime('now', '-60 days'), datetime('now', '-60 days')),
(2, 'Allow HTTPS Outbound', 'outbound', 'active', 0, 852044, 'Allows secure web traffic to the public internet', 100, 1, datetime('now', '-60 days'), datetime('now', '-60 days')),
(3, 'Restrict Database Port 1433', 'internal', 'active', 156, 12044, 'Only allows connections to Database Server from core app server', 50, 1, datetime('now', '-30 days'), datetime('now', '-30 days'));

-- =====================================================
-- SYSTEM SETTINGS
-- =====================================================
INSERT INTO system_settings (id, setting_key, setting_value, setting_type, description, settings_json, updated_by, updated_at) VALUES
(1, 'global_alerts_email', 'secops@sentrytemp.studio', 'string', 'Primary email for high severity security notifications', '{}', 1, datetime('now', '-30 days')),
(2, 'ai_scan_frequency', 'every_6_hours', 'string', 'Frequency for the automatic security predictor scans', '{}', 1, datetime('now', '-30 days')),
(3, 'mfa_enforced', 'true', 'boolean', 'Enforce multi-factor authentication for all administrators', '{}', 1, datetime('now', '-30 days'));

-- =====================================================
-- CUSTOMERS (ENVIRONMENTS)
-- =====================================================
INSERT INTO customers (id, name, email, environment, status, systems_count, users_count, network_cidr, created_at, updated_at) VALUES
(1, 'Acme Corporation', 'security@acme.com', 'Multi-Cloud', 'Active', 124, 4520, '10.120.0.0/16', datetime('now', '-90 days'), datetime('now', '-90 days')),
(2, 'Globex Industries', 'secops@globex.org', 'Hybrid On-Prem', 'Active', 88, 1200, '10.88.0.0/16', datetime('now', '-60 days'), datetime('now', '-60 days')),
(3, 'Initech Security', 'compliance@initech.com', 'AWS Cloud', 'Warning', 45, 600, '172.31.0.0/16', datetime('now', '-45 days'), datetime('now', '-45 days')),
(4, 'Wayne Enterprises', 'batman@wayne.com', 'Azure Enterprise', 'Active', 350, 15400, '10.50.0.0/16', datetime('now', '-120 days'), datetime('now', '-120 days')),
(5, 'Cyberdyne Systems', 'skynet@cyberdyne.co', 'Private Hybrid', 'Active', 500, 25000, '10.90.0.0/16', datetime('now', '-180 days'), datetime('now', '-180 days'));

-- =====================================================
-- THREAT INTELLIGENCE
-- =====================================================
INSERT INTO threat_intelligence (id, indicator, type, risk, source, created_at) VALUES
(1, '198.51.100.44', 'IP', 'High', 'Emerging Threats Feed', datetime('now', '-10 days')),
(2, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'File Hash', 'Critical', 'VirusTotal Community Alert', datetime('now', '-5 days')),
(3, 'malicious-phishing-domain.com', 'Domain', 'High', 'PhishTank DB Sync', datetime('now', '-3 days')),
(4, 'botnet-cnc-master.xyz', 'Domain', 'Critical', 'SentryTemp Cloud Intelligence', datetime('now', '-1 day'));

-- =====================================================
-- AI THREAT PREDICTIONS
-- =====================================================
INSERT INTO ai_predictions (id, threat, probability, timeframe, reasoning, created_at) VALUES
(1, 'Potential Ransomware Execution on Workstation', 88, 'Next 24 Hours', 'Correlated file modifications on workstation with download indicators', datetime('now', '-2 hours')),
(2, 'Distributed Denial of Service (DDoS) Attack Risk', 65, 'Next 3 Days', 'Anomalous external port sweeps detected targeting web assets', datetime('now', '-5 hours')),
(3, 'DLP Policy Violations Escalation', 75, 'Next 7 Days', 'Trend analysis shows increase in unsanctioned code transfers by remote users', datetime('now', '-12 hours'));
